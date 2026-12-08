import { AppText } from "./app-text";

/** Small muted header above a group of rows, lighter than a SectionHeader. */
export function GroupLabel({ title }: { title: string }) {
  return (
    <AppText variant="label" tone="muted" className="pt-6 pb-1" accessibilityRole="header">
      {title}
    </AppText>
  );
}
