// What's coming from off the screen, as arrows pressed against its edge where it will come in: what's
// flying across towards the rocket's line (a chevron in its colour and a red "!", blinking faster for
// faster things), and the nearest fuel can ahead (red, with a can). Only as far off as its radar
// reaches, in screens (fuel half as far), fading in as it comes: faint at the radar's edge, bright about
// to arrive.
import { fuel } from '../art/pickups'
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import { FLIERS } from '../levels/fliers'
import type { FlightView } from '../play'

const EDGE = 9          // px in from the screen's edge an arrow's tip sits
const ICON = 20         // px from the arrow to its icon, inwards
const FAINT = 0.15      // how bright an arrow is at the radar's edge
const BELOW = 40        // m under the rocket something flying across can still matter
const LOOT = 0.5        // the share of the radar's reach fuel is shown from
const RED: Rgb = [1, 0.3, 0.25]
const CHEVRON = [[0, 0], [-1, -1], [-2, -2], [-1, 1], [-2, 2]]
const BANG = [[0, -3], [0, -2], [0, -1], [0, 1]]

type Sign = { x: number, y: number, color: Rgb, icon: 'danger' | 'fuel', reach: number }

export function warnings(p: Picture, cam: Camera, view: FlightView, t: number) {
	// with no radar on board nothing's warned of: what's coming arrives unannounced
	if (view.radar <= 0) return
	for (const s of signs(view, t)) arrow(p, cam, s)
}

function signs(view: FlightView, t: number): Sign[] {
	const out: Sign[] = []
	for (const f of view.fliers) {
		// what's coming down the screen shows itself; what's coming in from the side doesn't
		if (f.struck || f.y < view.y - BELOW || !['cross', 'glide', 'flit'].includes(FLIERS[f.id].motion) || (view.x - f.x) * f.dir <= 0) continue
		const k = FLIERS[f.id]
		if (Math.sin(t * (4 + k.speed[1] / 12)) < 0) continue
		out.push({ x: f.x, y: f.y, color: k.light, icon: 'danger', reach: view.radar })
	}
	// the nearest fuel ahead, whichever way it's heading
	const can = view.pickups
		.filter(c => c.kind === 'fuel' && (c.x - view.x) * Math.sin(view.angle) + (c.y - view.y) * Math.cos(view.angle) > 0)
		.sort((a, b) => Math.hypot(a.x - view.x, a.y - view.y) - Math.hypot(b.x - view.x, b.y - view.y))[0]
	if (can) out.push({ x: can.x, y: can.y, color: RED, icon: 'fuel', reach: view.radar * LOOT })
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
	p.sprite(`warn:fuel:${k}`, { w: 6 * k, h: 8 * k, x: 3 * k, y: 4 * k }, ctx => { ctx.scale(k, k); fuel(ctx) }, ix, iy, alpha)
}
