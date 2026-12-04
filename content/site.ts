/**
 * Single source of truth for the marketing home page: business data + all copy in Arabic and English.
 * Components import from here and contain no business copy.
 * Services and dentists mirror prisma/seed.ts. Anything invented for the demo is marked PLACEHOLDER
 * and must be confirmed or replaced before launch.
 */
import type { Lang } from "@/lib/i18n/dictionaries";

export type Offering = { slug: string; name: string; description: string; duration: number; price: number; image: string; alt: string; color: string };
export type Person = { slug: string; name: string; role: string; bio: string; image: string; alt: string; color: string };
export type Principle = { word: string; body: string; color: string; image: string; alt: string };
export type Step = { title: string; body: string; image: string; alt: string; color: string };
export type Testimonial = { quote: string; name: string; detail: string };
export type Faq = { q: string; a: string };

const C = { ink: "#15130f", ivory: "#fbf7ef", cream: "#f2ebdf", sage: "#cfe3d2", rose: "#f4c7b3", lavender: "#d8cff2", butter: "#f6e7a1" };
export const colors = C;

export const shared = {
  phoneDisplay: "+966 11 456 7890",
  phoneE164: "+966114567890",
  email: "info@smartdental.sa", // PLACEHOLDER — confirm public inbox
  mapsQuery: "King Fahd Road, Al Olaya, Riyadh, Saudi Arabia",
  services: [
    { slug: "cleaning", duration: 30, price: 250, image: "/images/services/cleaning.jpg", color: C.sage },
    { slug: "checkup", duration: 30, price: 150, image: "/images/services/checkup.jpg", color: C.cream },
    { slug: "whitening", duration: 60, price: 900, image: "/images/services/whitening.jpg", color: C.butter },
    { slug: "filling", duration: 45, price: 350, image: "/images/services/filling.jpg", color: C.rose },
    { slug: "ortho", duration: 30, price: 200, image: "/images/services/ortho.jpg", color: C.lavender },
    { slug: "rootcanal", duration: 60, price: 1200, image: "/images/services/rootcanal.jpg", color: C.cream },
  ],
  people: [
    { slug: "khalid", image: "/images/people/khalid.jpg", color: C.sage },
    { slug: "noura", image: "/images/people/noura.jpg", color: C.lavender },
    { slug: "omar", image: "/images/people/omar.jpg", color: C.butter },
  ],
};

