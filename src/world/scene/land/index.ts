// The land, back to front, each layer at its own depth so they part as the camera climbs: the far
// snowy peaks either side of the low sun, a nearer range, wooded hills with mist at their feet, a
// flock crossing now and then; the far shore's treeline; the spit the pad stands on, its big trees and
// lanterns, its grass swaying; and the foreground at the screen's corners, with fireflies over the
// bank. Each layer sinks into the theme's fog towards its foot, and the sun's light hangs in the air
// between them, so the further off the paler. Everything over the water is mirrored in it.
import { fractal, noise } from '../../random'
import { BANK, FAR, SHORE, shoreline, waterline } from '../lake'
import { tiles, mixed, scaled, fog, skirt } from './tiles'
import { mountains, hills, peaks } from './mountains'
import { treeline, bigPine, bigTree, type Tree } from './forest'
import { bank, tufts, lantern, LANTERNS, LAMP, type Ground } from './bank'
import { corner, CORNER, type Near } from './fore'
import { Life } from './life'
import type { Level } from '../../levels'
import type { Theme } from '../../themes'
import type { Camera } from '../../camera'
import type { Picture } from '../../picture'

// the far layers: their depth, how high they rise over their foot (px), how far into the fog they are
// at their top and at their foot, and how much of the sun's haze hangs in front of them
const BACK = [
	{ id: 'peaks', depth: FAR, rise: 340, fog: [0.22, 0.86], haze: 0.75 },
	{ id: 'range', depth: 0.12, rise: 210, fog: [0.1, 0.72], haze: 0.5 },
	{ id: 'hills', depth: 0.3, rise: 120, fog: [0.02, 0.55], haze: 0.3 },
] as const
const SKIRT = 4            // px of each far layer baked under its foot, down to the shore; a rect carries it on
const WOODS = { depth: SHORE.depth, tall: 40 }
const HEADLAND = { near: 66, far: 150 }   // m either side of the pad it reaches: at the pad, and at the far shore
const NEAR = 1.35          // the foreground's depth
const SWAY = { frames: 16, rate: 5 }   // the grass's frames, and frames a second
const TREES: { x: number, tall: number, kind: 'pine' | 'bloom' }[] = [
	{ x: -52, tall: 27, kind: 'pine' },
	{ x: -61, tall: 19, kind: 'pine' },
	{ x: 47, tall: 17, kind: 'bloom' },
	{ x: 60, tall: 22, kind: 'pine' },
]

