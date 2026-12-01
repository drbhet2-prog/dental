"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Calendar, CheckCircle2, Clock, Loader2 } from "lucide-react";

interface ServiceItem {
  id: string;
  nameEn: string;
  nameAr: string;
  duration: number;
  price: string | number;
}

interface DentistItem {
  id: string;
  nameEn: string;
  nameAr: string;
  specialtyEn: string;
  specialtyAr: string;
}

interface SlotItem {
  startTimeUtc: string;
  endTimeUtc: string;
  displayTimeRiyadh: string;
  dentistId: string;
  dentistNameEn: string;
  dentistNameAr: string;
}

export default function BookPage() {
  const { lang, t } = useLanguage();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [dentists, setDentists] = useState<DentistItem[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [dentistId, setDentistId] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  });
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedRef, setConfirmedRef] = useState("");

  useEffect(() => {
    fetch("/api/services")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setServices(data);
          setServiceId(data[0].id);
        }
      });

    fetch("/api/dentists")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setDentists(data));
  }, []);

  useEffect(() => {
    if (!serviceId || !date) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    const params = new URLSearchParams({ serviceId, date });
    if (dentistId) params.set("dentistId", dentistId);

    fetch(`/api/availability?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => setSlots(data.slots ?? []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [serviceId, dentistId, date]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setSubmitting(true);
    setError("");

    try {
      const patientRes = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phoneNumber, email, preferredLang: lang }),
      });
      const patientData = await patientRes.json();
      if (!patientRes.ok) throw new Error(patientData.error || "Failed to register patient");

      const apptRes = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patientData.id,
          dentistId: selectedSlot.dentistId,
          serviceId,
          startTime: selectedSlot.startTimeUtc,
          bookedVia: "WEB",
        }),
      });
      const apptData = await apptRes.json();
      if (!apptRes.ok) throw new Error(apptData.error || "Failed to book appointment");

      setConfirmedRef(apptData.bookingRef);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking error");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-teal-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{t.booking.successTitle}</h1>
        <p className="text-sm text-slate-600">
          {t.booking.bookingRef}:{" "}
          <span className="font-mono font-bold text-teal-700">{confirmedRef}</span>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <Calendar className="h-7 w-7 text-teal-600" />
        <h1 className="text-2xl font-bold text-slate-900">{t.booking.title}</h1>
      </div>

      <form onSubmit={handleBook} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.booking.selectService}
            </label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {lang === "ar" ? s.nameAr : s.nameEn} ({Number(s.price)} SAR)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t.booking.selectDentist}
            </label>
            <select
              value={dentistId}
              onChange={(e) => setDentistId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            >
              <option value="">{t.booking.anyDentist}</option>
              {dentists.map((d) => (
                <option key={d.id} value={d.id}>
                  {lang === "ar" ? d.nameAr : d.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            {t.booking.selectDate}
          </label>
          <input
            type="date"
            value={date}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setDate(e.target.value)}
            className="w-full sm:w-64 rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            {t.booking.selectSlot}
          </label>
          {loadingSlots ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
              <span>{lang === "ar" ? "جاري البحث عن المواعيد..." : "Loading slots..."}</span>
            </div>
          ) : slots.length === 0 ? (
            <p className="text-sm text-amber-700 bg-amber-50 rounded-xl p-3">{t.booking.noSlots}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {slots.map((slot) => {
                const active =
                  selectedSlot?.startTimeUtc === slot.startTimeUtc &&
                  selectedSlot?.dentistId === slot.dentistId;
                return (
                  <button
                    type="button"
                    key={`${slot.dentistId}-${slot.startTimeUtc}`}
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-xl border p-2.5 text-start transition-all ${
                      active
                        ? "border-teal-600 bg-teal-50 text-teal-800 ring-2 ring-teal-600/20"
                        : "border-slate-200 hover:border-teal-400"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-sm">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      {slot.displayTimeRiyadh}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {lang === "ar" ? slot.dentistNameAr : slot.dentistNameEn}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-4 border-t border-slate-100 pt-4">
          <h2 className="text-sm font-semibold text-slate-700">{t.booking.patientInfo}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder={t.booking.fullName}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              type="tel"
              required
              placeholder={t.booking.phone}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <input
            type="email"
            placeholder={t.booking.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{error}</p>}

        <button
          type="submit"
          disabled={!selectedSlot || submitting}
          className="w-full rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? "..." : t.booking.confirm}
        </button>
      </form>
    </div>
  );
}