const ar = {
  name: "عيادة الأسنان الذكية",
  short: "ابتسم",
  currency: "ر.س",
  minutes: "دقيقة",
  nav: [
    { id: "services", label: "الخدمات" },
    { id: "team", label: "الأطباء" },
    { id: "visit", label: "زيارتك" },
    { id: "faq", label: "أسئلة" },
  ],
  hero: {
    kicker: "طب أسنان معاصر — الرياض",
    lines: ["ابتسامة", "تليق", "بك."],
    highlight: "ابتسامة",
    body: "عيادة أسنان هادئة في قلب العليا. احجز خلال دقيقة عبر الموقع، أو تحدّث مع موظف الاستقبال الذكي بالعربية أو الإنجليزية في أي وقت.",
    primary: "احجز موعدك",
    secondary: "اسأل المساعد الذكي",
    imageAlt: "صورة توضيحية: امرأة تبتسم بثقة على خلفية رملية (صورة مؤقتة)",
    scroll: "مرّر",
  },
  marquee: ["تنظيف", "تبييض", "تقويم شفاف", "حشوات تجميلية", "علاج الجذور", "فحص شامل"],
  manifesto: {
    label: "عنّا",
    text: "نؤمن أن زيارة طبيب الأسنان يمكن أن تكون هادئة وواضحة وحتى ممتعة. لا مفاجآت في السعر، لا انتظار طويل، ومواعيد تُحجز في ثوانٍ.",
    stats: [
      { value: 6, label: "علاجات بأسعار واضحة" },
      { value: 3, label: "أطباء أخصائيون" },
      { value: 24, suffix: "/7", label: "حجز عبر المساعد الذكي" },
    ],
  },
  services: {
    label: "الخدمات",
    title: "كل ما تحتاجه ابتسامتك.",
    book: "احجز هذه الخدمة",
    items: [
      { name: "تنظيف وتلميع", description: "تنظيف شامل للأسنان وإزالة الجير وتلميع بالموجات فوق الصوتية.", alt: "فرشاة أسنان من الخيزران على ورق أخضر" },
      { name: "فحص شامل", description: "فحص كامل للفم والأسنان مع أشعة رقمية وخطة علاج مخصصة.", alt: "كرة زجاجية ومرآة صغيرة على ورق كريمي" },
      { name: "تبييض بالليزر", description: "تبييض الأسنان بالليزر في العيادة لنتائج فورية وآمنة.", alt: "لآلئ بيضاء على ورق أصفر" },
      { name: "حشوة تجميلية", description: "حشوة تجميلية بلون السن لعلاج التسوس.", alt: "حصاة خزفية بيضاء على ورق وردي" },
      { name: "استشارة تقويم", description: "فحص ثلاثي الأبعاد واستشارة لتقويم الأسنان المعدني أو الشفاف.", alt: "قالب تقويم شفاف على ورق بنفسجي" },
      { name: "علاج الجذور", description: "علاج عصب وجذور الأسنان بأحدث التقنيات بدون ألم.", alt: "مجسم خزفي أبيض بجذور طويلة" },
    ],
  },
  transformation: {
    left: "تغيير صغير،",
    right: "فرق كبير.",
    title: "شاهد الفرق بنفسك.",
    body: "اسحب المؤشر للمقارنة. تبييض الأسنان بالليزر يستغرق جلسة واحدة مدتها ساعة تقريباً.",
    before: "قبل",
    after: "بعد",
    compare: "قارن قبل وبعد",
    disclaimer: "صور توضيحية مؤقتة — النتائج تختلف من شخص لآخر.",
    alt: { before: "ابتسامة قبل التبييض (صورة توضيحية)", after: "ابتسامة بعد التبييض (صورة توضيحية)" },
  },
  principles: {
    label: "ما نؤمن به",
    items: [
      { word: "راحة", body: "غرف هادئة، إضاءة دافئة، ووقت كافٍ لكل مريض. لا استعجال.", alt: "غرفة علاج دافئة بكرسي كريمي" },
      { word: "وضوح", body: "السعر والمدة معروضان قبل الحجز. تعرف ما ستدفعه قبل أن تصل.", alt: "كرة زجاجية شفافة" },
      { word: "دقة", body: "أشعة رقمية وفحص ثلاثي الأبعاد لخطة علاج مبنية على بيانات.", alt: "قالب تقويم شفاف" },
      { word: "عناية", body: "متابعة بعد الزيارة وتذكير بمواعيدك القادمة.", alt: "امرأة تمشي في ضوء الغروب" },
    ],
  },
  ai: {
    label: "موظف الاستقبال الذكي",
    title: ["احجز بمجرد", "أن تسأل."],
    body: "مساعدنا الذكي يتحدث العربية والإنجليزية، يعرف المواعيد المتاحة لحظياً، ويستطيع حجز موعدك أو تعديله أو إلغاءه — حتى في الثالثة فجراً.",
    cta: "ابدأ المحادثة",
    bubbles: ["أبي موعد تنظيف الخميس", "متاح ١٠:٣٠ صباحاً مع د. خالد", "تم الحجز ✓ رقمك SDC-482910", "أي الأطباء متخصص بالتقويم؟"],
  },
  people: {
    label: "الأطباء",
    title: "أشخاص يحبون عملهم.",
    items: [
      { name: "د. خالد الحربي", role: "طب الأسنان التجميلي والترميمي", bio: "خبرة تتجاوز 12 عاماً في تصميم الابتسامة والعدسات التجميلية والعلاج الترميمي.", alt: "صورة مؤقتة للدكتور خالد الحربي" },
      { name: "د. نورة آل سعود", role: "تقويم الأسنان والتقويم الشفاف", bio: "أخصائية تقويم الأسنان والتقويم الشفاف (إنفزلاين) للكبار واليافعين.", alt: "صورة مؤقتة للدكتورة نورة آل سعود" },
      { name: "د. عمر الزهراني", role: "علاج الجذور وجراحة الفم", bio: "خبير في علاج الجذور بدون ألم وزراعة الأسنان.", alt: "صورة مؤقتة للدكتور عمر الزهراني" },
    ],
  },
  process: {
    label: "زيارتك",
    title: "أربع خطوات، بلا تعقيد.",
    steps: [
      { title: "احجز", body: "اختر الخدمة والطبيب والوقت عبر الموقع، أو اطلب من المساعد الذكي.", alt: "يد تحمل هاتفاً بجانب فنجان قهوة" },
      { title: "احضر", body: "استقبال هادئ بلا أوراق. رقم حجزك يكفي.", alt: "مكتب استقبال من الحجر" },
      { title: "تعالج", body: "غرف علاج مصممة للراحة، وطبيب يشرح كل خطوة.", alt: "غرفة علاج بكرسي كريمي" },
      { title: "ابتسم", body: "تابع مواعيدك القادمة من صفحة مواعيدي في أي وقت.", alt: "امرأة تمشي مبتسمة في ضوء الغروب" },
    ],
  },
  reviews: {
    label: "آراء المرضى",
    // PLACEHOLDER — demo quotes. Replace with real, permissioned patient reviews before launch.
    items: [
      { quote: "حجزت عبر المساعد الذكي الساعة الحادية عشرة ليلاً، ووصلت في اليوم التالي بدون أي انتظار.", name: "ريم", detail: "تنظيف — مثال توضيحي" },
      { quote: "أول مرة أعرف السعر قبل أن أجلس على الكرسي. شعور مريح جداً.", name: "فهد", detail: "فحص شامل — مثال توضيحي" },
      { quote: "الدكتورة شرحت لي خطة التقويم بالتفصيل على الشاشة. وضوح تام.", name: "لمى", detail: "استشارة تقويم — مثال توضيحي" },
    ],
    prev: "الرأي السابق",
    next: "الرأي التالي",
  },
  faq: {
    label: "أسئلة",
    title: "أسئلة متكررة.",
    items: [
      { q: "كيف أحجز موعداً؟", a: "من صفحة الحجز اختر الخدمة والطبيب والتاريخ والوقت المتاح، أو تحدث مع المساعد الذكي في أسفل الصفحة وسيحجز لك مباشرة." },
      { q: "هل يمكنني تعديل موعدي أو إلغاؤه؟", a: "نعم. أخبر المساعد الذكي برقم حجزك ورقم جوالك وسيعدّل الموعد أو يلغيه." },
      { q: "كيف أجد تفاصيل موعدي؟", a: "من صفحة «مواعيدي» أدخل رقم المرجع (مثل SDC-100001) ورقم جوالك." },
      { q: "ما هي أوقات العمل؟", a: "من الأحد إلى الخميس، من التاسعة صباحاً حتى الخامسة مساءً بتوقيت الرياض." },
      { q: "بأي لغة يمكنني التواصل؟", a: "العربية أو الإنجليزية — الموقع والمساعد الذكي يدعمان اللغتين." },
    ],
  },
  cta: {
    title: ["جاهز", "لابتسامة جديدة؟"],
    primary: "احجز موعدك الآن",
    or: "أو اتصل",
  },
  location: {
    label: "الموقع",
    lines: ["طريق الملك فهد،", "العليا، الرياض"],
    hoursTitle: "أوقات العمل",
    hours: [
      { day: "الأحد – الخميس", time: "9:00 ص – 5:00 م" },
      { day: "الجمعة – السبت", time: "مغلق" },
    ],
    directions: "الاتجاهات",
    mapLabel: "خريطة توضيحية لموقع العيادة في العليا",
  },
  footer: {
    signoff: ["ابتسم", "دائماً."],
    links: "روابط",
    contact: "تواصل",
    rights: "جميع الحقوق محفوظة.",
    staff: "دخول الموظفين",
  },
  menu: { open: "فتح القائمة", close: "إغلاق القائمة" },
  skip: "تخطَّ إلى المحتوى",
};

