import Link from "next/link";
import { ManagerPackages } from "@/components/dashboard/manager-packages";

export default function ManagerPackagesPage() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Your offerings</p>
          <h1 className="display-heading mt-2 text-4xl sm:text-5xl">Catering packages</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Manage the packages and menus customers can book for their events.</p>
        </div>
        <Link className="text-sm font-semibold text-muted-foreground hover:text-foreground" href="/dashboard/manager">Back to overview</Link>
      </div>
      <ManagerPackages />
    </>
  );
}
