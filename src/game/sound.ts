// The game's sound, made as it's played: no recordings, just noise and a few tones through filters. The
// engine is a low rumble that thins as the air does; everything else is a short blip or thump. It
// starts with the first launch, never before, and M turns it off, which is remembered. A browser without audio is silent.
import { ref } from 'vue'
import type { Noise } from './flight/run'

const KEY = 'launch.sound'
const LOUD = 0.5     // everything's share of full
const RUMBLE = 0.32  // the engine's share of that

type Tone = { wave: OscillatorType, from: number, to: number, at: number, long: number, k: number }
type Hiss = { from: number, to: number, long: number, k: number }

const tone = (wave: OscillatorType, from: number, to: number, long: number, k: number, at = 0): Tone => ({ wave: wave, from: from, to: to, at: at, long: long, k: k })
const hiss = (from: number, to: number, long: number, k: number): Hiss => ({ from: from, to: to, long: long, k: k })

// each as its tones, and its noise swept from one brightness (Hz) to another
const SOUNDS: Record<Noise, { tones: Tone[], hiss: Hiss | null }> = {
	coin: { tones: [tone('square', 988, 988, 0.05, 0.08), tone('square', 1319, 1319, 0.12, 0.08, 0.05)], hiss: null },
	can: { tones: [tone('triangle', 330, 660, 0.18, 0.25), tone('triangle', 495, 990, 0.2, 0.2, 0.1)], hiss: hiss(500, 2400, 0.3, 0.12) },
	mend: { tones: [tone('triangle', 523, 523, 0.1, 0.2), tone('triangle', 659, 659, 0.1, 0.2, 0.09), tone('triangle', 784, 784, 0.2, 0.2, 0.18)], hiss: null },
	hit: { tones: [tone('sawtooth', 170, 50, 0.25, 0.3)], hiss: hiss(1800, 200, 0.3, 0.4) },
	smash: { tones: [tone('square', 140, 60, 0.14, 0.22)], hiss: hiss(3200, 500, 0.2, 0.35) },
	close: { tones: [], hiss: hiss(900, 3600, 0.22, 0.16) },
	stage: { tones: [tone('sine', 110, 45, 0.35, 0.4)], hiss: hiss(2600, 300, 0.45, 0.35) },
	drop: { tones: [tone('sine', 90, 50, 0.2, 0.3)], hiss: hiss(1500, 300, 0.25, 0.2) },
	dash: { tones: [], hiss: hiss(4200, 1200, 0.2, 0.22) },
	thunder: { tones: [tone('sawtooth', 60, 30, 0.9, 0.25)], hiss: hiss(2400, 90, 1.1, 0.45) },
	crash: { tones: [tone('sine', 120, 28, 0.9, 0.6)], hiss: hiss(2200, 70, 1.4, 0.65) },
	band: { tones: [tone('triangle', 392, 392, 0.14, 0.14), tone('triangle', 587, 587, 0.3, 0.14, 0.12)], hiss: null },
	arrive: { tones: [262, 330, 392, 523, 659].map((f, i) => tone('triangle', f, f, 1.6 - i * 0.12, 0.14, i * 0.22)), hiss: null },
}

type Desk = { ctx: AudioContext, out: GainNode, noise: AudioBuffer, engine: { gain: GainNode, filter: BiquadFilterNode } }

export function Sound() {
	const on = ref(false)
	let desk: Desk | null = null
	// when each last played: a trail of coins is a run of blips, not a chord
	let last = 0

	return {
		on: on,
		// what was chosen before, once there's a browser to ask
		load(storage: Storage) {
			on.value = storage.getItem(KEY) !== 'off'
		},
		// turned on or off by hand, which is also when a browser lets sound start
		toggle(storage: Storage) {
			on.value = !on.value
			storage.setItem(KEY, on.value ? 'on' : 'off')
			if (on.value) this.wake()
			else this.quiet()
		},
		wake() {
			if (!on.value || typeof AudioContext === 'undefined') return
			desk ??= build()
			void desk.ctx.resume()
		},
		play(n: Noise) {
			if (!on.value || !desk) return
			const now = desk.ctx.currentTime
			if (n === 'coin' && now - last < 0.045) return
			last = now
			const s = SOUNDS[n]
			for (const t of s.tones) blip(desk, t, now)
			if (s.hiss) whoosh(desk, s.hiss, now)
		},
		// how hard the engine's burning, 0 to 1; what a trick's throwing in; and how far out of the air it is
		engine(power: number, surge: number, thin: number) {
			if (!desk) return
			const now = desk.ctx.currentTime
			const k = on.value ? power * RUMBLE * (1 - thin * 0.65) : 0
			desk.engine.gain.gain.setTargetAtTime(k, now, 0.08)
			desk.engine.filter.frequency.setTargetAtTime(150 + power * 260 * (1 - thin * 0.6) + surge * 500, now, 0.1)
		},
		quiet() {
			if (desk) desk.engine.gain.gain.setTargetAtTime(0, desk.ctx.currentTime, 0.1)
		},
	}
}

export type Sound = ReturnType<typeof Sound>

function build(): Desk {
	const ctx = new AudioContext()
	const out = ctx.createGain()
	out.gain.value = LOUD
	out.connect(ctx.destination)
	const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
	const data = noise.getChannelData(0)
	for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
	const source = ctx.createBufferSource()
	source.buffer = noise
	source.loop = true
	const filter = ctx.createBiquadFilter()
	filter.type = 'lowpass'
	filter.frequency.value = 200
	const gain = ctx.createGain()
	gain.gain.value = 0
	source.connect(filter).connect(gain).connect(out)
	source.start()
	return { ctx: ctx, out: out, noise: noise, engine: { gain: gain, filter: filter } }
}

function blip(d: Desk, t: Tone, now: number) {
	const osc = d.ctx.createOscillator()
	const gain = d.ctx.createGain()
	const at = now + t.at
	osc.type = t.wave
	osc.frequency.setValueAtTime(t.from, at)
	osc.frequency.exponentialRampToValueAtTime(t.to, at + t.long)
	gain.gain.setValueAtTime(0, at)
	gain.gain.linearRampToValueAtTime(t.k, at + 0.008)
	gain.gain.exponentialRampToValueAtTime(0.0008, at + t.long)
	osc.connect(gain).connect(d.out)
	osc.start(at)
	osc.stop(at + t.long + 0.02)
}

function whoosh(d: Desk, h: Hiss, now: number) {
	const source = d.ctx.createBufferSource()
	const filter = d.ctx.createBiquadFilter()
	const gain = d.ctx.createGain()
	source.buffer = d.noise
	filter.type = 'lowpass'
	filter.frequency.setValueAtTime(h.from, now)
	filter.frequency.exponentialRampToValueAtTime(h.to, now + h.long)
	gain.gain.setValueAtTime(h.k, now)
	gain.gain.exponentialRampToValueAtTime(0.0008, now + h.long)
	source.connect(filter).connect(gain).connect(d.out)
	source.start(now, Math.random())
	source.stop(now + h.long)
}
