// What a flight throws off, as dots: exhaust by what the engine burns, sparkles where a coin was caught,
// the bits of whatever it hit, and the burst and debris of a crash. And the shake.
import { Random } from '../../world/random'
import { EXHAUST } from '../exhaust'
import type { Nozzle } from './plume'
import type { Dot } from '../../world/play'
import type { Rgb } from '../../world/picture'

type Particle = { x: number, y: number, vx: number, vy: number, age: number, life: number, size: number, from: Rgb, to: Rgb, alpha: number, drag: number, fall: number }

// a spark, of an exhaust that throws them: bright, lasting longer, slowing less and falling
const SPARK: { from: Rgb, to: Rgb, life: number, drag: number, fall: number } = { from: [1, 0.95, 0.6], to: [1, 0.45, 0.1], life: 1.6, drag: 1.2, fall: 6 }
const ROOM = 4000

export function Effects(opts: { seed: number }) {
	const random = Random(opts.seed)
	const list: Particle[] = []
	let shake = 0
	// puffs owed to each nozzle, by its place in the list
	const owed: number[] = []

	const add = (p: Omit<Particle, 'age'>) => {
		if (list.length < ROOM) list.push({ ...p, age: 0 })
	}

	return {
		shake: () => shake,
		ignite() {
			shake = 3
		},
		burst(x: number, y: number, tall: number) {
			shake = 9
			for (let i = 0; i < 140; i++) {
				const a = random.range(0, Math.PI)
				const v = random.range(4, 30)
				add({ x: x + random.range(-2, 2), y: y + random.range(0, tall * 0.4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: random.range(0.4, 1.4), size: random.next() < 0.3 ? 2 : 1, from: [1, 0.85, 0.45], to: [0.6, 0.18, 0.08], alpha: 1, drag: 1.5, fall: 0 })
			}
			// pieces of the rocket, falling and bouncing nowhere
			for (let i = 0; i < 40; i++) {
				const a = random.range(0.2, Math.PI - 0.2)
				const v = random.range(6, 22)
				add({ x: x, y: y + random.range(0, tall * 0.6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: random.range(1.5, 2.6), size: 2, from: [0.7, 0.62, 0.5], to: [0.3, 0.27, 0.24], alpha: 1, drag: 0.3, fall: 30 })
			}
		},
		// a dropped stage coming down: a spray of white water in the lake, or dust on the spit
		splash(x: number, water: boolean) {
			const from: Rgb = water ? [0.85, 0.9, 1] : [0.5, 0.42, 0.32]
			const to: Rgb = water ? [0.4, 0.5, 0.7] : [0.22, 0.19, 0.16]
			for (let i = 0; i < 40; i++) {
				const a = random.range(0.35, Math.PI - 0.35)
				const v = random.range(6, 20)
				add({ x: x + random.range(-2, 2), y: 0.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: random.range(0.6, 1.3), size: random.next() < 0.3 ? 2 : 1, from: from, to: to, alpha: 0.9, drag: 0.6, fall: 25 })
			}
		},
		// something hit: a spray of what it was (feathers, rubber, paper) and sparks off the hull
		struck(x: number, y: number, bits: Rgb) {
			shake = Math.max(shake, 5)
			for (let i = 0; i < 26; i++) {
				const a = random.range(0, Math.PI * 2)
				const v = random.range(3, 14)
				add({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: random.range(0.5, 1.4), size: random.next() < 0.4 ? 2 : 1, from: bits, to: [bits[0] * 0.5, bits[1] * 0.5, bits[2] * 0.5], alpha: 1, drag: 2, fall: 6 })
			}
			for (let i = 0; i < 12; i++) {
				const a = random.range(0, Math.PI * 2)
				add({ x: x, y: y, vx: Math.cos(a) * 18, vy: Math.sin(a) * 18, life: 0.25, size: 1, from: [1, 0.95, 0.7], to: [1, 0.5, 0.2], alpha: 1, drag: 4, fall: 0 })
			}
		},
		// a jolt from something near, not a hit
		jolt(k: number) {
			shake = Math.max(shake, k)
		},
		// ice shaken off a cold rocket as it lights: flakes off its whole height, falling past it
		frost(x: number, foot: number, tall: number, wide: number) {
			for (let i = 0; i < 90; i++) {
				const side = random.next() < 0.5 ? -1 : 1
				add({ x: x + side * wide * random.range(0.7, 1.1), y: foot + random.range(tall * 0.15, tall * 0.85), vx: side * random.range(0.5, 5), vy: random.range(-2, 2), life: random.range(0.8, 2.2), size: random.next() < 0.35 ? 2 : 1, from: [0.95, 0.98, 1], to: [0.7, 0.8, 0.95], alpha: 0.95, drag: 0.5, fall: 16 })
			}
		},
		// stages parting: a flat flash of gas between them
		part(x: number, y: number, k: number) {
			shake = Math.max(shake, 4)
			for (let i = 0; i < 46; i++) {
				const side = i % 2 ? 1 : -1
				add({ x: x, y: y + random.range(-1, 1), vx: side * random.range(8, 30) * Math.min(1.6, 0.7 + k * 0.2), vy: random.range(-5, 5), life: random.range(0.25, 0.7), size: random.next() < 0.4 ? 2 : 1, from: [1, 0.96, 0.85], to: [0.7, 0.72, 0.8], alpha: 0.9, drag: 3, fall: 0 })
			}
		},
		// a ring thrown out from something done right
		ring(x: number, y: number) {
			for (let i = 0; i < 56; i++) {
				const a = i / 56 * Math.PI * 2
				add({ x: x, y: y, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, life: 0.5, size: 2, from: [1, 0.95, 0.7], to: [1, 0.6, 0.25], alpha: 0.95, drag: 2.4, fall: 0 })
			}
		},
		// a glow drawn into the rocket: something topped up or mended
		pulse(x: number, y: number, color: Rgb) {
			for (let i = 0; i < 28; i++) {
				const a = random.range(0, Math.PI * 2)
				const v = random.range(10, 22)
				add({ x: x + Math.cos(a) * v * 0.45, y: y + Math.sin(a) * v * 0.45, vx: -Math.cos(a) * v, vy: -Math.sin(a) * v + 8, life: random.range(0.3, 0.55), size: 2, from: color, to: [1, 1, 1], alpha: 0.95, drag: 0.6, fall: 0 })
			}
		},
		sparkle(x: number, y: number) {
			for (let i = 0; i < 10; i++) {
				const a = random.range(0, Math.PI * 2)
				add({ x: x, y: y, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, life: 0.35, size: 1, from: [1, 0.95, 0.6], to: [1, 0.7, 0.2], alpha: 1, drag: 3, fall: 0 })
			}
		},
		step(dt: number, nozzles: Nozzle[]) {
			shake = Math.max(0, shake - dt * 12)
			nozzles.forEach((nozzle, i) => {
				if (nozzle.power <= 0) return
				const look = EXHAUST[nozzle.exhaust]
				owed[i] = (owed[i] ?? 0) + look.rate * nozzle.power * dt
				const dx = -Math.sin(nozzle.angle)
				const dy = -Math.cos(nozzle.angle)
				while (owed[i] >= 1) {
					owed[i] -= 1
					const v = look.speed * random.range(0.7, 1.2)
					const spread = random.range(-0.25, 0.25)
					const at = {
						x: nozzle.x + random.range(-0.6, 0.6), y: nozzle.y,
						vx: nozzle.vx * 0.3 + (dx + dy * spread) * v, vy: nozzle.vy * 0.3 + (dy - dx * spread) * v,
					}
					const life = look.life * random.range(0.6, 1.2)
					if (random.next() < look.sparks) add({ ...at, life: life * SPARK.life, size: 1, from: SPARK.from, to: SPARK.to, alpha: 1, drag: SPARK.drag, fall: SPARK.fall })
					else add({ ...at, life: life, size: random.next() < 0.25 ? 2 : 1, from: look.hot, to: look.cold, alpha: look.alpha, drag: 2.5, fall: 0 })
				}
			})
			for (const p of list) {
				p.age += dt
				p.vx -= p.vx * p.drag * dt
				p.vy -= p.vy * p.drag * dt + p.fall * dt
				p.x += p.vx * dt
				p.y = Math.max(0, p.y + p.vy * dt)
			}
			for (let i = list.length - 1; i >= 0; i--) if (list[i].age >= list[i].life) list.splice(i, 1)
		},
		dots(): Dot[] {
			return list.map(p => {
				const k = Math.min(1, p.age / p.life)
				return {
					x: p.x, y: p.y, size: p.size,
					color: [p.from[0] + (p.to[0] - p.from[0]) * k, p.from[1] + (p.to[1] - p.from[1]) * k, p.from[2] + (p.to[2] - p.from[2]) * k],
					alpha: p.alpha * (1 - k * k),
				}
			})
		},
	}
}

export type Effects = ReturnType<typeof Effects>
