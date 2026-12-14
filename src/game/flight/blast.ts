// A rocket blowing up in the sky: a flash that lights everything round it, a fireball swelling
// white-hot to orange and rolling up into dark smoke that hangs there, a ring of shock racing out,
// sparks flung every way, and the rocket's own pieces flung out (the run hands them to its drops, which
// trail smoke back here). Sized by the rocket, in the drawn sky's metres.
import { Random } from '../../world/random'
import type { Dot, Flash, Puff } from '../../world/play'
import type { Rgb } from '../../world/picture'
import type { Build } from '../../world/art'

type Ball = { x: number, y: number, vx: number, vy: number, r: number, grow: number, age: number, life: number, hot: number }
type Spark = { x: number, y: number, vx: number, vy: number, age: number, life: number }
type Ring = { x: number, y: number, age: number, reach: number }
type Glare = { x: number, y: number, age: number, r: number }
// a piece of the rocket, where it's flung from and how fast
export type Fling = { build: Build, at: { x: number, y: number, angle: number }, v: { x: number, y: number } }

const FIRE: Rgb = [1, 0.55, 0.2]
const SOOT: Rgb = [0.36, 0.3, 0.32]
const TRAIL: Rgb = [0.42, 0.38, 0.4]
const SPARK = { from: [1, 0.95, 0.7] as Rgb, to: [1, 0.35, 0.08] as Rgb, drag: 1.6, fall: 9 }
const FLASH = { life: 0.7, color: [1, 0.86, 0.62] as Rgb }
const RING = { life: 0.45, dots: 72, color: [1, 0.94, 0.85] as Rgb }
const STEPS = 4

