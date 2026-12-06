import Constants from "expo-constants";
import { useRouter, type Href } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { AppText, ConfirmDialog, ListRow, Screen, SectionHeader, type IconName } from "@/components/common";
import { loadSampleData } from "@/db/sample-data";
import { AppearanceControl } from "@/features/settings/components/appearance-control";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

const LINKS: { title: string; subtitle: string; icon: IconName; href: Href }[] = [
  { title: "Categories", subtitle: "Names and icons for income and spending", icon: "category", href: "/categories" },
  { title: "Budgets", subtitle: "Monthly limits per category", icon: "pie-chart-outline", href: "/budgets" },
  { title: "Recurring", subtitle: "Rent, salary and other repeats", icon: "event-repeat", href: "/recurring" },
  { title: "Currencies", subtitle: "Currencies your accounts can use", icon: "payments", href: "/currencies" },
  { title: "Archived accounts", subtitle: "Closed accounts and their history", icon: "inventory-2", href: "/archived-accounts" },
  { title: "Backup & export", subtitle: "CSV export, backup file, restore", icon: "cloud-upload", href: "/backup" },
];

export default function MoreScreen() {
  const router = useRouter();
  const [confirmSample, setConfirmSample] = useState(false);

  return (
    <Screen scroll>
      {LINKS.map((link) => (
        <ListRow
          key={link.title}
          title={link.title}
          subtitle={link.subtitle}
          icon={link.icon}
          showChevron
          ruled
          onPress={() => router.push(link.href)}
        />
      ))}

      <SectionHeader title="Appearance" />
      <AppearanceControl />

      <SectionHeader title="About" />
      <AppText tone="muted">
        Ledger {Constants.expoConfig?.version ?? ""}. Your data stays on this phone. Back it up from Backup & export.
      </AppText>

      {__DEV__ ? (
        <View className="mt-6">
          <ListRow
            title="Load sample data"
            subtitle="Development builds only"
            icon="science"
            ruled
            onPress={() => setConfirmSample(true)}
          />
          <ConfirmDialog
            open={confirmSample}
            title="Add sample data?"
            message="Adds four accounts and three months of entries next to what is already here."
            confirmLabel="Add"
            onConfirm={() => {
              try {
                loadSampleData();
                notify("Sample data added");
              } catch (e) {
                notify(errorMessage(e));
              }
              setConfirmSample(false);
            }}
            onCancel={() => setConfirmSample(false)}
          />
        </View>
      ) : null}
    </Screen>
  );
}
