// One layer of the picture: a scene drawn at its own cell size, its cells decided, its glyphs laid
// out, then its free glyphs. Layers stack back to front, each hiding what's behind where it's solid.
import { Surface, type Cell } from './surface'
import { Pen } from './pen'
import { target } from './gl'
import type { Glyphs } from './glyphs'

export type LayerSpec = {
	cell: Cell     // CSS pixels a cell
	scale: number  // scene pixels a CSS pixel
}

export function Layer(gl: WebGL2RenderingContext, glyphs: Glyphs, spec: LayerSpec) {
	const surface = Surface()
	const pen = Pen(glyphs)
	const scene = gl.createTexture()
	gl.bindTexture(gl.TEXTURE_2D, scene)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
	const cells = target(gl)
	let grid = { cols: 1, rows: 1 }

	return {
		spec: spec,
		surface: surface,
		pen: pen,
		scene: scene,
		cells: cells,
		grid: () => grid,
		// cover a CSS area with whole cells
		size(w: number, h: number) {
			grid = { cols: Math.ceil(w / spec.cell.w), rows: Math.ceil(h / spec.cell.h) }
			surface.fit(grid.cols * spec.cell.w, grid.rows * spec.cell.h, spec.scale)
			cells.size(grid.cols, grid.rows)
		},
		clear() {
			surface.clear()
			pen.clear()
		},
		// the drawn scene, onto the GPU
		upload() {
			gl.bindTexture(gl.TEXTURE_2D, scene)
			gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, surface.canvas)
			gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
			gl.generateMipmap(gl.TEXTURE_2D)
		},
		dispose() {
			gl.deleteTexture(scene)
			gl.deleteTexture(cells.texture)
			gl.deleteFramebuffer(cells.fbo)
		},
	}
}

export type Layer = ReturnType<typeof Layer>
