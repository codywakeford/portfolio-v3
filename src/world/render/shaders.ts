// The three passes. CELLS decides each cell once, into a texture a texel a cell: the glyph whose
// shape is nearest the scene there, and the colour to draw it. DRAW lays those glyphs out on screen
// over the scene's own light. FREE draws glyphs anywhere, any size and angle: stars, sparks, lights.

const FULL = `#version 300 es
void main() {
	vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
	gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

export const CELLS = {
	vertex: FULL,
	fragment: `#version 300 es
precision highp float;

uniform sampler2D uScene;   // the layer's scene, premultiplied, mipmapped
uniform vec2 uGrid;         // cells across and down
uniform vec2 uTexels;       // the scene's size in texels
uniform vec3 uShapeA[64];   // each glyph's ink: top left, top right, middle left
uniform vec3 uShapeB[64];   //                   middle right, bottom left, bottom right
uniform int uCount;
uniform float uSharp;       // how hard a cell's areas are pushed apart before matching
uniform float uVary;        // how far a glyph may be from the nearest and still be picked: a fill varies instead of repeating
uniform float uDensity;
uniform float uMottle;      // how much cells' brightness varies     // how much ink the brightest cell gets: below 1, light shows as colour and black stays between glyphs

out vec4 outCell;

const vec2 AREAS[6] = vec2[6](
	vec2(0.25, 1.0 / 6.0), vec2(0.75, 1.0 / 6.0),
	vec2(0.25, 0.5), vec2(0.75, 0.5),
	vec2(0.25, 5.0 / 6.0), vec2(0.75, 5.0 / 6.0));

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }

void main() {
	// this texel is a cell; rows counted from the top, as the scene was drawn
	vec2 cell = vec2(floor(gl_FragCoord.x), uGrid.y - 1.0 - floor(gl_FragCoord.y));
	vec2 per = uTexels / uGrid;
	float lod = max(0.0, log2(max(per.x * 0.5, per.y / 3.0)));

	float s[6];
	vec3 color = vec3(0.0);
	float top = 0.0;
	for (int i = 0; i < 6; i++) {
		vec3 c = textureLod(uScene, (cell + AREAS[i]) / uGrid, lod).rgb;
		color += c;
		s[i] = lum(c);
		top = max(top, s[i]);
	}
	color /= 6.0;

	// sharpen: an area dimmer than the cell's brightest gets dimmer still, so edges commit to a side
	if (top > 0.0) for (int i = 0; i < 6; i++) s[i] = pow(s[i] / top, uSharp) * top;
	// brightness past what the colour can carry becomes ink, up to uDensity
	for (int i = 0; i < 6; i++) s[i] = min(s[i] * 1.6, 1.0) * uDensity;

	int best = 0;
	float nearest = 1e9;
	for (int g = 0; g < 64; g++) {
		if (g >= uCount) break;
		vec3 a = vec3(s[0], s[1], s[2]) - uShapeA[g];
		vec3 b = vec3(s[3], s[4], s[5]) - uShapeB[g];
		// a fixed nudge per cell and glyph: near-equal glyphs take turns, so a fill gets a grain
		float d = dot(a, a) + dot(b, b) + hash(vec3(cell, float(g))) * uVary * top;
		if (d < nearest) { nearest = d; best = g; }
	}

	// the glyph's ink already carries the brightness; its colour is the cell's hue, lit enough to read
	float v = max(color.r, max(color.g, color.b));
	vec3 hue = color / max(v, 1e-4);
	// and each cell a little lighter or darker than its neighbours, so a surface is mottled, never flat
	float mottle = 1.0 + (hash(vec3(cell, 91.0)) - 0.5) * uMottle;
	outCell = vec4(hue * min(1.0, (0.55 + v * 2.2) * mottle), float(best) / 255.0);
}`,
}

export const DRAW = {
	vertex: FULL,
	fragment: `#version 300 es
precision highp float;

uniform sampler2D uCells;   // from CELLS
uniform sampler2D uGlyphs;  // the atlas
uniform sampler2D uScene;   // for the light round bright things, and what this layer hides
uniform vec2 uGrid;
uniform vec2 uCell;         // device pixels a cell
uniform float uHeight;      // the canvas's height in device pixels
uniform float uCount;       // glyphs in the atlas
uniform float uGlow;        // how much light spills from bright things
uniform float uFloor;       // how bright a thing must be to spill any: below it, black stays black
uniform float uGlowLod;

out vec4 outColor;

