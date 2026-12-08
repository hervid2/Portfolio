import type { AppDictionary } from "@/types/i18n";

/** NF-03, shared by the not-found page and its meta description (spec 005, D-4). */
const NOT_FOUND_MESSAGE = "La página que buscas no existe o se ha movido.";

export const esDictionary: AppDictionary = {
  common: {
    close: "Cerrar",
    loading: "Cargando..."
  },
  nav: {
    home: "Inicio",
    portfolio: "Portafolio",
    about: "Sobre mí",
    contact: "Contacto"
  },
  navbar: {
    menu: "Menú",
    switchToLight: "Cambiar a modo claro",
    switchToDark: "Cambiar a modo oscuro",
    lightModeTitle: "Modo claro",
    darkModeTitle: "Modo oscuro"
  },
  hero: {
    role: "Desarrollador Full Stack",
    stack: "TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS",
    statement:
      "Aplicaciones web a la medida, de punta a punta: pienso como el cliente, decido como ingeniero y sumo IA.",
    ctaPrimary: "Ver mi trabajo",
    ctaSecondary: "Contáctame",
    githubProfileLabel: "Visitar perfil de GitHub",
    linkedinProfileLabel: "Visitar perfil de LinkedIn"
  },
  contactActions: {
    downloadCv: "Descargar CV",
    downloadCvAccessibleName: "Descargar CV (PDF, se abre en una pestaña nueva)",
    copyEmail: "Copiar correo",
    emailCopied: "¡Copiado!",
    emailCopiedAnnouncement: "Correo copiado al portapapeles",
    copyEmailError: "No se pudo copiar. Selecciona el correo para copiarlo."
  },
  portfolio: {
    title: "Mi Portafolio",
    subtitle:
      "Una selección de trabajo para clientes y proyectos personales desplegados en producción.",
    liveDemo: "Demo",
    code: "Código",
    pending: "Enlace pendiente",
    credentialsTitle: "Credenciales de prueba",
    passwordLabel: "Contraseña",
    pendingCredentials: "Pendiente",
    watchDemo: "Ver video demo",
    filterAll: "Todos",
    filterLabel: "Filtrar proyectos por categoría",
    kind: {
      client: "Proyecto de cliente",
      personal: "Proyecto personal",
      personalQualifier: "desplegado"
    },
    coldStartNotice:
      "Aviso: la primera carga puede ser lenta mientras el servidor de la demo se activa.",
    userLabel: "Usuario",
    copyLabel: "Copiar {label}",
    copyFailed: "No se pudo copiar. Selecciona el texto para copiarlo.",
    videoDialogName: "Video demo de {projectTitle}"
  },
  about: {
    title: "Sobre mí",
    bioParagraphOne:
      "Soy Hernán David Cardona, desarrollador Full Stack. Construyo aplicaciones web de punta a punta y me importa lo que viene después del código: pruebas, CI/CD, despliegue y monitoreo.",
    bioParagraphTwo:
      "Un restaurante en Bucaramanga opera a diario con el sistema POS que construí, y llevo mis proyectos personales a producción con los mismos estándares. Uso herramientas de IA todos los días, con una regla: debo entender, explicar y defender cada línea de código que llega a la rama principal.",
    bioParagraphThree:
      "Vivo en Girón, Colombia (UTC-5). Desde hace más de cinco años trabajo a diario en inglés con clientes y equipos de Estados Unidos, en servicio al cliente y logística de carga. Busco roles remotos como desarrollador Full Stack en Estados Unidos, Canadá y LATAM.",
    portraitAlt: "Retrato de Hernán David Cardona",
    skillsTitle: "Mis habilidades"
  },
  contact: {
    title:
      "Abierto a roles remotos como desarrollador Full Stack en Estados Unidos, Canadá y LATAM",
    subtitle: "Vivo en Girón, Colombia (UTC-5). Envíame un mensaje y te responderé pronto.",
    altContactTitle: "Otras formas de conectar",
    nameLabel: "Nombre",
    namePlaceholder: "Tu nombre",
    emailLabel: "Correo",
    emailPlaceholder: "nombre@correo.com",
    messageLabel: "Mensaje",
    messagePlaceholder: "Escribe tu mensaje aquí...",
    sendingLabel: "Enviando...",
    submitLabel: "Enviar mensaje",
    requiredFieldsMessage: "Completa todos los campos antes de enviar.",
    captchaRequiredMessage: "Completa el captcha antes de enviar.",
    successMessage: "Tu mensaje fue enviado correctamente.",
    errorMessage: "No se pudo enviar el mensaje. Intenta nuevamente."
  },
  footer: {
    rights: "Todos los derechos reservados."
  },
  notFound: {
    heading: "Página no encontrada",
    message: NOT_FOUND_MESSAGE,
    homeLink: "Volver al inicio"
  },
  caseStudy: {
    readCaseStudy: "Leer caso de estudio",
    eyebrow: "Caso de estudio",
    problem: "Problema",
    role: "Mi rol",
    decisions: "Decisiones y por qué",
    mistakes: "Errores y cómo los resolví",
    result: "Resultado",
    sources: "Fuentes",
    backToProjects: "Volver a proyectos"
  },
  head: {
    home: {
      title: "Hernán David Cardona | Desarrollador Full Stack",
      description:
        "Desarrollador Full Stack: apps web de punta a punta, con cliente en producción. " +
        "Roles remotos en EE. UU., Canadá y LATAM. Girón, Colombia (UTC-5)."
    },
    notFound: {
      title: "Página no encontrada | Hernán David Cardona",
      description: NOT_FOUND_MESSAGE
    },
    caseStudyFlyworkflow: {
      title: "Caso de estudio de FlyWorkFlow | Hernán David Cardona",
      description:
        "Cómo llevé un frontend con datos de prueba a un producto multi-tenant con Next.js, " +
        "NestJS en AWS Lambda y PostgreSQL, una iteración documentada a la vez."
    },
    caseStudySlicingEdge: {
      title: "Caso de estudio de Slicing Edge | Hernán David Cardona",
      description:
        "Tienda full stack en monorepo para cuchillos de cocina premium: Stripe Checkout, Auth.js " +
        "con Google y un asistente de IA que usa herramientas del servidor."
    }
  }
};
