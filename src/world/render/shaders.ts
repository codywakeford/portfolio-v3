// The renderer's four passes. BAKE turns a drawing into a pixel-art sprite in the atlas, once. SKY
// paints the sky's gradient, every frame, and upside down in the mirror. QUADS draws every sprite, dot
// and glow of a frame in one instanced call, in the order they were asked for. WATER lays the lake
// over the mirror: the picture upside down, bent by slow ripples and catching the sun.

const FULL = `#version 300 es
void main() {
	vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
	gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

// shared: the ordered dither, and light cut into bands spaced by eye (fine in the dark). Dither is for
// the sky, whose bands run into each other; a sprite's tones meet crisply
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
uniform int uKind;           // 0 a thing: banded, outlined. 1 land: its painter's own colours, crisp. 2 soft: cloud, mist, smoke
uniform vec4 uRing;          // a line round the outside of the art, one art pixel wide; a = 0 for none
out vec4 outColor;

const float SOLID = 0.42;    // how covered an art pixel must be to be there

vec4 art(vec2 a) { return textureLod(uDrawing, (a + 0.5) / uSize, uLod); }

void main() {
	// art pixels counted from the sprite's top left
	vec2 a = floor(gl_FragCoord.xy - uOrigin);
	a.y = uSize.y - 1.0 - a.y;
	vec4 c = art(a);

	// soft things keep their thinness, in steps too fine to see as a pattern
	if (uKind == 2) {
		float k = floor(c.a * 20.0 + 0.5) / 20.0;
		outColor = vec4(c.rgb / max(c.a, 1e-4) * k, k);
		return;
	}
	// the rest is solid or empty, never a scatter. An empty pixel touching the art takes the ring, if
	// there is one: hovered and chosen things are traced
	if (c.a < SOLID) {
		float touch = 0.0;
		touch = max(touch, step(SOLID, art(a + vec2(1, 0)).a));
		touch = max(touch, step(SOLID, art(a - vec2(1, 0)).a));
		touch = max(touch, step(SOLID, art(a + vec2(0, 1)).a));
		touch = max(touch, step(SOLID, art(a - vec2(0, 1)).a));
		outColor = touch * uRing.a > 0.0 ? vec4(uRing.rgb, 1.0) : vec4(0.0);
		return;
	}
	vec3 raw = c.rgb / max(c.a, 1e-4);
	if (uKind == 1) {
		outColor = vec4(raw, 1.0);
		return;
	}
	vec3 col = shaded(raw, bayer(a));
	// the rim: a solid pixel beside an empty one
	float open = 0.0;
	open = max(open, 1.0 - step(SOLID, art(a + vec2(1, 0)).a));
	open = max(open, 1.0 - step(SOLID, art(a - vec2(1, 0)).a));
	open = max(open, 1.0 - step(SOLID, art(a + vec2(0, 1)).a));
	open = max(open, 1.0 - step(SOLID, art(a - vec2(0, 1)).a));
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
uniform vec3 uStops[4];   // the gradient up from the horizon: horizon, low, high, zenith
uniform vec3 uSpace;      // what it all fades to as the air thins
uniform float uHorizon;   // the far horizon's y, CSS pixels
uniform float uSpan;      // px from the horizon to the zenith's colour
uniform float uAir;       // 1 at the ground, 0 in space
uniform vec2 uSun;        // the low sun, CSS pixels
uniform float uSunDisc;   // its disc's radius, CSS pixels
uniform vec3 uSunColor;
uniform float uSunGlow;   // px its glow reaches
uniform float uRays;      // how strong the rays fanning up from it are
uniform float uGlowY;     // the airglow line's y, CSS pixels
uniform float uGlow;      // the airglow's strength, 0 when it's off screen
uniform float uWater;     // the lake's far edge, CSS pixels; below it the sky's upside down, for the mirror
uniform vec4 uEarth;      // the world left behind: its middle and radius, CSS pixels, and how much of it shows, 0 to 1
uniform float uAurora;    // how strong the aurora hangs, 0 to 1
uniform vec2 uView;       // the screen, CSS pixels
uniform float uTime;
out vec4 outColor;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float smoothNoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = p - i;
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float layered(vec2 p) { return smoothNoise(p) * 0.55 + smoothNoise(p * 2.1 + 7.0) * 0.3 + smoothNoise(p * 4.3 + 19.0) * 0.15; }

// the Earth from outside its air: sea, land and streaks of cloud on a ball, lit from up and to the
// right, going to night down its far side, under a thin blue skin of air that glows past its edge
vec3 earth(vec3 c, vec2 p) {
	vec2 d = (p - uEarth.xy) / uEarth.z;
	float r = length(d);
	// the air's depth is much the same on screen however big the ball: a few pixels on a small one
	float skin = clamp(26.0 / uEarth.z, 0.006, 0.16);
	vec3 light = normalize(vec3(0.5, -0.72, 0.45));
	float facing = dot(normalize(vec3(d, 0.12)), light);
	if (r > 1.0) {
		float halo = exp(-(r - 1.0) / skin) * smoothstep(-0.5, 0.5, facing);
		return c + vec3(0.25, 0.5, 1.0) * halo * 0.75 * uEarth.w;
	}
	vec3 n = vec3(d, sqrt(max(0.0, 1.0 - r * r)));
	float lit = smoothstep(-0.18, 0.75, dot(n, light));
	// the map: the same however big it's drawn, finer when it's close
	float grain = clamp(uEarth.z / 260.0, 1.0, 9.0);
	vec2 at = n.xy * 2.2 / (0.55 + n.z * 0.45) + vec2(uTime * 0.004, 3.0);
	float ground = layered(at * 1.3);
	float cloud = layered(at * vec2(1.6, 3.4) * sqrt(grain) + vec2(uTime * 0.01, 40.0));
	vec3 body = mix(vec3(0.03, 0.12, 0.3), vec3(0.06, 0.24, 0.42), ground);
	body = mix(body, vec3(0.2, 0.27, 0.17), smoothstep(0.54, 0.6, ground));
	body = mix(body, vec3(0.85, 0.9, 0.97), smoothstep(0.52, 0.72, cloud) * 0.85);
	vec3 col = body * (0.04 + lit * 1.05);
	// the towns on the night side
	float towns = step(0.93, hash(floor(at * 34.0))) * smoothstep(0.54, 0.6, ground) * (1.0 - smoothstep(0.0, 0.25, lit));
	col += vec3(1.0, 0.7, 0.35) * towns * 0.7;
	float rim = smoothstep(1.0 - skin * 5.0, 1.0, r);
	col = mix(col, vec3(0.42, 0.68, 1.0) * (0.12 + lit), rim * 0.75);
	return mix(c, col, uEarth.w);
}

// curtains of light, folding slowly: green at the foot, going to violet up their rays
vec3 aurora(vec2 p) {
	vec3 sum = vec3(0.0);
	for (int i = 0; i < 3; i++) {
		float k = float(i);
		float x = p.x / 260.0 + k * 5.3;
		float fold = layered(vec2(x * 0.55 + uTime * 0.02, k * 9.0 + uTime * 0.03));
		float foot = uView.y * (0.36 + k * 0.13) + (fold - 0.5) * 300.0;
		float up = foot - p.y;
		if (up < -14.0) continue;
		float rays = 0.45 + 0.55 * smoothNoise(vec2(x * 9.0 + fold * 14.0, uTime * 0.35 + k * 3.0));
		float gap = smoothstep(0.32, 0.62, layered(vec2(x * 0.8 - uTime * 0.03, k * 4.0 + 2.0)));
		float tall = 90.0 + 170.0 * rays;
		float glow = (up < 0.0 ? 1.0 + up / 14.0 : exp(-up / tall)) * rays * gap;
		sum += mix(vec3(0.16, 0.95, 0.5), vec3(0.55, 0.3, 0.95), smoothstep(0.0, 1.5, up / tall)) * glow;
	}
	return sum * 0.34 * uAurora;
}

const vec3 AIRGLOW = vec3(0.3, 0.95, 0.5);

// the sky at a point: the gradient, the afterglow round the set sun and its rays, all fading to
// space's black as the air thins, the horizon's band last
vec3 air(float x, float y) {
	float t = clamp((uHorizon - y) / uSpan, 0.0, 1.0);
	vec3 c = mix(uStops[0], uStops[1], smoothstep(0.0, 0.16, t));
	c = mix(c, uStops[2], smoothstep(0.1, 0.48, t));
	c = mix(c, uStops[3], smoothstep(0.4, 1.0, t));
	vec2 d = vec2(x - uSun.x, (y - uSun.y) * 1.8);
	float near = length(d);
	c += uSunColor * (exp(-near / uSunGlow) * 0.42 + exp(-near / (uSunGlow * 0.22)) * 0.4);
	if (y < uSun.y) {
		float a = atan(uSun.y - y, x - uSun.x);
		// broad soft beams, uneven in width and strength, fading out up the sky
		float ray = pow(0.5 + 0.5 * sin(a * 14.0 + sin(a * 5.0) * 1.7), 2.0) * (0.55 + 0.45 * sin(a * 6.0 + 0.8));
		c += uSunColor * ray * uRays * exp(-near / (uSunGlow * 1.2)) * smoothstep(0.0, 160.0, near);
	}
	// the disc itself, its edge as crisp as any sprite's
	if (length(vec2(x, y) - uSun) < uSunDisc) c = mix(vec3(1.0, 0.95, 0.8), uSunColor * 1.15, smoothstep(-0.6, 1.0, (y - uSun.y) / uSunDisc) * 0.55);
	// thinning air keeps its colour longest down by the horizon: from high up, a band along the limb
	float keep = clamp(uAir + (1.0 - t) * (1.0 - t) * 0.6 * (1.0 - uAir) * step(0.02, uAir), 0.0, 1.0);
	c = mix(uSpace, c, keep);
	if (uAurora > 0.0) c += aurora(vec2(x, y));
	if (uEarth.w > 0.0) c = earth(c, vec2(x, y));
	return mix(c, AIRGLOW, uGlow * max(0.0, 1.0 - abs(y - uGlowY) / 40.0));
}

void main() {
	vec2 a = floor(vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uRatio / uPixel);
	float y = (a.y + 0.5) * uPixel;
	float x = (a.x + 0.5) * uPixel;
	vec3 col = air(x, y <= uWater ? y : 2.0 * uWater - y);
	// where it's all but black, behind the pages' writing, the bands are too fine to see: dither there
	// would only be a grid of dots under the words
	float v = max(col.r, max(col.g, col.b));
	float fine = floor(sqrt(v) * 110.0 + bayer(a)) / 110.0;
	vec3 smoothed = col / max(v, 1e-4) * fine * fine;
	outColor = vec4(mix(smoothed, banded(col, bayer(a)), smoothstep(0.24, 0.36, sqrt(v))), 1.0);
}`,
}

