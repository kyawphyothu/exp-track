import { useLocalSearchParams } from "expo-router";

import { NotFoundState } from "@/components/common";
import { EditRecurringScreen } from "@/features/recurring/components/recurring-editor-screen";
import { parseId } from "@/lib/params";

export default function EditRecurringRoute() {
  const id = parseId(useLocalSearchParams<{ id: string }>().id);
  return id ? <EditRecurringScreen id={id} /> : <NotFoundState what="Recurring entry" />;
}
