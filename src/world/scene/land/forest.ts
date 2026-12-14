// Trees: the far shore's treeline, pines and round broadleaf crowns standing close, each a dark
// silhouette with the light catching its sunward edge; and the big trees by the pad, drawn in metres
// at the pad's scale: a tall pine in tiers, and a broadleaf in bloom.
import { noise } from '../../random'
import { css, mixed, type Layer } from './tiles'
import type { Rgb } from '../../picture'

export type Woods = { color: Rgb, rim: Rgb, from: -1 | 1, seed: number, px: number, tall: number }

// a treeline along the foot, `tall` px at its highest, on a dark strip of bank
export function treeline(w: Woods): Layer {
	return (ctx, left, right) => {
		ctx.fillStyle = css(w.color)
		ctx.fillRect(left, -4, right - left, 10)
		for (let x = Math.floor(left / 4) * 4; x < right; x += 3 + noise(x * 0.7, w.seed) * 3) {
			const n = noise(x / 23, w.seed + 1) * 0.6 + noise(x / 5, w.seed + 2) * 0.4
			if (n < 0.28) continue
			const tall = w.tall * (0.35 + n * 0.75)
			const shade = mixed(w.color, [0, 0, 0], noise(x * 1.3, w.seed + 3) * 0.35)
			if (noise(x * 0.11, w.seed + 4) > 0.62) crown(ctx, x, tall, shade, w)
			else pine(ctx, x, tall, tall * 0.22, shade, w)
		}
	}
}

// a pine standing at x on y = 0, `tall` high, `wide` either side at its foot: stacked tiers, the
// sunward edge of each lit
function pine(ctx: CanvasRenderingContext2D, x: number, tall: number, wide: number, color: Rgb, w: Woods) {
	const tiers = Math.max(3, Math.round(tall / 7))
	for (let t = 0; t < tiers; t++) {
		const top = -tall + t * tall / (tiers + 1)
		const foot = top + tall / tiers * 1.5
		const half = wide * (0.35 + 0.65 * (t + 1) / tiers)
		ctx.fillStyle = css(color)
		ctx.beginPath()
		ctx.moveTo(x, top)
		ctx.lineTo(x - half, foot)
		ctx.lineTo(x + half, foot)
		ctx.fill()
		if (tall < 16) continue
		ctx.fillStyle = css(w.rim)
		ctx.beginPath()
		ctx.moveTo(x, top)
		ctx.lineTo(x + w.from * half, foot)
		ctx.lineTo(x + w.from * (half - w.px), foot)
		ctx.lineTo(x + w.from * w.px * 0.3, top + w.px * 1.5)
		ctx.fill()
	}
}

// a broadleaf at x: a round crown of a few clusters on a short trunk, lit on its sunward side
function crown(ctx: CanvasRenderingContext2D, x: number, tall: number, color: Rgb, w: Woods) {
	const r = tall * 0.34
	ctx.fillStyle = css(color)
	ctx.fillRect(x - w.px * 0.5, -tall * 0.4, w.px, tall * 0.4)
	for (const [dx, dy, k] of [[-0.55, 0.15, 0.75], [0.55, 0.1, 0.8], [0, -0.35, 1]]) {
		ctx.beginPath()
		ctx.arc(x + dx * r, -tall + r + dy * r, r * k, 0, Math.PI * 2)
		ctx.fill()
	}
	ctx.fillStyle = css(w.rim)
	ctx.beginPath()
	ctx.arc(x + w.from * r * 0.55, -tall + r * 0.7, r * 0.42, w.from < 0 ? Math.PI * 0.85 : -Math.PI * 0.15, w.from < 0 ? Math.PI * 1.35 : Math.PI * 0.35)
	ctx.lineTo(x + w.from * r * 0.3, -tall + r * 0.8)
	ctx.fill()
}

export type Tree = { trunk: Rgb, leaf: Rgb, dark: Rgb, lit: Rgb, rim: Rgb, bloom: Rgb | null, from: -1 | 1, seed: number }

