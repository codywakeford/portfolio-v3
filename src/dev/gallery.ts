// Renders many small tiles with one renderer: each tile paints its scene, the renderer draws it
// off-screen, and the result is copied into the tile. Browsers allow only a few WebGL contexts per
// page, so tiles never get their own. Its atlas is larger than the page's: it holds every tile's art.
import { Renderer, type Look } from '../world/render'
import { raw, type Picture } from '../world/picture'

export type View = { w: number, h: number }
export type Tile = {
	canvas: HTMLCanvasElement
	paint: (p: Picture, view: View, t: number) => void
}

export type Mode = { raw: boolean, still: boolean, look: Look }

export function Gallery(mode: Mode) {
	const renderer = Renderer({ canvas: document.createElement('canvas'), look: mode.look, keep: true, atlas: 4096 })
	const tiles = new Set<Tile>()
	let size = { w: 0, h: 0 }

	return {
		mode: mode,
		renderer: renderer,
		add: (tile: Tile) => tiles.add(tile),
		remove: (tile: Tile) => tiles.delete(tile),
		draw(t: number) {
			Object.assign(renderer.look, mode.look)
			for (const tile of tiles) {
				const view = { w: tile.canvas.clientWidth, h: tile.canvas.clientHeight }
				if (!view.w || !view.h) continue
				// off screen: skip it, it costs as much as one on screen
				const box = tile.canvas.getBoundingClientRect()
				if (box.bottom < 0 || box.top > window.innerHeight) continue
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

				// raw: the art as drawn, before it becomes pixel art
				if (mode.raw) {
					out.setTransform(ratio, 0, 0, ratio, 0, 0)
					tile.paint(raw(out, mode.look.pixel, view), view, time)
					continue
				}
				if (size.w !== view.w || size.h !== view.h) {
					size = view
					renderer.size(view.w, view.h)
				}
				renderer.begin(time)
				tile.paint(renderer.picture, view, time)
				renderer.render()
				out.drawImage(renderer.canvas, 0, 0)
			}
		},
		dispose: () => renderer.dispose(),
	}
}

export type Gallery = ReturnType<typeof Gallery>
