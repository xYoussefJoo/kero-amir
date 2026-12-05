"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { step, swipeDirection } from "@/lib/gallery";

export type PostData = {
  title: string;
  /** Cover first, then the gallery (see postSlides). Empty: `fallback` (the branded cover) shows instead. */
  slides: string[];
  fallback: ReactNode;
  /** The right-hand panel: rendered on the server with the card. */
  info: ReactNode;
};

export type PostLabels = { close: string; previous: string; next: string; slide: string };

/**
 * A project opened like an Instagram post: the images on the left (arrows, dots, swipe, arrow keys), the project on
 * the right; full screen on phones. A native modal <dialog>: focus stays inside, Escape closes, the page goes inert.
 */
export function ProjectPost({ post, labels, onClose }: { post: PostData; labels: PostLabels; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const count = post.slides.length;
  const go = (by: 1 | -1) => setIndex((i) => step(i, count, by));
  const slideLabel = (n: number) => labels.slide.replace("{n}", String(n)).replace("{total}", String(count));

  // No close() on cleanup: its "close" event would call onClose and shut the post React just opened (Strict Mode
  // mounts twice). Unmounting removes the dialog from the page, which ends the modal anyway.
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={post.title}
      className="project-post"
      onClose={onClose}
      // A click on the dimmed backdrop lands on the <dialog> itself.
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(1);
        if (event.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="project-post__frame">
        <div
          className="project-post__media"
          onTouchStart={(event) => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const by = swipeDirection(event.changedTouches[0].clientX - start.x, event.changedTouches[0].clientY - start.y);
            if (by) go(by);
          }}
        >
          {count === 0 ? (
            post.fallback
          ) : (
            <ul className="project-post__track" style={{ transform: `translateX(${-index * 100}%)` }}>
              {post.slides.map((src, i) => (
                <li key={src} className="project-post__slide" aria-hidden={i !== index}>
                  <Image src={src} alt={`${post.title}, ${slideLabel(i + 1)}`}
                    fill sizes="(min-width: 768px) 60vw, 100vw" className="object-contain"
                    // Only the visible slide and its neighbours load at first.
                    loading={Math.abs(i - index) <= 1 ? "eager" : "lazy"} />
                </li>
              ))}
            </ul>
          )}

          {/* Always mounted (hidden at the ends) so keyboard focus never drops out of the post. */}
          {count > 1 && (
            <>
              <button type="button" className="project-post__arrow project-post__arrow--prev" aria-label={labels.previous}
                aria-disabled={index === 0} onClick={() => go(-1)}>
                <Chevron />
              </button>
              <button type="button" className="project-post__arrow project-post__arrow--next" aria-label={labels.next}
                aria-disabled={index === count - 1} onClick={() => go(1)}>
                <Chevron />
              </button>
            </>
          )}
          {count > 1 && (
            <div className="project-post__dots" aria-live="polite">
              <span className="sr-only">{slideLabel(index + 1)}</span>
              {post.slides.map((src, i) => (
                <span key={src} aria-hidden className={i === index ? "is-active" : undefined} />
              ))}
            </div>
          )}
        </div>

        <div className="project-post__info">{post.info}</div>

        <button type="button" className="project-post__close" aria-label={labels.close} onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
