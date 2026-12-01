import { prisma } from "@/lib/prisma";
import { AppointmentStatus, NotificationType, Prisma } from "@prisma/client";
import { CLINIC_TIMEZONE, formatRiyadhDateTime, generateBookingRef, riyadhToUtc } from "@/lib/utils";
import { formatInTimeZone } from "date-fns-tz";

export interface TimeSlot {
  startTimeUtc: string;
  endTimeUtc: string;
  displayTimeRiyadh: string;
  dentistId: string;
  dentistNameEn: string;
  dentistNameAr: string;
}

/**
 * Computes available appointment slots for a given date (YYYY-MM-DD in Asia/Riyadh),
 * serviceId, and optional dentistId.
 */
export async function getAvailableSlots(params: {
  date: string;
  serviceId: string;
  dentistId?: string;
}): Promise<TimeSlot[]> {
  const { date, serviceId, dentistId } = params;

  const service = await prisma.service.findUnique({
    where: { id: serviceId, isActive: true },
  });
  if (!service) {
    throw new Error("Service not found or inactive");
  }

  const settings = await prisma.clinicSettings.findUnique({
    where: { id: "default" },
  });

  const minAdvanceHrs = settings?.minAdvanceBookingHrs ?? 1;
  const now = new Date();
  const minAllowedStart = new Date(now.getTime() + minAdvanceHrs * 60 * 60 * 1000);

  // Determine day of week in Asia/Riyadh
  const noonUtc = riyadhToUtc(date, "12:00");
  const dayOfWeek = Number(formatInTimeZone(noonUtc, CLINIC_TIMEZONE, "e")) % 7; // 0=Sun..6=Sat

  const dentists = await prisma.dentist.findMany({
    where: {
      isActive: true,
      ...(dentistId ? { id: dentistId } : {}),
    },
    include: {
      workingHours: {
        where: { dayOfWeek, isWorking: true },
      },
    },
  });

  if (dentists.length === 0) return [];

  const dayStartUtc = riyadhToUtc(date, "00:00");
  const dayEndUtc = new Date(dayStartUtc.getTime() + 24 * 60 * 60 * 1000);

  const [existingAppointments, blockedTimes] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        dentistId: { in: dentists.map((d) => d.id) },
        status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
        startTime: { lt: dayEndUtc },
        endTime: { gt: dayStartUtc },
      },
      select: { dentistId: true, startTime: true, endTime: true },
    }),
    prisma.blockedTime.findMany({
      where: {
        dentistId: { in: dentists.map((d) => d.id) },
        startTime: { lt: dayEndUtc },
        endTime: { gt: dayStartUtc },
      },
      select: { dentistId: true, startTime: true, endTime: true },
    }),
  ]);

  const slots: TimeSlot[] = [];
  const durationMs = service.duration * 60 * 1000;
  const stepMs = (settings?.slotDurationMinutes ?? 30) * 60 * 1000;

  for (const dentist of dentists) {
    const wh = dentist.workingHours[0];
    if (!wh) continue;

    const shiftStart = riyadhToUtc(date, wh.startTime);
    const shiftEnd = riyadhToUtc(date, wh.endTime);

    const dentistAppts = existingAppointments.filter((a) => a.dentistId === dentist.id);
    const dentistBlocked = blockedTimes.filter((b) => b.dentistId === dentist.id);

    for (
      let cursor = shiftStart.getTime();
      cursor + durationMs <= shiftEnd.getTime();
      cursor += stepMs
    ) {
      const slotStart = new Date(cursor);
      const slotEnd = new Date(cursor + durationMs);

      if (slotStart < minAllowedStart) continue;

      const hasApptConflict = dentistAppts.some(
        (a) => a.startTime < slotEnd && a.endTime > slotStart
      );
      if (hasApptConflict) continue;

      const hasBlockedConflict = dentistBlocked.some(
        (b) => b.startTime < slotEnd && b.endTime > slotStart
      );
      if (hasBlockedConflict) continue;

      slots.push({
        startTimeUtc: slotStart.toISOString(),
        endTimeUtc: slotEnd.toISOString(),
        displayTimeRiyadh: formatRiyadhDateTime(slotStart, "HH:mm"),
        dentistId: dentist.id,
        dentistNameEn: dentist.nameEn,
        dentistNameAr: dentist.nameAr,
      });
    }
  }

  return slots.sort((a, b) => a.startTimeUtc.localeCompare(b.startTimeUtc));
}

