import { useState } from "react";
import { NavbarControls } from "@/components/layout/NavbarControls";
import { NavbarMobileMenu } from "@/components/layout/NavbarMobileMenu";
import { NavbarSectionLinks, type NavSectionId } from "@/components/layout/NavbarSectionLinks";
import { useThemeMode } from "@/hooks/useThemeMode";

/** Navbar layout: the home page (section links, mobile menu) or a minimal page (plan §1.5). */
export type NavbarVariant = "home" | "minimal";

interface NavbarProps {
  variant?: NavbarVariant;
}

/** Classes shared by the brand button (home) and the brand link (minimal). */
const BRAND_CLASS_NAME = "font-display text-xl font-semibold text-text-primary";

/**
 * Scrolls smoothly to an element section by id.
 *
 * @param sectionId - Target section id.
 */
function scrollToSection(sectionId: string): void {
  const sectionElement = document.getElementById(sectionId);

  if (!sectionElement) {
    return;
  }

  sectionElement.scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * Renders the navbar brand: a button that scrolls to the hero on the home page, or a link to
 * `/` on a minimal page (ASM-004-14).
 *
 * @param isHome - Whether the navbar is the home variant.
 * @returns Brand element.
 */
function renderBrand(isHome: boolean): JSX.Element {
  const content = (
    <>
      <span className="mr-2 text-accent-cyan">&lt;/&gt;</span>
      Hernán David Cardona
    </>
  );

  if (!isHome) {
    return (
      <a href="/" className={BRAND_CLASS_NAME}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={() => scrollToSection("home")} className={BRAND_CLASS_NAME}>
      {content}
    </button>
  );
}

/**
 * Renders the top navigation bar with language and theme controls. The home variant adds the
 * section links and the mobile menu; the minimal variant has neither.
 *
 * @param props - Component props.
 * @param props.variant - Navbar layout; defaults to `"home"`.
 * @returns Navbar element.
 */
export function Navbar({ variant = "home" }: NavbarProps): JSX.Element {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { themeMode, toggleThemeMode } = useThemeMode();
  const isHome = variant === "home";

  /**
   * Scrolls to the chosen section and closes the mobile menu.
   *
   * @param sectionId - Target section id.
   */
  function handleMobileNavigate(sectionId: NavSectionId): void {
    scrollToSection(sectionId);
    setIsMenuOpen(false);
  }

  return (
    <header
      className={
        "sticky top-0 z-50 border-b border-border-subtle bg-surface-base/95 backdrop-blur-sm"
      }
    >
      <div
        className={
          "mx-auto flex flex-wrap w-full max-w-6xl items-center justify-between gap-x-3 gap-y-2 " +
          "px-5 py-4 md:flex-nowrap md:px-8"
        }
      >
        {renderBrand(isHome)}

        {isHome && <NavbarSectionLinks onNavigate={scrollToSection} />}

        <NavbarControls
          isMenuOpen={isMenuOpen}
          onToggleMenu={isHome ? () => setIsMenuOpen((previousState) => !previousState) : undefined}
          themeMode={themeMode}
          onToggleTheme={toggleThemeMode}
        />
      </div>

      {isHome && isMenuOpen && <NavbarMobileMenu onNavigate={handleMobileNavigate} />}
    </header>
  );
}
