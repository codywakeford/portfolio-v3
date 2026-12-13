// The rocket, as parts. Each part draws itself from y = 0 up to -h at a given diameter, so a build
// is a stack: engines hang under their tanks, stages sit on interstages, the nose goes on top.
// A part's look comes from its family, the way its engine works: that's what the player chooses.
import { C } from './palette'
import { band, cylinder, flat, light, line, rgb, solid } from './paint'

export type Slot = 'nose' | 'tank' | 'engine' | 'fins'
export type Family = 'structure' | 'solid' | 'kerosene' | 'hydrolox' | 'air' | 'nuclear' | 'ion'

export type Part = {
	id: string
	name: string
	slot: Slot
	family: Family
	h: number  // length in metres, at a diameter of 6 m
	draw: (ctx: CanvasRenderingContext2D, d: number, t: number) => void
}

export const parts: Part[] = [
	// the junk the game starts with: a backyard rocket
	{
		id: 'cap', name: 'Bottle cap', slot: 'nose', family: 'structure', h: 2,
		draw: (ctx, d) => {
			solid(ctx, [[-d / 2, 0], [-d * 0.46, -1.3], [-d * 0.3, -2], [d * 0.3, -2], [d * 0.46, -1.3], [d / 2, 0]], C.cap)
			for (let x = -0.4; x <= 0.41; x += 0.2) line(ctx, [[x * d, -0.2], [x * d * 0.8, -1.6]], C.cap, 0.18, 0.6)
		},
	},
	{
		id: 'cardboard', name: 'Cardboard tube', slot: 'tank', family: 'structure', h: 18,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 18, C.cardboard)
			// the tube's spiral seam, and tape holding it together
			for (let y = 1; y < 18; y += 3) line(ctx, [[-d / 2, -y], [d / 2, -y - 1.6]], C.cardboard, 0.15, 0.6)
			band(ctx, 0, -3, d * 1.02, 1.4, C.tape)
			band(ctx, 0, -13, d * 1.02, 1.4, C.tape)
		},
	},
	{
		id: 'pvc', name: 'Drainpipe', slot: 'tank', family: 'structure', h: 20,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 20, C.pvc)
			for (let y = 4; y < 18; y += 1.4) line(ctx, [[-d * 0.1, -y], [d * 0.18, -y]], C.dark, 0.25, 1)
			band(ctx, 0, -19.2, d * 1.08, 0.8, C.pvc)
		},
	},
	{
		id: 'aluminium', name: 'Aluminium tube', slot: 'tank', family: 'structure', h: 22,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 22, C.aluminium)
			for (const y of [0.6, 11, 21.4]) for (let x = -0.38; x <= 0.39; x += 0.19) line(ctx, [[x * d, -y], [x * d + 0.05, -y]], C.dark, 0.35)
		},
	},
	{
		id: 'steel', name: 'Welded steel', slot: 'tank', family: 'structure', h: 24,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 24, C.steel)
			for (const y of [6, 12, 18]) band(ctx, 0, -y, d, 0.4, C.dark)
			band(ctx, 0, -9, d, 1.6, C.black)
		},
	},
	{
		id: 'carbon', name: 'Carbon composite', slot: 'tank', family: 'structure', h: 26,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 26, C.carbon)
			for (let y = 0; y < 26; y += 2) line(ctx, [[-d / 2, -y], [d / 2, -y - 2]], C.carbon, 0.2, 1.8)
			band(ctx, 0, -20, d, 1.2, C.accent)
		},
	},
	{
		id: 'candy', name: 'Candy motor', slot: 'engine', family: 'solid', h: 2,
		draw: (ctx, d) => {
			flat(ctx, [[-d * 0.42, -2], [d * 0.42, -2], [d * 0.3, 0], [-d * 0.3, 0]], C.cardboard, 0.8)
			flat(ctx, [[-d * 0.14, -0.6], [d * 0.14, -0.6], [d * 0.14, 0], [-d * 0.14, 0]], C.black)
		},
	},
	{
		id: 'powder', name: 'Black powder motor', slot: 'engine', family: 'solid', h: 2.5,
		draw: (ctx, d) => {
			solid(ctx, [[-d * 0.4, -2.5], [d * 0.4, -2.5], [d * 0.26, 0], [-d * 0.26, 0]], C.clay)
			flat(ctx, [[-d * 0.12, -0.5], [d * 0.12, -0.5], [d * 0.12, 0], [-d * 0.12, 0]], C.black)
		},
	},
	{
		id: 'plywood', name: 'Plywood fins', slot: 'fins', family: 'structure', h: 6,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				flat(ctx, [[s * d / 2, -6], [s * d, -1.5], [s * d, 0], [s * d / 2, 0]], C.plywood)
				line(ctx, [[s * d * 0.6, -4], [s * d * 0.9, -1.2]], C.plywood, 0.15, 0.7)
			}
		},
	},

	// noses
	{ id: 'cone', name: 'Cone', slot: 'nose', family: 'structure', h: 8, draw: (ctx, d) => solid(ctx, [[-d / 2, 0], [0, -8], [d / 2, 0]], C.hull) },
	{ id: 'ogive', name: 'Ogive', slot: 'nose', family: 'structure', h: 10, draw: (ctx, d) => solid(ctx, ogive(d / 2, 10), C.hull) },
	{
		id: 'capsule', name: 'Capsule and escape tower', slot: 'nose', family: 'structure', h: 14,
		draw: (ctx, d) => {
			solid(ctx, [[-d / 2, 0], [-d * 0.32, -4.5], [d * 0.32, -4.5], [d / 2, 0]], C.dark)
			line(ctx, [[0, -4.5], [0, -12]], C.steel, 0.5)
			line(ctx, [[-0.8, -5], [0, -8], [0.8, -5]], C.steel, 0.3)
			solid(ctx, [[-0.7, -11.5], [0, -14], [0.7, -11.5]], C.can)
		},
	},
	{
		id: 'fairing', name: 'Payload fairing', slot: 'nose', family: 'structure', h: 12,
		draw: (ctx, d) => solid(ctx, [[-d / 2, 0], [-d * 0.62, -3], ...ogive(d * 0.62, 9).map(([x, y]) => [x, y - 3] as [number, number]), [d * 0.62, -3], [d / 2, 0]], C.hull),
	},

	// tanks: their skin says what's inside
	{
		id: 'solid', name: 'Solid motor casing', slot: 'tank', family: 'solid', h: 20,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 20, C.solid)
			for (let y = 4; y < 20; y += 4) band(ctx, 0, -y + 0.4, d * 1.02, 0.8, C.dark)
		},
	},
	{
		id: 'kerosene', name: 'Kerosene and oxygen tank', slot: 'tank', family: 'kerosene', h: 22,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 22, C.hull)
			band(ctx, 0, -7, d, 1.6, C.black)
			band(ctx, 0, -16, d, 1.6, C.black)
			flat(ctx, [[-d * 0.12, -9], [d * 0.12, -9], [d * 0.12, -14], [-d * 0.12, -14]], C.accent, 0.8)
		},
	},
	{
		id: 'hydrolox', name: 'Hydrogen tank, foam-clad', slot: 'tank', family: 'hydrolox', h: 26,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 26, C.foam)
			for (let y = 3; y < 26; y += 5.5) band(ctx, 0, -y, d, 0.35, C.foam)
		},
	},
	{
		id: 'reactor', name: 'Hydrogen tank and reactor', slot: 'tank', family: 'nuclear', h: 24,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d, 24, C.reactor)
			band(ctx, 0, -2, d, 2.4, C.hazard)
			for (let x = -d * 0.3; x <= d * 0.31; x += d * 0.3) line(ctx, [[x, -2.2], [x + 0.5, -1.2]], C.black, 0.35)
		},
	},
	{
		id: 'xenon', name: 'Xenon tank and solar wings', slot: 'tank', family: 'ion', h: 14,
		draw: (ctx, d) => {
			cylinder(ctx, 0, 0, d * 0.8, 14, C.steel)
			for (const side of [-1, 1]) {
				line(ctx, [[side * d * 0.4, -8], [side * d * 0.9, -8]], C.steel, 0.3)
				flat(ctx, [[side * d * 0.9, -4], [side * d * 2.4, -4], [side * d * 2.4, -12], [side * d * 0.9, -12]], C.panel, 0.9)
				for (let x = 1.2; x < 2.4; x += 0.3) line(ctx, [[side * d * x, -4], [side * d * x, -12]], C.black, 0.12)
			}
		},
	},

	// engines: what they look like follows how they work
	{
		id: 'solid-nozzle', name: 'Solid nozzle', slot: 'engine', family: 'solid', h: 3,
		draw: (ctx, d) => solid(ctx, [[-d * 0.22, -3], [d * 0.22, -3], [d * 0.36, 0], [-d * 0.36, 0]], C.dark),
	},
	{
		id: 'kerosene-bell', name: 'Kerosene engine', slot: 'engine', family: 'kerosene', h: 4,
		draw: (ctx, d) => {
			for (const x of [-d * 0.26, d * 0.26]) solid(ctx, bell(x, d * 0.1, d * 0.2, 4), C.steel)
			solid(ctx, bell(0, d * 0.12, d * 0.24, 4.4), C.steel)
		},
	},
	{
		id: 'hydrolox-bell', name: 'Hydrogen engine', slot: 'engine', family: 'hydrolox', h: 6,
		draw: (ctx, d) => {
			flat(ctx, [[-d * 0.2, -6], [d * 0.2, -6], [d * 0.14, -4.5], [-d * 0.14, -4.5]], C.dark)
			solid(ctx, bell(0, d * 0.14, d * 0.42, 4.5), C.steel)
		},
	},
	{
		id: 'scramjet', name: 'Scramjet', slot: 'engine', family: 'air', h: 7,
		draw: (ctx, d) => {
			solid(ctx, [[-d / 2, -7], [d / 2, -7], [d * 0.62, -4], [d * 0.62, 0], [-d * 0.62, 0], [-d * 0.62, -4]], C.dark)
			flat(ctx, [[-d * 0.5, -3.6], [d * 0.5, -3.6], [d * 0.4, -2.6], [-d * 0.4, -2.6]], C.black)
			line(ctx, [[-d * 0.62, -4], [d * 0.62, -4]], C.steel, 0.3)
		},
	},
	{
		id: 'nuclear-bell', name: 'Nuclear thermal engine', slot: 'engine', family: 'nuclear', h: 9,
		draw: (ctx, d) => {
			cylinder(ctx, 0, -5.5, d * 0.5, 3.5, C.reactor)
			band(ctx, 0, -7, d * 0.52, 0.6, C.hazard)
			solid(ctx, bell(0, d * 0.12, d * 0.34, 5.5), C.steel)
		},
	},
	{
		id: 'ion-grid', name: 'Ion thruster', slot: 'engine', family: 'ion', h: 3,
		draw: (ctx, d, t) => {
			cylinder(ctx, 0, -1.2, d * 0.6, 1.8, C.steel)
			flat(ctx, [[-d * 0.3, -1.2], [d * 0.3, -1.2], [d * 0.3, 0], [-d * 0.3, 0]], C.ion, 0.6 + 0.2 * Math.sin(t * 3))
		},
	},

	// fins
	{
		id: 'fins', name: 'Fins', slot: 'fins', family: 'structure', h: 8,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) flat(ctx, [[s * d / 2, -8], [s * d * 0.95, -1], [s * d * 0.95, 0], [s * d / 2, 0]], C.dark, 1.3)
		},
	},
	{
		id: 'grid-fins', name: 'Grid fins', slot: 'fins', family: 'structure', h: 3,
		draw: (ctx, d) => {
			for (const s of [-1, 1]) {
				const x0 = s * d / 2
				const x1 = s * d * 0.85
				flat(ctx, [[x0, -3], [x1, -3], [x1, 0], [x0, 0]], C.steel, 0.5)
				for (let i = 1; i < 4; i++) line(ctx, [[x0, -i * 0.75], [x1, -i * 0.75]], C.steel, 0.12, 1.2)
			}
		},
	},
]

