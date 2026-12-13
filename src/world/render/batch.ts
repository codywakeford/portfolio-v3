// Quads, sprites and dots alike, in the order asked for, drawn in one call. A quad may be a
// reflection, which the shader shimmers.
import type { Program } from './gl'

const STRIDE = 16  // rect 4, uv 4, tint 4, fx 4
const PLAIN = [0, 0, 0, 0] as const

export function Batch(gl: WebGL2RenderingContext, pass: Program) {
	let data = new Float32Array(4096 * STRIDE)
	let count = 0
	const vao = gl.createVertexArray()
	const buffer = gl.createBuffer()
	gl.bindVertexArray(vao)
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
	for (const [name, offset] of [['aRect', 0], ['aUv', 4], ['aTint', 8], ['aFx', 12]] as const) {
		const at = gl.getAttribLocation(pass.program, name)
		if (at < 0) throw new Error(`Batch: the quad pass has no ${name}`)
		gl.enableVertexAttribArray(at)
		gl.vertexAttribPointer(at, 4, gl.FLOAT, false, STRIDE * 4, offset * 4)
		gl.vertexAttribDivisor(at, 1)
	}
	gl.bindVertexArray(null)

	return {
		count: () => count,
		clear: () => { count = 0 },
		push(rect: [number, number, number, number], uv: readonly [number, number, number, number], tint: [number, number, number, number], fx: readonly [number, number, number, number] = PLAIN) {
			if ((count + 1) * STRIDE > data.length) {
				const grown = new Float32Array(data.length * 2)
				grown.set(data)
				data = grown
			}
			data.set(rect, count * STRIDE)
			data.set(uv, count * STRIDE + 4)
			data.set(tint, count * STRIDE + 8)
			data.set(fx, count * STRIDE + 12)
			count++
		},
		draw() {
			if (!count) return
			gl.bindVertexArray(vao)
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
			gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * STRIDE), gl.STREAM_DRAW)
			gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
			gl.bindVertexArray(null)
		},
	}
}
