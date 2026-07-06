"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Product, ScrapedProduct } from "@/types";
import { v4 as uuidv4 } from "uuid";
import Image from "next/image";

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

export default function CreateLookPage() {
  const router = useRouter();
  const [step, setStep] = useState<"details" | "products" | "preview">("details");

  // Look details
  const [creatorName, setCreatorName] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [outfitImageUrl, setOutfitImageUrl] = useState("");
  const [outfitImagePreview, setOutfitImagePreview] = useState("");

  // Products
  const [products, setProducts] = useState<Product[]>([]);
  const [productUrl, setProductUrl] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState("");
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Publishing
  const [isPublishing, setIsPublishing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleImageUpload(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setOutfitImagePreview(dataUrl);
      setOutfitImageUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function handleScrapeUrl() {
    if (!productUrl.trim()) return;
    setIsScraping(true);
    setScrapeError("");
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: productUrl }),
      });
      if (!res.ok) throw new Error("Failed");
      const data: ScrapedProduct = await res.json();
      setEditingProduct({
        id: uuidv4(),
        name: data.name,
        brand: data.brand,
        price: data.price,
        imageUrl: data.imageUrl,
        productUrl: productUrl,
        platform: data.platform,
      });
    } catch {
      setScrapeError("Could not fetch product info. Fill in manually.");
      setEditingProduct({
        id: uuidv4(),
        name: "",
        brand: "",
        price: "",
        imageUrl: "",
        productUrl: productUrl,
        platform: "other",
      });
    } finally {
      setIsScraping(false);
    }
  }

  function addProduct() {
    if (!editingProduct || !editingProduct.name) return;
    setProducts((prev) => [...prev, editingProduct as Product]);
    setEditingProduct(null);
    setProductUrl("");
  }

  function removeProduct(id: string) {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  async function publish() {
    setIsPublishing(true);
    try {
      const res = await fetch("/api/looks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creatorName, title, description, outfitImageUrl, products }),
      });
      const look = await res.json();
      router.push(`/look/${look.slug}`);
    } catch {
      setIsPublishing(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight">buythe<span className="text-pink-500">look</span></span>
        </div>
        <div className="flex gap-2">
          {["details", "products", "preview"].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <button
                onClick={() => step !== "details" || s === "details" ? setStep(s as typeof step) : null}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  step === s
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-400 hover:text-neutral-600"
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs border ${step === s ? "bg-white text-neutral-900 border-white" : "border-current"}`}>
                  {i + 1}
                </span>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
              {i < 2 && <span className="text-neutral-300">›</span>}
            </div>
          ))}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10">

        {/* Step 1: Details */}
        {step === "details" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">Create your look</h1>
              <p className="text-neutral-500 mt-1">Add your photo and look details</p>
            </div>

            {/* Outfit image */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">Outfit photo</label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="relative border-2 border-dashed border-neutral-300 rounded-2xl overflow-hidden cursor-pointer hover:border-pink-400 transition-colors"
                style={{ minHeight: 280 }}
              >
                {outfitImagePreview ? (
                  <Image
                    src={outfitImagePreview}
                    alt="Outfit preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-16 text-neutral-400">
                    <svg className="w-10 h-10 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="font-medium">Click to upload photo</p>
                    <p className="text-sm mt-1">or paste an image URL below</p>
                  </div>
                )}
                {outfitImagePreview && (
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center">
                    <span className="opacity-0 hover:opacity-100 text-white font-medium bg-black/50 px-3 py-1.5 rounded-lg text-sm">Change photo</span>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
              />
              <input
                type="url"
                placeholder="Or paste image URL (Instagram, etc.)"
                value={outfitImageUrl.startsWith("data:") ? "" : outfitImageUrl}
                onChange={(e) => {
                  setOutfitImageUrl(e.target.value);
                  setOutfitImagePreview(e.target.value);
                }}
                className="mt-2 w-full px-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Your name</label>
                <input
                  type="text"
                  placeholder="Sydney Sweeney"
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">Look title</label>
                <input
                  type="text"
                  placeholder="Sunday brunch vibes"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Caption (optional)</label>
              <textarea
                placeholder="Tell your followers about this look..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 resize-none"
              />
            </div>

            <button
              onClick={() => setStep("products")}
              disabled={!outfitImageUrl || !creatorName || !title}
              className="w-full bg-neutral-900 text-white py-3 rounded-xl font-medium hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next: Add products →
            </button>
          </div>
        )}

        {/* Step 2: Products */}
        {step === "products" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">Add products</h1>
              <p className="text-neutral-500 mt-1">Paste product links from Myntra, Ajio, Nykaa, or Amazon</p>
            </div>

            {/* URL input */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-3">
              <label className="block text-sm font-medium text-neutral-700">Product URL</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://www.myntra.com/..."
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleScrapeUrl()}
                  className="flex-1 px-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
                <button
                  onClick={handleScrapeUrl}
                  disabled={!productUrl || isScraping}
                  className="px-4 py-2.5 bg-neutral-900 text-white rounded-xl text-sm font-medium hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  {isScraping ? "Fetching..." : "Fetch info"}
                </button>
              </div>
              {scrapeError && <p className="text-sm text-amber-600">{scrapeError}</p>}

              {/* Editable product form */}
              {editingProduct && (
                <div className="border border-neutral-100 rounded-xl p-4 space-y-3 bg-neutral-50">
                  <div className="flex gap-3">
                    {editingProduct.imageUrl && (
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-200">
                        <Image src={editingProduct.imageUrl} alt="" fill className="object-cover" unoptimized />
                      </div>
                    )}
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        placeholder="Product name"
                        value={editingProduct.name || ""}
                        onChange={(e) => setEditingProduct((p) => ({ ...p, name: e.target.value }))}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Brand"
                          value={editingProduct.brand || ""}
                          onChange={(e) => setEditingProduct((p) => ({ ...p, brand: e.target.value }))}
                          className="flex-1 px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                        />
                        <input
                          type="text"
                          placeholder="₹999"
                          value={editingProduct.price || ""}
                          onChange={(e) => setEditingProduct((p) => ({ ...p, price: e.target.value }))}
                          className="w-24 px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                        />
                      </div>
                      <input
                        type="url"
                        placeholder="Product image URL (optional)"
                        value={editingProduct.imageUrl || ""}
                        onChange={(e) => setEditingProduct((p) => ({ ...p, imageUrl: e.target.value }))}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-300"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={addProduct}
                      disabled={!editingProduct.name}
                      className="flex-1 bg-neutral-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-neutral-800 disabled:opacity-40 transition-colors"
                    >
                      Add to look
                    </button>
                    <button
                      onClick={() => { setEditingProduct(null); setProductUrl(""); }}
                      className="px-4 py-2 border border-neutral-200 rounded-lg text-sm text-neutral-600 hover:bg-neutral-100 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Added products */}
            {products.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-medium text-neutral-700">Products in this look ({products.length})</h2>
                {products.map((p) => (
                  <div key={p.id} className="bg-white border border-neutral-200 rounded-xl p-3 flex items-center gap-3">
                    {p.imageUrl ? (
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-100">
                        <Image src={p.imageUrl} alt={p.name} fill className="object-cover" unoptimized />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-neutral-100 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PLATFORM_COLORS[p.platform]}`}>
                          {PLATFORM_LABELS[p.platform]}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-neutral-900 truncate mt-0.5">{p.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {p.brand && <span className="text-xs text-neutral-500">{p.brand}</span>}
                        {p.price && <span className="text-xs font-medium text-neutral-700">{p.price}</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => removeProduct(p.id)}
                      className="p-1.5 text-neutral-400 hover:text-red-500 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep("details")}
                className="px-6 py-3 border border-neutral-200 rounded-xl text-sm font-medium hover:bg-neutral-100 transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep("preview")}
                disabled={products.length === 0}
                className="flex-1 bg-neutral-900 text-white py-3 rounded-xl font-medium hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Preview look →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Preview */}
        {step === "preview" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">Preview your look</h1>
              <p className="text-neutral-500 mt-1">This is how fans will see it</p>
            </div>

            <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden">
              {/* Creator header */}
              <div className="px-5 pt-5 pb-3 flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {creatorName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-900">{creatorName}</p>
                  <p className="text-xs text-neutral-400">Shop my look</p>
                </div>
              </div>

              {/* Outfit image */}
              <div className="relative w-full" style={{ paddingBottom: "125%" }}>
                <Image
                  src={outfitImageUrl}
                  alt={title}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">{title}</h2>
                  {description && <p className="text-sm text-neutral-600 mt-1">{description}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {products.map((p) => (
                    <a key={p.id} href={p.productUrl} target="_blank" rel="noopener noreferrer" className="block group">
                      <div className="bg-neutral-50 rounded-xl overflow-hidden border border-neutral-100 hover:border-neutral-300 transition-colors">
                        <div className="relative w-full" style={{ paddingBottom: "100%" }}>
                          {p.imageUrl ? (
                            <Image src={p.imageUrl} alt={p.name} fill className="object-cover" unoptimized />
                          ) : (
                            <div className="absolute inset-0 bg-neutral-200 flex items-center justify-center">
                              <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="p-2.5">
                          <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${PLATFORM_COLORS[p.platform]}`}>
                            {PLATFORM_LABELS[p.platform]}
                          </span>
                          <p className="text-xs font-medium text-neutral-800 mt-1 line-clamp-2">{p.name}</p>
                          {p.price && <p className="text-xs font-bold text-neutral-900 mt-0.5">{p.price}</p>}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep("products")}
                className="px-6 py-3 border border-neutral-200 rounded-xl text-sm font-medium hover:bg-neutral-100 transition-colors"
              >
                ← Edit
              </button>
              <button
                onClick={publish}
                disabled={isPublishing}
                className="flex-1 bg-pink-500 text-white py-3 rounded-xl font-medium hover:bg-pink-600 disabled:opacity-60 transition-colors"
              >
                {isPublishing ? "Publishing..." : "Publish look ✨"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
