import { z } from "zod";

export const phoneSchema = z
  .string()
  .trim()
  .min(8, "Phone number is too short")
  .max(20, "Phone number is too long");

export const createPatientSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phoneNumber: phoneSchema,
  email: z.string().email().optional().or(z.literal("")),
  dateOfBirth: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE"]).optional(),
  nationalId: z.string().max(30).optional(),
  medicalNotes: z.string().max(1000).optional(),
  preferredLang: z.enum(["ar", "en"]).default("ar"),
});

export const createAppointmentSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required"),
  dentistId: z.string().min(1, "Dentist ID is required"),
  serviceId: z.string().min(1, "Service ID is required"),
  startTime: z.string().datetime({ message: "Valid ISO UTC startTime is required" }),
  notes: z.string().max(500).optional(),
  bookedVia: z.enum(["WEB", "AI", "ADMIN"]).default("WEB"),
});

export const rescheduleAppointmentSchema = z.object({
  appointmentId: z.string().min(1),
  newStartTime: z.string().datetime({ message: "Valid ISO UTC newStartTime is required" }),
  dentistId: z.string().optional(),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]),
  cancellationReason: z.string().max(500).optional(),
});

export const dentistSchema = z.object({
  nameEn: z.string().trim().min(2).max(100),
  nameAr: z.string().trim().min(2).max(100),
  specialtyEn: z.string().trim().min(2).max(120),
  specialtyAr: z.string().trim().min(2).max(120),
  bioEn: z.string().max(1000).optional(),
  bioAr: z.string().max(1000).optional(),
  phoneNumber: z.string().max(20).optional(),
  email: z.string().email().optional().or(z.literal("")),
  appointmentDuration: z.number().int().min(10).max(180).default(30),
  isActive: z.boolean().default(true),
});

export const serviceSchema = z.object({
  nameEn: z.string().trim().min(2).max(120),
  nameAr: z.string().trim().min(2).max(120),
  descriptionEn: z.string().max(1000).optional(),
  descriptionAr: z.string().max(1000).optional(),
  duration: z.number().int().min(10).max(240).default(30),
  price: z.number().nonnegative(),
  isActive: z.boolean().default(true),
});

export const clinicSettingsSchema = z.object({
  clinicNameEn: z.string().min(2).max(120),
  clinicNameAr: z.string().min(2).max(120),
  phone: z.string().min(5).max(30),
  email: z.string().email(),
  addressEn: z.string().min(2).max(250),
  addressAr: z.string().min(2).max(250),
  timezone: z.string().default("Asia/Riyadh"),
  slotDurationMinutes: z.number().int().min(10).max(120),
  minAdvanceBookingHrs: z.number().int().min(0).max(72),
  maxAdvanceBookingDays: z.number().int().min(1).max(365),
  cancellationPolicyHrs: z.number().int().min(0).max(168),
  workingDays: z.array(z.number().int().min(0).max(6)),
  defaultOpenTime: z.string().regex(/^\d{2}:\d{2}$/),
  defaultCloseTime: z.string().regex(/^\d{2}:\d{2}$/),
});

// AI Tool Schemas
export const aiGetSlotsSchema = z.object({
  serviceId: z.string().min(1),
  dentistId: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});

export const aiSearchPatientSchema = z.object({
  phoneNumber: phoneSchema,
});

export const aiCreatePatientSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phoneNumber: phoneSchema,
  email: z.string().email().optional(),
  preferredLang: z.enum(["ar", "en"]).optional(),
});

export const aiBookAppointmentSchema = z.object({
  patientId: z.string().min(1),
  dentistId: z.string().min(1),
  serviceId: z.string().min(1),
  dateTime: z.string().datetime(),
});

export const aiGetPatientAppointmentsSchema = z.object({
  patientId: z.string().min(1),
});

export const aiRescheduleAppointmentSchema = z.object({
  appointmentId: z.string().min(1),
  newDateTime: z.string().datetime(),
});

export const aiCancelAppointmentSchema = z.object({
  appointmentId: z.string().min(1),
  reason: z.string().max(300).optional(),
});
