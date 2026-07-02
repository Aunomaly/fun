import { experiments } from "@/lib/experiments"

const ROTATION_CLASSES = ["-rotate-3", "rotate-2", "-rotate-2", "rotate-3", "-rotate-1", "rotate-1"]

export default function Page() {
  return (
    <main className="min-h-screen bg-[#f4f4f2] px-6 py-20 text-neutral-900">
      <div className="mx-auto max-w-5xl">
        <header className="mb-16 text-center">
          <h1 className="text-5xl font-black tracking-tight">
            fun<span className="text-sky-500">.</span>
          </h1>
          <p className="mt-3 text-neutral-500">A portfolio of small experiments. Pick one to poke at.</p>
        </header>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {experiments.map((experiment, i) => (
            <a
              key={experiment.slug}
              href={experiment.url}
              className={`group block rounded-2xl border-4 border-white bg-white p-6 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:-translate-y-1 hover:scale-105 ${ROTATION_CLASSES[i % ROTATION_CLASSES.length]}`}
            >
              <div
                className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold text-white"
                style={{ backgroundColor: experiment.accent }}
              >
                {experiment.name.charAt(0)}
              </div>
              <h2 className="text-lg font-semibold">{experiment.name}</h2>
              <p className="mt-1 text-sm text-neutral-500">{experiment.description}</p>
              <span className="mt-4 inline-block text-sm font-medium text-sky-600 group-hover:underline">
                Open →
              </span>
            </a>
          ))}
        </div>
      </div>
    </main>
  )
}
