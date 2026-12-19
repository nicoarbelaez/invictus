import { expect, test } from '@playwright/test'

// The dist is built at the current date; Christmas runs Dec 1 to Jan 6 (or force it with SEASON=christmas at build).
test.describe('christmas season', () => {
  test('marks the page and shows an inert snow canvas', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-season', 'christmas')
    const canvas = page.locator('[data-snow-canvas]')
    await expect(canvas).toHaveAttribute('aria-hidden', 'true')
    await expect(canvas).toHaveCSS('pointer-events', 'none')
    await expect(canvas).toBeVisible()
  })

  test('the footer preferences dialog turns the snow off and remembers it', async ({ page }) => {
    await page.goto('/')
    const canvas = page.locator('[data-snow-canvas]')
    await expect(canvas).toBeVisible()

    const trigger = page.getByRole('button', { name: 'Preferencias' })
    await trigger.scrollIntoViewIfNeeded()
    await expect(async () => {
      await trigger.click()
      await expect(page.getByRole('dialog', { name: 'Preferencias' })).toBeVisible({
        timeout: 1000,
      })
    }).toPass()

    const snow = page.getByRole('switch', { name: /Nieve/ })
    await expect(snow).toBeChecked()
    await snow.click()
    await expect(canvas).toBeHidden()

    const stored = await page.evaluate(() => localStorage.getItem('invictus-preferences'))
    expect(JSON.parse(stored!).state.values).toEqual({ snow: false })

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-season', 'christmas')
    await page.waitForTimeout(800)
    await expect(canvas).toBeHidden()
  })

  test('no running snow under reduced motion', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('http://localhost:4322/')
    await page.waitForTimeout(800)
    await expect(page.locator('[data-snow-canvas]')).toBeHidden()
    await context.close()
  })
})

test.describe('christmas brand assets', () => {
  const CHRISTMAS = /^\/seasons\/christmas\/.+-christmas-v\d+\.(svg|png)$/

  test('footer logos, reel avatars and favicons use the versioned wolf with the hat', async ({
    page,
    request,
  }) => {
    await page.goto('/')
    const srcs = async (selector: string) =>
      page.locator(selector).evaluateAll((els) => els.map((e) => e.getAttribute('src') ?? ''))
    const hrefs = async (selector: string) =>
      page.locator(selector).evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? ''))

    const footerLogos = await srcs('[data-site-footer] a[href="/"] img')
    expect(footerLogos).toHaveLength(2)
    expect(footerLogos.some((s) => s.includes('oscuro'))).toBe(true)
    const profile = await srcs('img[data-light-plate]')
    const reelAvatars = await srcs('[data-reel-avatar]')
    expect(profile.length).toBeGreaterThan(0)
    expect(reelAvatars.length).toBeGreaterThan(0)
    const icons = [
      ...(await hrefs('link[rel=icon][type="image/svg+xml"]')),
      ...(await hrefs('link[rel=icon][type="image/png"]')),
      ...(await hrefs('link[rel=apple-touch-icon]')),
    ]
    expect(icons).toHaveLength(4)

    const all = [...footerLogos, ...profile, ...reelAvatars, ...icons]
    for (const src of all) expect(src).toMatch(CHRISTMAS)
    for (const src of new Set(all)) expect((await request.get(src)).status()).toBe(200)
  })
})
