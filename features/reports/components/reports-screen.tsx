import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import {
  AppText,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  MonthStepper,
  Screen,
  SectionHeader,
  SegmentedControl,
  TotalRow,
} from "@/components/common";
import { defaultFirst } from "@/features/settings/default-currency";
import { useDefaultCurrencyCode } from "@/features/settings/use-default-currency";
import { formatMonth, startOfMonth } from "@/lib/dates";

import type { ReportKind } from "../queries";
import { useCategoryBreakdown, useMonthlyFlows, useReportCurrencies } from "../use-reports";
import { CategoryBars } from "./category-bars";
import { MonthTrend } from "./month-trend";

const KIND_SEGMENTS = [
  { value: "expense" as const, label: "Spent" },
  { value: "income" as const, label: "Earned" },
];

export function ReportsScreen() {
  const router = useRouter();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [kind, setKind] = useState<ReportKind>("expense");
  const [pickedCurrencyId, setPickedCurrencyId] = useState<number | null>(null);

  const currencies = useReportCurrencies();
  const defaultCode = useDefaultCurrencyCode();
  const list = defaultFirst(currencies.data ?? [], defaultCode.data);
  const currency = list.find((c) => c.id === pickedCurrencyId) ?? list[0] ?? null;
  const breakdown = useCategoryBreakdown(month, kind, currency?.id ?? null);
  const flows = useMonthlyFlows(month, currency?.id ?? null);

  if (currencies.isLoading || defaultCode.isLoading) return <LoadingState label="Loading reports" />;
  if (currencies.error)
    return <ErrorState title="Couldn't load reports" error={currencies.error} onRetry={currencies.reload} />;
  if (!currency) {
    return (
      <Screen>
        <EmptyState
          icon="bar-chart"
          title="Nothing to report yet"
          message="Reports appear once you record some income or spending."
          action={{ label: "Add entry", onPress: () => router.push("/transaction/new") }}
        />
      </Screen>
    );
  }

  const slices = breakdown.data ?? [];
  const total = slices.reduce((sum, s) => sum + s.totalMinor, 0);
  const question = kind === "expense" ? "Where did the money go?" : "Where did the money come from?";

  return (
    <Screen scroll>
      <MonthStepper month={month} onChange={setMonth} />

      {list.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="-mx-4"
          contentContainerClassName="gap-2 py-2 px-4"
        >
          {list.map((c) => (
            <Chip
              key={c.id}
              label={c.code}
              selected={c.id === currency.id}
              onPress={() => setPickedCurrencyId(c.id)}
              accessibilityHint={`Show the report in ${c.code}`}
            />
          ))}
        </ScrollView>
      ) : null}

      <View className="mt-2">
        <SegmentedControl accessibilityLabel="Report type" segments={KIND_SEGMENTS} value={kind} onChange={setKind} />
      </View>

      <SectionHeader title={question} />
      {breakdown.isLoading ? (
        <LoadingState label="Loading categories" />
      ) : breakdown.error ? (
        <ErrorState title="Couldn't load categories" error={breakdown.error} onRetry={breakdown.reload} />
      ) : slices.length === 0 ? (
        <EmptyState
          compact
          icon="event-busy"
          title={kind === "expense" ? "No spending this month" : "No income this month"}
          message={`Nothing recorded in ${currency.code} for ${formatMonth(month)}.`}
        />
      ) : (
        <>
          <CategoryBars slices={slices} totalMinor={total} currency={currency} kind={kind} />
          <TotalRow
            label={kind === "expense" ? "Total spent" : "Total earned"}
            minor={total}
            currency={currency}
            emphasis
          />
        </>
      )}

      <SectionHeader title="How do the last six months compare?" />
      {flows.isLoading ? (
        <LoadingState label="Loading trend" />
      ) : flows.error ? (
        <ErrorState title="Couldn't load the trend" error={flows.error} onRetry={flows.reload} />
      ) : (
        <MonthTrend flows={flows.data ?? []} currency={currency} selected={month} />
      )}
      <AppText variant="caption" tone="muted" className="mt-3 mb-6">
        Transfers between your own accounts are left out. Each currency is reported on its own.
      </AppText>
    </Screen>
  );
}
