# Coding guidelines

How code is written in this repo. Read `docs/ARCHITECTURE.md` first for how the pieces fit.

## Names and files

- Files and folders are kebab-case: `transaction-form.tsx`, `use-accounts.ts`, `run-due-recurring.ts`.
- Exceptions are names expo-router requires: `_layout.tsx`, `[id].tsx`, `(tabs)`, `+not-found.tsx`.
- Components are PascalCase, hooks start with `use`, everything else is camelCase.
- One main export per component file. Small helpers used by one component stay in its file.

## Where code goes

| What                                   | Where                                              |
| -------------------------------------- | -------------------------------------------------- |
| A route                                | `app/…` (thin: parse params, render a screen)      |
| A screen or feature-specific component | `features/<feature>/components/`                   |
| Reading data                           | `features/<feature>/queries.ts`                    |
| Writing data                           | `features/<feature>/mutations.ts`                  |
| Live hooks for screens                 | `features/<feature>/use-<thing>.ts`                |
| Form validation                        | `features/<feature>/schema.ts` (zod)               |
| UI used by more than one feature       | `components/common/` and export it from `index.ts` |
| Pure logic with no React or DB         | `lib/` with a test in `lib/__tests__/`             |
| Colors and fonts for JS props          | `theme/tokens.ts`                                  |

Before adding a component, check `components/common/index.ts`. Screens are built from those parts: `Screen`, `ListRow`, `AmountText`, `TotalRow`, `SelectField`, `MoneyInput`, `DateField`, `ConfirmDialog`, `EmptyState`, `LoadingState`, `ErrorState`, `IconTile` (the square that leads a row), `GroupLabel` (a small header above a group of rows), `ScreenIntro` (the explanation line at the top of a list screen) and the rest. Category colors in charts come from `categoryColor` in `theme/chart-colors.ts`.

`components/ui/` is gluestack source restyled to the ledger tokens. Feature code doesn't import from it directly; wrap what you need in `components/common/`.

## Money and dates

- Store and compute money as integer minor units. Use `parseAmount` to read input and `formatMoney` to show it. Never use floats for stored amounts.
- Amount fields stay as strings in forms. The save step parses them with the account currency's decimals.
- Never add amounts from different currencies. Group by currency (`sumByCurrency`) and show one line per currency.
- Dates are `Date` objects in code and epoch milliseconds in SQLite. Use `lib/dates.ts` for month ranges and labels.

## Database

- Read through `useLiveData(fetcher, tables, deps)` and list every table the query touches, including joined ones.
- Inside `db.transaction`, use `.run()`, `.all()` or `.get()`. Never `await` inside the callback.
- Raise `UserError` for messages meant for the user. Show caught errors with `errorMessage(e)`, which also translates UNIQUE and foreign key failures.
- After changing `db/schema.ts`, run `npm run db:generate`, read the generated SQL, and update `features/backup/backup-format.ts` if a column was added or renamed.

## Forms

- react-hook-form with `zodResolver(schema)`. Messages in the schema are written for the user ("Choose an account", not "accountId is required").
- Show a field's error under the field, and a save error above the save button with `accessibilityLiveRegion="polite"`.
- Disable or show loading on the submit button while saving.

## UI and accessibility

- Every list or data view handles three states: loading (with a label), empty (what's missing and an action to fix it), and error (what failed and a retry).
- Tap targets are at least 48dp. Icon-only buttons use `IconButton`, which requires a `label`.
- Color never carries meaning alone. Income and expense amounts also differ by sign; bars always have printed numbers next to them.
- New colors need a contrast check: 4.5:1 for text, 3:1 for borders and icons. Use the existing tokens unless there is a reason not to.
- Only the add button and bottom sheets are elevated. No gradients, glows or decorative shadows.
- Use the platform's own patterns: bottom sheets for pickers, the system date picker, the Android share sheet, toasts for confirmations.

## Adding a screen

1. Add the route file in `app/` and render a screen from `features/<feature>/components/`.
2. Declare it in `app/_layout.tsx` with a helper from `components/navigation/screen-options.tsx`:
   - `page("Title")` for a page that slides in from the right.
   - `form("Title")` for a form that slides up.
   - `fromParams((params) => ...)` when the title depends on the route, such as a name. Pass the name as a `title` param when you navigate, so the header is right from the first frame.
   - `headerAction(icon, label, href)` for a header button, so it arrives with the header.
3. Don't set the title or header buttons with `<Stack.Screen>` inside the screen. It renders after loading, so the header changes in front of the user. The one exception is a value only the screen knows, like a name that can change while the page is open.
4. For a form whose first field should take the keyboard, use `autoFocus` on `MoneyInput`; it waits for the slide to finish. Pickers close the keyboard before they open.

## Writing UI text

- Plain, short, sentence case. Say what happened or what to do: "Transfer the remaining balance first", not "Error: invalid state".
- Don't use em dashes in any UI text, docs or comments.
- Buttons say what they do: "Save entry", "Remove budget", "Restore from file".

## Comments

- Only write a comment when it explains why, or a constraint the code can't show.
- One line, two at most. No banners, step numbering, or comments that restate the code.

## Before you call it done

```bash
make check
```

It must pass. Then run the app and use the screen you changed, in light and dark mode.
