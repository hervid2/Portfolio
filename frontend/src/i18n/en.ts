import type { AppDictionary } from "@/types/i18n";

export const enDictionary: AppDictionary = {
  nav: {
    home: "Home",
    portfolio: "Portfolio",
    about: "About Me",
    contact: "Get in Touch"
  },
  hero: {
    role: "Full Stack Developer",
    stack: "TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS",
    statement:
      "Custom web apps, end to end: I think like the client, decide like an engineer and add AI where it pays off.",
    ctaPrimary: "View My Work",
    ctaSecondary: "Get in Touch"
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
    coldStartNotice: "Heads-up: the first load may be slow while the demo server wakes up."
  },
  about: {
    title: "About Me",
    bioParagraphOne:
      "I’m Hernán David Cardona, a Full-Stack Developer focused on building scalable and maintainable web applications.",
    bioParagraphTwo:
      "I specialize in React and Node.js, designing clean user experiences and robust backend architectures with security and performance in mind.",
    bioParagraphThree:
      "Based in Colombia and open to remote opportunities across the U.S. and Canada, I thrive in collaborative environments where communication, ownership, and continuous improvement drive impactful products.",
    skillsTitle: "My Skills"
  },
  contact: {
    title: "Open to Remote Full-Stack Opportunities in the U.S. & Canada",
    subtitle:
      "Let’s build scalable, high-quality software together. Feel free to reach out, and I’ll respond as soon as possible.",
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
  }
};
