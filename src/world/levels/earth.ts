import type { Level } from '.'

// From the launch pad to the Moon. Altitudes in metres.
export const earth: Level = {
	id: 'earth',
	name: 'Earth to the Moon',
	destination: { name: 'The Moon', alt: 384_400_000 },
	zones: [
		{ id: 'page', name: 'The page', from: 0 },
		{ id: 'troposphere', name: 'Troposphere', from: 1_000 },
		{ id: 'stratosphere', name: 'Stratosphere', from: 12_000 },
		{ id: 'mesosphere', name: 'Mesosphere', from: 50_000 },
		{ id: 'space', name: 'The airglow line', from: 100_000 },
		{ id: 'leo', name: 'Low orbit', from: 160_000 },
		{ id: 'high', name: 'High orbit', from: 2_000_000 },
		{ id: 'moon', name: 'The Moon', from: 300_000_000 },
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
