import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { createSkyMaterial } from '../../shaders/skyShader';
import { buildPointFieldGeometry, createPointFieldMaterial } from '../../shaders/pointFieldShader';

interface HeroSceneProps {
  heroProgressRef: React.MutableRefObject<number>;
  heroOpacityRef: React.MutableRefObject<number>;
  dawnProgressRef: React.MutableRefObject<number>;
  dimFieldRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  reducedMotion: boolean;
}

const ribbonVertexShader = /* glsl */ `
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

const ribbonFragmentShader = /* glsl */ `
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

const HeroScene: React.FC<HeroSceneProps> = ({
  heroProgressRef,
  heroOpacityRef,
  dawnProgressRef,
  dimFieldRef,
  mouseRef,
  isMobile,
  reducedMotion,
}) => {
  const { size, gl, camera } = useThree();
  const emberGroupRef = useRef<THREE.Group>(null);
  const tealGroupRef = useRef<THREE.Group>(null);
  const mergedGroupRef = useRef<THREE.Group>(null);
  const emberCoreMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const tealCoreMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const smoothMouse = useRef({ x: 0, y: 0 });
  const emberVec = useMemo(() => new THREE.Vector3(), []);
  const tealVec = useMemo(() => new THREE.Vector3(), []);

  const skyMaterial = useMemo(() => createSkyMaterial(), []);
  const pointCount = isMobile ? 1400 : 4400;
  const pointsGeometry = useMemo(() => buildPointFieldGeometry(pointCount), [pointCount]);
  const pointsMaterial = useMemo(
    () => createPointFieldMaterial(Math.min(gl.getPixelRatio(), 1.75)),
    [gl]
  );

  // Volumetric quad-strip ribbon geometry connecting Ember & Teal seamlessly across scroll
  const SEGMENTS = 64;
  const ribbonGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const vertCount = SEGMENTS * 2;
    const positions = new Float32Array(vertCount * 3);
    const aT = new Float32Array(vertCount);
    const aSide = new Float32Array(vertCount);
    const indices: number[] = [];

    for (let i = 0; i < SEGMENTS; i++) {
      const s = i / (SEGMENTS - 1);
      aT[i * 2] = s;
      aT[i * 2 + 1] = s;
      aSide[i * 2] = -1;
      aSide[i * 2 + 1] = 1;
      if (i < SEGMENTS - 1) {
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
  }, []);

  const ribbonMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ribbonVertexShader,
        fragmentShader: ribbonFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
        uniforms: {
          uDraw: { value: 0 },
          uOpacity: { value: 0.9 },
        },
      }),
    []
  );

  const emberGlowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: glowDiscVertexShader,
        fragmentShader: glowDiscFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uColor: { value: new THREE.Color(1.05, 0.34, 0.14) },
          uOpacity: { value: 0.42 },
        },
      }),
    []
  );

  const tealGlowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: glowDiscVertexShader,
        fragmentShader: glowDiscFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uColor: { value: new THREE.Color(0.16, 0.95, 0.85) },
          uOpacity: { value: 0.42 },
        },
      }),
    []
  );

  const mergedGlowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: glowDiscVertexShader,
        fragmentShader: glowDiscFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uColor: { value: new THREE.Color(0.95, 0.62, 0.36) },
          uOpacity: { value: 0 },
        },
      }),
    []
  );

  useEffect(() => {
    skyMaterial.uniforms.uResolution.value.set(size.width, size.height);
  }, [size.width, size.height, skyMaterial]);

  useEffect(() => {
    const rm = reducedMotion ? 1 : 0;
    const directSrgb = isMobile || reducedMotion ? 1 : 0;
    skyMaterial.uniforms.uReducedMotion.value = rm;
    skyMaterial.uniforms.uDirectSrgb.value = directSrgb;
    pointsMaterial.uniforms.uReducedMotion.value = rm;
    pointsMaterial.uniforms.uDirectSrgb.value = directSrgb;
  }, [reducedMotion, isMobile, skyMaterial, pointsMaterial]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      ribbonGeometry.dispose();
      ribbonMaterial.dispose();
      emberGlowMat.dispose();
      tealGlowMat.dispose();
      mergedGlowMat.dispose();
    };
  }, [
    skyMaterial,
    pointsGeometry,
    pointsMaterial,
    ribbonGeometry,
    ribbonMaterial,
    emberGlowMat,
    tealGlowMat,
    mergedGlowMat,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const rawProgress = reducedMotion ? 0.72 : heroProgressRef.current;
    const p = THREE.MathUtils.clamp(rawProgress, 0, 1);
    const heroAlpha = THREE.MathUtils.clamp(heroOpacityRef.current, 0, 1);

    const aspect = size.width / Math.max(size.height, 1);
    const isDesktopWide = aspect >= 1.15;
    const isPortraitMobile = aspect < 0.85;

    // Position nodes comfortably to the right of left-aligned desktop hero type,
    // and cleanly above mobile portrait typography
    const centerBiasX = isDesktopWide ? THREE.MathUtils.lerp(2.2, 1.75, p) : 0.0;
    const startSpreadX = isPortraitMobile ? 1.55 : isDesktopWide ? 2.55 : 2.25;
    const endSpreadX = isPortraitMobile ? 0.34 : 0.48;

    const baseHorizonY = isPortraitMobile ? 2.85 : isDesktopWide ? 0.14 : 0.42;
    const startZ = -12.0;
    const endZ = -7.6;

    const easeP = 1 - Math.pow(1 - p, 2.2);
    const xOffset = THREE.MathUtils.lerp(startSpreadX, endSpreadX, easeP);
    const zPos = THREE.MathUtils.lerp(startZ, endZ, easeP);

    const emberY = THREE.MathUtils.lerp(baseHorizonY - 0.04, baseHorizonY + 0.14, easeP) + Math.sin(t * 0.62) * 0.035;
    const tealY = THREE.MathUtils.lerp(baseHorizonY + 0.08, baseHorizonY + 0.14, easeP) + Math.cos(t * 0.56) * 0.035;

    emberVec.set(centerBiasX - xOffset, emberY, zPos - (1 - easeP) * 0.4);
    tealVec.set(centerBiasX + xOffset, tealY, zPos + (1 - easeP) * 0.4);

    if (emberGroupRef.current) emberGroupRef.current.position.copy(emberVec);
    if (tealGroupRef.current) tealGroupRef.current.position.copy(tealVec);

    // Update curved luminous quad ribbon between Ember & Teal
    const drawFactor = THREE.MathUtils.smoothstep(p, 0.1, 0.8);
    ribbonMaterial.uniforms.uDraw.value = drawFactor;
    ribbonMaterial.uniforms.uOpacity.value =
      (0.72 + 0.28 * THREE.MathUtils.smoothstep(p, 0.72, 1.0)) * heroAlpha;

    const posAttr = ribbonGeometry.getAttribute('position') as THREE.BufferAttribute;
    const midX = (emberVec.x + tealVec.x) * 0.5;
    const midY = (emberVec.y + tealVec.y) * 0.5 + 0.42 * (1 - p * 0.55);
    const midZ = (emberVec.z + tealVec.z) * 0.5 - 0.14;
    const halfWidth = 0.022;

    for (let i = 0; i < SEGMENTS; i++) {
      const s = i / (SEGMENTS - 1);
      const inv = 1 - s;
      const bx = inv * inv * emberVec.x + 2 * inv * s * midX + s * s * tealVec.x;
      const by = inv * inv * emberVec.y + 2 * inv * s * midY + s * s * tealVec.y;
      const bz = inv * inv * emberVec.z + 2 * inv * s * midZ + s * s * tealVec.z;

      posAttr.setXYZ(i * 2, bx, by - halfWidth, bz);
      posAttr.setXYZ(i * 2 + 1, bx, by + halfWidth, bz);
    }
    posAttr.needsUpdate = true;

    // Gentle shared ember-teal glow halo when converged (without clipping to white)
    const convergence = THREE.MathUtils.smoothstep(p, 0.62, 1.0);
    if (mergedGroupRef.current) {
      mergedGroupRef.current.position.set(
        (emberVec.x + tealVec.x) * 0.5,
        (emberVec.y + tealVec.y) * 0.5,
        (emberVec.z + tealVec.z) * 0.5 - 0.1
      );
      const scaleHalo = THREE.MathUtils.lerp(1.5, 3.2, convergence);
      mergedGroupRef.current.scale.setScalar(scaleHalo);
    }
    mergedGlowMat.uniforms.uOpacity.value = convergence * 0.34 * heroAlpha;
    emberGlowMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.42, 0.32, convergence) * heroAlpha;
    tealGlowMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.42, 0.32, convergence) * heroAlpha;
    if (emberCoreMatRef.current) emberCoreMatRef.current.opacity = heroAlpha;
    if (tealCoreMatRef.current) tealCoreMatRef.current.opacity = heroAlpha;
    if (emberGroupRef.current) emberGroupRef.current.visible = heroAlpha > 0.01;
    if (tealGroupRef.current) tealGroupRef.current.visible = heroAlpha > 0.01;
    if (mergedGroupRef.current) mergedGroupRef.current.visible = heroAlpha > 0.01;

    // Damped mouse parallax & gentle camera glide
    const targetMx = isMobile || reducedMotion ? 0 : mouseRef.current.x;
    const targetMy = isMobile || reducedMotion ? 0 : mouseRef.current.y;
    smoothMouse.current.x = THREE.MathUtils.damp(smoothMouse.current.x, targetMx, 4.2, dt);
    smoothMouse.current.y = THREE.MathUtils.damp(smoothMouse.current.y, targetMy, 4.2, dt);

    const camZ = THREE.MathUtils.lerp(6.4, 2.55, easeP);
    const camY = THREE.MathUtils.lerp(0.55, 0.18, easeP) + smoothMouse.current.y * 0.12;
    const camX = smoothMouse.current.x * 0.24;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(
      centerBiasX * 0.25 - smoothMouse.current.x * 0.12,
      (isPortraitMobile ? 0.55 : 0.06) + smoothMouse.current.y * 0.05,
      -9.5
    );

    skyMaterial.uniforms.uTime.value = t;
    skyMaterial.uniforms.uHeroProgress.value = p;
    skyMaterial.uniforms.uDawn.value = dawnProgressRef.current;

    pointsMaterial.uniforms.uTime.value = t;
    pointsMaterial.uniforms.uHeroProgress.value = p;
    pointsMaterial.uniforms.uDimField.value = dimFieldRef.current;
  });

  return (
    <>
      <mesh renderOrder={-10} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <primitive object={skyMaterial} attach="material" />
      </mesh>

      <points geometry={pointsGeometry} material={pointsMaterial} />

      <group ref={emberGroupRef}>
        <mesh>
          <sphereGeometry args={[0.068, 20, 20]} />
          <meshBasicMaterial ref={emberCoreMatRef} color={[1.18, 0.42, 0.18]} toneMapped={false} transparent />
        </mesh>
        <mesh>
          <planeGeometry args={[1.55, 1.55]} />
          <primitive object={emberGlowMat} attach="material" />
        </mesh>
      </group>

      <group ref={tealGroupRef}>
        <mesh>
          <sphereGeometry args={[0.068, 20, 20]} />
          <meshBasicMaterial ref={tealCoreMatRef} color={[0.2, 1.08, 0.96]} toneMapped={false} transparent />
        </mesh>
        <mesh>
          <planeGeometry args={[1.55, 1.55]} />
          <primitive object={tealGlowMat} attach="material" />
        </mesh>
      </group>

      <mesh geometry={ribbonGeometry} material={ribbonMaterial} frustumCulled={false} />

      <group ref={mergedGroupRef}>
        <mesh>
          <planeGeometry args={[1.9, 1.9]} />
          <primitive object={mergedGlowMat} attach="material" />
        </mesh>
      </group>

      {!isMobile && !reducedMotion && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.85}
            luminanceSmoothing={0.32}
            intensity={0.26}
          />
        </EffectComposer>
      )}
    </>
  );
};

export interface HeroCanvasProps {
  heroProgressRef: React.MutableRefObject<number>;
  heroOpacityRef: React.MutableRefObject<number>;
  dawnProgressRef: React.MutableRefObject<number>;
  dimFieldRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  reducedMotion: boolean;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = (props) => {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.55, 6.4], fov: props.isMobile ? 52 : 44, near: 0.1, far: 90 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      style={{ width: '100%', height: '100%' }}
    >
      <HeroScene {...props} />
    </Canvas>
  );
};
export default HeroCanvas;
