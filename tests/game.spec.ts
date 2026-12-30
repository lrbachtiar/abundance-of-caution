import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
const data = JSON.parse(readFileSync('src/family.json', 'utf8')) as { startingSavings: number; scams: { choices: { text: string; safe?: boolean; cost: number; outcome: string }[]; tip: string }[] }

test('script: every scam has one safe, free choice and nobody goes broke', () => {
  expect(data.scams).toHaveLength(5)
  for (const s of data.scams) { const ok = s.choices.filter((c) => c.safe); expect(ok).toHaveLength(1); expect(ok[0].cost).toBe(0); expect(s.tip).toBeTruthy() }
  expect(data.scams.reduce((n, s) => n + Math.max(...s.choices.map((c) => c.cost)), 0)).toBeLessThan(data.startingSavings)
})
const turn = async (page: Page, choose: (q: number) => number) => {
  await page.getByRole('button', { name: /^I’m / }).click()
  for (let q = 0; q < 5; q++) {
    await page.getByRole('button', { name: data.scams[q].choices[choose(q)].text }).click()
    await expect(page.locator('.outcome')).toBeVisible()
    await expect(page.locator('.app')).not.toContainText(/[{}]/)
    await page.getByRole('button', { name: /Next message|Pass it on|See the results/ }).click()
  }
}
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth)

test('Nan wins, Kyle loses everything, order and totals are right', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => { Object.assign(navigator, { canShare: () => true, share: async (d: ShareData) => { (window as any).shared = d.files![0].name + d.text; if ((window as any).deny) throw new Error('blocked') } }) })
  await page.goto('/'); await page.getByRole('button', { name: /The Family/ }).click()
  await page.getByRole('button', { name: /^Kyle/ }).click(); await page.getByRole('button', { name: 'Nan', exact: true }).click()
  await page.getByLabel('Name for Nan').fill('Nana Joy')
  await page.getByRole('button', { name: 'Start with 2 players' }).click()
  await expect(page.getByRole('heading', { name: 'Pass the phone to Kyle' })).toBeVisible()
  await turn(page, () => 0)
  await expect(page.getByRole('heading', { name: 'Pass the phone to Nana Joy' })).toBeVisible()
  await turn(page, () => 2)
  await expect(page.getByRole('heading', { name: 'Nana Joy is now Head of Security' })).toBeVisible()
  const rows = page.locator('.board li'); await expect(rows.nth(0)).toContainText('5/5'); await expect(rows.nth(0)).toContainText('Lost nothing')
  await expect(rows.nth(1)).toContainText('Works in IT'); await expect(rows.nth(1)).toContainText('Lost $14,180')
  await page.getByRole('button', { name: 'Share the results' }).click()
  expect(await page.evaluate(() => (window as any).shared)).toContain('abundance-of-caution.pngNana Joy is now Head of Security')
  await page.evaluate(() => { (window as any).deny = true }) // if the phone refuses, save the picture instead
  const dl = page.waitForEvent('download'); await page.getByRole('button', { name: 'Share the results' }).click(); expect((await dl).suggestedFilename()).toBe('abundance-of-caution.png')
  expect(errors).toEqual([])
})
test('half-right choices lose no money and score nothing; refresh keeps the game', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: /The Family/ }).click()
  await page.getByRole('button', { name: 'Dad', exact: true }).click(); await page.getByRole('button', { name: /Start with 1/ }).click()
  await expect(page.getByText('Pass the phone')).toHaveCount(0)
  await page.getByRole('button', { name: /^I’m / }).click(); await expect(page.locator('.body')).toContainText('Hi Dad')
  await page.getByRole('button', { name: data.scams[0].choices[1].text }).click(); await page.reload()
  await expect(page.locator('.outcome')).toBeVisible(); await expect(page.locator('footer')).toContainText('$14,200')
})
for (const [w, h] of [[320, 568], [390, 844], [1280, 800]]) test(`fits at ${w}x${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h }); await page.goto('/'); expect(await sideways(page)).toBe(false)
  await page.getByRole('button', { name: /The Family/ }).click()
  for (const n of ['Nan', 'Pop', 'Mum', 'Dad', 'Aunty Deb']) await page.getByRole('button', { name: n, exact: true }).click()
  await page.getByLabel('Name for Nan').fill('WWWWWWWWWWWWWW'); expect(await sideways(page)).toBe(false)
  await page.getByRole('button', { name: /Start with 5/ }).click(); expect(await sideways(page)).toBe(false)
  await page.getByRole('button', { name: /^I’m / }).click()
  for (let q = 0; q < 5; q++) { expect(await sideways(page)).toBe(false); await page.locator('.choices button').first().click(); await page.locator('.outcome .big').click() }
})
test('makes no requests to other sites', async ({ page }) => {
  const out: string[] = []; page.on('request', (r) => { if (!/^(http:\/\/localhost:4179|data:|blob:)/.test(r.url())) out.push(r.url()) })
  await page.goto('/', { waitUntil: 'networkidle' }); expect(out).toEqual([])
})
