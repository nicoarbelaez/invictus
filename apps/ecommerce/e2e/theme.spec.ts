import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/** Every page template of the built site (run `pnpm build` first); dynamic routes take their first entry. */
const first = (dir: string) => readdirSync(join('dist', dir))[0] // Playwright runs from apps/ecommerce
const PAGES = [
  '/',
  '/catalog',
  `/category/${first('category')}`,
  `/products/${first('products')}`,
  '/search',
  '/wishlist',
  '/cart',
  '/sell-your-gold',
  '/about',
  '/404',
]
const THEMES = ['light', 'dark'] as const
const STORAGE_KEY = 'invictus-theme'

const withTheme = (path: string, theme: string) => `${path}?theme=${theme}`
const isDark = (page: Page) =>
  page.evaluate(() => document.documentElement.classList.contains('dark'))
const themeColor = (page: Page) => page.locator('meta[name="theme-color"]').getAttribute('content')
const stored = (page: Page) => page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)

test.describe('colour and contrast on every page', () => {
  for (const theme of THEMES) {
    for (const path of PAGES) {
      test(`${path} in ${theme}: no WCAG 2.2 AA violations (contrast included)`, async ({
        page,
      }) => {
        await page.goto(withTheme(path, theme))
        await page.waitForLoadState('networkidle')
        expect(await isDark(page)).toBe(theme === 'dark')
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        // One line per failing node, so a report names the element and the ratio.
        const report = violations.flatMap((v) =>
          v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.any[0]?.message ?? ''}`)
        )
        expect(report).toEqual([])
      })
    }
  }
})

test.describe('theme', () => {
  test('defaults to light with the switch off', async ({ page }) => {
    await page.goto('/')
    expect(await isDark(page)).toBe(false)
    expect(await themeColor(page)).toBe('#F7F3EC')
    await expect(page.getByRole('switch', { name: 'Modo oscuro' })).toHaveAttribute(
      'aria-checked',
      'false'
    )
  })

  test('?theme=dark paints dark before any script loads and is not stored', async ({ page }) => {
    await page.goto(withTheme('/', 'dark'), { waitUntil: 'domcontentloaded' })
    expect(await isDark(page)).toBe(true)
    expect(await themeColor(page)).toBe('#14110F')
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(bg).toBe('rgb(20, 17, 15)')
    await expect(page.getByRole('switch', { name: 'Modo oscuro' })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    expect(await stored(page)).toBeNull()

    // Temporary: the next page without the param is light again.
    await page.goto('/about')
    expect(await isDark(page)).toBe(false)
  })

  test('the switch turns dark, keeps the URL, survives reloads and turns back', async ({
    page,
  }) => {
    await page.goto('/about')
    const toggle = page.getByRole('switch', { name: 'Modo oscuro' })
    await toggle.click()
    expect(await isDark(page)).toBe(true)
    await expect(toggle).toHaveAttribute('aria-checked', 'true')
    expect(await themeColor(page)).toBe('#14110F')
    expect(page.url()).not.toContain('theme=')
    expect(await stored(page)).toBe('dark')

    await page.reload()
    expect(await isDark(page)).toBe(true)

    // The keyboard works too: Space on the focused switch.
    await page.getByRole('switch', { name: 'Modo oscuro' }).focus()
    await page.keyboard.press('Space')
    expect(await isDark(page)).toBe(false)
    expect(await stored(page)).toBeNull()
  })

  test('?theme=light wins over a stored dark choice, without changing it', async ({ page }) => {
    await page.goto('/about')
    await page.evaluate((key) => localStorage.setItem(key, 'dark'), STORAGE_KEY)
    await page.goto(withTheme('/about', 'light'))
    expect(await isDark(page)).toBe(false)
    expect(await stored(page)).toBe('dark')
  })

  test('an unknown ?theme= value is ignored', async ({ page }) => {
    await page.goto(withTheme('/about', 'sepia'))
    expect(await isDark(page)).toBe(false)
  })

  test('dark uses the brand dark logos and never shows the light ones', async ({ page }) => {
    await page.goto(withTheme('/', 'dark'))
    const footer = page.locator('[data-site-footer]')
    await footer.scrollIntoViewIfNeeded()
    const visibleLogos = page.locator('img[src^="/brand/"]:visible')
    await expect(visibleLogos.first()).toBeVisible()
    for (const src of await visibleLogos.evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute('src'))
    )) {
      expect(src).toContain('oscuro')
    }
    // The visible ones actually loaded (lazy + display:none must not block them).
    await expect
      .poll(() =>
        visibleLogos.evaluateAll((imgs) =>
          imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0)
        )
      )
      .toBe(true)
  })
})

test.describe('dark surfaces that must not turn light', () => {
  const background = (el: Element) => getComputedStyle(el).backgroundColor

  test('the sell-your-gold band stays dark with a gold button', async ({ page }) => {
    await page.goto(withTheme('/', 'dark'))
    const band = page.locator('section[aria-labelledby="compramos-oro"]')
    expect(await band.evaluate(background)).toBe('rgb(30, 26, 23)')
    expect(await band.getByRole('link').evaluate(background)).toBe('rgb(194, 155, 64)')
  })

  test('carousel arrows keep a solid backdrop over photos', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'arrows are desktop-only')
    for (const path of ['/', `/products/${first('products')}`]) {
      await page.goto(withTheme(path, 'dark'))
      const arrow = page.locator('[data-slot="carousel-next"]').first()
      await expect(arrow).toBeAttached()
      // oklab/rgb with alpha 0.9 of the page colour, not the 30% input wash of the outline variant.
      const alpha = await arrow.evaluate((el) => {
        const value = getComputedStyle(el).backgroundColor
        const match = value.match(/\/\s*([\d.]+)\)|rgba\([^)]*,\s*([\d.]+)\)/)
        return match ? Number(match[1] ?? match[2]) : 1
      })
      expect(alpha).toBeGreaterThanOrEqual(0.9)
    }
  })
})

test.describe('footer', () => {
  test('social icons are flat one-colour SVGs that follow the text colour', async ({ page }) => {
    await page.goto('/')
    const links = page.locator('[data-site-footer] a[aria-label^="Invictus en"]')
    await expect(links.first()).toBeAttached()
    for (const link of await links.all()) {
      await expect(link.locator('img')).toHaveCount(0)
      await expect(link.locator('svg')).toHaveAttribute('fill', 'currentColor')
    }
  })

  test('desktop: no column runs long, jewellery links sit in two columns', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop-only layout')
    await page.goto('/')
    const footer = page.locator('[data-site-footer]')
    await footer.scrollIntoViewIfNeeded()
    const jewellery = footer.getByRole('navigation', { name: 'Joyas' })
    const [a, b] = await jewellery.getByRole('listitem').all()
    expect(Math.abs((await a.boundingBox())!.y - (await b.boundingBox())!.y)).toBeLessThan(2)
    const columns = footer.locator(':scope > div:first-child > *')
    for (const box of await columns.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().height)
    )) {
      expect(box).toBeLessThan(260)
    }
  })

  test('mobile: the footer fits the screen width', async ({ page }, info) => {
    test.skip(info.project.name === 'desktop', 'mobile-only layout')
    await page.goto('/')
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(page.viewportSize()!.width)
  })
})
