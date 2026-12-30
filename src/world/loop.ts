// The frame loop: at most 60 frames a second, asleep while the tab is hidden. A faster display's
// refreshes are skipped to keep to it: each frame is due a sixtieth after the last was due, so a
// 144 Hz screen draws every second or third refresh and averages 60, and a 60 Hz one draws every
// refresh despite its jitter. It keeps the last second's timings: how long a frame's own work took on
// the CPU, and how often frames actually came. A page being scrolled is the exception: its writing moves at
// the display's own rate, so the scene behind it is drawn on every refresh, or it would trail.
const INTERVAL = 1000 / 60   // ms between frames, at the least on average
const SLACK = 2              // ms early a refresh may come and still draw, for a 60 Hz display's jitter

export function Loop(opts: { tick: (t: number) => void, moved: () => boolean }) {
	let frame = 0
	let previous = 0
	let due = 0
	const start = performance.now()
	const work: number[] = []
	const gaps: number[] = []
	const run = (now: number) => {
		frame = requestAnimationFrame(run)
		if (now < due - SLACK && !opts.moved()) return
		// a frame late by more than one is dropped, not made up
		due = Math.max(due + INTERVAL, now)
		const before = performance.now()
		opts.tick((now - start) / 1000)
		keep(work, performance.now() - before)
		if (previous) keep(gaps, now - previous)
		previous = now
	}
	const visibility = () => {
		cancelAnimationFrame(frame)
		previous = 0
		due = 0
		if (!document.hidden) frame = requestAnimationFrame(run)
	}
	return {
		// milliseconds of CPU a frame, and frames a second, on average
		stats: () => ({ cpu: mean(work), fps: gaps.length ? 1000 / mean(gaps) : 0 }),
		start() {
			document.addEventListener('visibilitychange', visibility)
			frame = requestAnimationFrame(run)
		},
		stop() {
			document.removeEventListener('visibilitychange', visibility)
			cancelAnimationFrame(frame)
		},
	}
}

export type Loop = ReturnType<typeof Loop>

function keep(list: number[], v: number) {
	list.push(v)
	if (list.length > 60) list.shift()
}

function mean(list: number[]) {
	return list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0
}
