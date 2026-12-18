import type { Metadata } from "next";
import { AdminCategories } from "@/components/dashboard/admin-categories";

export const metadata: Metadata = {
  title: "Catering categories | Admin",
  description: "Manage the categories used to organize CaterPro packages.",
};

export default function AdminCategoriesPage() {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Platform administration</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Catering categories</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Organize published packages. Deactivate categories that are still used by packages instead of deleting them.</p>
      <AdminCategories />
    </>
  );
}