export function Land(opts: { level: Level, theme: Theme }) {
	const seed = opts.level.seed
	const th = opts.theme
	const rim = th.light.rim
	const land = th.land
	const life = Life({ seed: seed, fog: mixed(th.fog, th.sky.horizon, 0.3), dark: scaled(land.range, 0.6), glow: th.glow })
	const far = peaks({ seed: seed + 1, gap: 300, every: 270, low: 120, high: 320 })
	const nearer = peaks({ seed: seed + 2, gap: 360, every: 210, low: 90, high: 200 })
	const PAINT = {
		peaks: (px: number) => mountains({ peaks: far, foot: 70, color: land.peaks, lit: mixed(land.peaks, rim, 0.4), snow: { line: 205, lit: land.snow, shade: mixed(land.snow, land.peaks, 0.6) }, below: SKIRT, seed: seed + 1, px: px }),
		range: (px: number) => mountains({ peaks: nearer, foot: 46, color: land.range, lit: mixed(land.range, rim, 0.24), snow: null, below: SKIRT, seed: seed + 2, px: px }),
		hills: (px: number) => hills({ color: land.hills, back: mixed(land.hills, land.range, 0.45), height: x => 16 + fractal(x / 260, seed + 3, 3) * 74, teeth: 9, below: SKIRT, seed: seed + 3, px: px }),
	}
	// each far layer's colour under its foot: its land as deep in the fog as its foot is
	const under = { peaks: mixed(land.peaks, th.fog, BACK[0].fog[1]), range: mixed(land.range, th.fog, BACK[1].fog[1]), hills: mixed(land.hills, th.fog, BACK[2].fog[1]) }
	const ground: Ground = { grass: land.grass, earth: land.earth, stone: land.stone, rim: rim, dark: land.near, bloom: land.bloom, wood: mixed(land.earth, land.near, 0.5), seed: seed + 40 }
	// a pine's needles, or a tree in blossom, dark under and lit on the side to the sun, which is over the pad
	const blossom = scaled(land.bloom[0], 0.8)
	const tree = (bloom: boolean, x: number, s: number): Tree => bloom
		? { trunk: land.near, leaf: mixed(blossom, land.forest, 0.42), dark: mixed(blossom, land.forest, 0.72), lit: blossom, rim: mixed(blossom, rim, 0.4), from: x < 0 ? 1 : -1, seed: s }
		: { trunk: land.near, leaf: mixed(land.near, land.grass, 0.6), dark: mixed(land.near, land.forest, 0.3), lit: land.grass, rim: mixed(land.near, rim, 0.42), from: x < 0 ? 1 : -1, seed: s }
	const field = mixed(land.grass, land.hills, 0.35)
	const near: Near = { dark: land.near, rim: rim, seed: seed + 90 }

	// the headland behind the pad, from the far shore down to the grass: widest where it leaves the
	// shore, a row of art pixels at a time, since the two part as the camera climbs. Dark under the trees,
	// lighter as it nears, with tussocks lying across it
	const meadow = (p: Picture, cam: Camera, shore: number) => {
		const px = p.pixel()
		const deep = cam.ground - shore
		const rows = Math.ceil(deep / px)
		for (let i = 0; i <= rows; i++) {
			const back = 1 - i / rows
			const y = shore + i * px
			const half = (HEADLAND.near + (HEADLAND.far - HEADLAND.near) * back ** 1.3) * cam.ppm
			const left = cam.x(0) - half - noise(i * 0.8, seed + 61) * 26
			const right = cam.x(0) + half + noise(i * 0.8, seed + 62) * 26
			const color = mixed(land.forest, field, (1 - back) ** 0.8)
			p.rect(left, y, right - left, px, color)
			// the last of the light along its edges, where it meets the water
			for (const [x, w] of [[left, 8], [right - 14, 14]]) p.rect(x, y, w * (0.5 + noise(i, seed + 63)), px, mixed(color, rim, 0.12))
			for (let k = 0; k < 7; k++) {
				const at = left + noise(i * 7.7 + k * 13.1, seed + 64) * (right - left - 40)
				p.rect(at, y, 6 + noise(i * 3.1 + k * 5.7, seed + 65) * 30, px, k % 3 ? scaled(color, 0.82) : mixed(color, rim, 0.1))
			}
		}
	}

	return {
		// the far layers, mirrored in the lake, mist at the hills' feet, a flock now and then
		back(p: Picture, cam: Camera, t: number) {
			const px = p.pixel()
			const shore = shoreline(cam)
			for (const layer of BACK) {
				const at = cam.depth(layer.depth)
				const foot = at.ground - SHORE.behind - SKIRT
				const paint = PAINT[layer.id](px)
				p.mirror(shore)
				tiles(p, `land:${layer.id}:${px}`, cam.view, { centre: at.x(0), foot: foot, rise: layer.rise, below: SKIRT }, (ctx, left, right) => {
					paint(ctx, left, right)
					fog(ctx, left, right, layer.rise, SKIRT, th.fog, layer.fog[0], layer.fog[1], under[layer.id])
				})
				skirt(p, cam.view, foot + SKIRT, shore, under[layer.id])
				p.glow(cam.view.w * th.sun.x, at.ground - 150, 620, th.sun.color, th.sun.haze * layer.haze, 0.62, 9)
				p.mirror(null)
				if (layer.id === 'hills') life.mist(p, cam, at.x(0), foot - 8, t)
			}
			life.birds(p, cam, t)
		},
		// the far shore's treeline, then the spit: its trees, lanterns, the bank and its grass, all
		// mirrored about the water round it
		front(p: Picture, cam: Camera, t: number) {
			const px = p.pixel()
			const m = cam.ppm
			const shore = shoreline(cam)
			if (shore - 60 < cam.view.h) {
				const at = cam.depth(WOODS.depth)
				p.mirror(shore + 2)
				tiles(p, `land:woods:${px}`, cam.view, { centre: at.x(0), foot: shore, rise: WOODS.tall * 1.3, below: 4 }, treeline({ color: land.forest, back: mixed(land.forest, land.hills, 0.6), seed: seed + 5, px: px, tall: WOODS.tall }))
			}
			p.mirror(null)
			if (cam.ground - 40 * m > cam.view.h) return
			meadow(p, cam, shore)
			p.mirror(waterline(cam))
			for (const [i, tr] of TREES.entries()) {
				const box = { w: tr.tall * 0.9 * m, h: (tr.tall + 2) * m, x: tr.tall * 0.45 * m, y: (tr.tall + 1) * m, kind: 'land' as const }
				p.sprite(`tree:${i}:${m}`, box, ctx => {
					ctx.scale(m, m)
					if (tr.kind === 'pine') bigPine(ctx, tr.tall, tree(false, tr.x, seed + i), px / m)
					else bigTree(ctx, tr.tall, tree(true, tr.x, seed + i), px / m)
				}, cam.x(tr.x), cam.ground)
			}
			for (const [i, x] of LANTERNS.entries()) {
				p.sprite(`lantern:${m}`, { w: 3 * m, h: 6 * m, x: 1 * m, y: 5 * m, kind: 'land' }, ctx => {
					ctx.scale(m, m)
					lantern(ctx, ground, th.glow)
				}, cam.x(x), cam.ground)
				// a lamp breathes, slowly
				const lit = 1 + 0.1 * Math.sin(t * 1.3 + i * 2) + 0.08 * (noise(t * 2.2, i) - 0.5)
				p.glow(cam.x(x + 0.95), cam.y(LAMP + 0.15), 15 * m, th.glow, 0.42 * lit)
				p.glow(cam.x(x + 0.95), cam.y(LAMP + 0.15), 3.2 * m, th.glow, 0.6 * lit)
			}
			const span = 156
			p.sprite(`bank:${m}`, { w: span * m, h: (BANK + 2) * m, x: span / 2 * m, y: 1 * m, kind: 'land' }, ctx => {
				ctx.scale(m, m)
				bank(ctx, ground, px / m)
			}, cam.x(0), cam.ground)
			const frame = Math.floor(t * SWAY.rate) % SWAY.frames
			p.sprite(`tufts:${m}:${frame}`, { w: span * m, h: 13 * m, x: span / 2 * m, y: 5 * m, kind: 'land' }, ctx => {
				ctx.scale(m, m)
				tufts(ctx, ground, frame / SWAY.frames, px / m)
			}, cam.x(0), cam.ground)
			p.mirror(null)
		},
		// fireflies over the bank, and the corners nearer than the pad
		fore(p: Picture, cam: Camera, t: number) {
			if (cam.ground - 40 * cam.ppm > cam.view.h) return
			life.fireflies(p, cam, t)
			const at = cam.depth(NEAR)
			const foot = waterline(at) + 146
			if (foot - CORNER.h > cam.view.h) return
			// on a narrow screen they draw back, so there's a scene left between them
			const back = Math.max(0, 1100 - cam.view.w) * 0.3
			for (const side of [-1, 1]) {
				p.sprite(`corner:${side}`, { w: CORNER.w, h: CORNER.h + 12, x: side < 0 ? 0 : CORNER.w, y: CORNER.h, kind: 'land' }, ctx => {
					ctx.scale(-side, 1)
					corner(ctx, { ...near, seed: near.seed + side })
				}, at.centre + side * (cam.view.w / 2 + back), foot)
			}
		},
	}
}

export type Land = ReturnType<typeof Land>
