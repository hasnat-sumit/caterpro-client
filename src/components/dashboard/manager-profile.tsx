"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";

type ManagerProfileData = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  businessName: string;
  businessDescription: string;
  businessPhone: string;
  businessAddress: string;
  businessImage: string;
};

const emptyProfile: ManagerProfileData = { id: "", name: "", email: "", image: null, businessName: "", businessDescription: "", businessPhone: "", businessAddress: "", businessImage: "" };

export function ManagerProfile() {
  const [profile, setProfile] = useState<ManagerProfileData>(emptyProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await authenticatedApiFetch("/api/manager/profile");
        if (!response.ok) {
          setError(await apiErrorMessage(response, "Couldn’t load your manager profile."));
          return;
        }
        const result = (await response.json()) as { profile: ManagerProfileData };
        if (active) setProfile(result.profile);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Couldn’t load your manager profile.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSaving(true);
    try {
      const response = await authenticatedApiFetch("/api/manager/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          businessName: profile.businessName,
          businessDescription: profile.businessDescription,
          businessPhone: profile.businessPhone,
          businessAddress: profile.businessAddress,
          businessImage: profile.businessImage,
        }),
      });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t save your profile.");
        setError(message);
        toast.error(message);
        return;
      }
      const result = (await response.json()) as { profile: ManagerProfileData };
      if (result.profile) setProfile(result.profile);
      setNotice("Profile saved.");
      toast.success("Business profile saved.");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Couldn’t save your profile.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <div aria-busy="true" className="mt-8 h-[28rem] animate-pulse rounded-3xl bg-muted"><span className="sr-only">Loading manager profile…</span></div>;

  const inputClass = "min-h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return <div className="mt-8 max-w-4xl">
    {error && <p className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
    {notice && <p className="mb-4 rounded-xl border border-emerald-700/20 bg-emerald-700/5 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
    <form className="space-y-6 rounded-[1.5rem] border border-border bg-card p-5 shadow-sm sm:p-7" onSubmit={(event) => void save(event)}>
      <section><h2 className="text-lg font-semibold">Personal profile</h2><p className="mt-1 text-sm text-muted-foreground">Your name and email are shown to customers with your catering services.</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-sm font-medium">Your name<input className={inputClass} maxLength={100} minLength={2} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} required value={profile.name} /></label><label className="space-y-1.5 text-sm font-medium">Account email<input className={`${inputClass} opacity-70`} readOnly value={profile.email} /></label></div></section>
      <section className="border-t border-border pt-6"><h2 className="text-lg font-semibold">Business information</h2><p className="mt-1 text-sm text-muted-foreground">Keep your public catering business details current.</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="space-y-1.5 text-sm font-medium">Business name<input className={inputClass} maxLength={120} minLength={2} onChange={(event) => setProfile((current) => ({ ...current, businessName: event.target.value }))} required value={profile.businessName} /></label><label className="space-y-1.5 text-sm font-medium">Contact phone<input className={inputClass} maxLength={40} onChange={(event) => setProfile((current) => ({ ...current, businessPhone: event.target.value }))} value={profile.businessPhone} /></label><label className="space-y-1.5 text-sm font-medium sm:col-span-2">Business address<input className={inputClass} maxLength={500} onChange={(event) => setProfile((current) => ({ ...current, businessAddress: event.target.value }))} value={profile.businessAddress} /></label><label className="space-y-1.5 text-sm font-medium sm:col-span-2">Business description<textarea className={`${inputClass} min-h-28 py-2`} maxLength={2000} onChange={(event) => setProfile((current) => ({ ...current, businessDescription: event.target.value }))} value={profile.businessDescription} /></label><label className="space-y-1.5 text-sm font-medium sm:col-span-2">Business image URL<input className={inputClass} onChange={(event) => setProfile((current) => ({ ...current, businessImage: event.target.value }))} placeholder="https://example.com/business.jpg" type="url" value={profile.businessImage} /><span className="block text-xs font-normal text-muted-foreground">Leave blank to remove the current image.</span></label></div></section>
      <div className="flex justify-end border-t border-border pt-5"><button className="min-h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50" disabled={isSaving} type="submit">{isSaving ? "Saving…" : "Save profile"}</button></div>
    </form>
  </div>;
}
