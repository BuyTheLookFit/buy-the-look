import { supabase } from "./supabase";
import { Look } from "@/types";

type Row = {
  id: string;
  slug: string;
  creator_name: string;
  title: string;
  description: string;
  outfit_image_url: string;
  products: Look["products"];
  created_at: string;
};

function rowToLook(row: Row): Look {
  return {
    id: row.id,
    slug: row.slug,
    creatorName: row.creator_name,
    title: row.title,
    description: row.description,
    outfitImageUrl: row.outfit_image_url,
    products: row.products,
    createdAt: row.created_at,
  };
}

export async function getAllLooks(): Promise<Look[]> {
  const { data, error } = await supabase
    .from("looks")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(rowToLook);
}

export async function getLookById(id: string): Promise<Look | null> {
  const { data, error } = await supabase
    .from("looks")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return rowToLook(data as Row);
}

export async function getLookBySlug(slug: string): Promise<Look | null> {
  const { data, error } = await supabase
    .from("looks")
    .select("*")
    .eq("slug", slug)
    .single();
  if (error) return null;
  return rowToLook(data as Row);
}

export async function saveLook(look: Look): Promise<void> {
  const row = {
    id: look.id,
    slug: look.slug,
    creator_name: look.creatorName,
    title: look.title,
    description: look.description,
    outfit_image_url: look.outfitImageUrl,
    products: look.products,
    created_at: look.createdAt,
  };
  const { error } = await supabase.from("looks").upsert(row);
  if (error) throw error;
}

export async function deleteLook(id: string): Promise<void> {
  const { error } = await supabase.from("looks").delete().eq("id", id);
  if (error) throw error;
}
