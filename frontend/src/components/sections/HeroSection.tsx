import { motion } from "motion/react";
import { HeroActions } from "@/components/sections/HeroActions";
import { HeroIntro } from "@/components/sections/HeroIntro";
import { HeroProfileLinks } from "@/components/sections/HeroProfileLinks";
import { CopyEmailControl } from "@/components/ui/CopyEmailControl";
import {
  createStaggerContainer,
  fadeUpVariants,
  LAYOUT_SPRING,
  REPLAY_VIEWPORT
} from "@/utils/motionPresets";

/**
 * Centers the copy-email control in the hero column. `[&>div]:justify-center` also centers the
 * email text and the button when they wrap onto two lines at 360 px; the contact card keeps
 * its own left alignment because these classes are passed by the hero only.
 */
const HERO_EMAIL_ROW_CLASSES = "items-center [&>div]:justify-center";

/**
 * Renders hero section with profile headline, CTAs, the copy-email row and profile links.
 *
 * The hero shares the site-wide spring, travel distance and stagger rhythm with
 * the rest of the page, but not the card hover treatment, which belongs to
 * clickable surfaces. Its entrance replays every time the section re-enters the
 * viewport, so returning to Home plays the cascade again.
 *
 * Layout animations and the entrance animation are kept on separate nodes: the
 * outer wrapper owns `layout` so the block reflows and re-centers smoothly when
 * the EN/ES dictionary swaps in text of a different length, while its children
 * own the `y` entrance. Both write to `transform`, so sharing a node lets
 * layout projection cancel out the rise.
 *
 * @returns Hero section element.
 */
export function HeroSection(): JSX.Element {
  return (
    <section
      id="home"
      className={
        "mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-6xl items-center justify-center " +
        "px-5 py-10 md:px-8"
      }
    >
      <motion.div
        layout
        transition={{ layout: LAYOUT_SPRING }}
        className="w-full max-w-3xl text-center"
      >
        <motion.div
          variants={createStaggerContainer()}
          initial="hidden"
          whileInView="visible"
          viewport={REPLAY_VIEWPORT}
        >
          <HeroIntro />
          <HeroActions />
          <motion.div variants={fadeUpVariants} className="mt-6 flex justify-center">
            <CopyEmailControl className={HERO_EMAIL_ROW_CLASSES} />
          </motion.div>
          <HeroProfileLinks />
        </motion.div>
      </motion.div>
    </section>
  );
}
