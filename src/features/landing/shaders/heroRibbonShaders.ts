import * as THREE from 'three';

export const ribbonVertexShader = /* glsl */ `
  attribute float aT;
  attribute float aSide;
  varying float vT;
  varying float vSide;

  void main() {
    vT = aT;
    vSide = aSide;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ribbonFragmentShader = /* glsl */ `
  precision highp float;

  varying float vT;
  varying float vSide;

  uniform float uDraw;
  uniform float uOpacity;

  void main() {
    if (uDraw <= 0.002) discard;

    float head = uDraw;
    float reveal = smoothstep(head + 0.025, head - 0.1, vT);
    float edgeMask = sin(clamp(vT, 0.0, 1.0) * 3.14159);
    float coreSoftness = exp(-pow(vSide, 2.0) * 3.2);
    float tipGlow = exp(-pow((vT - head) * 14.0, 2.0)) * step(vT, head + 0.015);

    vec3 ember = vec3(1.15, 0.34, 0.14);
    vec3 mergedPearl = vec3(1.18, 0.85, 0.56);
    vec3 teal = vec3(0.18, 1.02, 0.92);

    vec3 col = vT < 0.5
      ? mix(ember, mergedPearl, vT * 2.0)
      : mix(mergedPearl, teal, (vT - 0.5) * 2.0);

    col += vec3(0.55, 0.42, 0.3) * tipGlow;
    float alpha = reveal * coreSoftness * (0.28 + 0.72 * edgeMask) * uOpacity;

    gl_FragColor = vec4(col, alpha);
  }
`;

const glowDiscVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const glowDiscFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    vec2 p = vUv - 0.5;
    float d = length(p) * 2.0;
    float aura = exp(-d * d * 5.2) * smoothstep(1.0, 0.18, d);
    gl_FragColor = vec4(uColor, aura * uOpacity);
  }
`;

export const RIBBON_SEGMENTS = 64;

export function createRibbonGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const vertCount = RIBBON_SEGMENTS * 2;
  const positions = new Float32Array(vertCount * 3);
  const aT = new Float32Array(vertCount);
  const aSide = new Float32Array(vertCount);
  const indices: number[] = [];

  for (let i = 0; i < RIBBON_SEGMENTS; i++) {
    const s = i / (RIBBON_SEGMENTS - 1);
    aT[i * 2] = s;
    aT[i * 2 + 1] = s;
    aSide[i * 2] = -1;
    aSide[i * 2 + 1] = 1;
    if (i < RIBBON_SEGMENTS - 1) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  geom.setAttribute('aSide', new THREE.BufferAttribute(aSide, 1));
  geom.setIndex(indices);
  return geom;
}

export function createGlowDiscMaterial(rgb: [number, number, number], initialOpacity: number) {
  return new THREE.ShaderMaterial({
    vertexShader: glowDiscVertexShader,
    fragmentShader: glowDiscFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color(...rgb) },
      uOpacity: { value: initialOpacity },
    },
  });
}
