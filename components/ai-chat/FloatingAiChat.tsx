"use client";

import React, { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import dynamic from "next/dynamic";
import { X, Send, Loader2, AudioLines } from "lucide-react";
import { Smile } from "@/components/brand/Smile";
import { ChatOptions } from "@/components/ai-chat/ChatOptions";
import type { ChatOptionsPayload } from "@/lib/ai/options";
import type { VoiceLine } from "@/components/ai-chat/VoiceCall";

// LiveKit (~200 KB) is only downloaded when a patient starts a voice call
const VoiceCall = dynamic(() => import("@/components/ai-chat/VoiceCall").then((m) => m.VoiceCall), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center bg-cream">
      <Loader2 className="size-6 animate-spin text-ink/50" />
    </div>
  ),
});

interface Message {
  role: "user" | "assistant";
  /** Sent to the assistant (for picks this includes machine IDs) */
  content: string;
  /** Shown in the bubble when it differs from `content` (e.g. a picked option's label) */
  display?: string;
  /** Tappable choices attached to an assistant message */
  options?: ChatOptionsPayload | null;
}

export function FloatingAiChat() {
  const { lang, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voice, setVoice] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // The welcome line is derived (not stored) so it follows the current language
  const view: Message[] = messages.length ? messages : [{ role: "assistant", content: t.ai.welcome }];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isOpen]);

  // Any "Ask the AI receptionist" button on the page dispatches this event
  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener("open-ai-chat", open);
    return () => window.removeEventListener("open-ai-chat", open);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !voice && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, voice]);

  // The spoken transcript is kept in the text chat, so the patient can scroll back or keep typing
  const endVoice = (lines: VoiceLine[]) => {
    setVoice(false);
    if (lines.length) setMessages((prev) => [...(prev.length ? prev : view), ...lines.map((l) => ({ role: l.role, content: l.text }))]);
  };

  const sendMessage = async (text: string, display?: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: Message[] = [...view, { role: "user", content: trimmed, display }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          lang,
          messages: nextMessages.slice(-15).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (data.sessionId) setSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            (typeof data.error === "string" ? data.error : "") ||
            (lang === "ar" ? "عذراً، حدث خطأ. حاول مرة أخرى." : "Sorry, something went wrong."),
          options: data.options ?? null,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: lang === "ar" ? "تعذر الاتصال بالخادم." : "Failed to connect to server.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 end-4 z-50 md:bottom-6 md:end-6">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex h-14 items-center gap-2.5 rounded-full bg-ink ps-2 pe-2 text-sm font-semibold text-ivory shadow-[0_20px_40px_-12px_rgba(21,19,15,0.5)] transition-transform duration-300 hover:scale-[1.04] active:scale-[0.97] sm:pe-5"
          aria-label={t.ai.title}
        >
          <span className="grid size-10 place-items-center rounded-full bg-accent text-ink transition-transform duration-500 group-hover:rotate-[-12deg]">
            <Smile className="w-6" strokeWidth={12} />
          </span>
          <span className="hidden sm:inline">{t.ai.title}</span>
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label={t.ai.title}
          className="flex h-[min(560px,calc(100dvh-6rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[1.75rem] bg-ivory text-ink shadow-[0_40px_80px_-20px_rgba(21,19,15,0.45)] ring-1 ring-ink/10 sm:w-[400px]"
        >
          <div className="flex items-center justify-between bg-ink px-4 py-3.5 text-ivory">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-accent text-ink">
                <Smile className="w-6" strokeWidth={12} />
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold">{t.ai.title}</h3>
                <p className="text-xs text-ivory/60">{t.ai.subtitle}</p>
              </div>
            </div>
            <button
              onClick={() => {
                setVoice(false);
                setIsOpen(false);
              }}
              className="grid size-9 place-items-center rounded-full transition-colors hover:bg-ivory/15"
              aria-label={lang === "ar" ? "إغلاق المحادثة" : "Close chat"}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {voice ? (
            <VoiceCall lang={lang} onEnd={endVoice} />
          ) : (
          <>
          <div data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-cream p-4" aria-live="polite">
            {view.map((m, idx) => {
              // Only the newest assistant message keeps live choices; older ones are already answered
              const live = m.role === "assistant" && m.options && idx === view.length - 1 && !loading;
              return (
                <div key={idx} className="space-y-2">
                  <div className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] whitespace-pre-wrap rounded-[1.25rem] px-4 py-2.5 text-sm leading-relaxed ${
                        m.role === "user" ? "rounded-be-md bg-ink text-ivory" : "rounded-bs-md bg-ivory text-ink ring-1 ring-ink/10"
                      }`}
                    >
                      {m.display ?? m.content}
                    </div>
                  </div>
                  {live && m.options && <ChatOptions payload={m.options} lang={lang} onPick={(display, value) => sendMessage(value, display)} />}
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-[1.25rem] bg-ivory px-4 py-2.5 text-xs text-ink/60 ring-1 ring-ink/10">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{lang === "ar" ? "جاري الكتابة..." : "Thinking..."}</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {view.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 border-t border-ink/10 bg-ivory px-3 py-2.5">
              {t.ai.quickReplies.map((qr, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(qr)}
                  className="rounded-full bg-c4 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-accent"
                >
                  {qr}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-ink/10 bg-ivory p-3"
          >
            <button
              type="button"
              onClick={() => setVoice(true)}
              disabled={loading}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-ink transition-transform hover:scale-105 active:scale-95 disabled:opacity-40"
              aria-label={lang === "ar" ? "تحدّث مع المساعد صوتياً" : "Talk to the assistant by voice"}
              title={lang === "ar" ? "مكالمة صوتية" : "Voice call"}
            >
              <AudioLines className="h-5 w-5" />
            </button>
            <label htmlFor="ai-input" className="sr-only">{t.ai.placeholder}</label>
            <input
              id="ai-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.ai.placeholder}
              className="field !rounded-full !py-2.5"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-ivory transition-colors hover:bg-ink/85 disabled:opacity-40"
              aria-label={lang === "ar" ? "إرسال" : "Send"}
            >
              <Send className="h-4 w-4 rtl:-scale-x-100" />
            </button>
          </form>
          </>
          )}
        </div>
      )}
    </div>
  );
}
