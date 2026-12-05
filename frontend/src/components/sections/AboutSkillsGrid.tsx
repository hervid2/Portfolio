import { motion } from "motion/react";
import { skills } from "@/data/skills";
import { ThemeIcon } from "@/components/ui/ThemeIcon";
import { useLanguage } from "@/hooks/useLanguage";
import {
  createStaggerContainer,
  fadeUpVariants,
  HOVER_LIFT_Y_SMALL,
  HOVER_SPRING
} from "@/utils/motionPresets";

/** Faster step for the 36 skill chips, so the long row still reads as one wave (CL-07). */
const SKILL_CHIP_STEP_SECONDS = 0.015;

/**
 * Chip styling: muted surface that turns cyan on hover; compact below `sm` (CL-03, D-1). In the
 * light theme the hover label goes to `text-primary` and only the border turns cyan (D-2 A).
 */
const SKILL_CHIP_CLASS_NAME =
  "inline-flex items-center gap-2 rounded-full border border-border-subtle " +
  "bg-surface-muted px-3 py-1.5 text-xs font-medium text-text-secondary " +
  "transition-[color,border-color] duration-200 hover:border-accent-cyan " +
  "hover:text-accent-cyan [.theme-light_&]:hover:text-text-primary sm:px-4 sm:py-2 sm:text-sm";

/**
 * Renders the skills heading and the row of skill chips.
 *
 * The heading inherits the About section's stagger; the chips run their own,
 * faster nested stagger and lift slightly on hover.
 *
 * @returns The skills heading and chip grid.
 */
export function AboutSkillsGrid(): JSX.Element {
  const { dictionary } = useLanguage();

  return (
    <>
      <motion.h3
        variants={fadeUpVariants}
        className="mt-16 text-center font-display text-3xl font-semibold text-text-primary"
      >
        {dictionary.about.skillsTitle}
      </motion.h3>

      <motion.div
        variants={createStaggerContainer(0, SKILL_CHIP_STEP_SECONDS)}
        className="mt-8 flex flex-wrap justify-center gap-2 sm:gap-3"
      >
        {skills.map((skill) => (
          <motion.span
            key={skill.id}
            variants={fadeUpVariants}
            whileHover={{ y: HOVER_LIFT_Y_SMALL, transition: HOVER_SPRING }}
            className={SKILL_CHIP_CLASS_NAME}
          >
            <ThemeIcon
              iconPath={skill.iconPath}
              iconPathDark={skill.iconPathDark}
              alt=""
              className="h-4 w-4 object-contain"
            />
            {skill.label}
          </motion.span>
        ))}
      </motion.div>
    </>
  );
}
