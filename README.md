# website

My personal home page, which also works as my CV. My experience is a tree that grows as you scroll down.

Made with TypeScript, React and [TanStack Start](https://tanstack.com/start), and hosted on Vercel.

## Run it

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
| `src/texts/` | Every word of the site, one file for each language |
| `src/routes/{-$lang}/` | The pages. `{-$lang}` is the optional language in the address |
| `src/tree/` | The landscape and the tree, and how they grow |
| `src/server/` | The projects pinned on GitHub, and the contact form |
| `src/styles.css` | Sizes and colours, by day and by night |

- **Add a language:** copy `src/texts/en.ts`, translate it, add it to `src/texts/index.ts` and run `npm run pdf`.
- **Choose the projects:** pin them on the GitHub profile. The site follows within about an hour.

## Publish it

A change in `main` is checked, but not published. To put it online, create a version tag:

```sh
git switch main && git pull
git tag v1.2.0
git push origin v1.2.0
```

GitHub runs all the checks again and, if they pass, publishes the site on Vercel.

## License

The code has the MIT license. My photo, texts and drawings are not included: see [LICENSE](LICENSE). The logos in `public/logos` belong to their universities.
