import { NextRequest, NextResponse } from "next/server";
import { getLookById, saveLook, deleteLook } from "@/lib/store";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const look = await getLookById(id);
  if (!look) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(look);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const look = await getLookById(id);
  if (!look) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const updated = { ...look, ...body, id };
  await saveLook(updated);
  return NextResponse.json(updated);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await deleteLook(id);
  return NextResponse.json({ ok: true });
}
