// Every piece of art, in one catalogue: what the dev pages show, and what the game looks up.
import { blink, drawBeacon, pads } from './pads'
import { moon } from './bodies'
import { balloon, bird, debris, meteor, plane, satellite, station } from './hazards'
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
}

const builds: { id: string, name: string, note: string, build: Build, burn: number }[] = [
	{ id: 'junk', name: 'Junk', note: 'What the game starts with: barrel, holey can, bucket', build: stack(7, [['holey-can', 'barrel']], 'bucket', null), burn: 0 },
	{ id: 'backyard', name: 'Backyard best', note: 'Oil drum, bell nozzle, traffic cone, planks', build: stack(6, [['bell', 'drum']], 'traffic-cone', 'planks'), burn: 1 },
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
	{ id: 'bird', name: 'Bird', group: 'Hazards', note: 'The page, troposphere', size: { w: 5, h: 3 }, draw: bird },
	{ id: 'plane', name: 'Airliner', group: 'Hazards', note: 'Troposphere', size: { w: 50, h: 14 }, draw: plane },
	{ id: 'balloon', name: 'Weather balloon', group: 'Hazards', note: 'Stratosphere', size: { w: 16, h: 22 }, draw: balloon },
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
