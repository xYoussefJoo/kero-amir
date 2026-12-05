"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { postPath, slugFromPath } from "@/lib/gallery";
import { ProjectPost, type PostData, type PostLabels } from "./ProjectPost";

export type GridItem = { id: string; slug: string; categories: string[]; featured: boolean; card: ReactNode; post: PostData };

/** Matches the post's exit transition (.project-post in globals.css): it stays mounted until it has faded out. */
const CLOSE_MS = 320;

/**
 * Filter chips + bento grid. Cards are rendered on the server and passed in; this only filters them.
 * Changing the filter remounts the visible cards so they snap in again (CSS .project-snap).
 * A card's [data-open-project] button opens its post (one delegated listener, so the cards stay server-rendered).
 * An open post has its own address (/en/work/<slug>): opening pushes it, Back closes the post, and a shared link
 * lands with the post already open (`initialSlug`).
 */
export function ProjectsGrid({ items, filters, allLabel, emptyLabel, postLabels, locale, initialSlug }: {
  items: GridItem[];
  filters: { slug: string; name: string }[];
  allLabel: string;
  emptyLabel: string;
  postLabels: PostLabels;
  locale: string;
  initialSlug?: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  // `openSlug`: the post that should be open. `shownSlug`: the one mounted (kept through its closing animation).
  const [openSlug, setOpenSlug] = useState<string | null>(initialSlug ?? null);
  const [shownSlug, setShownSlug] = useState<string | null>(initialSlug ?? null);
  const openRef = useRef(openSlug);
  const pushed = useRef(false); // we added the post's history entry, so closing can go Back to the page
  const shown = items.find((item) => item.slug === shownSlug);
  const visible = active ? items.filter((item) => item.categories.includes(active)) : items;

  const show = (slug: string | null) => {
    openRef.current = slug;
    setOpenSlug(slug);
    if (slug) setShownSlug(slug);
  };

  // Back / Forward: the address decides which post is open.
  useEffect(() => {
    const onPop = () => {
      pushed.current = false;
      show(slugFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Landing on a shared link: put the project's card behind the post, so closing it leaves you right there.
  useEffect(() => {
    if (initialSlug) document.querySelector(`[data-open-project="${initialSlug}"]`)?.scrollIntoView({ block: "center" });
  }, [initialSlug]);

  const open = (slug: string) => {
    show(slug);
    window.history.pushState(null, "", postPath(locale, slug));
    pushed.current = true;
  };

  // The dialog has closed (close button, Escape, backdrop, or Back): sync the address, unmount after the animation.
  const onClosed = () => {
    show(null);
    if (slugFromPath(window.location.pathname)) {
      if (pushed.current) window.history.back();
      else window.history.replaceState(null, "", `/${locale}`); // came in on a shared link: stay on this page
      pushed.current = false;
    }
    window.setTimeout(() => { if (openRef.current === null) setShownSlug(null); }, CLOSE_MS);
  };

  return (
    <div className="flex flex-col gap-8">
      <div role="toolbar" aria-label={allLabel} className="flex flex-wrap gap-2">
        {[{ slug: null, name: allLabel }, ...filters].map((f) => (
          <button
            key={f.slug ?? "all"}
            type="button"
            aria-pressed={active === f.slug}
            onClick={() => setActive(f.slug)}
            className="project-chip"
          >
            {f.name}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-muted">{emptyLabel}</p>
      ) : (
        <ul
          key={active ?? "all"}
          className="project-grid"
          onClick={(event) => {
            const slug = (event.target as HTMLElement).closest<HTMLElement>("[data-open-project]")?.dataset.openProject;
            if (slug) open(slug);
          }}
        >
          {visible.map((item, i) => (
            <li key={item.id} className={`project-snap ${item.featured ? "project-grid__featured" : ""}`} style={{ "--i": i } as CSSProperties}>
              {item.card}
            </li>
          ))}
        </ul>
      )}

      {shown && (
        <ProjectPost key={shown.slug} post={shown.post} labels={postLabels} open={openSlug === shown.slug} onClose={onClosed} />
      )}
    </div>
  );
}
