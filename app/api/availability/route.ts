import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/appointments/service";
import { aiGetSlotsSchema } from "@/lib/validations/schemas";

export async function GET(req: NextRequest) {
  const serviceId = req.nextUrl.searchParams.get("serviceId") ?? "";
  const dentistId = req.nextUrl.searchParams.get("dentistId") || undefined;
  const date = req.nextUrl.searchParams.get("date") ?? "";

  const parsed = aiGetSlotsSchema.safeParse({ serviceId, dentistId, date });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const slots = await getAvailableSlots(parsed.data);
    return NextResponse.json({ date: parsed.data.date, timezone: "Asia/Riyadh", slots });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch slots" },
      { status: 400 }
    );
  }
}
