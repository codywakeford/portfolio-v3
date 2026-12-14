// Icons drawn from the art, small and snapped to pixels (hard edges, no smoothing), so the panels match
// the pixel-art world without a GPU: a part's (what isn't drawn on the rocket, gadgets and staging,
// gets a symbol), and a whole rocket's for the advancement tree.
import { part } from '../../game/parts'
import { build } from '../../game/ship'
import { rocket } from '../../game/rockets'
import { home } from '../../game/tree'
import { drawRocket, height, pad, part as artPart, reach } from '../../world/art'
import { SYMBOLS } from './symbols'

export const SIZE = 26  // art pixels across
const SUPER = 4
const kept = new Map<string, string>()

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
