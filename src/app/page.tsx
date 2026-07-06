import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="px-6 py-4 border-b border-neutral-100">
        <span className="text-xl font-bold tracking-tight">
          buythe<span className="text-pink-500">look</span>
        </span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-md space-y-6">
          <div className="space-y-3">
            <h1 className="text-4xl font-bold text-neutral-900 leading-tight">
              Share your look.<br />
              <span className="text-pink-500">Let fans shop it.</span>
            </h1>
            <p className="text-neutral-500 text-lg">
              Add your photo, link products from Myntra, Ajio, Nykaa — and share one beautiful page.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/create"
              className="bg-neutral-900 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-neutral-800 transition-colors text-sm"
            >
              Create your look →
            </Link>
          </div>

          <div className="flex items-center justify-center gap-6 text-sm text-neutral-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-pink-400 inline-block" />
              Myntra
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400 inline-block" />
              Ajio
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" />
              Nykaa
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-orange-400 inline-block" />
              Amazon
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
