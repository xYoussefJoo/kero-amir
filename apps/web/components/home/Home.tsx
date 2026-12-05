import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { HeroLogo } from "@/components/hero/HeroLogo";
import { AboutSection } from "@/components/sections/AboutSection";
import { ToolkitSection } from "@/components/sections/ToolkitSection";
import { JourneySection } from "@/components/sections/JourneySection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { BezierDivider } from "@/components/theme/BezierDivider";

/**
 * The one-page site: hero with the puzzle K, then every section. Shared by the home page and the post links
 * (/en/work/<slug>), which render the same page with that project's post open.
 * Texts move to CMS settings when the public site is built out (Phase 4).
 */
export function Home({ locale, openSlug }: { locale: Locale; openSlug?: string }) {
  const t = useTranslations("Home");

  return (
    <>
      <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div className="order-2 flex flex-col gap-6 lg:order-1">
          <p className="type-label">{t("label")}</p>
          <h1 className="type-hero">
            {t("title")}
          </h1>
          <p className="type-lead">{t("subtitle")}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#work"
              className="btn btn--primary"
            >
              {t("ctaWork")}
            </a>
            <a
              href="#contact"
              className="btn btn--outline"
            >
              {t("ctaContact")}
            </a>
          </div>
        </div>

        <div className="order-1 flex justify-center lg:order-2">
          <HeroLogo />
        </div>
      </section>
      <BezierDivider />
      <AboutSection locale={locale} />
      <BezierDivider flip />
      <ToolkitSection locale={locale} />
      <BezierDivider />
      <ProjectsSection locale={locale} openSlug={openSlug} />
      <BezierDivider flip />
      <JourneySection locale={locale} />
      <BezierDivider />
      <ReviewsSection locale={locale} />
      <BezierDivider flip />
      <ContactSection locale={locale} />
    </>
  );
}

