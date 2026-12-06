import type { GuionInput, GuionOutput, HooksInput, HooksOutput } from "./schemas";

// Sample data for GANCHO_MOCK=1: lets you run the UI locally without an API key.

export async function mockHooks(input: HooksInput): Promise<HooksOutput> {
  await new Promise((r) => setTimeout(r, 600));
  const t = input.tema;
  return {
    hooks: [
      { texto: `Nadie te dice esto sobre ${t}, y por eso sigues fallando.`, formula: "error_comun", puntaje: 8, porque: "Señala un error y promete la solución." },
      { texto: `¿Y si todo lo que sabes sobre ${t} estuviera al revés?`, formula: "contraria", puntaje: 7, porque: "Desafía una creencia y genera tensión." },
      { texto: `3 cosas de ${t} que ojalá hubiera sabido antes.`, formula: "lista", puntaje: 7, porque: "Formato claro con recompensa concreta." },
      { texto: `El 90% de la gente hace mal esto con ${t}.`, formula: "dato_sorprendente", puntaje: 6, porque: "Cifra llamativa, aunque algo común." },
      { texto: `Así fue como ${t} me cambió la semana.`, formula: "historia", puntaje: 5, porque: "Personal, pero le falta tensión." },
    ],
  };
}

export async function mockGuion(input: GuionInput): Promise<GuionOutput> {
  await new Promise((r) => setTimeout(r, 600));
  return {
    titulo: `Lo que nadie te cuenta de ${input.tema}`,
    escenas: [
      { tiempo: "0-3s", voz: input.hook, texto_en_pantalla: "Nadie te dice esto", visual: "Primer plano, mirando a cámara." },
      { tiempo: "3-12s", voz: "El error más común es empezar sin un plan claro. Te explico el primer paso.", texto_en_pantalla: "Error #1: sin plan", visual: "Corte a pantalla con una lista." },
      { tiempo: "12-25s", voz: "Haz esto: define una meta pequeña y medible para esta semana, y revísala el domingo.", texto_en_pantalla: "Meta pequeña + revisión", visual: "Creador escribiendo en una libreta." },
      { tiempo: `25-${input.duracion}s`, voz: "Guárdalo para no olvidarlo y sígueme para la parte dos.", texto_en_pantalla: "Guárdalo 📌", visual: "Señala el botón de guardar." },
    ],
    cta: "Guárdalo y sígueme para la parte dos.",
    caption: `Lo que me hubiera gustado saber sobre ${input.tema}.`,
    hashtags: ["#creadores", "#tips", `#${input.nicho.toLowerCase().replace(/\s+/g, "")}`],
  };
}
