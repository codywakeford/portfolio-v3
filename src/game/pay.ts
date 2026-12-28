// What height is worth, in coins: as far as it was drawn, so every screen climbed pays more than the last;
// and the first time a flight ever reaches a band of the sky, a share of that on top.
import { squeeze } from '../world/squeeze'

export const pay = (apogee: number) => Math.round(0.05 * squeeze.view(Math.max(0, apogee)) ** 1.4)
export const found = (from: number) => Math.round(pay(from) * 0.35)
