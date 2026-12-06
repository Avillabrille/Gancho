import GanchoApp from "@/components/GanchoApp";

export default function Home() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 md:px-8">
        <span className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Gancho
        </span>
        <a
          href="https://github.com/Avillabrille/Gancho"
          className="text-sm font-medium text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300"
        >
          Código en GitHub
        </a>
      </header>
      <main className="flex-1">
        <GanchoApp />
      </main>
      <footer className="mx-auto w-full max-w-7xl px-4 py-8 text-xs text-zinc-600 md:px-8 dark:text-zinc-400">
        Hecho con Next.js y la API de Claude. Revisa siempre el contenido antes de publicarlo.
      </footer>
    </div>
  );
}
