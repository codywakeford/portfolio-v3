// The frame loop: every animation frame, asleep while the tab is hidden. It keeps the last second's
// timings: how long a frame's own work took on the CPU, and how often frames actually came.
export function Loop(opts: { tick: (t: number) => void }) {
	let frame = 0
	let previous = 0
	const start = performance.now()
	const work: number[] = []
	const gaps: number[] = []
	const run = (now: number) => {
		frame = requestAnimationFrame(run)
		const before = performance.now()
		opts.tick((now - start) / 1000)
		keep(work, performance.now() - before)
		if (previous) keep(gaps, now - previous)
		previous = now
	}
	const visibility = () => {
		cancelAnimationFrame(frame)
		previous = 0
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
