"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const MAX_SIDE = 2000;

/** Une photo de téléphone dépasse la taille acceptée par le serveur : on la réduit avant l'envoi. */
async function shrink(file: File): Promise<File> {
  if (file.type === "image/gif" || file.size < 1_000_000) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
    // Safari ne sait pas toujours produire du WebP et renvoie alors du PNG.
    if (!blob || blob.size >= file.size) return file;
    const extension = blob.type === "image/webp" ? "webp" : "png";
    return new File([blob], `photo.${extension}`, { type: blob.type });
  } catch {
    return file;
  }
}

export default function ImageUploadField({ name, label, initialUrl = "", onBusyChange }: {
  name: string;
  label: string;
  initialUrl?: string;
  onBusyChange?: (busy: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file?: File) {
    if (!file) return;
    setError("");
    setUploading(true);
    onBusyChange?.(true);
    try {
      const form = new FormData();
      form.append("file", await shrink(file));
      const response = await fetch("/api/admin/images/upload", { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error);
      setUrl(data.url);
    } catch (err) {
      setError((err instanceof Error && err.message) || "La photo n'a pas pu être envoyée. Essaie avec une image plus légère.");
    } finally {
      setUploading(false);
      onBusyChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <input type="hidden" name={name} value={url} />
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-ink-raised">
        {url && <Image src={url} alt="" fill sizes="80px" className="object-contain" />}
      </div>
      <div>
        <p className="text-sm text-paper/70">{label}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            aria-label={`${url ? "Changer" : "Ajouter"} : ${label}`}
            className="min-h-11 text-sm font-semibold text-charge hover:underline disabled:opacity-60"
          >
            {uploading ? "Envoi…" : url ? "Changer la photo" : "Ajouter une photo"}
          </button>
          {url && !uploading && (
            <button type="button" onClick={() => setUrl("")} aria-label={`Retirer : ${label}`} className="min-h-11 text-sm text-paper/60 hover:text-red-700">Retirer</button>
          )}
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
    </div>
  );
}
