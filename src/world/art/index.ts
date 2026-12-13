// Every piece of art, in one catalogue: what the dev pages show, and what the game looks up.
import { blink, drawBeacon, pads } from './pads'
import { moon } from './bodies'
import { FLIERS, debris, meteor, satellite, station } from './hazards'
import { FLIERS as KINDS, type FlierId } from '../levels/fliers'
import { earth } from '../levels/earth'
import { coin, crate, fuel } from './pickups'
import { parts } from './rocket'
import { STARTER, drawRocket, height, plume, reach, stack, type Build } from './build'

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

const builds: { id: string, name: string, note: string, build: Build, burn: number }[] = [
	{ id: 'junk', name: 'Junk', note: 'What the game starts with: barrel, holey can, bucket', build: stack(7, [['holey-can', 'barrel']], 'bucket', null), burn: 0 },
	{ id: 'backyard', name: 'Backyard best', note: 'Oil drum, bell nozzle, traffic cone, planks', build: stack(6, [['bell', 'drum']], 'traffic-cone', 'planks'), burn: 1 },
	{ id: 'tube', name: 'Aluminium tube', note: 'Aluminium tube, composite solid, ogive, aluminium fins', build: stack(6, [['solid-nozzle', 'aluminium']], 'ogive', 'fins'), burn: 1 },
	{ id: 'high-power', name: 'High-power', note: 'Fibreglass, high-power solid, von Kármán nose, carbon fins', build: stack(6, [['graphite-nozzle', 'fibreglass']], 'karman', 'carbon-fins'), burn: 1 },
	{ id: 'tough', name: 'Tough', note: 'Welded steel, pressure-fed kerosene, von Kármán nose, carbon fins', build: stack(6, [['pressure-bell', 'steel']], 'karman', 'carbon-fins'), burn: 0 },
	{ id: 'liquid', name: 'Liquid', note: 'Carbon, kerosene engine, von Kármán nose, carbon fins', build: stack(6, [['kerosene-bell', 'carbon']], 'karman', 'carbon-fins'), burn: 1 },
	{ id: 'edge', name: 'To the edge', note: 'Carbon, hydrogen engine, von Kármán nose, carbon fins', build: stack(6, [['hydrolox-bell', 'carbon']], 'karman', 'carbon-fins'), burn: 0 },
	{ id: 'two-barrels', name: 'Two barrels', note: 'Junk staged: a barrel on a barrel, fireworks strapped on', build: stack(7, [['holey-can', 'barrel'], ['holey-can', 'barrel']], 'traffic-cone', 'planks', 'fireworks'), burn: 0 },
	{ id: 'starter', name: 'Starter', note: 'Kerosene first stage, hydrogen upper stage', build: STARTER, burn: 0 },
	{ id: 'starter-lit', name: 'Starter, lit', note: 'The first stage burning', build: STARTER, burn: 1 },
	{ id: 'solid', name: 'Sounding rocket', note: 'One solid stage: cheap, no throttle', build: stack(5, [['solid-nozzle', 'solid']], 'cone', 'fins', 'srb'), burn: 1 },
	{ id: 'scram', name: 'Air-breather', note: 'Scramjet below, nuclear upper stage', build: stack(6, [['scramjet', 'kerosene'], ['nuclear-bell', 'reactor']], 'fairing', 'grid-fins'), burn: 0 },
	{ id: 'deep', name: 'Deep space', note: 'Three stages, ending on ion', build: stack(6, [['kerosene-bell', 'kerosene'], ['hydrolox-bell', 'hydrolox'], ['ion-grid', 'xenon']], 'capsule', 'fins'), burn: 0 },
]

export const catalogue: Art[] = [
	...builds.map(b => ({
		id: `rocket-${b.id}`, name: b.name, group: 'Rockets' as const, note: b.note,
		size: { w: reach(b.build) * 2.2, h: height(b.build) + (b.burn ? 22 : 0) },
		build: b.build,
		draw: (ctx: CanvasRenderingContext2D, t: number) => {
			ctx.translate(0, b.burn ? -22 : 0)
			drawRocket(ctx, b.build, t, b.burn)
		},
	})),
	...parts.map(p => ({
		id: `part-${p.id}`, name: p.name, group: 'Parts' as const, note: `${p.slot} · ${p.family}`,
		size: { w: p.id === 'xenon' ? 30 : 9, h: p.h },
		draw: (ctx: CanvasRenderingContext2D, t: number) => p.draw(ctx, 6, t),
	})),
	{ id: 'plume-kerosene', name: 'Kerosene plume', group: 'Parts', size: { w: 12, h: 22 }, draw: (ctx, t) => { ctx.translate(0, -22); plume(ctx, 'kerosene', 6, t, 1) } },
	{ id: 'plume-ion', name: 'Ion plume', group: 'Parts', size: { w: 12, h: 10 }, draw: (ctx, t) => { ctx.translate(0, -10); plume(ctx, 'ion', 6, t, 1) } },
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
		const band = earth.zones.find(z => z.fliers.some(f => f.id === id))?.name ?? 'nowhere yet'
		// the kite's line hangs below it
		const h = id === 'kite' ? 30 : k.size.h + 2
		return {
			id: `flier-${id}`, name: k.name[0].toUpperCase() + k.name.slice(1), group: 'Hazards' as const,
			note: `${band} · ${k.motion}, ${k.speed[1]} m/s`, size: { w: Math.max(k.size.w + 2, id === 'kite' ? 18 : 0), h: h },
			draw: (ctx: CanvasRenderingContext2D, t: number) => {
				ctx.translate(0, id === 'kite' ? -27.5 : -h / 2)
				FLIERS[id](ctx, Math.floor(t * k.fps) % k.frames)
			},
		}
	}),
	{ id: 'meteor', name: 'Meteor', group: 'Hazards', note: 'Mesosphere', size: { w: 32, h: 30 }, draw: meteor },
	{ id: 'satellite', name: 'Satellite', group: 'Hazards', note: 'Low orbit', size: { w: 30, h: 11 }, draw: satellite },
	{ id: 'station', name: 'Space station', group: 'Hazards', note: 'Low orbit', size: { w: 64, h: 30 }, draw: station },
	{ id: 'debris', name: 'Debris', group: 'Hazards', note: 'Low and high orbit', size: { w: 10, h: 10 }, draw: (ctx, t) => { ctx.translate(0, -4); debris(ctx, t) } },
	{ id: 'coin', name: 'Coin', group: 'Pickups', size: { w: 8, h: 6 }, draw: coin },
	{ id: 'fuel', name: 'Fuel can', group: 'Pickups', size: { w: 6, h: 6 }, draw: fuel },
	{ id: 'crate', name: 'Part crate', group: 'Pickups', note: 'Opens a branch of the tree', size: { w: 9, h: 8 }, draw: crate },
	{ id: 'moon', name: 'The Moon', group: 'Bodies', note: 'The destination', size: { w: 50, h: 50 }, draw: ctx => moon(ctx, 20) },
]

export { drawBeacon, blink, pad, pads, type Pad } from './pads'
export { part, type Slot } from './rocket'
export { drawRocket, layout, height, reach, remaining, STARTER, type Build, type Piece, type Stage } from './build'
export { moon } from './bodies'
