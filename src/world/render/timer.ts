// How long the GPU spends on a frame, where the browser will say (EXT_disjoint_timer_query_webgl2:
// desktop Chrome and Edge, not Firefox or Safari). Results arrive a frame or two late.
export function GpuTimer(gl: WebGL2RenderingContext) {
	const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
	const pending: WebGLQuery[] = []
	let last: number | null = null
	let open = false

	return {
		// null where the browser doesn't say
		ms: () => last,
		begin() {
			if (!ext || open || pending.length > 4) return
			const q = gl.createQuery()
			gl.beginQuery(ext.TIME_ELAPSED_EXT, q)
			pending.push(q)
			open = true
		},
		end() {
			if (!ext || !open) return
			gl.endQuery(ext.TIME_ELAPSED_EXT)
			open = false
			while (pending.length) {
				const q = pending[0]
				if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break
				if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) last = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6
				gl.deleteQuery(q)
				pending.shift()
			}
		},
	}
}