export function Blast(opts: { seed: number }) {
	const random = Random(opts.seed + 71)
	const balls: Ball[] = []
	const sparks: Spark[] = []
	const rings: Ring[] = []
	const glares: Glare[] = []
	let shake = 0

	return {
		shake: () => shake,
		calm: () => balls.length + sparks.length + rings.length + glares.length === 0 || balls.every(b => b.hot === 0 && b.age > 1.5),
		// the rocket, `tall` m long, its middle at (x, y) moving at v, goes up; what it gives back is its
		// stages flung apart
		go(at: { x: number, y: number, angle: number }, v: { x: number, y: number }, tall: number, build: Build): Fling[] {
			shake = 11
			const size = Math.max(3, tall * 0.16)
			glares.push({ x: at.x, y: at.y, age: 0, r: size * 7 })
			rings.push({ x: at.x, y: at.y, age: 0, reach: size * 6 })
			// the fireball: hot cores in the middle, cooler round them, each going on as smoke
			for (let i = 0; i < 16; i++) {
				const a = random.range(0, Math.PI * 2)
				const out = random.range(0, 1)
				balls.push({
					x: at.x + Math.cos(a) * size * out * 0.6, y: at.y + Math.sin(a) * size * out * 0.6,
					vx: v.x * 0.3 + Math.cos(a) * out * size * 1.4, vy: v.y * 0.3 + Math.sin(a) * out * size * 1.4 + 1,
					r: size * random.range(0.3, 0.55), grow: size * random.range(0.12, 0.25),
					age: 0, life: random.range(3, 5.5), hot: 1.2 - out * 0.8,
				})
			}
			for (let i = 0; i < 110; i++) {
				const a = random.range(0, Math.PI * 2)
				const s = random.range(10, 48)
				sparks.push({ x: at.x, y: at.y, vx: v.x * 0.5 + Math.cos(a) * s, vy: v.y * 0.5 + Math.sin(a) * s, age: 0, life: random.range(0.5, 1.6) })
			}
			// the stages, flung out from the middle, each from where it was along the rocket
			const pieces = apart(build)
			return pieces.map((piece, i) => {
				const along = (i / Math.max(1, pieces.length - 1) - 0.5) * tall * 0.7
				const a = random.range(0, Math.PI * 2)
				const s = random.range(8, 20)
				return { build: piece, at: { x: at.x + Math.sin(at.angle) * along, y: at.y + Math.cos(at.angle) * along, angle: at.angle }, v: { x: v.x * 0.6 + Math.cos(a) * s, y: v.y * 0.6 + Math.abs(Math.sin(a)) * s } }
			})
		},
		// a crash on the ground: only its flash, the rest is the ground's burst
		flash(x: number, y: number, tall: number) {
			glares.push({ x: x, y: y, age: 0, r: Math.max(3, tall * 0.16) * 7 })
		},
		// a puff of smoke off a burning piece
		trail(x: number, y: number) {
			balls.push({ x: x + random.range(-0.5, 0.5), y: y, vx: random.range(-0.5, 0.5), vy: 0.8, r: random.range(0.8, 1.4), grow: random.range(0.6, 1.2), age: 0, life: random.range(1.2, 2.2), hot: 0.15 })
		},
		step(dt: number) {
			shake = Math.max(0, shake - dt * 12)
			for (const b of balls) {
				b.age += dt
				// it rolls up as it cools, and slows in the air
				b.vx -= b.vx * 1.8 * dt
				b.vy -= b.vy * 1.8 * dt - 1.2 * dt
				b.x += b.vx * dt
				b.y += b.vy * dt
				b.hot = Math.max(0, b.hot - dt * 1.1)
			}
			for (const s of sparks) {
				s.age += dt
				s.vx -= s.vx * SPARK.drag * dt
				s.vy -= s.vy * SPARK.drag * dt + SPARK.fall * dt
				s.x += s.vx * dt
				s.y += s.vy * dt
			}
			for (const r of rings) r.age += dt
			for (const g of glares) g.age += dt
			prune(balls, b => b.age >= b.life)
			prune(sparks, s => s.age >= s.life)
			prune(rings, r => r.age >= RING.life)
			prune(glares, g => g.age >= FLASH.life * 3)
		},
		puffs(): Puff[] {
			return balls.map(b => {
				const k = b.age / b.life
				return {
					x: b.x, y: b.y, r: Math.max(1, Math.round(b.r + b.grow * Math.sqrt(b.age) * 2)),
					thick: Math.max(1, Math.ceil((1 - k) * STEPS)),
					heat: b.hot > 0.85 ? 3 : b.hot > 0.5 ? 2 : b.hot > 0.12 ? 1 : 0,
					smoke: b.grow < 1.3 ? TRAIL : SOOT, fire: FIRE,
				}
			})
		},
		dots(): Dot[] {
			const out: Dot[] = []
			for (const s of sparks) {
				const k = s.age / s.life
				out.push({ x: s.x, y: s.y, size: k < 0.3 ? 2 : 1, color: mixed(SPARK.from, SPARK.to, k), alpha: 1 - k * k })
			}
			// the shock: a thin ring racing out, gone almost as soon as it's there
			for (const r of rings) {
				const k = r.age / RING.life
				const reach = r.reach * Math.sqrt(k)
				for (let i = 0; i < RING.dots; i++) {
					const a = i / RING.dots * Math.PI * 2
					out.push({ x: r.x + Math.cos(a) * reach, y: r.y + Math.sin(a) * reach, size: 1, color: RING.color, alpha: (1 - k) * 0.9 })
				}
			}
			return out
		},
		// the flash, then the fireball's light as long as it burns
		flashes(): Flash[] {
			const out: Flash[] = []
			for (const g of glares) {
				const k = Math.min(1, g.age / FLASH.life)
				out.push({ x: g.x, y: g.y, r: g.r * (0.6 + 0.4 * k), color: FLASH.color, alpha: (1 - k) * (1 - k) })
				const burn = Math.max(0, 1 - g.age / (FLASH.life * 3))
				if (burn > 0) out.push({ x: g.x, y: g.y, r: g.r * 0.45, color: FIRE, alpha: burn * 0.55 })
			}
			return out
		},
	}
}

export type Blast = ReturnType<typeof Blast>

// a rocket broken at its joints: each stage alone, the fins and boosters with the bottom one, the nose
// with the top
function apart(b: Build): Build[] {
	const last = b.stages.length - 1
	return b.stages.map((stage, i) => ({ stages: [stage], boosters: i === 0 ? b.boosters : null, nose: i === last ? b.nose : null, fins: i === 0 ? b.fins : null }))
}

// take out what's done, in place
function prune<T>(list: T[], done: (item: T) => boolean) {
	for (let i = list.length - 1; i >= 0; i--) if (done(list[i])) list.splice(i, 1)
}

const mixed = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
