import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const PRODUCT = `/products/${readdirSync(join('dist', 'products'))[0]}`

// Metadata separators are a dot icon (MetaLine), never the middle-dot character.
for (const path of ['/', '/catalog', PRODUCT, '/search?q=anillo']) {
  test(`no "·" on ${path}`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    expect(await page.locator('body').innerText()).not.toContain('·')
  })
}
