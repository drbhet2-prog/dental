"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Calendar, Clock, ShieldCheck, Sparkles, UserCheck, Phone, MapPin } from "lucide-react";

interface ServiceItem {
  id: string;
  nameEn: string;
  nameAr: string;
  descriptionEn?: string;
  descriptionAr?: string;
  duration: number;
  price: string | number;
}

interface DentistItem {
  id: string;
  nameEn: string;
  nameAr: string;
  specialtyEn: string;
  specialtyAr: string;
  bioEn?: string;
  bioAr?: string;
}

export default function HomePage() {
  const { lang, t } = useLanguage();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [dentists, setDentists] = useState<DentistItem[]>([]);

  useEffect(() => {
    fetch("/api/services")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setServices(data))
      .catch(() => {});

    fetch("/api/dentists")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setDentists(data))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50 via-white to-sky-50 py-20 px-4 sm:px-6 border-b border-slate-200">
        <div className="mx-auto max-w-6xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-100/80 px-4 py-1.5 text-xs font-semibold text-teal-800">
            <Sparkles className="h-4 w-4 text-teal-600" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            {t.hero.title}
          </h1>

          <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-600">
            {t.hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-teal-700 transition-all"
            >
              <Calendar className="h-4 w-4" />
              {t.hero.bookNow}
            </Link>
            <Link
              href="/my-appointments"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all"
            >
              <ShieldCheck className="h-4 w-4 text-teal-600" />
              {t.nav.myAppointments}
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.nav.services}</h2>
          <p className="text-sm text-slate-500">
            {lang === "ar"
              ? "نقدم باقة متكاملة من خدمات طب وتجميل الأسنان"
              : "Comprehensive dental care tailored to your smile"}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {lang === "ar" ? svc.nameAr : svc.nameEn}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {lang === "ar" ? svc.descriptionAr : svc.descriptionEn}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Clock className="h-4 w-4 text-teal-600" />
                  {svc.duration} {lang === "ar" ? "دقيقة" : "min"}
                </span>
                <span className="font-bold text-teal-700">
                  {Number(svc.price)} {lang === "ar" ? "ر.س" : "SAR"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dentists Section */}
      <section id="dentists" className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.nav.dentists}</h2>
          <p className="text-sm text-slate-500">
            {lang === "ar"
              ? "نخبة من الاستشاريين والأخصائيين في طب الأسنان"
              : "Meet our experienced dental specialists"}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {dentists.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <UserCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {lang === "ar" ? doc.nameAr : doc.nameEn}
                </h3>
                <p className="text-xs font-semibold text-teal-600 mt-0.5">
                  {lang === "ar" ? doc.specialtyAr : doc.specialtyEn}
                </p>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {lang === "ar" ? doc.bioAr : doc.bioEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Footer */}
      <footer className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl bg-slate-900 p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-xl font-bold">{t.clinicName}</h3>
            <p className="text-sm text-slate-300 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-teal-400" />
              {lang === "ar"
                ? "طريق الملك فهد، العليا، الرياض، المملكة العربية السعودية"
                : "King Fahd Road, Al Olaya, Riyadh, Saudi Arabia"}
            </p>
            <p className="text-sm text-slate-300 flex items-center gap-2">
              <Phone className="h-4 w-4 text-teal-400" />
              +966 11 456 7890
            </p>
          </div>
          <Link
            href="/book"
            className="rounded-xl bg-teal-500 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-400 transition-colors"
          >
            {t.hero.bookNow}
          </Link>
        </div>
      </footer>
    </div>
  );
}
