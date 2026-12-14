// Turns a scene into pixel art. Each frame: `begin(t)`, draw on `picture`, `render()`. Sprites bake
// once into the atlas; a frame is then the sky pass (and the water), the reflections, and one
// instanced draw of every quad. While a mirror is set, everything drawn is also reflected about it,
// into a batch of its own drawn under the rest, so a reflection never covers what's above the water. Booting
// compiles the passes and claims the atlas, so it's whole or a thrown error.
import { Atlas } from './atlas'
import { Batch } from './batch'
import { Sprites } from './sprites'
import { GpuTimer } from './timer'
import { BAKE, QUADS, SKY } from './shaders'
import { program } from './gl'
import type { Picture, Rgb, SkyLook } from '../picture'
import { THEME } from '../themes'

export type Look = {
	pixel: number      // CSS pixels an art pixel
	levels: number     // shading bands
	dither: number     // how much bands dither into each other
	outline: number    // how much darker a shape's rim is
	shade: Rgb         // what shadows lean to (the theme's)
	key: Rgb           // and lights
	night: [number, number, number]  // behind everything, where there's no sky
}

// the game's look: one object, which the dev pages' dials change in place, so the game shows it too
export const LOOK: Look = { pixel: 2, levels: 13, dither: 0.5, outline: 0.5, shade: [...THEME.light.shade], key: [...THEME.light.key], night: [0.012, 0.016, 0.026] }

export function Renderer(opts: { canvas: HTMLCanvasElement, look?: Look, keep?: boolean, atlas?: number }) {
	const ratio = Math.min(window.devicePixelRatio || 1, 2)
	// given a look, a renderer keeps its own copy (the dev pages' tiles); otherwise it's the game's
	const look = opts.look ? { ...opts.look } : LOOK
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
	const under = Batch(gl, quadPass)
	const timer = GpuTimer(gl)
	let view = { w: 1, h: 1 }
	let sky: SkyLook | null = null
	let mirror: number | null = null
	let time = 0

	const white = [atlas.white.u, atlas.white.v, atlas.white.u, atlas.white.v] as const
	const picture: Picture = {
		pixel: () => look.pixel,
		sky(s) { sky = s },
		mirror(y) { mirror = y === null ? null : Math.round(y / look.pixel) * look.pixel },
		sprite(key, box, draw, x, y, alpha = 1) {
			const s = sprites.get(key, box, draw)
			const px = look.pixel
			// on the art-pixel grid, so every sprite's pixels line up with the sky's
			quad([(Math.round(x / px) - s.ax) * px, (Math.round(y / px) - s.ay) * px, s.w * px, s.h * px], s.uv, [1, 1, 1, alpha])
		},
		dot(x, y, size, color, alpha = 1) {
			const px = look.pixel
			quad([Math.round(x / px) * px, Math.round(y / px) * px, size * px, size * px], white, [color[0], color[1], color[2], alpha])
		},
		rect(x, y, w, h, color) {
			const px = look.pixel
			const top = Math.round(y / px) * px
			batch.push([Math.round(x / px) * px, top, Math.round(w / px) * px, Math.round((y + h) / px) * px - top], white, [color[0], color[1], color[2], 1])
		},
		glow(x, y, r, color, alpha = 1) {
			const tint: [number, number, number, number] = [color[0], color[1], color[2], alpha]
			batch.push([x - r, y - r, r * 2, r * 2], white, tint, [2, x, y, r])
			// in the water, dimmer, under its light's reflection
			if (mirror !== null) under.push([x - r, 2 * mirror - y - r, r * 2, r * 2], white, [color[0], color[1], color[2], alpha * 0.5], [2, x, 2 * mirror - y, r])
		},
	}

	return {
		canvas: opts.canvas,
		look: look,
		ratio: ratio,
		picture: picture,
		stats: () => ({ gpu: timer.ms(), quads: batch.count() + under.count(), sprites: sprites.held(), baked: sprites.baked() }),
		size(w: number, h: number) {
			view = { w: w, h: h }
			opts.canvas.width = Math.round(w * ratio)
			opts.canvas.height = Math.round(h * ratio)
			opts.canvas.style.width = `${w}px`
			opts.canvas.style.height = `${h}px`
		},
		begin(t: number) {
			batch.clear()
			under.clear()
			sky = null
			mirror = null
			time = t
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
			gl.uniform1f(quadPass.u('uPixel'), look.pixel)
			gl.uniform1f(quadPass.u('uTime'), time)
			gl.uniform3f(quadPass.u('uWaterTint'), ...(sky?.water?.tint ?? [0.5, 0.5, 0.7]))
			gl.uniform3f(quadPass.u('uDeep'), ...(sky?.water?.deep ?? [0.04, 0.05, 0.12]))
			under.draw()
			batch.draw()
			timer.end()
		},
		dispose() {
			sprites.dispose()
			atlas.dispose()
		},
	}

	// a quad, and its reflection if there's a mirror: flipped about the waterline, its art upside down
	function quad(rect: [number, number, number, number], uv: readonly [number, number, number, number], tint: [number, number, number, number]) {
		batch.push(rect, uv, tint)
		if (mirror === null) return
		under.push([rect[0], 2 * mirror - rect[1] - rect[3], rect[2], rect[3]], [uv[0], uv[3], uv[2], uv[1]], tint, [1, mirror, rect[2], 0])
	}

	function drawSky(s: SkyLook) {
		gl.useProgram(skyPass.program)
		const u = skyPass.u
		gl.uniform1f(u('uRatio'), ratio)
		gl.uniform1f(u('uHeight'), opts.canvas.height)
		gl.uniform1f(u('uPixel'), look.pixel)
		gl.uniform1f(u('uLevels'), look.levels)
		gl.uniform1f(u('uDither'), look.dither)
		gl.uniform3fv(u('uStops'), s.stops.flat())
		gl.uniform3f(u('uSpace'), ...s.space)
		gl.uniform1f(u('uHorizon'), s.horizon)
		gl.uniform1f(u('uSpan'), s.span)
		gl.uniform1f(u('uAir'), s.air)
		gl.uniform2f(u('uSun'), s.sun.x, s.sun.y)
		gl.uniform3f(u('uSunColor'), ...s.sun.color)
		gl.uniform1f(u('uSunGlow'), s.sun.glow)
		gl.uniform1f(u('uRays'), s.sun.rays)
		gl.uniform1f(u('uGlowY'), s.glow?.y ?? -1e6)
		gl.uniform1f(u('uGlow'), s.glow?.strength ?? 0)
		gl.uniform1f(u('uWater'), s.water?.y ?? 1e6)
		gl.uniform3f(u('uWaterTint'), ...(s.water?.tint ?? [1, 1, 1]))
		gl.uniform3f(u('uDeep'), ...(s.water?.deep ?? [0, 0, 0]))
		gl.uniform3f(u('uGlint'), ...(s.water?.glint ?? [0, 0, 0]))
		gl.uniform1f(u('uTime'), time)
		gl.drawArrays(gl.TRIANGLES, 0, 3)
	}
}

export type Renderer = ReturnType<typeof Renderer>
