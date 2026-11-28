import type { AppDictionary } from "@/types/i18n";

export const esDictionary: AppDictionary = {
  nav: {
    home: "Inicio",
    portfolio: "Portafolio",
    about: "Sobre mí",
    contact: "Contacto"
  },
  hero: {
    role: "Desarrollador Full Stack",
    stack: "TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS",
    statement:
      "Aplicaciones web a la medida, de punta a punta: pienso como el cliente, decido como ingeniero y sumo IA.",
    ctaPrimary: "Ver mi trabajo",
    ctaSecondary: "Contáctame"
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
      "Aviso: la primera carga puede ser lenta mientras el servidor de la demo se activa."
  },
  about: {
    title: "Sobre mí",
    bioParagraphOne:
      "Soy Hernán David Cardona, desarrollador Full-Stack enfocado en la construcción de aplicaciones web escalables y mantenibles.",
    bioParagraphTwo:
      "Me especializo en React y Node.js, diseñando experiencias de usuario limpias y arquitecturas backend robustas, con la seguridad y el rendimiento como prioridades.",
    bioParagraphThree:
      "Radicado en Colombia y abierto a oportunidades remotas en Estados Unidos y Canadá, me desenvuelvo mejor en entornos colaborativos donde la comunicación, la responsabilidad y la mejora continua impulsan productos de alto impacto.",
    skillsTitle: "Mis habilidades"
  },
  contact: {
    title: "Abierto a oportunidades remotas como Full-Stack Developer en Estados Unidos y Canadá",
    subtitle:
      "Construyamos juntos software escalable y de alta calidad. Envíame un mensaje y te responderé pronto.",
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
  }
};
