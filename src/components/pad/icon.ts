// A part's icon: its rocket art drawn small and snapped to pixels (hard edges, no smoothing), so the
// trees match the pixel-art world without a GPU. What isn't drawn on the rocket (gadgets, staging)
// gets a symbol.
import { part } from '../../game/parts'
import { pad, part as artPart } from '../../world/art'
import { C } from '../../world/art/palette'
import { rgb } from '../../world/art/paint'

export const SIZE = 26  // art pixels across
const SUPER = 4
const kept = new Map<string, string>()

const SYMBOLS: Record<string, (ctx: CanvasRenderingContext2D) => void> = {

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
	// staging: stages stacked with a gap where they part
	decoupler: ctx => stages(ctx, 2),
	'third-stage': ctx => stages(ctx, 3),
	shield: ctx => {
		ctx.strokeStyle = rgb(C.accent)
		ctx.lineWidth = 1.6
		ctx.beginPath()
		ctx.arc(0, -5, 4.2, 0, Math.PI * 2)
		ctx.stroke()
	},
}

function stages(ctx: CanvasRenderingContext2D, n: number) {
	const h = 10 / n
	for (let i = 0; i < n; i++) {
		ctx.fillStyle = rgb(i === n - 1 ? C.accent : C.aluminium)
		ctx.fillRect(-2.2, -(i + 1) * h + 0.5, 4.4, h - 1.1)
	}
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
	const ground = p.slot === 'pad' && p.art ? pad(p.art) : null
	const art = p.art && !ground ? artPart(p.art) : null
	const symbol = SYMBOLS[id]
	if (!art && !ground && !symbol) throw new Error(`icon: "${id}" has neither art nor a symbol`)
	// fit the part (at the width it's drawn, if it's a body), or the pad, standing on the icon's floor
	const d = art?.d ?? 5
	const w = ground ? ground.size.w : art ? (art.slot === 'fins' ? d * 2 : d * 1.1) : 10
	const h = ground ? ground.size.h : art ? art.h : 10
	const s = Math.min((SIZE - 4) / w, (SIZE - 4) / h) * SUPER
	ctx.translate(big.width / 2, big.height - (big.height - h * s) / 2)
	ctx.scale(s, s)
	if (ground) ground.draw(ctx)
	else if (art) art.draw(ctx, d, 0)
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
