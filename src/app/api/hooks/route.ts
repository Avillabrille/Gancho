import { generarHooks } from "@/lib/claude";
import { handle } from "@/lib/handler";
import { HooksInput } from "@/lib/schemas";

export const maxDuration = 120;

export async function POST(request: Request) {
  return handle(request, HooksInput, generarHooks);
}
