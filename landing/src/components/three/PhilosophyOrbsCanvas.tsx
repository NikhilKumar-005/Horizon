import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';

export type OrbsMode = 'complementary' | 'clashing';

interface OrbsSceneProps {
  proximity: number; // 0 (far) -> 1 (together)
  mode: OrbsMode;
  isMobile: boolean;
  reducedMotion: boolean;
}

const organicOrbVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAgitate;
  uniform float uReducedMotion;

  varying vec3 vNormal;
  varying float vNoise;

  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float waveNoise(vec3 p, float t) {
    float w1 = sin(p.x * 2.6 + t * 1.4) * cos(p.y * 2.4 - t * 1.1) * sin(p.z * 2.5 + t * 0.9);
    float w2 = sin(p.x * 5.2 - t * 2.1) * cos(p.z * 4.8 + t * 1.8) * 0.4;
    return w1 + w2;
  }

  void main() {
    float t = uReducedMotion > 0.5 ? 0.4 : uTime;
    float amp = mix(0.085, 0.21, uAgitate);
    float disp = waveNoise(position, t * mix(1.0, 2.3, uAgitate)) * amp;
    vec3 displaced = position + normal * disp;
    vNormal = normalize(normalMatrix * normal);
    vNoise = disp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const organicOrbFragmentShader = /* glsl */ `
  precision highp float;

  varying vec3 vNormal;
  varying float vNoise;

  uniform vec3 uBaseColor;
  uniform vec3 uMergedColor;
  uniform float uBlend;
  uniform float uAgitate;

  void main() {
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.1);
    vec3 coreCol = mix(uBaseColor, uMergedColor, uBlend * 0.7);
    vec3 rimCol = mix(vec3(0.32, 0.94, 0.85), vec3(0.98, 0.72, 0.46), uBlend);
    vec3 col = coreCol * (0.55 + 0.45 * vNoise * 3.0) + rimCol * fresnel * (1.25 + uAgitate * 0.5);
    col = pow(max(col, 0.0), vec3(1.0 / 2.2));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const haloVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const haloFragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    float d = length((vUv - 0.5) * 2.0);
    float glow = exp(-d * d * 4.5) * smoothstep(1.0, 0.1, d);
    vec3 col = pow(max(uColor, 0.0), vec3(1.0 / 2.2));
    gl_FragColor = vec4(col, glow * uOpacity);
  }
`;

const OrbsScene: React.FC<OrbsSceneProps> = ({ proximity, mode, isMobile, reducedMotion }) => {
  const leftGroupRef = useRef<THREE.Group>(null);
  const rightGroupRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.LineSegments>(null);
  const softGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const smoothProx = useRef(proximity);

  const organicMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: organicOrbVertexShader,
        fragmentShader: organicOrbFragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uAgitate: { value: 0 },
          uReducedMotion: { value: reducedMotion ? 1 : 0 },
          uBaseColor: { value: new THREE.Color(0.05, 0.42, 0.39) },
          uMergedColor: { value: new THREE.Color(0.75, 0.48, 0.25) },
          uBlend: { value: 0 },
        },
      }),
    [reducedMotion]
  );

  const wireGeom = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.78, 1)), []);

  const auraMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: haloVertexShader,
        fragmentShader: haloFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color(0.88, 0.56, 0.28) },
          uOpacity: { value: 0 },
        },
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0.5 : state.clock.elapsedTime;
    smoothProx.current = THREE.MathUtils.damp(smoothProx.current, proximity, 6.0, dt);

    const p = smoothProx.current;
    const isComplementary = mode === 'complementary';

    // When clashing, magnetic repulsion keeps them oscillating apart even if user tries to force closeness
    const repelBias = !isComplementary && p > 0.45 ? (p - 0.45) * 1.15 : 0;
    const spread = isMobile ? 1.38 : 1.78;
    const minSep = isComplementary ? 0.62 : 1.05 + repelBias * 0.55;
    const dist = THREE.MathUtils.lerp(spread, minSep, p);

    const jitterX = !isComplementary && p > 0.4 && !reducedMotion ? Math.sin(t * 28.0) * 0.055 * p : 0;
    const jitterY = !isComplementary && p > 0.4 && !reducedMotion ? Math.cos(t * 22.0) * 0.045 * p : 0;

    // In complementary mode near full proximity, begin gentle serene counter-orbit
    const orbitAngle = isComplementary && p > 0.6 && !reducedMotion ? (p - 0.6) * 0.4 * Math.sin(t * 0.65) : 0;

    if (leftGroupRef.current) {
      leftGroupRef.current.position.set(
        -dist * Math.cos(orbitAngle) - jitterX,
        dist * Math.sin(orbitAngle) * 0.35 + jitterY,
        0
      );
    }

    if (rightGroupRef.current) {
      rightGroupRef.current.position.set(
        dist * Math.cos(orbitAngle) + jitterX,
        -dist * Math.sin(orbitAngle) * 0.35 - jitterY,
        0
      );
    }

    if (crystalRef.current && wireRef.current && !reducedMotion) {
      const spinSpeed = isComplementary ? 0.32 : 0.85;
      crystalRef.current.rotation.y = t * spinSpeed;
      crystalRef.current.rotation.x = Math.sin(t * 0.35) * 0.25;
      wireRef.current.rotation.copy(crystalRef.current.rotation);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.22;
      ringRef.current.scale.setScalar(THREE.MathUtils.lerp(0.8, 1.35, isComplementary ? p : 0));
    }

    const agitate = !isComplementary && p > 0.38 ? THREE.MathUtils.smoothstep(p, 0.38, 1.0) : 0;
    const mergeBlend = isComplementary ? THREE.MathUtils.smoothstep(p, 0.55, 1.0) : 0;

    organicMat.uniforms.uTime.value = t;
    organicMat.uniforms.uAgitate.value = agitate;
    organicMat.uniforms.uBlend.value = mergeBlend;

    auraMat.uniforms.uOpacity.value = isComplementary
      ? mergeBlend * 0.68
      : agitate * 0.22;
    auraMat.uniforms.uColor.value.setRGB(
      isComplementary ? 0.88 : 0.85,
      isComplementary ? 0.58 : 0.16,
      isComplementary ? 0.32 : 0.12
    );
  });

  return (
    <>
      <ambientLight intensity={0.42} />
      <directionalLight position={[4, 5, 4]} intensity={1.15} color="#F3EEE6" />
      <pointLight position={[-3, -2, 3]} intensity={0.85} color="#EB6B3A" />
      <pointLight position={[3, 2, 3]} intensity={0.85} color="#34D1BF" />

      {/* Faceted crystalline orb — analytical, planner, introvert */}
      <group ref={leftGroupRef}>
        <mesh ref={crystalRef}>
          <icosahedronGeometry args={[0.74, 0]} />
          <meshStandardMaterial
            color={mode === 'complementary' && proximity > 0.72 ? '#D9935B' : '#EB6B3A'}
            roughness={0.28}
            metalness={0.35}
            flatShading
          />
        </mesh>
        <lineSegments ref={wireRef} geometry={wireGeom}>
          <lineBasicMaterial color="#F3EEE6" transparent opacity={0.38} />
        </lineSegments>
      </group>

      {/* Soft organic noise-deformed orb — creative, adaptable, extrovert */}
      <group ref={rightGroupRef}>
        <group ref={softGroupRef}>
          <mesh material={organicMat}>
            <sphereGeometry args={[0.72, 42, 42]} />
          </mesh>
        </group>
      </group>

      {/* Central third-color merge field */}
      <mesh position={[0, 0, -0.4]} material={auraMat}>
        <planeGeometry args={[4.4, 4.4]} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0, -0.35]} visible={mode === 'complementary'}>
        <ringGeometry args={[1.28, 1.305, 72]} />
        <meshBasicMaterial
          color="#EAB47A"
          transparent
          opacity={Math.max(0, (proximity - 0.55) * 0.85)}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
};

export interface PhilosophyOrbsCanvasProps {
  proximity: number;
  mode: OrbsMode;
  isMobile: boolean;
  reducedMotion: boolean;
}

export const PhilosophyOrbsCanvas: React.FC<PhilosophyOrbsCanvasProps> = (props) => {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, props.isMobile ? 5.6 : 4.9], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <OrbsScene {...props} />
    </Canvas>
  );
};

export default PhilosophyOrbsCanvas;
