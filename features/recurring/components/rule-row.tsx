import { useRouter } from "expo-router";

import { AmountText, ListRow, type IconName } from "@/components/common";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { describeFrequency } from "@/lib/recurrence";

import { ruleTitle, type RuleView } from "../queries";

const STATUS_TEXT: Record<RuleView["status"], (rule: RuleView) => string> = {
  active: (r) => `Next ${formatDate(r.nextRunAt)}`,
  paused: () => "Paused",
  ended: () => "Ended",
  "account-archived": () => "Stopped: account archived",
};

export function RuleRow({ rule }: { rule: RuleView }) {
  const router = useRouter();
  const title = ruleTitle(rule);
  const subtitle = [
    describeFrequency(rule.frequency, rule.interval),
    STATUS_TEXT[rule.status](rule),
    rule.account.name,
  ].join(" · ");
  const icon = (rule.kind === "transfer" ? "swap-horiz" : (rule.category?.icon ?? "label")) as IconName;

  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      icon={icon}
      ruled
      onPress={() => router.push({ pathname: "/recurring/[id]", params: { id: String(rule.id) } })}
      accessibilityLabel={`${title}, ${rule.kind} ${formatMoney(rule.amountMinor, rule.currency)}, ${subtitle}`}
      accessibilityHint="Edit this recurring entry"
      trailing={<AmountText minor={rule.amountMinor} currency={rule.currency} kind={rule.kind} align="right" />}
    />
  );
}
