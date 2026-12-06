import { formatMoney, type MoneyFormat } from "@/lib/money";

import { AppText, type AppTextProps, type TextTone } from "./app-text";

export type AmountKind = "income" | "expense" | "transfer" | "neutral";

const toneByKind: Record<AmountKind, TextTone> = {
  income: "income",
  expense: "expense",
  transfer: "default",
  neutral: "default",
};

type Props = Omit<AppTextProps, "children" | "tone"> & {
  minor: number;
  currency: MoneyFormat;
  kind?: AmountKind;
  /** Colors negative values as expense when kind is neutral. */
  signed?: boolean;
};

/** Money figure: income reads "+", expense "−", aligned with tabular digits. */
export function AmountText({ minor, currency, kind = "neutral", signed, variant = "body", ...props }: Props) {
  let text: string;
  let tone: TextTone = toneByKind[kind];
  if (kind === "income") text = formatMoney(Math.abs(minor), currency, "always");
  else if (kind === "expense") text = formatMoney(-Math.abs(minor), currency);
  else text = formatMoney(minor, currency);
  if (kind === "neutral" && signed && minor < 0) tone = "expense";

  return (
    <AppText variant={variant} tone={tone} numeric {...props}>
      {text}
    </AppText>
  );
}
