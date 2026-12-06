import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { AppButton, AppText, ConfirmDialog, ErrorState, LoadingState, Screen } from "@/components/common";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import type { TransactionFormValues } from "@/features/transactions/schema";
import { errorMessage, UserError } from "@/lib/errors";
import { minorToInput } from "@/lib/money";
import { notify } from "@/lib/notify";
import { plural } from "@/lib/plural";

import { deleteRule, saveRule } from "../mutations";
import type { RuleView } from "../queries";
import { runDueRecurring } from "../run-due-recurring";
import { scheduleSchema, type ScheduleValues } from "../schedule";
import { useRule } from "../use-recurring";
import { ScheduleFields } from "./schedule-fields";

function useScheduleState(initial: ScheduleValues) {
  const [schedule, setSchedule] = useState(initial);
  const [intervalError, setIntervalError] = useState<string>();
  const validate = (): ScheduleValues => {
    const parsed = scheduleSchema.safeParse(schedule);
    if (parsed.success) {
      setIntervalError(undefined);
      return parsed.data;
    }
    const message = parsed.error.issues[0]?.message ?? "Check the repeat settings";
    setIntervalError(message);
    throw new UserError(`Repeat every: ${message.toLowerCase()}.`);
  };
  return { schedule, setSchedule, intervalError, validate };
}

function afterSave(router: ReturnType<typeof useRouter>, saved: string) {
  const added = runDueRecurring();
  notify(added > 0 ? `${saved}. Added ${plural(added, "due entry", "due entries")}.` : saved);
  router.back();
}

export function NewRecurringScreen() {
  const router = useRouter();
  const { schedule, setSchedule, intervalError, validate } = useScheduleState({
    frequency: "monthly",
    interval: "1",
    endDate: null,
    paused: false,
  });
  const initial: TransactionFormValues = {
    kind: "expense",
    amount: "",
    accountId: null,
    categoryId: null,
    toAccountId: null,
    toAmount: "",
    occurredAt: new Date(),
    note: "",
  };

  return (
    <Screen scroll>
      <TransactionForm
        initial={initial}
        submitLabel="Save recurring entry"
        dateLabel="First date"
        scheduleSlot={
          <>
            <ScheduleFields value={schedule} onChange={setSchedule} intervalError={intervalError} showPause={false} />
            <AppText variant="caption" tone="muted" className="mb-4">
              If the first date is in the past, the missed entries are added right away.
            </AppText>
          </>
        }
        onSubmit={async (values) => {
          await saveRule(values, validate());
          afterSave(router, "Recurring entry saved");
        }}
      />
    </Screen>
  );
}

export function EditRecurringScreen({ id }: { id: number }) {
  const router = useRouter();
  const { data, error, isLoading, reload } = useRule(id);

  if (isLoading) return <LoadingState label="Loading recurring entry" />;
  if (error) return <ErrorState title="Couldn't load this recurring entry" error={error} onRetry={reload} />;
  if (!data) {
    return (
      <ErrorState
        title="Recurring entry not found"
        error="It may have been deleted."
        onRetry={() => router.back()}
        retryLabel="Go back"
      />
    );
  }
  return <EditRecurringForm rule={data} />;
}

function EditRecurringForm({ rule }: { rule: RuleView }) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { schedule, setSchedule, intervalError, validate } = useScheduleState({
    frequency: rule.frequency,
    interval: String(rule.interval),
    endDate: rule.endDate,
    paused: rule.paused,
  });
  const initial: TransactionFormValues = {
    kind: rule.kind,
    amount: minorToInput(rule.amountMinor, rule.currency.decimals),
    accountId: rule.account.id,
    categoryId: rule.category?.id ?? null,
    toAccountId: rule.toAccount?.id ?? null,
    toAmount:
      rule.toAmountMinor != null && rule.toCurrency ? minorToInput(rule.toAmountMinor, rule.toCurrency.decimals) : "",
    occurredAt: rule.startDate,
    note: rule.note ?? "",
  };

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: "Edit recurring entry" }} />
      {rule.status === "account-archived" ? (
        <AppText tone="expense" className="mb-4">
          An account on this rule is archived, so no new entries are added. Restore the account or pick another one.
        </AppText>
      ) : null}
      <TransactionForm
        initial={initial}
        submitLabel="Save changes"
        dateLabel="First date"
        scheduleSlot={
          <ScheduleFields value={schedule} onChange={setSchedule} intervalError={intervalError} showPause />
        }
        onSubmit={async (values) => {
          await saveRule(values, validate(), rule.id);
          afterSave(router, "Recurring entry updated");
        }}
        footer={
          <View className="mt-3">
            <AppButton
              label="Delete recurring entry"
              variant="ghost"
              icon="delete-outline"
              onPress={() => setConfirmDelete(true)}
            />
          </View>
        }
      />
      <AppText variant="caption" tone="muted" className="mt-4">
        Changes apply to future entries. Entries already added stay as they are.
      </AppText>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this recurring entry?"
        message="No more entries will be added. Entries already in your ledger stay."
        confirmLabel="Delete"
        destructive
        onConfirm={async () => {
          try {
            await deleteRule(rule.id);
            notify("Recurring entry deleted");
            router.back();
          } catch (e) {
            notify(errorMessage(e));
          } finally {
            setConfirmDelete(false);
          }
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}
