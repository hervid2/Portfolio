import { PUBLIC_EMAIL } from "@/data/contact";
import { useCopyToClipboard, type CopyStatus } from "@/hooks/useCopyToClipboard";
import { useLanguage } from "@/hooks/useLanguage";
import type { AppDictionary } from "@/types/i18n";

interface CopyEmailControlProps {
  className?: string;
}

/**
 * Classes for the copy button. `min-w-40` fits the longest label ("Copiar correo") plus the
 * icon, so switching to "Copied!" or between languages never resizes the row (CL-12).
 */
const COPY_BUTTON_CLASSES =
  "inline-flex min-w-40 items-center justify-center gap-2 px-3 py-2 " +
  "text-sm font-semibold text-text-primary rounded-lg border border-border-subtle " +
  "transition-colors duration-200 hover:border-accent-cyan hover:text-accent-cyan";

/**
 * Renders the copy glyph (same shapes as `CredentialRow`), drawn in the text color.
 *
 * @returns Inline SVG icon, hidden from assistive technology.
 */
function CopyIcon(): JSX.Element {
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
    return <span className="text-sm text-text-secondary">{copy.copyEmailError}</span>;
  }
  return null;
}

/**
 * Shows the public email as selectable text with a button that copies it to the clipboard.
 *
 * There is no mail-client link (copy only, by decision). The `role="status"` region is empty
 * from the first render and reserves two lines (`min-h-10`), so the announcement is reliable
 * and the error message never shifts the layout (CL-11, CL-12).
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
        <button type="button" onClick={() => void copyText()} className={COPY_BUTTON_CLASSES}>
          <CopyIcon />
          <span>{buttonLabel}</span>
        </button>
      </div>
      <div role="status" aria-live="polite" className="min-h-10">
        {renderStatusContent(copyStatus, copy)}
      </div>
    </div>
  );
}
