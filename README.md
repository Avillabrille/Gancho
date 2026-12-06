# Gancho

**Ganchos y guiones para videos cortos, en español.**

Gancho ayuda a creadores hispanohablantes a resolver la parte más difícil de un video corto: los primeros 3 segundos. Describes tu video, recibes 10 ganchos evaluados y, con un clic, un guion completo listo para grabar.

**Demo en vivo:** https://gancho-ia.vercel.app

![Gancho: 10 ganchos evaluados para un video sobre pedir un aumento](docs/screenshot.png)

*English summary at the end.*

## Cómo funciona

1. **Describe tu video:** tema, nicho, audiencia (opcional), plataforma (TikTok, Reels o Shorts) y tono.
2. **Recibe 10 ganchos.** Cada uno usa una fórmula distinta (pregunta, dato sorprendente, error común, opinión contraria, historia...) y trae un puntaje del 1 al 10 con la razón en una frase.
3. **Elige uno y obtén el guion:** escenas con marcas de tiempo, lo que dices, el texto en pantalla y lo que se ve, más el llamado a la acción, el caption y los hashtags. Puedes cambiar la duración (15, 30, 45 o 60 segundos) y copiar todo con un clic.

> El puntaje es una estimación de la IA para comparar opciones, no una predicción de vistas.

![Guion de 30 segundos generado a partir del gancho elegido](docs/guion.png)

Si la audiencia menciona un país (por ejemplo, "jóvenes en México" o "en España"), Gancho usa las expresiones de ese país. Si no, escribe en español latinoamericano neutro.

## Por qué existe

La mayoría de las herramientas de IA para creadores están pensadas en inglés y traducen al español después. Los ganchos no se traducen bien: lo que detiene el scroll depende del idioma y de cómo se habla. Gancho escribe directamente en español conversacional, con reglas pensadas para video corto (máximo 18 palabras por gancho, unas 2.5 palabras por segundo en el guion) y sin promesas engañosas.

## Tecnología

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind CSS v4**
- **API de Claude** (`claude-opus-5-5`) con el SDK oficial `@anthropic-ai/sdk`
- **Salidas estructuradas:** las respuestas se validan contra esquemas de Zod, así la interfaz siempre recibe JSON con la forma correcta.
- **Respaldo ante rechazos:** si el modelo rechaza una petición, la API reintenta con un modelo de respaldo en la misma llamada.

### Estructura

```
src/
  app/
    page.tsx              Página principal
    api/hooks/route.ts    POST: genera 10 ganchos
    api/guion/route.ts    POST: genera el guion para un gancho
  components/
    GanchoApp.tsx         Interfaz (componente de cliente)
  lib/
    prompts.ts            Prompts del sistema (en español)
    schemas.ts            Esquemas Zod de entrada y salida
    claude.ts             Llamadas a la API de Claude
    handler.ts            Flujo común: límite, validación, errores
    rate-limit.ts         Límite por IP y límite diario
    mock.ts               Datos de ejemplo para GANCHO_MOCK=1
```

## Ejecutar en local

Necesitas Node.js 20 o superior.

```bash
git clone https://github.com/Avillabrille/Gancho.git
cd gancho
npm install
cp .env.example .env.local   # agrega tu ANTHROPIC_API_KEY
npm run dev
```

Abre http://localhost:3000.

**Sin clave de API:** pon `GANCHO_MOCK=1` en `.env.local` para ver la interfaz con datos de ejemplo.

### Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `ANTHROPIC_API_KEY` | Sí (salvo en modo de ejemplo) | Clave de la API de Claude |
| `CLAUDE_MODEL` | No | Modelo a usar. Por defecto `claude-opus-5-5` |
| `GANCHO_MOCK` | No | `1` para usar datos de ejemplo sin llamar a la API |
| `PER_IP_LIMIT` | No | Peticiones por IP cada 10 minutos. Por defecto 8 |
| `DAILY_REQUEST_LIMIT` | No | Peticiones totales por día. Por defecto 300 |

## Seguridad y costos

- Costo medido con `claude-opus-5-5`: unos US$0.045 por tanda de ganchos y US$0.036 por guion (unos US$0.08 por uso completo). Cada petición registra sus tokens en los logs del servidor, sin guardar lo que escribe el usuario.
- La clave de la API vive solo en el servidor; nunca llega al navegador ni está en este repositorio.
- Las entradas se validan y se limitan en longitud antes de llamar al modelo.
- Hay un límite por IP y un límite diario. Ojo: los contadores viven en la memoria de cada instancia del servidor, así que en hosting serverless son una protección básica, no un tope exacto. **El tope real de gasto es el límite mensual que configures en la Consola de Claude**, en la sección de límites de tu organización.

## Licencia

MIT. Ver [LICENSE](LICENSE).

---

## English summary

**Gancho** ("hook" in Spanish) is a hook and script generator for Spanish-speaking short-form video creators (TikTok, Instagram Reels, YouTube Shorts).

- Enter a topic, niche, audience, platform and tone, and get **10 hooks**, each using a different formula, with an AI-estimated 1-10 score and a one-line reason.
- Pick one and get a **ready-to-record script**: timed scenes with voiceover, on-screen text and visuals, plus a call to action, caption and hashtags. Choose 15, 30, 45 or 60 seconds.
- Live demo: https://gancho-ia.vercel.app
- Built with Next.js 16, TypeScript, Tailwind CSS v4 and the Claude API (`claude-opus-5-5`), using structured outputs validated with Zod, server-side refusal fallback, input validation and basic per-IP and daily rate limits.
- Run locally with `npm install && npm run dev`. Set `ANTHROPIC_API_KEY`, or `GANCHO_MOCK=1` to try the UI with sample data.
