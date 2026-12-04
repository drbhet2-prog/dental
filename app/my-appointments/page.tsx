"use client";

import React, { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Loader2, Search } from "lucide-react";

interface ApptResult {
  id: string;
  bookingRef: string;
  startTime: string;
  status: string;
  dentist: { nameEn: string; nameAr: string };
  service: { nameEn: string; nameAr: string };
  patient: { fullName: string };
}

export default function MyAppointmentsPage() {
  const { lang, t } = useLanguage();
  const [bookingRef, setBookingRef] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [result, setResult] = useState<ApptResult[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const params = new URLSearchParams({ bookingRef, phoneNumber });
      const res = await fetch(`/api/appointments?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Not found");
      } else {
        setResult(data);
      }
    } catch {
      setError("Failed to fetch appointment");
    } finally {
      setLoading(false);
    }
  };

  const isAr = lang === "ar";
  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-32 md:pt-40">
      <h1 className="font-display text-big font-semibold tight">{t.nav.myAppointments}</h1>
      <p className="mt-4 max-w-md text-lg text-ink/65">
        {isAr ? "أدخل رقم المرجع ورقم الجوال الذي حجزت به." : "Enter your booking reference and the phone number you booked with."}
      </p>

      <form onSubmit={handleLookup} className="mt-10 space-y-4 rounded-[2rem] bg-ivory p-6 ring-1 ring-ink/8 md:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ref" className="mb-2 block text-sm font-semibold">{isAr ? "رقم المرجع" : "Booking reference"}</label>
            <input id="ref" type="text" required placeholder="SDC-100001" dir="ltr" value={bookingRef} onChange={(e) => setBookingRef(e.target.value)} className="field text-start" />
          </div>
          <div>
            <label htmlFor="phone" className="mb-2 block text-sm font-semibold">{isAr ? "رقم الجوال" : "Phone number"}</label>
            <input id="phone" type="tel" required autoComplete="tel" placeholder={t.booking.phone} value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="field" />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink font-semibold text-ivory transition-transform duration-300 hover:scale-[1.01] disabled:opacity-40"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {isAr ? "بحث عن الموعد" : "Find appointment"}
        </button>
      </form>

      {error && <p role="alert" className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <div className="mt-6 space-y-4" aria-live="polite">
        {result?.map((a) => (
          <article key={a.id} className="grid gap-4 rounded-[2rem] bg-c1 p-6 md:grid-cols-[1fr_auto] md:items-end md:p-8">
            <div className="space-y-2">
              <p className="font-display text-sm font-semibold tracking-wide" dir="ltr">{a.bookingRef}</p>
              <h2 className="font-display text-3xl font-semibold tight md:text-4xl">{isAr ? a.service.nameAr : a.service.nameEn}</h2>
              <p className="text-ink/70">{isAr ? a.dentist.nameAr : a.dentist.nameEn}</p>
              <p className="text-sm text-ink/60">
                {new Date(a.startTime).toLocaleString(isAr ? "ar-SA" : "en-GB", { timeZone: "Asia/Riyadh", dateStyle: "full", timeStyle: "short" })}
              </p>
            </div>
            <span className="justify-self-start rounded-full bg-ink px-4 py-1.5 text-xs font-semibold tracking-wide text-ivory md:justify-self-end">{a.status}</span>
          </article>
        ))}
      </div>
    </div>
  );
}
