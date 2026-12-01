import { describe, it, expect } from "vitest";
import { normalizePhoneNumber, riyadhToUtc, formatRiyadhDateTime, generateBookingRef } from "@/lib/utils";
import {
  aiBookAppointmentSchema,
  aiGetSlotsSchema,
  createAppointmentSchema,
  createPatientSchema,
} from "@/lib/validations/schemas";
import { hasRole, ADMIN_ROLES, STAFF_ROLES } from "@/lib/auth/rbac";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { UserRole } from "@prisma/client";

describe("Smart Dental Clinic Core Tests", () => {
  it("normalizes Saudi phone numbers consistently", () => {
    expect(normalizePhoneNumber("0551234567")).toBe("+966551234567");
    expect(normalizePhoneNumber("551234567")).toBe("+966551234567");
    expect(normalizePhoneNumber("+966 55 123 4567")).toBe("+966551234567");
  });

  it("converts Asia/Riyadh local time to UTC and back", () => {
    const utc = riyadhToUtc("2026-12-10", "10:00");
    expect(utc.toISOString()).toBe("2026-12-10T07:00:00.000Z");
    expect(formatRiyadhDateTime(utc, "yyyy-MM-dd HH:mm")).toBe("2026-12-10 10:00");
  });

  it("generates valid booking reference numbers", () => {
    const ref = generateBookingRef();
    expect(ref).toMatch(/^SDC-\d{6}$/);
  });

  it("validates AI tool and appointment Zod schemas strictly", () => {
    expect(
      aiGetSlotsSchema.safeParse({ serviceId: "svc-1", date: "2026-12-10" }).success
    ).toBe(true);
    expect(
      aiGetSlotsSchema.safeParse({ serviceId: "svc-1", date: "10-12-2026" }).success
    ).toBe(false);

    expect(
      aiBookAppointmentSchema.safeParse({
        patientId: "p1",
        dentistId: "d1",
        serviceId: "s1",
        dateTime: "2026-12-10T07:00:00.000Z",
      }).success
    ).toBe(true);

    expect(
      createPatientSchema.safeParse({
        fullName: "Ali",
        phoneNumber: "0551234567",
        preferredLang: "ar",
      }).success
    ).toBe(true);

    expect(
      createAppointmentSchema.safeParse({
        patientId: "p1",
        dentistId: "d1",
        serviceId: "s1",
        startTime: "invalid-date",
      }).success
    ).toBe(false);
  });

  it("enforces RBAC role checks", () => {
    expect(hasRole(UserRole.SUPER_ADMIN, ADMIN_ROLES)).toBe(true);
    expect(hasRole(UserRole.RECEPTIONIST, ADMIN_ROLES)).toBe(false);
    expect(hasRole(UserRole.RECEPTIONIST, STAFF_ROLES)).toBe(true);
    expect(hasRole(undefined, STAFF_ROLES)).toBe(false);
  });

  it("enforces AI rate limiting", () => {
    const key = "test-ip-" + Date.now();
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit(key, 3, 60_000).allowed).toBe(true);
    }
    expect(checkRateLimit(key, 3, 60_000).allowed).toBe(false);
  });

  it("provides complete Arabic (RTL) and English (LTR) dictionaries", () => {
    expect(dictionaries.ar.clinicName).toBeTruthy();
    expect(dictionaries.en.clinicName).toBeTruthy();
    expect(dictionaries.ar.ai.quickReplies.length).toBeGreaterThan(0);
    expect(dictionaries.en.ai.quickReplies.length).toBeGreaterThan(0);
  });
});
