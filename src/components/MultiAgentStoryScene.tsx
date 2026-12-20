import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import {
  createGlassSheenTexture,
  createMuseVisorGlowMaterial,
  createPorcelainPlinthTexture,
  createRoundedPillGeometry,
  detectSoftwareWebGL,
} from './botProcedural';

export type BotAiState = 'idle' | 'retrieving' | 'streaming' | 'matched';

const FIREFLY_COUNT = 12;
const SPARKLE_COUNT = 10;
const ENERGY_BURST_COUNT = 16;

const BOT_ANIMATION_LABELS = [
  'Jump & Wave',
  '360° Spin',
  'Voice Mode',
  'Crystal Sync',
  'Peek-a-Boo',
  'Zero-G Float',
] as const;

// Module-scope reusable math helpers (zero GC allocations inside useFrame)
const _dummy = new THREE.Object3D();
const _sparkDummy = new THREE.Object3D();
const _energyDummy = new THREE.Object3D();
const _colAmber = new THREE.Color('#E59A38');
const _colCyan = new THREE.Color('#7DD3FC');
const _colRose = new THREE.Color('#FF8C7A');
const _colEmerald = new THREE.Color('#34D399');
const _colHaloWarm = new THREE.Color('#FFA23A');
const _colWork = new THREE.Color();
const _colHaloWork = new THREE.Color();

const ProceduralStudioEnvironment: React.FC = () => (
  <Environment resolution={256} frames={1} environmentIntensity={0.72}>
    <Lightformer
      form="rect"
      intensity={1.95}
      color="#FFF9EE"
      position={[4, 5, 4]}
      scale={[6, 6, 1]}
      target={[0, 0, 0]}
    />
    {/* Crisp warm back-left rim strip for shoulder & helmet silhouette separation */}
    <Lightformer
      form="rect"
      intensity={2.45}
      color="#FFB36B"
      position={[-4.5, 2.8, -4.2]}
      scale={[4.5, 7, 1]}
      target={[0, 0, 0]}
    />
    {/* Golden back-right edge highlight strip */}
    <Lightformer
      form="ring"
      intensity={1.9}
      color="#FFD584"
      position={[4.2, 3.4, -3.8]}
      scale={4.8}
      target={[0, 0, 0]}
    />
    <Lightformer
      form="rect"
      intensity={1.05}
      color="#F5EDE0"
      position={[0, -4, 3]}
      scale={[8, 4, 1]}
      target={[0, 0, 0]}
    />
  </Environment>
);

interface BotSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  stageProximityRef: React.MutableRefObject<number>;
  dragTargetYawRef: React.MutableRefObject<number>;
  isDraggingRef: React.MutableRefObject<boolean>;
  lastPointerMoveTimeRef: React.MutableRefObject<number>;
  suppressClickRef: React.MutableRefObject<boolean>;
  isDraggingState: boolean;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  aiState: BotAiState;
  triggerActionRef?: React.MutableRefObject<(() => void) | null>;
  onAnimationPlay?: (stepIndex: number, label: string) => void;
}

