import { useLocalSearchParams } from "expo-router";

import { NotFoundState } from "@/components/common";
import { EditTransactionScreen } from "@/features/transactions/components/transaction-editor-screen";
import { parseId } from "@/lib/params";

export default function EditTransactionRoute() {
  const id = parseId(useLocalSearchParams<{ id: string }>().id);
  return id ? <EditTransactionScreen id={id} /> : <NotFoundState what="Entry" />;
}
