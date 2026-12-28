// Numbers as the pad shows them: units that suit the size, never more digits than mean something.
export const format = {
	mass: (kg: number) => kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toFixed(kg < 10 ? 2 : 1)} kg`,
	force: (n: number) => n < 1000 ? `${n.toFixed(n < 10 ? 1 : 0)} N` : `${(n / 1000).toFixed(2)} kN`,
	speed: (ms: number) => `${Math.round(ms)} m/s`,
	height: (m: number) => m >= 1_000_000 ? `${Math.round(m / 1000).toLocaleString()} km` : m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(m < 10_000 ? 2 : 1)} km`,
	time: (s: number) => s < 60 ? `${s.toFixed(1)} s` : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`,
	ratio: (r: number) => r.toFixed(2),
	turn: (d: number) => `${Math.round(d)}°/s`,
	coins: (c: number) => `$${c.toLocaleString()}`,
}
