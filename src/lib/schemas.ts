import { z } from "zod";

export const PLATAFORMAS = ["tiktok", "reels", "shorts"] as const;
export const TONOS = [
  "educativo",
  "divertido",
  "inspirador",
  "polemico",
  "cercano",
] as const;
export const DURACIONES = [15, 30, 45, 60] as const;

export const PLATAFORMA_LABEL: Record<(typeof PLATAFORMAS)[number], string> = {
  tiktok: "TikTok",
  reels: "Instagram Reels",
  shorts: "YouTube Shorts",
};

export const TONO_LABEL: Record<(typeof TONOS)[number], string> = {
  educativo: "Educativo",
  divertido: "Divertido",
  inspirador: "Inspirador",
  polemico: "Polémico",
  cercano: "Cercano",
};

// ---------- Inputs (validated on the server) ----------

const texto = (max: number) => z.string().trim().min(1).max(max);

export const HooksInput = z.object({
  tema: texto(200),
  nicho: texto(80),
  audiencia: z.string().trim().max(160).optional().default(""),
  plataforma: z.enum(PLATAFORMAS),
  tono: z.enum(TONOS),
});
export type HooksInput = z.infer<typeof HooksInput>;

export const GuionInput = z.object({
  hook: texto(300),
  tema: texto(200),
  nicho: texto(80),
  audiencia: z.string().trim().max(160).optional().default(""),
  plataforma: z.enum(PLATAFORMAS),
  tono: z.enum(TONOS),
  duracion: z.union([z.literal(15), z.literal(30), z.literal(45), z.literal(60)]),
});
export type GuionInput = z.infer<typeof GuionInput>;

// ---------- Outputs (enforced with Claude structured outputs) ----------

export const FORMULAS = [
  "pregunta",
  "dato_sorprendente",
  "error_comun",
  "promesa",
  "contraria",
  "historia",
  "curiosidad",
  "lista",
] as const;

export const FORMULA_LABEL: Record<(typeof FORMULAS)[number], string> = {
  pregunta: "Pregunta",
  dato_sorprendente: "Dato sorprendente",
  error_comun: "Error común",
  promesa: "Promesa",
  contraria: "Opinión contraria",
  historia: "Historia",
  curiosidad: "Curiosidad",
  lista: "Lista",
};

export const HooksOutput = z.object({
  hooks: z.array(
    z.object({
      texto: z.string(),
      formula: z.enum(FORMULAS),
      puntaje: z.number().int(),
      porque: z.string(),
    }),
  ),
});
export type HooksOutput = z.infer<typeof HooksOutput>;
export type Hook = HooksOutput["hooks"][number];

export const GuionOutput = z.object({
  titulo: z.string(),
  escenas: z.array(
    z.object({
      tiempo: z.string(),
      voz: z.string(),
      texto_en_pantalla: z.string(),
      visual: z.string(),
    }),
  ),
  cta: z.string(),
  caption: z.string(),
  hashtags: z.array(z.string()),
});
export type GuionOutput = z.infer<typeof GuionOutput>;
