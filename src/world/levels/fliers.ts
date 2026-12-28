// What flies in the sky, by kind: how big it is (its hit box, in metres), how fast and how it moves,
// how hard it knocks a rocket that hits it, whether it bursts when hit (or flies on), the colour of
// its light (what the warning at the screen's edge shows) and of the bits it bursts into, its
// animation, and how far past its box it's drawn. The art is world/art/hazards' FLIERS, under the same id.
import type { Rgb } from '.'

// how a kind moves: glide (a bird's slow bob across), flit (a bat's jinking), rise (straight up,
// drifting), hang (a kite on its line), hover (a drone waiting, then darting), cross (straight over, fast), fall (down and forward, from above)
export type Motion = 'glide' | 'flit' | 'rise' | 'hang' | 'hover' | 'cross' | 'fall'

export type Flier = {
	name: string              // as the result says it: 'a gull'
	size: { w: number, h: number }
	speed: [number, number]   // m/s
	motion: Motion
	flock: number             // how many come together
	knock: number             // m/s a hit shoves the rocket
	bursts: boolean           // gone when hit, in bits; otherwise it flies on
	light: Rgb
	bits: Rgb
	frames: number
	fps: number
	room: { w: number, h: number }   // m round its box its art reaches, which its sprite needs
}

export type FlierId = keyof typeof FLIERS

// how much larger than life the sky's things are drawn, and hit: the rockets are drawn larger than
// life too (a barrel rocket is 7 m across), and a gull a pixel wide can't be read or dodged
export const LARGER = 2.5

