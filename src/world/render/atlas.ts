// One texture every sprite is baked into, packed in shelves. When it fills, it's wiped and the
// sprites still in use bake again on their next frame; a sprite bigger than the whole atlas throws.
import { texture } from './gl'

export type Region = { x: number, y: number, w: number, h: number }

// a white texel in the corner: a dot is a quad sampling it, tinted
const WHITE = 2

export function Atlas(gl: WebGL2RenderingContext, size: number) {
	if (size > gl.getParameter(gl.MAX_TEXTURE_SIZE)) throw new Error(`Atlas: this GPU can't hold a ${size} texture`)
	const tex = texture(gl, 'nearest')
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
	const fbo = gl.createFramebuffer()
	gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
	gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
	gl.bindFramebuffer(gl.FRAMEBUFFER, null)

	let shelf = { x: 0, y: 0, h: 0 }
	const white = { u: 1 / size, v: 1 / size }

	const atlas = {
		texture: tex,
		fbo: fbo,
		size: size,
		white: white,
		// room for a sprite, or null when full
		place(w: number, h: number): Region | null {
			if (w > size || h > size) throw new Error(`Atlas: a ${w}×${h} sprite won't fit a ${size} atlas`)
			if (shelf.x + w > size) shelf = { x: 0, y: shelf.y + shelf.h + 1, h: 0 }
			if (shelf.y + h > size) return null
			const region = { x: shelf.x, y: shelf.y, w: w, h: h }
			shelf.x += w + 1
			shelf.h = Math.max(shelf.h, h)
			return region
		},
		// empty, with only the white texel
		reset() {
			gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
			gl.viewport(0, 0, size, size)
			gl.disable(gl.SCISSOR_TEST)
			gl.clearColor(0, 0, 0, 0)
			gl.clear(gl.COLOR_BUFFER_BIT)
			gl.enable(gl.SCISSOR_TEST)
			gl.scissor(0, 0, WHITE, WHITE)
			gl.clearColor(1, 1, 1, 1)
			gl.clear(gl.COLOR_BUFFER_BIT)
			gl.disable(gl.SCISSOR_TEST)
			gl.bindFramebuffer(gl.FRAMEBUFFER, null)
			shelf = { x: WHITE + 1, y: 0, h: WHITE }
		},
		dispose() {
			gl.deleteTexture(tex)
			gl.deleteFramebuffer(fbo)
		},
	}
	atlas.reset()
	return atlas
}

export type Atlas = ReturnType<typeof Atlas>
