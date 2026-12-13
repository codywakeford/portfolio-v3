// The renderer's three passes. BAKE turns a drawing into a pixel-art sprite in the atlas, once.
// SKY paints the sky's gradient as pixel art, every frame. QUADS draws every sprite and dot of a
// frame in one instanced call, in the order they were asked for.

const FULL = `#version 300 es
void main() {
	vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
	gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

// shared by BAKE and SKY: the ordered dither, and light cut into bands spaced by eye (fine in the
// dark, so the night dithers softly instead of into a checkerboard)
const PIXEL = `
const float BAYER[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
float bayer(vec2 a) {
	ivec2 i = ivec2(mod(a, 4.0));
	return (BAYER[i.y * 4 + i.x] + 0.5) / 16.0;
}
uniform float uLevels;   // shading bands
uniform float uDither;   // how much the bands dither into each other
vec3 banded(vec3 col, float b) {
	float v = max(col.r, max(col.g, col.b));
	vec3 hue = col / max(v, 1e-4);
	float band = clamp(floor(sqrt(v) * uLevels + (b - 0.5) * uDither + 0.5) / uLevels, 0.0, 1.0);
	return hue * band * band;
}`

export const BAKE = {
	vertex: FULL,
	fragment: `#version 300 es
precision highp float;
${PIXEL}
uniform sampler2D uDrawing;  // the art, drawn several texels an art pixel, premultiplied, mipmapped
uniform vec2 uOrigin;        // the sprite's corner in the atlas
uniform vec2 uSize;          // the sprite in art pixels
uniform float uLod;          // the drawing's mip level an art pixel spans
uniform float uOutline;      // how much darker a shape's rim is
uniform vec4 uRing;          // a line round the outside of the art, one art pixel wide; a = 0 for none
out vec4 outColor;

vec4 art(vec2 a) { return textureLod(uDrawing, (a + 0.5) / uSize, uLod); }

void main() {
	// art pixels counted from the sprite's top left
	vec2 a = floor(gl_FragCoord.xy - uOrigin);
	a.y = uSize.y - 1.0 - a.y;
	vec4 c = art(a);
	float b = bayer(a);

	// solid or empty: a soft edge or a faint light becomes a dither, never a fade. An empty pixel
	// touching the art takes the ring, if there is one: hovered and chosen things are traced
	if (c.a < b * 0.96 + 0.02) {
		float touch = 0.0;
		touch = max(touch, step(0.5, art(a + vec2(1, 0)).a));
		touch = max(touch, step(0.5, art(a - vec2(1, 0)).a));
		touch = max(touch, step(0.5, art(a + vec2(0, 1)).a));
		touch = max(touch, step(0.5, art(a - vec2(0, 1)).a));
		outColor = touch * uRing.a > 0.0 ? vec4(uRing.rgb, 1.0) : vec4(0.0);
		return;
	}
	vec3 col = banded(c.rgb / max(c.a, 1e-4), b);

	// the rim: a solid pixel beside an empty one
	float open = 0.0;
	open = max(open, step(art(a + vec2(1, 0)).a, 0.5));
	open = max(open, step(art(a - vec2(1, 0)).a, 0.5));
	open = max(open, step(art(a + vec2(0, 1)).a, 0.5));
	open = max(open, step(art(a - vec2(0, 1)).a, 0.5));
	outColor = vec4(col * (1.0 - open * uOutline), 1.0);
}`,
}

export const SKY = {
	vertex: FULL,
	fragment: `#version 300 es
precision highp float;
${PIXEL}
uniform float uRatio;     // device pixels a CSS pixel
uniform float uHeight;    // the canvas in device pixels
uniform float uPixel;     // CSS pixels an art pixel
uniform vec3 uTint;       // the sky's own colour
uniform vec3 uHaze;       // the haze over the horizon
uniform float uGround;    // the horizon's y, CSS pixels
uniform float uHazeHeight;
uniform float uHazeAlpha;
uniform float uGlowY;     // the airglow line's y, CSS pixels
uniform float uGlow;      // the airglow's strength, 0 when it's off screen
uniform float uWater;     // the lake's far edge, CSS pixels; below it is water
uniform vec2 uMoon;       // the Moon on screen, CSS pixels: its light glitters on the water below it
uniform float uTime;
out vec4 outColor;

const vec3 AIRGLOW = vec3(0.3, 0.95, 0.5);
const vec3 MOONLIGHT = vec3(0.85, 0.88, 0.95);

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 air(float y) {
	vec3 col = uTint;
	if (y < uGround) col = mix(col, uHaze, uHazeAlpha * (1.0 - clamp((uGround - y) / uHazeHeight, 0.0, 1.0)));
	return mix(col, AIRGLOW, uGlow * max(0.0, 1.0 - abs(y - uGlowY) / 40.0));
}

void main() {
	vec2 a = floor(vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uRatio / uPixel);
	float y = (a.y + 0.5) * uPixel;
	float x = (a.x + 0.5) * uPixel;
	vec3 col = air(y);
	if (y > uWater) {
		// the sky upside down in still dark water, with dashes of light drifting along it
		float d = y - uWater;
		col = air(uWater - d * 1.6) * 0.5 + vec3(0.004, 0.008, 0.02);
		float run = floor((a.x + uTime * (1.0 + mod(a.y, 3.0))) / (6.0 + mod(a.y * 7.0, 11.0)));
		if (hash(vec2(run, a.y)) > 0.965) col += air(uWater) * 0.35;
		// the Moon's path: a column of glints under it, widening towards you
		float spread = 4.0 + d * 0.3;
		if (abs(x - uMoon.x) < spread) {
			float glint = hash(vec2(floor((a.x + uTime * 4.0) / 3.0), a.y + floor(uTime * 3.0)));
			float near = 1.0 - abs(x - uMoon.x) / spread;
			if (glint > 0.7 - near * 0.25) col = mix(col, MOONLIGHT, 0.55 * near * clamp(1.0 - d / 500.0, 0.2, 1.0));
		}
	}
	outColor = vec4(banded(col, bayer(a)), 1.0);
}`,
}

export const QUADS = {
	vertex: `#version 300 es
in vec4 aRect;   // x, y, w, h in CSS pixels
in vec4 aUv;     // the atlas: left, top, right, bottom
in vec4 aTint;   // r, g, b, alpha
in vec4 aFx;     // a reflection: 1, its waterline's y and its width in CSS pixels; 0 otherwise
uniform vec2 uView;
out vec2 vUv;
out vec4 vTint;
out vec2 vPos;
flat out vec4 vRect;
flat out vec4 vFx;
void main() {
	vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
	vec2 p = aRect.xy + corner * aRect.zw;
	gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
	vUv = mix(aUv.xy, aUv.zw, corner);
	vTint = aTint;
	vPos = p;
	vRect = aUv;
	vFx = aFx;
}`,
	fragment: `#version 300 es
precision highp float;
${PIXEL}
uniform sampler2D uAtlas;
uniform float uPixel;
uniform float uTime;
in vec2 vUv;
in vec4 vTint;
in vec2 vPos;
flat in vec4 vRect;
flat in vec4 vFx;
out vec4 outColor;

const vec3 WATER = vec3(0.42, 0.52, 0.78);

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

void main() {
	if (vFx.x < 0.5) {
		vec4 c = texture(uAtlas, vUv);
		outColor = vec4(c.rgb * vTint.rgb, c.a) * vTint.a;
		return;
	}
	// a reflection on the water: each row of art pixels sways on its own, further down more, rows
	// drop out more the deeper it goes, and what's left is darkened, blued and dithered
	vec2 a = floor(vPos / uPixel);
	float depth = max(0.0, vPos.y - vFx.y);
	float fade = clamp(1.0 - depth / 320.0, 0.0, 1.0);
	if (hash(a.y + floor(uTime * 2.5) * 7.31) > fade * 0.85 + 0.2) discard;
	float sway = sin(a.y * 0.9 + uTime * 2.2) + 0.6 * sin(a.y * 2.7 - uTime * 1.6);
	float shift = floor(sway * (0.5 + depth * 0.025) + 0.5) * uPixel / max(vFx.z, 1.0) * (vRect.z - vRect.x);
	vec2 uv = vec2(clamp(vUv.x + shift, min(vRect.x, vRect.z), max(vRect.x, vRect.z)), vUv.y);
	vec4 c = texture(uAtlas, uv);
	float alpha = c.a * vTint.a * (0.3 + 0.5 * fade);
	if (alpha < bayer(a) * 0.98 + 0.01) discard;
	outColor = vec4(c.rgb / max(c.a, 1e-4) * vTint.rgb * WATER, 1.0);
}`,
}