// a tall pine by the pad, `tall` m, in tiers of needles drooping at their tips, lit along its sunward
// edges; drawn standing on y = 0
export function bigPine(ctx: CanvasRenderingContext2D, tall: number, t: Tree) {
	ctx.fillStyle = css(t.trunk)
	ctx.fillRect(-0.35, -tall * 0.3, 0.7, tall * 0.3)
	const tiers = 7
	for (let i = 0; i < tiers; i++) {
		const f = (i + 1) / tiers
		const top = -tall + (i * tall * 0.82) / tiers
		const foot = top + tall * 0.2
		const half = 0.6 + f * tall * 0.2 * (0.85 + noise(i, t.seed) * 0.3)
		ctx.fillStyle = css(t.dark)
		tier(ctx, top, foot, half)
		ctx.fillStyle = css(t.leaf)
		tier(ctx, top + 0.3, foot - 0.4, half * 0.8, t.from * half * 0.12)
		ctx.fillStyle = css(t.rim)
		ctx.beginPath()
		ctx.moveTo(0, top)
		ctx.lineTo(t.from * half, foot)
		ctx.lineTo(t.from * half * 0.82, foot - 0.25)
		ctx.lineTo(t.from * 0.15, top + 0.6)
		ctx.fill()
	}
}

function tier(ctx: CanvasRenderingContext2D, top: number, foot: number, half: number, lean = 0) {
	ctx.beginPath()
	ctx.moveTo(lean, top)
	ctx.quadraticCurveTo(-half * 0.6 + lean, foot - (foot - top) * 0.35, -half + lean, foot)
	ctx.lineTo(half + lean, foot)
	ctx.quadraticCurveTo(half * 0.6 + lean, foot - (foot - top) * 0.35, lean, top)
	ctx.fill()
}

// a broadleaf by the pad, `tall` m: a forked trunk under a crown of clusters, dark under, lit on the
// sunward side, and blossom scattered over it if it blooms
export function bigTree(ctx: CanvasRenderingContext2D, tall: number, t: Tree) {
	ctx.strokeStyle = css(t.trunk)
	ctx.lineCap = 'round'
	ctx.lineWidth = 0.9
	ctx.beginPath()
	ctx.moveTo(0, 0)
	ctx.quadraticCurveTo(0.4, -tall * 0.3, -0.2, -tall * 0.5)
	ctx.stroke()
	ctx.lineWidth = 0.5
	for (const s of [-1, 1]) {
		ctx.beginPath()
		ctx.moveTo(-0.1, -tall * 0.42)
		ctx.quadraticCurveTo(s * tall * 0.12, -tall * 0.5, s * tall * 0.22, -tall * 0.66)
		ctx.stroke()
	}
	const r = tall * 0.2
	const clusters: [number, number, number][] = []
	for (let i = 0; i < 9; i++) {
		const a = (i / 9) * Math.PI * 2 + noise(i, t.seed) * 0.6
		const d = i === 0 ? 0 : r * (0.9 + noise(i * 3, t.seed + 1) * 0.5)
		clusters.push([Math.cos(a) * d * 1.3, -tall * 0.72 + Math.sin(a) * d * 0.6, r * (0.6 + noise(i * 5, t.seed + 2) * 0.35)])
	}
	const layer = (color: Rgb, dx: number, dy: number, k: number) => {
		ctx.fillStyle = css(color)
		for (const [x, y, rr] of clusters) {
			ctx.beginPath()
			ctx.arc(x + dx * rr, y + dy * rr, rr * k, 0, Math.PI * 2)
			ctx.fill()
		}
	}
	layer(t.dark, 0, 0.1, 1)
	layer(t.leaf, t.from * 0.15, -0.15, 0.8)
	layer(t.lit, t.from * 0.4, -0.4, 0.42)
	if (t.bloom) {
		ctx.fillStyle = css(t.bloom)
		for (let i = 0; i < 60; i++) {
			const [x, y, rr] = clusters[i % clusters.length]
			const a = noise(i * 7.1, t.seed + 3) * Math.PI * 2
			const d = noise(i * 3.3, t.seed + 4) * rr
			ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.35, 0.35)
		}
	}
}
