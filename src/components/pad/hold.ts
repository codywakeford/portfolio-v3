// Picking parts up with the pointer: press on a part and move, and it's dragged until let go; press
// and let go without moving, and it's a click. A held part follows the pointer either way, and the
// next click anywhere lets it go wherever it is (in a socket, or, lifted off the ship, nowhere).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Hangar } from '../../game/hangar'

const SLOP = 4  // px the pointer moves before a press is a drag

export function Hold(opts: { hangar: Hangar }) {
	const hangar = opts.hangar
	// where the pointer is while a part is held, for the part following it
	const at = ref<{ x: number, y: number } | null>(null)
	let pressed: { x: number, y: number, id: string, from: string | null, click: () => void } | null = null
	let dragging = false
	// the click that ends a press is the press's, not a click on nothing
	let swallow = false

	const move = (e: PointerEvent) => {
		if (pressed && !dragging && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > SLOP) {
			dragging = true
			hangar.pick(pressed.id, pressed.from)
		}
		if (hangar.ui.held) at.value = { x: e.clientX, y: e.clientY }
	}
	const up = () => {
		const was = pressed
		pressed = null
		swallow = was !== null
		if (dragging) {
			dragging = false
			hangar.drop()
			at.value = null
			return
		}
		if (!was) return
		// a click on the ship while a part's held lets it go there; in the drawer, it swaps for another
		if (hangar.ui.held && was.from !== null) {
			hangar.drop()
			at.value = null
			return
		}
		if (hangar.ui.held) hangar.cancel()
		was.click()
	}
	// a held part is let go by a click that lands on no part
	const loose = () => {
		if (swallow) {
			swallow = false
			return
		}
		if (!hangar.ui.held) return
		hangar.drop()
		at.value = null
	}

	// the page is also rendered ahead of time, with no window: the pointer is listened to once mounted
	onMounted(() => {
		window.addEventListener('pointermove', move)
		window.addEventListener('pointerup', up)
		window.addEventListener('click', loose)
	})
	onBeforeUnmount(() => {
		window.removeEventListener('pointermove', move)
		window.removeEventListener('pointerup', up)
		window.removeEventListener('click', loose)
	})

	return {
		at: at,
		// a press on a part: from: the socket it's in, or null in the drawer; click: what a click does
		press(e: PointerEvent, id: string, from: string | null, click: () => void) {
			if (e.button !== 0) return
			e.preventDefault()
			e.stopPropagation()
			pressed = { x: e.clientX, y: e.clientY, id: id, from: from, click: click }
		},
		cancel() {
			pressed = null
			dragging = false
			hangar.cancel()
			at.value = null
		},
	}
}

export type Hold = ReturnType<typeof Hold>
