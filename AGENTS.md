# AGENTS.md

Instructions for coding agents working on BillFly, a personal expense tracker for Android built with Expo, expo-router, Drizzle and SQLite.

## Read first

1. `docs/PROJECT_MAP.md`: where things are.
2. `docs/ARCHITECTURE.md`: data flow, balance math, recurring engine, backup format.
3. `docs/CODING_GUIDELINES.md`: naming, where code goes, UI and text rules.

## Commands

```bash
npm install
npm start            # Expo dev server; press a for Android
npm run typecheck
npm run lint
npm test
npm run db:generate  # after editing db/schema.ts
make check           # format check, lint, typecheck and tests; `make help` lists the rest
make format          # Prettier on every file
```

Run `make check` before saying a change is done. The pre-commit hook formats and lints staged files, then runs typecheck and tests. For UI changes, also run the app on an Android emulator or phone and use the screen in light and dark mode.

## Ground rules

- Android only. Don't add iOS or web files (`*.ios.tsx`, `*.web.tsx`).
- File and folder names are kebab-case, except names expo-router requires.
- Money is integer minor units. Never mix currencies in one total.
- Balances are derived from the ledger. Don't add a stored balance column.
- Keep `app/` routes thin; put logic in `features/<feature>/`.
- Build screens from `components/common/`. Add new shared pieces there, not one-off copies in features.
- Every data view needs loading, empty and error states.
- Inside `db.transaction`, use `.run()`/`.all()`/`.get()`, never `await`.
- If you change the schema, update `features/backup/backup-format.ts` and consider bumping `BACKUP_VERSION`.
- Ask before adding a dependency, changing the data model, or deleting user-facing features.

## Design direction

"Calm ledger": paper and ink like a printed account book.

- One accent (ledger green) for money in and primary actions; brick red only for money out and destructive actions.
- Source Serif 4 for titles and big totals, IBM Plex Sans for the rest, tabular figures for amounts.
- Hairline rules between rows. Totals have no underline.
- Radius 6 on controls, 10 on sheets. Only the add button and sheets are elevated.
- Motion is the platform default: pages slide from the right, forms slide up, tabs cross-fade, press feedback.

Colors live in `global.css` and `theme/tokens.ts`; keep the two in sync. Check contrast for any new pairing (4.5:1 text, 3:1 non-text).

If the antislop skills are available, use them for UI work (`antislop`, `antislop-ui`, `antislop-human`, `antislop-layoutmobile`, `antislop-code`).

## Writing

- UI text: plain, short, sentence case, no em dashes.
- Comments explain why, in one line. No banners or step-by-step narration.
