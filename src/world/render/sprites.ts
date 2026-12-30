// Sprites: a piece of art drawn once with Canvas2D, turned into pixel art by BAKE and kept in the
// atlas under a key. The key names everything the drawing depends on (size, frame, state); the
// look is checked here, so turning a dial rebakes everything.
import type { Atlas } from './atlas'
import type { Program } from './gl'
import { texture } from './gl'
import { gather, type Halo } from '../halo'

// the art to bake, in CSS pixels: its size, and where its anchor sits from the top left; a ring traced
// round it, if it's hovered or chosen (its key must say so); and its kind. A thing (the default) is
// shaded in bands and outlined; land keeps its painter's colours and has no outline, so it stays back;
// soft is what has no hard edge (cloud, mist, smoke) and can be seen through
export type Box = { w: number, h: number, x: number, y: number, ring?: [number, number, number], kind?: 'land' | 'soft' }
export type Draw = (ctx: CanvasRenderingContext2D) => void

export type Sprite = {
	uv: [number, number, number, number]  // left, top, right, bottom
	w: number                             // art pixels
	h: number
	ax: number                            // the anchor, in art pixels from the top left
	ay: number
	halos: Halo[]                         // the light round its lamps, in CSS pixels from the anchor
}

export type Bake = { pixel: number, levels: number, dither: number, outline: number, shade: [number, number, number], key: [number, number, number] }

const SUPER = 4  // texels an art pixel is drawn at, before BAKE averages them
const PAD = 2    // empty art pixels round every sprite, so its rim has room

export function Sprites(opts: { gl: WebGL2RenderingContext, atlas: Atlas, pass: Program, look: Bake }) {
	const { gl, atlas, pass } = opts
	const canvas = document.createElement('canvas')
	const context = canvas.getContext('2d')
	if (!context) throw new Error('Sprites: no 2D context')
	const ctx: CanvasRenderingContext2D = context
	const drawing = texture(gl, 'mipmap')
	const kept = new Map<string, Sprite>()
	let baked = ''
	let count = 0

	return {
		baked: () => count,
		held: () => kept.size,
		// whether it's baked already, as the look stands
		has: (key: string) => baked !== '' && kept.has(key),
		get(key: string, box: Box, draw: Draw): Sprite {
			const look = `${opts.look.pixel}:${opts.look.levels}:${opts.look.dither}:${opts.look.outline}:${opts.look.shade}:${opts.look.key}`
			if (look !== baked) {
				baked = look
				clear()
			}
			const found = kept.get(key)
			if (found) return found
			let sprite = bake(box, draw)
			if (!sprite) {
				// the atlas is full: start it again, and what's still in use bakes again as it's asked for
				clear()
				sprite = bake(box, draw)
				if (!sprite) throw new Error(`Sprites: "${key}" won't fit an empty atlas`)
			}
			kept.set(key, sprite)
			return sprite
		},
		dispose() {
			gl.deleteTexture(drawing)
		},
	}

	function clear() {
		kept.clear()
		atlas.reset()
	}

	function bake(box: Box, draw: Draw): Sprite | null {
		const px = opts.look.pixel
		const ax = Math.round(box.x / px) + PAD
		const ay = Math.round(box.y / px) + PAD
		const w = Math.ceil(box.w / px) + PAD * 2
		const h = Math.ceil(box.h / px) + PAD * 2
		const region = atlas.place(w, h)
		if (!region) return null

		canvas.width = w * SUPER
		canvas.height = h * SUPER
		ctx.setTransform(SUPER / px, 0, 0, SUPER / px, ax * SUPER, ay * SUPER)
		const lights = gather(ctx, SUPER)
		ctx.save()
		draw(ctx)
		ctx.restore()

		gl.bindTexture(gl.TEXTURE_2D, drawing)
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas)
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
		gl.generateMipmap(gl.TEXTURE_2D)

		gl.bindFramebuffer(gl.FRAMEBUFFER, atlas.fbo)
		gl.viewport(region.x, region.y, w, h)
		gl.disable(gl.BLEND)
		gl.useProgram(pass.program)
		gl.activeTexture(gl.TEXTURE0)
		gl.bindTexture(gl.TEXTURE_2D, drawing)
		gl.uniform1i(pass.u('uDrawing'), 0)
		gl.uniform2f(pass.u('uOrigin'), region.x, region.y)
		gl.uniform2f(pass.u('uSize'), w, h)
		gl.uniform1f(pass.u('uLod'), Math.log2(SUPER) - 0.5)
		gl.uniform1f(pass.u('uLevels'), opts.look.levels)
		gl.uniform1f(pass.u('uDither'), opts.look.dither)
		gl.uniform1f(pass.u('uOutline'), opts.look.outline)
		gl.uniform1i(pass.u('uKind'), box.kind === 'land' ? 1 : box.kind === 'soft' ? 2 : 0)
		gl.uniform3f(pass.u('uShade'), ...opts.look.shade)
		gl.uniform3f(pass.u('uKey'), ...opts.look.key)
		const ring = box.ring ?? [0, 0, 0]
		gl.uniform4f(pass.u('uRing'), ring[0], ring[1], ring[2], box.ring ? 1 : 0)
		gl.drawArrays(gl.TRIANGLES, 0, 3)
		gl.bindFramebuffer(gl.FRAMEBUFFER, null)
		count++

		const k = px / SUPER
		const halos = lights.map(l => ({ ...l, x: l.x * k - ax * px, y: l.y * k - ay * px, rx: l.rx * k, ry: l.ry * k }))
		// the atlas is stored bottom up: the sprite's top row is its region's last
		const s = atlas.size
		return { uv: [region.x / s, (region.y + h) / s, (region.x + w) / s, region.y / s], w: w, h: h, ax: ax, ay: ay, halos: halos }
	}
}

export type Sprites = ReturnType<typeof Sprites>
