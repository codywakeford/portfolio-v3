// The few WebGL2 chores every pass needs: programs, textures and a framebuffer to render cells into.

export function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
	const p = gl.createProgram()
	for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
		const shader = gl.createShader(type)
		if (!shader) throw new Error('gl: could not create a shader')
		gl.shaderSource(shader, source)
		gl.compileShader(shader)
		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`gl: shader failed: ${gl.getShaderInfoLog(shader)}`)
		gl.attachShader(p, shader)
	}
	gl.linkProgram(p)
	if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`gl: link failed: ${gl.getProgramInfoLog(p)}`)
	// uniforms looked up once each, by name
	const found = new Map<string, WebGLUniformLocation | null>()
	return {
		program: p,
		u(name: string) {
			if (!found.has(name)) found.set(name, gl.getUniformLocation(p, name))
			return found.get(name) ?? null
		},
	}
}

export type Program = ReturnType<typeof program>

export function texture(gl: WebGL2RenderingContext, filter: 'nearest' | 'linear' | 'mipmap') {
	const t = gl.createTexture()
	gl.bindTexture(gl.TEXTURE_2D, t)
	const min = filter === 'nearest' ? gl.NEAREST : filter === 'linear' ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === 'nearest' ? gl.NEAREST : gl.LINEAR)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
	return t
}

// a texture you can render into: one texel a cell, holding the cell's colour and glyph
export function target(gl: WebGL2RenderingContext) {
	const t = texture(gl, 'nearest')
	const fbo = gl.createFramebuffer()
	return {
		texture: t,
		fbo: fbo,
		size(w: number, h: number) {
			gl.bindTexture(gl.TEXTURE_2D, t)
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
			gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
			gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
			gl.bindFramebuffer(gl.FRAMEBUFFER, null)
		},
	}
}
