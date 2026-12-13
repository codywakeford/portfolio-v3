// Turns a scene into pixel art. Each frame: `begin()`, draw on `picture`, `render()`. Sprites bake
// once into the atlas; a frame is then the sky pass and one instanced draw of every quad. Booting
// compiles the passes and claims the atlas, so it's whole or a thrown error.
import { Atlas } from './atlas'
import { Batch } from './batch'
import { Sprites } from './sprites'
import { GpuTimer } from './timer'
import { BAKE, QUADS, SKY } from './shaders'
import { program } from './gl'
import type { Picture, SkyLook } from '../picture'

export type Look = {
	pixel: number      // CSS pixels an art pixel
	levels: number     // shading bands
	dither: number     // how much bands dither into each other
	outline: number    // how much darker a shape's rim is
	night: [number, number, number]  // behind everything, where there's no sky
}

export const LOOK: Look = { pixel: 2, levels: 13, dither: 0.5, outline: 0.5, night: [0.012, 0.016, 0.026] }

export function Renderer(opts: { canvas: HTMLCanvasElement, look?: Look, keep?: boolean, atlas?: number }) {
	const ratio = Math.min(window.devicePixelRatio || 1, 2)
	const look = { ...(opts.look ?? LOOK) }
	// keep: the drawing survives the frame, so it can be copied out (the dev pages' tiles)
	const context = opts.canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: true, preserveDrawingBuffer: opts.keep ?? false })
	if (!context) throw new Error('Renderer: this browser has no WebGL2')
	const gl: WebGL2RenderingContext = context

	const bakePass = program(gl, BAKE.vertex, BAKE.fragment)
	const skyPass = program(gl, SKY.vertex, SKY.fragment)
	const quadPass = program(gl, QUADS.vertex, QUADS.fragment)
	const atlas = Atlas(gl, opts.atlas ?? 2048)
	const sprites = Sprites({ gl: gl, atlas: atlas, pass: bakePass, look: look })
	const batch = Batch(gl, quadPass)
	const timer = GpuTimer(gl)
	let view = { w: 1, h: 1 }
	let sky: SkyLook | null = null

	const white = [atlas.white.u, atlas.white.v, atlas.white.u, atlas.white.v] as const
	const picture: Picture = {
		pixel: () => look.pixel,
		sky(s) { sky = s },
		sprite(key, box, draw, x, y) {
			const s = sprites.get(key, box, draw)
			const px = look.pixel
			// on the art-pixel grid, so every sprite's pixels line up with the sky's
			batch.push([(Math.round(x / px) - s.ax) * px, (Math.round(y / px) - s.ay) * px, s.w * px, s.h * px], s.uv, [1, 1, 1, 1])
		},
		dot(x, y, size, color, alpha = 1) {
			const px = look.pixel
			batch.push([Math.round(x / px) * px, Math.round(y / px) * px, size * px, size * px], white, [color[0], color[1], color[2], alpha])
		},
	}

	return {
		canvas: opts.canvas,
		look: look,
		ratio: ratio,
		picture: picture,
		stats: () => ({ gpu: timer.ms(), quads: batch.count(), sprites: sprites.held(), baked: sprites.baked() }),
		size(w: number, h: number) {
			view = { w: w, h: h }
			opts.canvas.width = Math.round(w * ratio)
			opts.canvas.height = Math.round(h * ratio)
			opts.canvas.style.width = `${w}px`
			opts.canvas.style.height = `${h}px`
		},
		begin() {
			batch.clear()
			sky = null
		},
		render() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, null)
			gl.viewport(0, 0, opts.canvas.width, opts.canvas.height)
			timer.begin()
			gl.disable(gl.BLEND)
			if (sky) drawSky(sky)
			else {
				gl.clearColor(...look.night, 1)
				gl.clear(gl.COLOR_BUFFER_BIT)
			}
			gl.enable(gl.BLEND)
			gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
			gl.useProgram(quadPass.program)
			gl.activeTexture(gl.TEXTURE0)
			gl.bindTexture(gl.TEXTURE_2D, atlas.texture)
			gl.uniform1i(quadPass.u('uAtlas'), 0)
			gl.uniform2f(quadPass.u('uView'), view.w, view.h)
			batch.draw()
			timer.end()
		},
		dispose() {
			sprites.dispose()
			atlas.dispose()
		},
	}

	function drawSky(s: SkyLook) {
		gl.useProgram(skyPass.program)
		gl.uniform1f(skyPass.u('uRatio'), ratio)
		gl.uniform1f(skyPass.u('uHeight'), opts.canvas.height)
		gl.uniform1f(skyPass.u('uPixel'), look.pixel)
		gl.uniform1f(skyPass.u('uLevels'), look.levels)
		gl.uniform1f(skyPass.u('uDither'), look.dither)
		gl.uniform3f(skyPass.u('uTint'), ...s.tint)
		gl.uniform3f(skyPass.u('uHaze'), ...s.haze)
		gl.uniform1f(skyPass.u('uGround'), s.ground)
		gl.uniform1f(skyPass.u('uHazeHeight'), s.hazeHeight)
		gl.uniform1f(skyPass.u('uHazeAlpha'), s.hazeAlpha)
		gl.uniform1f(skyPass.u('uGlowY'), s.glow?.y ?? -1e6)
		gl.uniform1f(skyPass.u('uGlow'), s.glow?.strength ?? 0)
		gl.drawArrays(gl.TRIANGLES, 0, 3)
	}
}

export type Renderer = ReturnType<typeof Renderer>
