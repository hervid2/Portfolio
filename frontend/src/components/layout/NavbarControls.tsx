import { LanguageButton } from "@/components/layout/LanguageButton";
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
          Menu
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
        aria-label={themeMode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={themeMode === "dark" ? "Light mode" : "Dark mode"}
      >
        {themeMode === "dark" ? "☀" : "☾"}
      </button>
    </div>
  );
}
