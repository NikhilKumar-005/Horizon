import * as THREE from 'three';

export const skyVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const skyFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uHeroProgress;
  uniform float uDawn;
  uniform vec2 uResolution;
  uniform float uReducedMotion;
  uniform float uDirectSrgb;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), c + (d - c) * f.x, f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise2D(p);
      p = p * 2.02 + vec2(17.1, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float motionT = uReducedMotion > 0.5 ? 0.0 : uTime;

    // On tall mobile portrait screens place the horizon high (~73%) so nodes sit in open upper sky above copy
    float baseHorizon = aspect < 0.85 ? 0.73 : aspect < 1.15 ? 0.545 : 0.49;
    float curve = (uv.x - 0.5) * (uv.x - 0.5) * 0.045;
    float horizonY = mix(baseHorizon, baseHorizon - 0.025, uHeroProgress) - curve;
    float distH = uv.y - horizonY;

    float drift = fbm(vec2(uv.x * 2.6 + motionT * 0.016, uv.y * 3.0 - motionT * 0.008));

    // Linear-space palette so postprocessing/sRGB encodes deep #07090F night -> warm sunrise dawn cleanly
    vec3 zenithNight = vec3(0.0024, 0.0032, 0.0068);
    vec3 twilightMid = vec3(0.0075, 0.0115, 0.0225);
    vec3 horizonMist = vec3(0.028, 0.019, 0.021);
    vec3 groundInk   = vec3(0.0022, 0.0029, 0.0056);

    vec3 emberGlow = vec3(0.76, 0.145, 0.045);
    vec3 tealAtmosphere = vec3(0.045, 0.34, 0.30);

    // Progressive sunrise dawn palette (maintains strong AA legibility for ivory ink #F3EEE6)
    float dawnEase = smoothstep(0.0, 1.0, clamp(uDawn, 0.0, 1.0));
    vec3 dawnZenith = vec3(0.014, 0.024, 0.052);
    vec3 dawnHorizon = vec3(0.24, 0.082, 0.045);
    vec3 dawnGold = vec3(0.42, 0.19, 0.082);

    float skyHeight = smoothstep(-0.04, 0.42, distH);
    vec3 baseSky = mix(horizonMist, mix(twilightMid, zenithNight, smoothstep(0.04, 0.72, distH)), skyHeight);
    vec3 warmSunrise = mix(
      dawnHorizon,
      dawnZenith,
      smoothstep(-0.18, 0.75, uv.y)
    );
    warmSunrise += dawnGold * exp(-pow((uv.y - 0.38) * 2.8, 2.0)) * (0.45 + 0.25 * drift);
    vec3 col = mix(baseSky, warmSunrise, dawnEase * 0.85);

    // Subtle razor ember glow hugging the horizon line, focusing gently around node convergence
    float emberRibbon = exp(-abs(distH) * mix(22.0, 15.0, uHeroProgress)) * (0.28 + 0.14 * drift);
    float focusX = aspect >= 1.15 ? 0.66 : 0.5;
    float leftSpread = exp(-pow((uv.x - mix(focusX - 0.18, focusX - 0.03, uHeroProgress)) * 3.2, 2.0));
    float rightSpread = exp(-pow((uv.x - mix(focusX + 0.18, focusX + 0.03, uHeroProgress)) * 3.2, 2.0));
    float centerWarmth = exp(-pow((uv.x - focusX) * 2.4, 2.0));

    col += emberGlow * emberRibbon * (0.32 + 0.55 * leftSpread + 0.25 * centerWarmth * uHeroProgress);
    col += tealAtmosphere * emberRibbon * 0.28 * rightSpread;

    // Ground basin smoothly deepens beneath horizon
    float belowMask = smoothstep(0.025, -0.24, distH);
    col = mix(col, groundInk, belowMask * 0.90);

    // Subtle dark editorial framing under lower-left copy
    float leftPocket = smoothstep(0.62, 0.08, uv.x) * smoothstep(0.62, 0.08, uv.y);
    col = mix(col, groundInk, leftPocket * 0.42);

    // Delicate 35mm optical grain in linear space
    vec2 grainSeed = gl_FragCoord.xy + vec2(fract(motionT * 11.3) * 197.0, fract(motionT * 7.1) * 131.0);
    float grain = (hash21(grainSeed) - 0.5) * 0.011;
    col += grain;

    // Gentle edge vignette
    vec2 centered = (uv - 0.5) * vec2(min(aspect, 1.4), 1.0);
    float vig = 1.0 - dot(centered, centered) * 0.36;
    col *= clamp(vig, 0.6, 1.0);

    col = max(col, 0.0);
    if (uDirectSrgb > 0.5) {
      col = pow(col, vec3(1.0 / 2.2));
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: skyVertexShader,
    fragmentShader: skyFragmentShader,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uHeroProgress: { value: 0 },
      uDawn: { value: 0 },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uReducedMotion: { value: 0 },
      uDirectSrgb: { value: 0 },
    },
  });
}
