// What the game's being played on, once there's a window to ask. phone: too narrow for the panels either
// side of the rocket, so they go in a bar under it; touch: fingers, not a mouse and keys; sideways: a
// phone turned on its side, where there's no sky over the rocket to fly into.
import { reactive } from 'vue'

export const screen = reactive({ known: false, phone: false, touch: false, sideways: false })

const ASK = {
	phone: '(max-width: 900px)',
	touch: '(hover: none) and (pointer: coarse)',
	sideways: '(orientation: landscape) and (max-height: 500px) and (pointer: coarse)',
} as const

// kept up to date until it's told to stop
export function watchScreen(): () => void {
	const lists = (Object.keys(ASK) as (keyof typeof ASK)[]).map(key => {
		const list = window.matchMedia(ASK[key])
		const set = () => { screen[key] = list.matches }
		set()
		list.addEventListener('change', set)
		return () => list.removeEventListener('change', set)
	})
	screen.known = true
	return () => lists.forEach(stop => stop())
}
