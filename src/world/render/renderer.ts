// Turns a scene into pixel art. Each frame: `begin(t)`, draw on `picture`, `render()`. Sprites bake
// once into the atlas; a frame is then the sky, the water, and one instanced draw of every quad. While a mirror is set, everything drawn is also reflected about it,
// into a batch of its own. That batch and the sky upside down make the mirror, a small texture at the
// art's own resolution, which the water pass bends and lights; the rest is drawn over it. Booting
// compiles the passes and claims the atlas, so it's whole or a thrown error.
import { Atlas } from './atlas'
import { Batch } from './batch'
import { Sprites } from './sprites'
import { GpuTimer } from './timer'
import { BAKE, QUADS, SKY, WATER } from './shaders'
import { program, texture } from './gl'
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
export const LOOK: Look = { pixel: 2, levels: 11, dither: 0, outline: 0.5, shade: [...THEME.light.shade], key: [...THEME.light.key], night: [0.012, 0.016, 0.026] }

// the sky is cut into bands wide enough to see, each dithered into the next: it's what makes the sunset
// pixel art, where a smooth gradient would be a photograph behind it
const BANDS = { levels: 13, dither: 0.55 }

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
	const waterPass = program(gl, WATER.vertex, WATER.fragment)
	const atlas = Atlas(gl, opts.atlas ?? 2048)
	const sprites = Sprites({ gl: gl, atlas: atlas, pass: bakePass, look: look })
	const batch = Batch(gl, quadPass)
	const under = Batch(gl, quadPass)
	const timer = GpuTimer(gl)
	const mirrored = Mirror(gl)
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
			for (const l of s.halos) shine(Math.round(x / px) * px + l.x, Math.round(y / px) * px + l.y, l.rx, l.color, l.k * alpha, l.ry / l.rx)
		},
		dot(x, y, size, color, alpha = 1) {
			const px = look.pixel
			quad([Math.round(x / px) * px, Math.round(y / px) * px, size * px, size * px], white, [color[0], color[1], color[2], alpha])
		},
		rect(x, y, w, h, color) {
			const px = look.pixel
			const top = Math.round(y / px) * px
			quad([Math.round(x / px) * px, top, Math.round(w / px) * px, Math.round((y + h) / px) * px - top], white, [color[0], color[1], color[2], 1])
		},
		glow: shine,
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
		// Bakes ahead what a drawing will need, showing nothing: one new sprite a call, so no call takes
		// long. True once there's nothing left to bake. Call it between frames
		warm(draw: (p: Picture) => void): boolean {
			let done = true
			let baked = false
			const nothing = () => {}
			draw({
				...picture, sky: nothing, mirror: nothing, dot: nothing, rect: nothing, glow: nothing,
				sprite(key, box, art) {
					if (sprites.has(key)) return
					if (baked) { done = false; return }
					sprites.get(key, box, art)
					baked = true
				},
			})
			return done
		},
		render() {
			timer.begin()
			const water = sky?.water ?? null
			if (sky && water) {
				// what the lake holds: the sky and everything mirrored, upside down, at the art's resolution
				const px = look.pixel
				mirrored.bind(Math.ceil(view.w / px), Math.ceil(view.h / px))
				gl.disable(gl.BLEND)
				drawSky(sky, 1 / px, mirrored.size().h)
				drawQuads(under, mirrored.size().w * px, mirrored.size().h * px)
			}
			gl.bindFramebuffer(gl.FRAMEBUFFER, null)
			gl.viewport(0, 0, opts.canvas.width, opts.canvas.height)
			gl.disable(gl.BLEND)
			if (sky) drawSky(sky, ratio, opts.canvas.height)
			else {
				gl.clearColor(...look.night, 1)
				gl.clear(gl.COLOR_BUFFER_BIT)
			}
			if (sky && water) drawWater(sky, water)
			drawQuads(batch, view.w, view.h)
			timer.end()
		},
		dispose() {
			sprites.dispose()
			atlas.dispose()
			mirrored.dispose()
		},
	}

	// a quad, and its reflection if there's a mirror: flipped about the waterline, its art upside down
	function quad(rect: [number, number, number, number], uv: readonly [number, number, number, number], tint: [number, number, number, number]) {
		batch.push(rect, uv, tint)
		if (mirror === null) return
		under.push([rect[0], 2 * mirror - rect[1] - rect[3], rect[2], rect[3]], [uv[0], uv[3], uv[2], uv[1]], tint, [1, mirror, 0, 0])
	}

	function shine(x: number, y: number, r: number, color: Rgb, alpha = 1, flat = 1, steps = 0) {
		const shape = [flat, steps, 0, 0] as const
		batch.push([x - r, y - r * flat, r * 2, r * 2 * flat], shape, [color[0], color[1], color[2], alpha], [2, x, y, r])
		// in the water, dimmer, under its light's reflection
		if (mirror !== null) under.push([x - r, 2 * mirror - y - r * flat, r * 2, r * 2 * flat], shape, [color[0], color[1], color[2], alpha * 0.7], [2, x, 2 * mirror - y, r])
	}

	function drawQuads(quads: ReturnType<typeof Batch>, w: number, h: number) {
		gl.enable(gl.BLEND)
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
		gl.useProgram(quadPass.program)
		gl.activeTexture(gl.TEXTURE0)
		gl.bindTexture(gl.TEXTURE_2D, atlas.texture)
		gl.uniform1i(quadPass.u('uAtlas'), 0)
		gl.uniform2f(quadPass.u('uView'), w, h)
		gl.uniform1f(quadPass.u('uPixel'), look.pixel)
		quads.draw()
	}

	function drawWater(s: SkyLook, water: NonNullable<SkyLook['water']>) {
		gl.useProgram(waterPass.program)
		const u = waterPass.u
		gl.activeTexture(gl.TEXTURE0)
		gl.bindTexture(gl.TEXTURE_2D, mirrored.texture)
		gl.uniform1i(u('uMirror'), 0)
		gl.uniform1f(u('uRatio'), ratio)
		gl.uniform1f(u('uHeight'), opts.canvas.height)
		gl.uniform1f(u('uPixel'), look.pixel)
		gl.uniform1f(u('uWater'), water.y)
		gl.uniform1f(u('uMiddle'), view.w / 2)
		gl.uniform1f(u('uSunX'), s.sun.x)
		gl.uniform3f(u('uTint'), ...water.tint)
		gl.uniform3f(u('uDeep'), ...water.deep)
		gl.uniform3f(u('uGlint'), ...water.glint)
		gl.uniform1f(u('uLight'), s.air)
		gl.uniform4f(u('uStir'), water.stir.x, water.stir.y, water.stir.k, 0)
		gl.uniform1f(u('uTime'), time)
		gl.drawArrays(gl.TRIANGLES, 0, 3)
	}

	function drawSky(s: SkyLook, scale: number, height: number) {
		gl.useProgram(skyPass.program)
		const u = skyPass.u
		gl.uniform1f(u('uRatio'), scale)
		gl.uniform1f(u('uHeight'), height)
		gl.uniform1f(u('uPixel'), look.pixel)
		gl.uniform1f(u('uLevels'), BANDS.levels)
		gl.uniform1f(u('uDither'), BANDS.dither)
		gl.uniform3fv(u('uStops'), s.stops.flat())
		gl.uniform3f(u('uSpace'), ...s.space)
		gl.uniform1f(u('uHorizon'), s.horizon)
		gl.uniform1f(u('uSpan'), s.span)
		gl.uniform1f(u('uAir'), s.air)
		gl.uniform2f(u('uSun'), s.sun.x, s.sun.y)
		gl.uniform3f(u('uSunColor'), ...s.sun.color)
		gl.uniform1f(u('uSunGlow'), s.sun.glow)
		gl.uniform1f(u('uRays'), s.sun.rays)
		gl.uniform1f(u('uSunDisc'), s.sun.disc)
		gl.uniform1f(u('uGlowY'), s.glow?.y ?? -1e6)
		gl.uniform1f(u('uGlow'), s.glow?.strength ?? 0)
		gl.uniform1f(u('uWater'), s.water?.y ?? 1e6)
		gl.uniform4f(u('uEarth'), s.earth?.x ?? 0, s.earth?.y ?? 0, s.earth?.r ?? 1, s.earth?.k ?? 0)
		gl.uniform1f(u('uAurora'), s.aurora)
		gl.uniform2f(u('uView'), view.w, view.h)
		gl.uniform1f(u('uTime'), time)
		gl.drawArrays(gl.TRIANGLES, 0, 3)
	}
}

export type Renderer = ReturnType<typeof Renderer>

// the texture the mirror's drawn in, an art pixel a texel, remade when the screen's size changes
function Mirror(gl: WebGL2RenderingContext) {
	const tex = texture(gl, 'nearest')
	const fbo = gl.createFramebuffer()
	let size = { w: 0, h: 0 }
	return {
		texture: tex,
		size: () => size,
		bind(w: number, h: number) {
			if (size.w !== w || size.h !== h) {
				size = { w: w, h: h }
				gl.bindTexture(gl.TEXTURE_2D, tex)
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
			}
			gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
			gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
			gl.viewport(0, 0, w, h)
		},
		dispose() {
			gl.deleteTexture(tex)
			gl.deleteFramebuffer(fbo)
		},
	}
}
