# Project map

Where everything lives. For how it works, see `ARCHITECTURE.md`.

## Root

| Path                       | What it is                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `app.json`                 | Expo config: app name "BillFly", Android package `com.billfly.app`, splash colors, plugins. |
| `eas.json`                 | EAS build profiles. `preview` builds an installable APK; `production` builds an app bundle. |
| `babel.config.js`          | `@/` import alias, raw `.sql` imports for migrations, worklets plugin.                      |
| `metro.config.js`          | Adds `.sql` as a source extension and wires NativeWind.                                     |
| `global.css`               | Color tokens (light and dark) and the Tailwind theme map.                                   |
| `drizzle.config.ts`        | drizzle-kit settings for `npm run db:generate`.                                             |
| `gluestack-ui.config.json` | gluestack CLI settings, used when adding kit components.                                    |
| `AGENTS.md`                | Instructions for coding agents working in this repo.                                        |

## `app/`: routes

| Route file                                                           | Screen                                                                                                                                             |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_layout.tsx`                                                        | Fonts, splash, database gate, theme, recurring runner, stack titles.                                                                               |
| `(tabs)/_layout.tsx`                                                 | Bottom tabs and their icons; "+" in the Accounts header; scan button in the Overview and Entries headers.                                          |
| `(tabs)/index.tsx`                                                   | Overview                                                                                                                                           |
| `(tabs)/transactions.tsx`                                            | Entries list with filters                                                                                                                          |
| `(tabs)/reports.tsx`                                                 | Reports                                                                                                                                            |
| `(tabs)/accounts.tsx`                                                | Accounts and net worth                                                                                                                             |
| `(tabs)/more.tsx`                                                    | Links to settings screens, appearance, about, sample data and delete all data (dev builds)                                                         |
| `transaction/new.tsx`, `transaction/[id].tsx`                        | Add or edit an entry. `new` accepts `kind`, `accountId`, `toAccountId`, `categoryId`, `amount`, `occurredAt` (epoch ms), `note` and `source=scan`. |
| `account/new.tsx`, `account/[id]/index.tsx`, `account/[id]/edit.tsx` | Add, view, edit an account                                                                                                                         |
| `archived-accounts.tsx`                                              | Archived accounts                                                                                                                                  |
| `categories/index.tsx`, `categories/new.tsx`, `categories/[id].tsx`  | Category list, add (`?kind=income`), edit                                                                                                          |
| `budgets/index.tsx`, `budgets/[id].tsx`                              | Budget list; `[id]` is `new` or a budget id                                                                                                        |
| `recurring/index.tsx`, `recurring/new.tsx`, `recurring/[id].tsx`     | Recurring entries                                                                                                                                  |
| `currencies/index.tsx`, `currencies/add.tsx`                         | Currencies in use and the default currency; add from the catalog                                                                                   |
| `backup.tsx`                                                         | CSV export, backup, restore                                                                                                                        |
| `scan.tsx`                                                           | Take or choose a receipt photo and read it                                                                                                         |
| `scan-settings.tsx`                                                  | Pick Claude or Gemini and save or remove its API key                                                                                               |
| `+not-found.tsx`                                                     | Unknown links                                                                                                                                      |

## `features/`: one folder per feature

Each feature follows the same shape where it applies: `queries.ts` (reads), `mutations.ts` (writes), `use-*.ts` (live hooks), `schema.ts` (zod form schema), `components/` (screens and pieces).

| Feature         | Notes                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `accounts/`     | Balances (`accountBalance`, `totalsByCurrency`), archive and restore, `account-types.ts` labels and icons.                                                                                                                                                                                                                                                                                             |
| `transactions/` | The ledger. `buildTransactionRow` validates every entry; `grouping.ts` groups by day and sums per currency; `transaction-form.tsx` is shared with recurring.                                                                                                                                                                                                                                           |
| `categories/`   | Category CRUD and the icon set in `icons.ts`.                                                                                                                                                                                                                                                                                                                                                          |
| `currencies/`   | Currencies in use; adding pulls from `constants/currency-catalog.ts`.                                                                                                                                                                                                                                                                                                                                  |
| `budgets/`      | Monthly limits and spending per category and currency.                                                                                                                                                                                                                                                                                                                                                 |
| `recurring/`    | Rules, `run-due-recurring.ts` (the catch-up engine), `use-recurring-runner.ts` (launch and foreground trigger).                                                                                                                                                                                                                                                                                        |
| `reports/`      | Category breakdown and six-month trend queries, bar components.                                                                                                                                                                                                                                                                                                                                        |
| `backup/`       | `backup-format.ts` (versioned zod schema), `export-data.ts` (CSV and JSON via share sheet), `restore-data.ts`.                                                                                                                                                                                                                                                                                         |
| `settings/`     | Key/value settings and the theme preference.                                                                                                                                                                                                                                                                                                                                                           |
| `scan/`         | Receipt scanning: `pick-photo.ts`, `prepare-image.ts`, `read-receipt.ts` (picks the provider), `read-with-claude.ts`, `read-with-gemini.ts`, `receipt-prompt.ts` (shared instructions), `map-receipt.ts` (reply to form values), `scan-errors.ts` (Claude errors and key checks), `scan-provider.ts` (provider names and labels), `scan-settings-store.ts` (provider setting and secure-storage keys). |
| `overview/`     | The home tab: this month's totals, budgets, upcoming recurring, latest entries.                                                                                                                                                                                                                                                                                                                        |

## `components/`

| Path                            | What it is                                                                                                                                         |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `common/`                       | Shared UI used by every feature. Import from `@/components/common`.                                                                                |
| `navigation/screen-options.tsx` | `page`, `form`, `fromParams` and `headerAction`: how each stack screen in `app/_layout.tsx` slides in and what its header shows.                   |
| `ui/`                           | gluestack-ui v5 source (actionsheet, alert-dialog, button, input, pressable, text, provider), restyled to the ledger tokens. Wrapped by `common/`. |

## `db/`

| File                    | What it is                                                             |
| ----------------------- | ---------------------------------------------------------------------- |
| `schema.ts`             | Tables, enums and inferred types.                                      |
| `client.ts`             | Opens `ledger.db`, sets WAL and foreign keys, exports `db`.            |
| `database-provider.tsx` | Runs migrations before rendering the app.                              |
| `use-live-data.ts`      | Hook that re-runs a query when any listed table changes.               |
| `sample-data.ts`        | Three months of demo data, offered in development builds only.         |
| `clear-data.ts`         | `clearAllTables`, shared by restore and reset.                         |
| `default-data.ts`       | First-launch currencies and categories, mirroring the seed migrations. |
| `reset-data.ts`         | Development-only reset to the first-launch state.                      |

## `drizzle/`

Generated migrations. `0000_init.sql` creates the tables, `0001_seed.sql` (custom) seeds currencies and categories, `0002_add-thb.sql` adds THB, `migrations.js` bundles them for the app.

## `lib/`

Pure helpers with tests in `lib/__tests__/`: `money.ts`, `dates.ts`, `recurrence.ts`, `balance.ts`, `csv.ts`, plus `errors.ts` (`UserError`, `errorMessage`), `notify.ts` (Android toast) and `params.ts` (route id parsing).

## `theme/`

`tokens.ts` mirrors the CSS colors for JS props and builds the navigation theme. `use-palette.ts` gives the current palette.

## `constants/`

`currency-catalog.ts`: ISO currencies with symbols and decimal places, used by "Add currency".

## `docs/`

This map, `ARCHITECTURE.md` and `CODING_GUIDELINES.md`.