export const part = (id: string) => {
	const found = parts.find(p => p.id === id)
	if (!found) throw new Error(`rocket: no part "${id}"`)
	return found
}

// a rocket: stages from the bottom up, each an engine under a tank, then the nose
export type Build = {
	diameter: number
	stages: { engine: string, tank: string }[]
	nose: string
	fins: string | null
}

export const STARTER: Build = {
	diameter: 8,
	stages: [{ engine: 'kerosene-bell', tank: 'kerosene' }, { engine: 'hydrolox-bell', tank: 'hydrolox' }],
	nose: 'ogive',
	fins: 'fins',
}

export function height(build: Build) {
	return build.stages.reduce((h, s) => h + part(s.engine).h + part(s.tank).h, 0) + part(build.nose).h
}

// where each part of a build sits, in metres up from its foot: what the pad's hover and clicks find
export type Piece = { slot: Slot, id: string, stage: number, y: number, h: number, w: number }

export function layout(build: Build): Piece[] {
	const d = build.diameter
	const out: Piece[] = []
	let y = 0
	build.stages.forEach((stage, i) => {
		const engine = part(stage.engine)
		const tank = part(stage.tank)
		out.push({ slot: 'engine', id: engine.id, stage: i, y: y, h: engine.h, w: d })
		y += engine.h
		out.push({ slot: 'tank', id: tank.id, stage: i, y: y, h: tank.h, w: d })
		if (i === 0 && build.fins) out.push({ slot: 'fins', id: build.fins, stage: 0, y: y, h: part(build.fins).h, w: d * 2 })
		y += tank.h
	})
	out.push({ slot: 'nose', id: build.nose, stage: build.stages.length - 1, y: y, h: part(build.nose).h, w: d })
	return out
}

