// Every word of the site in English. The other languages have the same shape (type Texts),
// so the type checker complains if a translation misses something.
export const en = {
  language: 'English',
  // For search engines and the previews of shared links. The page does not show them.
  locale: 'en_GB',
  title: 'Arnau Pérez · Head of AI & Infrastructure at Eleva AI',
  description: 'I build AI agents for shopping centres, airports and stadiums. See my projects, my CV and my published research.',
  intro: 'I lead AI and infrastructure at Eleva AI, where we build agents for physical places.',
  photo: 'Arnau Pérez',
  nav: { menu: 'Main menu', languages: 'Languages', mode: 'Switch between day and night', home: 'Home' },
  write: 'Write to me',
  seeCv: 'See my CV',
  more: 'Learn more about me',

  experience: 'Experience',
  // The newest first. The tree shows `summary`. The CV shows the rest, as on LinkedIn: what the company is (only in my
  // newest job there), what I did in one sentence, and each part of it. The tools are in skills.ts.
  jobs: [
    {
      when: 'December 2026 to now',
      role: 'Founding Head of AI & Infrastructure',
      company: 'Eleva AI',
      summary: 'I lead AI and infrastructure for our agents in shopping centres, airports and stadiums. I am also the technical owner for our clients, from presale to production.',
      about: 'Eleva AI is building the Agent OS for physical venues: the AI layer that powers visitor experience, marketing, operations and asset management for shopping centres, retail spaces, airports and stadiums.',
      lead: 'I lead AI and infrastructure, and I am the technical owner for our current clients.',
      did: [
        ['AI', 'the agents behind our visitor assistants and internal tools, from models and orchestration to guardrails and evaluation.'],
        ['Integrations', "connecting our agents to each venue's systems and live data, including websites, maps and CRMs."],
        ['Infrastructure', 'the cloud environment everything runs on, built to scale across venues and countries.'],
        ['Security and monitoring', 'protecting client data, and catching problems before visitors notice them.'],
        ['Cost', 'keeping AI and cloud spend under control as usage grows.'],
        ['Clients', 'technical contact from presale through production.'],
      ],
    },
    {
      when: 'July to December 2026',
      role: 'Founding AI Engineer',
      company: 'Eleva AI',
      summary: 'I built the platform behind every venue: its core, the suite where venue teams manage it, and the visitor assistant that thousands of people use every day.',
      about: '',
      lead: 'I built the platform everything runs on.',
      did: [
        ['Multitenant core', 'microservices, APIs and a data model that serve every venue from a single platform.'],
        ['Admin suite', 'where venue teams manage content, campaigns, integrations and AI configuration.'],
        ['Visitor assistant', 'the chat widget on client websites, used by thousands of visitors every day.'],
        ['Data and intelligence', 'the analytics and automated reports that turn conversations into operational and business decisions.'],
        ['AI tooling and infrastructure', 'MCP servers that feed live venue data to our agents, plus CI/CD and cloud operations end to end.'],
      ],
    },
    {
      when: 'May 2025 to July 2026',
      role: 'Lead AI Engineer',
      company: 'Applus+ IDIADA',
      summary: 'I led the team that built an AI assistant that answers in real time, and a platform that automates business processes with AI.',
      about: 'Applus+ IDIADA is a global leader in engineering, testing and homologation for the automotive industry.',
      lead: 'I led the team building an AI assistant and an AI automation platform for the organization.',
      did: [
        ['Core architecture', 'microservices, APIs and a data model behind both the assistant and the automation platform.'],
        ['Assistant', 'the conversational AI product that handles user interactions and answers in real time.'],
        ['Automation platform', 'the layer that orchestrates AI workflows and automates business processes.'],
        ['AI infrastructure', 'agent orchestration, CI/CD and cloud operations end to end.'],
      ],
    },
    {
      when: 'March 2024 to May 2025',
      role: 'AI Engineer',
      company: 'Applus+ IDIADA',
      summary: 'I built systems that read and search large sets of documents with language models, and published a paper on how to split them by their structure.',
      about: '',
      lead: 'I built document processing and document search with language models.',
      did: [
        ['Document processing', 'ETL pipelines and language models that read and structure large sets of documents automatically.'],
        ['Research', 'a published paper on using language models to split documents by their structure, with OpenSearch to store the pieces.'],
        ['Agentic search', 'I extended that work into a platform where agents index and search documents (agentic RAG).'],
      ],
    },
  ],
  paper: 'Read the paper on arXiv',

  roots: 'Roots',
  studies: [
    { name: 'Physics', place: 'University of Barcelona', when: '2019 to 2023', details: 'I gained a deep knowledge of mathematics, programming and the scientific approach to real problems. Final thesis: Covid-like epidemic spreading on networks, graded 9.4 out of 10.' },
    { name: 'AI with Python', place: 'Harvard CS50', when: '2023', details: 'Certificate from November 2023. I trained a neural network in TensorFlow that recognises traffic signs.' },
    { name: 'Applied Data Science Lab', place: 'WorldQuant University', when: '2023', details: 'Certificate from February 2023. Data projects with Python, Matplotlib and Plotly.' },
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
    limited: 'You have sent several messages in a short time. Please try again in 10 minutes, or write to me by email.',
    privacy: 'I only use your email to answer you. This site does not store your message.',
  },

  cv: {
    title: 'CV',
    description: 'CV of Arnau Pérez: AI agents in production, from the models to the cloud. Eleva AI, Applus+ IDIADA, published research and a degree in physics.',
    download: 'Download as PDF',
    place: 'Barcelona',
    about: 'I design, build and run AI agents in production, from the models to the cloud under them. Before Eleva AI I led AI engineering at Applus+ IDIADA, where I also published research on document search. My background is in physics.',
    tools: 'Tools',
    skills: 'Skills',
    skillGroups: ['AI agents and language models', 'Languages and frameworks', 'Databases and search', 'Cloud and operations', 'Data science'],
    studies: 'Education and courses',
    publication: 'Publication',
    publicationWhen: 'December 2024',
    publicationText: 'It describes how to prepare documents for search by letting a language model read their structure.',
    languages: 'Languages',
    languageList: 'Spanish and Catalan (native), English (C1, Cambridge Advanced), French (basic), Mandarin Chinese (I have started learning it)',
    also: 'Also',
    alsoText: 'I play the guitar in a band.',
  },

  notFound: 'This page does not exist',
  notFoundHelp: 'Go to the home page',
}

export type Texts = typeof en
