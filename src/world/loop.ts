// The frame loop: every animation frame, asleep while the tab is hidden. It keeps the last second's
// average frame time, so the dev pages can show what drawing costs.
export function Loop(opts: { tick: (t: number) => void }) {
	let frame = 0
	const start = performance.now()
	const samples: number[] = []
	const run = (now: number) => {
		frame = requestAnimationFrame(run)
		const before = performance.now()
		opts.tick((now - start) / 1000)
		samples.push(performance.now() - before)
		if (samples.length > 60) samples.shift()
	}
	const visibility = () => {
		cancelAnimationFrame(frame)
		if (!document.hidden) frame = requestAnimationFrame(run)
	}
	return {
		// milliseconds a frame spends drawing, on average
		cost: () => samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : 0,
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
