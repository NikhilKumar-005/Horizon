import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import {
  createGlowDiscMaterial,
  createRibbonGeometry,
  RIBBON_SEGMENTS,
  ribbonFragmentShader,
  ribbonVertexShader,
} from '@/features/landing/shaders/heroRibbonShaders';
import { buildPointFieldGeometry, createPointFieldMaterial } from '@/features/landing/shaders/pointFieldShader';
import { createSkyMaterial } from '@/features/landing/shaders/skyShader';

interface HeroSceneProps {
  heroProgressRef: React.MutableRefObject<number>;
  heroOpacityRef: React.MutableRefObject<number>;
  dawnProgressRef: React.MutableRefObject<number>;
  dimFieldRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  reducedMotion: boolean;
  lightweight?: boolean;
}

const HeroScene: React.FC<HeroSceneProps> = ({
  heroProgressRef,
  heroOpacityRef,
  dawnProgressRef,
  dimFieldRef,
  mouseRef,
  isMobile,
  reducedMotion,
  lightweight = false,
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
  const pointCount = lightweight ? (isMobile ? 420 : 1100) : isMobile ? 750 : 4400;
  const pointsGeometry = useMemo(() => buildPointFieldGeometry(pointCount), [pointCount]);
  const pointsMaterial = useMemo(
    () => createPointFieldMaterial(Math.min(gl.getPixelRatio(), 1.75)),
    [gl]
  );

  // Volumetric quad-strip ribbon geometry connecting Ember & Teal across scroll
  const ribbonGeometry = useMemo(() => createRibbonGeometry(), []);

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

  const emberGlowMat = useMemo(() => createGlowDiscMaterial([1.05, 0.34, 0.14], 0.42), []);
  const tealGlowMat = useMemo(() => createGlowDiscMaterial([0.16, 0.95, 0.85], 0.42), []);
  const mergedGlowMat = useMemo(() => createGlowDiscMaterial([0.95, 0.62, 0.36], 0), []);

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

    for (let i = 0; i < RIBBON_SEGMENTS; i++) {
      const s = i / (RIBBON_SEGMENTS - 1);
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

      {!isMobile && !reducedMotion && !lightweight && (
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

interface HeroCanvasProps {
  heroProgressRef: React.MutableRefObject<number>;
  heroOpacityRef: React.MutableRefObject<number>;
  dawnProgressRef: React.MutableRefObject<number>;
  dimFieldRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  reducedMotion: boolean;
  lightweight?: boolean;
}

const HeroCanvas: React.FC<HeroCanvasProps> = (props) => {
  return (
    <Canvas
      frameloop={props.reducedMotion ? 'demand' : 'always'}
      dpr={props.lightweight || props.isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.55, 6.4], fov: props.isMobile ? 52 : 44, near: 0.1, far: 90 }}
      gl={{ antialias: !props.isMobile, powerPreference: 'high-performance', alpha: false }}
      style={{ width: '100%', height: '100%' }}
    >
      <HeroScene {...props} />
    </Canvas>
  );
};
export default HeroCanvas;
