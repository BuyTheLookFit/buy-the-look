import { NextRequest, NextResponse } from "next/server";
import { getAllLooks, saveLook } from "@/lib/store";
import { Look } from "@/types";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  const looks = await getAllLooks();
  return NextResponse.json(looks);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const slug =
    body.slug ||
    `${body.creatorName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;

  const look: Look = {
    id: uuidv4(),
    creatorName: body.creatorName,
    title: body.title,
    description: body.description || "",
    outfitImageUrl: body.outfitImageUrl,
    products: body.products || [],
    createdAt: new Date().toISOString(),
    slug,
  };

  await saveLook(look);
  return NextResponse.json(look, { status: 201 });
}
