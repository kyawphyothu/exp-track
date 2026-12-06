import { useRouter } from "expo-router";

import { ErrorState } from "./states";

export function NotFoundState({ what }: { what: string }) {
  const router = useRouter();
  return (
    <ErrorState
      title={`${what} not found`}
      error="The link points to something that doesn't exist."
      onRetry={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      retryLabel="Go back"
    />
  );
}