export const FLIERS = {
	gull: { name: 'a gull', size: { w: 3, h: 1 }, speed: [6, 10], motion: 'glide', flock: 2, knock: 4, bursts: true, light: [0.9, 0.92, 0.96], bits: [0.92, 0.93, 0.96], frames: 6, fps: 8 , room: { w: 4, h: 4 } },
	bat: { name: 'a bat', size: { w: 1.4, h: 0.8 }, speed: [5, 9], motion: 'flit', flock: 2, knock: 2, bursts: true, light: [0.7, 0.66, 0.8], bits: [0.3, 0.27, 0.32], frames: 4, fps: 14 , room: { w: 4, h: 4 } },
	kite: { name: 'a kite', size: { w: 2.6, h: 3.2 }, speed: [0, 0], motion: 'hang', flock: 1, knock: 3, bursts: true, light: [1, 0.4, 0.3], bits: [1, 0.45, 0.3], frames: 4, fps: 3 , room: { w: 22, h: 54 } },
	party: { name: 'party balloons', size: { w: 2.6, h: 3.4 }, speed: [2, 4], motion: 'rise', flock: 1, knock: 2, bursts: true, light: [1, 0.5, 0.7], bits: [1, 0.45, 0.65], frames: 1, fps: 1 , room: { w: 4, h: 4 } },
	drone: { name: 'a drone', size: { w: 2.4, h: 0.9 }, speed: [12, 18], motion: 'hover', flock: 1, knock: 7, bursts: false, light: [0.4, 1, 0.5], bits: [1, 0.8, 0.4], frames: 4, fps: 12 , room: { w: 4, h: 4 } },
	goose: { name: 'a goose', size: { w: 3.4, h: 1.2 }, speed: [13, 17], motion: 'cross', flock: 3, knock: 5, bursts: true, light: [0.75, 0.78, 0.85], bits: [0.55, 0.52, 0.48], frames: 6, fps: 6 , room: { w: 4, h: 4 } },
	lantern: { name: 'a sky lantern', size: { w: 1.4, h: 1.8 }, speed: [1.5, 3], motion: 'rise', flock: 1, knock: 1, bursts: true, light: [1, 0.7, 0.3], bits: [1, 0.75, 0.35], frames: 2, fps: 4 , room: { w: 4, h: 4 } },
	hotair: { name: 'a hot-air balloon', size: { w: 14, h: 21 }, speed: [2, 4], motion: 'cross', flock: 1, knock: 10, bursts: false, light: [1, 0.6, 0.25], bits: [1, 0.8, 0.4], frames: 4, fps: 3 , room: { w: 4, h: 4 } },
	plane: { name: 'a light aircraft', size: { w: 10, h: 3 }, speed: [26, 34], motion: 'cross', flock: 1, knock: 14, bursts: false, light: [1, 0.25, 0.2], bits: [1, 0.8, 0.4], frames: 4, fps: 10 , room: { w: 4, h: 4 } },
	glider: { name: 'a glider', size: { w: 9, h: 2 }, speed: [20, 26], motion: 'cross', flock: 1, knock: 10, bursts: false, light: [1, 0.95, 0.85], bits: [1, 0.8, 0.4], frames: 2, fps: 1.5 , room: { w: 4, h: 4 } },
	weather: { name: 'a weather balloon', size: { w: 4.4, h: 9 }, speed: [5, 7], motion: 'rise', flock: 1, knock: 3, bursts: true, light: [0.95, 0.95, 1], bits: [0.95, 0.95, 1], frames: 2, fps: 1 , room: { w: 4, h: 4 } },
	heli: { name: 'a helicopter', size: { w: 13, h: 4 }, speed: [30, 45], motion: 'cross', flock: 1, knock: 15, bursts: false, light: [1, 0.25, 0.2], bits: [1, 0.8, 0.4], frames: 4, fps: 16 , room: { w: 4, h: 4 } },
	airliner: { name: 'an airliner', size: { w: 30, h: 6 }, speed: [80, 100], motion: 'cross', flock: 1, knock: 25, bursts: false, light: [1, 1, 1], bits: [1, 0.8, 0.4], frames: 4, fps: 3 , room: { w: 4, h: 4 } },
	// above 12 km
	spy: { name: 'a spy plane', size: { w: 12, h: 2 }, speed: [50, 65], motion: 'cross', flock: 1, knock: 22, bursts: false, light: [1, 0.55, 0.3], bits: [1, 0.8, 0.4], frames: 2, fps: 6, room: { w: 4, h: 4 } },
	solar: { name: 'a solar drone', size: { w: 14, h: 1.2 }, speed: [8, 12], motion: 'cross', flock: 1, knock: 8, bursts: false, light: [0.3, 1, 0.45], bits: [0.4, 0.6, 1], frames: 2, fps: 12, room: { w: 4, h: 4 } },
	airship: { name: 'an airship', size: { w: 28, h: 7 }, speed: [6, 10], motion: 'cross', flock: 1, knock: 12, bursts: false, light: [1, 1, 1], bits: [0.8, 0.8, 0.85], frames: 4, fps: 2, room: { w: 6, h: 6 } },
	research: { name: 'a research balloon', size: { w: 14, h: 10 }, speed: [1.5, 3], motion: 'rise', flock: 1, knock: 6, bursts: true, light: [0.9, 0.92, 1], bits: [0.9, 0.92, 1], frames: 2, fps: 1, room: { w: 4, h: 30 } },
	meteor: { name: 'a meteor', size: { w: 1.6, h: 1.6 }, speed: [35, 55], motion: 'fall', flock: 1, knock: 18, bursts: true, light: [1, 0.75, 0.35], bits: [1, 0.75, 0.35], frames: 2, fps: 12, room: { w: 22, h: 28 } },
	stage: { name: 'a falling stage', size: { w: 5, h: 5 }, speed: [15, 25], motion: 'fall', flock: 1, knock: 20, bursts: false, light: [0.95, 0.95, 1], bits: [1, 0.8, 0.4], frames: 8, fps: 3, room: { w: 8, h: 8 } },
	junk: { name: 'burning junk', size: { w: 2.2, h: 2.2 }, speed: [25, 35], motion: 'fall', flock: 3, knock: 10, bursts: true, light: [1, 0.6, 0.3], bits: [1, 0.7, 0.35], frames: 6, fps: 8, room: { w: 8, h: 8 } },
	// past the air
	scrap: { name: 'space junk', size: { w: 4, h: 4 }, speed: [0, 0], motion: 'hang', flock: 1, knock: 8, bursts: true, light: [0.8, 0.86, 1], bits: [0.7, 0.74, 0.82], frames: 8, fps: 3, room: { w: 4, h: 4 } },
	satellite: { name: 'a satellite', size: { w: 12, h: 3 }, speed: [22, 34], motion: 'cross', flock: 1, knock: 14, bursts: false, light: [1, 0.3, 0.25], bits: [0.5, 0.65, 1], frames: 4, fps: 3, room: { w: 4, h: 4 } },
	station: { name: 'a space station', size: { w: 30, h: 10 }, speed: [4, 7], motion: 'cross', flock: 1, knock: 20, bursts: false, light: [1, 1, 1], bits: [0.8, 0.85, 1], frames: 4, fps: 2, room: { w: 6, h: 6 } },
	// between worlds
	rock: { name: 'a space rock', size: { w: 4, h: 4 }, speed: [6, 14], motion: 'fall', flock: 1, knock: 12, bursts: true, light: [0.85, 0.8, 0.72], bits: [0.6, 0.56, 0.5], frames: 8, fps: 4, room: { w: 4, h: 4 } },
	boulder: { name: 'an asteroid', size: { w: 20, h: 16 }, speed: [2, 5], motion: 'cross', flock: 1, knock: 20, bursts: false, light: [0.85, 0.8, 0.72], bits: [0.6, 0.56, 0.5], frames: 8, fps: 1.2, room: { w: 6, h: 6 } },
	probe: { name: 'an old probe', size: { w: 9, h: 5 }, speed: [16, 26], motion: 'cross', flock: 1, knock: 12, bursts: false, light: [1, 0.8, 0.35], bits: [1, 0.85, 0.5], frames: 4, fps: 3, room: { w: 6, h: 6 } },
} satisfies Record<string, Flier>
