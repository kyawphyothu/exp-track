import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { AppButton, AppText, ConfirmDialog, ErrorState, LoadingState, Screen } from "@/components/common";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

import { deleteCategory, setCategoryArchived, updateCategory } from "../mutations";
import { useCategory } from "../use-categories";
import { CategoryForm } from "./category-form";

export function CategoryEditScreen({ id }: { id: number }) {
  const router = useRouter();
  const { data: category, error, isLoading, reload } = useCategory(id);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  if (isLoading) return <LoadingState label="Loading category" />;
  if (error) return <ErrorState title="Couldn't load this category" error={error} onRetry={reload} />;
  if (!category) {
    return (
      <ErrorState
        title="Category not found"
        error="It may have been deleted."
        onRetry={() => router.back()}
        retryLabel="Go back"
      />
    );
  }

  const toggleArchive = async () => {
    try {
      await setCategoryArchived(id, !category.archivedAt);
      notify(category.archivedAt ? "Category restored" : "Category archived");
      router.back();
    } catch (e) {
      notify(errorMessage(e));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteCategory(id);
      notify("Category deleted");
      router.back();
    } catch (e) {
      notify(errorMessage(e));
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: category.name }} />
      <CategoryForm
        initial={{ name: category.name, kind: category.kind, icon: category.icon }}
        kindLocked
        submitLabel="Save changes"
        onSubmit={async (values) => {
          await updateCategory(id, values);
          notify("Category saved");
          router.back();
        }}
      />
      <View className="mt-8 gap-3 border-t border-border pt-5">
        <AppText tone="muted">
          {category.archivedAt
            ? "Archived categories stay in past entries and reports but are hidden when adding new ones."
            : "Archive hides the category from pickers. Past entries keep it."}
        </AppText>
        <AppButton
          label={category.archivedAt ? "Restore category" : "Archive category"}
          variant="outline"
          icon={category.archivedAt ? "unarchive" : "archive"}
          onPress={toggleArchive}
        />
        <AppButton
          label="Delete category"
          variant="ghost"
          icon="delete-outline"
          onPress={() => setConfirmDelete(true)}
        />
      </View>
      <ConfirmDialog
        open={confirmDelete}
        title={`Delete “${category.name}”?`}
        message="Only unused categories can be deleted. This cannot be undone."
        confirmLabel="Delete"
        destructive
        busy={busy}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}
