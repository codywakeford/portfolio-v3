// The glyphs everything is drawn with, and what each looks like inside its cell.
// One atlas, drawn large and mipmapped, serves every layer's cell size and the free glyphs.
// Each glyph's shape is its ink in six areas, two across and three down: the renderer gives a cell
// the glyph whose shape is nearest the scene's there, so lines and curves pick `/ ( _ ~` by themselves.

// no digits or thin uprights (0 1 l i): in a fill they read as binary, not as a surface
export const GLYPHS = ` .,'\`:;-_~^"=+*<>/\\|()cvxsoeanumwkhdbpqgy#%&@$OQ`
export const MAX = 64  // the shaders' room for glyphs

export const FONT = 'Geist Mono Variable'
const W = 24
const H = 40

export async function Glyphs() {
	if (GLYPHS.length > MAX) throw new Error(`Glyphs: ${GLYPHS.length} glyphs, the shaders hold ${MAX}`)
	// the font only loads when asked for; draw nothing until it has
	await document.fonts.load(`500 ${H}px "${FONT}"`)
	const canvas = document.createElement('canvas')
	canvas.width = W * GLYPHS.length
	canvas.height = H
	const ctx = canvas.getContext('2d', { willReadFrequently: true })
	if (!ctx) throw new Error('Glyphs: no 2D context')
	ctx.fillStyle = '#fff'
	ctx.textAlign = 'center'
	ctx.textBaseline = 'middle'
	ctx.font = `500 ${Math.round(H * 0.84)}px "${FONT}", monospace`
	for (let i = 0; i < GLYPHS.length; i++) ctx.fillText(GLYPHS[i], (i + 0.5) * W, H * 0.54)

	const shapes = measure(ctx)
	return {
		canvas: canvas,
		count: GLYPHS.length,
		shapes: shapes,
		index: (char: string) => {
			const i = GLYPHS.indexOf(char)
			if (i < 0) throw new Error(`Glyphs: "${char}" isn't in the set`)
			return i
		},
	}
}

export type Glyphs = Awaited<ReturnType<typeof Glyphs>>

// six numbers a glyph, its ink in each area, scaled so the inkiest area of any glyph is 1
function measure(ctx: CanvasRenderingContext2D) {
	const data = ctx.getImageData(0, 0, W * GLYPHS.length, H).data
	const raw = new Float32Array(GLYPHS.length * 6)
	for (let g = 0; g < GLYPHS.length; g++) {
		for (let r = 0; r < 6; r++) {
			const x0 = g * W + (r % 2) * (W / 2)
			const y0 = Math.floor(r / 2) * (H / 3)
			let sum = 0
			for (let y = Math.floor(y0); y < Math.floor(y0 + H / 3); y++) {
				for (let x = x0; x < x0 + W / 2; x++) sum += data[(y * W * GLYPHS.length + x) * 4 + 3]
			}
			raw[g * 6 + r] = sum / 255 / ((W / 2) * Math.floor(H / 3))
		}
	}
	const top = Math.max(...raw)
	return raw.map(v => v / top)
}
