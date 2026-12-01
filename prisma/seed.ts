import { PrismaClient, UserRole, AppointmentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Smart Dental Clinic database...");

  // 1. Clinic Settings
  await prisma.clinicSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      clinicNameEn: "Smart Dental Clinic",
      clinicNameAr: "عيادة الأسنان الذكية",
      phone: "+966 11 456 7890",
      email: "care@smartdental.sa",
      addressEn: "King Fahd Road, Al Olaya, Riyadh, Saudi Arabia",
      addressAr: "طريق الملك فهد، العليا، الرياض، المملكة العربية السعودية",
      timezone: "Asia/Riyadh",
      slotDurationMinutes: 30,
      minAdvanceBookingHrs: 1,
      maxAdvanceBookingDays: 60,
      cancellationPolicyHrs: 12,
      workingDays: [0, 1, 2, 3, 4], // Sunday to Thursday
      defaultOpenTime: "09:00",
      defaultCloseTime: "21:00",
    },
  });

  // 2. Staff Users
  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const receptionistPassword = await bcrypt.hash("Reception@123", 12);
  const dentistPassword = await bcrypt.hash("Dentist@123", 12);

  await prisma.user.upsert({
    where: { email: "admin@smartdental.sa" },
    update: {},
    create: {
      email: "admin@smartdental.sa",
      name: "Dr. Abdullah Al-Mansour",
      passwordHash: adminPassword,
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "reception@smartdental.sa" },
    update: {},
    create: {
      email: "reception@smartdental.sa",
      name: "Sara Al-Qahtani",
      passwordHash: receptionistPassword,
      role: UserRole.RECEPTIONIST,
      isActive: true,
    },
  });

  const dentistUser1 = await prisma.user.upsert({
    where: { email: "dr.khalid@smartdental.sa" },
    update: {},
    create: {
      email: "dr.khalid@smartdental.sa",
      name: "Dr. Khalid Al-Harbi",
      passwordHash: dentistPassword,
      role: UserRole.DENTIST,
      isActive: true,
    },
  });

  // 3. Dentists
  const dentistsData = [
    {
      id: "dentist-khalid",
      userId: dentistUser1.id,
      nameEn: "Dr. Khalid Al-Harbi",
      nameAr: "د. خالد الحربي",
      specialtyEn: "Cosmetic & Restorative Dentistry",
      specialtyAr: "طب الأسنان التجميلي والترميمي",
      bioEn: "Over 12 years of experience in smile design, veneers, and restorative care.",
      bioAr: "خبرة تتجاوز 12 عاماً في تصميم الابتسامة والعدسات التجميلية والعلاج الترميمي.",
      phoneNumber: "+966501112233",
      email: "dr.khalid@smartdental.sa",
      appointmentDuration: 30,
    },
    {
      id: "dentist-noura",
      userId: null,
      nameEn: "Dr. Noura Al-Saud",
      nameAr: "د. نورة آل سعود",
      specialtyEn: "Orthodontics & Clear Aligners",
      specialtyAr: "تقويم الأسنان والتقويم الشفاف",
      bioEn: "Specialist in Invisalign and modern orthodontic treatments for adults and teens.",
      bioAr: "أخصائية تقويم الأسنان والتقويم الشفاف (إنفزلاين) للكبار واليافعين.",
      phoneNumber: "+966502223344",
      email: "dr.noura@smartdental.sa",
      appointmentDuration: 30,
    },
    {
      id: "dentist-omar",
      userId: null,
      nameEn: "Dr. Omar Al-Zahrani",
      nameAr: "د. عمر الزهراني",
      specialtyEn: "Endodontics & Oral Surgery",
      specialtyAr: "علاج الجذور وجراحة الفم",
      bioEn: "Expert in painless root canal therapy and dental implants.",
      bioAr: "خبير في علاج الجذور بدون ألم وزراعة الأسنان.",
      phoneNumber: "+966503334455",
      email: "dr.omar@smartdental.sa",
      appointmentDuration: 45,
    },
  ];

  for (const d of dentistsData) {
    const dentist = await prisma.dentist.upsert({
      where: { id: d.id },
      update: {},
      create: d,
    });

    // Working hours Sun (0) - Thu (4), 09:00 - 17:00
    for (let day = 0; day <= 4; day++) {
      await prisma.workingHours.upsert({
        where: {
          dentistId_dayOfWeek: {
            dentistId: dentist.id,
            dayOfWeek: day,
          },
        },
        update: {},
        create: {
          dentistId: dentist.id,
          dayOfWeek: day,
          startTime: "09:00",
          endTime: "17:00",
          isWorking: true,
        },
      });
    }
  }

  // 4. Services
  const servicesData = [
    {
      id: "svc-cleaning",
      nameEn: "Teeth Cleaning & Polishing",
      nameAr: "تنظيف وتلميع الأسنان",
      descriptionEn: "Comprehensive scaling, plaque removal, and ultrasonic polishing.",
      descriptionAr: "تنظيف شامل للأسنان وإزالة الجير وتلميع بالموجات فوق الصوتية.",
      duration: 30,
      price: 250.0,
    },
    {
      id: "svc-checkup",
      nameEn: "Comprehensive Dental Checkup",
      nameAr: "فحص شامل للأسنان",
      descriptionEn: "Full oral examination, digital X-rays, and personalized treatment plan.",
      descriptionAr: "فحص كامل للفم والأسنان مع أشعة رقمية وخطة علاج مخصصة.",
      duration: 30,
      price: 150.0,
    },
    {
      id: "svc-whitening",
      nameEn: "Laser Teeth Whitening",
      nameAr: "تبييض الأسنان بالليزر",
      descriptionEn: "In-office Philips Zoom laser whitening for up to 6 shades brighter.",
      descriptionAr: "تبييض الأسنان بالليزر في العيادة لنتائج فورية وآمنة.",
      duration: 60,
      price: 900.0,
    },
    {
      id: "svc-filling",
      nameEn: "Composite Dental Filling",
      nameAr: "حشوة تجميلية للأسنان",
      descriptionEn: "Tooth-colored composite restoration for cavities.",
      descriptionAr: "حشوة تجميلية بلون السن لعلاج التسوس.",
      duration: 45,
      price: 350.0,
    },
    {
      id: "svc-ortho",
      nameEn: "Orthodontic Consultation",
      nameAr: "استشارة تقويم الأسنان",
      descriptionEn: "3D scan and consultation for braces or clear aligners.",
      descriptionAr: "فحص ثلاثي الأبعاد واستشارة لتقويم الأسنان المعدني أو الشفاف.",
      duration: 30,
      price: 200.0,
    },
    {
      id: "svc-root-canal",
      nameEn: "Root Canal Treatment",
      nameAr: "علاج جذور وعصب الأسنان",
      descriptionEn: "Painless endodontic therapy using rotary instruments.",
      descriptionAr: "علاج عصب وجذور الأسنان بأحدث التقنيات بدون ألم.",
      duration: 60,
      price: 1200.0,
    },
  ];

  for (const s of servicesData) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: {},
      create: s,
    });
  }

  // 5. Sample Patients
  const patient1 = await prisma.patient.upsert({
    where: { phoneNumber: "+966551234567" },
    update: {},
    create: {
      fullName: "Mohammed Al-Otaibi",
      phoneNumber: "+966551234567",
      email: "mohammed@example.com",
      preferredLang: "ar",
      gender: "MALE",
    },
  });

  const patient2 = await prisma.patient.upsert({
    where: { phoneNumber: "+966559876543" },
    update: {},
    create: {
      fullName: "Reem Al-Dosari",
      phoneNumber: "+966559876543",
      email: "reem@example.com",
      preferredLang: "ar",
      gender: "FEMALE",
    },
  });

  // 6. Sample Appointments (next week)
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(7, 0, 0, 0); // 10:00 AM Asia/Riyadh

  const tomorrowEnd = new Date(tomorrow.getTime() + 30 * 60000);

  await prisma.appointment.upsert({
    where: { bookingRef: "SDC-100001" },
    update: {},
    create: {
      bookingRef: "SDC-100001",
      patientId: patient1.id,
      dentistId: "dentist-khalid",
      serviceId: "svc-cleaning",
      startTime: tomorrow,
      endTime: tomorrowEnd,
      status: AppointmentStatus.CONFIRMED,
      bookedVia: "WEB",
    },
  });

  const dayAfter = new Date(tomorrow);
  dayAfter.setUTCDate(dayAfter.getUTCDate() + 1);
  dayAfter.setUTCHours(9, 0, 0, 0); // 12:00 PM Asia/Riyadh

  await prisma.appointment.upsert({
    where: { bookingRef: "SDC-100002" },
    update: {},
    create: {
      bookingRef: "SDC-100002",
      patientId: patient2.id,
      dentistId: "dentist-noura",
      serviceId: "svc-ortho",
      startTime: dayAfter,
      endTime: new Date(dayAfter.getTime() + 30 * 60000),
      status: AppointmentStatus.CONFIRMED,
      bookedVia: "AI",
    },
  });

  console.log("Database seeded successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
