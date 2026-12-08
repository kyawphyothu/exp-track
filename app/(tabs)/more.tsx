import Constants from "expo-constants";
import { useRouter, type Href } from "expo-router";
import { useState } from "react";
import { Image, View } from "react-native";

import { AppText, ConfirmDialog, ListRow, Screen, SectionHeader, type IconName } from "@/components/common";
import { resetAllData } from "@/db/reset-data";
import { loadSampleData } from "@/db/sample-data";
import { AppearanceControl } from "@/features/settings/components/appearance-control";
import { errorMessage } from "@/lib/errors";
import { notify } from "@/lib/notify";

const LINKS: { title: string; subtitle: string; icon: IconName; href: Href }[] = [
  { title: "Categories", subtitle: "Names and icons for income and spending", icon: "category", href: "/categories" },
  { title: "Budgets", subtitle: "Monthly limits per category", icon: "pie-chart-outline", href: "/budgets" },
  { title: "Recurring", subtitle: "Rent, salary and other repeats", icon: "event-repeat", href: "/recurring" },
  { title: "Currencies", subtitle: "Your currencies and the default one", icon: "payments", href: "/currencies" },
  {
    title: "Archived accounts",
    subtitle: "Closed accounts and their history",
    icon: "inventory-2",
    href: "/archived-accounts",
  },
  {
    title: "Receipt scanning",
    subtitle: "API key for reading photos",
    icon: "document-scanner",
    href: "/scan-settings",
  },
  { title: "Backup & export", subtitle: "CSV export, backup file, restore", icon: "cloud-upload", href: "/backup" },
];

export default function MoreScreen() {
  const router = useRouter();
  const [confirmSample, setConfirmSample] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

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
      <View className="flex-row items-center gap-3 pb-3">
        <Image
          source={require("@/assets/images/icon.png")}
          className="w-12 h-12 rounded-[10px]"
          accessibilityIgnoresInvertColors
          accessible={false}
        />
        <AppText variant="title">BillFly</AppText>
      </View>
      <AppText tone="muted">
        BillFly {Constants.expoConfig?.version ?? ""}. Your data stays on this phone, except receipt photos you scan,
        which are sent to Anthropic or Google to be read. Back up from Backup & export.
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
          <ListRow
            title="Delete all data"
            subtitle="Development builds only"
            icon="delete-forever"
            ruled
            onPress={() => setConfirmReset(true)}
          />
          <ConfirmDialog
            open={confirmReset}
            title="Delete everything?"
            message="Removes every account, entry, budget and recurring rule, and resets settings. This can't be undone."
            confirmLabel="Delete"
            destructive
            onConfirm={() => {
              try {
                resetAllData();
                notify("All data deleted");
              } catch (e) {
                notify(errorMessage(e));
              }
              setConfirmReset(false);
            }}
            onCancel={() => setConfirmReset(false)}
          />
        </View>
      ) : null}
    </Screen>
  );
}
