"use client";

import { useRef, useState } from "react";
import { move } from "@/lib/gallery";
import { uploadImage } from "./ImageUpload";

/** The API's cap (ProjectInputValidator). */
export const MAX_GALLERY = 20;

/**
 * The project's extra images, shown after the cover in the post. Pick several at once; each is shrunk and uploaded
 * in turn. Arrows reorder (the order is the order visitors swipe through), × removes.
 */
export function GalleryUpload({ value, onChange }: { value: string[]; onChange: (urls: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const room = MAX_GALLERY - value.length;

  const upload = async (files: File[]) => {
    setError(null);
    const picked = files.slice(0, room);
    if (files.length > room) setError(`Only ${MAX_GALLERY} gallery images fit: the first ${room} were added.`);
    const urls = [...value];
    try {
      for (const [i, file] of picked.entries()) {
        setBusy({ done: i, total: picked.length });
        urls.push(await uploadImage(file));
        onChange([...urls]); // each image shows up as soon as it's uploaded
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload failed. Try again.");
    } finally {
      setBusy(null);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-2 text-sm font-medium sm:col-span-2">
      Gallery
      {value.length > 0 && (
        <ol className="admin-gallery">
          {value.map((url, i) => (
            <li key={url} className="admin-gallery__item">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded image */}
              <img src={url} alt="" />
              <span className="admin-gallery__index">{i + 2}</span>
              <div className="admin-gallery__actions">
                <button type="button" aria-label={`Move image ${i + 2} earlier`} disabled={i === 0} onClick={() => onChange(move(value, i, -1))}>←</button>
                <button type="button" aria-label={`Remove image ${i + 2}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>×</button>
                <button type="button" aria-label={`Move image ${i + 2} later`} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}>→</button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => input.current?.click()} disabled={!!busy || room <= 0} className="admin-btn">
          {busy ? `Uploading ${busy.done + 1} of ${busy.total}…` : "Add images"}
        </button>
        <span className="text-xs font-normal text-muted">{value.length} / {MAX_GALLERY}</span>
      </div>
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" hidden
        onChange={(e) => e.target.files?.length && upload([...e.target.files])} />
      <span className="text-xs font-normal text-muted">
        Shown after the cover (image 1) when a visitor opens the project. Select several at once.
      </span>
      {error && <span role="alert" className="text-xs font-normal text-accent">{error}</span>}
    </div>
  );
}
