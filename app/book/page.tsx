"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import Link from "next/link";
import { Clock, Loader2 } from "lucide-react";
import { Smile } from "@/components/brand/Smile";
import { openAiChat, shared } from "@/content/site";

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
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const [servicesError, setServicesError] = useState(false);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedRef, setConfirmedRef] = useState("");

  useEffect(() => {
    // Dates are computed on the client (not during prerender): default to tomorrow
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const id = requestAnimationFrame(() => {
      setMinDate(today.toISOString().split("T")[0]);
      setDate(tomorrow.toISOString().split("T")[0]);
    });

    fetch("/api/services")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setServices(data);
          setServiceId(data[0].id);
        } else {
          setServicesError(true);
        }
      })
      .catch(() => setServicesError(true));

    fetch("/api/dentists")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setDentists(data))
      .catch(() => {});
    return () => cancelAnimationFrame(id);
  }, []);

  // Slots are keyed by the query; "loading" and the selected slot are derived from that key
  const slotsKey = serviceId && date ? `${serviceId}|${dentistId}|${date}` : "";
  const [loadedKey, setLoadedKey] = useState("");
  const loadingSlots = !!slotsKey && loadedKey !== slotsKey;
  useEffect(() => {
    if (!slotsKey) return;
    let live = true;
    const params = new URLSearchParams({ serviceId, date });
    if (dentistId) params.set("dentistId", dentistId);

    fetch(`/api/availability?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => live && setSlots(data.slots ?? []))
      .catch(() => live && setSlots([]))
      .finally(() => {
        if (!live) return;
        setSelectedSlot(null);
        setLoadedKey(slotsKey);
      });
    return () => {
      live = false;
    };
  }, [slotsKey, serviceId, dentistId, date]);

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

  const isAr = lang === "ar";
  const label = (text: string) => {
    const [num, ...rest] = text.split(". ");
    return (
      <span className="flex items-baseline gap-3">
        <span className="font-display text-sm tabular-nums text-ink/40">0{num}</span>
        <span className="text-base font-semibold">{rest.join(". ")}</span>
      </span>
    );
  };

  if (confirmedRef) {
    return (
      <div className="mx-auto max-w-2xl px-5 pb-16 pt-36 text-center md:pt-44">
        <div className="mx-auto grid size-24 place-items-center rounded-full bg-accent text-ink">
          <Smile className="w-14" strokeWidth={11} draw />
        </div>
        <h1 className="mt-8 font-display text-big font-semibold tight">{t.booking.successTitle}</h1>
        <p className="mt-6 text-lg text-ink/70">
          {t.booking.bookingRef}
        </p>
        <p className="mt-2 font-display text-4xl font-semibold tracking-wide" dir="ltr">{confirmedRef}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/my-appointments" className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-semibold text-ivory">{t.nav.myAppointments}</Link>
          <Link href="/" className="inline-flex h-12 items-center rounded-full border border-ink/25 px-6 font-semibold">{t.nav.home}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-32 md:px-8 md:pt-40">
      <header className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
        <h1 className="font-display text-big font-semibold tight">{t.booking.title}</h1>
        <p className="max-w-xs text-sm text-ink/60">
          {isAr ? "لا تريد ملء النموذج؟ اطلب من المساعد الذكي أن يحجز لك." : "Rather not fill a form? Ask the AI receptionist to book for you."}{" "}
          <button type="button" onClick={openAiChat} className="font-semibold text-ink underline underline-offset-4">
            {isAr ? "ابدأ المحادثة" : "Start a chat"}
          </button>
        </p>
      </header>

      <form onSubmit={handleBook} className="space-y-10 rounded-[2rem] bg-ivory p-6 ring-1 ring-ink/8 md:p-10">
        {servicesError && (
          <p role="status" className="rounded-2xl bg-c2/60 p-4 text-sm">
            {isAr
              ? "تعذّر تحميل الخدمات حالياً. حاول لاحقاً أو اتصل بنا على"
              : "We couldn't load services right now. Please try again later or call us on"}{" "}
            <a href={`tel:${shared.phoneE164}`} dir="ltr" className="font-semibold underline">{shared.phoneDisplay}</a>
          </p>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2.5">
            <label htmlFor="service">{label(t.booking.selectService)}</label>
            <select id="service" value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="field" disabled={services.length === 0}>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {isAr ? s.nameAr : s.nameEn} ({Number(s.price)} {isAr ? "ر.س" : "SAR"})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5">
            <label htmlFor="dentist">{label(t.booking.selectDentist)}</label>
            <select id="dentist" value={dentistId} onChange={(e) => setDentistId(e.target.value)} className="field">
              <option value="">{t.booking.anyDentist}</option>
              {dentists.map((d) => (
                <option key={d.id} value={d.id}>
                  {isAr ? d.nameAr : d.nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2.5">
          <label htmlFor="date">{label(t.booking.selectDate)}</label>
          <input id="date" type="date" value={date} min={minDate} onChange={(e) => setDate(e.target.value)} className="field sm:max-w-xs" />
        </div>

        <fieldset className="space-y-3">
          <legend className="mb-3">{label(t.booking.selectSlot)}</legend>
          {loadingSlots ? (
            <div className="flex items-center gap-2 text-sm text-ink/60">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{isAr ? "جاري البحث عن المواعيد..." : "Loading slots..."}</span>
            </div>
          ) : slots.length === 0 ? (
            <p className="rounded-2xl bg-c4/70 p-4 text-sm">{t.booking.noSlots}</p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {slots.map((slot) => {
                const active = selectedSlot?.startTimeUtc === slot.startTimeUtc && selectedSlot?.dentistId === slot.dentistId;
                return (
                  <button
                    type="button"
                    key={`${slot.dentistId}-${slot.startTimeUtc}`}
                    onClick={() => setSelectedSlot(slot)}
                    aria-pressed={active}
                    className={`rounded-2xl p-3 text-start transition-all duration-300 ${
                      active ? "bg-ink text-ivory shadow-lg" : "bg-cream ring-1 ring-ink/10 hover:ring-ink/40"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-sm font-bold" dir="ltr">
                      <Clock className="h-3.5 w-3.5 opacity-60" />
                      {slot.displayTimeRiyadh}
                    </div>
                    <div className={`mt-1 truncate text-xs ${active ? "text-ivory/70" : "text-ink/55"}`}>
                      {isAr ? slot.dentistNameAr : slot.dentistNameEn}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </fieldset>

        <fieldset className="space-y-4 border-t border-ink/10 pt-8">
          <legend className="mb-4 pt-8">{label(t.booking.patientInfo)}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="sr-only">{t.booking.fullName}</label>
              <input id="fullName" type="text" required autoComplete="name" placeholder={t.booking.fullName} value={fullName} onChange={(e) => setFullName(e.target.value)} className="field" />
            </div>
            <div>
              <label htmlFor="phone" className="sr-only">{t.booking.phone}</label>
              <input id="phone" type="tel" required autoComplete="tel" placeholder={t.booking.phone} value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="field" />
            </div>
          </div>
          <label htmlFor="email" className="sr-only">{t.booking.email}</label>
          <input id="email" type="email" autoComplete="email" placeholder={t.booking.email} value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        </fieldset>

        {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={!selectedSlot || submitting}
          className="flex h-16 w-full items-center justify-center gap-2 rounded-full bg-ink text-base font-semibold text-ivory transition-transform duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:scale-100"
        >
          {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : t.booking.confirm}
        </button>
      </form>
    </div>
  );
}
