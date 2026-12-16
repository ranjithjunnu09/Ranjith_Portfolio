import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, RoundedBox } from '@react-three/drei';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as THREE from 'three';

const STATUS_PILLS = [
  'SYSTEMS: ONLINE',
  'RAG ENGINE: READY',
  "LET'S BUILD",
] as const;

interface EnvBoundaryState {
  hasError: boolean;
}

class StudioEnvErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  EnvBoundaryState
> {
  state: EnvBoundaryState = { hasError: false };

  static getDerivedStateFromError(): EnvBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const ProceduralStudioEnvironment: React.FC = () => (
  <Environment resolution={256} frames={1} environmentIntensity={0.48}>
    <Lightformer
      form="rect"
      intensity={1.6}
      color="#FFF8EB"
      position={[4, 5, 4]}
      scale={[6, 6, 1]}
      target={[0, 0, 0]}
    />
    <Lightformer
      form="ring"
      intensity={1.1}
      color="#D95D39"
      position={[-5, 2, -3]}
      scale={4}
      target={[0, 0, 0]}
    />
    <Lightformer
      form="rect"
      intensity={0.75}
      color="#EDE7DC"
      position={[0, -4, 3]}
      scale={[8, 4, 1]}
      target={[0, 0, 0]}
    />
  </Environment>
);

interface BotSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  statusText: string;
  showStatusPill: boolean;
  interactCount: number;
  onBotInteract: () => void;
  onDismissPill: () => void;
}

