import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { FloatingAiChat } from "@/components/ai-chat/FloatingAiChat";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Smart Dental Clinic | عيادة الأسنان الذكية",
  description:
    "Production-ready Dental Clinic Management & AI Appointment Booking System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        <LanguageProvider>
          <Navbar />
          <main>{children}</main>
          <FloatingAiChat />
        </LanguageProvider>
      </body>
    </html>
  );
}
