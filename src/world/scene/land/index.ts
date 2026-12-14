// The land, back to front, each layer at its own depth so they part as the camera climbs: the far
// snowy peaks against the afterglow, a nearer range, forested hills with mist at their feet, a flock
// crossing now and then; the far shore's treeline; the spit the pad stands on, its big trees and
// lanterns, its grass swaying; and the foreground at the screen's corners, with fireflies over the
// bank. Each layer fades into the theme's fog by its distance, and everything over the water is
// mirrored in it.
import { fractal, noise } from '../../random'
import { BANK, FAR, SHORE, shoreline, waterline } from '../lake'
import { tiles, mixed, times, scaled, fog, skirt } from './tiles'
import { mountains, hills, type Range } from './mountains'
import { treeline, bigPine, bigTree, type Tree } from './forest'
import { bank, tufts, lantern, LANTERNS, LAMP, type Ground } from './bank'
import { leftCorner, rightCorner, CORNERS, type Near } from './fore'
import { Life } from './life'
import type { Level } from '../../levels'
import type { Theme } from '../../themes'
import type { Camera } from '../../camera'
import type { Picture } from '../../picture'

// the far layers: their depth, how high they rise over their foot and reach under it (px), and how
// far into the fog they are at their top and at their foot
const BACK = [
	{ id: 'peaks', depth: FAR, rise: 380, fog: [0.42, 0.8] },
	{ id: 'range', depth: 0.12, rise: 250, fog: [0.16, 0.6] },
	{ id: 'hills', depth: 0.3, rise: 150, fog: [0.06, 0.45] },
] as const
const SKIRT = 24           // px of each far layer baked under its foot; a rect carries it on
const WOODS = { depth: SHORE.depth, tall: 34 }
const NEAR = 1.35          // the foreground's depth
const SWAY = { frames: 6, rate: 2.5 }   // the grass's frames, and frames a second
const TREES: { x: number, tall: number, kind: 'pine' | 'bloom' }[] = [
	{ x: -52, tall: 27, kind: 'pine' },
	{ x: -61, tall: 19, kind: 'pine' },
	{ x: 47, tall: 17, kind: 'bloom' },
	{ x: 60, tall: 22, kind: 'pine' },
]

