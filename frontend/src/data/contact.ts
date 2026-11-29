import type { Language } from "@/types/i18n";

/** Public contact address shown as text with a copy button; equals the profile README (BR-006). */
export const PUBLIC_EMAIL = "hdcardonab@gmail.com";

/** Google Drive `/view` URL of the CV for each language (BR-005). */
export const cvUrl: Record<Language, string> = {
  en: "https://drive.google.com/file/d/1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view",
  es: "https://drive.google.com/file/d/1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view"
};

/** CV file name per language (BR-005); used by the CV link check to verify the page title. */
export const CV_FILE_NAME: Record<Language, string> = {
  en: "Hernan_Cardona_CV_EN_ATS.pdf",
  es: "Hernan_Cardona_CV_ES_ATS.pdf"
};
