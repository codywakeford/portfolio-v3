// Free glyphs: put one anywhere, any size, colour and angle, and they're all drawn in one call.
// A layer's pen is drawn after its cells, so what's in front of it still hides it.
import type { Glyphs } from './glyphs'

export type Rgb = [number, number, number]

const STRIDE = 9  // x, y, size, angle, r, g, b, alpha, glyph
const ROOM = 24_000

export function Pen(glyphs: Glyphs) {
	const data = new Float32Array(ROOM * STRIDE)
	let count = 0
	return {
		data: data,
		count: () => count,
		clear: () => { count = 0 },
		put(x: number, y: number, size: number, char: string, color: Rgb, alpha = 1, angle = 0) {
			if (count >= ROOM) return
			const o = count * STRIDE
			data[o] = x
			data[o + 1] = y
			data[o + 2] = size
			data[o + 3] = angle
			data[o + 4] = color[0]
			data[o + 5] = color[1]
			data[o + 6] = color[2]
			data[o + 7] = alpha
			data[o + 8] = glyphs.index(char)
			count++
		},
	}
}

export type Pen = ReturnType<typeof Pen>
export const PEN_STRIDE = STRIDE
