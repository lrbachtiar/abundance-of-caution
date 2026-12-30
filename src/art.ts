const files = import.meta.glob('../art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const art = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.slice(7, -5), v])) as Record<string, string>
