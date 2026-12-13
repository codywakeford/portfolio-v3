// The canvas a layer's scene is drawn on, in CSS pixels at a scale of its own: a coarse layer
// needs fewer pixels than a fine one. Scene code draws in CSS pixels and never thinks about cells.
export type Cell = { w: number, h: number }

export function Surface() {
	const canvas = document.createElement('canvas')
	const ctx = canvas.getContext('2d')
	if (!ctx) throw new Error('Surface: no 2D context')
	return {
		canvas: canvas,
		ctx: ctx,
		fit(w: number, h: number, scale: number) {
			canvas.width = Math.ceil(w * scale)
			canvas.height = Math.ceil(h * scale)
			ctx.setTransform(scale, 0, 0, scale, 0, 0)
		},
		clear() {
			ctx.save()
			ctx.setTransform(1, 0, 0, 1, 0, 0)
			ctx.clearRect(0, 0, canvas.width, canvas.height)
			ctx.restore()
		},
	}
}

export type Surface = ReturnType<typeof Surface>
