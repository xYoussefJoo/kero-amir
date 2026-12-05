"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ProjectPost, type PostData, type PostLabels } from "./ProjectPost";

export type GridItem = { id: string; categories: string[]; featured: boolean; card: ReactNode; post: PostData };

/**
 * Filter chips + bento grid. Cards are rendered on the server and passed in; this only filters them.
 * Changing the filter remounts the visible cards so they snap in again (CSS .project-snap).
 * A card's [data-open-project] button opens its post (one delegated listener, so the cards stay server-rendered).
 */
export function ProjectsGrid({ items, filters, allLabel, emptyLabel, postLabels }: {
  items: GridItem[];
  filters: { slug: string; name: string }[];
  allLabel: string;
  emptyLabel: string;
  postLabels: PostLabels;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = items.find((item) => item.id === openId);
  const visible = active ? items.filter((item) => item.categories.includes(active)) : items;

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
            const id = (event.target as HTMLElement).closest<HTMLElement>("[data-open-project]")?.dataset.openProject;
            if (id) setOpenId(id);
          }}
        >
          {visible.map((item, i) => (
            <li key={item.id} className={`project-snap ${item.featured ? "project-grid__featured" : ""}`} style={{ "--i": i } as CSSProperties}>
              {item.card}
            </li>
          ))}
        </ul>
      )}

      {open && <ProjectPost key={open.id} post={open.post} labels={postLabels} onClose={() => setOpenId(null)} />}
    </div>
  );
}
