// Turns a scene into characters, in layers. Draw on each layer's `surface.ctx` in CSS pixels and put
// free glyphs with its `pen`, then `render()`. Booting loads the font and compiles the passes, so it's
// async and either whole or a thrown error.
import { Glyphs } from './glyphs'
import { Layer, type LayerSpec } from './layer'
import { PEN_STRIDE } from './pen'
import { CELLS, DRAW, FREE, PIXEL } from './shaders'
import { program, texture } from './gl'

export type Style = 'pixel' | 'ascii'

export type Look = {
	style: Style
	pixel: number                     // pixel art: CSS pixels an art pixel
	levels: number                    // pixel art: shading bands
	dither: number                    // pixel art: how much bands dither into each other
	outline: number                   // pixel art: how much darker a shape's rim is
	night: [number, number, number]  // the colour behind everything, 0–1
	glow: number                      // how much light bright things spill
	floor: number                     // how bright a thing must be to spill: below it, black stays black
	sharp: number                     // how hard cells commit to an edge
	density: number                   // how much ink the brightest cell gets, 0–1
	vary: number                      // how much a fill varies its glyphs instead of repeating one
	mottle: number                    // how much each cell's brightness varies from its neighbours'
}

export const LOOK: Look = { style: 'pixel', pixel: 2, levels: 13, dither: 0.5, outline: 0.5, night: [0.012, 0.016, 0.026], glow: 1.1, floor: 0.06, sharp: 1.8, density: 0.62, vary: 0.3, mottle: 0.35 }

export const NAMES = ['sky', 'land', 'detail'] as const
export type Name = typeof NAMES[number]
export type Specs = Record<Name, LayerSpec>

// the sky is coarse and calm, the land finer, what you look at finest
export const SPECS: Specs = {
	sky: { cell: { w: 8, h: 14 }, scale: 0.5 },
	land: { cell: { w: 5, h: 9 }, scale: 1 },
	detail: { cell: { w: 4, h: 7 }, scale: 1.5 },
}

