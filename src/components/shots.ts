// Every picture on the page, in reading order, so the enlarged view can step from one to the next.
// A Figure adds itself when it mounts and leaves when it unmounts; only the browser ever fills this.
import { computed, ref, shallowReactive } from 'vue'

export type Shot = { image: string, caption: string, alt: string }

const shots = shallowReactive<Shot[]>([])
const at = ref<number | null>(null)

export const open = computed(() => at.value === null ? null : shots[at.value] ?? null)
export const position = computed(() => at.value === null ? '' : `${at.value + 1} / ${shots.length}`)

export function add(shot: Shot) {
	shots.push(shot)
	return () => {
		const i = shots.indexOf(shot)
		if (i >= 0) shots.splice(i, 1)
		if (at.value !== null && at.value >= shots.length) at.value = null
	}
}

// on a phone a picture is already as wide as it gets, so there it stays where it is
export function show(shot: Shot) {
	if (window.matchMedia('(max-width: 640px)').matches) return
	at.value = shots.indexOf(shot)
}
export function close() { at.value = null }
export function step(by: number) {
	if (at.value === null || shots.length === 0) return
	at.value = (at.value + by + shots.length) % shots.length
}

// a picture at a width, as scripts/media.ts writes it
export const url = (image: string, width: 800 | 1600 | 2560) => `/images/${image}-${width}.webp`
