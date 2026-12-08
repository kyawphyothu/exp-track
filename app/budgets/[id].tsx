import { useLocalSearchParams } from "expo-router";

import { NotFoundState } from "@/components/common";
import { BudgetEditorScreen } from "@/features/budgets/components/budget-editor-screen";
import { parseId } from "@/lib/params";

/** "new" creates a budget; a numeric id edits one. */
export default function BudgetRoute() {
  const { id: raw } = useLocalSearchParams<{ id: string }>();
  if (raw === "new") return <BudgetEditorScreen id={null} />;
  const id = parseId(raw);
  return id ? <BudgetEditorScreen id={id} /> : <NotFoundState what="Budget" />;
}
