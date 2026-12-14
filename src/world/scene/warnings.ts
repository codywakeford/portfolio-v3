// What's coming from off the screen, as arrows pressed against its edge where it will come in, outside
// the HUD: danger (a chevron in the flier's colour and a red "!", blinking faster for faster things),
// coins (gold, with a coin) and fuel (red, with a can). Only what's ahead of the rocket, and only as
// far off as its radar reaches, in screens (coins and fuel half as far, so the edges don't fill with
// them), fading in as it comes: faint at the radar's edge, bright about to arrive. A group of coins is
// one arrow.
import { coin, fuel } from '../art/pickups'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import { FLIERS } from '../levels/fliers'
import type { FlightView } from '../play'

const EDGE = 9          // px in from the screen's edge an arrow's tip sits
const ICON = 20         // px from the arrow to its icon, inwards
const FAINT = 0.15      // how bright an arrow is at the radar's edge
const LOOT = 0.5        // the share of the radar's reach coins and fuel are shown from
const GOLD: Rgb = [1, 0.8, 0.25]
const RED: Rgb = [1, 0.3, 0.25]
const CHEVRON = [[0, 0], [-1, -1], [-2, -2], [-1, 1], [-2, 2]]
const BANG = [[0, -3], [0, -2], [0, -1], [0, 1]]

type Sign = { x: number, y: number, color: Rgb, icon: 'danger' | 'coin' | 'fuel', reach: number }

export function warnings(p: Picture, cam: Camera, view: FlightView, t: number) {
	// with no radar on board nothing's warned of: what's coming arrives unannounced
	if (view.radar <= 0) return
	for (const s of signs(view, t)) arrow(p, cam, s)
}

function signs(view: FlightView, t: number): Sign[] {
	const out: Sign[] = []
	for (const f of view.fliers) {
		if (f.struck || f.y < view.y) continue
		const k = FLIERS[f.id]
		if (Math.sin(t * (4 + k.speed[1] / 12)) < 0) continue
		out.push({ x: f.x, y: f.y, color: k.light, icon: 'danger', reach: view.radar })
	}
	// a group at its lowest coin, the one met first, so a group coming onto the screen has no arrow;
	// the key is its cell's, then which coin
	const groups = new Map<string, { x: number, y: number, fuel: boolean }>()
	for (const c of view.pickups) {
		const cell = c.key.slice(0, c.key.lastIndexOf(':'))
		const g = groups.get(cell)
		if (!g || c.y < g.y) groups.set(cell, { x: c.x, y: c.y, fuel: c.kind === 'fuel' })
	}
	for (const g of groups.values()) {
		if (g.y < view.y) continue
		out.push({ x: g.x, y: g.y, color: g.fuel ? RED : GOLD, icon: g.fuel ? 'fuel' : 'coin', reach: view.radar * LOOT })
	}
	return out
}

function arrow(p: Picture, cam: Camera, s: Sign) {
	const { w, h } = cam.view
	const x = cam.x(s.x)
	const y = cam.y(s.y)
	if (x > 0 && x < w && y > 0 && y < h) return
	if (x < -w * s.reach || x > w * (1 + s.reach) || y < -h * s.reach) return
	// how far off the screen it is, in screens, as a share of the radar's reach
	const off = Math.max(-x / w, (x - w) / w, -y / h, 0) / s.reach
	const alpha = 0.95 * (1 - (1 - FAINT) * Math.min(1, off))
	const ex = Math.min(w - EDGE, Math.max(EDGE, x))
	const ey = Math.min(h - EDGE, Math.max(EDGE, y))
	const a = Math.atan2(y - ey, x - ex)
	const px = p.pixel()
	for (const [u, v] of CHEVRON) {
		p.dot(ex + (u * Math.cos(a) - v * Math.sin(a)) * px * 3, ey + (u * Math.sin(a) + v * Math.cos(a)) * px * 3, 3, s.color, alpha)
	}
	const ix = ex - Math.cos(a) * ICON
	const iy = ey - Math.sin(a) * ICON
	if (s.icon === 'danger') {
		for (const [u, v] of BANG) p.dot(ix + u * px * 3, iy + v * px * 3, 3, RED, alpha)
		return
	}
	const k = px * 1.8
	if (s.icon === 'coin') p.sprite(`warn:coin:${k}`, { w: 8 * k, h: 8 * k, x: 4 * k, y: 4 * k }, ctx => { ctx.scale(k, k); coin(ctx, 0) }, ix, iy, alpha)
	else p.sprite(`warn:fuel:${k}`, { w: 6 * k, h: 8 * k, x: 3 * k, y: 4 * k }, ctx => { ctx.scale(k, k); fuel(ctx) }, ix, iy, alpha)
}