// draws the build standing on y = 0; `burn` lights the bottom engine, 0 to 1
export function drawRocket(ctx: CanvasRenderingContext2D, build: Build, t: number, burn = 0) {
	const d = build.diameter
	if (burn > 0) plume(ctx, part(build.stages[0].engine).family, d, t, burn)
	ctx.save()
	build.stages.forEach((stage, i) => {
		const engine = part(stage.engine)
		const tank = part(stage.tank)
		// an upper stage's engine sits inside the interstage, a ring of the tank's width
		if (i > 0) cylinder(ctx, 0, 0, d, engine.h, C.dark)
		else engine.draw(ctx, d, t)
		ctx.translate(0, -engine.h)
		tank.draw(ctx, d, t)
		if (i === 0 && build.fins) part(build.fins).draw(ctx, d, t)
		ctx.translate(0, -tank.h)
	})
	part(build.nose).draw(ctx, d, t)
	ctx.restore()
}

// the exhaust, by how the engine burns: smoky solid, clean hydrogen, a blue ion wisp
export function plume(ctx: CanvasRenderingContext2D, family: Family, d: number, t: number, burn: number) {
	const flicker = 1 + 0.08 * Math.sin(t * 31) + 0.05 * Math.sin(t * 17)
	const long = (family === 'ion' ? 6 : family === 'hydrolox' ? 22 : 18) * burn * flicker
	const color = family === 'ion' ? C.ion : family === 'hydrolox' ? C.core : C.flame
	const g = ctx.createLinearGradient(0, 0, 0, long)
	g.addColorStop(0, rgb(C.core, 1.4))
	g.addColorStop(0.25, rgb(color, 1.1, 0.95))
	g.addColorStop(1, rgb(color, 0.6, 0))
	ctx.fillStyle = g
	ctx.beginPath()
	ctx.moveTo(-d * 0.3, 0)
	ctx.quadraticCurveTo(-d * 0.55, long * 0.4, 0, long)
	ctx.quadraticCurveTo(d * 0.55, long * 0.4, d * 0.3, 0)
	ctx.fill()
	light(ctx, 0, d * 0.3, d * (family === 'ion' ? 0.5 : 0.9), color, 0.6 * burn)
}

function ogive(r: number, h: number): [number, number][] {
	const points: [number, number][] = [[-r, 0]]
	for (let i = 1; i <= 8; i++) {
		const f = i / 8
		points.push([-r * Math.cos(f * Math.PI / 2) ** 0.8, -h * Math.sin(f * Math.PI / 2)])
	}
	for (let i = 7; i >= 0; i--) {
		const f = i / 8
		points.push([r * Math.cos(f * Math.PI / 2) ** 0.8, -h * Math.sin(f * Math.PI / 2)])
	}
	return points
}

// an engine bell hanging from its throat at y = -h down to its mouth at y = 0
function bell(x: number, throat: number, mouth: number, h: number): [number, number][] {
	return [[x - throat, -h], [x + throat, -h], [x + mouth * 0.7, -h * 0.4], [x + mouth, 0], [x - mouth, 0], [x - mouth * 0.7, -h * 0.4]]
}
