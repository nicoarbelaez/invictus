import { expect, test } from '@playwright/test'

test.describe('home social reels', () => {
  test('profile header shows the combined follower count, no "Síguenos" title', async ({
    page,
  }) => {
    await page.goto('/')
    const section = page.locator('section[aria-labelledby="social-title"]')
    // The figure counts up from 0 once it sits well inside the viewport: bring it to the centre.
    await section
      .locator('[data-count-to]')
      .evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect(section.getByText('18,8K')).toBeVisible({ timeout: 5000 })
    await expect(section.getByText('seguidores')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Síguenos' })).toHaveCount(0)
  })

  test('a phone opens the reel player; swiping up moves to the next video; Esc closes', async ({
    page,
  }) => {
    await page.goto('/')
    const open = page.locator('[data-reel-open]')
    test.skip((await open.count()) < 2, 'needs at least two reels in the CMS')
    await page.locator('astro-island, social-feed').last().scrollIntoViewIfNeeded()

    await open.nth(0).click()
    const dialog = page.locator('[data-reel-dialog]')
    await expect(dialog).toHaveJSProperty('open', true)

    const scroller = dialog.locator('[data-reel-scroller]')
    await scroller.evaluate((s) => s.scrollBy({ top: s.clientHeight, behavior: 'instant' }))
    await expect
      .poll(() => scroller.evaluate((s) => Math.round(s.scrollTop / s.clientHeight)))
      .toBe(1)

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveJSProperty('open', false)
  })
})
