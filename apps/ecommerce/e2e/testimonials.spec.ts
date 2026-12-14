import { expect, test, type Page } from '@playwright/test'

/**
 * Testimonials: a photo with the quote card laid over it. Desktop shows two, fixed, mirrored and
 * staggered; mobile swipes through three with the next one peeking in.
 */
const section = (page: Page) => page.getByRole('region', { name: 'Testimonios de clientes' })
const track = (page: Page) => page.locator('[data-testimonials]')
const slides = (page: Page) => track(page).locator(':scope > li')
const box = async (page: Page, i: number, sel: string) =>
  (await slides(page).nth(i).locator(sel).boundingBox())!

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await section(page).scrollIntoViewIfNeeded()
})

test('shows a visible title and no Google source, stars or initials', async ({ page }) => {
  await expect(
    section(page).getByRole('heading', { name: 'Testimonios de clientes' })
  ).toBeVisible()
  await expect(section(page)).not.toContainText('Google')
  await expect(section(page).getByRole('img', { name: /estrellas/ })).toHaveCount(0)
})

test('every testimonial has a quote, a name and a photo', async ({ page }) => {
  const count = await slides(page).count()
  expect(count).toBe(3)
  for (let i = 0; i < count; i++) {
    await expect(slides(page).nth(i).locator('blockquote')).not.toBeEmpty()
    await expect(slides(page).nth(i).locator('figcaption')).not.toBeEmpty()
    await expect(slides(page).nth(i).locator('img')).toHaveCount(1)
  }
})

test('the quote card overlaps its photo', async ({ page }) => {
  const card = await box(page, 0, '[data-testimonial-card]')
  const photo = await box(page, 0, 'img')
  const overlapX = Math.min(card.x + card.width, photo.x + photo.width) - Math.max(card.x, photo.x)
  const overlapY =
    Math.min(card.y + card.height, photo.y + photo.height) - Math.max(card.y, photo.y)
  expect(overlapX).toBeGreaterThan(24)
  expect(overlapY).toBeGreaterThan(24)
})

test('does not widen the page', async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test.describe('desktop', () => {
  test.beforeEach(() => test.skip(test.info().project.name !== 'desktop', 'desktop layout'))

  test('two fixed testimonials: no scrolling, no arrows, the third hidden', async ({ page }) => {
    await expect(slides(page).nth(0)).toBeVisible()
    await expect(slides(page).nth(1)).toBeVisible()
    await expect(slides(page).nth(2)).toBeHidden()
    expect(await track(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(
      0
    )
    await expect(section(page).getByRole('button', { name: 'Testimonio siguiente' })).toBeHidden()
  })

  test('the fixed list is not a tab stop (nothing to scroll)', async ({ page }) => {
    await expect(track(page)).not.toHaveAttribute('tabindex', /.*/)
  })

  test('the two are mirrored and staggered', async ({ page }) => {
    const [card1, photo1] = [
      await box(page, 0, '[data-testimonial-card]'),
      await box(page, 0, 'img'),
    ]
    const [card2, photo2] = [
      await box(page, 1, '[data-testimonial-card]'),
      await box(page, 1, 'img'),
    ]
    expect(photo1.x).toBeGreaterThan(card1.x) // photo right, card left
    expect(photo2.x).toBeLessThan(card2.x) // photo left, card right
    expect(photo2.y - photo1.y).toBeGreaterThan(48) // second one sits lower
  })
})

test.describe('mobile', () => {
  test.beforeEach(() => test.skip(test.info().project.name === 'desktop', 'mobile layout'))

  test('the scrolling track is a tab stop so keyboard users can scroll it', async ({ page }) => {
    await expect(track(page)).toHaveAttribute('tabindex', '0')
  })

  test('the next testimonial peeks in, so it reads as more than one', async ({ page }) => {
    const rail = (await track(page).boundingBox())!
    const second = await slides(page).nth(1).boundingBox()
    expect(second!.x).toBeLessThan(rail.x + rail.width - 16)
  })

  test('arrows page one testimonial at a time and switch off at each end', async ({ page }) => {
    const prev = section(page).getByRole('button', { name: 'Testimonio anterior' })
    const next = section(page).getByRole('button', { name: 'Testimonio siguiente' })
    await expect(prev).toBeDisabled()
    await next.click()
    await expect.poll(() => track(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    await expect(prev).toBeEnabled()
    await track(page).evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }))
    await expect(next).toBeDisabled()
  })
})
