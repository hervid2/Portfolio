import type { AppRouteId } from "@/data/routes";

export type Language = "en" | "es";

export interface AppDictionary {
  common: {
    close: string;
    loading: string;
  };
  nav: {
    home: string;
    portfolio: string;
    about: string;
    contact: string;
  };
  navbar: {
    menu: string;
    switchToLight: string;
    switchToDark: string;
    lightModeTitle: string;
    darkModeTitle: string;
  };
  hero: {
    role: string;
    stack: string;
    statement: string;
    ctaPrimary: string;
    ctaSecondary: string;
    githubProfileLabel: string;
    linkedinProfileLabel: string;
  };
  contactActions: {
    downloadCv: string;
    downloadCvAccessibleName: string;
    copyEmail: string;
    emailCopied: string;
    emailCopiedAnnouncement: string;
    copyEmailError: string;
  };
  portfolio: {
    title: string;
    subtitle: string;
    liveDemo: string;
    code: string;
    pending: string;
    credentialsTitle: string;
    passwordLabel: string;
    pendingCredentials: string;
    watchDemo: string;
    filterAll: string;
    filterLabel: string;
    kind: {
      client: string;
      personal: string;
      personalQualifier: string;
    };
    coldStartNotice: string;
    userLabel: string;
    copyLabel: string;
    copyFailed: string;
    videoDialogName: string;
  };
  about: {
    title: string;
    bioParagraphOne: string;
    bioParagraphTwo: string;
    bioParagraphThree: string;
    portraitAlt: string;
    skillsTitle: string;
  };
  contact: {
    title: string;
    subtitle: string;
    altContactTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendingLabel: string;
    submitLabel: string;
    requiredFieldsMessage: string;
    captchaRequiredMessage: string;
    successMessage: string;
    errorMessage: string;
  };
  footer: {
    rights: string;
  };
  notFound: {
    heading: string;
    message: string;
    homeLink: string;
  };
  /** Case study link and page labels: CS-01, CS-09, CS-02 … CS-08 (spec 006 §7). */
  caseStudy: {
    readCaseStudy: string;
    eyebrow: string;
    problem: string;
    role: string;
    decisions: string;
    mistakes: string;
    result: string;
    sources: string;
    backToProjects: string;
  };
  /** `<title>` and meta description of each pre-rendered route (spec 005, CL-10). */
  head: Record<AppRouteId, { title: string; description: string }>;
}
