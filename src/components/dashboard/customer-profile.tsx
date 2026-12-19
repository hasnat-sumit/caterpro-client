"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, RefreshCw, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";

type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  address: string;
  createdAt: string | null;
};

type ProfileResponse = { success: true; profile: CustomerProfile };

export function CustomerProfile() {
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await authenticatedApiFetch("/api/customer/profile");
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t load your profile."));
        return;
      }
      const result = (await response.json()) as ProfileResponse;
      setProfile(result.profile);
      setName(result.profile.name);
      setPhone(result.profile.phone);
      setAddress(result.profile.address);
      setImage(result.profile.image ?? "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Couldn’t load your profile.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    const trimmedImage = image.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      toast.error("Your name must be between 2 and 100 characters.");
      return;
    }
    if (trimmedPhone && !/^\+?[0-9][0-9\s()-]{7,19}$/.test(trimmedPhone)) {
      toast.error("Enter a valid phone number, for example +880 1700-000000.");
      return;
    }
    if (trimmedAddress.length > 500) {
      toast.error("Your address must be 500 characters or fewer.");
      return;
    }
    if (trimmedImage) {
      try {
        const url = new URL(trimmedImage);
        if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Invalid protocol");
      } catch {
        toast.error("Profile photo must be a valid http or https image URL.");
        return;
      }
    }

    setIsSaving(true);
    try {
      const response = await authenticatedApiFetch("/api/customer/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: trimmedName,
          phone: trimmedPhone,
          address: trimmedAddress,
          image: trimmedImage,
        }),
      });
      if (!response.ok) {
        toast.error(await apiErrorMessage(response, "Couldn’t save your profile."));
        return;
      }
      const result = (await response.json()) as ProfileResponse;
      setProfile(result.profile);
      setName(result.profile.name);
      setPhone(result.profile.phone);
      setAddress(result.profile.address);
      setImage(result.profile.image ?? "");
      toast.success("Your profile has been updated.");
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Couldn’t save your profile.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div aria-busy="true" className="mt-8 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="h-72 animate-pulse rounded-[1.5rem] bg-muted" />
        <div className="h-96 animate-pulse rounded-[1.5rem] bg-muted" />
        <span className="sr-only">Loading your profile…</span>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mt-8 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
        <p className="text-sm text-destructive" role="alert">{error || "Profile not found."}</p>
        <button
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
          onClick={() => setRefreshKey((value) => value + 1)}
          type="button"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Try again
        </button>
      </div>
    );
  }

  const previewImage = image.trim();
  const initials = (name.trim() || profile.email).slice(0, 1).toUpperCase();

  return (
    <div className="mt-8 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <aside className="h-fit rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-4">
          {previewImage ? (
            // Profile images are user-provided http(s) URLs.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt=""
              className="size-16 rounded-full border border-border object-cover"
              src={previewImage}
            />
          ) : (
            <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-secondary text-2xl font-semibold text-primary">
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-foreground">{name || profile.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
              <Mail aria-hidden="true" className="size-3.5 shrink-0" />
              {profile.email}
            </p>
          </div>
        </div>
        <dl className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Phone</dt>
            <dd className="mt-1 flex items-center gap-2 text-foreground">
              <Phone aria-hidden="true" className="size-4 text-primary" />
              {profile.phone || "Not added yet"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Address</dt>
            <dd className="mt-1 flex items-start gap-2 whitespace-pre-line text-foreground">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              {profile.address || "Not added yet"}
            </dd>
          </div>
          {profile.createdAt && (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Member since</dt>
              <dd className="mt-1 text-foreground">
                {new Intl.DateTimeFormat("en-BD", { dateStyle: "long" }).format(new Date(profile.createdAt))}
              </dd>
            </div>
          )}
        </dl>
      </aside>

      <form className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm" onSubmit={save}>
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-2xl bg-secondary text-primary">
            <UserRound aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">Personal details</h2>
            <p className="text-xs text-muted-foreground">Used to prefill your event and billing information.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-foreground sm:col-span-2" htmlFor="profile-name">
            Full name
            <input
              autoComplete="name"
              className="min-h-11 rounded-xl border border-border bg-background px-4 text-sm font-normal outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
              id="profile-name"
              maxLength={100}
              minLength={2}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground" htmlFor="profile-email">
            Email address
            <input
              className="min-h-11 cursor-not-allowed rounded-xl border border-border bg-muted px-4 text-sm font-normal text-muted-foreground outline-none"
              id="profile-email"
              readOnly
              type="email"
              value={profile.email}
            />
            <span className="text-xs font-normal text-muted-foreground">Email is used to sign in and cannot be changed here.</span>
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground" htmlFor="profile-phone">
            Phone number
            <input
              autoComplete="tel"
              className="min-h-11 rounded-xl border border-border bg-background px-4 text-sm font-normal outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
              id="profile-phone"
              inputMode="tel"
              maxLength={30}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+880 1700-000000"
              value={phone}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground sm:col-span-2" htmlFor="profile-address">
            Delivery / billing address
            <textarea
              autoComplete="street-address"
              className="min-h-24 rounded-xl border border-border bg-background px-4 py-3 text-sm font-normal outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
              id="profile-address"
              maxLength={500}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="House, road, area, city"
              value={address}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground sm:col-span-2" htmlFor="profile-image">
            Profile photo URL
            <input
              className="min-h-11 rounded-xl border border-border bg-background px-4 text-sm font-normal outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
              id="profile-image"
              inputMode="url"
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://example.com/photo.jpg"
              type="url"
              value={image}
            />
            <span className="text-xs font-normal text-muted-foreground">Optional. Provide a direct http or https image link.</span>
          </label>
        </div>

        <button
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:opacity-60"
          disabled={isSaving}
          type="submit"
        >
          {isSaving ? <RefreshCw aria-hidden="true" className="size-4 animate-spin" /> : <Save aria-hidden="true" className="size-4" />}
          {isSaving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
