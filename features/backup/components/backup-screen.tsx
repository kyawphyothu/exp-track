import { useState } from "react";
import { View } from "react-native";

import { AppButton, AppText, ConfirmDialog, Screen, SectionHeader } from "@/components/common";
import { formatDate } from "@/lib/dates";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";
import { plural } from "@/lib/plural";

import type { Backup } from "../backup-format";
import { exportBackup, exportCsv } from "../export-data";
import { pickBackup, restoreBackup } from "../restore-data";

type Busy = "csv" | "backup" | "pick" | "restore" | null;

export function BackupScreen() {
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState<Backup | null>(null);

  const run = async (kind: Exclude<Busy, null>, task: () => Promise<void>) => {
    setBusy(kind);
    setError(undefined);
    try {
      await task();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen scroll>
      <SectionHeader title="Export entries" className="pt-2" />
      <AppText tone="muted" className="mb-3">
        A CSV file with every entry, for a spreadsheet. It can&apos;t be imported back.
      </AppText>
      <AppButton
        label="Export CSV"
        icon="table-view"
        variant="outline"
        loading={busy === "csv"}
        disabled={busy !== null}
        onPress={() =>
          run("csv", async () => {
            const count = await exportCsv();
            notify(`Exported ${plural(count, "entry", "entries")}`);
          })
        }
      />

      <SectionHeader title="Back up" />
      <AppText tone="muted" className="mb-3">
        Saves accounts, categories, entries, budgets and recurring entries to one file. Keep it in Drive or send it to
        yourself.
      </AppText>
      <AppButton
        label="Save backup file"
        icon="save-alt"
        loading={busy === "backup"}
        disabled={busy !== null}
        onPress={() => run("backup", exportBackup)}
      />

      <SectionHeader title="Restore" />
      <AppText tone="muted" className="mb-3">
        Replaces everything in the app with the contents of a backup file.
      </AppText>
      <AppButton
        label="Restore from file"
        icon="restore"
        variant="outline"
        loading={busy === "pick" || busy === "restore"}
        disabled={busy !== null}
        onPress={() =>
          run("pick", async () => {
            const backup = await pickBackup();
            if (backup) setPending(backup);
          })
        }
      />

      {error ? (
        <View className="mt-4">
          <AppText tone="expense" accessibilityLiveRegion="polite">
            {error}
          </AppText>
        </View>
      ) : null}

      <ConfirmDialog
        open={pending !== null}
        title="Replace all data?"
        message={
          pending
            ? `This backup from ${formatDate(new Date(pending.exportedAt))} has ${plural(pending.accounts.length, "account", "accounts")} and ${plural(pending.transactions.length, "entry", "entries")}. Everything in the app now will be replaced. This can't be undone.`
            : ""
        }
        confirmLabel="Replace"
        destructive
        busy={busy === "restore"}
        onConfirm={() =>
          run("restore", async () => {
            if (!pending) return;
            try {
              restoreBackup(pending);
              notify("Backup restored");
            } finally {
              setPending(null);
            }
          })
        }
        onCancel={() => setPending(null)}
      />
    </Screen>
  );
}
