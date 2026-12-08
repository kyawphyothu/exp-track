import { useLocalSearchParams } from "expo-router";

import { NotFoundState } from "@/components/common";
import { CategoryEditScreen } from "@/features/categories/components/category-edit-screen";
import { parseId } from "@/lib/params";

export default function EditCategoryRoute() {
  const id = parseId(useLocalSearchParams<{ id: string }>().id);
  return id ? <CategoryEditScreen id={id} /> : <NotFoundState what="Category" />;
}
