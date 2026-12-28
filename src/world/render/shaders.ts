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
}
// banded, and lit as the scene is: the dark bands lean to the shade, the bright ones to the key, so
// every sprite shares the theme's light
uniform vec3 uShade;
uniform vec3 uKey;
vec3 shaded(vec3 col, float b) {
	vec3 c = banded(col, b);
	float v = sqrt(max(c.r, max(c.g, c.b)));
	vec3 tint = mix(uShade, vec3(1.0), smoothstep(0.1, 0.65, v));
	tint = mix(tint, uKey, smoothstep(0.6, 1.0, v));
	return min(c * tint, vec3(1.0));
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
	vec3 col = shaded(c.rgb / max(c.a, 1e-4), b);

	// the rim: a solid pixel beside an empty one. Only where the art itself is solid: a halo or a glow is
	// faint art dithered into scattered pixels, nearly all beside an empty one, and outlined they'd read
	// as a dark ring round the light
	float open = 0.0;
	open = max(open, step(art(a + vec2(1, 0)).a, 0.5));
	open = max(open, step(art(a - vec2(1, 0)).a, 0.5));
	open = max(open, step(art(a + vec2(0, 1)).a, 0.5));
	open = max(open, step(art(a - vec2(0, 1)).a, 0.5));
	outColor = vec4(col * (1.0 - open * uOutline * step(0.75, c.a)), 1.0);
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
uniform vec3 uStops[4];   // the gradient up from the horizon: horizon, low, high, zenith
uniform vec3 uSpace;      // what it all fades to as the air thins
uniform float uHorizon;   // the far horizon's y, CSS pixels
uniform float uSpan;      // px from the horizon to the zenith's colour
uniform float uAir;       // 1 at the ground, 0 in space
uniform vec2 uSun;        // the set sun, CSS pixels: under the horizon, lighting the sky from behind
uniform vec3 uSunColor;
uniform float uSunGlow;   // px its glow reaches
uniform float uRays;      // how strong the rays fanning up from it are
uniform float uGlowY;     // the airglow line's y, CSS pixels
uniform float uGlow;      // the airglow's strength, 0 when it's off screen
uniform float uWater;     // the lake's far edge, CSS pixels; below it is water
uniform vec3 uWaterTint;  // what the water does to what it mirrors
uniform vec3 uDeep;       // the water's own colour, nearer
uniform vec3 uGlint;      // the light on it
uniform float uTime;
out vec4 outColor;

const vec3 AIRGLOW = vec3(0.3, 0.95, 0.5);

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

// the sky at a point: the gradient, the afterglow round the set sun and its rays, all fading to
// space's black as the air thins, the horizon's band last
vec3 air(float x, float y) {
	float t = clamp((uHorizon - y) / uSpan, 0.0, 1.0);
	vec3 c = mix(uStops[0], uStops[1], smoothstep(0.0, 0.16, t));
	c = mix(c, uStops[2], smoothstep(0.1, 0.48, t));
	c = mix(c, uStops[3], smoothstep(0.4, 1.0, t));
	vec2 d = vec2(x - uSun.x, (y - uSun.y) * 1.8);
	float near = length(d);
	c += uSunColor * (exp(-near / uSunGlow) * 0.6 + exp(-near / (uSunGlow * 0.18)) * 0.5);
	if (y < uSun.y) {
		float a = atan(uSun.y - y, x - uSun.x);
		// broad soft beams, uneven in width and strength, fading out up the sky
		float ray = pow(0.5 + 0.5 * sin(a * 14.0 + sin(a * 5.0) * 1.7), 3.0) * (0.55 + 0.45 * sin(a * 6.0 + 0.8));
		c += uSunColor * ray * uRays * exp(-near / (uSunGlow * 1.2));
	}
	// thinning air keeps its colour longest down by the horizon: from high up, a band along the limb
	float keep = clamp(uAir + (1.0 - t) * (1.0 - t) * 0.6 * (1.0 - uAir) * step(0.02, uAir), 0.0, 1.0);
	c = mix(uSpace, c, keep);
	return mix(c, AIRGLOW, uGlow * max(0.0, 1.0 - abs(y - uGlowY) / 40.0));
}

void main() {
	vec2 a = floor(vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uRatio / uPixel);
	float y = (a.y + 0.5) * uPixel;
	float x = (a.x + 0.5) * uPixel;
	vec3 col;
	if (y <= uWater) col = air(x, y);
	else {
		// the lake: the sky upside down, stretched as still water stretches it, going to the water's
		// own colour nearer; bands of ripple catch the light, and under the sun a path of glints
		float d = y - uWater;
		float near = clamp(d / 260.0, 0.0, 1.0);
		float sway = sin(a.y * 0.7 + uTime * 1.3) * (1.0 + d * 0.02);
		col = air(x + sway * uPixel, uWater - d * 1.5) * uWaterTint;
		col = mix(col, uDeep, near * 0.7);
		float run = floor((a.x + uTime * (1.5 + mod(a.y, 3.0))) / (5.0 + mod(a.y * 7.0, 13.0)));
		if (hash(vec2(run, a.y)) > 0.94 - near * 0.03) col = mix(col, air(x, uWater - 2.0), 0.45);
		float spread = 10.0 + d * 0.45;
		float off = abs(x - uSun.x);
		if (off < spread) {
			float glint = hash(vec2(floor((a.x + uTime * 3.0) / 3.0), a.y + floor(uTime * 2.0)));
			float on = 1.0 - off / spread;
			if (glint > 0.78 - on * 0.3) col = mix(col, uGlint, 0.6 * on * uAir * clamp(1.0 - d / 600.0, 0.25, 1.0));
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
in vec4 aFx;     // a reflection: 1, its waterline's y and its width in CSS pixels; a glow: 2, its middle and reach; 0 otherwise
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
uniform vec3 uWaterTint;  // what the water does to what it mirrors
uniform vec3 uDeep;       // the water's own colour, further out
in vec2 vUv;
in vec4 vTint;
in vec2 vPos;
flat in vec4 vRect;
flat in vec4 vFx;
out vec4 outColor;

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

void main() {
	if (vFx.x < 0.5) {
		vec4 c = texture(uAtlas, vUv);
		outColor = vec4(c.rgb * vTint.rgb, c.a) * vTint.a;
		return;
	}
	if (vFx.x > 1.5) {
		// a glow: light added in bands that dither into each other, brighter to the middle, so it stays
		// pixel art. Alpha 0 with premultiplied blending: it only adds
		vec2 a = floor(vPos / uPixel);
		float d = length((a + 0.5) * uPixel - vFx.yz) / vFx.w;
		float fall = clamp(1.0 - d, 0.0, 1.0);
		fall *= fall;
		float k = floor(fall * 5.0 + bayer(a)) / 5.0;
		outColor = vec4(vTint.rgb * k * vTint.a, 0.0);
		return;
	}
	// a reflection, as Kingdom's water holds one: the picture upside down, whole and steady near the
	// shore, rows in bands of two swaying together, more the further out; thin lines of moving ripple
	// break it, it takes the water's tint, and further out it sinks into the water's own colour and
	// thins away in a dither
	vec2 a = floor(vPos / uPixel);
	// only in the water: what reached under the mirror's line reflects up out of it, and isn't there
	if (vPos.y < vFx.y) discard;
	float depth = vPos.y - vFx.y;
	float far = clamp(depth / 300.0, 0.0, 1.0);
	float band = floor(a.y / 2.0);
	// ripple: short dashes of water drifting along a band now and then, not whole lines
	float dash = floor((a.x + uTime * (3.0 + mod(band, 4.0))) / (10.0 + mod(band * 5.0, 17.0)));
	if (mod(band + floor(uTime * 1.2), 5.0) < 0.5 && hash(dash * 7.3 + band * 3.1) > 0.45) discard;
	float sway = sin(band * 0.75 + uTime * 1.6) + 0.5 * sin(band * 2.3 - uTime * 1.1);
	float shift = floor(sway * (0.4 + depth * 0.02) + 0.5) * uPixel / max(vFx.z, 1.0) * (vRect.z - vRect.x);
	vec2 uv = vec2(clamp(vUv.x + shift, min(vRect.x, vRect.z), max(vRect.x, vRect.z)), vUv.y);
	vec4 c = texture(uAtlas, uv);
	if (c.a * vTint.a < 0.5) discard;
	if (far > 0.45 && bayer(a) < (far - 0.45) * 1.6) discard;
	vec3 col = c.rgb / max(c.a, 1e-4) * vTint.rgb * uWaterTint;
	outColor = vec4(mix(col, uDeep, far * 0.65), 1.0);
}`,
}
