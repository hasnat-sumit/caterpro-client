import { ManagerPackageForm } from "@/components/dashboard/manager-packages";

export default function NewManagerPackagePage() {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Your offerings</p>
      <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Create a package</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Set the price, minimum group size, and menu included for customers.</p>
      <ManagerPackageForm />
    </>
  );
}
