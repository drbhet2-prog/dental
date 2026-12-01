import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth, ADMIN_ROLES, hasRole } from "@/lib/auth/auth";
import { clinicSettingsSchema } from "@/lib/validations/schemas";
import { UserRole } from "@prisma/client";

export async function GET() {
  const settings = await prisma.clinicSettings.findUnique({
    where: { id: "default" },
  });
  return NextResponse.json(settings);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as { role?: UserRole } | undefined)?.role;
  if (!hasRole(role, ADMIN_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = clinicSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updated = await prisma.clinicSettings.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: { id: "default", ...parsed.data },
  });

  return NextResponse.json(updated);
}