export const QUADS = {
	vertex: `#version 300 es
in vec4 aRect;   // x, y, w, h in CSS pixels
in vec4 aUv;     // the atlas: left, top, right, bottom
in vec4 aTint;   // r, g, b, alpha
in vec4 aFx;     // a reflection: 1, its waterline's y; a glow: 2, its middle and its reach across, with its reach down as a share of that in aUv; 0 otherwise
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
in vec2 vUv;
in vec4 vTint;
in vec2 vPos;
flat in vec4 vRect;
flat in vec4 vFx;
out vec4 outColor;

void main() {
	if (vFx.x > 1.5) {
		// a glow: light added, falling away smoothly, on the art's own pixels. It covers a little of
		// what's behind as well as adding to it, so over a bright sky it keeps its colour
		vec2 d = (floor(vPos / uPixel) + 0.5) * uPixel - vFx.yz;
		d.y /= vRect.x;
		float fall = clamp(1.0 - length(d) / vFx.w, 0.0, 1.0);
		float k = fall * fall * (0.6 + 0.4 * fall * fall);
		// light as wide as the sky is cut as the sky is, in dithered bands; a lamp's is smooth
		if (vRect.y > 0.5) k = floor(k * vRect.y + bayer(floor(vPos / uPixel))) / vRect.y;
		k *= vTint.a;
		outColor = vec4(vTint.rgb * k, k * 0.35);
		return;
	}
	// a reflection is only in the water: what reached under the mirror's line isn't there
	if (vFx.x > 0.5 && vPos.y < vFx.y) discard;
	vec4 c = texture(uAtlas, vUv);
	outColor = vec4(c.rgb * vTint.rgb, c.a) * vTint.a;
}`,
}

