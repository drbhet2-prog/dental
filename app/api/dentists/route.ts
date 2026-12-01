import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth, ADMIN_ROLES, hasRole } from "@/lib/auth/auth";
import { dentistSchema } from "@/lib/validations/schemas";
import { UserRole } from "@prisma/client";

export async function GET(req: NextRequest) {
  const includeInactive = req.nextUrl.searchParams.get("all") === "true";
  const dentists = await prisma.dentist.findMany({
    where: includeInactive ? {} : { isActive: true },
    include: { workingHours: true },
    orderBy: { nameEn: "asc" },
  });
  return NextResponse.json(dentists);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: UserRole } | undefined)?.role;
  if (!hasRole(role, ADMIN_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = dentistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const dentist = await prisma.dentist.create({
    data: {
      ...parsed.data,
      email: parsed.data.email || null,
      workingHours: {
        create: [0, 1, 2, 3, 4].map((dayOfWeek) => ({
          dayOfWeek,
          startTime: "09:00",
          endTime: "17:00",
          isWorking: true,
        })),
      },
    },
    include: { workingHours: true },
  });

  return NextResponse.json(dentist, { status: 201 });
}
