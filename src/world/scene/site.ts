// The launch site: the pad the player has, and the rocket standing on it, each piece its own sprite
// so a hovered or chosen one is traced round its own pixels. A trace is baked with the art (its key
// says so), and a marked part is drawn last, so its ring sits over its neighbours.
import { blink, drawBeacon, layout, pad, part, type Build, type Piece } from '../art'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import type { Mark, Play } from '../play'

const RING: Record<NonNullable<Mark>, Rgb> = {
	hover: [0.9, 0.93, 1],
	open: [0.42, 0.66, 1],
}

export function Site(opts: { play: Play }) {
	return {
		draw(p: Picture, cam: Camera, t: number) {
			const m = cam.ppm
			const g = cam.ground
			// the site stands under 96 m tall: once it's below the screen there's nothing to draw
			if (g - 96 * m > cam.view.h) return
			const here = pad(opts.play.pad())
			const padMark = opts.play.mark('pad')
			p.sprite(`pad:${here.id}:${m}:${padMark}`, { w: 130 * m, h: 96 * m, x: 66 * m, y: 92 * m, ring: ring(padMark) }, ctx => {
				ctx.scale(m, m)
				here.draw(ctx)
			}, cam.x(0), g)
			if (here.beacon) {
				const on = blink(t)
				p.sprite(`beacon:${m}:${on}`, { w: 8 * m, h: 8 * m, x: 4 * m, y: 4 * m }, ctx => {
					ctx.scale(m, m)
					drawBeacon(ctx, on)
				}, cam.x(here.beacon.x), g + here.beacon.y * m)
			}

			// the rocket stands on the deck only while it isn't flying
			if (opts.play.flight()) return
			const pieces = layout(opts.play.rocket()).filter(piece => piece.id !== null).map(piece => ({ piece: piece, mark: opts.play.mark(piece.socket) }))
			pieces.sort((a, b) => Number(a.mark !== null) - Number(b.mark !== null) || Number(b.piece.slot === 'booster') - Number(a.piece.slot === 'booster'))
			const foot = g - here.deck * m
			for (const { piece, mark } of pieces) drawPiece(p, piece, mark, cam.x(piece.x), foot - piece.y * m, m)
			vent(p, cam, opts.play.rocket(), foot, t)
		},
	}
}

// a rocket that burns something cold breathes: wisps of it boiling off the side of its bottom tank,
// drifting away and down
const COLD = ['kerosene', 'hydrolox']
const WISPS = 16
function vent(p: Picture, cam: Camera, build: Build, foot: number, t: number) {
	const stage = build.stages[0]
	if (t === 0 || !stage?.engine || !stage.tank || !COLD.includes(part(stage.engine).family)) return
	const tall = part(stage.engine).h + part(stage.tank).h * 0.72
	for (let i = 0; i < WISPS; i++) {
		const age = (t * 0.42 + i / WISPS) % 1
		const x = stage.d / 2 + 0.4 + age * 10 + Math.sin(i * 7 + t) * age * 1.4
		const y = tall - age * age * 9 + Math.sin(i * 3.1) * 0.7
		p.dot(cam.x(x), foot - y * cam.ppm, age > 0.25 ? 2 : 1, [0.92, 0.94, 1], 0.5 * (1 - age) * Math.min(1, age * 8))
	}
}

export type Site = ReturnType<typeof Site>

function drawPiece(p: Picture, piece: Piece, mark: Mark, x: number, y: number, m: number) {
	const w = piece.w * 2.4 + 2
	const h = piece.h + 2
	p.sprite(`piece:${piece.look}:${m}:${mark}`, { w: w * m, h: h * m, x: w / 2 * m, y: (h - 1) * m, ring: ring(mark) }, ctx => {
		ctx.scale(m, m)
		piece.draw(ctx, 0)
	}, x, y)
}

function ring(mark: Mark) {
	return mark ? RING[mark] : undefined
}
