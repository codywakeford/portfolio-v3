// A part's icon: its rocket art drawn small and snapped to pixels (hard edges, no smoothing), so the
// trees match the pixel-art world without a GPU. Extras aren't on the rocket yet; they get a symbol.
import { part } from '../../game/parts'
import { part as artPart } from '../../world/art'
import { C } from '../../world/art/palette'
import { rgb } from '../../world/art/paint'

export const SIZE = 26  // art pixels across
const SUPER = 4
const kept = new Map<string, string>()

const SYMBOLS: Record<string, (ctx: CanvasRenderingContext2D) => void> = {
	parachute: ctx => {
		ctx.fillStyle = rgb(C.cap)
		ctx.beginPath()
		ctx.arc(0, -6, 5, Math.PI, 0)
		ctx.fill()
		ctx.strokeStyle = rgb(C.tape)
		ctx.lineWidth = 0.5
		for (const x of [-5, -1.5, 1.5, 5]) {
			ctx.beginPath()
			ctx.moveTo(x, -6)
			ctx.lineTo(0, 0)
			ctx.stroke()
		}
	},
	magnet: ctx => {
		ctx.strokeStyle = rgb(C.cap)
		ctx.lineWidth = 2.4
		ctx.beginPath()
		ctx.arc(0, -5, 3.4, 0, Math.PI)
		ctx.stroke()
		ctx.fillStyle = rgb(C.aluminium)
		ctx.fillRect(-4.6, -9.4, 2.4, 2.6)
		ctx.fillRect(2.2, -9.4, 2.4, 2.6)
	},
	shield: ctx => {
		ctx.strokeStyle = rgb(C.accent)
		ctx.lineWidth = 1.6
		ctx.beginPath()
		ctx.arc(0, -5, 4.2, 0, Math.PI * 2)
		ctx.stroke()
	},
}

// a data URL, drawn once a part
export function icon(id: string): string {
	const found = kept.get(id)
	if (found) return found
	const big = document.createElement('canvas')
	big.width = big.height = SIZE * SUPER
	const ctx = big.getContext('2d')
	if (!ctx) throw new Error('icon: no 2D context')
	const p = part(id)
	const art = p.art ? artPart(p.art) : null
	const symbol = SYMBOLS[id]
	if (!art && !symbol) throw new Error(`icon: "${id}" has neither art nor a symbol`)
	// fit the part, standing on the icon's floor
	const d = 5
	const w = art ? (art.slot === 'fins' ? d * 2 : d) : 10
	const h = art ? art.h : 10
	const s = Math.min((SIZE - 4) / w, (SIZE - 4) / h) * SUPER
	ctx.translate(big.width / 2, big.height - (big.height - h * s) / 2)
	ctx.scale(s, s)
	if (art) art.draw(ctx, d, 0)
	else symbol(ctx)

	// down to art pixels, then every pixel solid or empty
	const small = document.createElement('canvas')
	small.width = small.height = SIZE
	const out = small.getContext('2d')
	if (!out) throw new Error('icon: no 2D context')
	out.drawImage(big, 0, 0, SIZE, SIZE)
	const image = out.getImageData(0, 0, SIZE, SIZE)
	const px = image.data
	for (let i = 0; i < px.length; i += 4) px[i + 3] = px[i + 3] > 110 ? 255 : 0
	out.putImageData(image, 0, 0)
	const url = small.toDataURL()
	kept.set(id, url)
	return url
}
