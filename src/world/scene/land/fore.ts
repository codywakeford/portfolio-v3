// The foreground: what stands between you and the lake at the screen's bottom corners, nearer than
// the pad, so on a launch it slides away fastest. It frames the scene, so it's nearly a silhouette:
// a grassy mound falling to the water, a bush on it, reeds and bulrushes at its foot, and only a thread
// of light along what faces the sun. In px, standing in the water, painted in art pixels.
import { noise } from '../../random'
import { css, mixed } from './tiles'
import type { Rgb } from '../../picture'

export type Near = { dark: Rgb, rim: Rgb, seed: number }

export const CORNER = { w: 420, h: 190 }
const PX = 2

// a corner from the screen's edge at x = 0 inwards, standing on y = 0; the right one is drawn flipped
export function corner(ctx: CanvasRenderingContext2D, n: Near) {
	const back = mixed(n.dark, n.rim, 0.07)
	const thread = mixed(n.dark, n.rim, 0.3)
	reeds(ctx, back, 150, 250, 0.8, n.seed + 40)
	// the mound: high at the edge, falling away to the water, and a bush standing on its shoulder
	const mound = (x: number) => 92 * Math.pow(Math.max(0, 1 - x / 330), 1.5) + 7 * noise(x / 26, n.seed)
	for (let x = 0; x < 345; x += PX) {
		const ground = x > 330 ? 0 : mound(x)
		let bush = 0
		for (const [bx, r] of [[18, 46], [58, 38], [92, 28], [120, 19]]) {
			const d = Math.abs(x - bx) / r
			if (d < 1) bush = Math.max(bush, mound(bx) + r * 0.95 * Math.sqrt(1 - d * d) + (noise(x / 5, n.seed + 1) - 0.5) * 9)
		}
		const top = Math.max(ground, bush)
		bar(ctx, n.dark, x, top)
		// the light catches the leaves and the grass that lean inwards, to the sun
		if (bush > ground && noise(x / 7, n.seed + 2) > 0.62) dot(ctx, thread, x, top - PX * (1 + Math.floor(noise(x, n.seed + 3) * 3)))
		if (ground > 4 && bush <= ground) blade(ctx, noise(x / 3, n.seed + 4) > 0.8 ? thread : n.dark, x, ground, 5 + noise(x / 4, n.seed + 5) * 17, noise(x / 11, n.seed + 6) * 8 - 2)
	}
	reeds(ctx, n.dark, 205, 395, 1, n.seed + 60)
}

function bar(ctx: CanvasRenderingContext2D, color: Rgb, x: number, top: number) {
	ctx.fillStyle = css(color)
	ctx.fillRect(x, -Math.round(top / PX) * PX, PX, Math.round(top / PX) * PX + 12)
}

function dot(ctx: CanvasRenderingContext2D, color: Rgb, x: number, y: number) {
	ctx.fillStyle = css(color)
	ctx.fillRect(x, -Math.round(y / PX) * PX, PX, PX)
}

// one blade from (x, y) up, leaning over as it goes
function blade(ctx: CanvasRenderingContext2D, color: Rgb, x: number, y: number, tall: number, lean: number) {
	for (let h = 0; h < tall; h += PX) dot(ctx, color, Math.round((x + lean * (h / tall) ** 2) / PX) * PX, y + h)
}

// reeds standing in the water between x0 and x1, fewer and shorter further out, some with a bulrush's head
function reeds(ctx: CanvasRenderingContext2D, color: Rgb, x0: number, x1: number, k: number, seed: number) {
	for (let x = x0, i = 0; x < x1; i++, x += 5 + noise(i * 2.3, seed) * 15) {
		const out = (x - x0) / (x1 - x0)
		const tall = (34 + noise(i * 3.1, seed + 1) * 74) * (1 - out * 0.55) * k
		const lean = (noise(i * 4.7, seed + 2) - 0.35) * 22
		blade(ctx, color, x, -10, tall + 10, lean)
		if (noise(i * 5.9, seed + 3) < 0.6) continue
		ctx.fillStyle = css(color)
		ctx.fillRect(Math.round((x + lean * 0.8) / PX) * PX - PX, -Math.round(tall / PX) * PX + 4, PX * 3, 14)
	}
}
