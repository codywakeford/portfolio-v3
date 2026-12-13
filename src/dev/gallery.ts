// Renders many small tiles with one renderer: each tile paints its scene, the renderer turns it
// into characters off-screen, and the result is copied into the tile. Browsers allow only a few
// WebGL contexts per page, so tiles never get their own.
import { Renderer, type Look, type Specs } from '../world/render'
import { brushes, raw, type Brushes } from '../world/brush'

export type View = { w: number, h: number }
export type Tile = {
	canvas: HTMLCanvasElement
	paint: (b: Brushes, view: View, t: number) => void
}

export type Mode = { raw: boolean, still: boolean, specs: Specs, look: Look }

export async function Gallery(mode: Mode) {
	const renderer = await Renderer({ canvas: document.createElement('canvas'), specs: mode.specs, look: mode.look, keep: true })
	const rendered = brushes(renderer)
	const tiles = new Set<Tile>()
	let size = { w: 0, h: 0 }

	return {
		mode: mode,
		add: (tile: Tile) => tiles.add(tile),
		remove: (tile: Tile) => tiles.delete(tile),
		draw(t: number) {
			Object.assign(renderer.look, mode.look)
			for (const tile of tiles) {
				const view = { w: tile.canvas.clientWidth, h: tile.canvas.clientHeight }
				if (!view.w || !view.h) continue
				const ratio = renderer.ratio
				if (tile.canvas.width !== Math.round(view.w * ratio)) {
					tile.canvas.width = Math.round(view.w * ratio)
					tile.canvas.height = Math.round(view.h * ratio)
				}
				const out = tile.canvas.getContext('2d')
				if (!out) throw new Error('Gallery: a tile has no 2D context')
				out.setTransform(1, 0, 0, 1, 0, 0)
				out.fillStyle = `rgb(${mode.look.night.map(v => v * 255).join(', ')})`
				out.fillRect(0, 0, tile.canvas.width, tile.canvas.height)
				const time = mode.still ? 0 : t

				// raw: the scene as drawn, before it becomes characters
				if (mode.raw) {
					out.setTransform(ratio, 0, 0, ratio, 0, 0)
					out.save()
					tile.paint(raw(out), view, time)
					out.restore()
					continue
				}
				if (size.w !== view.w || size.h !== view.h) {
					size = view
					renderer.size(view.w, view.h)
				}
				renderer.clear()
				tile.paint(rendered, view, time)
				renderer.render()
				out.drawImage(renderer.canvas, 0, 0)
			}
		},
		dispose: () => renderer.dispose(),
	}
}

export type Gallery = Awaited<ReturnType<typeof Gallery>>