/**
 * Concurrency-safe appointment booking using a Serializable Prisma transaction.
 */
export async function bookAppointmentSafe(params: {
  patientId: string;
  dentistId: string;
  serviceId: string;
  startTimeUtc: Date;
  notes?: string;
  bookedVia?: "WEB" | "AI" | "ADMIN";
  actorUserId?: string;
}) {
  const { patientId, dentistId, serviceId, startTimeUtc, notes, bookedVia = "WEB", actorUserId } = params;

  return prisma.$transaction(
    async (tx) => {
      const [patient, dentist, service] = await Promise.all([
        tx.patient.findUnique({ where: { id: patientId } }),
        tx.dentist.findUnique({ where: { id: dentistId, isActive: true } }),
        tx.service.findUnique({ where: { id: serviceId, isActive: true } }),
      ]);

      if (!patient) throw new Error("Patient not found");
      if (!dentist) throw new Error("Dentist not found or inactive");
      if (!service) throw new Error("Service not found or inactive");

      const endTimeUtc = new Date(startTimeUtc.getTime() + service.duration * 60 * 1000);

      if (startTimeUtc <= new Date()) {
        throw new Error("Cannot book an appointment in the past");
      }

      // Check overlapping appointments
      const overlapping = await tx.appointment.findFirst({
        where: {
          dentistId,
          status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
          startTime: { lt: endTimeUtc },
          endTime: { gt: startTimeUtc },
        },
      });

      if (overlapping) {
        throw new Error("SLOT_UNAVAILABLE: This time slot is already booked.");
      }

      // Check blocked time
      const blocked = await tx.blockedTime.findFirst({
        where: {
          dentistId,
          startTime: { lt: endTimeUtc },
          endTime: { gt: startTimeUtc },
        },
      });

      if (blocked) {
        throw new Error("SLOT_UNAVAILABLE: Dentist is unavailable during this time.");
      }

      const bookingRef = generateBookingRef();

      const appointment = await tx.appointment.create({
        data: {
          bookingRef,
          patientId,
          dentistId,
          serviceId,
          startTime: startTimeUtc,
          endTime: endTimeUtc,
          status: AppointmentStatus.CONFIRMED,
          notes,
          bookedVia,
        },
        include: {
          patient: true,
          dentist: true,
          service: true,
        },
      });

      const riyadhFormatted = formatRiyadhDateTime(startTimeUtc, "yyyy-MM-dd HH:mm");

      await tx.notification.create({
        data: {
          patientId,
          appointmentId: appointment.id,
          type: NotificationType.BOOKING_CONFIRMED,
          titleEn: "Appointment Confirmed",
          titleAr: "تم تأكيد الموعد",
          messageEn: `Your ${service.nameEn} with ${dentist.nameEn} is confirmed for ${riyadhFormatted} (Ref: ${bookingRef}).`,
          messageAr: `تم تأكيد موعد ${service.nameAr} مع ${dentist.nameAr} في ${riyadhFormatted} (المرجع: ${bookingRef}).`,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorUserId,
          appointmentId: appointment.id,
          action: "CREATE",
          entity: "Appointment",
          entityId: appointment.id,
          details: { bookingRef, bookedVia, startTime: startTimeUtc.toISOString() },
        },
      });

      return appointment;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

/**
 * Concurrency-safe appointment rescheduling.
 */
export async function rescheduleAppointmentSafe(params: {
  appointmentId: string;
  newStartTimeUtc: Date;
  dentistId?: string;
  actorUserId?: string;
}) {
  const { appointmentId, newStartTimeUtc, dentistId, actorUserId } = params;

  return prisma.$transaction(
    async (tx) => {
      const existing = await tx.appointment.findUnique({
        where: { id: appointmentId },
        include: { service: true, dentist: true, patient: true },
      });

      if (!existing) throw new Error("Appointment not found");
      if (existing.status === AppointmentStatus.CANCELLED || existing.status === AppointmentStatus.COMPLETED) {
        throw new Error("Cannot reschedule a cancelled or completed appointment");
      }

      const targetDentistId = dentistId ?? existing.dentistId;
      const newEndTimeUtc = new Date(newStartTimeUtc.getTime() + existing.service.duration * 60 * 1000);

      const overlapping = await tx.appointment.findFirst({
        where: {
          id: { not: appointmentId },
          dentistId: targetDentistId,
          status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
          startTime: { lt: newEndTimeUtc },
          endTime: { gt: newStartTimeUtc },
        },
      });

      if (overlapping) {
        throw new Error("SLOT_UNAVAILABLE: The requested new time slot is already booked.");
      }

      const updated = await tx.appointment.update({
        where: { id: appointmentId },
        data: {
          dentistId: targetDentistId,
          startTime: newStartTimeUtc,
          endTime: newEndTimeUtc,
          status: AppointmentStatus.CONFIRMED,
        },
        include: { patient: true, dentist: true, service: true },
      });

      const riyadhFormatted = formatRiyadhDateTime(newStartTimeUtc, "yyyy-MM-dd HH:mm");

      await tx.notification.create({
        data: {
          patientId: existing.patientId,
          appointmentId: existing.id,
          type: NotificationType.BOOKING_RESCHEDULED,
          titleEn: "Appointment Rescheduled",
          titleAr: "تم إعادة جدولة الموعد",
          messageEn: `Your appointment (${existing.bookingRef}) has been rescheduled to ${riyadhFormatted}.`,
          messageAr: `تم تغيير موعدك (${existing.bookingRef}) إلى ${riyadhFormatted}.`,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorUserId,
          appointmentId: existing.id,
          action: "RESCHEDULE",
          entity: "Appointment",
          entityId: existing.id,
          details: {
            oldStartTime: existing.startTime.toISOString(),
            newStartTime: newStartTimeUtc.toISOString(),
          },
        },
      });

      return updated;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );
}

/**
 * Cancels an appointment and records notification + audit log.
 */
export async function cancelAppointmentSafe(params: {
  appointmentId: string;
  reason?: string;
  actorUserId?: string;
}) {
  const { appointmentId, reason, actorUserId } = params;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!existing) throw new Error("Appointment not found");
    if (existing.status === AppointmentStatus.CANCELLED) {
      throw new Error("Appointment is already cancelled");
    }
    if (existing.status === AppointmentStatus.COMPLETED) {
      throw new Error("Cannot cancel a completed appointment");
    }

    const updated = await tx.appointment.update({
      where: { id: appointmentId },
      data: {
        status: AppointmentStatus.CANCELLED,
        cancellationReason: reason ?? "Cancelled by request",
      },
      include: { patient: true, dentist: true, service: true },
    });

    await tx.notification.create({
      data: {
        patientId: existing.patientId,
        appointmentId: existing.id,
        type: NotificationType.BOOKING_CANCELLED,
        titleEn: "Appointment Cancelled",
        titleAr: "تم إلغاء الموعد",
        messageEn: `Your appointment (${existing.bookingRef}) has been cancelled.`,
        messageAr: `تم إلغاء موعدك (${existing.bookingRef}).`,
      },
    });

    await tx.auditLog.create({
      data: {
        userId: actorUserId,
        appointmentId: existing.id,
        action: "CANCEL",
        entity: "Appointment",
        entityId: existing.id,
        details: { reason },
      },
    });

    return updated;
  });
}
