import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth, STAFF_ROLES, hasRole } from "@/lib/auth/auth";
import { cancelAppointmentSafe, rescheduleAppointmentSafe } from "@/lib/appointments/service";
import { updateAppointmentStatusSchema } from "@/lib/validations/schemas";
import { UserRole } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await auth();
  const role = (session?.user as { role?: UserRole } | undefined)?.role;

  if (!hasRole(role, STAFF_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();

  if (body.newStartTime) {
    try {
      const updated = await rescheduleAppointmentSafe({
        appointmentId: id,
        newStartTimeUtc: new Date(body.newStartTime),
        dentistId: body.dentistId,
        actorUserId: session?.user?.id,
      });
      return NextResponse.json(updated);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Reschedule failed";
      return NextResponse.json({ error: msg }, { status: msg.startsWith("SLOT_UNAVAILABLE") ? 409 : 400 });
    }
  }

  const parsed = updateAppointmentStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.status === "CANCELLED") {
    const cancelled = await cancelAppointmentSafe({
      appointmentId: id,
      reason: parsed.data.cancellationReason,
      actorUserId: session?.user?.id,
    });
    return NextResponse.json(cancelled);
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status: parsed.data.status },
    include: { patient: true, dentist: true, service: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await auth();
  const role = (session?.user as { role?: UserRole } | undefined)?.role;

  if (!hasRole(role, STAFF_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const cancelled = await cancelAppointmentSafe({
      appointmentId: id,
      actorUserId: session?.user?.id,
    });
    return NextResponse.json(cancelled);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Cancel failed" },
      { status: 400 }
    );
  }
}
