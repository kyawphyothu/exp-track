import type { ReactElement } from "react";
import { SectionList, View } from "react-native";

import { AppText } from "@/components/common";
import { formatDayHeading } from "@/lib/dates";

import { groupByDay } from "../grouping";
import type { TransactionView } from "../queries";
import { CurrencyAmounts } from "./currency-amounts";
import { TransactionRow } from "./transaction-row";

type Props = {
  rows: TransactionView[];
  perspectiveAccountId?: number;
  header?: ReactElement;
  empty: ReactElement;
  withFab?: boolean;
};

export function TransactionList({
  rows,
  perspectiveAccountId,
  header,
  empty,
  withFab,
}: Props) {
  const sections = groupByDay(rows, perspectiveAccountId);
  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => String(item.id)}
      contentContainerClassName={`px-4 ${withFab ? "pb-28" : "pb-10"}`}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      renderSectionHeader={({ section }) => (
        <View className="flex-row items-end justify-between pt-5 pb-1 border-b border-foreground">
          <AppText variant="label" accessibilityRole="header">
            {formatDayHeading(section.date)}
          </AppText>
          {section.net.length ? (
            <CurrencyAmounts amounts={section.net} />
          ) : null}
        </View>
      )}
      renderItem={({ item }) => (
        <TransactionRow
          item={item}
          perspectiveAccountId={perspectiveAccountId}
        />
      )}
    />
  );
}
