import { expect, test, type Page } from '@playwright/test'

const PANEL = (page: Page) => page.locator('[data-slot=navigation-menu-content]')

test.describe('desktop nav', () => {
  test.use({ viewport: { width: 1280, height: 800 } })
  // Playwright requires an object pattern for the fixtures argument.
  // eslint-disable-next-line no-empty-pattern
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop-only layout')
  })

  test('Joyas opens a compact card under its trigger, lists every category and swaps the photo', async ({
    page,
  }) => {
    await page.goto('/')
    const trigger = page.getByRole('button', { name: 'Joyas' })
    // The nav hydrates on idle; retry until the panel opens.
    await expect(async () => {
      await trigger.hover()
      // The home page has its own "Ver todas las joyas": look inside the panel.
      await expect(PANEL(page)).toBeVisible({ timeout: 1000 })
    }).toPass()

    const panel = PANEL(page)
    // A card, not a full-width panel: it starts under the trigger and fits the viewport.
    const tb = (await trigger.boundingBox())!
    await expect
      .poll(async () => Math.abs((await panel.boundingBox())!.x - tb.x))
      .toBeLessThanOrEqual(2)
    const box = (await panel.boundingBox())!
    expect(box.width).toBeLessThan(720)
    expect(box.x + box.width).toBeLessThanOrEqual(1280)
    const hrefs = await panel
      .getByRole('link')
      .evaluateAll((links) => links.map((l) => l.getAttribute('href') ?? ''))
    // 6 categories (subtype links under them depend on CMS data) + Ver todas
    expect(hrefs.filter((h) => /^\/category\/[a-z]+$/.test(h))).toHaveLength(6)
    expect(hrefs).toContain('/catalog')

    // The card zooms in: re-hover until the pointer-enter lands on the settled link.
    await expect(async () => {
      await page.mouse.move(0, 700)
      await trigger.hover()
      await panel.getByRole('link', { name: 'Aretes' }).hover()
      await expect(panel.locator('figcaption')).toHaveText('Aretes', { timeout: 1000 })
    }).toPass()
  })

  test('logo sits in the middle of the bar, menu left, actions right', async ({ page }) => {
    await page.goto('/')
    const header = (await page.locator('header').first().boundingBox())!
    const logo = (await page
      .getByRole('link', { name: /invictus/i })
      .first()
      .boundingBox())!
    expect(Math.abs(logo.x + logo.width / 2 - (header.x + header.width / 2))).toBeLessThanOrEqual(2)
    // Dark is the default theme: its wordmark is 147 px wide (light one: 142), BRAND.logo.dark.
    expect(logo.width).toBe(147)
    const joyas = (await page.getByRole('button', { name: 'Joyas' }).boundingBox())!
    expect(joyas.x).toBeLessThan(logo.x)
  })

  test('Ctrl+K opens a single search panel with the input focused', async ({ page }) => {
    await page.goto('/')
    // The nav hydrates on idle; retry the shortcut until the panel is there.
    await expect(async () => {
      await page.keyboard.press('Control+k')
      await expect(page.getByRole('combobox')).toBeFocused({ timeout: 1000 })
    }).toPass()
    await expect(page.getByRole('dialog')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('Servicios panel links to the gold buying page', async ({ page }) => {
    await page.goto('/')
    await expect(async () => {
      await page.getByRole('button', { name: 'Servicios' }).hover()
      await expect(PANEL(page)).toBeVisible({ timeout: 1000 })
    }).toPass()
    await expect(PANEL(page).getByRole('link', { name: /Compramos/ })).toHaveAttribute(
      'href',
      '/sell-your-gold'
    )
  })
})

for (const width of [360, 390]) {
  test(`mobile sidebar fits ${width}px with every section open`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'sets its own viewport; run once')
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await expect(async () => {
      await page.getByRole('button', { name: 'Abrir menú' }).click()
      await expect(page.getByRole('button', { name: 'Joyas' })).toBeVisible({ timeout: 1000 })
    }).toPass()

    const sheet = page.locator('[data-slot=sheet-content]')
    for (const name of ['Joyas', 'Servicios']) {
      await page.getByRole('button', { name }).click()
      const overflow = await sheet.evaluate((root) => {
        const box = root.getBoundingClientRect()
        return [...root.querySelectorAll('a, button, p, span')]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return r.width > 0 && (r.left < box.left - 1 || r.right > box.right + 1)
          })
          .map((el) => el.textContent?.trim().slice(0, 40))
      })
      expect(overflow, name).toEqual([])
    }
  })
}

test('old Spanish routes redirect to the English ones', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'route check; run once')
  await page.goto('/catalogo')
  await expect(page).toHaveURL(/\/catalog\/?$/)
  await page.goto('/compramos-tu-oro')
  await expect(page).toHaveURL(/\/sell-your-gold\/?$/)
  await page.goto('/about')
  await expect(page.getByRole('heading', { level: 1, name: 'Sobre nosotros' })).toBeVisible()
})

test('header hides when scrolling down and returns when scrolling up', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'scroll behaviour; run once')
  await page.goto('/catalog')
  const header = page.locator('header').first()
  // The nav hydrates on idle; scroll until the hook reacts.
  await expect(async () => {
    await page.mouse.wheel(0, 600)
    await expect(header).toHaveAttribute('data-visible', 'false', { timeout: 1000 })
  }).toPass()
  await expect(page.locator('html')).toHaveAttribute('data-nav-hidden', '')
  await page.mouse.wheel(0, -200)
  await expect(header).toHaveAttribute('data-visible', 'true')
  await expect(page.locator('html')).not.toHaveAttribute('data-nav-hidden', '')
})

test('cart page still opens the recommendations drawer on mobile', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-390', 'mobile drawer; run once')
  await page.goto('/catalog')
  await expect(async () => {
    await page
      .getByRole('button', { name: /añadir a la bolsa/i })
      .first()
      .click()
    await expect(page.getByRole('button', { name: /Mi bolsa \(1\)/ }).first()).toBeAttached({
      timeout: 1000,
    })
  }).toPass()
  await page.goto('/cart')
  await expect(page.getByRole('dialog', { name: 'Complementa tu pedido' })).toBeVisible()
})

test('tapping "Mi bolsa" the instant the page loads is never a dead click', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' })
  // A link before hydration, a button after: find it by its name, whichever it is right now.
  const bag = page.locator('[aria-label^="Mi bolsa"]:visible').first()
  await bag.click()
  // Before hydration it navigates; after, it opens the sheet. Either way something happens.
  await expect(async () => {
    const onCart = new URL(page.url()).pathname === '/cart'
    const sheet = await page.getByRole('dialog', { name: 'Mi bolsa' }).isVisible()
    expect(onCart || sheet).toBe(true)
  }).toPass()
})

test('the Joyas panel lists categories in Cormorant at 22 px (never below the display minimum)', async ({
  page,
}) => {
  test.skip(test.info().project.name !== 'desktop', 'desktop menu')
  await page.goto('/')
  await expect(async () => {
    await page.getByRole('button', { name: 'Joyas' }).first().click()
    await expect(page.locator('header a[href="/category/anillos"]:visible').first()).toBeVisible({
      timeout: 1000,
    })
  }).toPass()
  const style = await page
    .locator('header a[href="/category/anillos"]:visible')
    .first()
    .evaluate((a) => [getComputedStyle(a).fontSize, getComputedStyle(a).fontFamily])
  expect(style[0]).toBe('22px')
  expect(style[1]).toMatch(/Cormorant/)
})
