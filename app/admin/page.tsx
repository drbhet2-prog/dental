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

  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!data) return <div className="p-8 text-slate-500">Loading dashboard...</div>;

  const confirmedCount =
    data.byStatus.find((s) => s.status === "CONFIRMED")?._count.id ?? 0;

  const chartData = data.byStatus.map((s) => ({
    status: s.status,
    count: s._count.id,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">{t.admin.title}</h1>
        <a
          href="/api/reports?format=csv"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
        >
          <Download className="h-4 w-4" />
          {t.admin.exportCsv}
        </a>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>{t.admin.totalAppointments}</span>
            <Calendar className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{data.totalAppointments}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>{t.admin.confirmed}</span>
            <CheckCircle className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{confirmedCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>{t.admin.patients}</span>
            <Users className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{data.totalPatients}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>AI Bookings</span>
            <Activity className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {data.appointments.filter((a) => a.bookedVia === "AI").length}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold text-slate-800 mb-4">
          {lang === "ar" ? "توزيع المواعيد حسب الحالة" : "Appointments by Status"}
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="status" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3 text-start">Ref</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "المريض" : "Patient"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "الخدمة" : "Service"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "الطبيب" : "Dentist"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "التاريخ" : "Date (Riyadh)"}</th>
              <th className="px-4 py-3 text-start">{lang === "ar" ? "الحالة" : "Status"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.appointments.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono text-xs font-semibold text-teal-700">
                  {a.bookingRef}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{a.patient.fullName}</div>
                  <div className="text-xs text-slate-500">{a.patient.phoneNumber}</div>
                </td>
                <td className="px-4 py-3">{lang === "ar" ? a.service.nameAr : a.service.nameEn}</td>
                <td className="px-4 py-3">{lang === "ar" ? a.dentist.nameAr : a.dentist.nameEn}</td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {new Date(a.startTime).toLocaleString("en-GB", { timeZone: "Asia/Riyadh" })}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
