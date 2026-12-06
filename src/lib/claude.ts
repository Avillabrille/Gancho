import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { mockGuion, mockHooks } from "./mock";
import { promptGuion, promptHooks, SYSTEM_GUION, SYSTEM_HOOKS } from "./prompts";
import {
  GuionOutput,
  HooksOutput,
  type GuionInput,
  type HooksInput,
} from "./schemas";

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const MOCK = process.env.GANCHO_MOCK === "1";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  // Reads ANTHROPIC_API_KEY from the environment. Never hardcode the key.
  client ??= new Anthropic({ timeout: 90_000, maxRetries: 1 });
  return client;
}

/** The model declined to answer (safety refusal). Shown to the user as a 422. */
export class RefusalError extends Error {}

async function generate<T extends z.ZodType>(
  system: string,
  user: string,
  schema: T,
): Promise<z.infer<T>> {
  const response = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    output_config: {
      effort: "medium",
      format: betaZodOutputFormat(schema),
    },
    // If the main model declines, the API retries on a fallback model inside the same call.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages: [{ role: "user", content: user }],
  });

  // Token counts only (no user content), to track cost per request in the server logs.
  console.log(
    `[usage] model=${response.model} in=${response.usage.input_tokens} out=${response.usage.output_tokens} stop=${response.stop_reason}`,
  );

  if (response.stop_reason === "refusal") {
    throw new RefusalError("refusal");
  }
  if (response.stop_reason === "max_tokens" || !response.parsed_output) {
    throw new Error(`Respuesta incompleta (stop_reason=${response.stop_reason})`);
  }
  return response.parsed_output as z.infer<T>;
}

export async function generarHooks(input: HooksInput): Promise<HooksOutput> {
  if (MOCK) return mockHooks(input);
  const out = await generate(SYSTEM_HOOKS, promptHooks(input), HooksOutput);
  // Keep scores in range and ordered, even if the model drifts.
  const hooks = out.hooks
    .map((h) => ({ ...h, puntaje: Math.min(10, Math.max(1, Math.round(h.puntaje))) }))
    .sort((a, b) => b.puntaje - a.puntaje);
  return { hooks };
}

export async function generarGuion(input: GuionInput): Promise<GuionOutput> {
  if (MOCK) return mockGuion(input);
  const out = await generate(SYSTEM_GUION, promptGuion(input), GuionOutput);
  const hashtags = out.hashtags
    .map((t) => t.trim().toLowerCase().replace(/\s+/g, ""))
    .filter(Boolean)
    .map((t) => (t.startsWith("#") ? t : `#${t}`));
  return { ...out, hashtags };
}
