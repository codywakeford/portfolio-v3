// Icons drawn from the art, small and snapped to pixels (hard edges, no smoothing), so the panels match
// the pixel-art world without a GPU: a part's (what isn't drawn on the rocket, gadgets and staging,
// gets a symbol), and a whole rocket's for the advancement tree.
import { part } from '../../game/parts'
import { build } from '../../game/ship'
import { rocket } from '../../game/rockets'
import { home } from '../../game/tree'
import { drawRocket, height, pad, part as artPart, reach } from '../../world/art'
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
	// a dish, and the arc of what it hears
	radar: ctx => {
		ctx.strokeStyle = rgb(C.aluminium)
		ctx.lineWidth = 1.6
		ctx.beginPath()
		ctx.arc(-1, -3, 5, Math.PI * 0.75, Math.PI * 1.75)
		ctx.stroke()
		ctx.fillStyle = rgb(C.aluminium)
		ctx.fillRect(-1.6, -3.6, 1.6, 4.6)
		ctx.strokeStyle = rgb(C.accent)
		ctx.lineWidth = 1.2
		ctx.beginPath()
		ctx.arc(-1, -3, 8.5, Math.PI * 1.55, Math.PI * 1.95)
		ctx.stroke()
	},
	// a plate with its rivets
	armour: ctx => {
		ctx.fillStyle = rgb(C.aluminium)
		ctx.fillRect(-4.6, -10, 9.2, 9.6)
		ctx.fillStyle = rgb(C.cap)
		for (const [x, y] of [[-3.4, -8.8], [2.2, -8.8], [-3.4, -2.6], [2.2, -2.6]]) ctx.fillRect(x, y, 1.2, 1.2)
	},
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

// a rocket of the tree, whole, standing in a tall icon; a planned one has no art yet, so it's a
// silhouette of its parent
export const TALL = { w: 22, h: 40 }

export function rocketIcon(id: string): string {
	const key = `rocket:${id}`
	const found = kept.get(key)
	if (found) return found
	let r = rocket(id)
	while (!r.ship) {
		const under = home(r.id)
		if (!under) throw new Error(`icon: "${id}" has no rocket to draw`)
		r = under
	}
	if (!r.ship) throw new Error(`icon: "${id}" has no rocket to draw`)
	const art = build(r.ship)
	const big = document.createElement('canvas')
	big.width = TALL.w * SUPER
	big.height = TALL.h * SUPER
	const ctx = big.getContext('2d')
	if (!ctx) throw new Error('icon: no 2D context')
	const s = Math.min((TALL.w - 2) / (reach(art) * 2), (TALL.h - 2) / height(art)) * SUPER
	ctx.translate(big.width / 2, big.height - SUPER)
	ctx.scale(s, s)
	drawRocket(ctx, art, 0)
	const small = document.createElement('canvas')
	small.width = TALL.w
	small.height = TALL.h
	const out = small.getContext('2d')
	if (!out) throw new Error('icon: no 2D context')
	out.drawImage(big, 0, 0, TALL.w, TALL.h)
	const image = out.getImageData(0, 0, TALL.w, TALL.h)
	const px = image.data
	for (let i = 0; i < px.length; i += 4) px[i + 3] = px[i + 3] > 110 ? 255 : 0
	out.putImageData(image, 0, 0)
	const url = small.toDataURL()
	kept.set(key, url)
	return url
}
