import { View } from "react-native";

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";

import { AppButton } from "./app-button";
import { AppText } from "./app-text";

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Android back button and backdrop tap both cancel. */
export function ConfirmDialog({ open, title, message, confirmLabel, destructive, busy, onConfirm, onCancel }: Props) {
  return (
    <AlertDialog isOpen={open} onClose={onCancel}>
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AppText variant="heading" accessibilityRole="header">
            {title}
          </AppText>
        </AlertDialogHeader>
        <AlertDialogBody className="mt-2 mb-5">
          <AppText tone="muted">{message}</AppText>
        </AlertDialogBody>
        <AlertDialogFooter>
          <View className="flex-row gap-3">
            <AppButton label="Cancel" variant="ghost" onPress={onCancel} />
            <AppButton
              label={confirmLabel}
              variant={destructive ? "destructive" : "default"}
              onPress={onConfirm}
              loading={busy}
            />
          </View>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
