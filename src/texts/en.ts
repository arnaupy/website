// Every word of the site in English. The other languages have the same shape (type Texts),
// so the type checker complains if a translation misses something.
export const en = {
  language: 'English',
  title: 'Arnau Pérez, AI and infrastructure',
  intro: 'I lead AI and infrastructure at Eleva AI, where we build agents for physical places.',
  photo: 'Arnau Pérez',
  nav: { menu: 'Main menu', languages: 'Languages', mode: 'Switch between day and night', home: 'Home' },
  write: 'Write to me',
  seeCv: 'See my CV',
  more: 'Learn more about me',

  experience: 'Experience',
  // The newest first. The tree shows the summary, and the CV also shows the details.
  jobs: [
    {
      when: 'December 2026 to now',
      role: 'Founding Head of AI & Infrastructure',
      company: 'Eleva AI',
      summary: 'I lead the AI and the cloud behind our agents for shopping centres, airports and stadiums.',
      details: [
        'I am responsible for agents, integrations, cloud, security, monitoring and cost.',
        'I am the technical owner for our current clients.',
      ],
    },
    {
      when: 'July to December 2026',
      role: 'Founding AI Engineer',
      company: 'Eleva AI',
      summary: 'I built the platform everything runs on.',
      details: ['It includes the core services, the admin tools, the visitor assistant, analytics and MCP servers.'],
    },
    {
      when: 'May 2025 to July 2026',
      role: 'Lead AI Engineer',
      company: 'Applus+ IDIADA',
      summary: 'I led the team behind an AI assistant and an automation platform.',
      details: [],
    },
    {
      when: 'March 2024 to May 2025',
      role: 'AI Engineer',
      company: 'Applus+ IDIADA',
      summary: 'I built document search with language models and published a paper on it.',
      details: [],
    },
  ],

  roots: 'Roots',
  studies: [
    { name: 'Physics', place: 'University of Barcelona', when: '2019 to 2023', details: 'Final thesis on how epidemics spread in networks, graded 9.4 out of 10.' },
    { name: 'AI with Python', place: 'Harvard CS50', when: '2023', details: '' },
    { name: 'Applied Data Science Lab', place: 'WorldQuant University', when: '2023', details: '' },
  ],

  projects: 'Projects',
  projectsMissing: 'The list is not available right now.',
  allProjects: 'See them on GitHub',

  contact: {
    title: 'Write to me',
    intro: 'Use the form or send an email to',
    email: 'Your email',
    message: 'Message',
    send: 'Send',
    sending: 'Sending',
    sent: 'Thank you. Your message has been sent.',
    failed: 'The message could not be sent. Please write to me by email.',
    privacy: 'I only use your email to answer you. This site does not store your message.',
  },

  cv: {
    title: 'CV',
    download: 'Download as PDF',
    place: 'Barcelona',
    studies: 'Education and courses',
    publication: 'Publication',
    publicationWhen: 'December 2024',
    languages: 'Languages',
    languageList: 'Spanish and Catalan (native), English (C1, Cambridge Advanced)',
    also: 'Also',
    alsoText: 'I play the guitar in a band.',
  },

  notFound: 'This page does not exist',
  notFoundHelp: 'Go to the home page',
}

export type Texts = typeof en
