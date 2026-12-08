import type { Metadata } from "next";
import { AdminFamilies } from "@/features/admin/admin-families";

export const metadata: Metadata = { title: "Families" };

export default function FamiliesPage() {
  return <AdminFamilies />;
}
