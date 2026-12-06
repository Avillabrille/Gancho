import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";
import { RefusalError } from "./claude";
import { checkLimit, clientIp } from "./rate-limit";

function error(status: number, mensaje: string, headers?: HeadersInit) {
  return Response.json({ error: mensaje }, { status, headers });
}

/** Shared POST flow: rate limit -> validate input -> call Claude -> map errors. */
export async function handle<S extends z.ZodType, R>(
  request: Request,
  schema: S,
  run: (input: z.infer<S>) => Promise<R>,
): Promise<Response> {
  const limit = checkLimit(clientIp(request));
  if (!limit.ok) {
    const mensaje =
      limit.reason === "daily"
        ? "La demo alcanzó su límite diario. Vuelve mañana o ejecútala con tu propia clave (ver README)."
        : "Vas muy rápido. Espera unos minutos y vuelve a intentarlo.";
    return error(429, mensaje, { "Retry-After": String(limit.retryAfterSeconds) });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error(400, "Solicitud inválida.");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return error(400, "Revisa los campos: hay datos vacíos o demasiado largos.");
  }

  try {
    return Response.json(await run(parsed.data));
  } catch (e) {
    if (e instanceof RefusalError) {
      return error(422, "No pude generar contenido para ese tema. Prueba con otro enfoque.");
    }
    if (e instanceof Anthropic.RateLimitError) {
      return error(503, "Hay mucha demanda ahora mismo. Inténtalo en un minuto.");
    }
    if (e instanceof Anthropic.AuthenticationError) {
      console.error("Anthropic auth error: check ANTHROPIC_API_KEY");
      return error(500, "El servidor no está configurado correctamente.");
    }
    if (e instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${e.status}:`, e.message);
      return error(502, "Algo falló al generar. Inténtalo de nuevo.");
    }
    console.error(e);
    return error(500, "Algo falló al generar. Inténtalo de nuevo.");
  }
}
