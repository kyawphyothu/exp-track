import type { categories, currencies } from "./schema";

// Mirrors drizzle/0001_seed.sql and 0002_add-thb.sql; a reset should look like a first launch.
export const DEFAULT_CURRENCIES: (typeof currencies.$inferInsert)[] = [
  { code: "USD", name: "US Dollar", symbol: "$", decimals: 2 },
  { code: "MMK", name: "Myanmar Kyat", symbol: "K", decimals: 0 },
  { code: "VND", name: "Vietnamese Dong", symbol: "₫", decimals: 0 },
  { code: "THB", name: "Thai Baht", symbol: "฿", decimals: 2 },
];

export const DEFAULT_CATEGORIES: (typeof categories.$inferInsert)[] = [
  { name: "Food", kind: "expense", icon: "restaurant", sortOrder: 1 },
  { name: "Transport", kind: "expense", icon: "directions-bus", sortOrder: 2 },
  { name: "Rent", kind: "expense", icon: "home", sortOrder: 3 },
  { name: "Bills", kind: "expense", icon: "receipt-long", sortOrder: 4 },
  { name: "Shopping", kind: "expense", icon: "shopping-bag", sortOrder: 5 },
  { name: "Health", kind: "expense", icon: "local-hospital", sortOrder: 6 },
  { name: "Other", kind: "expense", icon: "more-horiz", sortOrder: 99 },
  { name: "Salary", kind: "income", icon: "payments", sortOrder: 1 },
  { name: "Freelance", kind: "income", icon: "work", sortOrder: 2 },
  { name: "Gift", kind: "income", icon: "card-giftcard", sortOrder: 3 },
  { name: "Other", kind: "income", icon: "more-horiz", sortOrder: 99 },
];
