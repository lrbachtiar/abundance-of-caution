import { useEffect, useState } from 'react'
import { art } from './art'
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const Face = ({ id, size = 54 }: { id: string; size?: number }) => <span className="face" style={{ width: size, height: size }}><img src={art[id]} alt="" /></span>
export const Arrow = () => <svg aria-hidden="true" width="9" height="16" viewBox="0 0 9 16"><path d="M1.500 1.500 7.500 8l-6 6.500" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" /></svg>

/** The picture is drawn before the tap: phones only allow sharing straight after one. */
export function useShare(draw: () => Promise<Blob>, text: string) {
  const [file, setFile] = useState<File | null>(null), [note, setNote] = useState('')
  useEffect(() => {
    let live = true
    draw().then((b) => live && setFile(new File([b], 'abundance-of-caution.png', { type: 'image/png' })), () => live && setNote('No picture this time. A screenshot will do nicely.'))
    return () => { live = false }
  }, []) // eslint-disable-line
  const share = async () => {
    if (!file) return
    setNote('')
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], text: `${text} ${location.href.split('#')[0]}` }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000); setNote('Picture saved to your downloads.')
  }
  return { share, note, ready: !!file }
}
