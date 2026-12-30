// The rocket's defence in flight, the one fitted (fit.ts): what a knock costs it, and what it does
// about what's in the sky. A front shield (the deflector) makes a knock that meets the nose head-on
// glance off for nothing, always, and nothing from the side; a shield bubble takes knocks for it while it's up, then charges back; a turret fires at the
// pointer while the button's held, knocking clear what it hits. Everything here is in the squeezed sky
// the fliers are in (run.ts), so a shot meets them where they're drawn.
import { FLIERS } from '../../world/levels/fliers'
import type { Figures } from '../figures'
import type { Effects } from './effects'
import type { Sky } from './sky'
import type { Dot } from '../../world/play'

export const SHOT = 140        // m/s a shot leaves the turret, on top of the rocket's own speed
const LIFE = 1.1        // s a shot flies before it's spent
const SHOT_R = 1.6      // m: how near a flier a shot hits it
const SHOT_PUSH = 30    // m/s a shot knocks what it hits along its way
const RING = 48         // dots round the bubble
const ARC = 1.15        // the front shield drawn this far out from the bubble's ring, so it sits over the nose
const FLARE = 0.35      // s the front shield flares after something glances off it
const BUBBLE = [0.55, 0.85, 1] as const
const TRACER = [1, 0.9, 0.55] as const
const TAIL = 4          // dots behind a shot's head

// where the turret's pointed, in the sky, and whether it's firing
export type Aim = { at: { x: number, y: number } | null, firing: boolean }
// what a knock cost: nothing (the ram smashed it, the bubble took it, or it glanced off the nose) or a
// hull point
export type Cost = 'ram' | 'bubble' | 'glance' | 'hull'

// shot: told of each thing the turret hits, and where
export function Guard(opts: { figures: Figures, sky: Sky, effects: ReturnType<typeof Effects>, shot: (x: number, y: number) => void }) {
	const f = opts.figures
	let charges = f.bubble?.charges ?? 0
	let charging = 0
	let ammo = f.turret?.ammo ?? 0
	let cooldown = 0
	let shots: { x: number, y: number, vx: number, vy: number, age: number }[] = []
	let flare = 0

	return {
		// whether a shot would go, if it were asked for
		ready: () => f.turret !== null && ammo > 0 && cooldown === 0,
		// a step of the flight: the bubble charges, the turret fires if it's held and has shots, and the
		// shots fly; from: the rocket's middle and velocity; live: it's flying, not ended
		step(dt: number, from: { x: number, y: number, vx: number, vy: number }, aim: Aim, live: boolean) {
			if (f.bubble && charges < f.bubble.charges) {
				charging += dt
				if (charging >= f.bubble.recharge) {
					charges++
					charging = 0
				}
			}
			cooldown = Math.max(0, cooldown - dt)
			flare = Math.max(0, flare - dt)
			if (f.turret && live && aim.firing && aim.at && ammo > 0 && cooldown === 0) fire(from, aim.at, f.turret.rate)
			for (const s of shots) {
				s.age += dt
				s.x += s.vx * dt
				s.y += s.vy * dt
				const hit = opts.sky.touching([s], SHOT_R)
				if (!hit) continue
				const v = Math.hypot(s.vx, s.vy) || 1
				opts.sky.strike(hit, { x: s.vx / v * SHOT_PUSH, y: s.vy / v * SHOT_PUSH })
				opts.effects.struck(s.x, s.y, FLIERS[hit.id].bits)
				opts.shot(s.x, s.y)
				s.age = LIFE
			}
			shots = shots.filter(s => s.age < LIFE)
		},
		// what a knock costs. axis: the way the nose points; toward: the way to what hit it, from the
		// rocket's middle. big: m across or tall, what hit it. A ram smashes what's no
		// bigger than it can and meets it within its angle of the nose, before the bubble
		// spends a charge on it; else the bubble takes it if it's up; else a deflector glances off what's
		// met within its angle; else the hull pays
		knock(axis: { x: number, y: number }, toward: { x: number, y: number }, big: number): Cost {
			const meets = Math.acos(Math.max(-1, Math.min(1, axis.x * toward.x + axis.y * toward.y)))
			if (f.ram > 0 && meets <= f.ram && big <= f.crush) return 'ram'
			if (f.bubble && charges > 0) {
				charges--
				charging = 0
				return 'bubble'
			}
			if (f.deflect > 0 && meets <= f.deflect) {
				flare = FLARE
				return 'glance'
			}
			return 'hull'
		},
		// the bubble round the rocket's middle while it's up (fainter the fewer charges), the front shield
		// as an arc over the nose as wide as it holds (flaring as something glances off), and the shots.
		// axis: the way the nose points
		dots(at: { x: number, y: number }, r: number, axis: { x: number, y: number }): Dot[] {
			const out: Dot[] = []
			if (f.deflect > 0) {
				const nose = Math.atan2(axis.y, axis.x)
				const steps = Math.max(4, Math.round(RING * f.deflect / Math.PI))
				const bright = 0.4 + 0.6 * flare / FLARE
				for (let i = 0; i <= steps; i++) {
					const a = nose - f.deflect + i / steps * f.deflect * 2
					out.push({ x: at.x + Math.cos(a) * r * ARC, y: at.y + Math.sin(a) * r * ARC, size: flare > 0 ? 2 : 1, color: [...BUBBLE], alpha: bright })
				}
			}
			if (f.bubble && charges > 0) {
				const alpha = 0.25 + 0.4 * charges / f.bubble.charges
				for (let i = 0; i < RING; i++) {
					const a = i / RING * Math.PI * 2
					out.push({ x: at.x + Math.cos(a) * r, y: at.y + Math.sin(a) * r, size: 1, color: [...BUBBLE], alpha: alpha })
				}
			}
			// a shot as a bright head and a tail along its way, so it reads as a streak
			for (const s of shots) {
				const fade = 1 - s.age / LIFE * 0.5
				for (let i = TAIL; i >= 0; i--) out.push({ x: s.x - s.vx * i * 0.006, y: s.y - s.vy * i * 0.006, size: i === 0 ? 3 : 2, color: [...TRACER], alpha: fade * (1 - i / (TAIL + 1)) })
			}
			return out
		},
		// what the HUD shows: shots left, and the bubble's charges up, the next's share charged
		state: () => ({ ammo: f.turret ? ammo : null, charges: f.bubble ? charges : null, charging: f.bubble ? charging / f.bubble.recharge : 0 }),
	}

	// one shot from the rocket's middle toward the pointer, carrying the rocket's speed
	function fire(from: { x: number, y: number, vx: number, vy: number }, to: { x: number, y: number }, rate: number) {
		const dx = to.x - from.x
		const dy = to.y - from.y
		const d = Math.hypot(dx, dy) || 1
		shots.push({ x: from.x, y: from.y, vx: from.vx + dx / d * SHOT, vy: from.vy + dy / d * SHOT, age: 0 })
		ammo--
		cooldown = 1 / rate
	}
}

export type Guard = ReturnType<typeof Guard>