export function Land(opts: { level: Level, theme: Theme }) {
	const seed = opts.level.seed
	const th = opts.theme
	const light = th.light
	const land = th.land
	const life = Life({ seed: seed, fog: mixed(th.fog, th.sky.horizon, 0.3), dark: scaled(land.range, 0.6), glow: th.glow })
	const ridged = (x: number, s: number) => 1 - Math.abs(2 * fractal(x, s, 5) - 1)
	// where the land masses stand: big massifs with lower country between, so the range isn't a wall
	const massif = (x: number, s: number) => 0.3 + 0.7 * Math.min(1, Math.max(0, (fractal(x / 1100, s + 50, 2) - 0.3) * 2.2))
	const range = (base: typeof land.peaks, s: number, height: (x: number) => number, snow: number | null): Omit<Range, 'px'> => ({
		height: height,
		color: base,
		lit: mixed(base, light.rim, 0.42),
		shade: times(base, [0.72, 0.66, 0.95]),
		rim: mixed(base, light.rim, 0.8),
		snow: snow === null ? null : { line: snow, lit: land.snow, shade: mixed(land.snow, base, 0.6) },
		from: light.from,
		ridges: 3,
		below: SKIRT,
		seed: s,
	})
	const PAINT = {
		peaks: (px: number) => mountains({ ...range(land.peaks, seed + 1, x => 40 + ridged(x / 300, seed + 1) ** 1.7 * 320 * massif(x, seed + 1), 210), px: px }),
		range: (px: number) => mountains({ ...range(land.range, seed + 2, x => 30 + ridged(x / 220, seed + 2) ** 1.4 * 200 * massif(x + 700, seed + 2), 175), px: px }),
		hills: (px: number) => hills({ ...range(land.hills, seed + 3, x => 26 + fractal(x / 170, seed + 3, 4) * 100, null), px: px, crown: 7 }),
	}
	// each far layer's colour under its foot: its land as deep in the fog as its foot is
	const under = { peaks: mixed(land.peaks, th.fog, BACK[0].fog[1]), range: mixed(land.range, th.fog, BACK[1].fog[1]), hills: mixed(land.hills, th.fog, BACK[2].fog[1]) }
	const ground: Ground = { grass: land.grass, earth: land.earth, stone: land.stone, rim: light.rim, shade: times(land.earth, light.shade), bloom: land.bloom, wood: mixed(land.earth, land.forest, 0.4), from: light.from, seed: seed + 40 }
	// a pine's needles, or a tree in blossom all pink, dark under and lit on its sunward side
	const blossom = land.bloom[0]
	const tree = (bloom: boolean, s: number): Tree => bloom
		? { trunk: scaled(land.earth, 0.7), leaf: mixed(blossom, land.forest, 0.45), dark: mixed(blossom, land.forest, 0.75), lit: mixed(blossom, light.rim, 0.2), rim: blossom, bloom: mixed(blossom, [1, 1, 1], 0.4), from: light.from, seed: s }
		: { trunk: mixed(land.earth, land.forest, 0.5), leaf: mixed(land.forest, land.grass, 0.45), dark: land.forest, lit: mixed(land.grass, light.rim, 0.45), rim: mixed(land.grass, light.rim, 0.55), bloom: null, from: light.from, seed: s }
	const near: Near = { dark: scaled(land.forest, 0.7), rock: mixed(land.stone, land.forest, 0.55), grass: land.grass, rim: light.rim, from: light.from, seed: seed + 90 }

	return {
		// the far layers, mirrored in the lake, mist at the hills' feet, a flock now and then
		back(p: Picture, cam: Camera, t: number) {
			const px = p.pixel()
			const shore = shoreline(cam)
			for (const layer of BACK) {
				const at = cam.depth(layer.depth)
				const foot = at.ground - SHORE.behind + 4
				const paint = PAINT[layer.id](px)
				p.mirror(shore)
				tiles(p, `land:${layer.id}:${px}`, cam.view, { centre: at.x(0), foot: foot, rise: layer.rise, below: SKIRT }, (ctx, left, right) => {
					paint(ctx, left, right)
					fog(ctx, left, right, layer.rise, SKIRT, th.fog, layer.fog[0], layer.fog[1], under[layer.id])
				})
				p.mirror(null)
				skirt(p, cam.view, foot + SKIRT, Math.min(shore, cam.view.h), under[layer.id])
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
				p.mirror(shore + 4)
				tiles(p, `land:woods:${px}`, cam.view, { centre: at.x(0), foot: shore + 4, rise: WOODS.tall + 8, below: 6 }, treeline({ color: land.forest, rim: mixed(land.forest, light.rim, 0.28), from: light.from, seed: seed + 5, px: px, tall: WOODS.tall }))
			}
			if (cam.ground - 40 * m > cam.view.h) {
				p.mirror(null)
				return
			}
			p.mirror(waterline(cam))
			for (const [i, tr] of TREES.entries()) {
				const box = { w: tr.tall * 0.9 * m, h: (tr.tall + 2) * m, x: tr.tall * 0.45 * m, y: (tr.tall + 1) * m }
				p.sprite(`tree:${i}:${m}`, box, ctx => {
					ctx.scale(m, m)
					if (tr.kind === 'pine') bigPine(ctx, tr.tall, tree(false, seed + i))
					else bigTree(ctx, tr.tall, tree(true, seed + i))
				}, cam.x(tr.x), cam.ground)
			}
			for (const [i, x] of LANTERNS.entries()) {
				p.sprite(`lantern:${m}`, { w: 3 * m, h: 6 * m, x: 1 * m, y: 5 * m }, ctx => {
					ctx.scale(m, m)
					lantern(ctx, ground, th.glow)
				}, cam.x(x), cam.ground)
				p.glow(cam.x(x + 0.95), cam.y(LAMP + 0.15), 16 * m, th.glow, 0.32 + 0.06 * Math.sin(t * 3.1 + i * 2) + 0.04 * noise(t * 6, i))
			}
			const span = 156
			p.sprite(`bank:${m}`, { w: span * m, h: (BANK + 2) * m, x: span / 2 * m, y: 1 * m }, ctx => {
				ctx.scale(m, m)
				bank(ctx, ground)
			}, cam.x(0), cam.ground)
			const frame = Math.floor(t * SWAY.rate) % SWAY.frames
			p.sprite(`tufts:${m}:${frame}`, { w: span * m, h: 8 * m, x: span / 2 * m, y: 5 * m }, ctx => {
				ctx.scale(m, m)
				tufts(ctx, ground, Math.sin(frame / SWAY.frames * Math.PI * 2) * 0.8)
			}, cam.x(0), cam.ground)
			p.mirror(null)
		},
		// fireflies over the bank, and the corners nearer than the pad
		fore(p: Picture, cam: Camera, t: number) {
			if (cam.ground - 40 * cam.ppm > cam.view.h) return
			life.fireflies(p, cam, t)
			const at = cam.depth(NEAR)
			const foot = waterline(at) + 110
			if (foot - CORNERS.left.h > cam.view.h) return
			const w = cam.view.w
			p.sprite('corner:left', { w: CORNERS.left.w, h: CORNERS.left.h + 12, x: CORNERS.left.w, y: CORNERS.left.h }, ctx => leftCorner(ctx, near), at.centre - w / 2 + CORNERS.left.w - 40, foot)
			p.sprite('corner:right', { w: CORNERS.right.w, h: CORNERS.right.h + 12, x: 0, y: CORNERS.right.h }, ctx => rightCorner(ctx, near), at.centre + w / 2 - CORNERS.right.w + 30, foot)
		},
	}
}

export type Land = ReturnType<typeof Land>
