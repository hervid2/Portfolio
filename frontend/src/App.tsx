import { lazy, Suspense } from "react";
import { MotionConfig } from "motion/react";
import { HeroSection } from "@/components/sections/HeroSection";
import { Navbar } from "@/components/layout/Navbar";
import { RouteHead } from "@/components/layout/RouteHead";
import { Footer } from "@/components/layout/Footer";
import { useLanguage } from "@/hooks/useLanguage";

const PortfolioSection = lazy(() =>
  import("@/components/sections/PortfolioSection").then((module) => ({
    default: module.PortfolioSection
  }))
);
const AboutSection = lazy(() =>
  import("@/components/sections/AboutSection").then((module) => ({ default: module.AboutSection }))
);
const ContactSection = lazy(() =>
  import("@/components/sections/ContactSection").then((module) => ({
    default: module.ContactSection
  }))
);

/**
 * Renders the portfolio single-page application with all primary sections; its head metadata
 * comes from `RouteHead` (spec 005, AC-005-06).
 * The Suspense fallback reads K-09 from the dictionary (EN on the first render, so it matches
 * the pre-rendered HTML).
 *
 * @returns The root app component.
 */
export default function App(): JSX.Element {
  const { dictionary } = useLanguage();

  return (
    <>
      <RouteHead routeId="home" />
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-surface-base text-text-primary">
          <Navbar />
          <main>
            <HeroSection />
            <Suspense
              fallback={
                <div className="px-5 py-10 text-center text-text-secondary">
                  {dictionary.common.loading}
                </div>
              }
            >
              <PortfolioSection />
              <AboutSection />
              <ContactSection />
            </Suspense>
          </main>
          <Footer />
        </div>
      </MotionConfig>
    </>
  );
}
