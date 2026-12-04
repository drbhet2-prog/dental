// Client-only: loaded with next/dynamic from FloatingAiChat (ssr: false).
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BarVisualizer,
  LiveKitRoom,
  RoomAudioRenderer,
  useLocalParticipant,
  useTranscriptions,
  useVoiceAssistant,
} from "@livekit/components-react";
import { Loader2, Mic, MicOff, PhoneOff } from "lucide-react";

type Lang = "ar" | "en";
export interface VoiceLine {
  role: "user" | "assistant";
  text: string;
}

const L = {
  ar: {
    connecting: "جارٍ الاتصال بالمساعد…",
    initializing: "المساعد ينضم إلى المكالمة…",
    listening: "أستمع إليك",
    thinking: "لحظة من فضلك…",
    speaking: "المساعد يتحدث",
    idle: "تحدّث متى شئت",
    failed: "تعذّر بدء المكالمة الصوتية.",
    mic: "اسمح باستخدام الميكروفون من إعدادات المتصفح ثم حاول مجدداً.",
    retry: "حاول مجدداً",
    mute: "كتم الميكروفون",
    unmute: "تشغيل الميكروفون",
    end: "إنهاء المكالمة",
    hint: "تحدّث بالعربية أو الإنجليزية. يمكنك حجز موعد أو إلغاؤه صوتياً.",
  },
  en: {
    connecting: "Connecting to the assistant…",
    initializing: "The assistant is joining…",
    listening: "Listening",
    thinking: "One moment…",
    speaking: "Assistant is speaking",
    idle: "Speak whenever you're ready",
    failed: "Couldn't start the voice call.",
    mic: "Allow microphone access in your browser settings, then try again.",
    retry: "Try again",
    mute: "Mute microphone",
    unmute: "Unmute microphone",
    end: "End call",
    hint: "Speak in Arabic or English. You can book or cancel an appointment by voice.",
  },
} as const;

/**
 * One voice call with the AI receptionist. Mounted only while the call is active,
 * so livekit-client and the microphone are never touched until the patient asks.
 */
export function VoiceCall({ lang, onEnd }: { lang: Lang; onEnd: (lines: VoiceLine[]) => void }) {
  const t = L[lang];
  const [conn, setConn] = useState<{ serverUrl: string; token: string } | null>(null);
  const [error, setErrorState] = useState<string | null>(null);
  const errorRef = useRef<string | null>(null);
  // Keep the first, most specific reason (e.g. "allow the microphone") instead of the teardown that follows it
  const setError = useCallback((msg: string | null) => {
    if (msg && errorRef.current) return;
    errorRef.current = msg;
    setErrorState(msg);
  }, []);
  const [attempt, setAttempt] = useState(0);
  // Refs, not state: the transcript is only read once, when the call ends, and ending must run once
  const linesRef = useRef<VoiceLine[]>([]);
  const endedRef = useRef(false);
  const finish = useCallback(() => {
    if (endedRef.current) return;
    endedRef.current = true;
    onEnd(linesRef.current);
  }, [onEnd]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/livekit/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(typeof data.error === "string" ? data.error : t.failed);
        if (!cancelled) setConn(data);
      })
      .catch((e: Error) => !cancelled && setError(e.message || t.failed));
    return () => {
      cancelled = true;
    };
  }, [lang, attempt, t.failed, setError]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
        <p className="text-sm text-ink/75">{error}</p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setError(null);
              setConn(null);
              setAttempt((n) => n + 1);
            }}
            className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-ivory"
          >
            {t.retry}
          </button>
          <button onClick={finish} className="rounded-full px-4 py-2 text-xs font-semibold ring-1 ring-ink/20">
            {t.end}
          </button>
        </div>
      </div>
    );
  }

  if (!conn) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-cream text-sm text-ink/60">
        <Loader2 className="size-6 animate-spin" />
        {t.connecting}
      </div>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={conn.serverUrl}
      token={conn.token}
      connect
      audio
      video={false}
      onDisconnected={() => !errorRef.current && finish()}
      onMediaDeviceFailure={() => setError(t.mic)}
      onError={(e) => {
        // Fired by React Strict Mode remounts and by our own teardown; not a user-facing failure
        if (/client initiated disconnect/i.test(e.message)) return;
        setError(e.message || t.failed);
      }}
      className="flex flex-1 flex-col"
    >
      <RoomAudioRenderer />
      <Stage lang={lang} onLines={(l) => { linesRef.current = l; }} onEnd={finish} />
    </LiveKitRoom>
  );
}

function Stage({ lang, onLines, onEnd }: { lang: Lang; onLines: (l: VoiceLine[]) => void; onEnd: () => void }) {
  const t = L[lang];
  const { state, audioTrack, agent } = useVoiceAssistant();
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
  const transcriptions = useTranscriptions();

  const lines: VoiceLine[] = transcriptions
    .filter((s) => s.text.trim())
    .map((s) => ({
      role: s.participantInfo.identity === localParticipant.identity ? "user" : "assistant",
      text: s.text.trim(),
    }));

  // Keep the parent's copy current so the transcript survives into the text chat when the call ends
  useEffect(() => {
    onLines(lines);
  }, [transcriptions]); // eslint-disable-line react-hooks/exhaustive-deps

  const label =
    state === "connecting" || state === "disconnected" || (!agent && state !== "failed")
      ? t.initializing
      : state === "failed"
        ? t.failed
        : (t[state as keyof typeof t] ?? t.idle);

  return (
    <div className="flex flex-1 flex-col bg-ink text-ivory">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-6">
        <BarVisualizer state={state} track={audioTrack} barCount={7} className="voice-bars" options={{ minHeight: 12 }} />
        <p className="text-sm font-semibold" aria-live="polite">{label}</p>
      </div>

      <div data-lenis-prevent className="max-h-40 space-y-1.5 overflow-y-auto px-5 pb-3 text-sm leading-relaxed">
        {lines.length === 0 ? (
          <p className="text-center text-xs text-ivory/50">{t.hint}</p>
        ) : (
          lines.slice(-4).map((l, i) => (
            <p key={i} className={l.role === "user" ? "text-ivory/55" : "text-ivory"}>
              {l.text}
            </p>
          ))
        )}
      </div>

      <div className="flex items-center justify-center gap-4 border-t border-ivory/10 p-4">
        <button
          onClick={() => localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)}
          aria-label={isMicrophoneEnabled ? t.mute : t.unmute}
          aria-pressed={!isMicrophoneEnabled}
          className={`grid size-12 place-items-center rounded-full transition-colors ${
            isMicrophoneEnabled ? "bg-ivory/10 hover:bg-ivory/20" : "bg-ivory text-ink"
          }`}
        >
          {isMicrophoneEnabled ? <Mic className="size-5" /> : <MicOff className="size-5" />}
        </button>
        <button
          onClick={onEnd}
          aria-label={t.end}
          className="grid size-14 place-items-center rounded-full bg-[#e5484d] text-white transition-transform hover:scale-105 active:scale-95"
        >
          <PhoneOff className="size-5" />
        </button>
      </div>
    </div>
  );
}
