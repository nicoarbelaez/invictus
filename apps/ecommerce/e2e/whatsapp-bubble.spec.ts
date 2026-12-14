import { expect, test, type Page } from '@playwright/test'

// /about has its own "Escribir por WhatsApp" button: target the bubble itself.
const bubble = (page: Page) => page.locator('[data-whatsapp-bubble]')

/** WCAG relative luminance contrast of two computed `rgb(...)` colours. */
function contrast(a: string, b: string) {
  const lum = (rgb: string) => {
    const [r, g, bl] = rgb
      .match(/\d+(\.\d+)?/g)!
      .slice(0, 3)
      .map((v) => {
        const c = Number(v) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

for (const theme of ['light', 'dark'] as const) {
  test(`${theme}: the bubble uses the theme CTA colours with non-text contrast of 3:1 or more`, async ({
    page,
  }) => {
    await page.goto(`/about?theme=${theme}`)
    const link = bubble(page)
    await expect(link).toBeVisible()
    const colours = await link.evaluate((el) => ({
      bubble: getComputedStyle(el).backgroundColor,
      glyph: getComputedStyle(el.querySelector('svg')!).fill,
      page: getComputedStyle(document.body).backgroundColor,
    }))
    // WCAG 1.4.11: the glyph against the bubble, and the bubble against the page.
    expect(contrast(colours.glyph, colours.bubble)).toBeGreaterThanOrEqual(3)
    expect(contrast(colours.bubble, colours.page)).toBeGreaterThanOrEqual(3)
    // No off-palette WhatsApp green.
    expect(colours.bubble).not.toBe('rgb(37, 211, 102)')
  })
}

test('the bubble is a 56 px target that opens WhatsApp in a new tab', async ({ page }) => {
  await page.goto('/about')
  const link = bubble(page)
  await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\//)
  await expect(link).toHaveAttribute('target', '_blank')
  // Measure after the entrance (it starts at 90% scale).
  await link.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  const box = (await link.boundingBox())!
  expect(box.width).toBeGreaterThanOrEqual(56)
  expect(box.height).toBeGreaterThanOrEqual(56)
})

test('the bubble steps aside while the footer, which has its own WhatsApp link, is on screen', async ({
  page,
}) => {
  await page.goto('/') // long page: on a short one the footer is on screen from the start
  const link = bubble(page)
  await expect(link).toBeVisible()
  await page.locator('[data-site-footer]').scrollIntoViewIfNeeded()
  await expect(link).toBeHidden()
  // Out of the tab order too, not only invisible.
  await expect(link).toHaveAttribute('inert', '')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(link).toBeVisible()
})

test('the bubble hides while a sheet (cart, menu, search) is open', async ({ page }) => {
  await page.goto('/')
  const link = bubble(page)
  await expect(link).toBeVisible()
  // Radix marks the body while a modal sheet locks the scroll.
  await page.evaluate(() => document.body.setAttribute('data-scroll-locked', '1'))
  await expect(link).toBeHidden()
  await page.evaluate(() => document.body.removeAttribute('data-scroll-locked'))
  await expect(link).toBeVisible()
})

test('the bubble enters after the page, and not at all with reduced motion', async ({ page }) => {
  await page.goto('/about')
  const delay = await bubble(page).evaluate((el) => getComputedStyle(el).animationDelay)
  expect(parseFloat(delay)).toBeGreaterThanOrEqual(1)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  const name = await bubble(page).evaluate((el) => getComputedStyle(el).animationName)
  expect(name).toBe('none')
})

test('only the entrance is delayed: hiding and showing react at once', async ({ page }) => {
  await page.goto('/')
  const delay = await bubble(page).evaluate((el) => getComputedStyle(el).transitionDelay)
  expect(delay.split(',').every((d) => parseFloat(d) === 0)).toBe(true)
})

test('the bubble stays until the footer WhatsApp link itself is on screen', async ({ page }) => {
  await page.goto('/')
  const footer = page.locator('[data-site-footer]')
  // Only the top edge of the footer is in view: its WhatsApp link is not yet.
  await footer.evaluate((el) =>
    window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight + 40)
  )
  const link = footer.locator('[data-footer-whatsapp]')
  await expect(link).not.toBeInViewport()
  await expect(bubble(page)).toBeVisible()
  await link.scrollIntoViewIfNeeded()
  await expect(bubble(page)).toBeHidden()
})
