import { motion } from "motion/react";
import { ThemeIcon } from "@/components/ui/ThemeIcon";
import { useLanguage } from "@/hooks/useLanguage";
import { fadeUpVariants, HOVER_LIFT_Y_SMALL, HOVER_SPRING } from "@/utils/motionPresets";

/** Shared classes for each hero profile link. */
const PROFILE_LINK_CLASS =
  "inline-flex items-center gap-2 text-sm font-semibold hover:text-accent-cyan";

/** Props shared by both external profile links: classes, new tab with a safe `rel`, hover. */
const PROFILE_LINK_PROPS = {
  className: PROFILE_LINK_CLASS,
  rel: "noopener noreferrer",
  target: "_blank",
  whileHover: { y: HOVER_LIFT_Y_SMALL, transition: HOVER_SPRING }
} as const;

/** Size classes for each profile link icon. */
const PROFILE_ICON_CLASS = "h-[18px] w-[18px] object-contain";

/**
 * Renders the hero's external profile links (GitHub and LinkedIn).
 *
 * The hero is a single centered column with no right column; this row of
 * profile links sits under the CTAs. The icons are decorative (`alt=""`, DEBT-023),
 * so each link reads its visible label once; each `aria-label` (K-10, K-11) comes from the
 * dictionary and follows the active language.
 *
 * @returns The profile link row.
 */
export function HeroProfileLinks(): JSX.Element {
  const { hero } = useLanguage().dictionary;

  return (
    <motion.div
      variants={fadeUpVariants}
      className="mt-12 flex items-center justify-center gap-6 text-text-secondary"
    >
      <motion.a
        {...PROFILE_LINK_PROPS}
        href="https://github.com/hervid2"
        aria-label={hero.githubProfileLabel}
      >
        <ThemeIcon
          iconPath="/assets/icons/social/github.svg"
          iconPathDark="/assets/icons/social/github-dark.svg"
          alt=""
          className={PROFILE_ICON_CLASS}
        />
        GitHub
      </motion.a>
      <motion.a
        {...PROFILE_LINK_PROPS}
        href="https://www.linkedin.com/in/hern%C3%A1n-david-cardona-becerra/"
        aria-label={hero.linkedinProfileLabel}
      >
        <ThemeIcon
          iconPath="/assets/icons/social/linkedin.svg"
          alt=""
          className={PROFILE_ICON_CLASS}
        />
        LinkedIn
      </motion.a>
    </motion.div>
  );
}
