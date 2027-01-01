import type { Texts } from './en.ts'

export const ca: Texts = {
  language: 'Català',
  title: 'Arnau Pérez, IA i infraestructura',
  intro: 'Dirigeixo la IA i la infraestructura a Eleva AI, on creem agents per a espais físics.',
  photo: 'Arnau Pérez',
  nav: { menu: 'Menú principal', languages: 'Idiomes', mode: 'Canviar entre dia i nit', home: 'Inici' },
  write: 'Escriu-me',
  seeCv: 'Veure el meu CV',
  more: 'Més sobre mi',

  experience: 'Experiència',
  jobs: [
    {
      when: 'Desembre de 2026 fins avui',
      role: 'Founding Head of AI & Infrastructure',
      company: 'Eleva AI',
      summary: 'Dirigeixo la IA i el núvol que hi ha darrere dels nostres agents per a centres comercials, aeroports i estadis.',
      details: [
        'Soc responsable dels agents, les integracions, el núvol, la seguretat, el monitoratge i els costos.',
        'Soc el responsable tècnic dels nostres clients actuals.',
      ],
    },
    {
      when: 'De juliol a desembre de 2026',
      role: 'Founding AI Engineer',
      company: 'Eleva AI',
      summary: 'Vaig construir la plataforma sobre la qual funciona tot.',
      details: ["Inclou els serveis centrals, les eines d'administració, l'assistent per a visitants, l'analítica i els servidors MCP."],
    },
    {
      when: 'De maig de 2025 a juliol de 2026',
      role: 'Lead AI Engineer',
      company: 'Applus+ IDIADA',
      summary: "Vaig liderar l'equip que va crear un assistent d'IA i una plataforma d'automatització.",
      details: [],
    },
    {
      when: 'De març de 2024 a maig de 2025',
      role: 'AI Engineer',
      company: 'Applus+ IDIADA',
      summary: 'Vaig crear un cercador de documents amb models de llenguatge i en vaig publicar un article.',
      details: [],
    },
  ],

  roots: 'Arrels',
  studies: [
    { name: 'Física', place: 'Universitat de Barcelona', when: '2019 a 2023', details: 'Treball final sobre com es propaguen les epidèmies en xarxes, amb una nota de 9,4 sobre 10.' },
    { name: 'IA amb Python', place: 'Harvard CS50', when: '2023', details: '' },
    { name: 'Applied Data Science Lab', place: 'WorldQuant University', when: '2023', details: '' },
  ],

  projects: 'Projectes',
  projectsMissing: 'La llista no està disponible en aquest moment.',
  allProjects: "Veure'ls a GitHub",

  contact: {
    title: 'Escriu-me',
    intro: 'Fes servir el formulari o envia un correu a',
    email: 'El teu correu',
    message: 'Missatge',
    send: 'Enviar',
    sending: 'Enviant',
    sent: "Gràcies. El teu missatge s'ha enviat.",
    failed: "No s'ha pogut enviar el missatge. Escriu-me per correu, si us plau.",
    privacy: 'Només faig servir el teu correu per respondre\'t. Aquest web no desa el teu missatge.',
  },

  cv: {
    title: 'CV',
    download: 'Descarregar en PDF',
    place: 'Barcelona',
    studies: 'Estudis i cursos',
    publication: 'Publicació',
    publicationWhen: 'Desembre de 2024',
    languages: 'Idiomes',
    languageList: 'Castellà i català (natiu), anglès (C1, Cambridge Advanced)',
    also: 'A més',
    alsoText: 'Toco la guitarra en un grup.',
  },

  notFound: 'Aquesta pàgina no existeix',
  notFoundHelp: "Anar a la pàgina d'inici",
}
