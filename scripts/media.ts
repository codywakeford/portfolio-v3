// Turns what's in media/ into what the site serves. Run after adding or changing anything there: `bun run media`.
// - a picture (png, jpg, webp) → public/images/<name>-<width>.webp at 800, 1600 and 2560 wide (ImageMagick)
// - a clip (mp4, mov, webm) → public/videos/<name>.mp4, silent, at most 1280 wide, and <name>.webp, a frame one second
//   in, shown until it plays (ffmpeg)
// The originals stay out of public/ so the build never ships them. Pages name either by its file name, no extension.
import { readdirSync, mkdirSync, statSync, existsSync } from 'node:fs'
import { join, parse } from 'node:path'

const from = 'media'
const images = 'public/images'
const videos = 'public/videos'
// 800 for grids and phones, 1600 for the column at 2x, 2560 for the enlarged view
const widths = [800, 1600, 2560]

mkdirSync(images, { recursive: true })
mkdirSync(videos, { recursive: true })

// a file is made again only when its source is newer
const stale = (out: string, source: string) => !existsSync(out) || statSync(out).mtimeMs < statSync(source).mtimeMs

function run(source: string, command: string[]) {
	const result = Bun.spawnSync(command)
	if (result.exitCode !== 0) throw new Error(`${source}: ${command[0]} failed: ${result.stderr.toString()}`)
}

let made = 0
for (const file of readdirSync(from)) {
	const source = join(from, file)
	const name = parse(file).name
	if (/\.(png|jpe?g|webp)$/i.test(file)) {
		for (const width of widths) {
			const out = join(images, `${name}-${width}.webp`)
			if (!stale(out, source)) continue
			// '>' only shrinks: a picture narrower than the width is kept at its own size
			run(source, ['magick', source, '-resize', `${width}x>`, '-quality', '82', out])
			made++
		}
	}
	else if (/\.(mp4|mov|webm)$/i.test(file)) {
		const clip = join(videos, `${name}.mp4`)
		if (stale(clip, source)) {
			// H.264 plays everywhere; faststart lets it begin before it has all arrived; no sound, since it plays muted; and light
			// enough to start at once on a phone: 30 frames a second, 3 Mbit at the most
			run(source, ['ffmpeg', '-v', 'error', '-y', '-i', source, '-an', '-vf', "scale='min(1280,iw)':-2", '-c:v', 'libx264', '-r', '30', '-crf', '26', '-maxrate', '3M', '-bufsize', '6M', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', clip])
			made++
		}
		const poster = join(videos, `${name}.webp`)
		if (stale(poster, source)) {
			run(source, ['ffmpeg', '-v', 'error', '-y', '-ss', '1', '-i', source, '-frames:v', '1', '-vf', "scale='min(1280,iw)':-2", '-q:v', '80', poster])
			made++
		}
	}
}
console.log(`media: ${made} files written`)
