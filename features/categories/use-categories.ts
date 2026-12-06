import type { CategoryKind } from "@/db/schema";
import { useLiveData } from "@/db/use-live-data";

import { getCategory, listCategories } from "./queries";

export function useCategories(kind?: CategoryKind, includeArchived = false) {
  return useLiveData(() => listCategories(kind, includeArchived), ["categories"], [kind, includeArchived]);
}

export function useCategory(id: number) {
  return useLiveData(() => getCategory(id), ["categories"], [id]);
}