void main() {
	vec2 p = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
	vec2 at = p / uCell;
	vec2 cell = floor(at);
	if (cell.x >= uGrid.x || cell.y >= uGrid.y) discard;
	vec2 local = fract(at);

	vec4 c = texelFetch(uCells, ivec2(int(cell.x), int(uGrid.y - 1.0 - cell.y)), 0);
	float g = floor(c.a * 255.0 + 0.5);
	vec2 uv = vec2((g + local.x) / uCount, local.y);
	float ink = textureGrad(uGlyphs, uv, vec2(1.0 / (uCell.x * uCount), 0.0), vec2(0.0, 1.0 / uCell.y)).a;

	vec2 suv = at / uGrid;
	vec4 here = textureLod(uScene, suv, 0.0);
	vec3 blur = textureLod(uScene, suv, uGlowLod).rgb;
	// light spills round bright things, never under them: inside, the gaps between glyphs stay black
	vec3 glow = max(blur - here.rgb * 1.5 - uFloor, 0.0) * uGlow;

	// what this layer stands in front of is hidden by how solid it is here; its glyphs and light add on
	outColor = vec4(c.rgb * ink + glow, here.a);
}`,
}

// Pixel art: the scene on a fixed grid of art pixels, each hard-edged (solid or empty, by a Bayer
// threshold, so soft light dithers instead of fading), its shading cut into a few bands with the
// same dither between them, and a darker rim where a shape meets nothing.
export const PIXEL = {
	vertex: FULL,
	fragment: `#version 300 es
precision highp float;

uniform sampler2D uScene;
uniform vec2 uCover;      // the layer's scene in CSS pixels
uniform float uRatio;     // device pixels a CSS pixel
uniform float uHeight;    // the canvas's height in device pixels
uniform float uPixel;     // CSS pixels an art pixel
uniform float uLod;       // the scene's mip level an art pixel spans
uniform float uLevels;    // shading bands
uniform float uDither;    // how much the bands dither into each other
uniform float uOutline;   // how much darker a shape's rim is

out vec4 outColor;

const float BAYER[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
float bayer(vec2 a) {
	ivec2 i = ivec2(mod(a, 4.0));
	return (BAYER[i.y * 4 + i.x] + 0.5) / 16.0;
}

vec4 art(vec2 a) { return textureLod(uScene, (a + 0.5) * uPixel / uCover, uLod); }

void main() {
	vec2 p = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uRatio;
	vec2 a = floor(p / uPixel);
	if (a.x * uPixel >= uCover.x || a.y * uPixel >= uCover.y) discard;
	vec4 c = art(a);
	float b = bayer(a);

	// solid or empty: a soft edge or a faint light becomes a dither, never a fade
	if (c.a < b * 0.96 + 0.02) discard;

	vec3 col = c.rgb / max(c.a, 1e-4);
	float v = max(col.r, max(col.g, col.b));
	vec3 hue = col / max(v, 1e-4);
	// bands spaced by eye, not by light: fine in the dark, so the night dithers softly, never into a checkerboard
	float band = clamp(floor(sqrt(v) * uLevels + (b - 0.5) * uDither + 0.5) / uLevels, 0.0, 1.0);
	band *= band;
	col = hue * band;

	// the rim: a solid pixel beside an empty one
	float open = 0.0;
	open = max(open, step(art(a + vec2(1, 0)).a, 0.5));
	open = max(open, step(art(a - vec2(1, 0)).a, 0.5));
	open = max(open, step(art(a + vec2(0, 1)).a, 0.5));
	open = max(open, step(art(a - vec2(0, 1)).a, 0.5));
	col *= 1.0 - open * uOutline;

	outColor = vec4(col, 1.0);
}`,
}

export const FREE = {
	vertex: `#version 300 es
in vec4 aPlace;   // x, y in CSS pixels, height in CSS pixels, angle
in vec4 aLook;    // r, g, b, alpha
in float aGlyph;
uniform vec2 uView;     // the canvas in CSS pixels
uniform float uCount;
uniform float uPixel;   // above 0: pixel art, and a glyph is a square of art pixels on the grid
out vec2 vUv;
out vec4 vLook;

void main() {
	vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1));
	if (uPixel > 0.0) {
		float side = max(1.0, floor(aPlace.z / 9.0)) * uPixel;
		vec2 q = floor(aPlace.xy / uPixel) * uPixel + corner * side;
		gl_Position = vec4(q.x / uView.x * 2.0 - 1.0, 1.0 - q.y / uView.y * 2.0, 0.0, 1.0);
		vUv = vec2(-1.0);
		vLook = aLook;
		return;
	}
	vec2 size = vec2(aPlace.z * 0.6, aPlace.z);
	vec2 off = (corner - 0.5) * size;
	float s = sin(aPlace.w);
	float c = cos(aPlace.w);
	vec2 p = aPlace.xy + vec2(off.x * c - off.y * s, off.x * s + off.y * c);
	gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
	vUv = vec2((aGlyph + corner.x) / uCount, corner.y);
	vLook = aLook;
}`,
	fragment: `#version 300 es
precision highp float;
uniform sampler2D uGlyphs;
in vec2 vUv;
in vec4 vLook;
out vec4 outColor;
void main() {
	float ink = vUv.x < 0.0 ? 1.0 : texture(uGlyphs, vUv).a;
	outColor = vec4(vLook.rgb * ink * vLook.a, 0.0);
}`,
}
