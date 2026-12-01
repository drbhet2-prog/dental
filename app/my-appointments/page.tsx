"use client";

import React, { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Search, Calendar } from "lucide-react";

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

  return (
    <div className="mx-auto max-w-xl px-4 py-12 space-y-6">
      <div className="flex items-center gap-2.5">
        <Calendar className="h-6 w-6 text-teal-600" />
        <h1 className="text-2xl font-bold text-slate-900">{t.nav.myAppointments}</h1>
      </div>

      <form
        onSubmit={handleLookup}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <input
          type="text"
          required
          placeholder={lang === "ar" ? "رقم المرجع (مثال: SDC-100001)" : "Booking Ref (e.g. SDC-100001)"}
          value={bookingRef}
          onChange={(e) => setBookingRef(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
        />
        <input
          type="tel"
          required
          placeholder={t.booking.phone}
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
        >
          <Search className="h-4 w-4" />
          {lang === "ar" ? "بحث عن الموعد" : "Find Appointment"}
        </button>
      </form>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      {result &&
        result.map((a) => (
          <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-teal-700">{a.bookingRef}</span>
              <span className="rounded-full bg-teal-50 px-3 py-0.5 text-xs font-semibold text-teal-700">
                {a.status}
              </span>
            </div>
            <p className="font-semibold text-slate-900">
              {lang === "ar" ? a.service.nameAr : a.service.nameEn}
            </p>
            <p className="text-sm text-slate-600">
              {lang === "ar" ? a.dentist.nameAr : a.dentist.nameEn}
            </p>
            <p className="text-xs text-slate-500">
              {new Date(a.startTime).toLocaleString("en-GB", { timeZone: "Asia/Riyadh" })} (Asia/Riyadh)
            </p>
          </div>
        ))}
    </div>
  );
}
