/**
 * Voice receptionist worker: LiveKit Agents + Gemini Live (native audio).
 *
 *   npm run agent:dev     # local, reads .env
 *   npm run agent:start   # production
 *
 * The browser asks /api/livekit/token for a room token that dispatches this agent by name,
 * so the worker only joins rooms created by the chat widget.
 */
import { type JobContext, ServerOptions, cli, defineAgent, llm, voice } from "@livekit/agents";
import * as google from "@livekit/agents-plugin-google";
import { AI_TOOLS } from "@/lib/ai/tools/definitions";
import { executeAiTool } from "@/lib/ai/tools/executor";
import { buildVoicePrompt } from "@/lib/ai/voice-prompt";
import { VOICE_AGENT_NAME } from "@/lib/livekit/config";

// Same database-backed tools as the text assistant. `present_options` renders buttons, so it has no place in a voice call.
function buildTools() {
  const tools: Record<string, ReturnType<typeof llm.tool>> = {};
  for (const { function: fn } of AI_TOOLS) {
    if (fn.name === "present_options") continue;
    tools[fn.name] = llm.tool({
      description: fn.description,
      parameters: fn.parameters as Parameters<typeof llm.tool>[0]["parameters"],
      execute: async (args: unknown) => {
        try {
          return JSON.stringify(await executeAiTool(fn.name, args ?? {}));
        } catch (err) {
          // Let the model recover (ask again, pick another slot) instead of ending the call
          return JSON.stringify({ error: err instanceof Error ? err.message : "Tool failed" });
        }
      },
    });
  }
  return tools;
}

function readLang(metadata: string | undefined): "ar" | "en" {
  try {
    return JSON.parse(metadata || "{}").lang === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

export default defineAgent({
  entry: async (ctx: JobContext) => {
    const lang = readLang(ctx.job.metadata);

    const agent = new voice.Agent({
      instructions: buildVoicePrompt(lang),
      tools: buildTools(),
    });

    const session = new voice.AgentSession({
      // Reads GOOGLE_API_KEY. Model/voice can be changed without code edits.
      llm: new google.realtime.RealtimeModel({
        model: process.env.GEMINI_LIVE_MODEL || undefined,
        voice: process.env.GEMINI_LIVE_VOICE || "Aoede",
        temperature: 0.6,
      }),
    });

    await session.start({ agent, room: ctx.room });
    await ctx.connect();

    await session.generateReply({
      instructions:
        lang === "ar"
          ? "رحّب بالمتصل باختصار باسم عيادة الأسنان الذكية واسأله كيف يمكنك مساعدته اليوم."
          : "Greet the caller briefly on behalf of Smart Dental Clinic and ask how you can help today.",
    });
  },
});

cli.runApp(new ServerOptions({ agent: __filename, agentName: VOICE_AGENT_NAME }));