type Copy = typeof ar;

const en: Copy = {
  name: "Smart Dental Clinic",
  short: "SMILE",
  currency: "SAR",
  minutes: "min",
  nav: [
    { id: "services", label: "Services" },
    { id: "team", label: "Dentists" },
    { id: "visit", label: "Your visit" },
    { id: "faq", label: "FAQ" },
  ],
  hero: {
    kicker: "Contemporary dentistry — Riyadh",
    lines: ["A smile", "worth", "seeing."],
    highlight: "smile",
    body: "A calm dental studio in the heart of Al Olaya. Book online in a minute, or chat with our AI receptionist in Arabic or English, any time.",
    primary: "Book a visit",
    secondary: "Ask the AI receptionist",
    imageAlt: "Placeholder photo: a woman smiling confidently against a sand backdrop",
    scroll: "Scroll",
  },
  marquee: ["CLEANING", "WHITENING", "CLEAR ALIGNERS", "FILLINGS", "ROOT CANAL", "CHECKUPS"],
  manifesto: {
    label: "About",
    text: "We believe a dental visit can be calm, clear and even a little enjoyable. No surprise prices, no long waits, and appointments booked in seconds.",
    stats: [
      { value: 6, label: "Treatments, priced upfront" },
      { value: 3, label: "Specialist dentists" },
      { value: 24, suffix: "/7", label: "Booking via AI receptionist" },
    ],
  },
  services: {
    label: "Services",
    title: "Everything your smile needs.",
    book: "Book this service",
    items: [
      { name: "Cleaning & Polish", description: "Comprehensive scaling, plaque removal, and ultrasonic polishing.", alt: "Bamboo toothbrush on sage paper" },
      { name: "Full Checkup", description: "Full oral examination, digital X-rays, and a personalised treatment plan.", alt: "Glass sphere and small mirror on cream paper" },
      { name: "Laser Whitening", description: "In-office laser whitening for immediate, safe results.", alt: "White pearls on butter-yellow paper" },
      { name: "Composite Filling", description: "Tooth-coloured composite restoration for cavities.", alt: "Porcelain pebble on desert-rose paper" },
      { name: "Ortho Consultation", description: "3D scan and consultation for braces or clear aligners.", alt: "Clear aligner standing on lavender paper" },
      { name: "Root Canal", description: "Painless endodontic therapy using rotary instruments.", alt: "White ceramic sculpture with long roots" },
    ],
  },
  transformation: {
    left: "A little change,",
    right: "a big difference.",
    title: "See the difference.",
    body: "Drag to compare. Laser whitening takes a single session of about an hour.",
    before: "Before",
    after: "After",
    compare: "Compare before and after",
    disclaimer: "Placeholder illustrative images — results vary from person to person.",
    alt: { before: "Smile before whitening (illustrative)", after: "Smile after whitening (illustrative)" },
  },
  principles: {
    label: "What we believe",
    items: [
      { word: "COMFORT", body: "Quiet rooms, warm light, and enough time for every patient. No rushing.", alt: "Warm treatment room with a cream chair" },
      { word: "CLARITY", body: "Price and duration shown before you book. You know the cost before you arrive.", alt: "Clear glass sphere" },
      { word: "PRECISION", body: "Digital X-rays and 3D scans for treatment plans built on data.", alt: "Clear aligner tray" },
      { word: "CARE", body: "Follow-up after your visit and reminders for what comes next.", alt: "Woman walking in golden-hour light" },
    ],
  },
  ai: {
    label: "AI receptionist",
    title: ["Book just by", "asking."],
    body: "Our AI receptionist speaks Arabic and English, sees live availability, and can book, reschedule or cancel your visit — even at 3 a.m.",
    cta: "Start a chat",
    bubbles: ["Cleaning on Thursday?", "10:30 AM with Dr. Khalid is free", "Booked ✓ Ref SDC-482910", "Who does orthodontics?"],
  },
  people: {
    label: "Dentists",
    title: "People who love what they do.",
    items: [
      { name: "Dr. Khalid Al-Harbi", role: "Cosmetic & Restorative Dentistry", bio: "Over 12 years of experience in smile design, veneers, and restorative care.", alt: "Placeholder portrait of Dr. Khalid Al-Harbi" },
      { name: "Dr. Noura Al-Saud", role: "Orthodontics & Clear Aligners", bio: "Specialist in Invisalign and modern orthodontic treatments for adults and teens.", alt: "Placeholder portrait of Dr. Noura Al-Saud" },
      { name: "Dr. Omar Al-Zahrani", role: "Endodontics & Oral Surgery", bio: "Expert in painless root canal therapy and dental implants.", alt: "Placeholder portrait of Dr. Omar Al-Zahrani" },
    ],
  },
  process: {
    label: "Your visit",
    title: "Four steps, no fuss.",
    steps: [
      { title: "Book", body: "Pick a service, dentist and time online — or just ask the AI receptionist.", alt: "Hand holding a phone beside a cup of coffee" },
      { title: "Arrive", body: "A calm, paperless welcome. Your booking reference is all you need.", alt: "Stone reception desk" },
      { title: "Treat", body: "Rooms designed for comfort, and a dentist who explains every step.", alt: "Treatment room with a cream chair" },
      { title: "Smile", body: "Track upcoming visits from My Appointments, any time.", alt: "Woman walking and smiling at golden hour" },
    ],
  },
  reviews: {
    label: "Patients say",
    // PLACEHOLDER — demo quotes. Replace with real, permissioned patient reviews before launch.
    items: [
      { quote: "I booked through the AI receptionist at 11 p.m. and walked in the next day with zero waiting.", name: "Reem", detail: "Cleaning — demo example" },
      { quote: "First time I knew the price before I sat in the chair. That alone was a relief.", name: "Fahad", detail: "Checkup — demo example" },
      { quote: "The doctor walked me through my aligner plan on screen. Total clarity.", name: "Lama", detail: "Ortho consultation — demo example" },
    ],
    prev: "Previous review",
    next: "Next review",
  },
  faq: {
    label: "FAQ",
    title: "Good questions.",
    items: [
      { q: "How do I book?", a: "On the booking page pick a service, dentist, date and an open time — or chat with the AI receptionist at the bottom of the page and it will book for you." },
      { q: "Can I reschedule or cancel?", a: "Yes. Give the AI receptionist your booking reference and phone number and it will move or cancel the visit." },
      { q: "Where do I find my appointment?", a: "On My Appointments, enter your booking reference (e.g. SDC-100001) and phone number." },
      { q: "What are your hours?", a: "Sunday to Thursday, 9:00 AM to 5:00 PM, Riyadh time." },
      { q: "Which languages do you speak?", a: "Arabic and English — the website and the AI receptionist support both." },
    ],
  },
  cta: {
    title: ["Ready for", "a new smile?"],
    primary: "Book your visit",
    or: "or call",
  },
  location: {
    label: "Location",
    lines: ["King Fahd Road,", "Al Olaya, Riyadh"],
    hoursTitle: "Hours",
    hours: [
      { day: "Sunday – Thursday", time: "9:00 AM – 5:00 PM" },
      { day: "Friday – Saturday", time: "Closed" },
    ],
    directions: "Get directions",
    mapLabel: "Illustrative map of the clinic location in Al Olaya",
  },
  footer: {
    signoff: ["KEEP", "SMILING."],
    links: "Links",
    contact: "Contact",
    rights: "All rights reserved.",
    staff: "Staff login",
  },
  menu: { open: "Open menu", close: "Close menu" },
  skip: "Skip to content",
};

