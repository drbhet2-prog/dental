"use client";

import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Globe, Stethoscope, Calendar, LayoutDashboard } from "lucide-react";

export function Navbar() {
  const { lang, t, toggleLang } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-teal-700 font-bold text-lg">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Stethoscope className="h-5 w-5" />
          </span>
          <span>{t.clinicName}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-teal-600 transition-colors">
            {t.nav.home}
          </Link>
          <Link href="/#services" className="hover:text-teal-600 transition-colors">
            {t.nav.services}
          </Link>
          <Link href="/#dentists" className="hover:text-teal-600 transition-colors">
            {t.nav.dentists}
          </Link>
          <Link href="/book" className="hover:text-teal-600 transition-colors flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {t.nav.book}
          </Link>
          <Link href="/my-appointments" className="hover:text-teal-600 transition-colors">
            {t.nav.myAppointments}
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="Switch language"
          >
            <Globe className="h-4 w-4 text-teal-600" />
            {lang === "ar" ? "English" : "العربية"}
          </button>

          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            {t.nav.admin}
          </Link>
        </div>
      </div>
    </header>
  );
}
