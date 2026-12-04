import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Readex_Pro } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { AppChrome } from "@/components/AppChrome";

const display = Readex_Pro({
  subsets: ["arabic", "latin"],
  variable: "--font-display-src",
  display: "swap",
});

const body = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body-src",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Smart Dental Clinic | عيادة الأسنان الذكية",
  description:
    "عيادة أسنان معاصرة في العليا، الرياض. احجز موعدك عبر الإنترنت أو مع موظف الاستقبال الذكي. Contemporary dental clinic in Al Olaya, Riyadh — book online or with our AI receptionist.",
  openGraph: {
    title: "Smart Dental Clinic | عيادة الأسنان الذكية",
    description: "Contemporary dentistry in Al Olaya, Riyadh. Book online in a minute.",
    images: [{ url: "/images/og.jpg", width: 1200, height: 675, alt: "Smart Dental Clinic" }],
    locale: "ar_SA",
    alternateLocale: "en_US",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2ebdf",
  colorScheme: "light",
};

// Skip the intro overlay before first paint on repeat visits / reduced motion (no flash)
const introGate = `try{if(sessionStorage.getItem("intro-seen")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  name: "Smart Dental Clinic",
  alternateName: "عيادة الأسنان الذكية",
  telephone: "+966114567890",
  address: {
    "@type": "PostalAddress",
    streetAddress: "King Fahd Road, Al Olaya",
    addressLocality: "Riyadh",
    addressCountry: "SA",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "09:00",
      closes: "17:00",
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-screen antialiased">
        <LanguageProvider>
          <AppChrome>{children}</AppChrome>
        </LanguageProvider>
      </body>
    </html>
  );
}
