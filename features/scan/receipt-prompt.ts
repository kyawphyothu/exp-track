/** Instructions shared by every provider so Claude and Gemini read slips the same way. */
export const SYSTEM_PROMPT = `You read photos of receipts, bills, payment slips and vouchers for a personal expense tracker.
Slips may be in English, Thai, Burmese or Vietnamese, and may be mobile banking transfer slips.

- total: the amount actually paid, after tax, discount and service charge. Ignore subtotals, cash tendered and change.
- currencyCode: work it out from the symbol, wording or country (฿ or บาท is THB, Ks or ကျပ် is MMK, ₫ or đ is VND). When the slip doesn't say, pick the most likely of the user's currencies.
- date: Thai slips often use Buddhist Era years (for example 2569); subtract 543 to get the Gregorian year.
- kind: income only for money the user received, such as an incoming transfer. Everything else is expense.
- categoryName: choose from the user's categories for that kind. Use null when none fits.
- isReceipt: false for anything that is not a receipt, bill, slip or voucher.

Use null for any field you can't read with confidence. A wrong amount is worse than a missing one.`;

export type ReceiptContext = {
  today: string;
  currencyCodes: string[];
  expenseCategories: string[];
  incomeCategories: string[];
};

/** The user's own lists, sent with each photo so the reply matches what the app can store. */
export function contextText(context: ReceiptContext): string {
  return [
    `Today is ${context.today}.`,
    `My currencies: ${context.currencyCodes.join(", ") || "none yet"}.`,
    `Expense categories: ${context.expenseCategories.join(", ")}.`,
    `Income categories: ${context.incomeCategories.join(", ")}.`,
  ].join("\n");
}
