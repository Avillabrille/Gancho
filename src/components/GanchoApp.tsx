"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  FilmSlate,
  Lightning,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  DURACIONES,
  FORMULA_LABEL,
  PLATAFORMA_LABEL,
  PLATAFORMAS,
  TONO_LABEL,
  TONOS,
  type GuionOutput,
  type Hook,
} from "@/lib/schemas";

type Plataforma = (typeof PLATAFORMAS)[number];
type Tono = (typeof TONOS)[number];
type Duracion = (typeof DURACIONES)[number];

type Form = {
  tema: string;
  nicho: string;
  audiencia: string;
  plataforma: Plataforma;
  tono: Tono;
};

const EJEMPLO: Form = {
  tema: "Cómo ahorrar tu primer fondo de emergencia ganando el salario mínimo",
  nicho: "Finanzas personales",
  audiencia: "Jóvenes de 20 a 30 años que viven al día",
  plataforma: "tiktok",
  tono: "cercano",
};

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Algo falló. Inténtalo de nuevo.");
  return data as T;
}

function guionComoTexto(g: GuionOutput): string {
  const escenas = g.escenas
    .map(
      (e) =>
        `[${e.tiempo}]\nVoz: ${e.voz}` +
        (e.texto_en_pantalla ? `\nTexto en pantalla: ${e.texto_en_pantalla}` : "") +
        `\nVisual: ${e.visual}`,
    )
    .join("\n\n");
  return `${g.titulo}\n\n${escenas}\n\nCTA: ${g.cta}\n\nCaption: ${g.caption}\n${g.hashtags.join(" ")}`;
}