export const WATER = {
	vertex: FULL,
	fragment: `#version 300 es
precision highp float;
uniform sampler2D uMirror;  // the scene upside down about its waterlines, an art pixel a texel
uniform float uRatio;       // device pixels a CSS pixel
uniform float uHeight;      // the canvas in device pixels
uniform float uPixel;       // CSS pixels an art pixel
uniform float uWater;       // the lake's far edge, CSS pixels
uniform float uMiddle;      // the screen's middle: where the perspective runs to
uniform float uSunX;
uniform vec3 uTint;         // what the water does to what it mirrors
uniform vec3 uDeep;         // its own colour, nearer
uniform vec3 uGlint;        // the light on it
uniform float uLight;       // how much of the sun's light there is
uniform vec4 uStir;         // where an engine's blast meets the water (x, y), and how hard
uniform float uTime;
out vec4 outColor;

float hash(vec2 p) {
	vec3 q = fract(vec3(p.xyx) * 0.1031);
	q += dot(q, q.yzx + 33.33);
	return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = p - i;
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
	vec2 a = floor(vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uRatio / uPixel);
	vec2 p = (a + 0.5) * uPixel;
	float d = p.y - uWater;
	if (d < 0.0) discard;
	// the water lies flat, so ripples crowd together towards the far shore. Everything below is a
	// smooth function of place and time: a ripple swells, slides and fades, and never jumps
	float far = log(d + 14.0);
	float near = clamp(d / 420.0, 0.0, 1.0);

	// an engine's blast: rings running out from under it
	vec2 out2 = (p - uStir.xy) * vec2(1.0, 2.6);
	float r = length(out2);
	float blast = uStir.z * exp(-r / 260.0);
	float ring = sin(r * 0.11 - uTime * 9.0) * blast;

	// rows slide side to side in long waves coming towards you, further the nearer they are
	float wave = sin(far * 27.0 + uTime * 1.1 + p.x * 0.006) + 0.6 * sin(far * 46.0 + uTime * 1.6 - p.x * 0.011);
	float shift = wave * (0.3 + d * 0.006) + ring * 6.0;
	ivec2 size = textureSize(uMirror, 0);
	ivec2 at = ivec2(clamp(a.x + floor(shift + 0.5), 0.0, float(size.x - 1)), size.y - 1 - int(a.y));
	vec3 col = texelFetch(uMirror, at, 0).rgb;
	// the sun's own light comes off the water nearly as it was; the rest takes the water's colour
	float bright = smoothstep(0.75, 1.0, max(col.r, max(col.g, col.b))) * exp(-pow((p.x - uSunX) / (240.0 + d), 2.0));
	col = mix(col * mix(uTint, vec3(1.0, 0.86, 0.62), bright), uDeep, near * (0.62 - 0.35 * bright));

	// light and dark lying along the ripples, long and thin
	vec2 q = vec2((p.x - uMiddle) / (d + 40.0) * 1.7, far * 34.0);
	float n = noise(q + vec2(uTime * 0.05, uTime * 0.5)) * 0.6 + noise(q * vec2(2.3, 1.7) + vec2(-uTime * 0.09, uTime * 0.36) + 19.0) * 0.4;
	n += ring * 0.35;
	// under the sun it's a path of light, wider the nearer it comes
	float path = exp(-pow((p.x - uSunX) / (26.0 + d * 0.42), 2.0)) * uLight;
	col = mix(col, uDeep, smoothstep(0.4, 0.2, n) * 0.4);
	float crest = 0.72 - path * 0.14;
	vec3 lit = mix(col * 1.5 + 0.02, uGlint, 0.2 + 0.8 * path);
	if (n > crest) col = mix(col, lit, (0.25 + 0.45 * path) * (1.0 - near * 0.35));
	if (n > crest + 0.1) col = mix(col, lit, 0.45);
	// the far edge, where the light skims it
	col = mix(col, uGlint, exp(-d / 5.0) * 0.16 * uLight);
	outColor = vec4(col, 1.0);
}`,
}