const MuseCompanionModel: React.FC<BotSceneProps> = ({
  pointerRef,
  stageProximityRef,
  dragTargetYawRef,
  isDraggingRef,
  lastPointerMoveTimeRef,
  suppressClickRef,
  isDraggingState,
  reducedMotion,
  isSoftwareGl,
  aiState,
  triggerActionRef,
  onAnimationPlay,
}) => {
  const botFloatRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const leftGlintRef = useRef<THREE.Group>(null);
  const rightGlintRef = useRef<THREE.Group>(null);
  const leftStarRef = useRef<THREE.Mesh>(null);
  const rightStarRef = useRef<THREE.Mesh>(null);
  const leftBlushMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rightBlushMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const chestOrbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const backCoreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pedestalHaloMeshRef = useRef<THREE.Mesh>(null);
  const pedestalHaloMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pedestalAuraMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pedestalLowerMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const earHaloLeftMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const earHaloRightMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Voice equalizer & thinking dot refs
  const eqBarRefs = [
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
  ];
  const thinkDotRefs = [
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
  ];

  // Nested Gyroscopic Crystal Core & Stardust / Energy / Shockwave Burst
  const cubeGroupRef = useRef<THREE.Group>(null);
  const cubeShellRef = useRef<THREE.Mesh>(null);
  const cubeCoreRef = useRef<THREE.Mesh>(null);
  const gyroOuterRef = useRef<THREE.Group>(null);
  const gyroInnerRef = useRef<THREE.Group>(null);
  const cubeHaloRef = useRef<THREE.Mesh>(null);
  const shockRingRef = useRef<THREE.Mesh>(null);
  const shockRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const cubeGlowRef = useRef<THREE.PointLight>(null);
  const cubeMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const cubeCoreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const firefliesRef = useRef<THREE.InstancedMesh>(null);
  const sparklesRef = useRef<THREE.InstancedMesh>(null);
  const energyParticlesRef = useRef<THREE.InstancedMesh>(null);

  type EyeExpression = 'normal' | 'happy' | 'starry' | 'wink' | 'talking' | 'thinking';
  const [expression, setExpression] = useState<EyeExpression>('normal');
  const [hovered, setHovered] = useState(false);
  const [cubeHovered, setCubeHovered] = useState(false);
  const clickMoodCycleRef = useRef(0);

  // Procedural Textures & Shader (cleanly disposed on unmount)
  const plinthTexture = useMemo(() => createPorcelainPlinthTexture(), []);
  const glassSheenTexture = useMemo(() => createGlassSheenTexture(), []);
  const visorGlowMat = useMemo(() => createMuseVisorGlowMaterial(), []);

  // Deterministic firefly orbits
  const fireflyParams = useMemo(
    () =>
      Array.from({ length: FIREFLY_COUNT }, (_, i) => ({
        phase: (i / FIREFLY_COUNT) * Math.PI * 2,
        radius: 0.25 + (i % 3) * 0.06,
        speed: 0.85 + (i % 4) * 0.22,
        yAmp: 0.075 + (i % 3) * 0.035,
        scale: 0.011 + (i % 3) * 0.004,
        isCyan: i % 3 === 0,
      })),
    []
  );

  // Deterministic celebratory sparkle burst params
  const sparkleParams = useMemo(
    () =>
      Array.from({ length: SPARKLE_COUNT }, (_, i) => ({
        angle: (i / SPARKLE_COUNT) * Math.PI * 2 + (i % 2) * 0.2,
        radius: 0.24 + (i % 3) * 0.13,
        height: 0.42 + (i % 4) * 0.15,
        isCyan: i % 2 === 0,
      })),
    []
  );

  // Deterministic gesture energy burst params around the gyro crystal core
  const energyBurstParams = useMemo(
    () =>
      Array.from({ length: ENERGY_BURST_COUNT }, (_, i) => ({
        phi: (i / ENERGY_BURST_COUNT) * Math.PI * 2,
        theta: ((i % 4) - 1.5) * 0.48,
        speed: 1.2 + (i % 3) * 0.35,
        maxRadius: 0.36 + (i % 3) * 0.09,
        phaseOffset: (i / ENERGY_BURST_COUNT),
        isCyan: i % 2 === 1,
      })),
    []
  );

  type AutonomousMood =
    | 'idle_rest'
    | 'look_left_curious'
    | 'inspect_crystal'
    | 'stretch_hop'
    | 'look_around'
    | 'playful_sway'
    | 'giggle_nod'
    | 'stargaze_wonder'
    | 'balance_hover';

  // Kinematics & Interactive Choreography Refs
  const happyTimerRef = useRef<number | null>(null);
  const nodTimerRef = useRef<number>(0);
  const waveTimerRef = useRef<number>(0);
  const cubeInspectTimerRef = useRef<number>(0);
  const crystalSaluteTimerRef = useRef<number>(0);
  const sparkBurstRef = useRef<number>(0);
  const energyBurstRef = useRef<number>(0);
  const shockwaveRef = useRef<number>(0);
  const jumpOffsetRef = useRef(0);
  const jumpVelocityRef = useRef(0);
  const squashYRef = useRef(1);
  const dragYawRef = useRef(0);
  const dragVelRef = useRef(0);
  const cubeSpinTargetRef = useRef(0);
  const cubeSpinCurrentRef = useRef(0);
  const hoverSmoothRef = useRef(0);
  const proximitySmoothRef = useRef(0);
  const activitySmoothRef = useRef(0.1);
  const hoverInviteArmedRef = useRef(true);
  const lastHoverInviteAtRef = useRef(-10);
  const hoverInviteCountRef = useRef(0);

  // Autonomous Living Choreography State (zero GC in useFrame)
  const choreoRef = useRef({
    mood: 'idle_rest' as AutonomousMood,
    moodElapsed: 0,
    moodDuration: 1.05,
    sequenceIndex: 0,
    blinkNextAt: 2.7,
    blinkEndAt: 2.88,
    blinkPendingSecond: false,
    winkNextAt: 8.4,
    winkEndAt: 8.88,
    eyeDartElapsed: 0,
    eyeDartNext: 1.4,
    eyeDartX: 0.08,
    eyeDartY: 0.03,
    levitateTimer: 0,
    peekabooTimer: 0,
    spinCurrent: 0,
    spinTarget: 0,
    pointerWeight: 1,
    // Smoothly damped pose blend channels
    headYaw: 0,
    headPitch: 0,
    headTilt: 0,
    torsoYaw: 0,
    torsoPitch: 0,
    torsoRoll: 0,
    leftArmX: 0,
    leftArmZ: 0,
    rightArmX: 0,
    rightArmZ: 0,
    leftLegX: 0,
    rightLegX: 0,
    legSplay: 0,
    hoverLift: 0,
    eyeBiasX: 0,
    eyeBiasY: 0,
    eyeSquint: 1,
  });

  // Smooth 3D arched happy-eye geometry (^ ^) for click/match reaction
  const happyEyeArcGeo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.086, -0.022, 0),
      new THREE.Vector3(0, 0.068, 0),
      new THREE.Vector3(0.086, -0.022, 0)
    );
    return new THREE.TubeGeometry(curve, 32, 0.022, 16, false);
  }, []);

  // Crisp beveled 3D 4-point star eye geometry for starry delight expression
  const starEyeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outer = 0.086;
    const inner = 0.029;
    const spikes = 4;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.007,
      bevelSegments: 3,
    });
    geo.center();
    return geo;
  }, []);

  // Soft cute curved 3D smile geometry
  const smileGeo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.095, 0.014, 0),
      new THREE.Vector3(0, -0.042, 0),
      new THREE.Vector3(0.095, 0.014, 0)
    );
    return new THREE.TubeGeometry(curve, 40, 0.016, 16, false);
  }, []);

  // Precision chamfered rounded-pill geometries (eliminates RoundedBox bevel artifacts)
  const visorBezelGeo = useMemo(
    () => createRoundedPillGeometry(0.82, 0.57, 0.255, 0.14, 0.028, 0.028, 6),
    []
  );
  const oledScreenGeo = useMemo(
    () => createRoundedPillGeometry(0.79, 0.54, 0.24, 0.14, 0.014, 0.014, 4),
    []
  );
  const visorLensGeo = useMemo(
    () => createRoundedPillGeometry(0.79, 0.54, 0.24, 0.004, 0.016, 0.016, 6),
    []
  );
  const chestBadgeGeo = useMemo(
    () => createRoundedPillGeometry(0.175, 0.125, 0.056, 0.04, 0.016, 0.016, 4),
    []
  );
  const backCharmGeo = useMemo(
    () => createRoundedPillGeometry(0.12, 0.09, 0.042, 0.024, 0.012, 0.012, 4),
    []
  );

  useEffect(() => {
    document.body.style.cursor = isDraggingState
      ? 'grabbing'
      : hovered || cubeHovered
      ? 'pointer'
      : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, cubeHovered, isDraggingState]);

  // Brief welcome greeting wave shortly after mount so visitors notice the bot is alive & responsive
  useEffect(() => {
    if (reducedMotion) return;
    const greetTimer = window.setTimeout(() => {
      waveTimerRef.current = 1.25;
      nodTimerRef.current = 0.45;
      triggerExpression('happy', 1150);
    }, 680);
    return () => {
      window.clearTimeout(greetTimer);
    };
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      happyEyeArcGeo.dispose();
      starEyeGeo.dispose();
      smileGeo.dispose();
      visorBezelGeo.dispose();
      oledScreenGeo.dispose();
      visorLensGeo.dispose();
      chestBadgeGeo.dispose();
      backCharmGeo.dispose();
      plinthTexture.dispose();
      glassSheenTexture.dispose();
      visorGlowMat.dispose();
      if (happyTimerRef.current !== null) {
        window.clearTimeout(happyTimerRef.current);
      }
    };
  }, [
    happyEyeArcGeo,
    starEyeGeo,
    smileGeo,
    visorBezelGeo,
    oledScreenGeo,
    visorLensGeo,
    chestBadgeGeo,
    backCharmGeo,
    plinthTexture,
    glassSheenTexture,
    visorGlowMat,
  ]);

  const triggerExpression = (nextMood: EyeExpression, durationMs: number) => {
    setExpression(nextMood);
    if (happyTimerRef.current !== null) {
      window.clearTimeout(happyTimerRef.current);
    }
    happyTimerRef.current = window.setTimeout(() => {
      setExpression('normal');
    }, durationMs);
  };

  // Brief celebratory reaction when Role-Fit Matcher completes
  useEffect(() => {
    if (aiState === 'matched' && !reducedMotion) {
      sparkBurstRef.current = 1.0;
      nodTimerRef.current = 0.55;
      cubeSpinTargetRef.current += Math.PI * 2;
      triggerExpression('happy', 1600);
    }
  }, [aiState, reducedMotion]);

  // Seed instance colors once
  useEffect(() => {
    if (firefliesRef.current) {
      fireflyParams.forEach((f, i) => {
        firefliesRef.current?.setColorAt(i, f.isCyan ? _colCyan : _colAmber);
      });
      if (firefliesRef.current.instanceColor) {
        firefliesRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (sparklesRef.current) {
      sparkleParams.forEach((s, i) => {
        sparklesRef.current?.setColorAt(i, s.isCyan ? _colCyan : _colAmber);
      });
      if (sparklesRef.current.instanceColor) {
        sparklesRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (energyParticlesRef.current) {
      energyBurstParams.forEach((p, i) => {
        energyParticlesRef.current?.setColorAt(i, p.isCyan ? _colCyan : _colAmber);
      });
      if (energyParticlesRef.current.instanceColor) {
        energyParticlesRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [fireflyParams, sparkleParams, energyBurstParams]);

  const triggerBotAnimation = useCallback(() => {
    const step = clickMoodCycleRef.current % 6;
    clickMoodCycleRef.current += 1;

    nodTimerRef.current = 0.65;
    sparkBurstRef.current = 1.0;
    energyBurstRef.current = 1.0;
    cubeSpinTargetRef.current += Math.PI * 2;
    choreoRef.current.mood = 'idle_rest';
    choreoRef.current.moodElapsed = 0;
    choreoRef.current.moodDuration = 2.1;

    if (step === 0) {
      // Stage 1: Cheerful Jump + Wave
      jumpVelocityRef.current = 2.35;
      squashYRef.current = 0.88;
      waveTimerRef.current = 1.45;
      triggerExpression('happy', 1550);
    } else if (step === 1) {
      // Stage 2: Joyful 360 Pirouette Spin + Starry Eyes
      jumpVelocityRef.current = 1.95;
      squashYRef.current = 0.89;
      choreoRef.current.spinTarget += Math.PI * 2;
      waveTimerRef.current = 0.85;
      triggerExpression('starry', 1700);
    } else if (step === 2) {
      // Stage 3: Talking Voice-Equalizer + Conversational Hand Gestures
      jumpVelocityRef.current = 0.72;
      squashYRef.current = 0.96;
      waveTimerRef.current = 0.35;
      triggerExpression('talking', 1950);
    } else if (step === 3) {
      // Stage 4: Crystal Power Sync + Cyan Shockwave
      cubeInspectTimerRef.current = 1.85;
      crystalSaluteTimerRef.current = 1.35;
      shockwaveRef.current = 0.95;
      cubeSpinTargetRef.current += Math.PI * 2;
      triggerExpression('thinking', 2100);
    } else if (step === 4) {
      // Stage 5: Playful Shy Peek-a-Boo Wink
      choreoRef.current.peekabooTimer = 1.45;
      nodTimerRef.current = 0.4;
      triggerExpression('wink', 1500);
    } else {
      // Stage 6: Zero-G Levitation Float + Wonder Gaze
      choreoRef.current.levitateTimer = 1.85;
      shockwaveRef.current = 0.65;
      triggerExpression('starry', 1850);
    }

    onAnimationPlay?.(step, BOT_ANIMATION_LABELS[step]);
  }, [onAnimationPlay, triggerExpression]);

  useEffect(() => {
    if (!triggerActionRef) return;
    triggerActionRef.current = triggerBotAnimation;
    return () => {
      triggerActionRef.current = null;
    };
  }, [triggerActionRef, triggerBotAnimation]);

  const handleBotClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (suppressClickRef.current) return;
    triggerBotAnimation();
  };

  const handleCubeClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (suppressClickRef.current) return;

    cubeSpinTargetRef.current += Math.PI * 5;
    sparkBurstRef.current = 1.0;
    energyBurstRef.current = 1.0;
    shockwaveRef.current = 1.0;
    cubeInspectTimerRef.current = 1.85;
    crystalSaluteTimerRef.current = 1.55;
    nodTimerRef.current = 0.45;
    triggerExpression('wink', 1350);
  };

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const ch = choreoRef.current;

    const isRetrieving = aiState === 'retrieving' || expression === 'thinking';
    const isStreaming = aiState === 'streaming' || expression === 'talking';
    const isThinking = isRetrieving || isStreaming;
    const isMatched = aiState === 'matched' || expression === 'starry';
    const isSpecialEyes = expression === 'happy' || expression === 'starry';

    // Pointer activity tracking: gracefully relax parked cursor weight so autonomous life shines
    const msSinceMouse =
      typeof performance !== 'undefined' ? performance.now() - lastPointerMoveTimeRef.current : 0;
    const isPointerActive = !reducedMotion && !isDraggingRef.current && msSinceMouse < 1850;
    ch.pointerWeight = THREE.MathUtils.damp(
      ch.pointerWeight,
      reducedMotion ? 0 : isPointerActive ? 1.0 : 0.14,
      isPointerActive ? 9.0 : 1.6,
      delta
    );

    // Autonomous Multi-Behavior Choreography Scheduler (8 varied moves, never repeating the same pose)
    const canRunIdleChoreo =
      !reducedMotion &&
      !isDraggingRef.current &&
      aiState === 'idle' &&
      expression === 'normal' &&
      !hovered &&
      !cubeHovered &&
      cubeInspectTimerRef.current <= 0 &&
      ch.levitateTimer <= 0 &&
      ch.peekabooTimer <= 0 &&
      waveTimerRef.current <= 0 &&
      msSinceMouse > 1500;

    if (canRunIdleChoreo) {
      ch.moodElapsed += delta;
      if (ch.moodElapsed >= ch.moodDuration) {
        ch.moodElapsed = 0;
        if (ch.mood !== 'idle_rest') {
          // Brief relaxed breathing beat between expressive movements
          ch.mood = 'idle_rest';
          ch.moodDuration = 1.15 + ((ch.sequenceIndex * 0.43) % 1.1);
        } else {
          const IDLE_CHOREO_ORDER: AutonomousMood[] = [
            'look_left_curious',
            'inspect_crystal',
            'playful_sway',
            'stargaze_wonder',
            'giggle_nod',
            'balance_hover',
            'look_around',
            'stretch_hop',
          ];
          const nextMood = IDLE_CHOREO_ORDER[ch.sequenceIndex % IDLE_CHOREO_ORDER.length];
          ch.sequenceIndex += 1;
          ch.mood = nextMood;
          ch.moodDuration =
            nextMood === 'look_around'
              ? 2.85
              : nextMood === 'playful_sway' || nextMood === 'balance_hover'
              ? 2.55
              : nextMood === 'stretch_hop' || nextMood === 'giggle_nod'
              ? 1.75
              : 2.25;
        }
      }
    } else if (isPointerActive || isDraggingRef.current || aiState !== 'idle') {
      ch.mood = 'idle_rest';
      ch.moodElapsed = 0;
      ch.moodDuration = 1.3;
    }

    const moodProgress =
      ch.moodDuration > 0 ? Math.min(1, ch.moodElapsed / ch.moodDuration) : 0;
    // Smooth bell-shaped envelope (ease in & ease out cleanly with zero snap)
    const moodEnvelope =
      ch.mood === 'idle_rest' ? 0 : Math.sin(moodProgress * Math.PI);

    // Subtle micro-saccade eye darts even while resting (eyes lead head!)
    if (!reducedMotion) {
      ch.eyeDartElapsed += delta;
      if (ch.eyeDartElapsed >= ch.eyeDartNext) {
        ch.eyeDartElapsed = 0;
        ch.eyeDartNext = 1.3 + ((t * 1.37) % 1.6);
        ch.eyeDartX = Math.sin(t * 2.91) * 0.16;
        ch.eyeDartY = Math.cos(t * 2.13) * 0.08;
      }
    }

    const isAutonomousCrystalInspect = ch.mood === 'inspect_crystal' && moodEnvelope > 0.15;
    const isCuriousScan =
      !reducedMotion && (cubeHovered || cubeInspectTimerRef.current > 0 || isAutonomousCrystalInspect);

    const hoverTarget = hovered || cubeHovered || isDraggingRef.current ? 1 : 0;
    hoverSmoothRef.current = THREE.MathUtils.damp(hoverSmoothRef.current, hoverTarget, 8, delta);

    const pointerNearScore = Math.max(stageProximityRef.current, hovered || cubeHovered ? 1 : 0);
    if (!reducedMotion && !isDraggingRef.current) {
      if (pointerNearScore < 0.25 && !hovered && !cubeHovered) {
        hoverInviteArmedRef.current = true;
      } else if (
        hoverInviteArmedRef.current &&
        pointerNearScore > 0.65 &&
        t - lastHoverInviteAtRef.current > 2.6 &&
        aiState === 'idle' &&
        expression === 'normal' &&
        jumpOffsetRef.current <= 0.01
      ) {
        hoverInviteArmedRef.current = false;
        lastHoverInviteAtRef.current = t;
        hoverInviteCountRef.current += 1;

        // Playful perk-up bounce + sparkle pop to visually invite a click
        jumpVelocityRef.current = Math.max(jumpVelocityRef.current, 1.15);
        squashYRef.current = 0.92;
        nodTimerRef.current = Math.max(nodTimerRef.current, 0.42);
        sparkBurstRef.current = Math.max(sparkBurstRef.current, 0.62);
        energyBurstRef.current = Math.max(energyBurstRef.current, 0.65);

        if (hoverInviteCountRef.current % 2 === 1) {
          triggerExpression('starry', 760);
        } else {
          triggerExpression('wink', 680);
        }
      }
    }

    const proximityTarget = reducedMotion
      ? 0
      : Math.max(stageProximityRef.current, hoverTarget, sparkBurstRef.current);
    proximitySmoothRef.current = THREE.MathUtils.damp(
      proximitySmoothRef.current,
      proximityTarget,
      6.0,
      delta
    );

    const targetActivity = isStreaming
      ? 1.0
      : isRetrieving || isCuriousScan
      ? 0.82
      : isMatched || ch.levitateTimer > 0
      ? 0.72
      : 0.1 + hoverSmoothRef.current * 0.22 + moodEnvelope * 0.18;
    activitySmoothRef.current = THREE.MathUtils.damp(
      activitySmoothRef.current,
      targetActivity,
      5,
      delta
    );

    // Update dreamy visor shader uniforms
    visorGlowMat.uniforms.uTime.value = reducedMotion ? 0 : t;
    visorGlowMat.uniforms.uActivity.value = activitySmoothRef.current;
    visorGlowMat.uniforms.uHover.value = hoverSmoothRef.current;

    const rawPtrX = reducedMotion
      ? 0
      : pointerRef.current.x !== 0 || pointerRef.current.y !== 0
      ? pointerRef.current.x
      : state.pointer.x;
    const rawPtrY = reducedMotion
      ? 0
      : pointerRef.current.x !== 0 || pointerRef.current.y !== 0
      ? pointerRef.current.y
      : state.pointer.y;
    const targetX = rawPtrX * ch.pointerWeight;
    const targetY = rawPtrY * ch.pointerWeight;

    // Bouncy jump physics + Disney-style subtle squash & stretch
    if (jumpOffsetRef.current > 0 || jumpVelocityRef.current !== 0) {
      jumpVelocityRef.current -= 14.2 * delta;
      jumpOffsetRef.current += jumpVelocityRef.current * delta;
      if (jumpOffsetRef.current <= 0) {
        jumpOffsetRef.current = 0;
        if (Math.abs(jumpVelocityRef.current) > 0.45) {
          squashYRef.current = 0.92;
          jumpVelocityRef.current = -jumpVelocityRef.current * 0.34;
        } else {
          jumpVelocityRef.current = 0;
        }
      }
    }

    const stretchPulse =
      ch.mood === 'stretch_hop' ? Math.sin(moodProgress * Math.PI * 2) * 0.045 : 0;
    const targetSquashY =
      jumpOffsetRef.current > 0.04
        ? 1 + Math.min(0.08, jumpOffsetRef.current * 0.25)
        : 1 + stretchPulse;
    squashYRef.current = THREE.MathUtils.damp(squashYRef.current, targetSquashY, 14, delta);

    // Joyful nod offset
    let nodPitch = 0;
    if (nodTimerRef.current > 0) {
      nodTimerRef.current = Math.max(0, nodTimerRef.current - delta);
      const progress = 1 - nodTimerRef.current / 0.65;
      nodPitch = Math.sin(progress * Math.PI * 2) * 0.19;
    }

    if (waveTimerRef.current > 0) {
      waveTimerRef.current = Math.max(0, waveTimerRef.current - delta);
    }
    if (cubeInspectTimerRef.current > 0) {
      cubeInspectTimerRef.current = Math.max(0, cubeInspectTimerRef.current - delta);
    }
    if (crystalSaluteTimerRef.current > 0) {
      crystalSaluteTimerRef.current = Math.max(0, crystalSaluteTimerRef.current - delta);
    }
    if (ch.levitateTimer > 0) {
      ch.levitateTimer = Math.max(0, ch.levitateTimer - delta);
    }
    if (ch.peekabooTimer > 0) {
      ch.peekabooTimer = Math.max(0, ch.peekabooTimer - delta);
    }

    // Compute target choreography offsets for the active autonomous mood
    let mHeadYaw = 0;
    let mHeadPitch = 0;
    let mHeadTilt = 0;
    let mTorsoYaw = 0;
    let mTorsoPitch = 0;
    let mTorsoRoll = 0;
    let mLeftArmX = 0;
    let mLeftArmZ = 0;
    let mRightArmX = 0;
    let mRightArmZ = 0;
    let mLeftLegX = 0;
    let mRightLegX = 0;
    let mLegSplay = 0;
    let mHoverLift = 0;
    let mEyeBiasX = ch.eyeDartX * 0.35;
    let mEyeBiasY = ch.eyeDartY * 0.35;
    let mEyeSquint = 1.0;

    if (!reducedMotion) {
      switch (ch.mood) {
        case 'look_left_curious': {
          mHeadYaw = -0.38 * moodEnvelope;
          mHeadPitch = -0.09 * moodEnvelope;
          mHeadTilt = 0.17 * moodEnvelope;
          mTorsoYaw = -0.14 * moodEnvelope;
          mTorsoRoll = 0.055 * moodEnvelope;
          mLeftArmX = -0.22 * moodEnvelope;
          mLeftArmZ = 0.18 * moodEnvelope;
          mRightLegX = 0.07 * moodEnvelope;
          mEyeBiasX = -0.32 * moodEnvelope;
          mEyeBiasY = 0.12 * moodEnvelope;
          mEyeSquint = 1.08;
          break;
        }
        case 'inspect_crystal': {
          mHeadYaw = 0.44 * moodEnvelope;
          mHeadPitch = 0.08 * moodEnvelope;
          mHeadTilt = -0.15 * moodEnvelope;
          mTorsoYaw = 0.18 * moodEnvelope;
          mTorsoPitch = 0.05 * moodEnvelope;
          mRightArmX = -0.58 * moodEnvelope;
          mRightArmZ = -0.24 * moodEnvelope;
          mLeftArmX = 0.1 * moodEnvelope;
          mEyeBiasX = 0.48 * moodEnvelope;
          mEyeBiasY = -0.1 * moodEnvelope;
          mEyeSquint = 0.78;
          break;
        }
        case 'stretch_hop': {
          const arc = Math.sin(moodProgress * Math.PI);
          mHoverLift = 0.068 * arc;
          mHeadPitch = -0.14 * arc;
          mHeadTilt = Math.sin(moodProgress * Math.PI * 2) * 0.08;
          mLeftArmX = -0.82 * arc;
          mLeftArmZ = 0.42 * arc;
          mRightArmX = -0.82 * arc;
          mRightArmZ = -0.42 * arc;
          mLeftLegX = 0.22 * arc;
          mRightLegX = 0.22 * arc;
          mLegSplay = 0.06 * arc;
          mEyeBiasY = 0.14 * arc;
          mEyeSquint = 0.72;
          break;
        }
        case 'look_around': {
          const scanWave = Math.sin(moodProgress * Math.PI * 2.5);
          const scanVertical = Math.cos(moodProgress * Math.PI * 2);
          mHeadYaw = scanWave * 0.42 * moodEnvelope;
          mHeadPitch = -0.08 * scanVertical * moodEnvelope;
          mHeadTilt = -scanWave * 0.13 * moodEnvelope;
          mTorsoYaw = scanWave * 0.14 * moodEnvelope;
          mLeftArmX = -scanWave * 0.14 * moodEnvelope;
          mRightArmX = scanWave * 0.14 * moodEnvelope;
          mEyeBiasX = scanWave * 0.42 * moodEnvelope;
          mEyeBiasY = scanVertical * 0.16 * moodEnvelope;
          break;
        }
        case 'playful_sway': {
          const dance = Math.sin(moodProgress * Math.PI * 4);
          mTorsoRoll = dance * 0.11 * moodEnvelope;
          mTorsoYaw = dance * 0.16 * moodEnvelope;
          mHeadTilt = -dance * 0.14 * moodEnvelope;
          mHeadYaw = dance * 0.14 * moodEnvelope;
          mLeftArmX = -0.25 + dance * 0.36 * moodEnvelope;
          mLeftArmZ = 0.24 * moodEnvelope;
          mRightArmX = -0.25 - dance * 0.36 * moodEnvelope;
          mRightArmZ = -0.24 * moodEnvelope;
          mLeftLegX = Math.max(0, dance) * 0.18 * moodEnvelope;
          mRightLegX = Math.max(0, -dance) * 0.18 * moodEnvelope;
          mHoverLift = Math.abs(dance) * 0.025 * moodEnvelope;
          mEyeSquint = 0.85;
          break;
        }
        case 'giggle_nod': {
          const giggle = Math.sin(moodProgress * Math.PI * 4);
          mHeadPitch = giggle * 0.18 * moodEnvelope;
          mHeadTilt = 0.1 * moodEnvelope;
          mHoverLift = Math.abs(giggle) * 0.032 * moodEnvelope;
          mLeftArmX = -0.32 * moodEnvelope;
          mLeftArmZ = 0.12 * moodEnvelope;
          mRightArmX = -0.32 * moodEnvelope;
          mRightArmZ = -0.12 * moodEnvelope;
          mEyeSquint = 0.65;
          break;
        }
        case 'stargaze_wonder': {
          mHeadPitch = -0.22 * moodEnvelope;
          mHeadYaw = 0.18 * moodEnvelope;
          mHeadTilt = -0.11 * moodEnvelope;
          mTorsoPitch = -0.07 * moodEnvelope;
          mLeftArmX = -0.15 * moodEnvelope;
          mRightArmX = -0.38 * moodEnvelope;
          mEyeBiasX = 0.22 * moodEnvelope;
          mEyeBiasY = 0.28 * moodEnvelope;
          mEyeSquint = 1.12;
          break;
        }
        case 'balance_hover': {
          mHoverLift = 0.095 * moodEnvelope;
          mTorsoPitch = 0.07 * moodEnvelope;
          mTorsoRoll = Math.sin(moodProgress * Math.PI * 2) * 0.07;
          mHeadPitch = -0.06 * moodEnvelope;
          mHeadTilt = -Math.sin(moodProgress * Math.PI * 2) * 0.11;
          mLeftArmZ = 0.44 * moodEnvelope;
          mRightArmZ = -0.44 * moodEnvelope;
          mLeftArmX = -0.18 * moodEnvelope;
          mRightArmX = -0.18 * moodEnvelope;
          mLeftLegX = 0.26 * moodEnvelope + Math.sin(t * 5.0) * 0.08 * moodEnvelope;
          mRightLegX = 0.26 * moodEnvelope - Math.sin(t * 5.0) * 0.08 * moodEnvelope;
          mLegSplay = 0.07 * moodEnvelope;
          break;
        }
        default:
          break;
      }

      // Override with playful click stunts when triggered
      if (ch.levitateTimer > 0) {
        const levEnv = Math.sin((1 - ch.levitateTimer / 1.85) * Math.PI);
        mHoverLift += 0.135 * levEnv;
        mLeftArmZ += 0.48 * levEnv;
        mRightArmZ -= 0.48 * levEnv;
        mLeftLegX += 0.34 * levEnv + Math.sin(t * 6.5) * 0.11 * levEnv;
        mRightLegX += 0.34 * levEnv - Math.sin(t * 6.5) * 0.11 * levEnv;
        mHeadTilt += Math.sin(t * 3.1) * 0.14 * levEnv;
        mHeadPitch -= 0.12 * levEnv;
      }

      if (ch.peekabooTimer > 0) {
        const peekEnv = Math.sin((1 - ch.peekabooTimer / 1.45) * Math.PI);
        mHeadYaw -= 0.24 * peekEnv;
        mHeadTilt += 0.2 * peekEnv;
        mTorsoRoll += 0.07 * peekEnv;
        mLeftArmX -= 0.85 * peekEnv;
        mLeftArmZ -= 0.16 * peekEnv;
        mRightArmX -= 0.24 * peekEnv;
      }
    }

    // Smoothly blend pose channels (prevents sudden jumps between moves)
    ch.headYaw = THREE.MathUtils.damp(ch.headYaw, mHeadYaw, 5.5, delta);
    ch.headPitch = THREE.MathUtils.damp(ch.headPitch, mHeadPitch, 5.5, delta);
    ch.headTilt = THREE.MathUtils.damp(ch.headTilt, mHeadTilt, 5.5, delta);
    ch.torsoYaw = THREE.MathUtils.damp(ch.torsoYaw, mTorsoYaw, 4.8, delta);
    ch.torsoPitch = THREE.MathUtils.damp(ch.torsoPitch, mTorsoPitch, 4.8, delta);
    ch.torsoRoll = THREE.MathUtils.damp(ch.torsoRoll, mTorsoRoll, 4.8, delta);
    ch.leftArmX = THREE.MathUtils.damp(ch.leftArmX, mLeftArmX, 6.2, delta);
    ch.leftArmZ = THREE.MathUtils.damp(ch.leftArmZ, mLeftArmZ, 6.2, delta);
    ch.rightArmX = THREE.MathUtils.damp(ch.rightArmX, mRightArmX, 6.2, delta);
    ch.rightArmZ = THREE.MathUtils.damp(ch.rightArmZ, mRightArmZ, 6.2, delta);
    ch.leftLegX = THREE.MathUtils.damp(ch.leftLegX, mLeftLegX, 6.5, delta);
    ch.rightLegX = THREE.MathUtils.damp(ch.rightLegX, mRightLegX, 6.5, delta);
    ch.legSplay = THREE.MathUtils.damp(ch.legSplay, mLegSplay, 6.0, delta);
    ch.hoverLift = THREE.MathUtils.damp(ch.hoverLift, mHoverLift, 5.0, delta);
    ch.eyeBiasX = THREE.MathUtils.damp(ch.eyeBiasX, mEyeBiasX, 11.0, delta);
    ch.eyeBiasY = THREE.MathUtils.damp(ch.eyeBiasY, mEyeBiasY, 11.0, delta);
    ch.eyeSquint = THREE.MathUtils.damp(ch.eyeSquint, mEyeSquint, 9.0, delta);

    // Multi-frequency harmonic breathing + celebratory pirouette spin + drag-to-turn spring
    const harmonicBreath = reducedMotion
      ? 0
      : Math.sin(t * (isStreaming ? 3.0 : 1.55)) * 0.022 +
        Math.sin(t * 2.43 + 1.1) * 0.008;
    const idleHover = reducedMotion ? 0 : 0.024 + harmonicBreath + ch.hoverLift;

    ch.spinCurrent = THREE.MathUtils.damp(ch.spinCurrent, ch.spinTarget, 6.5, delta);

    const targetYaw = isDraggingRef.current ? dragTargetYawRef.current : 0;
    const stiffness = isDraggingRef.current ? 190 : 108;
    const damping = isDraggingRef.current ? 24 : 15;
    const force = -stiffness * (dragYawRef.current - targetYaw);
    const dampForce = -damping * dragVelRef.current;
    dragVelRef.current += (force + dampForce) * delta;
    dragYawRef.current += dragVelRef.current * delta;

    if (botFloatRef.current) {
      botFloatRef.current.position.y = idleHover + jumpOffsetRef.current;
      botFloatRef.current.rotation.y = reducedMotion ? 0 : dragYawRef.current + ch.spinCurrent;

      const sy = reducedMotion ? 1 : squashYRef.current;
      const sxz = 1 / Math.sqrt(sy);
      botFloatRef.current.scale.set(sxz, sy, sxz);
    }

    // Torso smooth follow-through + subtle multi-frequency organic sway
    const subtleTorsoTwist = reducedMotion ? 0 : Math.sin(t * 0.78) * 0.045 + Math.cos(t * 1.31) * 0.025;
    const subtleTorsoRoll = reducedMotion ? 0 : Math.sin(t * 0.92 + 0.6) * 0.024;
    const torsoPitchTarget = -targetY * 0.08 + ch.torsoPitch;
    if (torsoRef.current) {
      torsoRef.current.rotation.y = THREE.MathUtils.damp(
        torsoRef.current.rotation.y,
        targetX * 0.18 + (isCuriousScan && !isAutonomousCrystalInspect ? 0.12 : 0) + ch.torsoYaw + subtleTorsoTwist,
        3.8,
        delta
      );
      torsoRef.current.rotation.x = THREE.MathUtils.damp(
        torsoRef.current.rotation.x,
        torsoPitchTarget,
        3.8,
        delta
      );
      torsoRef.current.rotation.z = THREE.MathUtils.damp(
        torsoRef.current.rotation.z,
        -targetX * 0.04 + hoverSmoothRef.current * 0.025 + ch.torsoRoll + subtleTorsoRoll,
        4.4,
        delta
      );
    }

    // Articulated Legs: weighted stance, alternating idle toe-shift, smooth tuck & playful dangle
    if (leftLegRef.current && rightLegRef.current) {
      const airLift = Math.max(0, idleHover + jumpOffsetRef.current - 0.01);
      const jumpTuck = Math.min(0.46, jumpOffsetRef.current * 1.45);
      const hoverDangle = Math.min(0.14, airLift * 1.5);
      const swayCycle = reducedMotion ? 0 : Math.sin(t * 2.1) * Math.min(0.06, airLift * 0.85);
      const kickPulse = waveTimerRef.current > 0 && !reducedMotion ? Math.sin(t * 14.0) * 0.1 : 0;

      leftLegRef.current.rotation.x = THREE.MathUtils.damp(
        leftLegRef.current.rotation.x,
        -torsoPitchTarget * 0.45 + hoverDangle + jumpTuck + swayCycle + kickPulse + ch.leftLegX,
        8.5,
        delta
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.damp(
        rightLegRef.current.rotation.x,
        -torsoPitchTarget * 0.45 + hoverDangle + jumpTuck * 0.88 - swayCycle - kickPulse * 0.8 + ch.rightLegX,
        8.5,
        delta
      );

      const splayOut = 0.03 + Math.min(0.11, jumpOffsetRef.current * 0.34) + ch.legSplay;
      leftLegRef.current.rotation.z = THREE.MathUtils.damp(leftLegRef.current.rotation.z, -splayOut, 7.0, delta);
      rightLegRef.current.rotation.z = THREE.MathUtils.damp(rightLegRef.current.rotation.z, splayOut, 7.0, delta);
    }

    // Dynamic state glow for chest jewel, back power core, ear halos & pedestal halo
    _colWork.copy(_colAmber);
    if (isThinking) {
      _colWork.lerp(_colCyan, 0.85);
    } else if (isCuriousScan) {
      _colWork.lerp(_colCyan, 0.45);
    } else if (isMatched) {
      _colWork.lerp(_colEmerald, 0.65);
    }

    if (chestOrbMatRef.current) {
      const orbPulseRate = isThinking ? 6.2 : isCuriousScan ? 4.8 : 2.2;
      const orbBase = isThinking ? 1.85 : isCuriousScan ? 1.55 : 1.1;
      chestOrbMatRef.current.emissive.copy(_colWork);
      chestOrbMatRef.current.emissiveIntensity =
        orbBase + (reducedMotion ? 0 : Math.sin(t * orbPulseRate) * (isCuriousScan ? 0.42 : 0.22));
    }
    if (backCoreMatRef.current) {
      backCoreMatRef.current.emissive.copy(_colWork);
      backCoreMatRef.current.emissiveIntensity =
        0.55 + hoverSmoothRef.current * 0.3 + (isThinking ? 0.6 : 0);
    }
    const prox = proximitySmoothRef.current;
    _colHaloWork.copy(_colWork).lerp(_colHaloWarm, prox * 0.72);
    if (pedestalHaloMatRef.current) {
      pedestalHaloMatRef.current.color.copy(_colHaloWork);
      pedestalHaloMatRef.current.emissive.copy(_colHaloWork);
      pedestalHaloMatRef.current.emissiveIntensity =
        0.44 + prox * 1.42 + hoverSmoothRef.current * 0.25 + (isThinking ? 0.55 : 0);
    }
    if (pedestalHaloMeshRef.current) {
      const haloScale = 1 + prox * 0.016;
      pedestalHaloMeshRef.current.scale.set(haloScale, haloScale, 1);
    }
    if (pedestalAuraMatRef.current) {
      pedestalAuraMatRef.current.color.copy(_colHaloWork);
      pedestalAuraMatRef.current.opacity =
        0.04 + prox * 0.34 + hoverSmoothRef.current * 0.08 + (isThinking ? 0.14 : 0);
    }
    if (pedestalLowerMatRef.current) {
      pedestalLowerMatRef.current.emissive.copy(_colHaloWarm);
      pedestalLowerMatRef.current.emissiveIntensity = prox * 0.075 + hoverSmoothRef.current * 0.025;
    }
    if (earHaloLeftMatRef.current && earHaloRightMatRef.current) {
      const earGlow =
        0.42 + hoverSmoothRef.current * 0.35 + (isThinking ? 0.55 : 0);
      earHaloLeftMatRef.current.emissive.copy(_colWork);
      earHaloRightMatRef.current.emissive.copy(_colWork);
      earHaloLeftMatRef.current.emissiveIntensity = earGlow;
      earHaloRightMatRef.current.emissiveIntensity = earGlow;
    }

    // Cute Arm Sway, Choreography Gestures, Talking Hand Gestures & Friendly Hover/Click Wave
    if (leftArmRef.current && rightArmRef.current && !reducedMotion) {
      const armSway = Math.sin(t * 1.55 - 0.5) * 0.075 + Math.cos(t * 0.91) * 0.035;
      const excitedWiggle = waveTimerRef.current > 0 ? Math.sin(t * 13.0) * 0.14 : 0;
      const talkLeftX = isStreaming ? -0.26 + Math.sin(t * 6.8) * 0.2 : 0;
      const talkLeftZ = isStreaming ? 0.14 + Math.cos(t * 5.2) * 0.08 : 0;
      const talkRightX = isStreaming ? -0.34 + Math.cos(t * 7.2) * 0.22 : 0;
      const talkRightZ = isStreaming ? -0.14 + Math.sin(t * 5.4) * 0.08 : 0;

      leftArmRef.current.rotation.x = THREE.MathUtils.damp(
        leftArmRef.current.rotation.x,
        armSway - targetX * 0.12 - excitedWiggle * 0.4 + talkLeftX + ch.leftArmX,
        5.8,
        delta
      );
      leftArmRef.current.rotation.z = THREE.MathUtils.damp(
        leftArmRef.current.rotation.z,
        0.24 + hoverSmoothRef.current * 0.08 + (waveTimerRef.current > 0 ? 0.12 : 0) + talkLeftZ + ch.leftArmZ,
        5.8,
        delta
      );

      const isSalutingCrystal = crystalSaluteTimerRef.current > 0;
      const waveLift = isSalutingCrystal
        ? -1.08 + Math.sin(t * 9.5) * 0.12
        : waveTimerRef.current > 0
        ? -0.52 + Math.sin(t * 13.0) * 0.2
        : hoverSmoothRef.current * -0.24;

      rightArmRef.current.rotation.x = THREE.MathUtils.damp(
        rightArmRef.current.rotation.x,
        -armSway + targetX * 0.12 - jumpOffsetRef.current * 1.05 + waveLift + talkRightX + ch.rightArmX,
        6.5,
        delta
      );
      rightArmRef.current.rotation.z = THREE.MathUtils.damp(
        rightArmRef.current.rotation.z,
        -0.44 -
          hoverSmoothRef.current * 0.14 -
          (waveTimerRef.current > 0 ? 0.18 : 0) -
          (isSalutingCrystal ? 0.28 : 0) +
          talkRightZ +
          ch.rightArmZ,
        6.5,
        delta
      );
    }

    // Head tracking + organic multi-axis follow-through & varied choreography (never static single tilt!)
    if (headRef.current) {
      const lookBiasX = cubeHovered || cubeInspectTimerRef.current > 0 ? 0.42 : targetX;
      const lookBiasY = cubeHovered || cubeInspectTimerRef.current > 0 ? -0.07 : targetY;
      const organicHeadTilt = reducedMotion
        ? 0
        : Math.sin(t * 0.72 + 0.4) * 0.052 + Math.sin(t * 1.63) * 0.022;
      const organicHeadBob = reducedMotion ? 0 : Math.sin(t * 1.55 - 0.35) * 0.032;
      const curiousTilt =
        (cubeHovered || cubeInspectTimerRef.current > 0 ? -0.14 : 0) +
        (hovered ? 0.085 : 0) +
        (isRetrieving ? -0.08 : 0) +
        (isStreaming ? Math.sin(t * 4.2) * 0.045 : 0) -
        lookBiasX * 0.055 +
        ch.headTilt +
        organicHeadTilt;

      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        lookBiasX * 0.5 + ch.headYaw + (reducedMotion ? 0 : Math.sin(t * 0.53) * 0.05),
        5.4,
        delta
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        -lookBiasY * 0.28 + nodPitch + ch.headPitch + organicHeadBob,
        5.4,
        delta
      );
      headRef.current.rotation.z = THREE.MathUtils.damp(
        headRef.current.rotation.z,
        reducedMotion ? 0 : curiousTilt,
        5.0,
        delta
      );
    }

    // Expressive Eyes + Dual Parallax Catchlights + Varied Blink/Wink/Saccade + Rosy Blush
    if (eyesRef.current) {
      const eyeLookX = cubeHovered || cubeInspectTimerRef.current > 0 ? 0.55 : targetX;
      const eyeLookY = cubeHovered || cubeInspectTimerRef.current > 0 ? -0.12 : targetY;
      const saccade = reducedMotion ? 0 : ch.eyeDartX * 0.06;
      const scanOffset = isRetrieving && !reducedMotion ? Math.sin(t * 4.8) * 0.04 : 0;

      eyesRef.current.position.x = THREE.MathUtils.damp(
        eyesRef.current.position.x,
        eyeLookX * 0.11 + ch.eyeBiasX * 0.12 + saccade + scanOffset,
        15,
        delta
      );
      eyesRef.current.position.y = THREE.MathUtils.damp(
        eyesRef.current.position.y,
        eyeLookY * 0.07 + ch.eyeBiasY * 0.08 + hoverSmoothRef.current * 0.012,
        15,
        delta
      );

      // Specular catchlights track slightly ahead of the eye core for curved glass parallax
      const glintShiftX = (eyeLookX + ch.eyeBiasX * 0.8) * 0.016;
      const glintShiftY = (eyeLookY + ch.eyeBiasY * 0.8) * 0.013;
      if (leftGlintRef.current && rightGlintRef.current) {
        leftGlintRef.current.position.x = THREE.MathUtils.damp(
          leftGlintRef.current.position.x,
          glintShiftX,
          16,
          delta
        );
        leftGlintRef.current.position.y = THREE.MathUtils.damp(
          leftGlintRef.current.position.y,
          glintShiftY,
          16,
          delta
        );
        rightGlintRef.current.position.x = leftGlintRef.current.position.x;
        rightGlintRef.current.position.y = leftGlintRef.current.position.y;
      }

      // Star eyes subtle joyful spin & pulse
      if (expression === 'starry' && leftStarRef.current && rightStarRef.current) {
        const starPulse = 1 + Math.sin(t * 10.0) * 0.1;
        leftStarRef.current.scale.setScalar(starPulse);
        rightStarRef.current.scale.setScalar(starPulse);
        leftStarRef.current.rotation.z = Math.sin(t * 5.0) * 0.18;
        rightStarRef.current.rotation.z = -Math.sin(t * 5.0) * 0.18;
      }

      // Natural varied blinks (2.6s–5.0s intervals + occasional double-blink & playful wink)
      let targetBlinkScale = 1;
      let autoWinkRight = false;
      if (!reducedMotion && !isSpecialEyes) {
        if (t >= ch.blinkNextAt && t <= ch.blinkEndAt) {
          const phase = (t - ch.blinkNextAt) / Math.max(0.01, ch.blinkEndAt - ch.blinkNextAt);
          targetBlinkScale = 1 - Math.sin(phase * Math.PI) * 0.92;
        } else if (t > ch.blinkEndAt) {
          if (!ch.blinkPendingSecond && ((Math.floor(t * 10) % 3) === 0)) {
            ch.blinkPendingSecond = true;
            ch.blinkNextAt = t + 0.13;
            ch.blinkEndAt = t + 0.29;
          } else {
            ch.blinkPendingSecond = false;
            ch.blinkNextAt = t + 2.5 + ((Math.abs(Math.sin(t * 1.9)) * 2.4));
            ch.blinkEndAt = ch.blinkNextAt + 0.17;
          }
        }

        if (expression === 'normal' && !isCuriousScan) {
          if (t >= ch.winkNextAt && t <= ch.winkEndAt) {
            autoWinkRight = true;
          } else if (t > ch.winkEndAt) {
            ch.winkNextAt = t + 7.2 + Math.abs(Math.cos(t * 0.7)) * 4.5;
            ch.winkEndAt = ch.winkNextAt + 0.44;
          }
        }
      }

      const isWinking =
        expression === 'wink' ||
        autoWinkRight ||
        (ch.mood === 'giggle_nod' && moodEnvelope > 0.75);
      const stateHeightScale =
        (isRetrieving || isCuriousScan ? 0.68 : 1.0 + hoverSmoothRef.current * 0.1) * ch.eyeSquint;
      const leftEyeTargetY = isWinking ? 1.08 : targetBlinkScale * stateHeightScale;
      const rightEyeTargetY = isWinking ? 0.12 : targetBlinkScale * stateHeightScale;

      if (leftEyeRef.current && rightEyeRef.current && !isSpecialEyes) {
        leftEyeRef.current.scale.y = THREE.MathUtils.damp(leftEyeRef.current.scale.y, leftEyeTargetY, 24, delta);
        rightEyeRef.current.scale.y = THREE.MathUtils.damp(rightEyeRef.current.scale.y, rightEyeTargetY, 24, delta);
        const eyeW = 1.0 + hoverSmoothRef.current * 0.06;
        leftEyeRef.current.scale.x = THREE.MathUtils.damp(leftEyeRef.current.scale.x, eyeW, 14, delta);
        rightEyeRef.current.scale.x = THREE.MathUtils.damp(
          rightEyeRef.current.scale.x,
          isWinking ? 1.14 : eyeW,
          14,
          delta
        );
      }

      // Rosy coral cheeks glow brighter on hover, wink, giggle, or excited click!
      const blushOpacity =
        0.28 +
        hoverSmoothRef.current * 0.28 +
        (ch.mood === 'giggle_nod' || ch.mood === 'playful_sway' ? moodEnvelope * 0.22 : 0) +
        (isSpecialEyes || expression === 'wink' || expression === 'talking' ? 0.3 : 0);
      if (leftBlushMatRef.current && rightBlushMatRef.current) {
        leftBlushMatRef.current.opacity = THREE.MathUtils.damp(
          leftBlushMatRef.current.opacity,
          blushOpacity,
          10,
          delta
        );
        rightBlushMatRef.current.opacity = leftBlushMatRef.current.opacity;
      }
    }

    // Animated voice equalizer during streaming / talking
    if (isStreaming && !reducedMotion) {
      eqBarRefs.forEach((barRef, idx) => {
        if (!barRef.current) return;
        const wave = 0.42 + Math.abs(Math.sin(t * 10.5 + idx * 1.15)) * 1.1;
        barRef.current.scale.y = THREE.MathUtils.damp(barRef.current.scale.y, wave, 22, delta);
      });
    }

    // Bouncing thinking dots during retrieving
    if (isRetrieving && !reducedMotion) {
      thinkDotRefs.forEach((dotRef, idx) => {
        if (!dotRef.current) return;
        const bounce = Math.max(0, Math.sin(t * 6.5 - idx * 0.9)) * 0.018;
        dotRef.current.position.y = bounce;
      });
    }

    // Nested Crystal Prism Core, Dual Counter-Rotating Gyro Rings & Gesture Energy Burst
    if (cubeGroupRef.current) {
      cubeSpinCurrentRef.current = THREE.MathUtils.damp(
        cubeSpinCurrentRef.current,
        cubeSpinTargetRef.current,
        4.2,
        delta
      );

      const orbitOffset = reducedMotion
        ? 0
        : Math.sin(t * (isThinking ? 3.8 : 1.9)) * (isThinking ? 0.09 : 0.068);
      cubeGroupRef.current.position.y =
        -0.02 + orbitOffset + jumpOffsetRef.current * 0.62 + ch.hoverLift * 0.55;
      cubeGroupRef.current.position.x =
        0.78 + (reducedMotion ? 0 : Math.cos(t * (isThinking ? 2.6 : 1.25)) * 0.025);

      const speedFactor = isThinking ? 2.1 : 0.65 + (cubeHovered ? 0.95 : 0);
      if (cubeShellRef.current) {
        cubeShellRef.current.rotation.y =
          (reducedMotion ? 0.6 : t * speedFactor) + cubeSpinCurrentRef.current;
        cubeShellRef.current.rotation.x = 0.25 + (reducedMotion ? 0 : Math.sin(t * 1.15) * 0.18);
      }
      if (cubeCoreRef.current) {
        const corePulse =
          (isThinking || hovered || cubeHovered || isAutonomousCrystalInspect) && !reducedMotion
            ? 1 + Math.sin(t * 6.2) * 0.14
            : 1.0;
        cubeCoreRef.current.scale.set(0.85 * corePulse, 1.35 * corePulse, 0.85 * corePulse);
        cubeCoreRef.current.rotation.y =
          (reducedMotion ? -0.4 : -t * speedFactor * 1.4) - cubeSpinCurrentRef.current * 0.6;
      }

      // Dual counter-rotating champagne gyroscopic rings
      if (gyroOuterRef.current && gyroInnerRef.current) {
        const gyroBase = reducedMotion ? 0.4 : t * (isThinking ? 1.85 : 0.72 + (cubeHovered ? 0.65 : 0));
        gyroOuterRef.current.rotation.y = gyroBase + cubeSpinCurrentRef.current * 0.5;
        gyroOuterRef.current.rotation.x = 0.52 + (reducedMotion ? 0 : Math.sin(t * 0.9) * 0.24);
        gyroOuterRef.current.rotation.z = 0.18;

        gyroInnerRef.current.rotation.y = -gyroBase * 1.45 - cubeSpinCurrentRef.current * 0.85;
        gyroInnerRef.current.rotation.z = -0.78 + (reducedMotion ? 0 : Math.cos(t * 1.1) * 0.28);
        gyroInnerRef.current.rotation.x = 0.35;
      }

      if (cubeHaloRef.current) {
        cubeHaloRef.current.rotation.z = reducedMotion ? 0.5 : t * (isThinking ? 2.4 : 0.85);
        cubeHaloRef.current.rotation.x = 1.18 + (reducedMotion ? 0 : Math.sin(t * 1.3) * 0.26);
      }

      const gestureBoost =
        hovered || cubeHovered || waveTimerRef.current > 0 || isCuriousScan || isThinking ? 1 : 0;

      if (cubeGlowRef.current) {
        cubeGlowRef.current.position.copy(cubeGroupRef.current.position);
        cubeGlowRef.current.color.copy(isThinking ? _colCyan : _colAmber);
        cubeGlowRef.current.intensity =
          (isThinking ? 1.05 : 0.62) +
          gestureBoost * 0.32 +
          (reducedMotion ? 0 : Math.sin(t * 5.2) * 0.18);
      }
      if (cubeMatRef.current) {
        cubeMatRef.current.emissive.copy(isThinking ? _colCyan : _colAmber);
        cubeMatRef.current.emissiveIntensity =
          (isThinking ? 0.44 : 0.24) +
          gestureBoost * 0.16 +
          (reducedMotion ? 0 : Math.sin(t * 5.5) * 0.1);
      }
      if (cubeCoreMatRef.current) {
        cubeCoreMatRef.current.emissive.copy(isThinking ? _colCyan : _colAmber);
        cubeCoreMatRef.current.emissiveIntensity = isThinking ? 2.25 : 1.55 + gestureBoost * 0.35;
      }

      // Soft spherical stardust fireflies orbiting gently
      if (firefliesRef.current) {
        const cx = cubeGroupRef.current.position.x;
        const cy = cubeGroupRef.current.position.y;
        const cz = cubeGroupRef.current.position.z;
        const burstExpand = sparkBurstRef.current * 0.15;

        for (let i = 0; i < FIREFLY_COUNT; i++) {
          const f = fireflyParams[i];
          const ang = f.phase + (reducedMotion ? 0 : t * f.speed * (isThinking ? 1.9 : 1.0));
          const rad = f.radius + burstExpand;
          _dummy.position.set(
            cx + Math.cos(ang) * rad,
            cy + Math.sin(ang * 1.4 + f.phase) * f.yAmp,
            cz + Math.sin(ang) * rad * 0.78
          );
          const s = f.scale * (isThinking ? 1.25 : 1.0);
          _dummy.scale.setScalar(s);
          _dummy.updateMatrix();
          firefliesRef.current.setMatrixAt(i, _dummy.matrix);
        }
        firefliesRef.current.instanceMatrix.needsUpdate = true;
      }

      // Faint gesture-reactive energy particle burst radiating from the AI power core
      if (energyParticlesRef.current) {
        if (gestureBoost > 0 && !reducedMotion) {
          energyBurstRef.current = Math.min(1, energyBurstRef.current + delta * 3.5);
        } else {
          energyBurstRef.current = Math.max(0, energyBurstRef.current - delta * 1.6);
        }

        const activeEnergy = energyBurstRef.current;
        if (activeEnergy > 0.01 && !reducedMotion) {
          const cx = cubeGroupRef.current.position.x;
          const cy = cubeGroupRef.current.position.y;
          const cz = cubeGroupRef.current.position.z;

          for (let i = 0; i < ENERGY_BURST_COUNT; i++) {
            const p = energyBurstParams[i];
            const cycle = (t * p.speed + p.phaseOffset) % 1;
            const r = 0.12 + cycle * p.maxRadius;
            const fade = Math.sin(cycle * Math.PI) * activeEnergy;
            const swirl = p.phi + cycle * 1.45;
            _energyDummy.position.set(
              cx + Math.cos(swirl) * Math.cos(p.theta) * r,
              cy + Math.sin(p.theta) * r + cycle * 0.08,
              cz + Math.sin(swirl) * Math.cos(p.theta) * r
            );
            _energyDummy.scale.setScalar(0.012 * fade);
            _energyDummy.updateMatrix();
            energyParticlesRef.current.setMatrixAt(i, _energyDummy.matrix);
          }
          energyParticlesRef.current.visible = true;
          energyParticlesRef.current.instanceMatrix.needsUpdate = true;
        } else {
          energyParticlesRef.current.visible = false;
        }
      }
      // Celebratory expanding orbital ring burst on crystal / thinking interaction
      if (shockRingRef.current && shockRingMatRef.current) {
        if (shockwaveRef.current > 0.005 && !reducedMotion) {
          shockwaveRef.current = Math.max(0, shockwaveRef.current - delta * 1.35);
          const prog = 1 - shockwaveRef.current;
          const ringScale = 0.72 + prog * 1.75;
          shockRingRef.current.visible = true;
          shockRingRef.current.scale.setScalar(ringScale);
          shockRingRef.current.rotation.z = prog * 1.2;
          shockRingMatRef.current.color.copy(isThinking ? _colCyan : _colAmber);
          shockRingMatRef.current.opacity = Math.sin(prog * Math.PI) * 0.85;
        } else {
          shockRingRef.current.visible = false;
        }
      }
    }

    // Celebratory floating sparkles on click / match
    if (sparklesRef.current) {
      if (sparkBurstRef.current > 0.005) {
        sparkBurstRef.current = Math.max(0, sparkBurstRef.current - delta * 1.1);
        const progress = 1 - sparkBurstRef.current;
        const fade = Math.sin(progress * Math.PI);

        for (let i = 0; i < SPARKLE_COUNT; i++) {
          const s = sparkleParams[i];
          const spread = 0.26 + progress * s.radius * 1.6;
          _sparkDummy.position.set(
            Math.cos(s.angle + progress * 0.85) * spread,
            0.22 + progress * s.height,
            0.16 + Math.sin(s.angle + progress * 0.85) * spread * 0.65
          );
          _sparkDummy.scale.setScalar(0.017 * fade);
          _sparkDummy.updateMatrix();
          sparklesRef.current.setMatrixAt(i, _sparkDummy.matrix);
        }
        sparklesRef.current.visible = true;
        sparklesRef.current.instanceMatrix.needsUpdate = true;
      } else {
        sparklesRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      {/* ================================================================= */}
      {/* SOFT GALLERY CREAM PEDESTAL + CHAMPAGNE HALO + CHUBBY BOOTS       */}
      {/* Bottom sits flush on y = -1.15 to meet ContactShadows             */}
      {/* ================================================================= */}
      <group position={[0, -1.03, 0]}>
        {/* Upper Tier with Soft Porcelain Texture */}
        <mesh position={[0, 0.055, 0]} receiveShadow>
          <cylinderGeometry args={[0.72, 0.76, 0.11, 64]} />
          <meshPhysicalMaterial
            map={plinthTexture}
            roughness={0.48}
            metalness={0.02}
            clearcoat={0.22}
          />
        </mesh>

        {/* Delicate Champagne-Gold Ambient Halo Inlay (warms & brightens smoothly on cursor approach) */}
        <mesh ref={pedestalHaloMeshRef} position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.0085, 16, 72]} />
          <meshStandardMaterial
            ref={pedestalHaloMatRef}
            color="#E59A38"
            emissive="#E59A38"
            emissiveIntensity={0.44}
            toneMapped={false}
          />
        </mesh>

        {/* Soft Translucent Warm Glow Spill Across the Lower Porcelain Step */}
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <ringGeometry args={[0.745, 0.9, 72]} />
          <meshBasicMaterial
            ref={pedestalAuraMatRef}
            color="#FFA23A"
            transparent
            opacity={0.04}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
            toneMapped={false}
          />
        </mesh>

        {/* Lower Tier */}
        <mesh position={[0, -0.06, 0]} receiveShadow>
          <cylinderGeometry args={[0.9, 0.94, 0.12, 64]} />
          <meshPhysicalMaterial
            ref={pedestalLowerMatRef}
            color="#DDD5C5"
            emissive="#FFA23A"
            emissiveIntensity={0}
            roughness={0.54}
            metalness={0.02}
            clearcoat={0.14}
          />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* INTERACTIVE CUTE MUSE BODY (Pearl Ceramic + Warm Coral + Gold)    */}
      {/* ================================================================= */}
      <group
        ref={botFloatRef}
        onClick={handleBotClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >

        {/* SEAMLESS SCULPTURAL TORSO, ARTICULATED LEGS & CUTE MITTEN ARMS */}
        <group ref={torsoRef} position={[0, -0.35, 0]}>
          {/* Sleek Champagne-Gold Tucked Collar Ring */}
          <mesh position={[0, 0.315, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.195, 0.016, 16, 48]} />
            <meshPhysicalMaterial color="#E59A38" metalness={0.72} roughness={0.18} clearcoat={0.78} />
          </mesh>

          {/* Compact Chubby Pearl-Ceramic Torso with Warm Satin Micro-Sheen */}
          <RoundedBox args={[0.63, 0.58, 0.52]} radius={0.24} smoothness={24} position={[0, -0.01, 0]}>
            <meshPhysicalMaterial
              color="#F3EDE2"
              roughness={0.24}
              metalness={0.02}
              clearcoat={0.62}
              clearcoatRoughness={0.15}
              sheen={0.45}
              sheenRoughness={0.3}
              sheenColor="#FFF5E4"
              iridescence={0.12}
              iridescenceIOR={1.25}
              envMapIntensity={1.12}
            />
          </RoundedBox>

          {/* Cute Minimal Back Charm Pill (Friendly Collectible Finish When Rotated) */}
          <group position={[0, 0.015, -0.248]}>
            <mesh geometry={backCharmGeo}>
              <meshPhysicalMaterial
                color="#D95D39"
                roughness={0.28}
                metalness={0.06}
                clearcoat={0.48}
                clearcoatRoughness={0.18}
              />
            </mesh>
            <mesh position={[0, 0, -0.026]}>
              <sphereGeometry args={[0.025, 24, 24]} />
              <meshStandardMaterial
                ref={backCoreMatRef}
                color="#FFF8EB"
                emissive="#E59A38"
                emissiveIntensity={0.85}
                toneMapped={false}
              />
            </mesh>
          </group>

          {/* Cute Terracotta Chest Medallion + Champagne Ring + Glowing Pearl Heart Orb */}
          <mesh position={[0, 0.025, 0.24]} geometry={chestBadgeGeo}>
            <meshPhysicalMaterial
              color="#D95D39"
              roughness={0.26}
              metalness={0.06}
              clearcoat={0.52}
              clearcoatRoughness={0.16}
            />
          </mesh>
          <mesh position={[0, 0.025, 0.279]}>
            <torusGeometry args={[0.044, 0.0055, 12, 36]} />
            <meshPhysicalMaterial color="#F2B857" metalness={0.65} roughness={0.18} clearcoat={0.75} />
          </mesh>
          <mesh position={[0, 0.025, 0.283]}>
            <sphereGeometry args={[0.035, 32, 32]} />
            <meshStandardMaterial
              ref={chestOrbMatRef}
              color="#FFF8EB"
              emissive="#E59A38"
              emissiveIntensity={1.15}
              toneMapped={false}
            />
          </mesh>

          {/* Left Arm: Soft Seamless Ceramic + Champagne Mitten */}
          <group ref={leftArmRef} position={[-0.375, 0.115, 0.02]} rotation={[-0.14, 0, 0.28]}>
            <mesh position={[0, -0.135, 0]}>
              <capsuleGeometry args={[0.082, 0.18, 24, 48]} />
              <meshPhysicalMaterial
                color="#F3EDE2"
                roughness={0.24}
                metalness={0.02}
                clearcoat={0.6}
                clearcoatRoughness={0.15}
                sheen={0.42}
                sheenRoughness={0.3}
                sheenColor="#FFF5E4"
                envMapIntensity={1.1}
              />
            </mesh>
            <mesh position={[0, -0.285, 0.018]}>
              <sphereGeometry args={[0.09, 48, 48]} />
              <meshPhysicalMaterial
                color="#E59A38"
                metalness={0.48}
                roughness={0.22}
                clearcoat={0.6}
              />
            </mesh>
          </group>

          {/* Right Arm: Gestures toward Jewel Cube & Waves Playfully */}
          <group ref={rightArmRef} position={[0.375, 0.115, 0.03]} rotation={[-0.32, 0, -0.44]}>
            <mesh position={[0, -0.135, 0]}>
              <capsuleGeometry args={[0.082, 0.18, 24, 48]} />
              <meshPhysicalMaterial
                color="#F3EDE2"
                roughness={0.24}
                metalness={0.02}
                clearcoat={0.6}
                clearcoatRoughness={0.15}
                sheen={0.42}
                sheenRoughness={0.3}
                sheenColor="#FFF5E4"
                envMapIntensity={1.1}
              />
            </mesh>
            <mesh position={[0, -0.285, 0.018]}>
              <sphereGeometry args={[0.09, 48, 48]} />
              <meshPhysicalMaterial
                color="#E59A38"
                metalness={0.48}
                roughness={0.22}
                clearcoat={0.6}
              />
            </mesh>
          </group>

          {/* Seamless Articulated Chubby Porcelain Legs & Rounded Booties */}
          {[-0.185, 0.185].map((xPos, idx) => (
            <group
              key={idx}
              ref={idx === 0 ? leftLegRef : rightLegRef}
              position={[xPos, -0.265, 0.01]}
            >
              {/* Soft Porcelain Leg */}
              <mesh position={[0, -0.118, -0.012]}>
                <capsuleGeometry args={[0.082, 0.115, 16, 48]} />
                <meshPhysicalMaterial
                  color="#F3EDE2"
                  roughness={0.24}
                  metalness={0.02}
                  clearcoat={0.6}
                  clearcoatRoughness={0.15}
                  sheen={0.42}
                  sheenRoughness={0.3}
                  sheenColor="#FFF5E4"
                />
              </mesh>
              {/* Rounded Chubby Boot */}
              <mesh position={[0, -0.242, 0.032]} scale={[1.08, 0.56, 1.32]}>
                <sphereGeometry args={[0.11, 48, 48]} />
                <meshPhysicalMaterial
                  color="#F3EDE2"
                  roughness={0.24}
                  metalness={0.02}
                  clearcoat={0.6}
                  clearcoatRoughness={0.15}
                  sheen={0.42}
                  sheenRoughness={0.3}
                  sheenColor="#FFF5E4"
                />
              </mesh>
              {/* Warm Terracotta Boot Sole */}
              <mesh position={[0, -0.278, 0.032]} scale={[1.03, 0.24, 1.25]}>
                <sphereGeometry args={[0.106, 48, 24]} />
                <meshStandardMaterial color="#D95D39" roughness={0.32} metalness={0.1} />
              </mesh>
            </group>
          ))}
        </group>

        {/* CHUBBY SCULPTED HEAD, COZY TERRACOTTA BEANIE, MACARON EAR-PODS & PIXAR VISOR */}
        <group ref={headRef} position={[0, 0.4, 0]}>
          {/* Seamless Pearl-Ceramic Helmet with Warm Satin Micro-Sheen */}
          <RoundedBox args={[1.08, 0.88, 0.86]} radius={0.39} smoothness={24}>
            <meshPhysicalMaterial
              color="#F3EDE2"
              roughness={0.22}
              metalness={0.02}
              clearcoat={0.66}
              clearcoatRoughness={0.14}
              sheen={0.48}
              sheenRoughness={0.28}
              sheenColor="#FFF5E4"
              iridescence={0.12}
              iridescenceIOR={1.25}
              envMapIntensity={1.15}
            />
          </RoundedBox>

          {/* Smooth Cozy Terracotta Cranial Beanie Cap */}
          <mesh position={[0, 0.238, -0.015]} scale={[1.045, 0.58, 0.905]}>
            <sphereGeometry args={[0.44, 64, 64, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
            <meshPhysicalMaterial
              color="#D95D39"
              roughness={0.28}
              metalness={0.05}
              clearcoat={0.46}
              clearcoatRoughness={0.18}
            />
          </mesh>

          {/* Soft Macaron Headphone Ear-Pods with Delicate Glowing Rim */}
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[side * 0.545, 0.0, 0]}
              rotation={[0, 0, side * Math.PI * 0.5]}
            >
              {/* Soft Pearl Ear Cushion */}
              <mesh position={[0, -0.01, 0]}>
                <cylinderGeometry args={[0.185, 0.195, 0.08, 48]} />
                <meshPhysicalMaterial
                  color="#F3EDE2"
                  roughness={0.24}
                  metalness={0.02}
                  clearcoat={0.6}
                  sheen={0.42}
                  sheenRoughness={0.3}
                  sheenColor="#FFF5E4"
                />
              </mesh>
              {/* Delicate Ambient Glow Halo */}
              <mesh position={[0, -0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.148, 0.008, 12, 48]} />
                <meshStandardMaterial
                  ref={side === -1 ? earHaloLeftMatRef : earHaloRightMatRef}
                  color="#E59A38"
                  emissive="#E59A38"
                  emissiveIntensity={0.42}
                  toneMapped={false}
                />
              </mesh>
              {/* Smooth Champagne-Gold Ear Dome */}
              <mesh position={[0, -0.052, 0]}>
                <cylinderGeometry args={[0.132, 0.142, 0.068, 48]} />
                <meshPhysicalMaterial
                  color="#E59A38"
                  metalness={0.52}
                  roughness={0.22}
                  clearcoat={0.65}
                />
              </mesh>
              <mesh position={[0, -0.084, 0]} scale={[1, 0.42, 1]}>
                <sphereGeometry args={[0.132, 48, 24]} />
                <meshPhysicalMaterial
                  color="#E59A38"
                  metalness={0.52}
                  roughness={0.22}
                  clearcoat={0.65}
                />
              </mesh>
            </group>
          ))}

          {/* Sleek Contoured Champagne-Gold Visor Bezel (Exact Chamfered Pill, Zero Artifacts) */}
          <mesh position={[0, -0.015, 0.362]} geometry={visorBezelGeo}>
            <meshPhysicalMaterial
              color="#E8A547"
              metalness={0.54}
              roughness={0.2}
              clearcoat={0.78}
              clearcoatRoughness={0.12}
              envMapIntensity={1.2}
            />
          </mesh>

          {/* Deep Midnight Obsidian OLED Backdrop (Strictly Proud of Helmet & Inset Inside Bezel) */}
          <mesh position={[0, -0.015, 0.38]} geometry={oledScreenGeo}>
            <meshPhysicalMaterial
              color="#070B14"
              roughness={0.16}
              metalness={0.05}
              clearcoat={0.35}
              clearcoatRoughness={0.12}
              envMapIntensity={0.6}
            />
          </mesh>

          {/* Soft Rounded-SDF Velvet OLED Inner Aura (Zero Flicker / Zero Clipping) */}
          <mesh position={[0, -0.015, 0.466]} renderOrder={1} material={visorGlowMat}>
            <planeGeometry args={[0.78, 0.53]} />
          </mesh>

          {/* EXPRESSIVE FACE: Layered Optical Eyes + Parallax Catchlights + Dynamic Mouth */}
          <group ref={eyesRef} position={[0, -0.01, 0.476]}>
            {expression === 'happy' ? (
              <>
                <mesh position={[-0.175, 0.042, 0.008]} geometry={happyEyeArcGeo}>
                  <meshStandardMaterial
                    color="#8BE0FF"
                    emissive="#7DD3FC"
                    emissiveIntensity={1.95}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[0.175, 0.042, 0.008]} geometry={happyEyeArcGeo}>
                  <meshStandardMaterial
                    color="#8BE0FF"
                    emissive="#7DD3FC"
                    emissiveIntensity={1.95}
                    toneMapped={false}
                  />
                </mesh>
              </>
            ) : expression === 'starry' ? (
              <>
                <mesh ref={leftStarRef} position={[-0.175, 0.044, 0.01]} geometry={starEyeGeo}>
                  <meshStandardMaterial
                    color="#FFFFFF"
                    emissive="#7DD3FC"
                    emissiveIntensity={2.05}
                    toneMapped={false}
                  />
                </mesh>
                <mesh ref={rightStarRef} position={[0.175, 0.044, 0.01]} geometry={starEyeGeo}>
                  <meshStandardMaterial
                    color="#FFFFFF"
                    emissive="#7DD3FC"
                    emissiveIntensity={2.05}
                    toneMapped={false}
                  />
                </mesh>
              </>
            ) : (
              <>
                {/* Left Optical Eye Assembly (Soft Glow Halo + Flattened Luminous Lens + Parallax Glints) */}
                <group ref={leftEyeRef} position={[-0.175, 0.045, 0]}>
                  <mesh position={[0, 0, -0.004]} scale={[1.38, 1.32, 0.08]} renderOrder={2}>
                    <sphereGeometry args={[0.072, 24, 24]} />
                    <meshBasicMaterial
                      color="#7DD3FC"
                      transparent
                      opacity={0.16}
                      depthWrite={false}
                    />
                  </mesh>
                  <mesh scale={[1, 1, 0.28]}>
                    <capsuleGeometry args={[0.064, 0.052, 16, 32]} />
                    <meshStandardMaterial
                      color="#9BE7FF"
                      emissive="#7DD3FC"
                      emissiveIntensity={1.85}
                      toneMapped={false}
                    />
                  </mesh>
                  <group ref={leftGlintRef} position={[0, 0, 0.022]}>
                    <mesh position={[-0.02, 0.032, 0]}>
                      <sphereGeometry args={[0.0165, 16, 16]} />
                      <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
                    </mesh>
                    <mesh position={[0.022, -0.024, -0.001]}>
                      <sphereGeometry args={[0.0085, 12, 12]} />
                      <meshBasicMaterial color="#FFF8EB" transparent opacity={0.9} toneMapped={false} />
                    </mesh>
                  </group>
                </group>

                {/* Right Optical Eye Assembly (Soft Glow Halo + Flattened Luminous Lens + Parallax Glints) */}
                <group ref={rightEyeRef} position={[0.175, 0.045, 0]}>
                  <mesh position={[0, 0, -0.004]} scale={[1.38, 1.32, 0.08]} renderOrder={2}>
                    <sphereGeometry args={[0.072, 24, 24]} />
                    <meshBasicMaterial
                      color="#7DD3FC"
                      transparent
                      opacity={0.16}
                      depthWrite={false}
                    />
                  </mesh>
                  <mesh scale={[1, 1, 0.28]}>
                    <capsuleGeometry args={[0.064, 0.052, 16, 32]} />
                    <meshStandardMaterial
                      color="#9BE7FF"
                      emissive="#7DD3FC"
                      emissiveIntensity={1.85}
                      toneMapped={false}
                    />
                  </mesh>
                  <group ref={rightGlintRef} position={[0, 0, 0.022]}>
                    <mesh position={[-0.02, 0.032, 0]}>
                      <sphereGeometry args={[0.0165, 16, 16]} />
                      <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
                    </mesh>
                    <mesh position={[0.022, -0.024, -0.001]}>
                      <sphereGeometry args={[0.0085, 12, 12]} />
                      <meshBasicMaterial color="#FFF8EB" transparent opacity={0.9} toneMapped={false} />
                    </mesh>
                  </group>
                </group>
              </>
            )}

            {/* Soft Rosy Coral Cheek Blush Pills */}
            <mesh position={[-0.255, -0.055, -0.004]} scale={[1.45, 0.72, 0.12]} renderOrder={2}>
              <sphereGeometry args={[0.032, 24, 16]} />
              <meshBasicMaterial
                ref={leftBlushMatRef}
                color={_colRose}
                transparent
                opacity={0.34}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0.255, -0.055, -0.004]} scale={[1.45, 0.72, 0.12]} renderOrder={2}>
              <sphereGeometry args={[0.032, 24, 16]} />
              <meshBasicMaterial
                ref={rightBlushMatRef}
                color={_colRose}
                transparent
                opacity={0.34}
                depthWrite={false}
              />
            </mesh>

            {/* Cute Dynamic Mouth: Voice Wave when Talking/Streaming, Thinking Dots when Retrieving, Smile Otherwise */}
            {aiState === 'streaming' || expression === 'talking' ? (
              <group position={[0, -0.105, 0.004]}>
                {[-0.08, -0.04, 0, 0.04, 0.08].map((xPos, idx) => (
                  <mesh key={idx} ref={eqBarRefs[idx]} position={[xPos, 0, 0]} scale={[1, 1, 0.45]}>
                    <capsuleGeometry args={[0.012, 0.044, 8, 16]} />
                    <meshStandardMaterial
                      color="#9BE7FF"
                      emissive="#7DD3FC"
                      emissiveIntensity={1.9}
                      toneMapped={false}
                    />
                  </mesh>
                ))}
              </group>
            ) : aiState === 'retrieving' || expression === 'thinking' ? (
              <group position={[0, -0.105, 0.004]}>
                {[-0.055, 0, 0.055].map((xPos, idx) => (
                  <mesh key={idx} ref={thinkDotRefs[idx]} position={[xPos, 0, 0]} scale={[1, 1, 0.45]}>
                    <sphereGeometry args={[0.018, 16, 16]} />
                    <meshStandardMaterial
                      color="#9BE7FF"
                      emissive="#7DD3FC"
                      emissiveIntensity={1.9}
                      toneMapped={false}
                    />
                  </mesh>
                ))}
              </group>
            ) : (
              <mesh position={[0, -0.105, 0.004]} scale={[1, 1, 0.45]} geometry={smileGeo}>
                <meshStandardMaterial
                  color="#9BE7FF"
                  emissive="#7DD3FC"
                  emissiveIntensity={1.9}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>

          {/* Outer Crystal Optical Lens Dome (Exact Beveled Pill, FrontSide Only, Clearcoat Gloss) */}
          <mesh position={[0, -0.015, 0.505]} geometry={visorLensGeo} renderOrder={4}>
            <meshPhysicalMaterial
              color="#EAF5FF"
              side={THREE.FrontSide}
              transparent
              opacity={0.07}
              roughness={0.015}
              metalness={0.0}
              clearcoat={1.0}
              clearcoatRoughness={0.015}
              ior={1.52}
              reflectivity={0.95}
              envMapIntensity={1.35}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -0.012, 0.525]} renderOrder={5}>
            <planeGeometry args={[0.76, 0.53]} />
            <meshBasicMaterial
              map={glassSheenTexture}
              transparent
              opacity={0.85}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* PRECISION NESTED CRYSTAL PRISM + DUAL CHAMPAGNE GYROSCOPIC RINGS  */}
      {/* ================================================================= */}
      <pointLight
        ref={cubeGlowRef}
        position={[0.78, -0.02, 0.25]}
        color="#E59A38"
        intensity={0.62}
        distance={1.85}
      />
      <group
        ref={cubeGroupRef}
        position={[0.78, -0.02, 0.25]}
        onClick={handleCubeClick}
        onPointerOver={() => setCubeHovered(true)}
        onPointerOut={() => setCubeHovered(false)}
      >
        {/* Translucent Faceted Crystal Prism Housing */}
        <mesh ref={cubeShellRef} scale={[0.88, 1.32, 0.88]}>
          <octahedronGeometry args={[0.102, 0]} />
          <meshPhysicalMaterial
            ref={cubeMatRef}
            color="#F5B056"
            transmission={isSoftwareGl ? 0 : 0.72}
            transparent
            opacity={isSoftwareGl ? 0.58 : 1}
            thickness={0.5}
            ior={1.65}
            iridescence={0.82}
            iridescenceIOR={1.34}
            roughness={0.06}
            metalness={0.05}
            clearcoat={1.0}
            emissive="#E59A38"
            emissiveIntensity={0.24}
          />
        </mesh>

        {/* Inner Glowing Bipyramid Crystal Nucleus */}
        <mesh ref={cubeCoreRef} scale={[0.85, 1.35, 0.85]}>
          <octahedronGeometry args={[0.054, 0]} />
          <meshStandardMaterial
            ref={cubeCoreMatRef}
            color="#FFF8EB"
            emissive="#E59A38"
            emissiveIntensity={1.55}
            toneMapped={false}
          />
        </mesh>

        {/* Outer Champagne Gyroscopic Gimbal Ring with Luminous Pearl Jewels */}
        <group ref={gyroOuterRef} rotation={[0.52, 0.3, 0.18]}>
          <mesh>
            <torusGeometry args={[0.205, 0.0085, 16, 72]} />
            <meshPhysicalMaterial
              color="#E59A38"
              metalness={0.78}
              roughness={0.16}
              clearcoat={0.82}
            />
          </mesh>
          {[-0.205, 0.205].map((xPos, idx) => (
            <mesh key={idx} position={[xPos, 0, 0]}>
              <sphereGeometry args={[0.013, 14, 14]} />
              <meshStandardMaterial
                color="#FFF8EB"
                emissive="#F5B056"
                emissiveIntensity={1.15}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>

        {/* Inner Counter-Rotating Champagne Gyroscopic Ring with Luminous Nodes */}
        <group ref={gyroInnerRef} rotation={[0.35, -0.5, -0.78]}>
          <mesh>
            <torusGeometry args={[0.158, 0.007, 16, 64]} />
            <meshPhysicalMaterial
              color="#F4BC68"
              metalness={0.75}
              roughness={0.18}
              clearcoat={0.8}
            />
          </mesh>
          {[-0.158, 0.158].map((yPos, idx) => (
            <mesh key={idx} position={[0, yPos, 0]}>
              <sphereGeometry args={[0.013, 12, 12]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#7DD3FC"
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>

        {/* Delicate Hair-Thin Outer Orbital Halo */}
        <mesh ref={cubeHaloRef} rotation={[1.18, 0.2, 0]}>
          <torusGeometry args={[0.242, 0.004, 12, 72]} />
          <meshStandardMaterial
            color="#E59A38"
            metalness={0.72}
            roughness={0.2}
            emissive="#E59A38"
            emissiveIntensity={0.35}
          />
        </mesh>

        {/* Celebratory Expanding Orbital Shockwave Ring Burst */}
        <mesh ref={shockRingRef} rotation={[1.05, 0.22, 0]} visible={false}>
          <torusGeometry args={[0.24, 0.009, 12, 72]} />
          <meshBasicMaterial
            ref={shockRingMatRef}
            color="#E59A38"
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Soft Spherical Stardust Fireflies */}
      <instancedMesh
        ref={firefliesRef}
        args={[undefined, undefined, FIREFLY_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFF8EB"
          emissiveIntensity={0.95}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Gesture-Triggered Energy Particle Burst Around AI Power Core */}
      <instancedMesh
        ref={energyParticlesRef}
        args={[undefined, undefined, ENERGY_BURST_COUNT]}
        frustumCulled={false}
        visible={false}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFE8B6"
          emissiveIntensity={1.65}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Celebratory Rising Sparkles on Click / Role Match */}
      <instancedMesh
        ref={sparklesRef}
        args={[undefined, undefined, SPARKLE_COUNT]}
        frustumCulled={false}
        visible={false}
      >
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFF8EB"
          emissiveIntensity={1.35}
          toneMapped={false}
        />
      </instancedMesh>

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

export interface MultiAgentStorySceneProps {
  aiState?: BotAiState;
  liveStatusText?: string | null;
}

/**
 * Real-time Three.js WebGL Hero Muse AI Companion Bot using @react-three/fiber & @react-three/drei.
 * Soft pearl-ceramic sculpture with expressive sky-cyan eyes, rosy cheeks, squash-and-stretch
 * micro-animations, dreamy visor glow, and floating jewel cube companion.
 */
export const MultiAgentStoryScene: React.FC<MultiAgentStorySceneProps> = ({
  aiState = 'idle',
  liveStatusText = null,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const stageProximityRef = useRef<number>(0);
  const dragTargetYawRef = useRef(0);
  const isDraggingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragAxisLockRef = useRef<'none' | 'pending' | 'x' | 'y' | 'mouse'>('none');
  const lastPointerMoveTimeRef = useRef(
    typeof performance !== 'undefined' ? performance.now() : 0
  );

  const botTriggerRef = useRef<(() => void) | null>(null);
  const labelResetTimerRef = useRef<number | null>(null);

  const [isDraggingState, setIsDraggingState] = useState(false);
  const [webglReady, setWebglReady] = useState(true);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);
  const [activeAnim, setActiveAnim] = useState<{ step: number; label: string } | null>(null);

  const handleAnimationPlay = useCallback((stepIndex: number, label: string) => {
    setActiveAnim({ step: stepIndex, label });
    if (labelResetTimerRef.current !== null) {
      window.clearTimeout(labelResetTimerRef.current);
    }
    labelResetTimerRef.current = window.setTimeout(() => {
      setActiveAnim(null);
      labelResetTimerRef.current = null;
    }, 2300);
  }, []);

  useEffect(() => {
    return () => {
      if (labelResetTimerRef.current !== null) {
        window.clearTimeout(labelResetTimerRef.current);
      }
    };
  }, []);

  const handleTapButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    botTriggerRef.current?.();
  };

  useEffect(() => {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) setWebglReady(false);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      setIsSoftwareGl(detectSoftwareWebGL());
    } catch {
      setWebglReady(false);
    }
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      lastPointerMoveTimeRef.current = performance.now();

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

      if (rect && rect.width > 0 && rect.height > 0) {
        const dist = Math.hypot(e.clientX - cx, e.clientY - (rect.top + rect.height * 0.5));
        const reach = Math.max(rect.width * 0.92, 300);
        const linear = Math.max(0, Math.min(1, 1 - dist / reach));
        stageProximityRef.current = linear * linear * (3 - 2 * linear);
      }
    };

    const handleWindowPointerMove = (e: PointerEvent) => {
      if (dragAxisLockRef.current === 'none' || dragAxisLockRef.current === 'y') return;

      const dx = e.clientX - dragStartXRef.current;
      const dy = e.clientY - dragStartYRef.current;

      if (dragAxisLockRef.current === 'pending') {
        if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
        if (Math.abs(dy) >= Math.abs(dx)) {
          // Vertical scroll gesture on touch device: release drag so page scrolls smoothly
          dragAxisLockRef.current = 'y';
          isDraggingRef.current = false;
          setIsDraggingState(false);
          dragTargetYawRef.current = 0;
          return;
        }
        dragAxisLockRef.current = 'x';
        isDraggingRef.current = true;
        setIsDraggingState(true);
      }

      if (!isDraggingRef.current) return;
      if (Math.abs(dx) > 6) {
        suppressClickRef.current = true;
      }
      dragTargetYawRef.current = Math.max(-1.35, Math.min(1.35, dx * 0.0115));
    };

    const endDrag = () => {
      dragAxisLockRef.current = 'none';
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDraggingState(false);
      dragTargetYawRef.current = 0;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    };

    const resetPointer = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      stageProximityRef.current = 0;
      endDrag();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    document.addEventListener('mouseleave', resetPointer);
    window.addEventListener('blur', resetPointer);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      document.removeEventListener('mouseleave', resetPointer);
      window.removeEventListener('blur', resetPointer);
    };
  }, [prefersReducedMotion]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.button !== 0) return;
    suppressClickRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    lastPointerMoveTimeRef.current = performance.now();

    if (e.pointerType === 'touch') {
      dragAxisLockRef.current = 'pending';
    } else {
      dragAxisLockRef.current = 'mouse';
      isDraggingRef.current = true;
      setIsDraggingState(true);
    }
  };

  return (
    <div className="relative w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[400px] xl:max-w-[430px] mx-auto flex flex-col items-center">
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        className="relative w-full aspect-[10/11] select-none touch-pan-y cursor-grab active:cursor-grabbing"
        aria-label={liveStatusText || 'Interactive 3D WebGL Muse AI companion bot'}
      >
        {webglReady ? (
          <Canvas
            dpr={isSoftwareGl ? 1 : [1, 2]}
            camera={{ position: [0, 0.16, 4.65], fov: 36 }}
            gl={{
              alpha: true,
              antialias: !isSoftwareGl,
              powerPreference: 'high-performance',
            }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 0.98;
            }}
            className="w-full h-full"
          >
            {/* Gallery Studio 3-Point Rig + Warm Shoulder & Helmet Rim Halo */}
            <hemisphereLight args={['#FFFDF9', '#DFD3C0', 0.45]} />
            <directionalLight position={[4.2, 6.2, 5.2]} intensity={1.15} color="#FFF9EE" />
            <directionalLight position={[-3.8, 3.2, -3.8]} intensity={1.35} color="#FF8A5B" />
            <directionalLight position={[3.8, 3.5, -3.6]} intensity={1.15} color="#FFD07B" />
            <directionalLight position={[0, -2.5, 3.2]} intensity={0.32} color="#F7EFE2" />

            <ProceduralStudioEnvironment />

            <MuseCompanionModel
              pointerRef={pointerRef}
              stageProximityRef={stageProximityRef}
              dragTargetYawRef={dragTargetYawRef}
              isDraggingRef={isDraggingRef}
              lastPointerMoveTimeRef={lastPointerMoveTimeRef}
              suppressClickRef={suppressClickRef}
              isDraggingState={isDraggingState}
              reducedMotion={prefersReducedMotion}
              isSoftwareGl={isSoftwareGl}
              aiState={aiState}
              triggerActionRef={botTriggerRef}
              onAnimationPlay={handleAnimationPlay}
            />
          </Canvas>
        ) : (
          <div className="w-full h-full flex items-center justify-center rounded-3xl border border-[#111111]/10 bg-[#EDE7DC]/70 text-xs font-mono text-[#111111]/60">
            3D Stage requires WebGL
          </div>
        )}
      </div>

      {webglReady && (
        <div className="mt-2 sm:mt-2.5 flex justify-center select-none">
          <button
            type="button"
            id="hero-bot-tap-btn"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={handleTapButtonClick}
            aria-label="Tap AI bot to play an animation"
            className={`font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] cursor-pointer transition-colors duration-200 underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39]/45 rounded-sm whitespace-nowrap ${
              activeAnim
                ? 'text-[#D95D39] decoration-[#D95D39]/55'
                : 'text-[#111111]/50 decoration-[#111111]/22 hover:text-[#D95D39] hover:decoration-[#D95D39]/60'
            }`}
          >
            {activeAnim ? activeAnim.label : 'Tap'}
          </button>
        </div>
      )}
    </div>
  );
};
