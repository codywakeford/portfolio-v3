// Icons for the tree, drawn small and snapped to pixels, so the panels match the pixel-art world without
// a GPU. A part that's on the rocket is its own art; anything else has a symbol placed by hand
// (symbols.ts); and a rocket stands whole in a tall one. All end the same way: every pixel solid or
// empty, its tones cut to a few steps, and a dark line round the outside, so the set reads as one hand's.
import { part } from '../../game/parts'
import { art as artOf, build } from '../../game/ship'
import { rocket } from '../../game/rockets'
import { drawRocket, height, pad, part as artPart, reach } from '../../world/art'
import { C } from '../../world/art/palette'
import { SYMBOLS, pen } from './symbols'

export const SIZE = 26   // art pixels across
export const TALL = { w: 30, h: 52 }
const SUPER = 4
const GRID = 22          // the symbols' own, with room round it for the line
const TONES = 7
const LINE = [10, 12, 20]
const kept = new Map<string, string>()

// a data URL, drawn once a part
export function icon(id: string): string {
	const found = kept.get(id)
	if (found) return found
	const symbol = SYMBOLS[id]
	const small = symbol ? sheet(SIZE, SIZE, ctx => {
		ctx.translate((SIZE - GRID) / 2, (SIZE - GRID) / 2)
		symbol(pen(ctx))
	}) : shrunk(SIZE, SIZE, ctx => picture(ctx, id))
	return keep(id, small)
}

export function rocketIcon(id: string): string {
	const key = `rocket:${id}`
	const found = kept.get(key)
	if (found) return found
	const art = build(rocket(id).ship)
	return keep(key, shrunk(TALL.w, TALL.h, ctx => {
		const s = Math.min((TALL.w - 4) / (reach(art) * 2), (TALL.h - 4) / height(art))
		ctx.translate(TALL.w / 2, TALL.h - 2)
		ctx.scale(s, s)
		drawRocket(ctx, art, 0)
	}))
}

// a part's own art, or the pad's, as big as fits, standing in the middle
function picture(ctx: CanvasRenderingContext2D, id: string) {
	const p = part(id)
	if (!p.art) throw new Error(`icon: "${id}" has neither art nor a symbol`)
	const ground = p.slot === 'pad' ? pad(p.art) : null
	const art = ground ? null : artPart(artOf(id))
	const d = art?.d ?? 6
	const w = ground ? ground.size.w : art?.slot === 'fins' ? d * 2.1 : art?.slot === 'nose' ? d * 1.3 : d * 1.15
	const h = ground ? ground.size.h : art?.h ?? 10
	const s = Math.min((SIZE - 4) / w, (SIZE - 4) / h)
	ctx.translate(SIZE / 2, SIZE - (SIZE - h * s) / 2)
	ctx.scale(s, s)
	if (ground) ground.draw(ctx)
	else art?.draw(ctx, d, 0, art.skin ?? C.hull)
	// fins with nothing between them read as two scraps: the body they're on, faintly
	if (art?.slot === 'fins') {
		ctx.fillStyle = 'rgb(70, 76, 94)'
		ctx.fillRect(-d / 2, -h, d, h)
	}
}

function sheet(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
	const canvas = document.createElement('canvas')
	canvas.width = w
	canvas.height = h
	const ctx = canvas.getContext('2d')
	if (!ctx) throw new Error('icon: no 2D context')
	ctx.save()
	draw(ctx)
	ctx.restore()
	return { canvas: canvas, ctx: ctx }
}

// drawn big and brought down, so what's finer than a pixel is averaged into it
function shrunk(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
	const big = sheet(w * SUPER, h * SUPER, ctx => {
		ctx.scale(SUPER, SUPER)
		draw(ctx)
	})
	return sheet(w, h, ctx => ctx.drawImage(big.canvas, 0, 0, w, h))
}

function keep(key: string, s: ReturnType<typeof sheet>): string {
	const { width: w, height: h } = s.canvas
	const image = s.ctx.getImageData(0, 0, w, h)
	const px = image.data
	const solid = Uint8Array.from({ length: w * h }, (_, i) => px[i * 4 + 3] > 105 ? 1 : 0)
	const at = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && solid[y * w + x] === 1
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const i = (y * w + x) * 4
		if (at(x, y)) {
			// lifted a little: it's seen against the dark, at a glance
			const v = Math.max(px[i], px[i + 1], px[i + 2], 1)
			const to = Math.min(255, Math.ceil(Math.min(255, v * 1.12 + 14) / 255 * TONES) / TONES * 255)
			for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, px[i + k] * to / v)
			px[i + 3] = 255
			continue
		}
		const beside = at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1)
		for (let k = 0; k < 3; k++) px[i + k] = LINE[k]
		px[i + 3] = beside ? 255 : 0
	}
	s.ctx.putImageData(image, 0, 0)
	const url = s.canvas.toDataURL()
	kept.set(key, url)
	return url
}
