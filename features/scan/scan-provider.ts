export const SCAN_PROVIDERS = ["claude", "gemini"] as const;
export type ScanProvider = (typeof SCAN_PROVIDERS)[number];

type ProviderInfo = {
  name: string;
  company: string;
  keyLabel: string;
  placeholder: string;
  keyHint: string;
};

export const PROVIDERS: Record<ScanProvider, ProviderInfo> = {
  claude: {
    name: "Claude",
    company: "Anthropic",
    keyLabel: "Anthropic API key",
    placeholder: "sk-ant-…",
    keyHint: "Create one at console.anthropic.com under API keys.",
  },
  gemini: {
    name: "Gemini",
    company: "Google",
    keyLabel: "Gemini API key",
    placeholder: "AIza…",
    keyHint: "Create one at aistudio.google.com under Get API key.",
  },
};

export function isScanProvider(value: string | null): value is ScanProvider {
  return SCAN_PROVIDERS.some((p) => p === value);
}

/** Secure-store entry per provider. Claude's name predates Gemini support, so saved keys keep working. */
export function apiKeyName(provider: ScanProvider): string {
  return provider === "claude" ? "anthropic-api-key" : "gemini-api-key";
}