export async function Renderer(opts: { canvas: HTMLCanvasElement, specs?: Specs, look?: Look, keep?: boolean }) {
	const ratio = Math.min(window.devicePixelRatio || 1, 2)
	const glyphs = await Glyphs()
	const look = { ...(opts.look ?? LOOK) }
	const specs = opts.specs ?? SPECS

	// keep: the drawing survives the frame, so it can be copied out (the dev pages' tiles)
	const context = opts.canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: true, preserveDrawingBuffer: opts.keep ?? false })
	if (!context) throw new Error('Renderer: this browser has no WebGL2')
	const gl: WebGL2RenderingContext = context
	const cellsPass = program(gl, CELLS.vertex, CELLS.fragment)
	const drawPass = program(gl, DRAW.vertex, DRAW.fragment)
	const freePass = program(gl, FREE.vertex, FREE.fragment)
	const pixelPass = program(gl, PIXEL.vertex, PIXEL.fragment)

	const atlas = texture(gl, 'mipmap')
	gl.bindTexture(gl.TEXTURE_2D, atlas)
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glyphs.canvas)
	gl.generateMipmap(gl.TEXTURE_2D)

	const shapeA = new Float32Array(64 * 3)
	const shapeB = new Float32Array(64 * 3)
	for (let g = 0; g < glyphs.count; g++) {
		for (let k = 0; k < 3; k++) {
			shapeA[g * 3 + k] = glyphs.shapes[g * 6 + k]
			shapeB[g * 3 + k] = glyphs.shapes[g * 6 + 3 + k]
		}
	}

	const layers = Object.fromEntries(NAMES.map(n => [n, Layer(gl, glyphs, specs[n])])) as Record<Name, ReturnType<typeof Layer>>
	const free = freeBuffers(gl, freePass)
	let view = { w: 1, h: 1 }

	return {
		canvas: opts.canvas,
		layers: layers,
		look: look,
		ratio: ratio,
		size(w: number, h: number) {
			view = { w: w, h: h }
			opts.canvas.width = Math.round(w * ratio)
			opts.canvas.height = Math.round(h * ratio)
			opts.canvas.style.width = `${w}px`
			opts.canvas.style.height = `${h}px`
			for (const n of NAMES) layers[n].size(w, h)
		},
		clear() {
			for (const n of NAMES) layers[n].clear()
		},
		render() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, null)
			gl.viewport(0, 0, opts.canvas.width, opts.canvas.height)
			gl.clearColor(...look.night, 1)
			gl.clear(gl.COLOR_BUFFER_BIT)
			for (const n of NAMES) {
				const layer = layers[n]
				layer.upload()
				if (look.style === 'pixel') pixel(layer)
				else {
					cells(layer)
					draw(layer)
				}
				pen(layer)
			}
		},
		dispose() {
			for (const n of NAMES) layers[n].dispose()
			gl.deleteTexture(atlas)
		},
	}

	// decide every cell of a layer, into its cell texture
	function cells(layer: ReturnType<typeof Layer>) {
		const grid = layer.grid()
		gl.disable(gl.BLEND)
		gl.bindFramebuffer(gl.FRAMEBUFFER, layer.cells.fbo)
		gl.viewport(0, 0, grid.cols, grid.rows)
		gl.useProgram(cellsPass.program)
		gl.activeTexture(gl.TEXTURE0)
		gl.bindTexture(gl.TEXTURE_2D, layer.scene)
		gl.uniform1i(cellsPass.u('uScene'), 0)
		gl.uniform2f(cellsPass.u('uGrid'), grid.cols, grid.rows)
		gl.uniform2f(cellsPass.u('uTexels'), layer.surface.canvas.width, layer.surface.canvas.height)
		gl.uniform3fv(cellsPass.u('uShapeA'), shapeA)
		gl.uniform3fv(cellsPass.u('uShapeB'), shapeB)
		gl.uniform1i(cellsPass.u('uCount'), glyphs.count)
		gl.uniform1f(cellsPass.u('uSharp'), look.sharp)
		gl.uniform1f(cellsPass.u('uDensity'), look.density)
		gl.uniform1f(cellsPass.u('uVary'), look.vary)
		gl.uniform1f(cellsPass.u('uMottle'), look.mottle)
		gl.drawArrays(gl.TRIANGLES, 0, 3)
		gl.bindFramebuffer(gl.FRAMEBUFFER, null)
		gl.viewport(0, 0, opts.canvas.width, opts.canvas.height)
	}

	// lay a layer's glyphs over what's behind, hiding it where the layer is solid
	function draw(layer: ReturnType<typeof Layer>) {
		const grid = layer.grid()
		const per = layer.surface.canvas.width / grid.cols
		gl.enable(gl.BLEND)
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
		gl.useProgram(drawPass.program)
		gl.activeTexture(gl.TEXTURE0)
		gl.bindTexture(gl.TEXTURE_2D, layer.cells.texture)
		gl.activeTexture(gl.TEXTURE1)
		gl.bindTexture(gl.TEXTURE_2D, atlas)
		gl.activeTexture(gl.TEXTURE2)
		gl.bindTexture(gl.TEXTURE_2D, layer.scene)
		gl.uniform1i(drawPass.u('uCells'), 0)
		gl.uniform1i(drawPass.u('uGlyphs'), 1)
		gl.uniform1i(drawPass.u('uScene'), 2)
		gl.uniform2f(drawPass.u('uGrid'), grid.cols, grid.rows)
		gl.uniform2f(drawPass.u('uCell'), layer.spec.cell.w * ratio, layer.spec.cell.h * ratio)
		gl.uniform1f(drawPass.u('uHeight'), opts.canvas.height)
		gl.uniform1f(drawPass.u('uCount'), glyphs.count)
		gl.uniform1f(drawPass.u('uGlow'), look.glow)
		gl.uniform1f(drawPass.u('uFloor'), look.floor)
		// the glow reaches about two of the layer's cells, whatever its scale
		gl.uniform1f(drawPass.u('uGlowLod'), Math.log2(Math.max(1, per * 2.2)))
		gl.drawArrays(gl.TRIANGLES, 0, 3)
	}

	// a layer as pixel art, hiding what's behind where it's solid
	function pixel(layer: ReturnType<typeof Layer>) {
		const grid = layer.grid()
		gl.enable(gl.BLEND)
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
		gl.useProgram(pixelPass.program)
		gl.activeTexture(gl.TEXTURE0)
		gl.bindTexture(gl.TEXTURE_2D, layer.scene)
		gl.uniform1i(pixelPass.u('uScene'), 0)
		gl.uniform2f(pixelPass.u('uCover'), grid.cols * layer.spec.cell.w, grid.rows * layer.spec.cell.h)
		gl.uniform1f(pixelPass.u('uRatio'), ratio)
		gl.uniform1f(pixelPass.u('uHeight'), opts.canvas.height)
		gl.uniform1f(pixelPass.u('uPixel'), look.pixel)
		gl.uniform1f(pixelPass.u('uLod'), Math.max(0, Math.log2(look.pixel * layer.spec.scale) - 0.5))
		gl.uniform1f(pixelPass.u('uLevels'), look.levels)
		gl.uniform1f(pixelPass.u('uDither'), look.dither)
		gl.uniform1f(pixelPass.u('uOutline'), look.outline)
		gl.drawArrays(gl.TRIANGLES, 0, 3)
	}

	// a layer's free glyphs, added as light
	function pen(layer: ReturnType<typeof Layer>) {
		const n = layer.pen.count()
		if (!n) return
		gl.enable(gl.BLEND)
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
		gl.useProgram(freePass.program)
		gl.activeTexture(gl.TEXTURE0)
		gl.bindTexture(gl.TEXTURE_2D, atlas)
		gl.uniform1i(freePass.u('uGlyphs'), 0)
		gl.uniform2f(freePass.u('uView'), view.w, view.h)
		gl.uniform1f(freePass.u('uCount'), glyphs.count)
		gl.uniform1f(freePass.u('uPixel'), look.style === 'pixel' ? look.pixel : 0)
		free.draw(layer.pen.data, n)
	}
}

export type Renderer = Awaited<ReturnType<typeof Renderer>>

// the instance buffer the free glyphs are drawn from
function freeBuffers(gl: WebGL2RenderingContext, pass: ReturnType<typeof program>) {
	const vao = gl.createVertexArray()
	const buffer = gl.createBuffer()
	gl.bindVertexArray(vao)
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
	const bytes = PEN_STRIDE * 4
	const attr = (name: string, size: number, offset: number) => {
		const at = gl.getAttribLocation(pass.program, name)
		if (at < 0) throw new Error(`Renderer: the free pass has no ${name}`)
		gl.enableVertexAttribArray(at)
		gl.vertexAttribPointer(at, size, gl.FLOAT, false, bytes, offset * 4)
		gl.vertexAttribDivisor(at, 1)
	}
	attr('aPlace', 4, 0)
	attr('aLook', 4, 4)
	attr('aGlyph', 1, 8)
	gl.bindVertexArray(null)
	return {
		draw(data: Float32Array, count: number) {
			gl.bindVertexArray(vao)
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
			gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * PEN_STRIDE), gl.DYNAMIC_DRAW)
			gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
			gl.bindVertexArray(null)
		},
	}
}
