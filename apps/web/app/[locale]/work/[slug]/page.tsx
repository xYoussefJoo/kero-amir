import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { Home } from "@/components/home/Home";
import { getProject, getProjects } from "@/lib/content";
import { postPath } from "@/lib/gallery";

/** Every published project, per language. New ones render on their first visit. */
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const projects = await getProjects(params.locale as Locale);
  // At least one entry keeps the build happy when the API is down; it renders as a 404.
  return projects.length > 0 ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

/** The link preview: the project's title, summary and cover (people share these links). */
export async function generateMetadata({ params }: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProject(locale as Locale, slug);
  if (!project) return {};
  const title = `${project.title} · Kero Amir`;
  // No cover: the site's own preview card (opengraph-image.tsx); a page that sets openGraph doesn't inherit it.
  const images = project.coverImageUrl
    ? [{ url: project.coverImageUrl, alt: project.title }]
    : [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: "Kero Amir" }];
  return {
    title,
    description: project.summary,
    alternates: {
      canonical: postPath(locale, slug),
      languages: Object.fromEntries(routing.locales.map((l) => [l, postPath(l, slug)])),
    },
    openGraph: {
      type: "article",
      siteName: "Kero Amir",
      title,
      description: project.summary,
      url: postPath(locale, slug),
      locale: locale === "de" ? "de_DE" : "en_US",
      images,
    },
    twitter: { card: "summary_large_image", title, description: project.summary, images },
  };
}

/** A shared post link: the whole site, with this project's post already open on top. */
export default async function ProjectPostPage({ params }: PageProps<"/[locale]/work/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);
  if (!(await getProject(locale as Locale, slug))) notFound();
  return <Home locale={locale as Locale} openSlug={slug} />;
}
