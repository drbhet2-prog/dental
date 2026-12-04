"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Loader2, Lock } from "lucide-react";

export default function LoginPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError(lang === "ar" ? "بيانات الدخول غير صحيحة" : "Invalid email or password");
      setLoading(false);
    } else {
      router.push("/admin");
    }
  };

  return (
    <div className="mx-auto grid max-w-md px-5 pb-16 pt-32 md:pt-40">
      <div className="space-y-8 rounded-[2rem] bg-ivory p-8 ring-1 ring-ink/8 md:p-10">
        <div className="flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-full bg-accent text-ink">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="font-display text-3xl font-semibold tight">{t.nav.login}</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold">{lang === "ar" ? "البريد الإلكتروني" : "Email"}</label>
            <input id="email" type="email" required autoComplete="username" placeholder="admin@smartdental.sa" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className="field text-start" />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold">{lang === "ar" ? "كلمة المرور" : "Password"}</label>
            <input id="password" type="password" required autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="flex h-14 w-full items-center justify-center rounded-full bg-ink font-semibold text-ivory transition-transform duration-300 hover:scale-[1.01] disabled:opacity-40"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : t.nav.login}
          </button>
        </form>
      </div>
    </div>
  );
}
