import { getLookBySlug } from "@/lib/store";
import { notFound } from "next/navigation";
import { Look, Product } from "@/types";
import Image from "next/image";
import Link from "next/link";

const PLATFORM_COLORS: Record<string, string> = {
  myntra: "bg-pink-100 text-pink-700",
  ajio: "bg-purple-100 text-purple-700",
  nykaa: "bg-rose-100 text-rose-700",
  amazon: "bg-orange-100 text-orange-700",
  other: "bg-gray-100 text-gray-700",
};

const PLATFORM_LABELS: Record<string, string> = {
  myntra: "Myntra",
  ajio: "Ajio",
  nykaa: "Nykaa Fashion",
  amazon: "Amazon",
  other: "Other",
};

function ProductCard({ product }: { product: Product }) {
  return (
    <a
      href={product.productUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group block"
    >
      <div className="bg-white rounded-2xl overflow-hidden border border-neutral-100 hover:border-neutral-200 hover:shadow-md transition-all duration-200">
        <div className="relative w-full" style={{ paddingBottom: "100%" }}>
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-100 flex items-center justify-center">
              <svg className="w-10 h-10 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
          )}
          {/* Shop button overlay */}
          <div className="absolute bottom-0 inset-x-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-black/80 backdrop-blur-sm text-white text-xs font-medium text-center py-1.5 rounded-lg">
              Shop now →
            </div>
          </div>
        </div>
        <div className="p-3">
          <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${PLATFORM_COLORS[product.platform]}`}>
            {PLATFORM_LABELS[product.platform]}
          </span>
          {product.brand && (
            <p className="text-xs text-neutral-400 mt-1.5">{product.brand}</p>
          )}
          <p className="text-sm font-medium text-neutral-800 mt-0.5 line-clamp-2 leading-tight">{product.name}</p>
          {product.price && (
            <p className="text-sm font-bold text-neutral-900 mt-1">{product.price}</p>
          )}
        </div>
      </div>
    </a>
  );
}

export default async function LookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const look: Look | null = await getLookBySlug(slug);

  if (!look) notFound();

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-100 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <Link href="/" className="text-xl font-bold tracking-tight">
          buythe<span className="text-pink-500">look</span>
        </Link>
        <Link
          href="/create"
          className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
        >
          Create your look →
        </Link>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Creator card */}
        <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
          {/* Creator info */}
          <div className="px-5 pt-5 pb-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
              {look.creatorName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-neutral-900">{look.creatorName}</p>
              <p className="text-xs text-neutral-400">Shop my look</p>
            </div>
          </div>

          {/* Outfit image */}
          <div className="relative w-full" style={{ paddingBottom: "125%" }}>
            <Image
              src={look.outfitImageUrl}
              alt={look.title}
              fill
              className="object-cover"
              unoptimized
              priority
            />
          </div>

          {/* Caption */}
          <div className="px-5 py-4">
            <h1 className="text-xl font-bold text-neutral-900">{look.title}</h1>
            {look.description && (
              <p className="text-sm text-neutral-600 mt-1 leading-relaxed">{look.description}</p>
            )}
          </div>
        </div>

        {/* Products section */}
        {look.products.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-neutral-900 px-1">
              Shop this look ({look.products.length} {look.products.length === 1 ? "item" : "items"})
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {look.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-4 pb-2">
          <Link
            href="/create"
            className="inline-block bg-neutral-900 text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-neutral-800 transition-colors"
          >
            Create your own look
          </Link>
        </div>
      </main>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const look = await getLookBySlug(slug);
  if (!look) return {};
  return {
    title: `${look.title} by ${look.creatorName} — Buy the Look`,
    description: look.description || `Shop ${look.creatorName}'s look on Myntra, Ajio, Nykaa and more.`,
    openGraph: {
      images: [look.outfitImageUrl],
    },
  };
}
