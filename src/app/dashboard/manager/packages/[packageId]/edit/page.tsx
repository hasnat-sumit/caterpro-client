import { ManagerPackageForm } from "@/components/dashboard/manager-packages";

export default async function EditManagerPackagePage({ params }: PageProps<"/dashboard/manager/packages/[packageId]/edit">) {
  const { packageId } = await params;
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Your offerings</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Edit package</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Update package details and its menu. Existing bookings keep their original package snapshot.</p>
      <ManagerPackageForm packageId={packageId} />
    </>
  );
}
