import type { AppDictionary } from "@/types/i18n";

/** NF-03, shared by the not-found page and its meta description (spec 005, D-4). */
const NOT_FOUND_MESSAGE = "The page you’re looking for doesn’t exist or has moved.";

export const enDictionary: AppDictionary = {
  common: {
    close: "Close",
    loading: "Loading..."
  },
  nav: {
    home: "Home",
    portfolio: "Portfolio",
    about: "About Me",
    contact: "Get in Touch"
  },
  navbar: {
    menu: "Menu",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    lightModeTitle: "Light mode",
    darkModeTitle: "Dark mode"
  },
  hero: {
    role: "Full Stack Developer",
    stack: "TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS",
    statement:
      "Custom web apps, end to end: I think like the client, decide like an engineer and add AI where it pays off.",
    ctaPrimary: "View My Work",
    ctaSecondary: "Get in Touch",
    githubProfileLabel: "Visit GitHub profile",
    linkedinProfileLabel: "Visit LinkedIn profile"
  },
  contactActions: {
    downloadCv: "Download CV",
    downloadCvAccessibleName: "Download CV (PDF, opens in a new tab)",
    copyEmail: "Copy email",
    emailCopied: "Copied!",
    emailCopiedAnnouncement: "Email copied to the clipboard",
    copyEmailError: "Couldn't copy. Select the email to copy it."
  },
  portfolio: {
    title: "My Portfolio",
    subtitle: "A selection of client work and personal projects deployed to production.",
    liveDemo: "Live Demo",
    code: "Code",
    pending: "Link pending",
    credentialsTitle: "Demo Credentials",
    passwordLabel: "Password",
    pendingCredentials: "Pending",
    watchDemo: "Watch Demo Video",
    filterAll: "All",
    filterLabel: "Filter projects by category",
    kind: {
      client: "Client project",
      personal: "Personal project",
      personalQualifier: "deployed"
    },
    coldStartNotice: "Heads-up: the first load may be slow while the demo server wakes up.",
    userLabel: "User",
    copyLabel: "Copy {label}",
    copyFailed: "Couldn't copy. Select the text to copy it.",
    videoDialogName: "{projectTitle} demo video"
  },
  about: {
    title: "About Me",
    bioParagraphOne:
      "I’m Hernán David Cardona, a Full Stack Developer. I build web applications end to end, and I care about what comes after the code: tests, CI/CD, deployment and monitoring.",
    bioParagraphTwo:
      "A restaurant in Bucaramanga runs its daily operations on the point-of-sale system I built, and I take my personal projects to production with the same standards. I use AI-assisted tools every day, with one rule: I need to understand, explain and defend every line of code that reaches the main branch.",
    bioParagraphThree:
      "I’m based in Girón, Colombia (UTC-5). For more than five years I’ve worked in English every day with US clients and teams, in customer service and freight logistics. I’m open to remote Full Stack roles in the US, Canada and LATAM.",
    portraitAlt: "Portrait of Hernán David Cardona",
    skillsTitle: "My Skills"
  },
  contact: {
    title: "Open to Remote Full Stack Roles in the US, Canada and LATAM",
    subtitle:
      "Based in Girón, Colombia (UTC-5). Feel free to reach out, and I’ll respond as soon as possible.",
    altContactTitle: "Other ways to connect",
    nameLabel: "Name",
    namePlaceholder: "Your name",
    emailLabel: "Email",
    emailPlaceholder: "name@email.com",
    messageLabel: "Message",
    messagePlaceholder: "Write your message here...",
    sendingLabel: "Sending...",
    submitLabel: "Send Message",
    requiredFieldsMessage: "Please complete all fields before sending.",
    captchaRequiredMessage: "Please complete the captcha before sending.",
    successMessage: "Your message has been sent successfully.",
    errorMessage: "Could not send the message. Please try again."
  },
  footer: {
    rights: "All rights reserved."
  },
  notFound: {
    heading: "Page not found",
    message: NOT_FOUND_MESSAGE,
    homeLink: "Back to home"
  },
  caseStudy: {
    readCaseStudy: "Read case study",
    eyebrow: "Case study",
    problem: "Problem",
    role: "My role",
    decisions: "Decisions and why",
    mistakes: "Mistakes and how I solved them",
    result: "Result",
    sources: "Sources",
    backToProjects: "Back to projects"
  },
  head: {
    home: {
      title: "Hernán David Cardona | Full Stack Developer",
      description:
        "Full Stack Developer building web apps end to end, with client work in production. " +
        "Open to remote roles in the US, Canada and LATAM. Girón, Colombia (UTC-5)."
    },
    notFound: {
      title: "Page not found | Hernán David Cardona",
      description: NOT_FOUND_MESSAGE
    },
    caseStudyFlyworkflow: {
      title: "FlyWorkFlow case study | Hernán David Cardona",
      description:
        "How I took a mock-data frontend to a multi-tenant product on Next.js, NestJS on AWS " +
        "Lambda and PostgreSQL, one documented iteration at a time."
    },
    caseStudySlicingEdge: {
      title: "Slicing Edge case study | Hernán David Cardona",
      description:
        "A full stack monorepo store for premium kitchen knives: Stripe Checkout, Auth.js with " +
        "Google, and an AI assistant that calls server-side tools."
    }
  }
};