const MuseCompanionModel: React.FC<BotSceneProps> = ({
  pointerRef,
  reducedMotion,
  statusText,
  showStatusPill,
  interactCount,
  onBotInteract,
  onDismissPill,
}) => {
  const botFloatRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const cubeRef = useRef<THREE.Mesh>(null);
  const cubeGlowRef = useRef<THREE.PointLight>(null);

  const [happyEyes, setHappyEyes] = useState(false);
  const [hovered, setHovered] = useState(false);

  const happyTimerRef = useRef<number | null>(null);
  const nodTimerRef = useRef<number>(0);
  const jumpOffsetRef = useRef(0);
  const jumpVelocityRef = useRef(0);
  const cubeSpinTargetRef = useRef(0);
  const cubeSpinCurrentRef = useRef(0);

  // Smooth 3D arched happy-eye geometry (^ ^) for click reaction
  const happyEyeArcGeo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.085, -0.025, 0),
      new THREE.Vector3(0, 0.068, 0),
      new THREE.Vector3(0.085, -0.025, 0)
    );
    return new THREE.TubeGeometry(curve, 32, 0.022, 16, false);
  }, []);

  // Softer curved 3D smile geometry
  const smileGeo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.1, 0.015, 0),
      new THREE.Vector3(0, -0.042, 0),
      new THREE.Vector3(0.1, 0.015, 0)
    );
    return new THREE.TubeGeometry(curve, 40, 0.016, 16, false);
  }, []);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useEffect(() => {
    return () => {
      happyEyeArcGeo.dispose();
      smileGeo.dispose();
      if (happyTimerRef.current !== null) {
        window.clearTimeout(happyTimerRef.current);
      }
    };
  }, [happyEyeArcGeo, smileGeo]);

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    jumpVelocityRef.current = 2.1;
    nodTimerRef.current = 0.65;
    cubeSpinTargetRef.current += Math.PI * 2;
    setHappyEyes(true);
    onBotInteract();

    if (happyTimerRef.current !== null) {
      window.clearTimeout(happyTimerRef.current);
    }
    happyTimerRef.current = window.setTimeout(() => {
      setHappyEyes(false);
    }, 1500);
  };

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // Combine global hero pointer with R3F pointer when hovering canvas directly
    const targetX = reducedMotion
      ? 0
      : pointerRef.current.x !== 0 || pointerRef.current.y !== 0
      ? pointerRef.current.x
      : state.pointer.x;
    const targetY = reducedMotion
      ? 0
      : pointerRef.current.x !== 0 || pointerRef.current.y !== 0
      ? pointerRef.current.y
      : state.pointer.y;

    // Subtle celebratory bounce physics
    if (jumpOffsetRef.current > 0 || jumpVelocityRef.current !== 0) {
      jumpVelocityRef.current -= 14.0 * delta;
      jumpOffsetRef.current += jumpVelocityRef.current * delta;
      if (jumpOffsetRef.current <= 0) {
        jumpOffsetRef.current = 0;
        if (Math.abs(jumpVelocityRef.current) > 0.4) {
          jumpVelocityRef.current = -jumpVelocityRef.current * 0.3;
        } else {
          jumpVelocityRef.current = 0;
        }
      }
    }

    // Joyful head nod offset on click
    let nodPitch = 0;
    if (nodTimerRef.current > 0) {
      nodTimerRef.current = Math.max(0, nodTimerRef.current - delta);
      const progress = 1 - nodTimerRef.current / 0.65;
      nodPitch = Math.sin(progress * Math.PI * 2) * 0.22;
    }

    // Continuous smooth idle breathing float: Math.sin(t * 1.6) * 0.05
    if (botFloatRef.current) {
      const idleHover = reducedMotion ? 0 : Math.sin(t * 1.6) * 0.05;
      botFloatRef.current.position.y = idleHover + jumpOffsetRef.current;
    }

    // Torso & Arms Group (slow follow-through, ±0.18 rad, lambda = 3.5)
    if (torsoRef.current) {
      torsoRef.current.rotation.y = THREE.MathUtils.damp(
        torsoRef.current.rotation.y,
        targetX * 0.18,
        3.5,
        delta
      );
      torsoRef.current.rotation.x = THREE.MathUtils.damp(
        torsoRef.current.rotation.x,
        -targetY * 0.08,
        3.5,
        delta
      );
    }

    if (leftArmRef.current && rightArmRef.current && !reducedMotion) {
      const armSway = Math.sin(t * 1.6 - 0.5) * 0.055;
      leftArmRef.current.rotation.x = THREE.MathUtils.damp(
        leftArmRef.current.rotation.x,
        armSway - targetX * 0.12,
        3.5,
        delta
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.damp(
        rightArmRef.current.rotation.x,
        -armSway + targetX * 0.12 - jumpOffsetRef.current * 1.1,
        3.5,
        delta
      );
    }

    // Head Group (medium response, lambda = 5.5, ±0.52 rad Y, ∓0.32 rad X)
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        targetX * 0.52,
        5.5,
        delta
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        -targetY * 0.32 + nodPitch,
        5.5,
        delta
      );
    }

    // Eyes Group (fastest lead inside visor, lambda = 12) + natural 3.5s blink
    if (eyesRef.current) {
      eyesRef.current.position.x = THREE.MathUtils.damp(
        eyesRef.current.position.x,
        targetX * 0.115,
        12,
        delta
      );
      eyesRef.current.position.y = THREE.MathUtils.damp(
        eyesRef.current.position.y,
        targetY * 0.075,
        12,
        delta
      );

      let targetBlinkScale = 1;
      if (!reducedMotion && !happyEyes) {
        const cycle = t % 3.5;
        if (cycle > 3.24 && cycle < 3.44) {
          const phase = (cycle - 3.24) / 0.2;
          targetBlinkScale = 1 - Math.sin(phase * Math.PI) * 0.92;
        }
      }
      eyesRef.current.scale.y = THREE.MathUtils.damp(
        eyesRef.current.scale.y,
        targetBlinkScale,
        24,
        delta
      );
    }

    // Floating golden-amber cube gently bobs, rotates, and spins 360° on click
    if (cubeRef.current) {
      cubeSpinCurrentRef.current = THREE.MathUtils.damp(
        cubeSpinCurrentRef.current,
        cubeSpinTargetRef.current,
        4.5,
        delta
      );

      const orbitOffset = reducedMotion ? 0 : Math.sin(t * 2.0) * 0.07;
      cubeRef.current.position.y = -0.05 + orbitOffset + jumpOffsetRef.current * 0.65;
      cubeRef.current.position.x = 0.76 + (reducedMotion ? 0 : Math.cos(t * 1.3) * 0.025);
      cubeRef.current.rotation.y = (reducedMotion ? 0.6 : t * 0.7) + cubeSpinCurrentRef.current;
      cubeRef.current.rotation.x = 0.4 + (reducedMotion ? 0 : Math.sin(t * 1.05) * 0.2);

      if (cubeGlowRef.current) {
        cubeGlowRef.current.position.copy(cubeRef.current.position);
      }
    }
  });

  return (
    <group>
      {/* ================================================================= */}
      {/* TWO-TIER MATTE CREAM PEDESTAL (#EFECE4 / #DFD8CA) + PLANTED FEET  */}
      {/* Bottom sits flush on y = -1.15 to meet ContactShadows             */}
      {/* ================================================================= */}
      <group position={[0, -1.03, 0]}>
        {/* Upper Tier (top at -0.92) */}
        <mesh position={[0, 0.055, 0]} receiveShadow>
          <cylinderGeometry args={[0.72, 0.76, 0.11, 64]} />
          <meshPhysicalMaterial
            color="#E8E1D3"
            roughness={0.58}
            metalness={0.02}
            clearcoat={0.1}
          />
        </mesh>
        {/* Lower Tier (bottom at -1.15) */}
        <mesh position={[0, -0.06, 0]} receiveShadow>
          <cylinderGeometry args={[0.9, 0.94, 0.12, 64]} />
          <meshPhysicalMaterial
            color="#DDD5C5"
            roughness={0.64}
            metalness={0.02}
          />
        </mesh>

        {/* Grounded Ceramic Legs & Rounded Boots */}
        {[-0.19, 0.19].map((xPos, idx) => (
          <group key={idx} position={[xPos, 0.17, 0.03]}>
            {/* Leg Pillar */}
            <mesh position={[0, 0.12, -0.02]}>
              <capsuleGeometry args={[0.08, 0.14, 16, 64]} />
              <meshPhysicalMaterial
                color="#EDE7DC"
                roughness={0.42}
                metalness={0.04}
                clearcoat={0.2}
                clearcoatRoughness={0.38}
              />
            </mesh>
            {/* Rounded Boot */}
            <mesh position={[0, -0.01, 0.03]} scale={[1.06, 0.55, 1.3]}>
              <sphereGeometry args={[0.11, 64, 64]} />
              <meshPhysicalMaterial
                color="#EDE7DC"
                roughness={0.42}
                metalness={0.04}
                clearcoat={0.2}
                clearcoatRoughness={0.38}
              />
            </mesh>
            {/* Terracotta Boot Sole */}
            <mesh position={[0, -0.048, 0.03]} scale={[1.02, 0.24, 1.24]}>
              <sphereGeometry args={[0.106, 64, 32]} />
              <meshStandardMaterial color="#D95D39" roughness={0.42} metalness={0.12} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* INTERACTIVE BOT BODY (Gentle Hover + Click Jump/Nod)              */}
      {/* ================================================================= */}
      <group
        ref={botFloatRef}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {/* Floating Status Pill anchored 0.25 units above Helmet Top */}
        {showStatusPill && (
          <Html position={[0, 1.11, 0]} center zIndexRange={[30, 0]}>
            <AnimatePresence mode="wait">
              <motion.button
                key={`${statusText}-${interactCount}`}
                type="button"
                initial={{ opacity: 0, y: 6, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 3, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => {
                  e.stopPropagation();
                  onDismissPill();
                }}
                title="Click to dismiss status"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111111] text-[#F7F3EB] border border-white/15 shadow-[0_12px_28px_-8px_rgba(17,17,17,0.45)] font-mono text-[10px] font-medium uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#E59A38] shadow-[0_0_8px_#E59A38]" />
                <span>{statusText}</span>
              </motion.button>
            </AnimatePresence>
          </Html>
        )}

        {/* LAYER 3: SLEEK CERAMIC TORSO & ARMS */}
        <group ref={torsoRef} position={[0, -0.36, 0]}>
          {/* Dark Brushed-Titanium Neck Ring (#22252A) tightening Head-to-Torso */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.185, 0.215, 0.085, 64]} />
            <meshStandardMaterial color="#22252A" metalness={0.78} roughness={0.28} />
          </mesh>

          {/* Warm Stone-Ivory Ceramic Torso (#EDE7DC) */}
          <RoundedBox args={[0.66, 0.62, 0.5]} radius={0.25} smoothness={16} position={[0, -0.01, 0]}>
            <meshPhysicalMaterial
              color="#EDE7DC"
              roughness={0.42}
              metalness={0.04}
              clearcoat={0.2}
              clearcoatRoughness={0.38}
            />
          </RoundedBox>

          {/* Deeper Terracotta Chest Core (#D95D39) */}
          <RoundedBox args={[0.24, 0.18, 0.075]} radius={0.06} smoothness={12} position={[0, 0.03, 0.23]}>
            <meshStandardMaterial color="#D95D39" roughness={0.35} metalness={0.15} />
          </RoundedBox>
          <mesh position={[0, 0.03, 0.272]}>
            <sphereGeometry args={[0.033, 32, 32]} />
            <meshStandardMaterial
              color="#FFF8EB"
              emissive="#E59A38"
              emissiveIntensity={1.15}
            />
          </mesh>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[-0.39, 0.13, 0]} rotation={[0, 0, 0.22]}>
            <mesh position={[0, -0.145, 0]}>
              <capsuleGeometry args={[0.082, 0.21, 24, 64]} />
              <meshPhysicalMaterial
                color="#EDE7DC"
                roughness={0.42}
                metalness={0.04}
                clearcoat={0.2}
                clearcoatRoughness={0.38}
              />
            </mesh>
            <mesh position={[0, -0.31, 0.02]}>
              <sphereGeometry args={[0.09, 64, 64]} />
              <meshStandardMaterial color="#E59A38" metalness={0.48} roughness={0.26} />
            </mesh>
          </group>

          {/* Right Arm (gesturing gently toward floating Data Cube) */}
          <group ref={rightArmRef} position={[0.39, 0.13, 0.03]} rotation={[-0.32, 0, -0.44]}>
            <mesh position={[0, -0.145, 0]}>
              <capsuleGeometry args={[0.082, 0.21, 24, 64]} />
              <meshPhysicalMaterial
                color="#EDE7DC"
                roughness={0.42}
                metalness={0.04}
                clearcoat={0.2}
                clearcoatRoughness={0.38}
              />
            </mesh>
            <mesh position={[0, -0.31, 0.02]}>
              <sphereGeometry args={[0.09, 64, 64]} />
              <meshStandardMaterial color="#E59A38" metalness={0.48} roughness={0.26} />
            </mesh>
          </group>
        </group>

        {/* LAYER 2: SLEEK HELMET, TERRACOTTA CAP, AMBER EAR-PODS & TALLER VISOR */}
        <group ref={headRef} position={[0, 0.4, 0]}>
          {/* Warm Stone-Ivory Ceramic Helmet (#EDE7DC) */}
          <RoundedBox args={[1.06, 0.88, 0.84]} radius={0.37} smoothness={20}>
            <meshPhysicalMaterial
              color="#EDE7DC"
              roughness={0.42}
              metalness={0.04}
              clearcoat={0.2}
              clearcoatRoughness={0.38}
            />
          </RoundedBox>

          {/* Terracotta Cranial Cap (#D95D39) */}
          <mesh position={[0, 0.24, -0.02]} scale={[1.03, 0.58, 0.89]}>
            <sphereGeometry args={[0.44, 64, 64, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
            <meshStandardMaterial color="#D95D39" roughness={0.35} metalness={0.15} />
          </mesh>

          {/* Brushed Golden-Amber Circular Ear-Pods (#E59A38) */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.54, 0.0, 0]} rotation={[0, 0, side * Math.PI * 0.5]}>
              <mesh position={[0, -0.01, 0]}>
                <cylinderGeometry args={[0.185, 0.195, 0.085, 64]} />
                <meshPhysicalMaterial
                  color="#EDE7DC"
                  roughness={0.42}
                  metalness={0.04}
                  clearcoat={0.2}
                  clearcoatRoughness={0.38}
                />
              </mesh>
              <mesh position={[0, -0.048, 0]}>
                <cylinderGeometry args={[0.132, 0.142, 0.075, 64]} />
                <meshStandardMaterial color="#E59A38" metalness={0.48} roughness={0.26} />
              </mesh>
              <mesh position={[0, -0.082, 0]} scale={[1, 0.42, 1]}>
                <sphereGeometry args={[0.132, 64, 32]} />
                <meshStandardMaterial color="#E59A38" metalness={0.48} roughness={0.26} />
              </mesh>
            </group>
          ))}

          {/* Taller & Softer Superellipse Smoked-Glass Visor (#090B0E) */}
          <RoundedBox args={[0.84, 0.62, 0.14]} radius={0.27} smoothness={20} position={[0, -0.02, 0.355]}>
            <meshPhysicalMaterial
              color="#090B0E"
              roughness={0.07}
              metalness={0.1}
              clearcoat={1.0}
              clearcoatRoughness={0.04}
            />
          </RoundedBox>

          {/* LAYER 1: LARGER CYAN-BLUE EYES & SOFTER SMILE (#7DD3FC, emissiveIntensity 1.8) */}
          <group ref={eyesRef} position={[0, -0.01, 0.43]}>
            {happyEyes ? (
              <>
                <mesh position={[-0.175, 0.04, 0]} geometry={happyEyeArcGeo}>
                  <meshStandardMaterial
                    color="#7DD3FC"
                    emissive="#7DD3FC"
                    emissiveIntensity={1.8}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[0.175, 0.04, 0]} geometry={happyEyeArcGeo}>
                  <meshStandardMaterial
                    color="#7DD3FC"
                    emissive="#7DD3FC"
                    emissiveIntensity={1.8}
                    toneMapped={false}
                  />
                </mesh>
              </>
            ) : (
              <>
                <mesh position={[-0.175, 0.045, 0]}>
                  <capsuleGeometry args={[0.062, 0.05, 16, 32]} />
                  <meshStandardMaterial
                    color="#7DD3FC"
                    emissive="#7DD3FC"
                    emissiveIntensity={1.8}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[0.175, 0.045, 0]}>
                  <capsuleGeometry args={[0.062, 0.05, 16, 32]} />
                  <meshStandardMaterial
                    color="#7DD3FC"
                    emissive="#7DD3FC"
                    emissiveIntensity={1.8}
                    toneMapped={false}
                  />
                </mesh>
              </>
            )}

            {/* Softer Curved 3D Smile */}
            <mesh position={[0, -0.105, 0]} geometry={smileGeo}>
              <meshStandardMaterial
                color="#7DD3FC"
                emissive="#7DD3FC"
                emissiveIntensity={1.8}
                toneMapped={false}
              />
            </mesh>
          </group>

          {/* Glossy Clearcoat Outer Glass Shield + Subtle Diagonal Specular Reflection */}
          <RoundedBox args={[0.85, 0.63, 0.035]} radius={0.27} smoothness={20} position={[0, -0.02, 0.448]}>
            <meshPhysicalMaterial
              color="#090B0E"
              transparent
              opacity={0.16}
              roughness={0.04}
              metalness={0.06}
              clearcoat={1.0}
              clearcoatRoughness={0.03}
              depthWrite={false}
            />
          </RoundedBox>
          <mesh position={[-0.15, 0.11, 0.468]} rotation={[0, 0, -0.58]}>
            <planeGeometry args={[0.38, 0.09]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.08} depthWrite={false} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* FLOATING GOLDEN-AMBER TRANSLUCENT CUBE (#E59A38)                  */}
      {/* ================================================================= */}
      <pointLight
        ref={cubeGlowRef}
        position={[0.76, -0.05, 0.25]}
        color="#E59A38"
        intensity={0.5}
        distance={1.5}
      />
      <RoundedBox
        ref={cubeRef}
        args={[0.23, 0.23, 0.23]}
        radius={0.045}
        smoothness={8}
        position={[0.76, -0.05, 0.25]}
      >
        <meshPhysicalMaterial
          color="#E59A38"
          transmission={0.58}
          thickness={0.55}
          ior={1.48}
          roughness={0.14}
          metalness={0.08}
          clearcoat={1.0}
          emissive="#E59A38"
          emissiveIntensity={0.24}
        />
      </RoundedBox>

      {/* Crisp Warm Contact Shadows grounding Pedestal on #F7F3EB */}
      <ContactShadows
        position={[0, -1.15, 0]}
        opacity={0.42}
        scale={4.5}
        blur={2.2}
        far={2.4}
        color="#2A241D"
      />
    </group>
  );
};

