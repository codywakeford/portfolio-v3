// The sky a flight is drawn and dodged in is the real one squeezed: the first 150 m as they are,
// then each kilometre a little shorter than the last, so a rocket at 450 m/s ten kilometres up crosses
// the screen at about 90 m/s, and one at 2 km/s at 80 km at about 110. What's met on the way stays
// dodgeable however fast the rocket gets, and still comes a little quicker the higher it goes; the
// numbers show the real speed. Heights are from the ground; a height, its speed and its sideways
// motion all squeeze alike.
const KNEE = 150      // m: below it, the sky as it is
const SCALE = 1200    // m: how quickly it squeezes above
const EASE = 0.3      // how much the squeeze eases off with height: 0 would hold every tier to one pace

export const squeeze = {
	// a real height to the height it's drawn at
	view: (h: number) => h <= KNEE ? h : KNEE + SCALE * ((1 + (h - KNEE) / SCALE) ** EASE - 1) / EASE,
	// and back
	real: (y: number) => y <= KNEE ? y : KNEE + SCALE * ((1 + EASE * (y - KNEE) / SCALE) ** (1 / EASE) - 1),
	// how much shorter a metre is drawn at a real height
	rate: (h: number) => h <= KNEE ? 1 : (1 + (h - KNEE) / SCALE) ** (EASE - 1),
}