export const copy: Record<Lang, Copy> = { ar, en };

export const offerings = (lang: Lang): Offering[] =>
  shared.services.map((s, i) => ({ ...s, ...copy[lang].services.items[i] }));

export const people = (lang: Lang): Person[] => shared.people.map((p, i) => ({ ...p, ...copy[lang].people.items[i] }));

const principleMeta = [
  { color: C.rose, image: "/images/process/treat.jpg" },
  { color: C.sage, image: "/images/services/checkup.jpg" },
  { color: C.lavender, image: "/images/services/ortho.jpg" },
  { color: C.butter, image: "/images/process/after.jpg" },
];
export const principles = (lang: Lang): Principle[] => copy[lang].principles.items.map((p, i) => ({ ...p, ...principleMeta[i] }));

const stepMeta = [
  { image: "/images/process/book.jpg", color: C.sage },
  { image: "/images/process/arrive.jpg", color: C.rose },
  { image: "/images/process/treat.jpg", color: C.lavender },
  { image: "/images/process/after.jpg", color: C.butter },
];
export const steps = (lang: Lang): Step[] => copy[lang].process.steps.map((s, i) => ({ ...s, ...stepMeta[i] }));

export const mapsUrl = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shared.mapsQuery)}`;

/** Opens the floating AI receptionist from anywhere on the page. */
export const openAiChat = () => window.dispatchEvent(new CustomEvent("open-ai-chat"));
