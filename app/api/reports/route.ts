import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth, STAFF_ROLES, hasRole } from "@/lib/auth/auth";
import { formatRiyadhDateTime } from "@/lib/utils";
import { UserRole } from "@prisma/client";

export async function GET(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: UserRole } | undefined)?.role;
  if (!hasRole(role, STAFF_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const format = req.nextUrl.searchParams.get("format");

  const [appointments, byStatus, totalPatients] = await Promise.all([
    prisma.appointment.findMany({
      include: { patient: true, dentist: true, service: true },
      orderBy: { startTime: "desc" },
      take: 500,
    }),
    prisma.appointment.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.patient.count(),
  ]);

  if (format === "csv") {
    const header = "BookingRef,Patient,Phone,Dentist,Service,DateTime(Asia/Riyadh),Status,BookedVia\n";
    const rows = appointments
      .map((a) =>
        [
          a.bookingRef,
          `"${a.patient.fullName}"`,
          a.patient.phoneNumber,
          `"${a.dentist.nameEn}"`,
          `"${a.service.nameEn}"`,
          formatRiyadhDateTime(a.startTime, "yyyy-MM-dd HH:mm"),
          a.status,
          a.bookedVia,
        ].join(",")
      )
      .join("\n");

    return new NextResponse(header + rows, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="dental-appointments-report.csv"',
      },
    });
  }

  return NextResponse.json({
    totalAppointments: appointments.length,
    totalPatients,
    byStatus,
    appointments,
  });
}
