import { motion } from "motion/react";
import { DownloadCvLink } from "@/components/ui/DownloadCvLink";
import { useLanguage } from "@/hooks/useLanguage";
import { fadeUpVariants, HOVER_LIFT_Y_SMALL, HOVER_SPRING } from "@/utils/motionPresets";

/**
 * Scrolls to a selected section in the page.
 *
 * @param sectionId - Section id to navigate to.
 */
function jumpToSection(sectionId: string): void {
  const sectionElement = document.getElementById(sectionId);

  if (!sectionElement) {
    return;
  }

  sectionElement.scrollIntoView({ behavior: "smooth" });
}

/**
 * Responsive padding added on top of `btn-primary` / `btn-secondary` for the hero CTAs only:
 * `px-4` below `md` lets "View my work" and "Download CV" share row 1 at 360 px (plan 002
 * §1.5). The `.btn-*` classes stay untouched because the contact form's submit button uses them.
 */
const HERO_CTA_PADDING = "px-4 md:px-6";

/**
 * Renders the hero calls to action in this order: View my work (jumps to Portfolio), Download
 * CV (opens the CV of the active language in a new tab) and Get in Touch (jumps to Contact).
 *
 * @returns The CTA row.
 */
export function HeroActions(): JSX.Element {
  const { dictionary } = useLanguage();

  return (
    <motion.div
      variants={fadeUpVariants}
      className="mt-8 flex flex-wrap justify-center gap-3 md:mt-10 md:gap-4"
    >
      <motion.button
        type="button"
        className={`btn-primary ${HERO_CTA_PADDING}`}
        whileHover={{ y: HOVER_LIFT_Y_SMALL, transition: HOVER_SPRING }}
        onClick={() => jumpToSection("portfolio")}
      >
        {dictionary.hero.ctaPrimary}
      </motion.button>
      <DownloadCvLink className={`btn-secondary ${HERO_CTA_PADDING}`} />
      <motion.button
        type="button"
        className={`btn-secondary ${HERO_CTA_PADDING}`}
        whileHover={{ y: HOVER_LIFT_Y_SMALL, transition: HOVER_SPRING }}
        onClick={() => jumpToSection("contact")}
      >
        {dictionary.hero.ctaSecondary}
      </motion.button>
    </motion.div>
  );
}
