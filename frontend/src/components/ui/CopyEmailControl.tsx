import { PUBLIC_EMAIL } from "@/data/contact";
import { useCopyToClipboard, type CopyStatus } from "@/hooks/useCopyToClipboard";
import { useLanguage } from "@/hooks/useLanguage";
import type { AppDictionary } from "@/types/i18n";

interface CopyEmailControlProps {
  className?: string;
}

/**
 * Outlined contact chip look (the GitHub / LinkedIn chips), used by the copy button so both
 * read as one set of controls; the single source for the contact chips (C-01 option a). Each
 * chip adds the light-theme hover override itself (`[.theme-light_&]:hover:text-text-primary`,
 * D-2 A), so a hovered chip label stays at `text-primary` in light.
 */
export const OUTLINED_CHIP_CLASSES =
  "inline-flex items-center gap-2 rounded-md border border-border-subtle px-3 py-2 " +
  "transition-[color,border-color] duration-200 hover:border-accent-cyan " +
  "hover:text-accent-cyan";

/**
 * Classes the copy button adds to the chip look. `min-w-40` fits the longest label ("Copiar
 * correo") plus the icon, so switching to "Copied!" or between languages never resizes the row
 * (CL-12). In the light theme the hover label stays at `text-primary` (D-2 A, AC-004-21).
 */
const COPY_BUTTON_EXTRA_CLASSES =
  "justify-center min-w-40 text-sm text-text-secondary [.theme-light_&]:hover:text-text-primary";

/**
 * Renders the copy glyph (same shapes as `CredentialRow`), drawn in the text color.
 *
 * @returns Inline SVG icon, hidden from assistive technology.
 */
function renderCopyIcon(): JSX.Element {
  return (
    <svg
      className="h-4 w-4 flex-shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

/**
 * Renders the content of the status region for the current copy state: nothing while idle,
 * a screen-reader-only announcement on success, and a visible message on error (CL-03).
 *
 * @param copyStatus - The current copy state.
 * @param copy - The `contactActions` strings of the active language.
 * @returns The status content, or `null` while idle.
 */
function renderStatusContent(
  copyStatus: CopyStatus,
  copy: AppDictionary["contactActions"]
): JSX.Element | null {
  if (copyStatus === "copied") {
    return <span className="sr-only">{copy.emailCopiedAnnouncement}</span>;
  }
  if (copyStatus === "error") {
    return <span className="text-text-secondary">{copy.copyEmailError}</span>;
  }
  return null;
}

/**
 * Shows the public email as selectable text with a button that copies it to the clipboard.
 *
 * There is no mail-client link (copy only, by decision). The `role="status"` region is empty
 * from the first render. It sets `text-sm` itself (20 px lines), so `min-h-10` reserves exactly
 * two lines: the announcement is reliable and a two-line error never shifts the layout
 * (CL-11, CL-12, E2E-01).
 *
 * @param props - Component props.
 * @param props.className - Extra classes for the wrapper (alignment in the hero or the card).
 * @returns The copy email control.
 */
export function CopyEmailControl({ className = "" }: CopyEmailControlProps): JSX.Element {
  const { dictionary } = useLanguage();
  const copy = dictionary.contactActions;
  const { copyStatus, copyText } = useCopyToClipboard(PUBLIC_EMAIL);
  const buttonLabel = copyStatus === "copied" ? copy.emailCopied : copy.copyEmail;

  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="select-all text-base text-text-primary">{PUBLIC_EMAIL}</span>
        <button
          type="button"
          onClick={() => void copyText()}
          className={`${OUTLINED_CHIP_CLASSES} ${COPY_BUTTON_EXTRA_CLASSES}`}
        >
          {renderCopyIcon()}
          <span>{buttonLabel}</span>
        </button>
      </div>
      <div role="status" aria-live="polite" className="min-h-10 text-sm">
        {renderStatusContent(copyStatus, copy)}
      </div>
    </div>
  );
}
