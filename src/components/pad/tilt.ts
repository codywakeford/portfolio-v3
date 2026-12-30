// Steering by leaning the phone: how far its right edge is below its left, from however it was held at
// the launch. Read off which way is down across the screen, so it works flat, upright or between. Off
// until it's asked for, which on an iPhone has to be by a tap; remembered, but asked for again by the
// first launch after the page loads.
import { ref } from 'vue'

const KEY = 'launch.tilt'
const FULL = 20 * Math.PI / 180   // rad of lean for all of it
const STILL = 1.5 * Math.PI / 180 // rad of lean that's only a hand's shake
const QUIET = 1200                // ms with no reading before there's taken to be no sensor

type Asking = { requestPermission?: () => Promise<'granted' | 'denied'> }

export function Tilt(turned: (turn: number) => void) {
	const on = ref(false)
	const trouble = ref<string | null>(null)
	let level: number | null = null
	let heard = false
	let listening = false
	let timer = 0

	const read = (e: DeviceOrientationEvent) => {
		if (e.beta === null || e.gamma === null) return
		heard = true
		const lean = Math.asin(Math.max(-1, Math.min(1, Math.cos(e.beta * Math.PI / 180) * Math.sin(e.gamma * Math.PI / 180))))
		level ??= lean
		const off = lean - level
		turned(Math.abs(off) < STILL ? 0 : Math.max(-1, Math.min(1, (off - Math.sign(off) * STILL) / (FULL - STILL))))
	}
	const stop = () => {
		window.clearTimeout(timer)
		window.removeEventListener('deviceorientation', read)
		listening = false
	}
	const fail = (why: string) => {
		stop()
		on.value = false
		trouble.value = why
		turned(0)
	}

	return {
		on: on,
		// why it couldn't be used, to be said
		trouble: trouble,
		load(storage: Storage) {
			on.value = storage.getItem(KEY) === 'on'
		},
		// from a tap: on or off, asking the phone if it has to be asked
		async toggle(storage: Storage) {
			trouble.value = null
			on.value = !on.value
			if (on.value) await this.start()
			else {
				stop()
				turned(0)
			}
			storage.setItem(KEY, on.value ? 'on' : 'off')
		},
		// listen, if it's on: called from a tap, since that's when a phone lets it be asked for
		async start() {
			level = null
			if (!on.value || listening) return
			if (typeof DeviceOrientationEvent === 'undefined') return fail('This phone has no tilt to read')
			const asking = DeviceOrientationEvent as unknown as Asking
			if (asking.requestPermission) {
				try {
					if (await asking.requestPermission() !== 'granted') return fail('Tilt wasn\'t allowed, so it\'s your thumb')
				}
				catch (error) {
					console.error('Tilt could not be asked for:', error)
					return fail('Tilt couldn\'t be turned on, so it\'s your thumb')
				}
			}
			listening = true
			heard = false
			window.addEventListener('deviceorientation', read)
			timer = window.setTimeout(() => { if (!heard) fail('No tilt from this phone, so it\'s your thumb') }, QUIET)
		},
		stop: stop,
	}
}

export type Tilt = ReturnType<typeof Tilt>
