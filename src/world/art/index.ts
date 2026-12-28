// Every piece of art, in one catalogue: what the dev pages show, and what the game looks up.
import { blink, drawBeacon, pads } from './pads'
import { lander, moon } from './bodies'
import { FLIERS } from './hazards'
import { FLIERS as KINDS, type FlierId } from '../levels/fliers'
import { earth } from '../levels/earth'
import { coin, crate, fuel, spanner } from './pickups'
import { C } from './palette'
import { parts } from './rocket'
import { drawRocket, height, plume, reach, stack, type Build } from './build'

export type Group = 'Rockets' | 'Parts' | 'Ground' | 'Hazards' | 'Pickups' | 'Bodies'

export type Art = {
	id: string
	name: string
	group: Group
	note?: string
	size: { w: number, h: number }  // metres, standing on its base at x = 0
	draw: (ctx: CanvasRenderingContext2D, t: number) => void
	build?: Build                   // a rocket: what it's built of, so the dev pages can fly it
}

// each rocket as it's drawn at its best, and the one the game starts with
const builds: { id: string, name: string, note: string, build: Build, burn: number }[] = [
	{ id: 'junk', name: 'Junk rocket', note: 'What the game starts with: barrel, holey can, bucket', build: stack([['holey-can', 'barrel']], 'bucket', null), burn: 0 },
	{ id: 'backyard', name: 'Backyard best', note: 'Aluminium tube, big motor, ogive, two bundles', build: stack([['solid-nozzle', 'aluminium']], 'ogive', 'fins', 'bundles', ['springs', 'cold-gas', 'radar']), burn: 0 },
	{ id: 'dart', name: 'Dart', note: 'Fibreglass and a graphite nozzle', build: stack([['graphite-nozzle', 'fibreglass']], 'karman', 'swept', null, ['radar']), burn: 1 },
	{ id: 'electron', name: 'Black needle', note: 'Black carbon over nine engines', build: stack([['nine-ring', 'black-carbon']], 'karman', 'swept', null, ['rcs']), burn: 0 },
	{ id: 'edge', name: 'Edge', note: 'Hydrogen in a foam coat', build: stack([['hydrolox-bell', 'foam-tank']], 'spike', 'carbon-fins', null, ['rcs']), burn: 0 },
	{ id: 'can', name: 'Steel can', note: 'Welded steel and a ram', build: stack([['pressure-bell', 'steel']], 'ram', 'grid-fins', null, ['armour', 'turret']), burn: 0 },
	{ id: 'ironclad', name: 'Ironclad', note: 'An iron cone', build: stack([['pressure-bell', 'iron-hull']], 'iron-ram', 'grid-fins', null, ['shock']), burn: 0 },
	{ id: 'steelship', name: 'Steel ship', note: 'Stainless, tiled down one side', build: stack([['full-flow-bell', 'stainless']], 'steel-nose', 'flaps', null, ['legs']), burn: 0 },
	{ id: 'two-step', name: 'Two-step', note: 'Two bare-metal tubes', build: stack([['kerosene-bell', 'titan-1'], ['kerosene-bell', 'titan-2']], 'ogive', 'stubs', 'srb'), burn: 0 },
	{ id: 'heavy', name: 'Heavy', note: 'Two great solids round a cold core', build: stack([['cryo-bell', 'core-1'], ['cryo-bell', 'core-2']], 'fairing', 'stubs', 'great-solid'), burn: 0 },
	{ id: 'moonshot', name: 'Moonshot', note: 'Three stages, white and black', build: stack([['great-five', 'moon-1'], ['upper-five', 'moon-2'], ['upper-one', 'moon-3']], 'escape', 'stubs'), burn: 0 },
]

export const catalogue: Art[] = [
	...builds.map(b => ({
		id: `rocket-${b.id}`, name: b.name, group: 'Rockets' as const, note: b.note,
		size: { w: reach(b.build) * 2.2, h: height(b.build) + (b.burn ? 22 : 0) },
		build: b.build,
		draw: (ctx: CanvasRenderingContext2D, t: number) => {
			ctx.translate(0, b.burn ? -22 : 0)
			drawRocket(ctx, b.build, t, { burn: b.burn })
		},
	})),
	...parts.map(p => ({
		id: `part-${p.id}`, name: p.name, group: 'Parts' as const, note: `${p.slot} · ${p.family}`,
		size: { w: (p.d ?? 6) * 2.2, h: p.h },
		draw: (ctx: CanvasRenderingContext2D, t: number) => p.draw(ctx, p.d ?? 6, t, p.skin ?? C.hull),
	})),
	{ id: 'plume-kerosene', name: 'Kerosene plume', group: 'Parts', size: { w: 12, h: 22 }, draw: (ctx, t) => { ctx.translate(0, -22); plume(ctx, 'kerosene', 6, t, 1) } },
	...pads.map(p => ({
		id: `pad-${p.id}`, name: `Pad: ${p.id}`, group: 'Ground' as const, note: `deck ${p.deck} m`, size: p.size,
		draw: (ctx: CanvasRenderingContext2D, t: number) => {
			p.draw(ctx)
			if (p.beacon) {
				ctx.translate(p.beacon.x, p.beacon.y)
				drawBeacon(ctx, blink(t))
			}
		},
	})),
	...(Object.keys(KINDS) as FlierId[]).map(id => {
		const k = KINDS[id]
		const band = earth.zones.find(z => Object.values(z.cast).some(ids => ids.includes(id)))?.name ?? 'nowhere yet'
		// the kite's line hangs below it; the rest are shown in the room round them they're drawn in
		const h = id === 'kite' ? 30 : k.size.h + k.room.h
		return {
			id: `flier-${id}`, name: k.name[0].toUpperCase() + k.name.slice(1), group: 'Hazards' as const,
			note: `${band} · ${k.motion}, ${k.speed[1]} m/s`, size: { w: id === 'kite' ? 18 : k.size.w + k.room.w, h: h },
			draw: (ctx: CanvasRenderingContext2D, t: number) => {
				ctx.translate(0, id === 'kite' ? -27.5 : -h / 2)
				FLIERS[id](ctx, Math.floor(t * k.fps) % k.frames)
			},
		}
	}),
	{ id: 'coin', name: 'Coin', group: 'Pickups', size: { w: 8, h: 6 }, draw: coin },
	{ id: 'fuel', name: 'Fuel can', group: 'Pickups', size: { w: 6, h: 6 }, draw: fuel },
	{ id: 'spanner', name: 'Spanner', group: 'Pickups', note: 'Mends one knock', size: { w: 6, h: 6 }, draw: spanner },
	{ id: 'crate', name: 'Part crate', group: 'Pickups', note: 'Opens a branch of the tree', size: { w: 9, h: 8 }, draw: crate },
	{ id: 'moon', name: 'The Moon', group: 'Bodies', note: 'The destination', size: { w: 50, h: 50 }, draw: ctx => moon(ctx, 20) },
	{ id: 'lander', name: 'Lander', group: 'Bodies', note: 'What the Moonshot sets down', size: { w: 16, h: 13 }, draw: lander },
]

export { drawBeacon, blink, pad, pads, type Pad } from './pads'
export { part, type Slot } from './rocket'
export { GEAR } from './gear'
export { drawRocket, layout, height, reach, remaining, type Build, type Piece, type Stage } from './build'
export { moon, lander } from './bodies'
