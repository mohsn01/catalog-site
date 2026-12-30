import "server-only";
import { createClient } from "@supabase/supabase-js";

// Product and industry photos: anyone can view them.
export const CATALOG_BUCKET = "catalog";
// Files customers attach to inquiries: only staff can open them.
export const INQUIRY_BUCKET = "inquiries";

export function storage() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set. See .env.example.");
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }).storage;
}
