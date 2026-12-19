"use client";

import { useState, type FormEvent } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import { apiErrorMessage } from "@/lib/authenticated-api";
import { formatPrice, type PackageMenuItem } from "@/lib/catalog";

type AssistantMessage = { role: "user" | "model"; content: string; recommendations?: Recommendation[] };
type Recommendation = {
  _id: string;
  name: string;
  description: string;
  category: { id: string; name: string; slug: string } | null;
  images: string[];
  pricePerPerson: number;
  minimumGuests: number;
  menuItems: PackageMenuItem[];
  estimatedTotal?: number;
};

const apiBaseUrl = (process.env.NEXT_PUBLIC_AUTH_BASE_URL ?? "http://localhost:5000").replace(/\/$/, "");

export function CateringAssistant() {
  const [eventType, setEventType] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [budget, setBudget] = useState("");
  const [preferences, setPreferences] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<AssistantMessage[]>([{ role: "model", content: "Tell me about your event, guest count, budget, and food preferences. I can help you compare available packages and explain how booking works." }]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const userQuestion = question.trim();
    if (!userQuestion || isSending) return;
    setQuestion("");
    setError("");
    setMessages((current) => [...current, { role: "user", content: userQuestion }]);
    setIsSending(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType,
          guestCount: guestCount ? Number(guestCount) : undefined,
          budget: budget ? Number(budget) : undefined,
          preferences,
          question: userQuestion,
          messages: messages.filter((item) => item.role !== "model" || messages.indexOf(item) > 0).slice(-10).map(({ role, content }) => ({ role, content })),
        }),
      });
      if (!response.ok) {
        setError(await apiErrorMessage(response, "CaterPro Assistant couldn’t respond right now."));
        return;
      }
      const result = (await response.json()) as { message: string; recommendations: Recommendation[] };
      setMessages((current) => [...current, { role: "model", content: result.message, recommendations: result.recommendations }]);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "CaterPro Assistant couldn’t respond right now.");
    } finally {
      setIsSending(false);
    }
  }

  return <section className="mt-16 overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm">
    <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
      <div className="bg-secondary/45 p-6 sm:p-8">
        <span className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground"><Sparkles aria-hidden="true" className="size-5" /></span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.17em] text-primary">CaterPro Assistant</p>
        <h2 className="display-heading mt-2 text-3xl sm:text-4xl">Plan your menu with a little help.</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Share your guest count and budget to see published packages that fit. Package details and prices come from the live catalog.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <label className="space-y-1 text-xs font-semibold">Event type<input className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal" maxLength={100} onChange={(event) => setEventType(event.target.value)} placeholder="Birthday, wedding, meeting…" value={eventType} /></label>
          <label className="space-y-1 text-xs font-semibold">Estimated guests<input className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal" min={1} onChange={(event) => setGuestCount(event.target.value)} placeholder="80" type="number" value={guestCount} /></label>
          <label className="space-y-1 text-xs font-semibold">Total budget (BDT)<input className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal" min={1} onChange={(event) => setBudget(event.target.value)} placeholder="40000" type="number" value={budget} /></label>
          <label className="space-y-1 text-xs font-semibold">Food preferences<textarea className="min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm font-normal" maxLength={1000} onChange={(event) => setPreferences(event.target.value)} placeholder="Vegetarian options, mild spice…" value={preferences} /></label>
        </div>
      </div>
      <div className="flex min-h-[34rem] flex-col p-5 sm:p-7">
        <div aria-live="polite" className="flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.map((message, index) => <div className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`} key={`${message.role}-${index}`}>
            {message.role === "model" && <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Bot className="size-4" /></span>}
            <div className={`max-w-[90%] rounded-2xl px-4 py-3 ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted/65 text-foreground"}`}><p className="whitespace-pre-line text-sm leading-6">{message.content}</p>
              {message.recommendations?.length ? <div className="mt-3 space-y-2">{message.recommendations.map((item) => <article className="rounded-xl border border-border bg-background p-3 text-foreground" key={item._id}><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold">{item.name}</p><p className="mt-1 text-xs text-muted-foreground">{item.category?.name ?? "Catering"} · minimum {item.minimumGuests} guests</p></div><p className="text-right text-sm font-semibold text-primary">{formatPrice(item.pricePerPerson)}<span className="block text-[0.7rem] font-normal text-muted-foreground">per person</span></p></div>{item.estimatedTotal !== undefined && <p className="mt-2 text-sm font-semibold">Estimated package total: {formatPrice(item.estimatedTotal)}</p>}<p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{item.description}</p></article>)}</div> : null}
            </div>
          </div>)}
          {isSending && <p className="flex items-center gap-2 text-sm text-muted-foreground"><span className="size-2 animate-pulse rounded-full bg-primary" /> Finding suitable published packages…</p>}
        </div>
        {error && <p className="mt-3 text-sm text-destructive" role="alert">{error}</p>}
        <form className="mt-4 flex gap-2 border-t border-border pt-4" onSubmit={(event) => void send(event)}><label className="sr-only" htmlFor="assistant-question">Ask CaterPro Assistant</label><input className="min-h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" id="assistant-question" maxLength={2000} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about packages or booking…" required value={question} /><button aria-label="Send message" className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50" disabled={isSending || !question.trim()} type="submit"><Send aria-hidden="true" className="size-4" /></button></form>
      </div>
    </div>
  </section>;
}
