import { motion } from "motion/react";
import { useLanguage } from "@/hooks/useLanguage";
import { fadeUpVariants } from "@/utils/motionPresets";

/** The owner's name shown in the hero `h1`; not translated, so it is not in the dictionaries. */
export const HERO_NAME = "Hernán David Cardona";

/**
 * Renders the hero headline: name, role, core stack and positioning statement.
 *
 * The heading is a plain `h1` with no entry animation: it is the LCP element, so it must be
 * visible on the first paint of the pre-rendered HTML (no inline opacity or transform). The
 * role, stack and statement lines inherit the `hidden` / `visible` variants from the hero's
 * stagger container.
 *
 * @returns The hero heading and its three copy paragraphs.
 */
export function HeroIntro(): JSX.Element {
  const { dictionary } = useLanguage();

  return (
    <>
      <h1 className="font-display text-5xl font-bold tracking-tight text-text-primary md:text-7xl">
        {HERO_NAME}
      </h1>

      <motion.p
        variants={fadeUpVariants}
        className="mt-5 font-display text-4xl font-semibold text-accent-cyan md:text-5xl"
      >
        {dictionary.hero.role}
      </motion.p>

      <motion.p variants={fadeUpVariants} className="mt-3 text-sm text-text-secondary">
        {dictionary.hero.stack}
      </motion.p>

      <motion.p
        variants={fadeUpVariants}
        className="mx-auto mt-5 max-w-2xl text-lg text-text-secondary md:mt-7 md:text-xl"
      >
        {dictionary.hero.statement}
      </motion.p>
    </>
  );
}
