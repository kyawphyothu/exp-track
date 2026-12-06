import { useLocalSearchParams } from "expo-router";

import { CategoryNewScreen } from "@/features/categories/components/category-new-screen";

export default function NewCategoryRoute() {
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  return <CategoryNewScreen kind={kind === "income" ? "income" : "expense"} />;
}
