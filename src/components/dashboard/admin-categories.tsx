"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ImagePlus, Plus, RefreshCw, Tags, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiErrorMessage, authenticatedApiFetch } from "@/lib/authenticated-api";
import type { CateringCategory } from "@/lib/catalog";

type AdminCategory = CateringCategory & { isActive: boolean };
type CategoryListResponse = { categories: AdminCategory[] };
type CategoryResponse = { category: AdminCategory };
type CategoryDraft = { name: string; description: string; image: string };

const emptyDraft: CategoryDraft = { name: "", description: "", image: "" };

export function AdminCategories() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [draft, setDraft] = useState<CategoryDraft>(emptyDraft);
  const [editingId, setEditingId] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await authenticatedApiFetch("/api/admin/categories");
      if (!response.ok) {
        setError(await apiErrorMessage(response, "Couldn’t load catering categories."));
        return;
      }
      const result = (await response.json()) as CategoryListResponse;
      setCategories(result.categories);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Couldn’t load catering categories.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void loadCategories(); }, [loadCategories, reloadKey]);

  function startCreate() {
    setDraft(emptyDraft);
    setEditingId("");
    setError("");
    setNotice("");
    setIsFormOpen(true);
  }

  function startEdit(category: AdminCategory) {
    setDraft({ name: category.name, description: category.description, image: category.image ?? "" });
    setEditingId(category._id);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingId("");
    setDraft(emptyDraft);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSaving(true);
    const body = {
      name: draft.name,
      description: draft.description,
      ...(draft.image.trim() ? { image: draft.image.trim() } : {}),
    };
    try {
      const response = await authenticatedApiFetch(
        editingId ? `/api/admin/categories/${encodeURIComponent(editingId)}` : "/api/admin/categories",
        { method: editingId ? "PATCH" : "POST", body: JSON.stringify(body) },
      );
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t save this category.");
        setError(message);
        toast.error(message);
        return;
      }
      const result = (await response.json()) as CategoryResponse;
      if (editingId) {
        setCategories((current) => current.map((item) => item._id === editingId ? result.category : item));
        setNotice("Category updated.");
        toast.success("Category updated.");
      } else {
        setCategories((current) => [...current, result.category].sort((a, b) => a.name.localeCompare(b.name)));
        setNotice("Category created.");
        toast.success("Category created.");
      }
      closeForm();
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Couldn’t save this category.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleActive(category: AdminCategory) {
    setError("");
    setNotice("");
    setBusyId(category._id);
    try {
      const response = await authenticatedApiFetch(`/api/admin/categories/${encodeURIComponent(category._id)}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !category.isActive }),
      });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t update category visibility.");
        setError(message);
        toast.error(message);
        return;
      }
      const result = (await response.json()) as CategoryResponse;
      setCategories((current) => current.map((item) => item._id === category._id ? result.category : item));
      setNotice(`${category.name} is now ${result.category.isActive ? "active" : "inactive"}.`);
      toast.success(`${category.name} is now ${result.category.isActive ? "active" : "inactive"}.`);
    } catch (toggleError) {
      const message = toggleError instanceof Error ? toggleError.message : "Couldn’t update category visibility.";
      setError(message);
      toast.error(message);
    } finally {
      setBusyId("");
    }
  }

  async function deleteCategory(category: AdminCategory) {
    if (!window.confirm(`Delete “${category.name}”? Categories used by packages cannot be deleted; deactivate them instead.`)) return;
    setError("");
    setNotice("");
    setBusyId(category._id);
    try {
      const response = await authenticatedApiFetch(`/api/admin/categories/${encodeURIComponent(category._id)}`, { method: "DELETE" });
      if (!response.ok) {
        const message = await apiErrorMessage(response, "Couldn’t delete this category.");
        setError(message);
        toast.error(message);
        return;
      }
      setCategories((current) => current.filter((item) => item._id !== category._id));
      setNotice("Category deleted.");
      toast.success("Category deleted.");
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : "Couldn’t delete this category.";
      setError(message);
      toast.error(message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{categories.length} categor{categories.length === 1 ? "y" : "ies"} · Active categories are available when managers create packages.</p>
        <div className="flex gap-2">
          <button className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold hover:bg-muted" onClick={() => setReloadKey((key) => key + 1)} type="button"><RefreshCw aria-hidden="true" className="size-4" /> Refresh</button>
          <button className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90" onClick={startCreate} type="button"><Plus aria-hidden="true" className="size-4" /> New category</button>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
      {notice && <p className="mt-4 rounded-xl border border-emerald-700/20 bg-emerald-700/5 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}

      {isFormOpen && (
        <form className="mt-5 rounded-[1.5rem] border border-border bg-card p-5 shadow-sm sm:p-6" onSubmit={(event) => void submit(event)}>
          <div className="flex items-start justify-between gap-4">
            <div><h2 className="text-lg font-semibold">{editingId ? "Edit category" : "Create category"}</h2><p className="mt-1 text-sm text-muted-foreground">Use a clear name customers will understand.</p></div>
            <button aria-label="Close category form" className="rounded-full p-2 text-muted-foreground hover:bg-muted" onClick={closeForm} type="button"><X aria-hidden="true" className="size-4" /></button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">Category name<input className="min-h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={80} minLength={2} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} required value={draft.name} /></label>
            <label className="space-y-1.5 text-sm font-medium">Image URL <span className="font-normal text-muted-foreground">(optional)</span><input className="min-h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" onChange={(event) => setDraft((current) => ({ ...current, image: event.target.value }))} placeholder={editingId ? "Leave blank to keep the current image" : "https://example.com/category.jpg"} type="url" value={draft.image} /></label>
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">Description <span className="font-normal text-muted-foreground">(optional)</span><textarea className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={500} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} value={draft.description} /></label>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button className="min-h-10 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted" onClick={closeForm} type="button">Cancel</button>
            <button className="min-h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50" disabled={isSaving} type="submit">{isSaving ? "Saving…" : editingId ? "Save changes" : "Create category"}</button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div aria-busy="true" className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div className="h-56 animate-pulse rounded-3xl bg-muted" key={item} />)}<span className="sr-only">Loading categories…</span></div>
      ) : categories.length ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article className="overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-sm" key={category._id}>
              {category.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="h-36 w-full object-cover" src={category.image} />
              ) : <div aria-hidden="true" className="grid h-36 place-items-center bg-muted text-muted-foreground"><ImagePlus className="size-7" /></div>}
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${category.isActive ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"}`}>{category.isActive ? "Active" : "Inactive"}</span>
                  <code className="max-w-[55%] truncate text-xs text-muted-foreground">/{category.slug}</code>
                </div>
                <h2 className="display-heading mt-3 text-2xl">{category.name}</h2>
                <p className="mt-2 min-h-10 text-sm leading-5 text-muted-foreground">{category.description || "No description provided."}</p>
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-t border-border px-4 py-3">
                <button className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-sm font-semibold text-destructive hover:bg-destructive/5 disabled:opacity-50" disabled={busyId === category._id} onClick={() => void deleteCategory(category)} type="button"><Trash2 aria-hidden="true" className="size-4" /> Delete</button>
                <div className="flex gap-1">
                  <button className="min-h-9 rounded-full px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => startEdit(category)} type="button">Edit</button>
                  <button className="min-h-9 rounded-full px-3 text-sm font-semibold text-primary hover:bg-primary/5 disabled:opacity-50" disabled={busyId === category._id} onClick={() => void toggleActive(category)} type="button">{category.isActive ? "Deactivate" : "Activate"}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-secondary text-primary"><Tags aria-hidden="true" className="size-5" /></span>
          <h2 className="display-heading mt-4 text-3xl">No categories yet.</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Create the first category to organize catering packages.</p>
          <button className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground" onClick={startCreate} type="button"><Plus aria-hidden="true" className="size-4" /> Create category</button>
        </div>
      )}
    </div>
  );
}
