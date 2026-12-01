import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth, STAFF_ROLES, hasRole } from "@/lib/auth/auth";
import { createPatientSchema } from "@/lib/validations/schemas";
import { normalizePhoneNumber } from "@/lib/utils";
import { UserRole } from "@prisma/client";

export async function GET(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: UserRole } | undefined)?.role;
  if (!hasRole(role, STAFF_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const search = req.nextUrl.searchParams.get("search")?.trim();
  const patients = await prisma.patient.findMany({
    where: search
      ? {
          OR: [
            { fullName: { contains: search, mode: "insensitive" } },
            { phoneNumber: { contains: search } },
          ],
        }
      : {},
    include: {
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json(patients);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createPatientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const normalizedPhone = normalizePhoneNumber(parsed.data.phoneNumber);
  const existing = await prisma.patient.findUnique({
    where: { phoneNumber: normalizedPhone },
  });

  if (existing) {
    return NextResponse.json(existing, { status: 200 });
  }

  const patient = await prisma.patient.create({
    data: {
      fullName: parsed.data.fullName,
      phoneNumber: normalizedPhone,
      email: parsed.data.email || null,
      gender: parsed.data.gender,
      nationalId: parsed.data.nationalId,
      medicalNotes: parsed.data.medicalNotes,
      preferredLang: parsed.data.preferredLang,
    },
  });

  return NextResponse.json(patient, { status: 201 });
}
