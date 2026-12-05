import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { postPath } from "@/lib/gallery";
import { SITE_URL } from "@/lib/site";

/** One entry per locale for the site and for each project post, each listing its language alternates (hreflang). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entry = (path: (locale: string) => string, priority: number): MetadataRoute.Sitemap => {
    const languages = Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}${path(l)}`]));
    return routing.locales.map((locale) => ({
      url: `${SITE_URL}${path(locale)}`,
      changeFrequency: "monthly",
      priority,
      alternates: { languages },
    }));
  };
  // Slugs are the same in every language; an API outage just leaves the posts out.
  const projects = await getProjects(routing.defaultLocale);
  return [
    ...entry((l) => `/${l}`, 1),
    ...projects.flatMap((p) => entry((l) => postPath(l, p.slug), 0.7)),
  ];
}
