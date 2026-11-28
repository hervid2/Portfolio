import { describe, expect, it } from "vitest";

import { CV_FILE_NAME, cvUrl, PUBLIC_EMAIL } from "@/data/contact";

/** BR-005 CV URLs by language, copied verbatim from spec 002 §5. */
const BR_005_CV_URL = {
  en: "https://drive.google.com/file/d/1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view",
  es: "https://drive.google.com/file/d/1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view"
} as const;

/** BR-005 CV file names by language, copied verbatim from spec 002 §5. */
const BR_005_CV_FILE_NAME = {
  en: "Hernan_Cardona_CV_EN_ATS.pdf",
  es: "Hernan_Cardona_CV_ES_ATS.pdf"
} as const;

describe("AC-002-04 cvUrl", () => {
  it("AC-002-04 cvUrl.en equals the BR-005 EN URL exactly", () => {
    expect(cvUrl.en).toBe(BR_005_CV_URL.en);
  });

  it("AC-002-04 cvUrl.es equals the BR-005 ES URL exactly", () => {
    expect(cvUrl.es).toBe(BR_005_CV_URL.es);
  });

  it("AC-002-04 cvUrl has exactly the en and es keys", () => {
    expect(Object.keys(cvUrl).sort()).toEqual(["en", "es"]);
  });

  it("AC-002-04 CV_FILE_NAME matches the BR-005 file name per language", () => {
    expect(CV_FILE_NAME).toEqual(BR_005_CV_FILE_NAME);
  });
});

describe("AC-002-12 PUBLIC_EMAIL", () => {
  it("AC-002-12 PUBLIC_EMAIL equals the profile README address (BR-006)", () => {
    expect(PUBLIC_EMAIL).toBe("hdcardonab@gmail.com");
  });
});
