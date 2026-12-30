// The CV as a PDF, printed from the built page, so what's downloaded is always what the site says.
// It runs at the end of every build, and stops it if the CV has grown past its one page.
// A copy goes in public/ (not in git) so the button works under bun dev too.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const NAME = 'cody-wakeford-cv.pdf'
// Chrome first: on GitHub's machines Ubuntu lets it sandbox itself, and not Chromium
const chrome = ['google-chrome-stable', 'google-chrome', 'chromium'].map(name => Bun.which(name)).find(Boolean)
if (!chrome) throw new Error('The CV is printed by Chromium or Chrome, and neither is installed')

const page = (await Bun.file('dist/cv.html').text()).replace(/<script\b[\s\S]*?<\/script>/g, '')
const server = Bun.serve({
	port: 0,
	hostname: '127.0.0.1',
	async fetch(request) {
		const { pathname } = new URL(request.url)
		// the page is whole before any script runs, and without them there's no sky to draw: a machine with no
		// graphics card could spend a minute on that
		if (pathname === '/cv') return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } })
		const file = Bun.file(`dist${pathname}`)
		return await file.exists() ? new Response(file) : new Response('Not found', { status: 404 })
	},
})
const profile = await mkdtemp(join(tmpdir(), 'cv-'))
try {
	const out = join(profile, NAME)
	const run = Bun.spawn([
		chrome, '--headless', `--user-data-dir=${profile}/profile`, '--no-first-run', '--disable-gpu',
		'--no-pdf-header-footer', `--print-to-pdf=${out}`, `http://127.0.0.1:${server.port}/cv`,
	], { stdout: 'ignore', stderr: 'pipe', timeout: 60_000 })
	const said = await new Response(run.stderr).text()
	if (await run.exited !== 0 || !await Bun.file(out).exists()) throw new Error(`The CV didn't print:\n${said}`)

	const pdf = await Bun.file(out).bytes()
	const pages = new TextDecoder('latin1').decode(pdf).match(/\/Type\s*\/Page\b/g)?.length ?? 0
	if (pages !== 1) throw new Error(`The CV has to be one page, and it printed as ${pages}: shorten src/content/cv.ts`)
	await Bun.write(`dist/${NAME}`, pdf)
	await Bun.write(`public/${NAME}`, pdf)
	console.log(`CV printed: ${NAME}, one page, ${Math.round(pdf.length / 1024)} kB`)
}
finally {
	server.stop(true)
	await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
