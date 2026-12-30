import type { Firm, tally } from './work'
import { headline, ranked, scams, title, type Player } from './game'
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
const F = "'Public Sans Variable', Arial, sans-serif"

/** Draws the shareable results picture (1080 x 1350, the shape LinkedIn shows largest). */
export async function resultCard(players: Player[], room: string, faces: Record<string, string>): Promise<Blob> {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350
  const x = c.getContext('2d')!
  await document.fonts.load(`900 80px ${F}`)
  const list = ranked(players)
  const [art, ...pics] = await Promise.all([load(room), ...list.map((p) => load(faces[p.id]))])
  const text = (t: string, px: number, py: number, size: number, weight: number, color: string, align: CanvasTextAlign = 'left', max?: number) => {
    x.font = `${weight} ${size}px ${F}`; x.fillStyle = color; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(t, px, py, max)
  }
  x.fillStyle = '#6B3F73'; x.fillRect(0, 0, 1080, 1350)
  x.drawImage(art, 290, 24, 500, 427)
  const lines: string[] = ['']
  x.font = `900 76px ${F}`
  for (const w of headline(list).split(' ')) { const t = `${lines[lines.length - 1]} ${w}`.trim(); if (x.measureText(t).width > 960) lines.push(w); else lines[lines.length - 1] = t }
  lines.forEach((l, i) => text(l, 60, 530 + i * 78, 76, 900, '#fff'))
  const top = 530 + (lines.length - 1) * 78 + 36, h = Math.min(156, (1206 - top) / list.length)
  list.forEach((p, i) => {
    const y = top + i * h, b = h - 12
    x.fillStyle = i === 0 ? '#F6CF3A' : '#fff'; x.beginPath(); x.roundRect(60, y, 960, b, 26); x.fill()
    x.save(); x.beginPath(); x.arc(60 + b / 2 + 10, y + b / 2, b / 2 - 7, 0, 7); x.fillStyle = '#E7D6EA'; x.fill(); x.clip(); x.drawImage(pics[i], 70, y, b, b); x.restore()
    text(p.name, 80 + b, y + b * 0.45, Math.min(38, b * 0.38), 800, '#24272D', 'left', 560)
    text(title(p.score), 80 + b, y + b * 0.82, Math.min(28, b * 0.29), 500, '#24272D', 'left', 640)
    text(`${p.score}/${scams.length}`, 990, y + b * 0.66, Math.min(54, b * 0.55), 900, '#24272D', 'right')
  })
  x.fillStyle = '#F6CF3A'; x.fillRect(0, 1240, 1080, 110)
  text('An Abundance of Caution', 60, 1308, 40, 900, '#24272D'); text('Pass the phone to Nan.', 1020, 1307, 32, 600, '#24272D', 'right')
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Could not draw the card'))), 'image/png'))
}

const COLOURS: Record<string, string> = { Queue: '#B8480F', 'Billable hours': '#1F3A5F', Residents: '#2A6148' }
export async function workCard(f: Firm, r: ReturnType<typeof tally>, art: Record<string, string>): Promise<Blob> {
  const e = f.endings[r.end], c = document.createElement('canvas'); c.width = 1080; c.height = 1350
  const x = c.getContext('2d')!
  await document.fonts.load(`900 80px ${F}`)
  const pic = await load(art[e.art])
  const text = (t: string, px: number, py: number, size: number, weight: number, color: string, align: CanvasTextAlign = 'left', max?: number) => { x.font = `${weight} ${size}px ${F}`; x.fillStyle = color; x.textAlign = align; x.fillText(t, px, py, max) }
  const wrap = (t: string, size: number, weight: number, width: number) => { x.font = `${weight} ${size}px ${F}`; return t.split(' ').reduce<string[]>((l, w) => { const n = `${l[l.length - 1]} ${w}`.trim(); if (x.measureText(n).width > width) l.push(w); else l[l.length - 1] = n; return l }, ['']) }
  x.fillStyle = COLOURS[f.meter]; x.fillRect(0, 0, 1080, 1350)
  text(f.name, 60, 84, 32, 800, '#fff'); text('Incident performance review', 1020, 84, 32, 500, '#fff', 'right')
  text(r.end === 'nothing' ? 'I have been found to be' : 'I have been promoted to', 60, 168, 38, 500, '#fff')
  let y = 262
  // Narrow the title until it would need another line, so the lines come out even.
  let w = 960; const full = wrap(e.title, 96, 900, w).length
  while (w > 500 && wrap(e.title, 96, 900, w - 20).length === full) w -= 20
  for (const l of wrap(e.title, 96, 900, w)) { text(l, 60, y, 96, 900, '#fff'); y += 96 }
  y -= 34
  for (const l of wrap(e.line, 36, 500, 960)) { text(l, 60, y, 36, 500, '#fff'); y += 48 }
  const size = e.art === 'padlock' ? 580 : 690
  x.drawImage(pic, e.art === 'padlock' ? 500 : 452, 1236 - size, size, size)
  const rows = [...r.meters.map((m) => [m.name, m.value]), ['Final statement', e.statement]], top = 1186 - rows.length * 100
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(60, top, 440, rows.length * 100 + 10, 30); x.fill()
  rows.forEach(([a, b], i) => { text(a, 92, top + 46 + i * 100, 27, 500, '#4A4D54'); text(b, 92, top + 84 + i * 100, 35, 800, '#24272D', 'left', 380) })
  x.fillStyle = '#F6CF3A'; x.fillRect(0, 1236, 1080, 114)
  text('An Abundance of Caution', 60, 1306, 40, 900, '#24272D'); text('How would you do?', 1020, 1305, 32, 600, '#24272D', 'right')
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Could not draw the card'))), 'image/png'))
}
