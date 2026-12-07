"use client";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { ALLOWED_TYPES, compressImage } from "@/lib/image";

/** Compresses a photo in the browser, uploads it, and returns its public URL (or storage path if private). */
export function ImageUpload({ bucket, folder, label, isPublic = true, onDone }: {
  bucket: string; folder: string; label: string; isPublic?: boolean; onDone: (urlOrPath: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErr("");
    if (!ALLOWED_TYPES.includes(file.type)) return setErr("Use a JPG, PNG or WebP photo.");
    if (file.size > 15 * 1024 * 1024) return setErr("That photo is too large (15 MB max).");
    const supabase = getSupabase();
    if (!supabase) return setErr("Supabase is not configured.");
    if (!folder) return setErr("Sign in first.");
    setBusy(true);
    try {
      const blob = await compressImage(file);
      const path = `${folder}/${crypto.randomUUID()}.jpg`;
      const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (error) throw error;
      onDone(isPublic ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : path);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <label className="inline-block cursor-pointer rounded-lg border border-black/15 px-3 py-2 text-xs font-semibold">
        {busy ? "Uploading..." : label}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} disabled={busy} />
      </label>
      {err && <p role="alert" className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}
