import { useLocalSearchParams } from "expo-router";

import { NotFoundState } from "@/components/common";
import { EditAccountScreen } from "@/features/accounts/components/account-editor-screens";
import { parseId } from "@/lib/params";

export default function EditAccountRoute() {
  const id = parseId(useLocalSearchParams<{ id: string }>().id);
  return id ? <EditAccountScreen id={id} /> : <NotFoundState what="Account" />;
}
