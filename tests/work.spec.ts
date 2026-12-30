import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
type Kind = 'safe' | 'lax' | 'strict'
type Firm = { name: string; words: string[]; scenes: { face: string; time: string; tip: string; choices: { kind: Kind; text: string; damage?: number; rule?: string }[] }[]; endings: Record<string, { title: string }> }
const firms = JSON.parse(readFileSync('src/work.json', 'utf8')).firms as Record<string, Firm>
const mins = (t: string) => { const [, h, m, p] = t.match(/(\d+):(\d+)(am|pm)/)!; return (Number(h) % 12 + (p === 'pm' ? 12 : 0)) * 60 + Number(m) }

test('scripts: eight scenes, one of each kind, in time order, with art', () => {
  for (const f of Object.values(firms)) {
    expect(f.scenes).toHaveLength(8); expect(f.scenes.map((s) => mins(s.time))).toEqual(f.scenes.map((s) => mins(s.time)).sort((a, b) => a - b))
    for (const s of f.scenes) { expect(s.choices.map((c) => c.kind).sort()).toEqual(['lax', 'safe', 'strict']); expect(readFileSync(`art/${s.face}.webp`).length).toBeGreaterThan(0); for (const c of s.choices) { if (c.kind === 'lax') expect(c.damage).toBeGreaterThan(0); if (c.kind === 'strict') expect(c.rule).toBeTruthy() } }
  }
})
const day = async (page: Page, f: Firm, kinds: Kind[]) => {
  await page.getByRole('button', { name: 'Start my shift' }).click()
  for (let q = 0; q < 8; q++) {
    if (q === 4) { for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next slide' }).click(); await expect(page.locator('.slide')).toContainText('Kevin'); await page.getByRole('button', { name: 'Return to the incident' }).click() }
    await page.getByRole('button', { name: f.scenes[q].choices.find((c) => c.kind === kinds[q])!.text, exact: true }).click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
    await page.getByRole('button', { name: /Carry on|See my performance review/ }).click()
  }
}
const all = (k: Kind) => Array<Kind>(8).fill(k)
for (const id of ['shop', 'consult', 'council']) for (const [end, kinds] of Object.entries({ breached: all('lax'), locked: all('strict'), nothing: all('safe') })) {
  test(`${id}: ${end} ending`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width: end === 'locked' ? 320 : 390, height: 700 }); await page.goto('/')
    await page.getByRole('button', { name: new RegExp(firms[id].name) }).click(); await day(page, firms[id], kinds)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(firms[id].endings[end].title)
    await expect(page.locator('dl')).toContainText(`${end === 'nothing' ? 8 : 0} of 8`); if (end !== 'breached') await expect(page.locator('dl')).toContainText('$0')
    await page.evaluate(() => Object.assign(navigator, { canShare: undefined }))
    const dl = page.waitForEvent('download'); await page.getByRole('button', { name: 'Share my review' }).click(); await dl
    await page.getByRole('button', { name: 'Pick somewhere else' }).click(); await expect(page.getByRole('heading', { name: 'An Abundance of Caution' })).toBeVisible(); expect(errors).toEqual([])
  })
}
test('winning needs six sensible choices, ties count as breached, refresh keeps your place', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: /The Shop/ }).click(); await day(page, firms.shop, ['safe', 'safe', 'safe', 'safe', 'safe', 'safe', 'lax', 'strict'])
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Surplus to Requirements'); await page.reload(); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Surplus to Requirements')
  await page.getByRole('button', { name: 'Try again' }).click(); await day(page, firms.shop, ['safe', 'safe', 'safe', 'safe', 'lax', 'lax', 'strict', 'strict'])
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Interim Chief Scapegoat Officer')
})
test('all three answers, then the button, are visible on a phone without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 }); await page.goto('/'); await page.getByRole('button', { name: /The Shop/ }).click(); await page.getByRole('button', { name: 'Start my shift' }).click()
  const above = async (sel: string) => { const b = await page.locator(sel).last().boundingBox(), f = await page.locator('footer').boundingBox(); return b!.y + b!.height <= f!.y + 1 }
  expect(await above('.choices button')).toBe(true); await page.locator('.choices button').first().click(); expect(await above('.outcome .big')).toBe(true)
})
