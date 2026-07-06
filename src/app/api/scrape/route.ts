import { NextRequest, NextResponse } from "next/server";
import { scrapeProductMetadata } from "@/lib/scraper";

export async function POST(req: NextRequest) {
  const { url } = await req.json();
  if (!url) return NextResponse.json({ error: "url required" }, { status: 400 });

  try {
    const product = await scrapeProductMetadata(url);
    return NextResponse.json(product);
  } catch (err) {
    console.error("Scrape error:", err);
    return NextResponse.json({ error: "Failed to fetch product info" }, { status: 500 });
  }
}
