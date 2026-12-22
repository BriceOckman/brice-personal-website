/** 24 by 24 outlines, drawn both by the still SVG and into the 3D scene's texture. */
export const GLYPHS = {
  tshirt: 'M8 3 2 7l3 5 2-1v10h10V11l2 1 3-5-6-4c-.7 1.5-2.2 2.4-4 2.4S8.7 4.5 8 3Z',
  dress: 'M8.5 2v4.5L10 10 5 22h14L14 10l1.5-3.5V2h-2v2.5a1.5 1.5 0 0 1-3 0V2Z',
  sneaker: 'M2 8.5c1.5 1.2 3.5 1.2 5 0L9 7l5.5 4.7 5 1.3c1.7.5 2.5 1.7 2.5 3.5V19H2Z',
  bag: 'M3 10h3.5C6.5 5.5 8.5 3 12 3s5.5 2.5 5.5 7H21l1 11H2Zm5.5 0h7C15.5 6.7 14.3 5 12 5S8.5 6.7 8.5 10Z',
  trousers: 'M6 2h12l2 20h-5.5L12 9 9.5 22H4Z',
  coat: 'M8 2 3 5 1.5 18H5l.5-6V22h5.8V9L8 2Zm8 0 5 3 1.5 13H19l-.5-6V22h-5.8V9L16 2Zm-6.5 0L12 7l2.5-5Z',
  lock: 'M7 10V7.5a5 5 0 0 1 10 0V10h2v11H5V10Zm2.5 0h5V7.5a2.5 2.5 0 0 0-5 0Z',
  unlocked: 'M7 10V5.5a5 5 0 0 1 9.8-1.4l-2.4.8A2.5 2.5 0 0 0 9.5 5.5V10H19v11H5V10Z',
} as const

export type GlyphName = keyof typeof GLYPHS
export const GARMENTS = ['tshirt', 'dress', 'sneaker', 'bag', 'trousers', 'coat'] as const satisfies readonly GlyphName[]
export const GLYPH_NAMES: readonly GlyphName[] = [...GARMENTS, 'lock', 'unlocked']
