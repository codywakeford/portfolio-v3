// The sky a flight is drawn and dodged in is the real one squeezed: the first 150 m as they are,
// then each kilometre a little shorter than the last, so a rocket at 450 m/s ten kilometres up crosses
// the screen at about 90 m/s, and one at 2 km/s at 80 km at about 110. What's met on the way stays
// dodgeable however fast the rocket gets, and still comes a little quicker the higher it goes; the
// numbers show the real speed. Past low orbit there's nothing to scale a height by but the way still to
// go, so from there each doubling of it is drawn as far as the last, and the Moon is a flight away.
// Heights are from the ground; a height, its speed and its sideways motion all squeeze alike.
const KNEE = 150      // m: below it, the sky as it is
const SCALE = 1200    // m: how quickly it squeezes above
const EASE = 0.3      // how much the squeeze eases off with height: 0 would hold every tier to one pace

const OUT = 160_000   // m: low orbit, where the doublings start
const DOUBLE = 650   // drawn m: how far each e-fold past it is

const near = (h: number) => KNEE + SCALE * ((1 + (h - KNEE) / SCALE) ** EASE - 1) / EASE
const nearRate = (h: number) => (1 + (h - KNEE) / SCALE) ** (EASE - 1)
const SEAM = { view: near(OUT), rate: nearRate(OUT) }

export const squeeze = {
	// a real height to the height it's drawn at
	view: (h: number) => h <= KNEE ? h : h <= OUT ? near(h) : SEAM.view + DOUBLE * Math.log(1 + (h - OUT) * SEAM.rate / DOUBLE),
	// and back
	real: (y: number) => y <= KNEE ? y : y <= SEAM.view ? KNEE + SCALE * ((1 + EASE * (y - KNEE) / SCALE) ** (1 / EASE) - 1) : OUT + DOUBLE / SEAM.rate * (Math.exp((y - SEAM.view) / DOUBLE) - 1),
	// how much shorter a metre is drawn at a real height
	rate: (h: number) => h <= KNEE ? 1 : h <= OUT ? nearRate(h) : SEAM.rate / (1 + (h - OUT) * SEAM.rate / DOUBLE),
}
