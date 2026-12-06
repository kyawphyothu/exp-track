import { useLocalSearchParams } from "expo-router";

import { NotFoundState } from "@/components/common";
import { AccountDetailScreen } from "@/features/accounts/components/account-detail-screen";
import { parseId } from "@/lib/params";

export default function AccountRoute() {
  const id = parseId(useLocalSearchParams<{ id: string }>().id);
  return id ? <AccountDetailScreen id={id} /> : <NotFoundState what="Account" />;
}
