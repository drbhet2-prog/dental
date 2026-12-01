import { prisma } from "@/lib/prisma";
import {
  aiBookAppointmentSchema,
  aiCancelAppointmentSchema,
  aiCreatePatientSchema,
  aiGetPatientAppointmentsSchema,
  aiGetSlotsSchema,
  aiRescheduleAppointmentSchema,
  aiSearchPatientSchema,
} from "@/lib/validations/schemas";
import {
  bookAppointmentSafe,
  cancelAppointmentSafe,
  getAvailableSlots,
  rescheduleAppointmentSafe,
} from "@/lib/appointments/service";
import { formatRiyadhDateTime, normalizePhoneNumber } from "@/lib/utils";

export async function executeAiTool(name: string, rawArgs: unknown): Promise<unknown> {
  switch (name) {
    case "get_clinic_services": {
      const services = await prisma.service.findMany({
        where: { isActive: true },
        orderBy: { price: "asc" },
      });
      return services.map((s) => ({
        id: s.id,
        nameEn: s.nameEn,
        nameAr: s.nameAr,
        descriptionEn: s.descriptionEn,
        descriptionAr: s.descriptionAr,
        durationMinutes: s.duration,
        priceSAR: Number(s.price),
      }));
    }

    case "get_dentists": {
      const dentists = await prisma.dentist.findMany({
        where: { isActive: true },
        include: { workingHours: true },
      });
      return dentists.map((d) => ({
        id: d.id,
        nameEn: d.nameEn,
        nameAr: d.nameAr,
        specialtyEn: d.specialtyEn,
        specialtyAr: d.specialtyAr,
        appointmentDuration: d.appointmentDuration,
      }));
    }

    case "get_available_slots": {
      const parsed = aiGetSlotsSchema.parse(rawArgs);
      const slots = await getAvailableSlots({
        date: parsed.date,
        serviceId: parsed.serviceId,
        dentistId: parsed.dentistId,
      });
      return {
        date: parsed.date,
        timezone: "Asia/Riyadh",
        slots: slots.slice(0, 12),
      };
    }

    case "search_patient": {
      const parsed = aiSearchPatientSchema.parse(rawArgs);
      const normalized = normalizePhoneNumber(parsed.phoneNumber);
      const patient = await prisma.patient.findFirst({
        where: {
          OR: [{ phoneNumber: normalized }, { phoneNumber: parsed.phoneNumber }],
        },
        select: {
          id: true,
          fullName: true,
          phoneNumber: true,
          preferredLang: true,
        },
      });
      return patient ? { found: true, patient } : { found: false };
    }

    case "create_patient": {
      const parsed = aiCreatePatientSchema.parse(rawArgs);
      const normalized = normalizePhoneNumber(parsed.phoneNumber);
      const existing = await prisma.patient.findUnique({
        where: { phoneNumber: normalized },
      });
      if (existing) {
        return {
          created: false,
          alreadyExists: true,
          patient: { id: existing.id, fullName: existing.fullName, phoneNumber: existing.phoneNumber },
        };
      }
      const patient = await prisma.patient.create({
        data: {
          fullName: parsed.fullName,
          phoneNumber: normalized,
          email: parsed.email || null,
          preferredLang: parsed.preferredLang ?? "ar",
        },
      });
      return {
        created: true,
        patient: { id: patient.id, fullName: patient.fullName, phoneNumber: patient.phoneNumber },
      };
    }

    case "book_appointment": {
      const parsed = aiBookAppointmentSchema.parse(rawArgs);
      const appointment = await bookAppointmentSafe({
        patientId: parsed.patientId,
        dentistId: parsed.dentistId,
        serviceId: parsed.serviceId,
        startTimeUtc: new Date(parsed.dateTime),
        bookedVia: "AI",
      });
      return {
        success: true,
        bookingRef: appointment.bookingRef,
        patientName: appointment.patient.fullName,
        dentistNameEn: appointment.dentist.nameEn,
        dentistNameAr: appointment.dentist.nameAr,
        serviceNameEn: appointment.service.nameEn,
        serviceNameAr: appointment.service.nameAr,
        dateTimeRiyadh: formatRiyadhDateTime(appointment.startTime, "yyyy-MM-dd HH:mm"),
        status: appointment.status,
      };
    }

    case "get_patient_appointments": {
      const parsed = aiGetPatientAppointmentsSchema.parse(rawArgs);
      const appointments = await prisma.appointment.findMany({
        where: { patientId: parsed.patientId },
        include: { dentist: true, service: true },
        orderBy: { startTime: "desc" },
        take: 10,
      });
      return appointments.map((a) => ({
        id: a.id,
        bookingRef: a.bookingRef,
        status: a.status,
        serviceNameEn: a.service.nameEn,
        serviceNameAr: a.service.nameAr,
        dentistNameEn: a.dentist.nameEn,
        dentistNameAr: a.dentist.nameAr,
        dateTimeRiyadh: formatRiyadhDateTime(a.startTime, "yyyy-MM-dd HH:mm"),
        startTimeUtc: a.startTime.toISOString(),
      }));
    }

    case "reschedule_appointment": {
      const parsed = aiRescheduleAppointmentSchema.parse(rawArgs);
      const updated = await rescheduleAppointmentSafe({
        appointmentId: parsed.appointmentId,
        newStartTimeUtc: new Date(parsed.newDateTime),
      });
      return {
        success: true,
        bookingRef: updated.bookingRef,
        newDateTimeRiyadh: formatRiyadhDateTime(updated.startTime, "yyyy-MM-dd HH:mm"),
        status: updated.status,
      };
    }

    case "cancel_appointment": {
      const parsed = aiCancelAppointmentSchema.parse(rawArgs);
      const updated = await cancelAppointmentSafe({
        appointmentId: parsed.appointmentId,
        reason: parsed.reason,
      });
      return {
        success: true,
        bookingRef: updated.bookingRef,
        status: updated.status,
      };
    }

    default:
      throw new Error(`Unknown AI tool: ${name}`);
  }
}
