import { z } from "zod";
import { formatInTimeZone } from "date-fns-tz";
import { prisma } from "@/lib/prisma";
import { getAvailableSlots } from "@/lib/appointments/service";
import { CLINIC_TIMEZONE, riyadhToUtc } from "@/lib/utils";
import type { ChatOption, ChatOptionsPayload } from "@/lib/ai/options";

export const presentOptionsSchema = z.object({
  kind: z.enum(["service", "dentist", "date", "slot", "confirm", "contact", "custom"]),
  prompt: z.string().max(400).optional(),
  serviceId: z.string().optional(),
  dentistId: z.string().optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  options: z.array(z.object({ label: z.string().min(1).max(80), value: z.string().max(200).optional() })).max(8).optional(),
  multiple: z.boolean().optional(),
});

export type PresentOptionsArgs = z.infer<typeof presentOptionsSchema>;

type Lang = "ar" | "en";

const PROMPTS: Record<string, Record<Lang, string>> = {
  service: { ar: "اختر الخدمة التي تحتاجها:", en: "Which service do you need?" },
  dentist: { ar: "هل تفضّل طبيباً معيّناً؟", en: "Do you have a preferred dentist?" },
  date: { ar: "اختر اليوم المناسب لك:", en: "Pick a day that suits you:" },
  slot: { ar: "هذه الأوقات المتاحة (بتوقيت الرياض):", en: "Here are the open times (Riyadh time):" },
  noSlots: { ar: "لا توجد مواعيد متاحة في هذا اليوم. اختر يوماً آخر:", en: "No open times on that day. Please pick another day:" },
  confirm: { ar: "هل تؤكد الحجز؟", en: "Shall I confirm this booking?" },
  contact: { ar: "أدخل اسمك ورقم جوالك لإكمال الحجز:", en: "Enter your name and mobile number to finish:" },
  custom: { ar: "اختر:", en: "Choose one:" },
};

const sar = (n: number, lang: Lang) => (lang === "ar" ? `${n} ر.س` : `${n} SAR`);

/** Next `count` days (from tomorrow) on which at least one active dentist works. */
async function workingDays(lang: Lang, dentistId?: string, count = 8): Promise<ChatOption[]> {
  const hours = await prisma.workingHours.findMany({
    where: { isWorking: true, dentist: { isActive: true, ...(dentistId ? { id: dentistId } : {}) } },
    select: { dayOfWeek: true },
  });
  const open = new Set(hours.map((h) => h.dayOfWeek));
  const out: ChatOption[] = [];
  const todayStr = formatInTimeZone(new Date(), CLINIC_TIMEZONE, "yyyy-MM-dd");
  const base = riyadhToUtc(todayStr, "12:00");
  const locale = lang === "ar" ? "ar-SA-u-ca-gregory" : "en-GB";

  for (let i = 1; i <= 30 && out.length < count; i++) {
    const d = new Date(base.getTime() + i * 86_400_000);
    const ymd = formatInTimeZone(d, CLINIC_TIMEZONE, "yyyy-MM-dd");
    const dow = Number(formatInTimeZone(d, CLINIC_TIMEZONE, "i")) % 7; // ISO 1=Mon..7=Sun → 0=Sun
    if (open.size && !open.has(dow)) continue;
    out.push({
      label: new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: CLINIC_TIMEZONE }).format(d),
      hint: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: CLINIC_TIMEZONE }).format(d),
      value: lang === "ar" ? `التاريخ: ${ymd}` : `Date: ${ymd}`,
    });
  }
  return out;
}

/**
 * Builds the options server-side from real data, so labels, IDs, prices and times are never invented by the model.
 * Returns the payload for the UI plus a short summary that goes back to the model as the tool result.
 */
export async function buildOptions(args: PresentOptionsArgs, lang: Lang): Promise<{ prompt: string; payload: ChatOptionsPayload; summary: string }> {
  const prompt = args.prompt?.trim() || PROMPTS[args.kind][lang];

  switch (args.kind) {
    case "service": {
      const services = await prisma.service.findMany({ where: { isActive: true }, orderBy: { price: "asc" } });
      return {
        prompt,
        payload: {
          kind: "service",
          options: services.map((s) => ({
            label: lang === "ar" ? s.nameAr : s.nameEn,
            hint: `${sar(Number(s.price), lang)} · ${s.duration} ${lang === "ar" ? "دقيقة" : "min"}`,
            value: `${lang === "ar" ? s.nameAr : s.nameEn} (serviceId: ${s.id})`,
          })),
        },
        summary: `Shown ${services.length} services as buttons.`,
      };
    }

    case "dentist": {
      const dentists = await prisma.dentist.findMany({ where: { isActive: true }, orderBy: { nameEn: "asc" } });
      const any: ChatOption = {
        label: lang === "ar" ? "أي طبيب متاح" : "Any available dentist",
        value: lang === "ar" ? "أي طبيب متاح (no dentist preference)" : "Any available dentist (no dentist preference)",
      };
      return {
        prompt,
        payload: {
          kind: "dentist",
          options: [
            any,
            ...dentists.map((d) => ({
              label: lang === "ar" ? d.nameAr : d.nameEn,
              hint: lang === "ar" ? d.specialtyAr : d.specialtyEn,
              value: `${lang === "ar" ? d.nameAr : d.nameEn} (dentistId: ${d.id})`,
            })),
          ],
        },
        summary: `Shown ${dentists.length} dentists plus "any".`,
      };
    }

    case "date": {
      const options = await workingDays(lang, args.dentistId);
      return { prompt, payload: { kind: "date", options }, summary: `Shown ${options.length} upcoming working days.` };
    }

    case "slot": {
      if (!args.serviceId || !args.date) {
        throw new Error("present_options kind=slot requires serviceId and date");
      }
      const slots = (await getAvailableSlots({ serviceId: args.serviceId, date: args.date, dentistId: args.dentistId })).slice(0, 12);
      if (slots.length === 0) {
        const options = await workingDays(lang, args.dentistId);
        return {
          prompt: PROMPTS.noSlots[lang],
          payload: { kind: "date", options },
          summary: `No slots on ${args.date}; shown other working days instead.`,
        };
      }
      return {
        prompt,
        payload: {
          kind: "slot",
          options: slots.map((s) => {
            const name = lang === "ar" ? s.dentistNameAr : s.dentistNameEn;
            return {
              label: s.displayTimeRiyadh,
              hint: name,
              value: `${s.displayTimeRiyadh} — ${name} (startTimeUtc: ${s.startTimeUtc}, dentistId: ${s.dentistId}, serviceId: ${args.serviceId})`,
            };
          }),
        },
        summary: `Shown ${slots.length} open slots on ${args.date}.`,
      };
    }

    case "confirm":
      return {
        prompt,
        payload: {
          kind: "confirm",
          options: [
            { label: lang === "ar" ? "نعم، أكّد الحجز" : "Yes, confirm", value: lang === "ar" ? "نعم، أؤكد" : "Yes, I confirm" },
            { label: lang === "ar" ? "لا، أريد التعديل" : "No, change something", value: lang === "ar" ? "لا، أريد تعديل التفاصيل" : "No, I want to change the details" },
          ],
        },
        summary: "Shown yes/no confirmation buttons.",
      };

    case "contact":
      return { prompt, payload: { kind: "contact", options: [] }, summary: "Shown a name + phone form." };

    case "custom":
    default: {
      const options = (args.options ?? []).map((o) => ({ label: o.label, value: o.value || o.label }));
      return { prompt, payload: { kind: "custom", options, multiple: args.multiple }, summary: `Shown ${options.length} custom options.` };
    }
  }
}
