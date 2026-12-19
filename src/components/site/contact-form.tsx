"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";

const subjects = [
  "General inquiry",
  "Help with a booking",
  "Catering partner onboarding",
  "Payment or billing question",
];

type FieldErrors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(subjects[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSending, setIsSending] = useState(false);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = "Please enter your full name (at least 2 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) next.email = "Enter a valid email address.";
    if (!subjects.includes(subject)) next.subject = "Choose a topic for your message.";
    if (message.trim().length < 10) next.message = "Tell us a little more — at least 10 characters.";
    if (message.trim().length > 2000) next.message = "Messages must be 2,000 characters or fewer.";
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please check the highlighted fields before sending.");
      return;
    }
    setIsSending(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success("Thanks for reaching out! The CaterPro team will reply within one business day.");
      setName("");
      setEmail("");
      setSubject(subjects[0]);
      setMessage("");
    } finally {
      setIsSending(false);
    }
  }

  const inputClass = "min-h-11 w-full rounded-xl border border-border bg-background px-4 text-sm font-normal text-foreground outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30";
  const labelClass = "grid gap-2 text-sm font-medium text-foreground";

  return (
    <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass} htmlFor="contact-name">
          Full name
          <input
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
            className={inputClass}
            id="contact-name"
            maxLength={100}
            onChange={(event) => { setName(event.target.value); if (errors.name) setErrors((prev) => ({ ...prev, name: undefined })); }}
            placeholder="Your name"
            value={name}
          />
          {errors.name && <span className="text-xs font-normal text-destructive" id="contact-name-error">{errors.name}</span>}
        </label>
        <label className={labelClass} htmlFor="contact-email">
          Email address
          <input
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            className={inputClass}
            id="contact-email"
            maxLength={254}
            onChange={(event) => { setEmail(event.target.value); if (errors.email) setErrors((prev) => ({ ...prev, email: undefined })); }}
            placeholder="you@example.com"
            type="email"
            value={email}
          />
          {errors.email && <span className="text-xs font-normal text-destructive" id="contact-email-error">{errors.email}</span>}
        </label>
      </div>
      <label className={labelClass} htmlFor="contact-subject">
        What can we help with?
        <select
          className={inputClass}
          id="contact-subject"
          onChange={(event) => setSubject(event.target.value)}
          value={subject}
        >
          {subjects.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className={labelClass} htmlFor="contact-message">
        Message
        <textarea
          aria-describedby={errors.message ? "contact-message-error" : "contact-message-hint"}
          aria-invalid={Boolean(errors.message)}
          className="min-h-36 rounded-xl border border-border bg-background px-4 py-3 text-sm font-normal text-foreground outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
          id="contact-message"
          maxLength={2000}
          onChange={(event) => { setMessage(event.target.value); if (errors.message) setErrors((prev) => ({ ...prev, message: undefined })); }}
          placeholder="Tell us about your event, question, or issue…"
          value={message}
        />
        <span className="flex justify-between gap-3 text-xs font-normal text-muted-foreground" id="contact-message-hint">
          <span>{errors.message ? <span className="text-destructive">{errors.message}</span> : "Share your event date, guest count, or question."}</span>
          <span className="shrink-0">{message.length}/2000</span>
        </span>
      </label>
      <button
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:opacity-60 sm:w-fit"
        disabled={isSending}
        type="submit"
      >
        <Send aria-hidden="true" className="size-4" />
        {isSending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
