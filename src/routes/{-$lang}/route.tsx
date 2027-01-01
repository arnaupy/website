// {-$lang} is an optional part of the address: /cv is English and /es/cv is Spanish.
// This file runs before the pages of the folder, and gives them the texts.
import { createFileRoute, notFound, Outlet } from '@tanstack/react-router'
import { langOf, TEXTS } from '../../texts/index.ts'

export const Route = createFileRoute('/{-$lang}')({
  beforeLoad: ({ params }) => {
    const lang = langOf(params.lang)
    if (!lang) throw notFound()
    return { lang, texts: TEXTS[lang] }
  },
  component: Outlet,
})
