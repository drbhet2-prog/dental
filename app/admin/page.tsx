"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Download, Users, Calendar, CheckCircle, Activity } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ReportData {
  totalAppointments: number;
  totalPatients: number;
  byStatus: Array<{ status: string; _count: { id: number } }>;
  appointments: Array<{
    id: string;
    bookingRef: string;
    startTime: string;
    status: string;
    bookedVia: string;
    patient: { fullName: string; phoneNumber: string };
    dentist: { nameEn: string; nameAr: string };
    service: { nameEn: string; nameAr: string };
  }>;
}

export default function AdminDashboardPage() {
  const { lang, t } = useLanguage();
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/reports")
      .then(async (r) => {
        if (r.status === 403 || r.status === 401) {
          window.location.href = "/login";
          return null;
        }
        return r.json();
      })
      .then((d) => d && setData(d))
      .catch(() => setError("Failed to load dashboard"));
  }, []);

  const isAr = lang === "ar";
  const shell = "mx-auto max-w-7xl px-5 pb-16 pt-32 sm:px-8 md:pt-40";

  if (error) return <div className={shell}><p role="alert" className="rounded-2xl bg-red-50 p-5 text-red-700">{isAr ? "تعذّر تحميل لوحة التحكم." : error}</p></div>;
  if (!data)
    return (
      <div className={shell} aria-busy="true">
        <div className="h-14 w-72 animate-pulse rounded-2xl bg-ink/8" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-[1.75rem] bg-ink/6" />)}
        </div>
        <span className="sr-only">{isAr ? "جاري التحميل" : "Loading dashboard"}</span>
      </div>
    );

  const confirmedCount = data.byStatus.find((s) => s.status === "CONFIRMED")?._count.id ?? 0;
  const chartData = data.byStatus.map((s) => ({ status: s.status, count: s._count.id }));
  const kpis = [
    { label: t.admin.totalAppointments, value: data.totalAppointments, icon: Calendar, tone: "bg-c1" },
    { label: t.admin.confirmed, value: confirmedCount, icon: CheckCircle, tone: "bg-accent" },
    { label: t.admin.patients, value: data.totalPatients, icon: Users, tone: "bg-c3" },
    { label: isAr ? "حجوزات المساعد الذكي" : "AI bookings", value: data.appointments.filter((a) => a.bookedVia === "AI").length, icon: Activity, tone: "bg-c4" },
  ];

  return (
    <div className={`${shell} space-y-8`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-big font-semibold tight">{t.admin.title}</h1>
        <a href="/api/reports?format=csv" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-ivory transition-transform hover:scale-[1.03]">
          <Download className="h-4 w-4" />
          {t.admin.exportCsv}
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className={`rounded-[1.75rem] p-6 ${k.tone}`}>
            <div className="flex items-center justify-between text-sm font-semibold text-ink/70">
              <span>{k.label}</span>
              <k.icon className="h-4 w-4" />
            </div>
            <p className="mt-6 font-display text-5xl font-semibold tight">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[1.75rem] bg-ivory p-6 ring-1 ring-ink/8">
        <h2 className="mb-6 text-sm font-semibold text-ink/70">{isAr ? "توزيع المواعيد حسب الحالة" : "Appointments by status"}</h2>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="status" fontSize={12} tickLine={false} axisLine={false} stroke="#6f685d" />
              <YAxis fontSize={12} tickLine={false} axisLine={false} stroke="#6f685d" allowDecimals={false} />
              <Tooltip cursor={{ fill: "rgba(21,19,15,0.05)" }} contentStyle={{ borderRadius: 16, border: "none", background: "#15130f", color: "#fbf7ef" }} />
              <Bar dataKey="count" fill="#15130f" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[1.75rem] bg-ivory ring-1 ring-ink/8">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/10 text-xs font-semibold text-ink/60">
            <tr>
              <th className="px-5 py-4 text-start">{isAr ? "المرجع" : "Ref"}</th>
              <th className="px-5 py-4 text-start">{isAr ? "المريض" : "Patient"}</th>
              <th className="px-5 py-4 text-start">{isAr ? "الخدمة" : "Service"}</th>
              <th className="px-5 py-4 text-start">{isAr ? "الطبيب" : "Dentist"}</th>
              <th className="px-5 py-4 text-start">{isAr ? "التاريخ (الرياض)" : "Date (Riyadh)"}</th>
              <th className="px-5 py-4 text-start">{isAr ? "الحالة" : "Status"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/8">
            {data.appointments.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-ink/55">{isAr ? "لا توجد مواعيد بعد." : "No appointments yet."}</td></tr>
            )}
            {data.appointments.map((a) => (
              <tr key={a.id} className="transition-colors hover:bg-cream/70">
                <td className="px-5 py-4 font-display text-xs font-semibold" dir="ltr">{a.bookingRef}</td>
                <td className="px-5 py-4">
                  <div className="font-semibold">{a.patient.fullName}</div>
                  <div className="text-xs text-ink/55" dir="ltr">{a.patient.phoneNumber}</div>
                </td>
                <td className="px-5 py-4">{isAr ? a.service.nameAr : a.service.nameEn}</td>
                <td className="px-5 py-4">{isAr ? a.dentist.nameAr : a.dentist.nameEn}</td>
                <td className="px-5 py-4 text-xs text-ink/65">{new Date(a.startTime).toLocaleString(isAr ? "ar-SA" : "en-GB", { timeZone: "Asia/Riyadh" })}</td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold">{a.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
