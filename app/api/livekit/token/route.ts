import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AccessToken, RoomAgentDispatch, RoomConfiguration } from "livekit-server-sdk";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { VOICE_AGENT_NAME } from "@/lib/livekit/config";

const bodySchema = z.object({ lang: z.enum(["ar", "en"]).default("ar") });

/**
 * Issues a short-lived token for a fresh one-to-one room and asks LiveKit to dispatch
 * the voice receptionist into it. Secrets never leave the server.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";
  if (!checkRateLimit(`voice:${ip}`, 6, 60_000).allowed) {
    return NextResponse.json({ error: "Too many voice sessions. Please wait a moment." }, { status: 429 });
  }

  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
  if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    return NextResponse.json({ error: "Voice chat is not configured on the server." }, { status: 503 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
  const lang = parsed.success ? parsed.data.lang : "ar";

  const roomName = `voice-${randomUUID()}`;
  const identity = `caller-${randomUUID().slice(0, 8)}`;

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, { identity, ttl: "15m" });
  at.addGrant({ room: roomName, roomJoin: true, canPublish: true, canSubscribe: true, canPublishData: true });
  at.roomConfig = new RoomConfiguration({
    agents: [new RoomAgentDispatch({ agentName: VOICE_AGENT_NAME, metadata: JSON.stringify({ lang }) })],
  });

  return NextResponse.json({ serverUrl: LIVEKIT_URL, token: await at.toJwt(), roomName });
}
