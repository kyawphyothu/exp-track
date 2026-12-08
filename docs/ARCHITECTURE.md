# Architecture

BillFly is an offline, single-user expense tracker for Android. All data lives in one SQLite file on the phone. There is no server and no account. The only network access is receipt scanning, which sends a photo to the Claude or Gemini API when the user asks for it.

## Layers

```
app/                 routes: read params, render one feature screen
  │
features/<name>/     screens, hooks, queries, mutations, form schemas
  │        │
  │        └── components/common/   app-wide UI built on the restyled gluestack kit
  │                  │
  │                  └── components/ui/   gluestack source (accessible sheet, dialog, input, button)
  │
db/                  schema, client, migrations gate, live-query hook
lib/                 pure helpers: money, dates, recurrence, csv, balance, errors
theme/               color and font tokens for places that can't take a className
```

Rules that keep the layers clean:

- Route files in `app/` stay thin. They parse params and render a screen from `features/`.
- A feature may import from another feature's `queries.ts`, hooks or row components (the overview reuses budget, recurring and transaction rows). It never reaches into another feature's mutations to change that feature's tables, with one exception: recurring reuses `buildTransactionRow` so a rule and an entry are validated the same way.
- `lib/` has no React and no database. Everything in it is unit tested.

## Data flow

```
screen ──► use-*.ts hook ──► useLiveData(fetcher, tables) ──► queries.ts ──► Drizzle ──► expo-sqlite
   │                                   ▲
   └──► mutations.ts ──► Drizzle ──► SQLite change listener ──┘ (re-runs every hook watching that table)
```

`db/use-live-data.ts` subscribes to `addDatabaseChangeListener` for a list of tables and re-runs the fetcher after a 40 ms debounce. Drizzle's own `useLiveQuery` was not used because it only watches the main table of a query, which misses joins and aggregates (a balance changes when `transactions` changes, even though the query starts from `accounts`).

Mutations never update screen state by hand. They write to SQLite; every screen that reads the touched tables refreshes itself.

## Database

Schema: `db/schema.ts`. Tables:

| Table             | Purpose                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `currencies`      | Currencies the user has added. `decimals` says how many minor units (USD 2, MMK 0).                       |
| `accounts`        | Wallets, banks, cards. Each has one currency and an opening balance. `archived_at` hides it from pickers. |
| `categories`      | Income and expense categories with a MaterialIcons glyph. Unique by name and kind.                        |
| `transactions`    | The ledger. One row per expense, income or transfer.                                                      |
| `budgets`         | Monthly limit per category per currency.                                                                  |
| `recurring_rules` | Templates that create transactions on a schedule.                                                         |
| `settings`        | Key/value preferences (currently `theme`).                                                                |

### Money

Amounts are integers in minor units, using the account currency's `decimals`. `lib/money.ts` parses typed text (`parseAmount`) and formats for display (`formatMoney`). Floats never touch stored money.

### Balances are derived

No balance is stored. An account's balance is:

```
opening balance
+ income on the account
− expenses on the account
− transfers out (amount_minor)
+ transfers in (to_amount_minor, or amount_minor when the currencies match)
```

`features/accounts/queries.ts` sums these in SQL, grouped by account, and `lib/balance.ts` (`balanceOf`) combines them. Editing or deleting any entry fixes every balance at once, and balances can't drift.

### Transfers and currencies

A transfer is one row: `account_id` is the source, `to_account_id` the destination. When the two accounts use different currencies, `to_amount_minor` holds what actually arrived. Totals are never converted between currencies; every total on screen is per currency.

### Archiving and deleting

An account or category that has entries can only be archived. Archived items disappear from pickers but their history stays in lists and reports. An account can be archived only when its balance is zero; the detail screen offers a prefilled transfer to move what's left.

### Migrations

- `npm run db:generate` runs drizzle-kit and writes SQL plus `drizzle/migrations.js`.
- `drizzle/0001_seed.sql` is a custom migration that seeds currencies and categories; `0002_add-thb.sql` adds THB with `INSERT OR IGNORE`. `db/default-data.ts` mirrors both so the development-only reset (`db/reset-data.ts`) recreates the first-launch state.
- `db/database-provider.tsx` runs migrations at launch and renders a loading or error screen until they finish, so no query runs against a missing table.
- The database file is `ledger.db`, a name kept from before the app was called BillFly so existing data stays put. The earlier prototype used `exp-track.db` with an incompatible schema; `db/client.ts` deletes that file once.

Caveats to remember when writing migrations:

- `PRAGMA foreign_keys = ON` is set at connection time. The migrator runs inside a transaction, where SQLite ignores changes to `foreign_keys`. A migration that rebuilds a table (create new, copy, drop old) must be checked by hand so it doesn't cascade-delete or violate references.
- expo-sqlite's Drizzle driver runs transactions synchronously. Inside `db.transaction(tx => ...)` every statement must end with `.run()`, `.all()` or `.get()`. Awaiting inside the callback commits early and leaves the rest outside the transaction.

## Recurring entries

`features/recurring/`:

