# UI consistency pass

## Why

Screens build their own one-off copies of the same piece, so the same thing looks slightly different from place to place:

- List rows with and without icon tiles.
- Three hand-made headings.
- Intro text with uneven spacing.
- Categories colored one way in the Overview ring and another way in the Reports bars.

The goal is for every screen to read as one ledger. It's a tidy-up, not a redesign.

## Goals

- One shared piece for each repeated pattern, in `components/common`, used everywhere that pattern appears.
- A category has the same color in the Overview ring and the Reports bars.

## Non-goals

- New colors, fonts or layout direction.
- Changes to the tab bar or headers.
- Changes to the transitions.

## Approaches

- **Codify what exists (chosen):** pick the dominant existing style for each pattern, make it a shared component, and replace the copies.
- A visual restyle: rejected. You asked for consistency, not a new look.
- **Reports bar colors:** match the Overview ring (A, chosen) rather than keep brick red (B).

## Design

1. **`IconTile`** (new, `components/common/icon-tile.tsx`)
   - The 40×40 muted tile that `ListRow` already draws.
   - It takes `icon`, or `label` for a short text such as a currency symbol.
   - `ListRow` uses it internally. A new `leading` prop lets a row pass its own tile.
   - Used in:
     - Currencies: the tile shows the symbol (K, ฿, $, ₫).
     - `BudgetRow`: a tile replaces the bare icon.
     - Reports `CategoryBars`: a tile replaces the bare icon.
2. **`GroupLabel`** (new)
   - The small muted header above a group: `variant="label" tone="muted"`, `pt-6 pb-1`, `accessibilityRole="header"`.
   - Replaces the copies in `accounts-screen.tsx` and `category-list-screen.tsx`.
3. **`ScreenIntro`** (new)
   - The muted explanation line at the top of a list screen, with one set of padding (`pt-3 pb-2`).
   - Replaces the copies on Budgets, Recurring and Currencies.
4. **Account page "History"** uses `SectionHeader` instead of its own heading.
5. **Category colors**
   - A new `theme/chart-colors.ts` holds `chartPalette` (moved from `tokens.ts`) and `categoryColor(scheme, rank)`.
   - Ranks 0 to 4 get the five hues in order. Rank 5 and above get the gray used for "Other".
   - Both the ring and `CategoryBars` call it with the category's rank by amount, largest first.
   - So the same month and currency always produce the same colors in both places.
   - This applies to the Earned view in Reports too.
6. **Docs**
   - Add `IconTile`, `GroupLabel` and `ScreenIntro` to the list of common parts in `docs/CODING_GUIDELINES.md`.

## Trade-off

Colors follow rank, not the category itself. Five hues can't give every category its own color without repeats inside one chart. So Rent is blue whenever it's the biggest spend, and a different month can reorder the colors. Overview and Reports for the same month always agree.

## Verification

- `make check` passes.
- Screenshots on the emulator, in light and dark mode:
  - Overview
  - Reports (Spent and Earned)
  - Accounts
  - Categories (with an archived category, if there is one)
  - Budgets
  - Recurring
  - Currencies
  - An account page
- The Reports bar colors must match the ring for the current month.
