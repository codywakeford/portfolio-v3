import type { Level } from '.'

// From the launch pad to the Moon. Altitudes in metres; the bands' densities are per 100 m of the
// squeezed sky the flight is drawn in (world/squeeze), as tuned by play (dev/Tune): busier the higher
// it goes, with the airways a breather after the open sky. What each band aims at the
// rocket's line (density × aimed: 3 per km at the lake, 7 in the mesosphere) climbs slower than what
// fills the screen, as the rest keep out of the rocket's way unless it steers into them.
export const earth: Level = {
	id: 'earth',
	name: 'Earth to the Moon',
	destination: { name: 'The Moon', alt: 384_400_000 },
	zones: [
		{ id: 'lake', name: 'Over the lake', from: 0, density: 1.2, aimed: 0.037, fliers: [{ id: 'gull', weight: 3 }, { id: 'bat', weight: 1 }] },
		{ id: 'low', name: 'Low sky', from: 150, density: 1.4, aimed: 0.04, fliers: [{ id: 'kite', weight: 2 }, { id: 'party', weight: 2 }, { id: 'drone', weight: 1.5 }, { id: 'gull', weight: 1 }] },
		{ id: 'clouds', name: 'The cloud deck', from: 1_000, density: 1.5, aimed: 0.041, fliers: [{ id: 'goose', weight: 2 }, { id: 'lantern', weight: 2 }, { id: 'hotair', weight: 1 }] },
		{ id: 'open', name: 'Open sky', from: 3_000, density: 1.8, aimed: 0.042, fliers: [{ id: 'plane', weight: 1 }, { id: 'glider', weight: 1 }, { id: 'weather', weight: 3 }, { id: 'hotair', weight: 1.5 }] },
		{ id: 'airways', name: 'Airways', from: 6_000, density: 1.5, aimed: 0.038, fliers: [{ id: 'airliner', weight: 0.5 }, { id: 'heli', weight: 0.6 }, { id: 'weather', weight: 3 }, { id: 'glider', weight: 0.5 }, { id: 'hotair', weight: 1 }] },
		{ id: 'stratosphere', name: 'Stratosphere', from: 12_000, density: 1.9, aimed: 0.046, fliers: [{ id: 'spy', weight: 0.6 }, { id: 'solar', weight: 0.8 }, { id: 'weather', weight: 3 }, { id: 'research', weight: 1 }] },
		{ id: 'balloons', name: 'High stratosphere', from: 25_000, density: 2.05, aimed: 0.046, fliers: [{ id: 'research', weight: 3 }, { id: 'airship', weight: 0.5 }, { id: 'weather', weight: 2 }] },
		{ id: 'mesosphere', name: 'Mesosphere', from: 50_000, density: 2.1, aimed: 0.05, fliers: [{ id: 'meteor', weight: 3 }, { id: 'junk', weight: 1.5 }, { id: 'stage', weight: 1 }] },
		{ id: 'space', name: 'The airglow line', from: 100_000, density: 0, aimed: 0, fliers: [] },
		{ id: 'leo', name: 'Low orbit', from: 160_000, density: 0, aimed: 0, fliers: [] },
		{ id: 'high', name: 'High orbit', from: 2_000_000, density: 0, aimed: 0, fliers: [] },
		{ id: 'moon', name: 'The Moon', from: 300_000_000, density: 0, aimed: 0, fliers: [] },
	],
	// low down the air hides most stars and holds a faint glow; above it, the stars come out
	sky: [
		{ alt: 0, haze: [0.09, 0.16, 0.3], stars: 0.24, tint: [0.012, 0.02, 0.04] },
		{ alt: 3_000, haze: [0.07, 0.13, 0.26], stars: 0.45, tint: [0.01, 0.016, 0.034] },
		{ alt: 30_000, haze: [0.04, 0.07, 0.16], stars: 0.75, tint: [0.006, 0.01, 0.022] },
		{ alt: 100_000, haze: [0.02, 0.04, 0.08], stars: 0.95, tint: [0.002, 0.004, 0.01] },
		{ alt: 1_000_000, haze: [0, 0, 0], stars: 1, tint: [0, 0, 0] },
	],
	airglow: 100_000,
	seed: 1969,
}
