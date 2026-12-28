// What the sky itself is doing round a flight: the storm's lightning, first a line of the air crackling
// where it'll strike, then the bolt; the jet stream's streaks tearing by; a meteor shower far behind;
// and, when a trick's thrown the rocket forward, the air streaking past it.
import type { Camera } from '../camera'
import type { Picture, Rgb } from '../picture'
import type { FlightView } from '../play'
import { Random } from '../random'

const CHARGE: Rgb = [0.55, 0.72, 1]
const BOLT: Rgb = [0.95, 0.98, 1]
const WIND: Rgb = [0.85, 0.9, 1]
const METEOR: Rgb = [1, 0.86, 0.6]
const METEORS = 9
const STREAKS = 26
const RUSH = 22

export const weather = {
	// behind the rocket: the shower, and the flicker inside the storm's own clouds
	behind(p: Picture, cam: Camera, view: FlightView, t: number) {
		const { w, h } = cam.view
		const { shower, storm } = view.weather
		if (shower > 0.05) {
			for (let i = 0; i < METEORS; i++) {
				const life = t * (0.5 + (i % 3) * 0.14) + i * 0.37
				const random = Random(Math.floor(life) * 31 + i * 977)
				const age = life % 1
				if (age > 0.45) continue
				const k = age / 0.45
				const x = random.range(0, w * 1.2) - k * w * 0.3
				const y = random.range(-h * 0.2, h * 0.6) + k * h * 0.34
				for (let u = 0; u < 26; u++) p.dot(x + u * 3.4, y - u * 3.8, u < 2 ? 2 : 1, METEOR, (1 - u / 26) * Math.sin(Math.PI * k) * shower * 0.8)
			}
		}
		if (storm > 0.05) {
			const beat = Math.floor(t * 9)
			const random = Random(beat * 61 + 5)
			if (random.next() < 0.1) p.glow(random.range(0, w), random.range(0, h), random.range(160, 320), CHARGE, 0.22 * storm)
		}
	},
	// in front of it
	ahead(p: Picture, cam: Camera, view: FlightView, t: number) {
		for (const b of view.weather.bolts) b.live ? strike(p, cam, b.x, b.seed + Math.floor(t * 24)) : crackle(p, cam, b.x, b.charge, b.seed, t)
		wind(p, cam, view.weather.wind, t)
		if (view.surge > 0.04 && !view.gone) rush(p, cam, view, t)
	},
}

// the line it'll take, gathering: sparks along it, more and brighter to the end
function crackle(p: Picture, cam: Camera, x: number, charge: number, seed: number, t: number) {
	const h = cam.view.h
	const random = Random(seed + Math.floor(t * 20) * 17)
	const at = cam.x(x)
	const wide = 26 * (1 - charge * 0.75)
	for (let i = 0; i < 26 + charge * 90; i++) p.dot(at + random.range(-wide, wide), random.next() * h, random.next() < 0.3 ? 2 : 1, CHARGE, 0.25 + charge * 0.6)
	// its edges, so there's no doubt where not to be
	const on = Math.floor(t * (4 + charge * 14)) % 2 === 0
	for (const s of [-1, 1]) for (let y = 0; y < h; y += 14) p.dot(at + s * 3 * cam.ppm, y, 2, CHARGE, on ? 0.75 : 0.3)
}

function strike(p: Picture, cam: Camera, x: number, seed: number) {
	const h = cam.view.h
	const random = Random(seed)
	const at = cam.x(x)
	p.glow(at, h * 0.4, h * 0.9, CHARGE, 0.4)
	const fork = (x0: number, y0: number, y1: number, size: number, lean: number) => {
		let bx = x0
		let to = x0
		for (let y = y0; y < y1; y += 2) {
			if (Math.round(y - y0) % 26 === 0) to = (size > 2 ? at : bx) + random.range(-13, 13) + lean * (y - y0)
			bx += (to - bx) * 0.24
			p.dot(bx, y, size, BOLT, 1)
			if (size > 2 && random.next() < 0.02) fork(bx, y, y + random.range(50, 150), 1, random.range(-0.5, 0.5))
		}
	}
	fork(at, 0, h, 3, 0)
}

// the jet stream: long flat streaks, all one way
function wind(p: Picture, cam: Camera, blow: number, t: number) {
	const k = Math.abs(blow)
	if (k < 0.08) return
	const { w, h } = cam.view
	for (let i = 0; i < STREAKS; i++) {
		const random = Random(i * 91 + 3)
		const y = (random.next() * h + cam.ground * 0.9) % h
		const x = ((random.next() * w + Math.sign(blow) * t * random.range(500, 1100)) % (w + 200) + w + 200) % (w + 200) - 100
		const long = 14 + random.next() * 40 * k
		for (let u = 0; u < long; u++) p.dot(x - Math.sign(blow) * u * 2, y, 1, WIND, k * 0.5 * (1 - u / long))
	}
}

// the air going by a rocket thrown forward: streaks down its line of flight, either side of it
function rush(p: Picture, cam: Camera, view: FlightView, t: number) {
	const k = Math.min(1, view.surge / 0.35)
	const x0 = cam.x(view.x)
	const y0 = cam.y(view.y)
	const ax = Math.sin(view.angle)
	const ay = -Math.cos(view.angle)
	const reach = cam.view.h * 0.62
	for (let i = 0; i < RUSH; i++) {
		const random = Random(i * 57 + 9)
		const along = reach - ((random.next() + t * random.range(1.6, 2.8)) % 1) * reach * 2
		const across = (random.next() < 0.5 ? -1 : 1) * (26 + random.next() ** 1.6 * 250)
		const long = 10 + 26 * k * random.next()
		for (let u = 0; u < long; u++) p.dot(x0 + ax * (along + u * 2) - ay * across, y0 + ay * (along + u * 2) + ax * across, 1, WIND, k * 0.6 * (u / long))
	}
}
