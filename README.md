# BillFly

A personal expense tracker for Android. It keeps every account, expense, income and transfer in a ledger on your phone. No sign-up, no server, no ads.

## What it does

- **Entries**: record expenses, income and transfers between your accounts, with category, date and note. Edit or delete any entry; balances update everywhere.
- **Accounts**: cash, bank, card, e-wallet, savings. Each has its own currency and opening balance. Balances are always calculated from the entries, so they never drift. Archive an account once it's empty; its history stays.
- **Several currencies**: every total is shown per currency. Nothing is converted behind your back. Transfers between currencies record both the amount sent and the amount received.
- **Budgets**: a monthly limit per category, with what's left for the month.
- **Recurring entries**: rent, salary, phone plans. Due entries are added when you open the app, including any you missed while it was closed.
- **Reports**: where the money went (or came from) each month by category, and the last six months of earned against spent.
- **Receipt scanning**: photograph a receipt, bill or payment slip and BillFly fills in a new entry (amount, currency, date, shop, category) for you to check and save. Uses Claude or Gemini with your own API key.
- **Backup and export**: export entries to CSV for a spreadsheet, save a full backup file, and restore it on a new phone.
- **Light and dark**: follows the system, or pick one in More.

## Tech

Expo SDK 58 and React Native, expo-router, SQLite through expo-sqlite and Drizzle ORM, NativeWind with a restyled gluestack-ui kit, react-hook-form with zod.

## Run it

You need Node.js 20+ and either an Android phone with [Expo Go](https://expo.dev/go) or an Android emulator.

```bash
npm install
```

```bash
npm start
```

Press `a` to open it on a running emulator, or scan the QR code with Expo Go on your phone.

In development builds, More has a "Load sample data" row that fills the app with three months of example entries, and a "Delete all data" row that puts the app back to its first-launch state.

### Receipt scanning setup

Scanning needs an API key from either provider. Pick one in **More → Receipt scanning** and paste its key there:

- **Gemini**: create a key at [aistudio.google.com](https://aistudio.google.com). The free tier costs nothing within its daily limits, but Google may use free-tier photos to improve its products.
- **Claude**: create a key at [console.anthropic.com](https://console.anthropic.com) under API keys. It needs prepaid API credit; a Claude Pro plan doesn't include it. Each scan costs a fraction of a cent.

## Install it as an app

Expo Go is for development. To keep BillFly on your phone, build an APK.

**With EAS (no Android toolchain needed):** create a free Expo account, then:

```bash
npx eas-cli build --platform android --profile preview
```

When it finishes, open the link on your phone and install the APK.

**On your own machine:** needs JDK 17 and the Android SDK (Android Studio installs it). With a phone connected over USB or an emulator running:

```bash
npm run android:release
```

The app icon and splash image are still the Expo placeholders. Replace `assets/images/icon.png`, `adaptive-icon.png` and `splash-icon.png` before building if you want your own.

## Your data

Everything is stored in `ledger.db` inside the app's private storage. Uninstalling the app deletes it. Save a backup from **More → Backup & export** and keep the file somewhere safe (Drive, email to yourself). Restoring replaces everything in the app with the backup's contents.

The one exception to "nothing leaves the phone" is receipt scanning: each photo you scan is sent to Anthropic or Google, whichever you picked, to be read. Your API keys are kept in Android's secure storage and is never written to backups or exports.

## Scripts

| Command                   | What it does                                      |
| ------------------------- | ------------------------------------------------- |
| `npm start`               | Start the Expo dev server                         |
| `npm run android`         | Start the dev server and open Android             |
| `npm run android:release` | Build and install a release APK locally           |
| `npm run typecheck`       | TypeScript check                                  |
| `npm run lint`            | ESLint on every source folder                     |
| `npm run format`          | Format every file with Prettier                   |
| `npm test`                | Unit tests                                        |
| `npm run db:generate`     | Generate a migration after editing `db/schema.ts` |

`make help` lists the same tasks as make targets. `make check` runs the format check, lint, typecheck and tests. A Husky pre-commit hook formats and lints staged files, then runs typecheck and tests.

## Docs

- [Project map](docs/PROJECT_MAP.md): where everything lives
- [Architecture](docs/ARCHITECTURE.md): data flow, balances, recurring engine, backup format, theming
- [Coding guidelines](docs/CODING_GUIDELINES.md): conventions for changes
- [AGENTS.md](AGENTS.md): instructions for coding agents
