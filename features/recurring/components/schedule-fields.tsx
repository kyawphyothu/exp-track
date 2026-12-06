import { View } from "react-native";

import { AppText, DateField, SegmentedControl, SwitchRow, TextField } from "@/components/common";
import type { Frequency } from "@/db/schema";
import { describeFrequency } from "@/lib/recurrence";

import type { ScheduleValues } from "../schedule";

const FREQUENCY_SEGMENTS: { value: Frequency; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

type Props = {
  value: ScheduleValues;
  onChange: (next: ScheduleValues) => void;
  intervalError?: string;
  showPause: boolean;
};

export function ScheduleFields({ value, onChange, intervalError, showPause }: Props) {
  const set = (patch: Partial<ScheduleValues>) => onChange({ ...value, ...patch });
  const interval = Number(value.interval);
  const summary = Number.isInteger(interval) && interval >= 1 ? describeFrequency(value.frequency, interval) : null;

  return (
    <View>
      <AppText variant="label" className="mb-2">
        Repeats
      </AppText>
      <View className="mb-4">
        <SegmentedControl
          accessibilityLabel="Repeats"
          segments={FREQUENCY_SEGMENTS}
          value={value.frequency}
          onChange={(frequency) => set({ frequency })}
        />
      </View>
      <TextField
        label="Repeat every"
        value={value.interval}
        onChangeText={(text) => set({ interval: text })}
        keyboardType="number-pad"
        error={intervalError}
        hint={summary ?? undefined}
        maxLength={3}
      />
      <DateField
        label="Ends"
        value={value.endDate}
        onChange={(endDate) => set({ endDate })}
        emptyLabel="Never"
        onClear={() => set({ endDate: null })}
      />
      {showPause ? (
        <SwitchRow
          label="Paused"
          description="No new entries are added while paused."
          value={value.paused}
          onChange={(paused) => set({ paused })}
        />
      ) : null}
    </View>
  );
}
