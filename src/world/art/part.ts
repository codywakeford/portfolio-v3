// What a rocket's art is made of: parts that each draw themselves from y = 0 up to -h at a
// diameter, and the few shapes several of them share.

import type { Rgb } from '../levels'

export type Slot = 'nose' | 'tank' | 'engine' | 'fins' | 'booster'
export type Family = 'structure' | 'solid' | 'kerosene' | 'hydrolox' | 'nuclear' | 'fusion' | 'antimatter'

export type Part = {
	id: string
	name: string
	slot: Slot
	family: Family
	h: number    // length in metres, at a diameter of 6 m
	d?: number   // tanks and boosters: the diameter they're drawn at
	top?: number // tanks that taper: the diameter at their top, which what's over them stands on
	skin?: Rgb   // tanks: their colour, which a nose over them takes
	draw: (ctx: CanvasRenderingContext2D, d: number, t: number, skin: Rgb) => void
}

export function ogive(r: number, h: number): [number, number][] {
	const points: [number, number][] = [[-r, 0]]
	for (let i = 1; i <= 8; i++) {
		const f = i / 8
		points.push([-r * Math.cos(f * Math.PI / 2) ** 0.8, -h * Math.sin(f * Math.PI / 2)])
	}
	for (let i = 7; i >= 0; i--) {
		const f = i / 8
		points.push([r * Math.cos(f * Math.PI / 2) ** 0.8, -h * Math.sin(f * Math.PI / 2)])
	}
	return points
}

// an engine bell hanging from its throat at y = -h down to its mouth at y = 0
export function bell(x: number, throat: number, mouth: number, h: number): [number, number][] {
	return [[x - throat, -h], [x + throat, -h], [x + mouth * 0.7, -h * 0.4], [x + mouth, 0], [x - mouth, 0], [x - mouth * 0.7, -h * 0.4]]
}
