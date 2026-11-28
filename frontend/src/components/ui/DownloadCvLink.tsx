import { motion } from "motion/react";
import { cvUrl } from "@/data/contact";
import { useLanguage } from "@/hooks/useLanguage";
import { HOVER_LIFT_Y_SMALL, HOVER_SPRING } from "@/utils/motionPresets";

interface DownloadCvLinkProps {
  className: string;
}

/**
 * Renders the "Download CV" link: a native anchor to the CV of the active language that opens
 * in a new tab (BR-005). The hero and the contact card pass their own classes.
 *
 * @param props - Component props.
 * @param props.className - Classes for the link (button or chip style, set by the caller).
 * @returns Anchor element with the K-05 text and the K-06 accessible name.
 */
export function DownloadCvLink({ className }: DownloadCvLinkProps): JSX.Element {
  const { language, dictionary } = useLanguage();

  return (
    <motion.a
      href={cvUrl[language]}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dictionary.contactActions.downloadCvAccessibleName}
      className={className}
      whileHover={{ y: HOVER_LIFT_Y_SMALL, transition: HOVER_SPRING }}
    >
      {dictionary.contactActions.downloadCv}
    </motion.a>
  );
}
