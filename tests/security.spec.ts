import { expect, test } from '@playwright/test'

test('no other site can show this one inside its pages', async ({ request }) => {
  for (const path of ['/', '/es/cv', '/arnau-perez-cv-en.pdf', '/api/place']) {
    const headers = (await request.get(path)).headers()
    expect(headers['content-security-policy'], path).toContain("frame-ancestors 'none'")
    expect(headers['x-frame-options'], path).toBe('DENY')
    expect(headers['x-content-type-options'], path).toBe('nosniff')
  }
})