- A rule stores the entry template plus `frequency`, `interval`, `start_date`, optional `end_date`, `paused`, and `next_run_at` (the first occurrence not yet created).
- `lib/recurrence.ts` computes occurrences. Monthly and yearly rules clamp to the month's last day (a rule on the 31st runs on Feb 28).
- `run-due-recurring.ts` creates every occurrence from `next_run_at` up to now, then moves `next_run_at` forward, in one transaction per rule. It is capped at 400 occurrences per rule per run so a long-dormant rule can't flood the ledger.
- `use-recurring-runner.ts` calls the runner at launch and each time the app returns to the foreground. There is no background job; if the app isn't opened, entries are added the next time it is.
- Rules are skipped while paused, after their end date, or while either account is archived.
- Editing a rule never re-creates entries that already exist: the cursor resumes from the later of the old `next_run_at` and the new start date.
- Created entries keep `recurring_rule_id`. Deleting the rule sets it to null; the entries stay.

## Budgets

A budget is a monthly limit for one expense category in one currency. Spending is the sum of that category's expenses on accounts in that currency for the selected month. Budgets reset on the first of every month; there is no rollover.

## Reports

`features/reports/` shows, per currency and per month: spending or income by category (bars scaled to the largest category, with amount and share printed), and earned against spent for the last six months. Transfers are left out because they move money between your own accounts. Bars are plain Views; there is no chart library.

## Backup and export

`features/backup/`:

- **CSV export**: every entry, amounts in major units, shared through the Android share sheet. One way only.
- **Backup file**: JSON with every table. Format version 1:

  ```json
  {
    "app": "ledger",
    "version": 1,
    "exportedAt": 1767225600000,
    "currencies": [],
    "categories": [],
    "accounts": [],
    "recurringRules": [],
    "transactions": [],
    "budgets": [],
    "settings": []
  }
  ```

  `app` stays `"ledger"` (the app's old name) so earlier backups still restore. Row fields match the Drizzle schema's camelCase names. Dates are epoch milliseconds.

- **Restore**: the file is validated with zod (`backup-format.ts`) before anything changes. After the user confirms, all tables are cleared and refilled with the original ids in foreign-key order, in one transaction. A bad file leaves current data untouched.
- If the schema changes, bump `BACKUP_VERSION` and teach `backupSchema` to read the old version.

## Receipt scanning

`features/scan/`:

1. The camera icon in the Overview and Entries headers opens `/scan`. `pick-photo.ts` uses expo-image-picker for the camera or the system photo picker.
2. `prepare-image.ts` shrinks the photo to at most 1568 px on the long edge and re-encodes it as JPEG.
3. `read-receipt.ts` reads the `scanProvider` setting (`claude` by default, or `gemini`) and sends the photo with that provider's key. Both use the same instructions (`receipt-prompt.ts`, which lists the user's currencies and category names) and structured output from the same zod schema (`receipt-schema.ts`), so the reply is always `{ isReceipt, kind, total, currencyCode, date, merchant, categoryName }`.
   - `read-with-claude.ts`: Claude Messages API through the official `@anthropic-ai/sdk`, `claude-haiku-5-5` at effort `low`, chosen for cost. Haiku has no server-side refusal fallback, so a refusal shows "This photo couldn't be read".
   - `read-with-gemini.ts`: the Gemini Interactions API (`POST /v1beta/interactions`) with plain `fetch`, no SDK. Model `gemini-3.5-flash-lite` (free tier), `thinking_level: "minimal"`, `store: false`. The schema goes over as `z.toJSONSchema(receiptSchema)`. The reply text comes from the last `model_output` step and is checked against the schema again; anything unexpected shows "Couldn't read the receipt".
4. `map-receipt.ts` (pure, tested) matches the reply to an active account in that currency and a category by name, rounds the amount to the currency's decimals, and falls back to today for a missing or future date.
5. The screen replaces itself with `/transaction/new` prefilled with those values and `source=scan`, which shows a reminder to check them. Nothing is saved until the user taps Save.

Keys are the user's own, one per provider. `scan-settings-store.ts` keeps them in expo-secure-store (Android Keystore), never in SQLite, so backups and exports can't contain them. Claude's entry is still `anthropic-api-key`, so keys saved before Gemini support keep working. The provider choice is an ordinary setting and does go into backups. `geminiError` in `read-with-gemini.ts` maps Gemini failures (rejected key, free limit used up, blocked photo, service down) and quotes Google's message for anything else. `scan-errors.ts` maps Claude API errors to plain messages (out of credit, rejected key, no model access) and shows the API's own reason for anything else; it also refuses Claude subscription tokens and admin keys at save time.

## Theming

- `global.css` defines color tokens as CSS variables for light and dark (`prefers-color-scheme`). Tailwind classes such as `bg-background`, `text-expense` and `border-border` read them.
- `theme/tokens.ts` mirrors the same values for props that can't take a class: icon colors, navigation theme, status bar, switch tracks.
- The theme preference (System, Light, Dark) is stored in `settings`. `GluestackUIProvider` applies it with `Appearance.setColorScheme`, so `useColorScheme`, NativeWind and the JS palette all follow it.
- Fonts: Source Serif 4 for titles and large totals, IBM Plex Sans for everything else. Amounts use tabular figures so digits line up.

## Navigation

expo-router with typed routes. Five tabs (Overview, Entries, Reports, Accounts, More) and a stack above them. Forms open as modal stack screens that slide up; pages slide in from the right; tabs cross-fade. `app/_layout.tsx` declares every stack screen, its title and its header buttons through the helpers in `components/navigation/screen-options.tsx`. Titles that show a name come from a `title` param passed with the navigation, so headers never change after the screen loads.

## Testing

`npm test` runs Jest (jest-expo preset) on pure logic: money parsing and formatting, dates, recurrence, CSV, balance math, the backup format, receipt mapping, and the scan request, reply and error handling. Screens and SQL are checked by running the app.
