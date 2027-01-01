import type { Texts } from './en.ts'

export const es: Texts = {
  language: 'Español',
  title: 'Arnau Pérez, IA e infraestructura',
  intro: 'Dirijo la IA y la infraestructura en Eleva AI, donde creamos agentes para espacios físicos.',
  photo: 'Arnau Pérez',
  nav: { menu: 'Menú principal', languages: 'Idiomas', mode: 'Cambiar entre día y noche', home: 'Inicio' },
  write: 'Escríbeme',
  seeCv: 'Ver mi CV',
  more: 'Más sobre mí',

  experience: 'Experiencia',
  jobs: [
    {
      when: 'Diciembre de 2026 hasta hoy',
      role: 'Founding Head of AI & Infrastructure',
      company: 'Eleva AI',
      summary: 'Dirijo la IA y la nube que hay detrás de nuestros agentes para centros comerciales, aeropuertos y estadios.',
      details: [
        'Soy responsable de los agentes, las integraciones, la nube, la seguridad, la monitorización y los costes.',
        'Soy el responsable técnico de nuestros clientes actuales.',
      ],
    },
    {
      when: 'De julio a diciembre de 2026',
      role: 'Founding AI Engineer',
      company: 'Eleva AI',
      summary: 'Construí la plataforma sobre la que funciona todo.',
      details: ['Incluye los servicios centrales, las herramientas de administración, el asistente para visitantes, la analítica y los servidores MCP.'],
    },
    {
      when: 'De mayo de 2025 a julio de 2026',
      role: 'Lead AI Engineer',
      company: 'Applus+ IDIADA',
      summary: 'Lideré el equipo que creó un asistente de IA y una plataforma de automatización.',
      details: [],
    },
    {
      when: 'De marzo de 2024 a mayo de 2025',
      role: 'AI Engineer',
      company: 'Applus+ IDIADA',
      summary: 'Creé un buscador de documentos con modelos de lenguaje y publiqué un artículo sobre ello.',
      details: [],
    },
  ],

  roots: 'Raíces',
  studies: [
    { name: 'Física', place: 'Universidad de Barcelona', when: '2019 a 2023', details: 'Trabajo final sobre cómo se propagan las epidemias en redes, con una nota de 9,4 sobre 10.' },
    { name: 'IA con Python', place: 'Harvard CS50', when: '2023', details: '' },
    { name: 'Applied Data Science Lab', place: 'WorldQuant University', when: '2023', details: '' },
  ],

  projects: 'Proyectos',
  projectsMissing: 'La lista no está disponible en este momento.',
  allProjects: 'Verlos en GitHub',

  contact: {
    title: 'Escríbeme',
    intro: 'Usa el formulario o envía un correo a',
    email: 'Tu correo',
    message: 'Mensaje',
    send: 'Enviar',
    sending: 'Enviando',
    sent: 'Gracias. Tu mensaje se ha enviado.',
    failed: 'No se ha podido enviar el mensaje. Escríbeme por correo, por favor.',
    privacy: 'Solo uso tu correo para responderte. Esta web no guarda tu mensaje.',
  },

  cv: {
    title: 'CV',
    download: 'Descargar en PDF',
    place: 'Barcelona',
    studies: 'Estudios y cursos',
    publication: 'Publicación',
    publicationWhen: 'Diciembre de 2024',
    languages: 'Idiomas',
    languageList: 'Español y catalán (nativo), inglés (C1, Cambridge Advanced)',
    also: 'Además',
    alsoText: 'Toco la guitarra en un grupo.',
  },

  notFound: 'Esta página no existe',
  notFoundHelp: 'Ir a la página de inicio',
}
