import type { Metadata } from "next";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/site/page-skeletons";
import { NotificationsPage } from "@/features/notifications/notifications-page";

export const metadata: Metadata = { title: "Notifications" };

export default function Notifications() {
  return (
    <Suspense fallback={<ListSkeleton label="Finding your notifications" />}>
      <NotificationsPage />
    </Suspense>
  );
}
