import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

import { AppButton, AppText, EmptyState, ErrorState, LoadingState, Screen } from "@/components/common";
import { listAccounts } from "@/features/accounts/queries";
import { errorMessage } from "@/lib/errors";

import { PROVIDERS, type ScanProvider } from "../scan-provider";
import { getApiKey, getScanProvider } from "../scan-settings-store";
import { pickPhoto, type PhotoSource } from "../pick-photo";
import { scanReceipt } from "../scan-receipt";

type Phase = { status: "idle" } | { status: "reading" } | { status: "error"; message: string };

export function ScanScreen() {
  const router = useRouter();
  const [ready, setReady] = useState<{ provider: ScanProvider; hasKey: boolean; hasAccount: boolean } | null>(null);
  const [phase, setPhase] = useState<Phase>({ status: "idle" });

  // Re-checked on focus so a key or account added in another screen is picked up on return.
  useFocusEffect(
    useCallback(() => {
      const check = async () => {
        const provider = await getScanProvider().catch((): ScanProvider => "claude");
        const [key, accounts] = await Promise.all([
          getApiKey(provider).catch(() => null),
          listAccounts().catch(() => []),
        ]);
        setReady({ provider, hasKey: !!key, hasAccount: accounts.length > 0 });
      };
      void check();
    }, []),
  );

  const scan = async (source: PhotoSource) => {
    try {
      const photo = await pickPhoto(source);
      if (!photo) return;
      setPhase({ status: "reading" });
      const prefill = await scanReceipt(photo);
      router.replace({
        pathname: "/transaction/new",
        params: {
          source: "scan",
          kind: prefill.kind,
          occurredAt: String(prefill.occurredAt),
          ...(prefill.amount ? { amount: prefill.amount } : {}),
          ...(prefill.accountId ? { accountId: String(prefill.accountId) } : {}),
          ...(prefill.categoryId ? { categoryId: String(prefill.categoryId) } : {}),
          ...(prefill.note ? { note: prefill.note } : {}),
        },
      });
    } catch (e) {
      setPhase({ status: "error", message: errorMessage(e, "Couldn't scan this photo. Try again.") });
    }
  };

  if (ready === null) return <LoadingState label="Getting the scanner ready" />;
  if (phase.status === "reading") return <LoadingState label="Reading the receipt" />;
  if (phase.status === "error") {
    return <ErrorState title="Couldn't scan that" error={phase.message} onRetry={() => setPhase({ status: "idle" })} />;
  }

  if (!ready.hasAccount) {
    return (
      <Screen>
        <EmptyState
          icon="account-balance-wallet"
          title="Add an account first"
          message="A scanned receipt is saved to one of your accounts. Add the wallet or bank you paid from, then scan."
          action={{ label: "Add account", onPress: () => router.push("/account/new") }}
        />
      </Screen>
    );
  }

  if (!ready.hasKey) {
    return (
      <Screen>
        <EmptyState
          icon="key"
          title="Scanning needs an API key"
          message={`BillFly is set to read photos with ${PROVIDERS[ready.provider].name}. Add your ${PROVIDERS[ready.provider].keyLabel} once and scanning is ready.`}
          action={{ label: "Set up scanning", onPress: () => router.push("/scan-settings") }}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <View className="pt-4">
        <AppText>
          Take a photo of a receipt, bill or payment slip. BillFly reads the total, date and shop, then opens a new
          entry for you to check.
        </AppText>
        <AppText tone="muted" variant="caption" className="mt-2">
          Lay the slip flat in good light with the total in view.
        </AppText>
      </View>
      <View className="mt-6 gap-3">
        <AppButton label="Take photo" icon="photo-camera" onPress={() => scan("camera")} />
        <AppButton label="Choose from photos" icon="photo-library" variant="outline" onPress={() => scan("library")} />
      </View>
      <AppText tone="muted" variant="caption" className="mt-6">
        The photo is sent to {PROVIDERS[ready.provider].company} to be read. Nothing else leaves this phone.
      </AppText>
    </Screen>
  );
}
