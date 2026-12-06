import { useEffect, useState } from "react";
import { View } from "react-native";

import {
  AppButton,
  AppText,
  ErrorState,
  LoadingState,
  Screen,
  SectionHeader,
  SegmentedControl,
  TextField,
} from "@/components/common";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

import { keyFormatProblem } from "../scan-errors";
import { PROVIDERS, SCAN_PROVIDERS, type ScanProvider } from "../scan-provider";
import { getApiKey, getScanProvider, maskKey, removeApiKey, saveApiKey, setScanProvider } from "../scan-settings-store";

type ScanSettings =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | { status: "ready"; provider: ScanProvider; keys: Record<ScanProvider, string | null> };

const PROVIDER_SEGMENTS = SCAN_PROVIDERS.map((value) => ({ value, label: PROVIDERS[value].name }));

const ABOUT: Record<ScanProvider, string> = {
  claude:
    "Claude reads receipt photos using your own Anthropic API key. Each scan sends one photo to Anthropic and uses a small amount of prepaid API credit. A Claude Pro plan doesn't include API credit.",
  gemini:
    "Gemini reads receipt photos using your own Google API key. Gemini's free tier costs nothing within its daily limits, but Google may use the photos you send to improve its products.",
};

export function ScanSettingsScreen() {
  const [state, setState] = useState<ScanSettings>({ status: "loading" });
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string>();

  const fetchSettings = () => {
    Promise.all([getScanProvider(), getApiKey("claude"), getApiKey("gemini")])
      .then(([provider, claude, gemini]) => setState({ status: "ready", provider, keys: { claude, gemini } }))
      .catch((error: unknown) => setState({ status: "error", error }));
  };
  useEffect(fetchSettings, []);
  const load = () => {
    setState({ status: "loading" });
    fetchSettings();
  };

  if (state.status === "loading") return <LoadingState label="Loading" />;
  if (state.status === "error")
    return <ErrorState title="Couldn't read scan settings" error={state.error} onRetry={load} />;

  const { provider, keys } = state;
  const info = PROVIDERS[provider];
  const saved = keys[provider];

  const choose = async (next: ScanProvider) => {
    setState({ ...state, provider: next });
    setDraft("");
    setDraftError(undefined);
    try {
      await setScanProvider(next);
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  const save = async () => {
    const value = draft.trim();
    const problem = keyFormatProblem(provider, value);
    if (problem) {
      setDraftError(problem);
      return;
    }
    try {
      await saveApiKey(provider, value);
      setDraft("");
      setDraftError(undefined);
      setState({ ...state, keys: { ...keys, [provider]: value } });
      notify("API key saved");
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  const remove = async () => {
    try {
      await removeApiKey(provider);
      setState({ ...state, keys: { ...keys, [provider]: null } });
      notify("API key removed");
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  return (
    <Screen scroll>
      <SectionHeader title="Read photos with" />
      <SegmentedControl
        segments={PROVIDER_SEGMENTS}
        value={provider}
        onChange={choose}
        accessibilityLabel="Read photos with"
      />
      <AppText className="mt-4">{ABOUT[provider]}</AppText>

      <SectionHeader title="Saved key" />
      {saved ? (
        <View className="flex-row items-center justify-between gap-3">
          <AppText numeric>{maskKey(saved)}</AppText>
          <AppButton label="Remove key" variant="outline" onPress={remove} />
        </View>
      ) : (
        <AppText tone="muted">
          No {info.name} key saved. Scanning with {info.name} is off until you add one.
        </AppText>
      )}

      <SectionHeader title={saved ? "Replace key" : "Add key"} />
      <TextField
        key={provider}
        label={info.keyLabel}
        value={draft}
        onChangeText={(text) => {
          setDraft(text);
          setDraftError(undefined);
        }}
        placeholder={info.placeholder}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        error={draftError}
        hint={info.keyHint}
      />
      <AppButton label="Save key" onPress={save} disabled={!draft.trim()} className="mt-4" />
      <AppText tone="muted" variant="caption" className="mt-4">
        Keys stay in this phone&apos;s secure storage. They are never put in backups or exports.
      </AppText>
    </Screen>
  );
}
