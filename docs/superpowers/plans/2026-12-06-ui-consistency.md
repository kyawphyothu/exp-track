# UI consistency pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace one-off row tiles, group headings and intro lines with shared components, and give categories the same color in the Overview ring and the Reports bars.

**Architecture:**

- Three new components live in `components/common`: `IconTile`, `GroupLabel` and `ScreenIntro`.
- A new `theme/chart-colors.ts` owns the category hues and `categoryColor(scheme, rank)`.
- The screens swap their copies for these shared pieces.

**Tech Stack:** React Native, NativeWind, Jest.

**Spec:** `docs/superpowers/specs/2026-12-06-ui-consistency-design.md`

## Global Constraints

- No new dependencies.
- No visual changes beyond those the spec lists.
- UI text plain, in sentence case, with no em dashes. Comments explain why, in one line.

## Review Focus

- **A rank past the last hue, such as a seventh category, gets the "Other" gray rather than an undefined color.** Tested in Task 1.
- **The ring's "Other" slice still gets the gray, even when there are fewer than 5 named slices.** That can't happen today, because "Other" only exists when there are more than 5 categories, but the code should depend on the `other` flag, not on position.
- **A long currency symbol, such as `CHF` or `R$`, fits inside the 40×40 tile.** Use the caption size and `numberOfLines={1}`, and check it on the device.
- **Tile labels keep 4.5:1 contrast.** `mutedForeground` on `muted` was already used for icons, and the text uses the same pair.
- **Screen readers still announce group labels as headers.**

---

### Task 1: Category colors

**Files:**

- Create: `theme/chart-colors.ts`, `theme/chart-colors.test.ts`
- Modify: `theme/tokens.ts` (move `chartPalette` out), `features/overview/components/spending-donut.tsx`, `features/reports/components/category-bars.tsx`

- [ ] Write the tests:
  - `categoryColor("light", 0) === "#2F6FB3"`
  - `categoryColor("light", 4) === "#B9548A"`
  - `categoryColor("light", 5)` and `categoryColor("light", 9)` both equal the gray `"#8A8378"`
  - `categoryColor("dark", 0) === "#5089CF"`
- [ ] Implement `categoryColor(scheme: ColorScheme, rank: number): string`, plus `OTHER_RANK = 5`.
- [ ] In the donut, color `slice.other` with the "Other" gray and every other slice with `categoryColor(scheme, i)`.
- [ ] In `CategoryBars`, give each bar `backgroundColor: categoryColor(scheme, i)` instead of `bg-expense`/`bg-income`. The `slices` already arrive sorted largest first.
- [ ] Run `npx jest theme`. Expected: pass.

### Task 2: Shared pieces

**Files:**

- Create: `components/common/icon-tile.tsx`, `components/common/group-label.tsx`, `components/common/screen-intro.tsx`, and export all three from `components/common/index.ts`.
- Modify:
  - `components/common/list-row.tsx`
  - `features/budgets/components/budget-row.tsx`
  - `features/reports/components/category-bars.tsx`
  - `features/currencies/components/currency-list-screen.tsx`
  - `features/accounts/components/accounts-screen.tsx`
  - `features/categories/components/category-list-screen.tsx`
  - `features/budgets/components/budgets-screen.tsx`
  - `features/recurring/components/recurring-screen.tsx`
  - `features/accounts/components/account-detail-screen.tsx`
  - `docs/CODING_GUIDELINES.md`

**Interfaces:**

- `IconTile({ icon?: IconName; label?: string })`: a 40×40 `bg-muted` tile, `rounded-md`. With `label`, the text is a muted caption with `numberOfLines={1}`.
- `ListRow` gains `leading?: ReactNode`, which takes precedence over `icon`.
- `GroupLabel({ title: string })`
- `ScreenIntro({ children: ReactNode })`: muted text, `pt-3 pb-2`.

- [ ] Create the three components and export them.
- [ ] Swap each copy for its shared piece, as the spec lists.
- [ ] Run `make check`. Expected: pass.
- [ ] Screenshot the screens the spec names, in light and dark mode, and check the Review Focus items.
