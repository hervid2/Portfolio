import { describe, expect, it, vi } from "vitest";

import { CV_FILE_NAME, cvUrl } from "@/data/contact";
import {
  checkCvLinks,
  evaluateCvLinkResponse,
  type CvLinkResponse,
  type FetchPage
} from "@/utils/cvLinkCheck";

/**
 * Extracts the Drive file id from a `/file/d/<id>/view` URL, for building fixtures.
 *
 * @param url - A Drive `/view` URL from `data/contact.ts`.
 * @returns The file id.
 */
function idOf(url: string): string {
  return url.split("/file/d/")[1].split("/")[0];
}

/** Expectation for the EN CV, built from the data file. */
const enExpected = { id: idOf(cvUrl.en), fileName: CV_FILE_NAME.en };

/**
 * Builds a Drive `/view` page body with the given file name in its title.
 *
 * @param fileName - The file name Drive shows in the page title.
 * @returns A minimal HTML document.
 */
function drivePage(fileName: string): string {
  return `<html><head><title>${fileName} - Google Drive</title></head><body></body></html>`;
}

/** A healthy EN response: 200 on the `/view` URL with the right title. */
const enPass: CvLinkResponse = {
  status: 200,
  finalUrl: cvUrl.en,
  html: drivePage(CV_FILE_NAME.en)
};

describe("AC-002-14a evaluateCvLinkResponse", () => {
  it("AC-002-14a passes for 200 on the /view URL with the file name in <title>", () => {
    expect(evaluateCvLinkResponse(enPass, enExpected).ok).toBe(true);
  });

  it("AC-002-14a ignores a query string on the final URL", () => {
    const response = { ...enPass, finalUrl: `${cvUrl.en}?usp=sharing` };
    expect(evaluateCvLinkResponse(response, enExpected).ok).toBe(true);
  });

  it("AC-002-14a fails for a 404", () => {
    const response = { ...enPass, status: 404, html: "<title>Not Found</title>" };
    const result = evaluateCvLinkResponse(response, enExpected);
    expect(result.ok).toBe(false);
    expect(result.reason).toContain("404");
  });

  it("AC-002-14a fails when the final URL is a sign-in page on another host", () => {
    const response = {
      status: 200,
      finalUrl: "https://accounts.google.com/v3/signin/identifier?continue=x",
      html: "<title>Sign in - Google Accounts</title>"
    };
    expect(evaluateCvLinkResponse(response, enExpected).ok).toBe(false);
  });

  it("AC-002-14a fails for the /view path on another host", () => {
    const finalUrl = `https://docs.google.com/file/d/${enExpected.id}/view`;
    expect(evaluateCvLinkResponse({ ...enPass, finalUrl }, enExpected).ok).toBe(false);
  });

  it("AC-002-14a fails for a 429 anti-bot page", () => {
    const response = {
      status: 429,
      finalUrl: "https://www.google.com/sorry/index?continue=x",
      html: "<title>Sorry...</title><p>unusual traffic from your computer network</p>"
    };
    expect(evaluateCvLinkResponse(response, enExpected).ok).toBe(false);
  });

  it("AC-002-14a fails for a 200 anti-bot body on the /view URL (no file name in title)", () => {
    const response = { ...enPass, html: "<title>Sorry...</title><p>unusual traffic</p>" };
    expect(evaluateCvLinkResponse(response, enExpected).ok).toBe(false);
  });

  it("AC-002-14a fails when the page shows the other language's file name", () => {
    const response = { ...enPass, html: drivePage(CV_FILE_NAME.es) };
    const result = evaluateCvLinkResponse(response, enExpected);
    expect(result.ok).toBe(false);
    expect(result.reason).toContain(CV_FILE_NAME.en);
  });

  it("AC-002-14a fails when the final URL points to a different file id", () => {
    const response = { ...enPass, finalUrl: cvUrl.es };
    expect(evaluateCvLinkResponse(response, enExpected).ok).toBe(false);
  });

  it("AC-002-14a fails when the file name appears only outside <title>", () => {
    const html = `<title>Google Drive</title><body>${CV_FILE_NAME.en}</body>`;
    expect(evaluateCvLinkResponse({ ...enPass, html }, enExpected).ok).toBe(false);
  });
});

describe("AC-002-14a checkCvLinks", () => {
  it("AC-002-14a fetches exactly cvUrl.en and cvUrl.es from the data file", async () => {
    const fetchPage = vi.fn<FetchPage>(async (url) => ({
      status: 200,
      finalUrl: url,
      html: drivePage(url === cvUrl.en ? CV_FILE_NAME.en : CV_FILE_NAME.es)
    }));
    const results = await checkCvLinks(fetchPage);
    expect(fetchPage.mock.calls.map(([url]) => url)).toEqual([cvUrl.en, cvUrl.es]);
    expect(results.map((result) => [result.language, result.url, result.ok])).toEqual([
      ["en", cvUrl.en, true],
      ["es", cvUrl.es, true]
    ]);
  });

  it("AC-002-14a reports a failure when the EN and ES files are swapped", async () => {
    const fetchPage = vi.fn<FetchPage>(async (url) => ({
      status: 200,
      finalUrl: url,
      html: drivePage(url === cvUrl.en ? CV_FILE_NAME.es : CV_FILE_NAME.en)
    }));
    const results = await checkCvLinks(fetchPage);
    expect(results.map((result) => result.ok)).toEqual([false, false]);
  });
});
