// What a flight throws off, as dots: exhaust by what the engine burns, the smoke on the pad at
// ignition, sparkles where a coin was caught, and the burst and debris of a crash. And the shake.
import { Random } from '../../world/random'
import type { Exhaust } from '../parts'
import type { Dot } from '../../world/play'
import type { Rgb } from '../../world/picture'

type Particle = { x: number, y: number, vx: number, vy: number, age: number, life: number, size: number, from: Rgb, to: Rgb, alpha: number, drag: number, fall: number }

// each exhaust: its colours from hot to cold, how long a puff lasts, how fast it leaves, how many a second
const EXHAUST: Record<Exhaust, { hot: Rgb, cold: Rgb, life: number, speed: number, rate: number, alpha: number }> = {
	smoke: { hot: [1, 0.66, 0.3], cold: [0.32, 0.31, 0.32], life: 1.4, speed: 14, rate: 160, alpha: 0.85 },
	flame: { hot: [1, 0.85, 0.5], cold: [0.85, 0.35, 0.12], life: 0.55, speed: 30, rate: 220, alpha: 0.95 },
	clear: { hot: [0.85, 0.92, 1], cold: [0.4, 0.5, 0.95], life: 0.4, speed: 40, rate: 200, alpha: 0.7 },
}
const ROOM = 4000

export type Nozzle = { x: number, y: number, angle: number, vx: number, vy: number, power: number }

export function Effects(opts: { seed: number, exhaust: Exhaust }) {
	const random = Random(opts.seed)
	const list: Particle[] = []
	const look = EXHAUST[opts.exhaust]
	let shake = 0
	let owed = 0

	const add = (p: Omit<Particle, 'age'>) => {
		if (list.length < ROOM) list.push({ ...p, age: 0 })
	}

	return {
		shake: () => shake,
		calm: () => list.length === 0 || list.every(p => p.age > 1.2),
		ignite() {
			shake = 3
			// a cloud rolling out across the deck both ways
			for (let i = 0; i < 90; i++) {
				const side = random.next() < 0.5 ? -1 : 1
				add({ x: random.range(-2, 2), y: 5.2, vx: side * random.range(4, 16), vy: random.range(0, 3), life: random.range(1, 2.2), size: random.next() < 0.3 ? 2 : 1, from: [0.7, 0.68, 0.66], to: [0.25, 0.25, 0.27], alpha: 0.7, drag: 2, fall: 0 })
			}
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
		sparkle(x: number, y: number) {
			for (let i = 0; i < 10; i++) {
				const a = random.range(0, Math.PI * 2)
				add({ x: x, y: y, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, life: 0.35, size: 1, from: [1, 0.95, 0.6], to: [1, 0.7, 0.2], alpha: 1, drag: 3, fall: 0 })
			}
		},
		step(dt: number, nozzle: Nozzle | null) {
			shake = Math.max(0, shake - dt * 12)
			if (nozzle && nozzle.power > 0) {
				owed += look.rate * nozzle.power * dt
				const dx = -Math.sin(nozzle.angle)
				const dy = -Math.cos(nozzle.angle)
				while (owed >= 1) {
					owed -= 1
					const v = look.speed * random.range(0.7, 1.2)
					const spread = random.range(-0.25, 0.25)
					add({
						x: nozzle.x + random.range(-0.6, 0.6), y: nozzle.y,
						vx: nozzle.vx * 0.3 + (dx + dy * spread) * v, vy: nozzle.vy * 0.3 + (dy - dx * spread) * v,
						life: look.life * random.range(0.6, 1.2), size: random.next() < 0.25 ? 2 : 1, from: look.hot, to: look.cold, alpha: look.alpha, drag: 2.5, fall: 0,
					})
				}
			}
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
