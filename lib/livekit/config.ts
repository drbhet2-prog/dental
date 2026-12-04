/** Shared by the token route and the agent worker so the dispatch name can never drift. */
export const VOICE_AGENT_NAME = process.env.LIVEKIT_AGENT_NAME || "dental-voice-receptionist";
