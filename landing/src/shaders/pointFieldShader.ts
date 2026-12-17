import * as THREE from 'three';

export const pointFieldVertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aTone;
  attribute float aPhase;

  uniform float uTime;
  uniform float uHeroProgress;
  uniform float uDimField;
  uniform float uPixelRatio;
  uniform float uReducedMotion;

  varying float vAlpha;
  varying float vTone;
  uniform float uDirectSrgb;

  void main() {
    float t = uReducedMotion > 0.5 ? 0.0 : uTime;
    vec3 pos = position;

    // Slow organic drift across the field
    float waveX = sin(pos.z * 0.24 + t * 0.35 + aPhase) * 0.12;
    float waveY = cos(pos.x * 0.22 + pos.z * 0.18 + t * 0.28 + aPhase * 1.3) * 0.08;
    pos.x += waveX;
    pos.y += waveY;

    // Subtle corridor opening as camera advances on scroll
    float corridor = exp(-abs(pos.x) * 0.42) * uHeroProgress * 0.18;
    pos.y -= corridor;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 0.5);

    float size = aScale * uPixelRatio * (18.5 / dist);
    gl_PointSize = clamp(size, 1.0, 4.8);

    float farFade = smoothstep(42.0, 9.0, dist);
    float nearFade = smoothstep(1.2, 3.6, dist);
    vAlpha = farFade * nearFade * (1.0 - uDimField * 0.72);
    vTone = aTone;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const pointFieldFragmentShader = /* glsl */ `
  precision highp float;

  varying float vAlpha;
  varying float vTone;
  uniform float uDirectSrgb;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r2 = dot(c, c);
    if (r2 > 0.25) discard;

    float core = exp(-r2 * 16.0);

    // Linear-space calibrated dot colors
    vec3 mistTone = vec3(0.32, 0.36, 0.44);
    vec3 emberTone = vec3(0.68, 0.19, 0.07);
    vec3 tealTone = vec3(0.06, 0.48, 0.42);

    vec3 col = mistTone;
    if (vTone > 0.84 && vTone <= 0.92) {
      col = mix(mistTone, emberTone, 0.8);
    } else if (vTone > 0.92) {
      col = mix(mistTone, tealTone, 0.8);
    }

    if (uDirectSrgb > 0.5) {
      col = pow(max(col, 0.0), vec3(1.0 / 2.2));
    }

    gl_FragColor = vec4(col, core * vAlpha * 0.52);
  }
`;

export function buildPointFieldGeometry(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const tones = new Float32Array(count);
  const phases = new Float32Array(count);

  let seed = 133742;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const zNorm = Math.pow(rand(), 0.78);
    const z = 3.5 - zNorm * 41.0;
    const spreadX = 8.5 + zNorm * 14.0;
    const x = (rand() - 0.5) * 2.0 * spreadX;

    const curveBowl = (x * x) * 0.0115;
    const depthRise = zNorm * 1.15;
    const microRelief = (rand() - 0.5) * 0.22;
    const y = -1.75 + curveBowl + depthRise + microRelief;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    scales[i] = 0.7 + rand() * 1.35;
    tones[i] = rand();
    phases[i] = rand() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aTone', new THREE.BufferAttribute(tones, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  return geometry;
}

export function createPointFieldMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: pointFieldVertexShader,
    fragmentShader: pointFieldFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uHeroProgress: { value: 0 },
      uDimField: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReducedMotion: { value: 0 },
      uDirectSrgb: { value: 0 },
    },
  });
}
