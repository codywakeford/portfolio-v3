// Where the lake is: its far shore, where the treeline stands and the water begins, at the shore's
// depth; and the waterline round the spit the pad stands on, a bank below the ground line.

export const SHORE = { depth: 0.7, behind: 26 }  // the far shore: its layer, and pixels above the ground line it sits
export const BANK = 1.6                            // m from the spit's top down to the water

type Cam = { ground: number, ppm: number, depth: (k: number) => { ground: number } }

// the far shore's y on screen: the water's top edge
export const shoreline = (cam: Cam) => cam.depth(SHORE.depth).ground - SHORE.behind
// the water round the spit: what the pad, the rocket and the flight reflect about
export const waterline = (cam: Cam) => cam.ground + BANK * cam.ppm
