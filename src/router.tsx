import { createRouter } from '@tanstack/react-router'
// Written by TanStack from the files in routes/. Do not edit it by hand.
import { routeTree } from './routeTree.gen'

export const getRouter = () => createRouter({ routeTree, scrollRestoration: true })

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
