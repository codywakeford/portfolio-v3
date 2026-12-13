// What a scene draws with: for each layer, a canvas for shapes and `put` for free glyphs.
// Through the renderer they become characters; raw, they're painted straight onto one canvas.
import { NAMES, type Name, type Renderer, type Rgb } from './render'
import { FONT } from './render/glyphs'

export type Put = (x: number, y: number, size: number, char: string, color: Rgb, alpha?: number, angle?: number) => void
export type Brush = { ctx: CanvasRenderingContext2D, put: Put }
export type Brushes = Record<Name, Brush>

export function brushes(renderer: Renderer): Brushes {
	return Object.fromEntries(NAMES.map(n => [n, { ctx: renderer.layers[n].surface.ctx, put: renderer.layers[n].pen.put }])) as Brushes
}

// every layer onto one canvas, glyphs as text: the scene as drawn, before it becomes characters
export function raw(ctx: CanvasRenderingContext2D): Brushes {
	const put: Put = (x, y, size, char, color, alpha = 1, angle = 0) => {
		ctx.save()
		ctx.translate(x, y)
		ctx.rotate(angle)
		ctx.font = `500 ${size * 0.84}px "${FONT}", monospace`
		ctx.textAlign = 'center'
		ctx.textBaseline = 'middle'
		ctx.fillStyle = `rgba(${color[0] * 255}, ${color[1] * 255}, ${color[2] * 255}, ${alpha})`
		ctx.fillText(char, 0, 0)
		ctx.restore()
	}
	return Object.fromEntries(NAMES.map(n => [n, { ctx: ctx, put: put }])) as Brushes
}
