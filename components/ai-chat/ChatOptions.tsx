"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Clock, User } from "lucide-react";
import type { ChatOptionsPayload } from "@/lib/ai/options";

const EASE = [0.16, 1, 0.3, 1] as const;

type Pick = (display: string, value: string) => void;

const enter = (i: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay: Math.min(i, 8) * 0.04, ease: EASE },
});

/** Name + phone form so the patient never has to format a free-text answer. */
function ContactForm({ lang, onPick, disabled }: { lang: "ar" | "en"; onPick: Pick; disabled?: boolean }) {
  const ar = lang === "ar";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState<{ name?: string; phone?: string }>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/[\s\-()]/g, "");
    const next: typeof err = {};
    if (name.trim().length < 2) next.name = ar ? "أدخل اسمك الكامل" : "Enter your full name";
    if (!/^(\+?966|00966|0)?5\d{8}$/.test(cleaned)) next.phone = ar ? "رقم جوال سعودي مثل 0551234567" : "A Saudi mobile like 0551234567";
    setErr(next);
    if (next.name || next.phone) return;
    onPick(`${name.trim()} · ${cleaned}`, ar ? `الاسم: ${name.trim()}، الجوال: ${cleaned}` : `Name: ${name.trim()}, Phone: ${cleaned}`);
  };

  return (
    <motion.form {...enter(0)} onSubmit={submit} noValidate className="space-y-2.5 rounded-[1.25rem] bg-ivory p-3 ring-1 ring-ink/10">
      <div>
        <label htmlFor="co-name" className="mb-1 block text-xs font-semibold text-ink/70">{ar ? "الاسم الكامل" : "Full name"}</label>
        <input
          id="co-name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!err.name}
          aria-describedby={err.name ? "co-name-err" : undefined}
          className="field !py-2.5 text-sm"
        />
        {err.name && <p id="co-name-err" className="mt-1 text-xs text-red-700">{err.name}</p>}
      </div>
      <div>
        <label htmlFor="co-phone" className="mb-1 block text-xs font-semibold text-ink/70">{ar ? "رقم الجوال" : "Mobile number"}</label>
        <input
          id="co-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder="05XXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-invalid={!!err.phone}
          aria-describedby={err.phone ? "co-phone-err" : undefined}
          className="field !py-2.5 text-start text-sm"
        />
        {err.phone && <p id="co-phone-err" className="mt-1 text-xs text-red-700">{err.phone}</p>}
      </div>
      <button type="submit" disabled={disabled} className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-semibold text-ivory transition-opacity disabled:opacity-40">
        <Check className="size-4" />
        {ar ? "متابعة" : "Continue"}
      </button>
    </motion.form>
  );
}

/** Renders the assistant's structured choices: lists, day cards, time pills, yes/no, or a contact form. */
export function ChatOptions({ payload, lang, onPick, disabled }: { payload: ChatOptionsPayload; lang: "ar" | "en"; onPick: Pick; disabled?: boolean }) {
  const { kind, options } = payload;
  const ar = lang === "ar";
  const group = ar ? "خيارات" : "Options";

  if (kind === "contact") return <ContactForm lang={lang} onPick={onPick} disabled={disabled} />;

  if (options.length === 0) return null;

  if (kind === "confirm") {
    return (
      <div role="group" aria-label={group} className="grid grid-cols-2 gap-2">
        {options.map((o, i) => (
          <motion.button
            key={o.value}
            {...enter(i)}
            type="button"
            disabled={disabled}
            onClick={() => onPick(o.label, o.value)}
            className={`min-h-11 rounded-full px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-40 ${
              i === 0 ? "bg-ink text-ivory hover:bg-ink/85" : "bg-ivory text-ink ring-1 ring-ink/20 hover:ring-ink/50"
            }`}
          >
            {o.label}
          </motion.button>
        ))}
      </div>
    );
  }

  if (kind === "date") {
    return (
      <div role="group" aria-label={group} className="grid grid-cols-4 gap-1.5">
        {options.map((o, i) => (
          <motion.button
            key={o.value}
            {...enter(i)}
            type="button"
            disabled={disabled}
            onClick={() => onPick(`${o.label} ${o.hint ?? ""}`.trim(), o.value)}
            className="flex flex-col items-center gap-0.5 rounded-2xl bg-ivory px-1 py-2.5 text-center ring-1 ring-ink/10 transition-all hover:bg-c4 hover:ring-ink/30 disabled:opacity-40"
          >
            <span className="text-[11px] leading-tight text-ink/60">{o.label}</span>
            <span className="font-display text-sm font-semibold leading-tight">{o.hint}</span>
          </motion.button>
        ))}
      </div>
    );
  }

  if (kind === "slot") {
    return (
      <div role="group" aria-label={group} className="grid grid-cols-3 gap-1.5">
        {options.map((o, i) => (
          <motion.button
            key={o.value}
            {...enter(i)}
            type="button"
            disabled={disabled}
            onClick={() => onPick(o.hint ? `${o.label} — ${o.hint}` : o.label, o.value)}
            className="flex flex-col items-center gap-0.5 rounded-2xl bg-ivory px-1 py-2 text-center ring-1 ring-ink/10 transition-all hover:bg-accent hover:ring-ink/30 disabled:opacity-40"
          >
            <span className="flex items-center gap-1 text-sm font-bold" dir="ltr">
              <Clock className="size-3 opacity-50" />
              {o.label}
            </span>
            {o.hint && <span className="w-full truncate text-[10px] text-ink/55">{o.hint}</span>}
          </motion.button>
        ))}
      </div>
    );
  }

  // service · dentist · custom → full-width list
  return (
    <div role="group" aria-label={group} className="flex flex-col gap-1.5">
      {options.map((o, i) => (
        <motion.button
          key={o.value}
          {...enter(i)}
          type="button"
          disabled={disabled}
          onClick={() => onPick(o.label, o.value)}
          className="group flex items-center justify-between gap-3 rounded-2xl bg-ivory px-3.5 py-2.5 text-start ring-1 ring-ink/10 transition-all hover:ring-ink/40 disabled:opacity-40"
        >
          <span className="flex items-center gap-2.5">
            {kind === "dentist" && (
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-c3 text-ink">
                <User className="size-3.5" />
              </span>
            )}
            <span className="flex flex-col">
              <span className="text-sm font-semibold">{o.label}</span>
              {o.hint && <span className="text-xs text-ink/55">{o.hint}</span>}
            </span>
          </span>
          <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full ring-1 ring-ink/20 transition-colors group-hover:bg-ink group-hover:text-ivory">
            <Check className="size-3" />
          </span>
        </motion.button>
      ))}
    </div>
  );
}
