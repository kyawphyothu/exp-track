<p align="center">
  <img src="assets/images/icon.png" width="96" alt="BillFly logo" />
</p>

<h1 align="center">BillFly</h1>

<p align="center">
  A personal expense tracker for Android, laid out like a printed account book.<br />
  Every account, expense, income and transfer lives in a ledger on your phone. No sign-up, no server, no ads.
</p>

<p align="center">
  <img src="docs/screenshots/overview-light.png" width="200" alt="Overview: spending this month, a ring chart by category, budgets and upcoming recurring entries" />
  <img src="docs/screenshots/entries-light.png" width="200" alt="Entries: the month's expenses, income and transfers grouped by day, with filters and search" />
  <img src="docs/screenshots/reports-light.png" width="200" alt="Reports: spending by category with percentages, and six months of earned against spent" />
  <img src="docs/screenshots/accounts-light.png" width="200" alt="Accounts: net worth per currency and every account grouped by type" />
</p>

## What it does

|                        |                                                                                                                                                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Entries**            | Record expenses, income and transfers between your accounts, with category, date and note. Edit or delete any entry and balances update everywhere.                                                                  |
| **Accounts**           | Cash, bank, card, e-wallet and savings, each with its own currency and opening balance. Balances are always worked out from the entries, so they never drift. Archive an account once it's empty; its history stays. |
| **Several currencies** | Every total is shown per currency, and nothing is converted behind your back. A transfer between currencies records both the amount sent and the amount received. Pick the default currency in More, Currencies.     |
| **Budgets**            | A monthly limit per category, with what's left for the month.                                                                                                                                                        |
| **Recurring entries**  | Rent, salary, phone plans. Due entries are added when you open the app, including any you missed while it was closed.                                                                                                |
| **Reports**            | Where the money went, or came from, each month by category, and the last six months of earned against spent.                                                                                                         |
| **Receipt scanning**   | Photograph a receipt, bill or payment slip and BillFly fills in a new entry (amount, currency, date, shop, category) for you to check and save. Uses Claude or Gemini with your own API key.                         |
| **Backup and export**  | Export entries to CSV for a spreadsheet, save a full backup file, and restore it on a new phone.                                                                                                                     |
| **Light and dark**     | Follows the system, or pick one in More.                                                                                                                                                                             |

## A closer look

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/new-entry-light.png" width="220" alt="New entry form with expense, income and transfer tabs" /><br />
      <sub><b>New entry.</b> Expense, income or transfer in a few taps. The amount field is ready to type.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/account-light.png" width="220" alt="An account page with its balance and full history" /><br />
      <sub><b>Account page.</b> The balance, its full history, and a shortcut to move what's left before archiving.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/budgets-light.png" width="220" alt="Budgets with a progress bar and the amount left for each category" /><br />
      <sub><b>Budgets.</b> What's spent and what's left for each category this month.</sub>
    </td>
  </tr>
</table>

### Dark mode

<p align="center">
  <img src="docs/screenshots/overview-dark.png" width="220" alt="Overview in dark mode" />
  <img src="docs/screenshots/reports-dark.png" width="220" alt="Reports in dark mode" />
</p>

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

Scanning needs an API key from either provider. Pick one in **More, Receipt scanning** and paste its key there:

- **Gemini**: create a key at [aistudio.google.com](https://aistudio.google.com). The free tier costs nothing within its daily limits, but Google may use free-tier photos to improve its products.
- **Claude**: create a key at [console.anthropic.com](https://console.anthropic.com) under API keys. It needs prepaid API credit; a Claude Pro plan doesn't include it. Each scan costs a fraction of a cent.

## Install it on your phone

Expo Go is for development. To keep BillFly on your phone with its own icon and splash screen, build an APK.

**With EAS (no Android toolchain needed).** Create a free Expo account, then:

```bash
npx eas-cli build --platform android --profile preview
```

When it finishes, open the link on your phone and install the APK.

**On your own machine.** Needs JDK 17 and the Android SDK (Android Studio installs both). Generate the native project, then build:

```bash
npx expo prebuild --platform android
```

```bash
cd android && ./gradlew assembleRelease
```

The APK is at `android/app/build/outputs/apk/release/app-release.apk`. Copy it to your phone (USB file transfer, Drive or a chat app), open it, and allow installs from that app when Android asks. With the phone connected over USB and USB debugging on, `npm run android:release` builds and installs it in one step.

This APK is signed with your machine's debug key: fine for your own phone, not accepted by the Play Store. Updates keep your data as long as you build on the same machine. For the Play Store, use `npx eas-cli build --platform android --profile production`.

## Your data

Everything is stored in `ledger.db` inside the app's private storage. Uninstalling the app deletes it. Save a backup from **More, Backup & export** and keep the file somewhere safe (Drive, email to yourself). Restoring replaces everything in the app with the backup's contents.

The one exception to "nothing leaves the phone" is receipt scanning: each photo you scan is sent to Anthropic or Google, whichever you picked, to be read. Your API keys are kept in Android's secure storage and are never written to backups or exports.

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
