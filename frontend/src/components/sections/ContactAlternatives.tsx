import { motion } from "motion/react";
import { CopyEmailControl, OUTLINED_CHIP_CLASSES } from "@/components/ui/CopyEmailControl";
import { DownloadCvLink } from "@/components/ui/DownloadCvLink";
import { ThemeIcon } from "@/components/ui/ThemeIcon";
import { useLanguage } from "@/hooks/useLanguage";
import { fadeUpVariants, HOVER_LIFT_Y_SMALL, HOVER_SPRING } from "@/utils/motionPresets";

interface AlternativeContactLink {
  href: string;
  label: string;
  iconPath: string;
  iconPathDark?: string;
}

const ALTERNATIVE_CONTACT_LINKS: readonly AlternativeContactLink[] = [
  {
    href: "https://github.com/hervid2",
    label: "GitHub",
    iconPath: "/assets/icons/social/github.svg",
    iconPathDark: "/assets/icons/social/github-dark.svg"
  },
  {
    href: "https://www.linkedin.com/in/hern%C3%A1n-david-cardona-becerra/",
    label: "LinkedIn",
    iconPath: "/assets/icons/social/linkedin.svg"
  }
];

/**
 * Profile chip classes: the shared outlined chip look, with the hover label kept at
 * `text-primary` in the light theme (the border still turns cyan; D-2 A, AC-004-21).
 */
const PROFILE_CHIP_CLASSES = `${OUTLINED_CHIP_CLASSES} [.theme-light_&]:hover:text-text-primary`;

/**
 * Renders one external profile chip (GitHub or LinkedIn) that opens in a new tab. The icon is
 * decorative (`alt=""`): the visible label is the accessible name (AC-004-20).
 *
 * @param link - The profile link to render; its label is also the React key.
 * @returns Chip anchor element.
 */
function renderAlternativeContactChip(link: AlternativeContactLink): JSX.Element {
  return (
    <motion.a
      key={link.label}
      href={link.href}
      className={PROFILE_CHIP_CLASSES}
      rel="noopener noreferrer"
      target="_blank"
      whileHover={{ y: HOVER_LIFT_Y_SMALL, transition: HOVER_SPRING }}
    >
      <ThemeIcon
        iconPath={link.iconPath}
        iconPathDark={link.iconPathDark}
        alt=""
        className="h-4 w-4 object-contain"
      />
      {link.label}
    </motion.a>
  );
}

/**
 * Renders the alternative contact card: a chips row (Download CV first, then GitHub and
 * LinkedIn, all in a new tab) and the copy email control, left-aligned (plan 002 §1.6).
 *
 * @returns Alternative contact card element.
 */
export function ContactAlternatives(): JSX.Element {
  const { dictionary } = useLanguage();

  return (
    <motion.div
      variants={fadeUpVariants}
      className="mt-10 rounded-2xl border border-border-subtle bg-surface-card p-6"
    >
      <h3 className="text-lg font-semibold text-text-primary">
        {dictionary.contact.altContactTitle}
      </h3>
      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-text-secondary">
        <DownloadCvLink className={OUTLINED_CHIP_CLASSES} />
        {ALTERNATIVE_CONTACT_LINKS.map(renderAlternativeContactChip)}
      </div>
      <CopyEmailControl className="mt-4" />
    </motion.div>
  );
}
