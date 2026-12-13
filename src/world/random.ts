// Seeded randomness and smooth noise: the same seed draws the same sky and land on every visit.

export function Random(seed: number) {
	let state = (seed >>> 0) || 1
	const next = () => {
		// mulberry32
		state = (state + 0x6d2b79f5) >>> 0
		let t = state
		t = Math.imul(t ^ (t >>> 15), t | 1)
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296
	}
	return {
		next: next,
		range: (lo: number, hi: number) => lo + next() * (hi - lo),
	}
}

export type Random = ReturnType<typeof Random>

// value noise in one dimension, smooth between integer knots, in [0, 1]
export function noise(x: number, seed: number) {
	const i = Math.floor(x)
	const f = x - i
	const s = f * f * (3 - 2 * f)
	return hash(i, seed) * (1 - s) + hash(i + 1, seed) * s
}

// several octaves of noise, for ridgelines and ground
export function fractal(x: number, seed: number, octaves: number) {
	let sum = 0
	let amp = 0.5
	let freq = 1
	for (let o = 0; o < octaves; o++) {
		sum += noise(x * freq, seed + o * 101) * amp
		amp *= 0.5
		freq *= 2
	}
	return sum / (1 - Math.pow(0.5, octaves))
}

function hash(i: number, seed: number) {
	let h = Math.imul(i ^ seed, 0x27d4eb2d)
	h ^= h >>> 15
	h = Math.imul(h, 0x165667b1)
	h ^= h >>> 13
	return ((h >>> 0) % 100000) / 100000
}
