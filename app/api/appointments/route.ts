import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth, STAFF_ROLES, hasRole } from "@/lib/auth/auth";
import { bookAppointmentSafe } from "@/lib/appointments/service";
import { createAppointmentSchema } from "@/lib/validations/schemas";
import { normalizePhoneNumber } from "@/lib/utils";
import { AppointmentStatus, UserRole } from "@prisma/client";

export async function GET(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: UserRole } | undefined)?.role;

  // Public lookup requires BOTH bookingRef and phoneNumber for privacy
  const bookingRef = req.nextUrl.searchParams.get("bookingRef");
  const phoneNumber = req.nextUrl.searchParams.get("phoneNumber");

  if (!hasRole(role, STAFF_ROLES)) {
    if (!bookingRef || !phoneNumber) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const normalized = normalizePhoneNumber(phoneNumber);
    const appointment = await prisma.appointment.findFirst({
      where: {
        bookingRef,
        patient: {
          OR: [{ phoneNumber: normalized }, { phoneNumber }],
        },
      },
      include: { dentist: true, service: true, patient: { select: { fullName: true, phoneNumber: true } } },
    });
    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }
    return NextResponse.json([appointment]);
  }

  const status = req.nextUrl.searchParams.get("status") as AppointmentStatus | null;
  const dentistId = req.nextUrl.searchParams.get("dentistId");
  const search = req.nextUrl.searchParams.get("search");

  const appointments = await prisma.appointment.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(dentistId ? { dentistId } : {}),
      ...(search
        ? {
            OR: [
              { bookingRef: { contains: search, mode: "insensitive" } },
              { patient: { fullName: { contains: search, mode: "insensitive" } } },
              { patient: { phoneNumber: { contains: search } } },
            ],
          }
        : {}),
    },
    include: {
      patient: true,
      dentist: true,
      service: true,
    },
    orderBy: { startTime: "desc" },
    take: 200,
  });

  return NextResponse.json(appointments);
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const body = await req.json();
    const parsed = createAppointmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const appointment = await bookAppointmentSafe({
      patientId: parsed.data.patientId,
      dentistId: parsed.data.dentistId,
      serviceId: parsed.data.serviceId,
      startTimeUtc: new Date(parsed.data.startTime),
      notes: parsed.data.notes,
      bookedVia: parsed.data.bookedVia,
      actorUserId: session?.user?.id,
    });

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Booking failed";
    const status = message.startsWith("SLOT_UNAVAILABLE") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
