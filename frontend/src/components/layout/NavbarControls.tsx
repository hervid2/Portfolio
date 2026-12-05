import { LanguageButton } from "@/components/layout/LanguageButton";
import { useLanguage } from "@/hooks/useLanguage";
import type { ThemeMode } from "@/types/theme";

interface NavbarControlsProps {
  isMenuOpen?: boolean;
  onToggleMenu?: () => void;
  themeMode: ThemeMode;
  onToggleTheme: () => void;
}

/** Classes of the mobile menu toggle (hidden from `md` up). */
const MENU_BUTTON_CLASS_NAME =
  "rounded-lg border border-border-subtle px-3 py-2 text-xs font-semibold " +
  "text-text-secondary md:hidden";

/**
 * Renders the navbar controls: mobile menu toggle, language switch and theme toggle.
 * The menu toggle renders only when `onToggleMenu` is given (minimal navbar, plan §1.5).
 * Its label (K-06) and the theme toggle's `aria-label` and `title` (K-07) come from the
 * dictionary; `themeMode` is the hook state set on mount, so the first render matches the
 * pre-rendered HTML (R-8).
 *
 * @param props - Component props.
 * @param props.isMenuOpen - Whether the mobile menu is open; defaults to `false`.
 * @param props.onToggleMenu - Opens or closes the mobile menu; omit it to hide the toggle.
 * @param props.themeMode - Current theme mode.
 * @param props.onToggleTheme - Switches between dark and light themes.
 * @returns Controls container element.
 */
export function NavbarControls({
  isMenuOpen = false,
  onToggleMenu,
  themeMode,
  onToggleTheme
}: NavbarControlsProps): JSX.Element {
  const { navbar } = useLanguage().dictionary;
  const isDark = themeMode === "dark";

  return (
    <div className="flex items-center gap-3">
      {onToggleMenu && (
        <button
          type="button"
          className={MENU_BUTTON_CLASS_NAME}
          onClick={onToggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {navbar.menu}
        </button>
      )}

      <div className="flex items-center rounded-xl border border-border-subtle bg-surface-card p-1">
        <LanguageButton value="en" />
        <LanguageButton value="es" />
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        className={
          "rounded-lg border border-border-subtle bg-surface-card px-3 py-2 text-text-secondary " +
          "transition-colors hover:border-accent-cyan hover:text-accent-cyan"
        }
        aria-label={isDark ? navbar.switchToLight : navbar.switchToDark}
        title={isDark ? navbar.lightModeTitle : navbar.darkModeTitle}
      >
        {isDark ? "☀" : "☾"}
      </button>
    </div>
  );
}
