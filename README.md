# Website

My personal home page, which also works as my CV: **[arnauperez.vercel.app](https://arnauperez.vercel.app)**

[![Checks](https://img.shields.io/github/actions/workflow/status/arnaupy/website/ci.yml?branch=main&label=checks&labelColor=1a4447&color=38785c)](https://github.com/arnaupy/website/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-1a4447?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-1a4447?logo=react&logoColor=white)](https://react.dev)
[![TanStack Start](https://img.shields.io/badge/TanStack%20Start-1a4447?logo=tanstack&logoColor=white)](https://tanstack.com/start)
[![Vite](https://img.shields.io/badge/Vite-1a4447?logo=vite&logoColor=white)](https://vite.dev)
[![Vercel](https://img.shields.io/badge/Vercel-1a4447?logo=vercel&logoColor=white)](https://vercel.com)
[![Resend](https://img.shields.io/badge/Resend-1a4447?logo=resend&logoColor=white)](https://resend.com)
[![Biome](https://img.shields.io/badge/Biome-1a4447?logo=biome&logoColor=white)](https://biomejs.dev)
[![Playwright](https://img.shields.io/badge/Playwright-1a4447)](https://playwright.dev)

<a href="https://arnauperez.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-night.webp">
    <img src="docs/screenshot-day.webp" alt="Four moments of the page: my name and photo, my projects as new shoots above a tree, a job on a branch, and my studies in the roots beside the contact form">
  </picture>
</a>

My story is a tree that grows as you scroll down, and folds back as you scroll up:

- **New shoots:** the projects I pin on GitHub, updated by themselves.
- **Branches:** my jobs, from today at the top to the first one.
- **Roots:** my studies.
- **Under the ground:** a form to write to me.

It is white by day and starry by night, in English, Spanish and Catalan. The [CV](https://arnauperez.vercel.app/cv) has its own page, and a PDF in each language. Everything can be read without animation, with the keyboard and with a screen reader.

## How it is made

| Part | Made with |
|---|---|
| Site | TypeScript, React and [TanStack Start](https://tanstack.com/start) |
| Tree and landscape | SVG drawn by the code in `src/tree/`, without an animation library |
| Messages of the form | [Resend](https://resend.com) |
| Hosting and visit counter | [Vercel](https://vercel.com) |
| Checks | Biome, TypeScript and Playwright, on GitHub Actions |

## Run it

You need Node.js 24 or newer.

```sh
npm install
npm run dev
```

It works without any configuration, except the list of projects and the contact form. For those, copy `.env.example` to `.env` and fill it in.

| Command | What it does |
|---|---|
| `npm run dev` | The site on your computer, updated while you edit |
| `npm run build` | The version for the internet |
| `npm run lint`, `npm run typecheck` | Look for mistakes without running anything |
| `npm run build && npm test` | The browser tests (once before: `npx playwright install chromium`) |
| `npm run pdf` | Makes the PDFs of the CV again, after changing its texts |

## Where things are

| Place | What |
|---|---|
| `src/texts/` | The words of the site, one file for each language |
| `src/skills.ts`, `src/links.ts` | The tools in the CV, and the links and logos |
| `src/routes/{-$lang}/` | The pages. `{-$lang}` is the optional language in the address |
| `src/tree/` | The landscape, the tree and the squirrel, and how they move |
| `src/tour.ts` | The page that goes down by itself |
| `src/sky/` | The constellations over the city of each visitor, by night |
| `src/server/` | The projects pinned on GitHub, the contact form, and where a visitor is |
| `src/styles.css` | Sizes and colours, by day and by night |
| `docs/adr/` | Why some things are the way they are |

- **Add a language:** copy `src/texts/en.ts`, translate it, add it to `src/texts/index.ts` and run `npm run pdf`.
- **Choose the projects:** pin them on the GitHub profile. The site follows within about an hour.

## Publish it

| Branch | What it is |
|---|---|
| `develop` | The next version. Every change goes here first, and Vercel makes a private copy to try it |
| `main` | What is online. Vercel publishes every change that arrives here |

To publish, open a pull request from `develop` to `main` and merge it with a merge commit. GitHub only allows it when all the checks pass.

## License

The code has the MIT license. My photo, texts, drawings and the screenshots are not included: see [LICENSE](LICENSE). The logos in `public/logos` belong to their universities. The stars come from [d3-celestial](https://github.com/ofrohn/d3-celestial), with its own [license](src/sky/LICENSE-stars.txt).