/**
 * Real-time Three.js WebGL Hero AI Companion Bot using @react-three/fiber & @react-three/drei.
 * Tuned studio contrast against the #F7F3EB alabaster background with hierarchical 3D cursor tracking.
 */
export const MultiAgentStoryScene: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [statusIndex, setStatusIndex] = useState(0);
  const [showStatusPill, setShowStatusPill] = useState(false);
  const [interactCount, setInteractCount] = useState(0);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) setWebglReady(false);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setWebglReady(false);
    }
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = stageRef.current?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5;
      const cy = rect ? rect.top + rect.height * 0.42 : window.innerHeight * 0.45;

      const nx = Math.max(
        -1,
        Math.min(1, (e.clientX - cx) / Math.max(window.innerWidth * 0.42, 260))
      );
      const ny = Math.max(
        -1,
        Math.min(1, (e.clientY - cy) / Math.max(window.innerHeight * 0.42, 240))
      );

      pointerRef.current.x = nx;
      pointerRef.current.y = -ny;
    };

    const resetPointer = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', resetPointer);
    window.addEventListener('blur', resetPointer);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', resetPointer);
      window.removeEventListener('blur', resetPointer);
    };
  }, [prefersReducedMotion]);

  const handleBotInteract = () => {
    setInteractCount((prev) => prev + 1);
    setShowStatusPill((prevVisible) => {
      if (prevVisible) {
        setStatusIndex((prevIdx) => (prevIdx + 1) % STATUS_PILLS.length);
      }
      return true;
    });
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full max-w-[360px] sm:max-w-[400px] xl:max-w-[430px] aspect-[10/11] mx-auto select-none"
      aria-label="Interactive 3D WebGL Muse AI companion bot"
    >
      {webglReady ? (
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.16, 4.65], fov: 36 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 0.94;
          }}
          className="w-full h-full"
        >
          {/* Controlled Studio Lighting (prevents overexposure against #F7F3EB) */}
          <ambientLight intensity={0.26} color="#FFF8EB" />
          <directionalLight position={[4.5, 6.0, 5.0]} intensity={1.1} color="#FFF8EB" />
          <directionalLight position={[-4.5, 2.5, -3.5]} intensity={0.8} color="#D95D39" />
          <directionalLight position={[3.0, -1.5, -3.5]} intensity={0.45} color="#E59A38" />

          <StudioEnvErrorBoundary fallback={<ProceduralStudioEnvironment />}>
            <Suspense fallback={<ProceduralStudioEnvironment />}>
              <Environment preset="studio" environmentIntensity={0.45} />
            </Suspense>
          </StudioEnvErrorBoundary>

          <MuseCompanionModel
            pointerRef={pointerRef}
            reducedMotion={prefersReducedMotion}
            statusText={STATUS_PILLS[statusIndex]}
            showStatusPill={showStatusPill}
            interactCount={interactCount}
            onBotInteract={handleBotInteract}
            onDismissPill={() => setShowStatusPill(false)}
          />
        </Canvas>
      ) : (
        <div className="w-full h-full flex items-center justify-center rounded-3xl border border-[#111111]/10 bg-[#EDE7DC]/70 text-xs font-mono text-[#111111]/60">
          3D Stage requires WebGL
        </div>
      )}
    </div>
  );
};
