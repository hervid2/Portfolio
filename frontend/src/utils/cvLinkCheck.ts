/**
 * CV link check (NFR-013, spec 002 §8.2).
 *
 * Pure pass/fail logic for the Google Drive CV links. The URLs and file names are read by
 * importing `data/contact.ts`, so there is no second copy. The network is injected through
 * `FetchPage`, so unit tests use a fake and only the live runner touches Drive.
 */
import { CV_FILE_NAME, cvUrl } from "@/data/contact";
import type { Language } from "@/types/i18n";

/** What the checker needs from the final response after following redirects. */
export interface CvLinkResponse {
  status: number;
  finalUrl: string;
  html: string;
}

/** The Drive file a CV link must resolve to. */
export interface CvLinkExpectation {
  id: string;
  fileName: string;
}

/** Verdict for one response. */
export interface CvLinkResult {
  ok: boolean;
  reason: string;
}

/** Verdict for one language's CV link, as reported by `checkCvLinks`. */
export interface CvLinkReport extends CvLinkResult {
  language: Language;
  url: string;
}

/** Fetches a page following redirects and returns its final status, URL and body. */
export type FetchPage = (url: string) => Promise<CvLinkResponse>;

const DRIVE_ORIGIN = "https://drive.google.com";
const LANGUAGES: readonly Language[] = ["en", "es"];

/**
 * Extracts the Drive file id from a `https://drive.google.com/file/d/<id>/view` URL.
 *
 * @param url - A Drive `/view` URL.
 * @returns The file id, or `null` when the URL has another shape.
 */
function extractDriveId(url: string): string | null {
  const match = /^https:\/\/drive\.google\.com\/file\/d\/([^/?#]+)\/view(?:[?#].*)?$/.exec(url);
  return match ? match[1] : null;
}

/**
 * Tells whether a final URL is the expected `/view` page, ignoring query string and hash.
 *
 * @param finalUrl - The URL reached after redirects.
 * @param id - The expected Drive file id.
 * @returns `true` when origin and path match exactly.
 */
function isExpectedViewUrl(finalUrl: string, id: string): boolean {
  try {
    const parsed = new URL(finalUrl);
    return parsed.origin === DRIVE_ORIGIN && parsed.pathname === `/file/d/${id}/view`;
  } catch {
    return false;
  }
}

/**
 * Reads the text of the first `<title>` element of an HTML document.
 *
 * @param html - The page body.
 * @returns The title text, or an empty string when there is none.
 */
function readTitle(html: string): string {
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return match ? match[1].trim() : "";
}

/**
 * Applies the spec 002 §8.2 pass condition to one response.
 *
 * @param response - Final status, URL and body after following redirects.
 * @param expected - The Drive file id and file name the link must show.
 * @returns `ok: true` only for 200 on the `/view` URL with the file name in `<title>`.
 */
export function evaluateCvLinkResponse(
  response: CvLinkResponse,
  expected: CvLinkExpectation
): CvLinkResult {
  if (response.status !== 200) {
    return { ok: false, reason: `status ${response.status}, expected 200` };
  }
  if (!isExpectedViewUrl(response.finalUrl, expected.id)) {
    return { ok: false, reason: `final URL ${response.finalUrl} is not the /view page` };
  }
  const title = readTitle(response.html);
  if (!title.includes(expected.fileName)) {
    return { ok: false, reason: `title "${title}" does not contain ${expected.fileName}` };
  }
  return { ok: true, reason: `200, /view, title contains ${expected.fileName}` };
}

/**
 * Fetches a page with the global `fetch`, following redirects.
 *
 * @async
 * @param url - The URL to request.
 * @returns The final status, the final URL and the body text.
 */
export async function defaultFetchPage(url: string): Promise<CvLinkResponse> {
  const response = await fetch(url, { redirect: "follow" });
  return { status: response.status, finalUrl: response.url, html: await response.text() };
}

/**
 * Checks one language's CV link from `data/contact.ts`.
 *
 * @async
 * @param language - The CV language.
 * @param fetchPage - The page fetcher.
 * @returns The report for that language.
 */
async function checkOne(language: Language, fetchPage: FetchPage): Promise<CvLinkReport> {
  const url = cvUrl[language];
  const id = extractDriveId(url);
  if (id === null) {
    return { language, url, ok: false, reason: "data URL is not a Drive /view URL" };
  }
  const response = await fetchPage(url);
  const result = evaluateCvLinkResponse(response, { id, fileName: CV_FILE_NAME[language] });
  return { language, url, ...result };
}

/**
 * Checks the EN and ES CV links read from `data/contact.ts` (spec 002 §8.2).
 *
 * @async
 * @param fetchPage - The page fetcher; the default uses the network.
 * @returns One report per language, EN first.
 */
export async function checkCvLinks(
  fetchPage: FetchPage = defaultFetchPage
): Promise<CvLinkReport[]> {
  const reports: CvLinkReport[] = [];
  for (const language of LANGUAGES) {
    reports.push(await checkOne(language, fetchPage));
  }
  return reports;
}
