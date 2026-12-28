// Where the lake is: its far shore, where the treeline stands and the water begins, at the shore's
// depth; and the waterline round the headland the pad stands on, a bank below the ground line. The
// headland runs out from the far shore towards you, so there's land behind the pad and water either side.

export const SHORE = { depth: 0.7, behind: 24 }  // the far shore: its layer, and pixels above the ground line it sits
export const BANK = 6.5                            // m from the spit's top down to the water
export const SPIT = { flat: 56, end: 74 }          // m: the spit is level to here either side, and ends here

type Cam = { ground: number, ppm: number, depth: (k: number) => { ground: number } }

export const FAR = 0.04  // the depth of the far horizon: the sky's and the farthest peaks'

// the far shore's y on screen: the water's top edge
export const shoreline = (cam: Cam) => cam.depth(SHORE.depth).ground - SHORE.behind
// the far horizon's: where the sky's gradient stands, and the farthest land, barely moving as you climb
export const horizon = (cam: Cam) => cam.depth(FAR).ground - SHORE.behind
// the water round the spit: what the pad, the rocket and the flight reflect about
export const waterline = (cam: Cam) => cam.ground + BANK * cam.ppm