export default function GanchoApp() {
  const [form, setForm] = useState<Form>({
    tema: "",
    nicho: "",
    audiencia: "",
    plataforma: "tiktok",
    tono: "educativo",
  });
  const [hooks, setHooks] = useState<Hook[] | null>(null);
  const [cargandoHooks, setCargandoHooks] = useState(false);
  const [errorHooks, setErrorHooks] = useState<string | null>(null);

  const [elegido, setElegido] = useState<Hook | null>(null);
  const [duracion, setDuracion] = useState<Duracion>(30);
  const [guion, setGuion] = useState<GuionOutput | null>(null);
  const [cargandoGuion, setCargandoGuion] = useState(false);
  const [errorGuion, setErrorGuion] = useState<string | null>(null);

  const listo = form.tema.trim() && form.nicho.trim();

  async function generarHooks(e: React.FormEvent) {
    e.preventDefault();
    if (!listo || cargandoHooks) return;
    setCargandoHooks(true);
    setErrorHooks(null);
    setHooks(null);
    setElegido(null);
    setGuion(null);
    // On narrow screens the results sit below the form: bring them into view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() =>
        document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
    try {
      const data = await postJson<{ hooks: Hook[] }>("/api/hooks", form);
      setHooks(data.hooks);
    } catch (err) {
      setErrorHooks((err as Error).message);
    } finally {
      setCargandoHooks(false);
    }
  }

  async function generarGuion(hook: Hook, dur: Duracion = duracion) {
    setElegido(hook);
    setCargandoGuion(true);
    setErrorGuion(null);
    setGuion(null);
    requestAnimationFrame(() =>
      document.getElementById("guion")?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
    try {
      const data = await postJson<GuionOutput>("/api/guion", {
        ...form,
        hook: hook.texto,
        duracion: dur,
      });
      setGuion(data);
    } catch (err) {
      setErrorGuion((err as Error).message);
    } finally {
      setCargandoGuion(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-4 pb-24 pt-8 md:px-8 lg:grid-cols-12 lg:gap-14 lg:pt-14">
      {/* Left: form */}
      <section className="lg:col-span-5">
        <div className="lg:sticky lg:top-10">
          <h1 className="text-4xl font-semibold leading-[1.05] tracking-tighter text-zinc-900 md:text-5xl dark:text-zinc-50">
            Los primeros 3 segundos deciden tu video.
          </h1>
          <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Describe tu video y Gancho te da 10 ganchos evaluados. Elige uno y recibe el guion
            listo para grabar.
          </p>

          <form onSubmit={generarHooks} className="mt-8 grid gap-5">
            <Campo label="Tema del video" htmlFor="tema">
              <textarea
                id="tema"
                required
                maxLength={200}
                rows={2}
                value={form.tema}
                onChange={(e) => setForm({ ...form, tema: e.target.value })}
                className="input resize-none"
                placeholder="Ej. 3 errores al pedir tu primer aumento"
              />
            </Campo>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Campo label="Nicho" htmlFor="nicho">
                <input
                  id="nicho"
                  required
                  maxLength={80}
                  value={form.nicho}
                  onChange={(e) => setForm({ ...form, nicho: e.target.value })}
                  className="input"
                  placeholder="Ej. Carrera profesional"
                />
              </Campo>
              <Campo label="Audiencia" htmlFor="audiencia" opcional>
                <input
                  id="audiencia"
                  maxLength={160}
                  value={form.audiencia}
                  onChange={(e) => setForm({ ...form, audiencia: e.target.value })}
                  className="input"
                  placeholder="Ej. Recién graduados"
                />
              </Campo>
            </div>

            <Selector
              label="Plataforma"
              opciones={PLATAFORMAS}
              etiquetas={PLATAFORMA_LABEL}
              valor={form.plataforma}
              onChange={(plataforma) => setForm({ ...form, plataforma })}
            />
            <Selector
              label="Tono"
              opciones={TONOS}
              etiquetas={TONO_LABEL}
              valor={form.tono}
              onChange={(tono) => setForm({ ...form, tono })}
            />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={!listo || cargandoHooks}
                className="inline-flex items-center gap-2 rounded-full bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-600 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-400"
              >
                <Lightning weight="fill" size={16} />
                {cargandoHooks ? "Generando..." : "Generar ganchos"}
              </button>
              <button
                type="button"
                onClick={() => setForm(EJEMPLO)}
                className="rounded-full px-4 py-3 text-sm font-medium text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300"
              >
                Usar un ejemplo
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Right: results */}
      <section id="resultados" className="scroll-mt-6 lg:col-span-7" aria-live="polite">
        {errorHooks && <Aviso mensaje={errorHooks} />}

        {!hooks && !cargandoHooks && !errorHooks && <Vacio />}

        {cargandoHooks && <EsqueletoHooks />}

        {hooks && (
          <div>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Tus ganchos
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Puntaje estimado por IA, no una predicción de vistas.
              </p>
            </div>
            <ol className="mt-5 grid gap-3">
              {hooks.map((h, i) => (
                <HookFila
                  key={i}
                  hook={h}
                  activo={elegido === h}
                  deshabilitado={cargandoGuion}
                  onElegir={() => generarGuion(h)}
                />
              ))}
            </ol>
          </div>
        )}

        {(elegido || guion) && (
          <div id="guion" className="mt-14 scroll-mt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Guion
              </h2>
              <div
                role="radiogroup"
                aria-label="Duración"
                className="inline-flex rounded-full bg-zinc-100 p-1 dark:bg-zinc-900"
              >
                {DURACIONES.map((d) => (
                  <button
                    key={d}
                    role="radio"
                    aria-checked={duracion === d}
                    disabled={cargandoGuion}
                    onClick={() => {
                      setDuracion(d);
                      if (elegido) generarGuion(elegido, d);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      duracion === d
                        ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
                        : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>

            {errorGuion && <Aviso mensaje={errorGuion} />}
            {cargandoGuion && <EsqueletoGuion />}
            {guion && <Guion guion={guion} />}
          </div>
        )}
      </section>
    </div>
  );
}

function Campo({
  label,
  htmlFor,
  opcional,
  children,
}: {
  label: string;
  htmlFor: string;
  opcional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {label}
        {opcional && <span className="font-normal text-zinc-500 dark:text-zinc-400"> (opcional)</span>}
      </label>
      {children}
    </div>
  );
}

function Selector<T extends string>({
  label,
  opciones,
  etiquetas,
  valor,
  onChange,
}: {
  label: string;
  opciones: readonly T[];
  etiquetas: Record<T, string>;
  valor: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <button
            type="button"
            key={o}
            aria-pressed={valor === o}
            onClick={() => onChange(o)}
            className={`rounded-full border px-4 py-2 text-sm transition active:scale-[0.98] ${
              valor === o
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                : "border-zinc-300 text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500"
            }`}
          >
            {etiquetas[o]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function HookFila({
  hook,
  activo,
  deshabilitado,
  onElegir,
}: {
  hook: Hook;
  activo: boolean;
  deshabilitado: boolean;
  onElegir: () => void;
}) {
  return (
    <li
      className={`group grid grid-cols-[3rem_1fr] gap-4 rounded-2xl border p-4 transition md:p-5 ${
        activo
          ? "border-orange-600 bg-orange-50/60 dark:border-orange-500 dark:bg-orange-500/10"
          : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
      }`}
    >
      <div className="text-center">
        <div className="font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
          {hook.puntaje}
        </div>
        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">/10</div>
      </div>
      <div className="min-w-0">
        <p className="text-lg font-medium leading-snug text-zinc-900 dark:text-zinc-50">
          {hook.texto}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <span className="font-medium text-zinc-800 dark:text-zinc-200">
            {FORMULA_LABEL[hook.formula]}.
          </span>{" "}
          {hook.porque}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={onElegir}
            disabled={deshabilitado}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-700 active:scale-[0.98] disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            Escribir guion <ArrowRight size={14} weight="bold" />
          </button>
          <BotonCopiar texto={hook.texto} />
        </div>
      </div>
    </li>
  );
}

function Guion({ guion }: { guion: GuionOutput }) {
  return (
    <article className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="max-w-[40ch] text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {guion.titulo}
        </h3>
        <BotonCopiar texto={guionComoTexto(guion)} etiqueta="Copiar guion" />
      </div>

      <ol className="mt-6 grid gap-6 border-l-2 border-zinc-200 pl-6 dark:border-zinc-800">
        {guion.escenas.map((e, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-[33px] top-1 h-3 w-3 rounded-full border-2 border-orange-600 bg-white dark:border-orange-500 dark:bg-zinc-950" />
            <div className="font-mono text-xs font-semibold text-orange-700 dark:text-orange-400">
              {e.tiempo}
            </div>
            <p className="mt-1 text-base leading-relaxed text-zinc-900 dark:text-zinc-100">{e.voz}</p>
            <dl className="mt-2 grid gap-1 text-sm text-zinc-600 dark:text-zinc-400">
              {e.texto_en_pantalla && (
                <div>
                  <dt className="inline font-medium text-zinc-800 dark:text-zinc-200">En pantalla: </dt>
                  <dd className="inline">{e.texto_en_pantalla}</dd>
                </div>
              )}
              <div>
                <dt className="inline font-medium text-zinc-800 dark:text-zinc-200">Visual: </dt>
                <dd className="inline">{e.visual}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-4 rounded-2xl bg-zinc-100 p-5 md:grid-cols-2 dark:bg-zinc-900">
        <div>
          <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Llamado a la acción</h4>
          <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{guion.cta}</p>
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Caption</h4>
            <BotonCopiar texto={`${guion.caption}\n\n${guion.hashtags.join(" ")}`} compacto />
          </div>
          <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{guion.caption}</p>
          <p className="mt-2 text-sm text-orange-700 dark:text-orange-400">{guion.hashtags.join(" ")}</p>
        </div>
      </div>
    </article>
  );
}

function BotonCopiar({
  texto,
  etiqueta = "Copiar",
  compacto,
}: {
  texto: string;
  etiqueta?: string;
  compacto?: boolean;
}) {
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1600);
    } catch {
      /* clipboard blocked: ignore */
    }
  }
  return (
    <button
      onClick={copiar}
      aria-label={compacto ? etiqueta : undefined}
      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:border-zinc-500 active:scale-[0.98] dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500"
    >
      {copiado ? <Check size={14} weight="bold" /> : <Copy size={14} />}
      {!compacto && (copiado ? "Copiado" : etiqueta)}
    </button>
  );
}

function Aviso({ mensaje }: { mensaje: string }) {
  return (
    <div
      role="alert"
      className="mt-4 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
    >
      <WarningCircle size={18} className="mt-0.5 shrink-0" />
      {mensaje}
    </div>
  );
}

function Vacio() {
  return (
    <div className="grid min-h-[420px] place-content-center rounded-3xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-800">
      <FilmSlate size={36} className="mx-auto text-zinc-400 dark:text-zinc-600" />
      <p className="mt-4 text-lg font-medium text-zinc-900 dark:text-zinc-100">
        Aquí aparecerán tus ganchos
      </p>
      <p className="mx-auto mt-2 max-w-[38ch] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Completa el tema y el nicho, o prueba con el ejemplo para ver cómo funciona.
      </p>
    </div>
  );
}

function Pulso({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-zinc-200 motion-reduce:animate-none dark:bg-zinc-800 ${className}`} />;
}

function EsqueletoHooks() {
  return (
    <div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Escribiendo y evaluando 10 ganchos. Suele tardar entre 15 y 40 segundos.
      </p>
      <div className="mt-5 grid gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="grid grid-cols-[3rem_1fr] gap-4 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
            <Pulso className="mx-auto h-8 w-8" />
            <div className="grid gap-2">
              <Pulso className="h-5 w-11/12" />
              <Pulso className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EsqueletoGuion() {
  return (
    <div className="mt-6 grid gap-6 border-l-2 border-zinc-200 pl-6 dark:border-zinc-800">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="grid gap-2">
          <Pulso className="h-3 w-12" />
          <Pulso className="h-5 w-full" />
          <Pulso className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}
