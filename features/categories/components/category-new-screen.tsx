import { useRouter } from "expo-router";

import { Screen } from "@/components/common";
import type { CategoryKind } from "@/db/schema";
import { notify } from "@/lib/notify";

import { createCategory } from "../mutations";
import { CategoryForm } from "./category-form";

export function CategoryNewScreen({ kind }: { kind: CategoryKind }) {
  const router = useRouter();
  return (
    <Screen scroll>
      <CategoryForm
        initial={{ name: "", kind, icon: "more-horiz" }}
        submitLabel="Create category"
        onSubmit={async (values) => {
          await createCategory(values);
          notify("Category created");
          router.back();
        }}
      />
    </Screen>
  );
}
