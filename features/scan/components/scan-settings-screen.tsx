import { useEffect, useState } from "react";
import { View } from "react-native";

import { AppButton, AppText, ErrorState, LoadingState, Screen, SectionHeader, TextField } from "@/components/common";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

import { getApiKey, maskKey, removeApiKey, saveApiKey } from "../api-key-store";
import { keyFormatProblem } from "../scan-errors";

type KeyState = { status: "loading" } | { status: "error"; error: unknown } | { status: "ready"; saved: string | null };

export function ScanSettingsScreen() {
  const [state, setState] = useState<KeyState>({ status: "loading" });
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string>();

  const load = () => {
    setState({ status: "loading" });
    getApiKey()
      .then((saved) => setState({ status: "ready", saved }))
      .catch((error: unknown) => setState({ status: "error", error }));
  };
  useEffect(load, []);

  if (state.status === "loading") return <LoadingState label="Loading" />;
  if (state.status === "error") return <ErrorState title="Couldn't read the saved key" error={state.error} onRetry={load} />;

  const save = async () => {
    const value = draft.trim();
    const problem = keyFormatProblem(value);
    if (problem) {
      setDraftError(problem);
      return;
    }
    try {
      await saveApiKey(value);
      setDraft("");
      setDraftError(undefined);
      setState({ status: "ready", saved: value });
      notify("API key saved");
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  const remove = async () => {
    try {
      await removeApiKey();
      setState({ status: "ready", saved: null });
      notify("API key removed");
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  return (
    <Screen scroll>
      <AppText className="pt-4">
        BillFly reads receipt photos with Claude, using your own Anthropic API key. Each scan sends one photo to
        Anthropic and uses a small amount of your API credit.
      </AppText>

      <SectionHeader title="Saved key" />
      {state.saved ? (
        <View className="flex-row items-center justify-between gap-3">
          <AppText numeric>{maskKey(state.saved)}</AppText>
          <AppButton label="Remove key" variant="outline" onPress={remove} />
        </View>
      ) : (
        <AppText tone="muted">No key saved. Scanning is off until you add one.</AppText>
      )}

      <SectionHeader title={state.saved ? "Replace key" : "Add key"} />
      <TextField
        label="Anthropic API key"
        value={draft}
        onChangeText={(text) => {
          setDraft(text);
          setDraftError(undefined);
        }}
        placeholder="sk-ant-…"
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        error={draftError}
        hint="Create one at console.anthropic.com under API keys."
      />
      <AppButton label="Save key" onPress={save} disabled={!draft.trim()} className="mt-4" />
      <AppText tone="muted" variant="caption" className="mt-4">
        The key stays in this phone's secure storage. It is never put in backups or exports.
      </AppText>
    </Screen>
  );
}
