export type MoneyFormat = {
  symbol: string;
  decimals: number;
};

const MINUS = "−";

const formatters = new Map<number, Intl.NumberFormat>();

function numberFormat(decimals: number): Intl.NumberFormat {
  let formatter = formatters.get(decimals);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    formatters.set(decimals, formatter);
  }
  return formatter;
}

export type ParseResult =
  | { ok: true; minor: number }
  | { ok: false; error: string };

/** Parses user input like "1,234.5" into integer minor units for a currency. */
export function parseAmount(input: string, decimals: number): ParseResult {
  const cleaned = input.replace(/[,\s]/g, "");
  if (cleaned === "") return { ok: false, error: "Enter an amount" };
  if (!/^\d*\.?\d*$/.test(cleaned) || cleaned === ".") {
    return { ok: false, error: "Use digits and one decimal point" };
  }
  const [whole = "", fraction = ""] = cleaned.split(".");
  if (fraction.length > decimals) {
    return {
      ok: false,
      error: decimals === 0 ? "This currency has no decimals" : `Use at most ${decimals} decimal places`,
    };
  }
  const minor = Number(whole || "0") * 10 ** decimals + Number(fraction.padEnd(decimals, "0") || "0");
  if (!Number.isSafeInteger(minor)) return { ok: false, error: "Amount is too large" };
  return { ok: true, minor };
}

/** Inverse of parseAmount, for prefilling an input. */
export function minorToInput(minor: number, decimals: number): string {
  if (decimals === 0) return String(minor);
  const abs = Math.abs(minor);
  const whole = Math.floor(abs / 10 ** decimals);
  const fraction = String(abs % 10 ** decimals).padStart(decimals, "0").replace(/0+$/, "");
  const text = fraction ? `${whole}.${fraction}` : String(whole);
  return minor < 0 ? `-${text}` : text;
}

type SignMode = "auto" | "always" | "never";

/** "$1,234.50", "K 15,000", "−$3.00". Symbols ending in a letter get a space. */
export function formatMoney(
  minor: number,
  currency: MoneyFormat,
  sign: SignMode = "auto",
): string {
  const value = Math.abs(minor) / 10 ** currency.decimals;
  const digits = numberFormat(currency.decimals).format(value);
  const gap = /\p{L}$/u.test(currency.symbol) ? " " : "";
  const body = `${currency.symbol}${gap}${digits}`;
  if (sign === "never" || minor === 0) return body;
  if (minor < 0) return `${MINUS}${body}`;
  return sign === "always" ? `+${body}` : body;
}

/** Share of a part in a whole, 0..1, safe for zero totals. */
export function share(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(1, Math.max(0, part / total));
}
