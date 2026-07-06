import { ScrapedProduct, Product } from "@/types";

function detectPlatform(url: string): Product["platform"] {
  if (url.includes("myntra.com")) return "myntra";
  if (url.includes("ajio.com")) return "ajio";
  if (url.includes("nykaa.com") || url.includes("nykaafashion.com")) return "nykaa";
  if (url.includes("amazon.in") || url.includes("amazon.com")) return "amazon";
  return "other";
}

export async function scrapeProductMetadata(url: string): Promise<ScrapedProduct> {
  const platform = detectPlatform(url);

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) throw new Error(`Failed to fetch URL: ${res.status}`);

  const html = await res.text();

  const ogTitle = extractMeta(html, "og:title") || extractMeta(html, "title");
  const ogImage = extractMeta(html, "og:image");
  const ogDescription = extractMeta(html, "og:description");

  // Extract price — platform-specific patterns
  const price = extractPrice(html, platform);

  // Extract brand from title or description
  const brand = extractBrand(ogTitle || "", platform);

  return {
    name: cleanTitle(ogTitle || "", platform),
    brand,
    price: price || "",
    imageUrl: ogImage || "",
    platform,
  };
}

function extractMeta(html: string, property: string): string {
  const patterns = [
    new RegExp(`<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]*content=["']([^"']+)["'][^>]*property=["']${property}["']`, "i"),
    new RegExp(`<meta[^>]*name=["']${property}["'][^>]*content=["']([^"']+)["']`, "i"),
  ];
  for (const pattern of patterns) {
    const m = html.match(pattern);
    if (m) return decodeHtmlEntities(m[1]);
  }
  if (property === "title") {
    const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (m) return decodeHtmlEntities(m[1].trim());
  }
  return "";
}

function extractPrice(html: string, platform: Product["platform"]): string {
  const patterns: Record<string, RegExp[]> = {
    myntra: [
      /"price":\s*"?([\d.]+)"?/,
      /₹\s*([\d,]+)/,
    ],
    ajio: [/"price":\s*"?([\d.]+)"?/, /₹\s*([\d,]+)/],
    nykaa: [/"price":\s*"?([\d.]+)"?/, /₹\s*([\d,]+)/],
    amazon: [/class="a-price-whole"[^>]*>([\d,]+)/, /₹([\d,]+)/],
    other: [/₹\s*([\d,]+)/, /"price":\s*"?([\d.]+)"?/],
  };

  const toTry = patterns[platform] || patterns.other;
  for (const p of toTry) {
    const m = html.match(p);
    if (m) return `₹${m[1].replace(/,/g, "")}`;
  }
  return "";
}

function extractBrand(title: string, platform: Product["platform"]): string {
  // Myntra titles often start with brand name
  if (platform === "myntra") {
    const parts = title.split(" ");
    if (parts.length > 1) return parts[0];
  }
  return "";
}

function cleanTitle(title: string, platform: Product["platform"]): string {
  // Remove platform name suffixes
  return title
    .replace(/\s*[-|]\s*(Myntra|Ajio|Nykaa|Amazon).*$/i, "")
    .replace(/\s*: Buy.*$/i, "")
    .trim();
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}
