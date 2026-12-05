import { useCopyToClipboard, type CopyStatus } from "@/hooks/useCopyToClipboard";
import type { AppDictionary } from "@/types/i18n";

interface CredentialRowProps {
  label: string;
  value: string;
  dictionary: AppDictionary;
}

/**
 * Classes for the full field label in the row gutter. `w-20` fits the longest label
 * ("Contraseña") at 360 px without truncation (OQ-004-11 (b)).
 */
const LABEL_CLASSES =
  "w-20 flex-shrink-0 text-[10px] font-semibold uppercase tracking-wide text-text-secondary/50";

/**
 * Classes for the credential value box. `break-all` wraps long values in the narrower box the
 * `w-20` gutter leaves at 360 px (no horizontal scroll); `select-all` backs the K-05 hint.
 */
const VALUE_CLASSES =
  "min-w-0 flex-1 select-all break-all rounded bg-surface-card px-2 py-1.5 text-xs " +
  "text-text-secondary";

/** Classes for the copy-to-clipboard button. */
const COPY_BUTTON_CLASSES =
  "flex-shrink-0 rounded-md p-1.5 text-text-secondary transition-colors " +
  "hover:bg-surface-card hover:text-accent-cyan";

/**
 * Renders the copy button icon: a check mark while confirmed, a copy glyph otherwise.
 *
 * @param isCopied - Whether this row is showing copy confirmation.
 * @returns Inline SVG icon.
 */
function renderCopyIcon(isCopied: boolean): JSX.Element {
  if (isCopied) {
    return (
      <svg
        className="h-3.5 w-3.5 text-green-400"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }

  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

/**
 * Renders the content of the row status region: nothing while idle, a screen-reader-only
 * K-04 announcement on success, and the visible K-05 message on failure (DEBT-026).
 *
 * @param copyStatus - The current copy state of this row.
 * @param dictionary - Active dictionary for the copied and failure strings.
 * @returns The status content, or `null` while idle.
 */
function renderStatusContent(
  copyStatus: CopyStatus,
  dictionary: AppDictionary
): JSX.Element | null {
  if (copyStatus === "copied") {
    return <span className="sr-only">{dictionary.contactActions.emailCopied}</span>;
  }
  if (copyStatus === "error") {
    return <span className="text-text-secondary">{dictionary.portfolio.copyFailed}</span>;
  }
  return null;
}

/**
 * Renders one credential value with a copy-to-clipboard control and its status region.
 *
 * The copy goes through `useCopyToClipboard`, which never rejects, so a denied clipboard shows
 * K-05 instead of an unhandled rejection. The `aria-live="polite"` region is present from the
 * first render so the announcement is reliable.
 *
 * @param label - Field label, shown in full in the gutter (K-02 or the password label).
 * @param value - Credential value to display and copy.
 * @param dictionary - Active dictionary for the copy name (K-03) and status (K-04, K-05).
 * @returns Credential row element.
 */
export function CredentialRow({ label, value, dictionary }: CredentialRowProps): JSX.Element {
  const { copyStatus, copyText } = useCopyToClipboard(value);
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className={LABEL_CLASSES}>{label}</span>
        <code className={VALUE_CLASSES}>{value}</code>
        <button
          type="button"
          onClick={() => void copyText()}
          className={COPY_BUTTON_CLASSES}
          aria-label={dictionary.portfolio.copyLabel.replace("{label}", label)}
        >
          {renderCopyIcon(copyStatus === "copied")}
        </button>
      </div>
      <p aria-live="polite" className="text-[11px]">
        {renderStatusContent(copyStatus, dictionary)}
      </p>
    </div>
  );
}
