import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import { detectSoftwareWebGL } from './botProcedural';
import {
  createWallEBinoBezelGeometry,
  createWallEBinocularGeometry,
  createWallEBumpTexture,
  createWallEDeckTexture,
  createWallEFrontPanelTexture,
  createWallEStripeTexture,
  createWallETreadCurve,
  createWallETreadGeometry,
} from './wallEProcedural';

const CONFETTI_COUNT = 32;
const TRAIL_COUNT = 24;
const SPARK_COUNT = 16;
const TREAD_CLEAT_COUNT = 18;
const PLAY_CYCLE = 20.0; // seconds per complete WALL-E & EVE mini-story loop
const VIEW_HEIGHT = 2.0; // fixed orthographic vertical frustum (zero edge stretching!)
const FLOOR_Y = -0.82;

// Pre-allocated module-scope math helpers (zero GC inside useFrame)
const _confettiDummy = new THREE.Object3D();
const _trailDummy = new THREE.Object3D();
const _sparkDummy = new THREE.Object3D();
const _cleatDummy = new THREE.Object3D();

// Crisp background starfield coordinates (percentage-based so stars stay perfectly round)
const SKY_STARS = [
  { x: 4, y: 22, s: 1.5, o: 0.48 },
  { x: 9, y: 58, s: 1.2, o: 0.36 },
  { x: 14, y: 31, s: 2.0, o: 0.65 },
  { x: 19, y: 74, s: 1.1, o: 0.3 },
  { x: 24, y: 18, s: 1.6, o: 0.52 },
  { x: 29, y: 46, s: 1.2, o: 0.42 },
  { x: 34, y: 26, s: 1.8, o: 0.58 },
  { x: 39, y: 64, s: 1.1, o: 0.32 },
  { x: 44, y: 16, s: 1.5, o: 0.55 },
  { x: 48, y: 42, s: 2.1, o: 0.68 },
  { x: 53, y: 24, s: 1.2, o: 0.38 },
  { x: 58, y: 62, s: 1.6, o: 0.5 },
  { x: 63, y: 19, s: 1.3, o: 0.45 },
  { x: 68, y: 38, s: 2.0, o: 0.66 },
  { x: 73, y: 69, s: 1.1, o: 0.3 },
  { x: 78, y: 23, s: 1.6, o: 0.56 },
  { x: 83, y: 49, s: 1.2, o: 0.4 },
  { x: 88, y: 27, s: 1.8, o: 0.62 },
  { x: 93, y: 56, s: 1.2, o: 0.35 },
  { x: 97, y: 29, s: 1.5, o: 0.46 },
  { x: 12, y: 43, s: 1.0, o: 0.34 },
  { x: 27, y: 66, s: 1.0, o: 0.28 },
  { x: 42, y: 51, s: 1.1, o: 0.35 },
  { x: 56, y: 34, s: 1.0, o: 0.38 },
  { x: 71, y: 16, s: 1.3, o: 0.46 },
  { x: 86, y: 67, s: 1.1, o: 0.32 },
  { x: 61, y: 52, s: 1.0, o: 0.34 },
  { x: 32, y: 13, s: 1.2, o: 0.42 },
];
const _colBlue = new THREE.Color('#38BDF8');
const _colCyan = new THREE.Color('#67E8F9');
const _colIce = new THREE.Color('#E0F7FF');
const _colAmber = new THREE.Color('#F5B041');
const _colTerracotta = new THREE.Color('#D95D39');
const _colMint = new THREE.Color('#6EE7B7');
const _colWhite = new THREE.Color('#FFFFFF');

class CameoErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

/**
 * Keeps the OrthographicCamera zoom locked to container height so EVE and WALL-E
 * stay perfectly round and distortion-free at every edge of an ultrawide runway.
 */
const OrthoCameraRig: React.FC = () => {
  const { camera, size } = useThree();
  useEffect(() => {
    if (camera instanceof THREE.OrthographicCamera) {
      camera.zoom = Math.max(20, size.height / VIEW_HEIGHT);
      camera.updateProjectionMatrix();
    }
  }, [camera, size.height, size.width]);
  return null;
};

/**
 * Clean neutral studio environment so EVE renders pure pearl-white and WALL-E's
 * weathered ochre steel & brass stay crisp and color-accurate against the starry sky.
 */
const DuoStudioEnvironment: React.FC = () => (
  <Environment resolution={256} frames={1} environmentIntensity={0.96}>
    <Lightformer
      form="rect"
      intensity={2.25}
      color="#FFFFFF"
      position={[0, 5.2, 2.2]}
      scale={[7.5, 5, 1]}
      target={[0, 0, 0]}
    />
    <Lightformer
      form="rect"
      intensity={1.75}
      color="#FFF9F0"
      position={[4.2, 2.6, 3.8]}
      scale={[4.2, 5.5, 1]}
      target={[0, 0, 0]}
    />
    <Lightformer
      form="rect"
      intensity={2.35}
      color="#E6F0FF"
      position={[-4.6, 2.2, -3.2]}
      scale={[4.8, 6.5, 1]}
      target={[0, 0, 0]}
    />
    <Lightformer
      form="ring"
      intensity={1.45}
      color="#FFD394"
      position={[4.0, -1.8, -2.6]}
      scale={4.2}
      target={[0, 0, 0]}
    />
    <Lightformer
      form="rect"
      intensity={1.05}
      color="#E2E8F0"
      position={[0, -4.2, 1.8]}
      scale={[7.5, 5, 1]}
      target={[0, 0, 0]}
    />
  </Environment>
);

// =====================================================================
// EVE PROCEDURAL GEOMETRY & SCANLINE LED EYE TEXTURES
// =====================================================================

function createEveHeadGeometry(): THREE.LatheGeometry {
  const curve = new THREE.SplineCurve([
    new THREE.Vector2(0.0, -0.228),
    new THREE.Vector2(0.148, -0.22),
    new THREE.Vector2(0.288, -0.175),
    new THREE.Vector2(0.354, -0.095),
    new THREE.Vector2(0.372, -0.015),
    new THREE.Vector2(0.362, 0.082),
    new THREE.Vector2(0.312, 0.18),
    new THREE.Vector2(0.215, 0.254),
    new THREE.Vector2(0.102, 0.288),
    new THREE.Vector2(0.0, 0.296),
  ]);
  const geo = new THREE.LatheGeometry(curve.getPoints(48), 64);
  geo.scale(1.04, 1.0, 0.94);
  geo.computeVertexNormals();
  return geo;
}

function createEveTorsoGeometry(): THREE.LatheGeometry {
  const outer = new THREE.SplineCurve([
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.085, -0.562),
    new THREE.Vector2(0.175, -0.49),
    new THREE.Vector2(0.242, -0.36),
    new THREE.Vector2(0.292, -0.18),
    new THREE.Vector2(0.33, 0.02),
    new THREE.Vector2(0.348, 0.16),
    new THREE.Vector2(0.346, 0.194),
  ]);
  const lip = [
    new THREE.Vector2(0.339, 0.205),
    new THREE.Vector2(0.326, 0.206),
    new THREE.Vector2(0.316, 0.194),
  ];
  const inner = new THREE.SplineCurve([
    new THREE.Vector2(0.306, 0.174),
    new THREE.Vector2(0.268, 0.128),
    new THREE.Vector2(0.185, 0.098),
    new THREE.Vector2(0.085, 0.086),
    new THREE.Vector2(0.0, 0.083),
  ]);
  const geo = new THREE.LatheGeometry([...outer.getPoints(36), ...lip, ...inner.getPoints(18)], 64);
  geo.scale(1.0, 1.0, 0.86);
  geo.computeVertexNormals();
  return geo;
}

function evalHeadSurfaceZ(x: number, y: number): number {
  const rx = 0.372 * 1.04;
  const rz = 0.372 * 0.94;
  const ny = THREE.MathUtils.clamp((y - 0.015) / 0.28, -0.96, 0.96);
  const ryScale = Math.sqrt(Math.max(0.08, 1 - Math.pow(Math.abs(ny), 2.15) * 0.88));
  const localRx = rx * ryScale;
  const localRz = rz * ryScale;
  const nx = x / localRx;
  return localRz * Math.sqrt(Math.max(0.0, 1 - nx * nx));
}

function createEveVisorGeometry(): THREE.BufferGeometry {
  const uSegs = 40;
  const vSegs = 28;
  const rx = 0.278;
  const ryTop = 0.165;
  const ryBot = 0.132;
  const centerY = -0.005;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let j = 0; j <= vSegs; j += 1) {
    const v = j / vSegs;
    const phi = (v - 0.5) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const ySpan = sinPhi >= 0 ? ryTop : ryBot;
    const widthBoost = 1 + 0.12 * Math.max(0, -sinPhi) - 0.06 * Math.max(0, sinPhi);

    for (let i = 0; i <= uSegs; i += 1) {
      const u = i / uSegs;
      const s = (u - 0.5) * 2;
      const x = s * rx * cosPhi * widthBoost;
      const y = centerY + sinPhi * ySpan * (0.94 + 0.06 * (1 - s * s));
      const z = evalHeadSurfaceZ(x, y) + 0.0085 - (Math.abs(s) > 0.94 ? 0.002 : 0);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let j = 0; j < vSegs; j += 1) {
    for (let i = 0; i < uSegs; i += 1) {
      const a = j * (uSegs + 1) + i;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createCurvedDisplayPatch(width: number, height: number, offsetY: number, zLift: number) {
  const geo = new THREE.PlaneGeometry(width, height, 28, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i) + offsetY;
    pos.setZ(i, evalHeadSurfaceZ(x, y) + zLift);
  }
  geo.computeVertexNormals();
  return geo;
}

function createEveArmGeometry(side: -1 | 1): THREE.BufferGeometry {
  const heightSegs = 28;
  const radialSegs = 24;
  const length = 0.62;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let j = 0; j <= heightSegs; j += 1) {
    const t = j / heightSegs;
    const y = 0.08 - t * length;
    const shoulderCap = Math.sin(Math.min(1, t / 0.18) * Math.PI * 0.5);
    const taper = Math.pow(1 - t, 0.72);
    const rx = 0.012 + 0.078 * shoulderCap * taper;
    const rz = 0.008 + 0.044 * shoulderCap * taper;
    const spineX = side * (Math.sin(t * Math.PI * 0.85) * 0.046 + t * 0.052);
    const spineZ = Math.sin(t * Math.PI) * 0.025;

    for (let i = 0; i <= radialSegs; i += 1) {
      const u = i / radialSegs;
      const angle = u * Math.PI * 2;
      positions.push(
        spineX + Math.cos(angle) * rx,
        y,
        spineZ + Math.sin(angle) * rz
      );
      uvs.push(u, t);
    }
  }

  for (let j = 0; j < heightSegs; j += 1) {
    for (let i = 0; i < radialSegs; i += 1) {
      const a = j * (radialSegs + 1) + i;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

type EveEyeMood = 'normal' | 'happy' | 'blink' | 'starry';

function createEveEyeTexture(mood: EveEyeMood): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    const traceEyes = (target: CanvasRenderingContext2D) => {
      target.beginPath();
      if (mood === 'happy') {
        const paintArc = (cx: number) => {
          target.moveTo(cx - 70, 150);
          target.quadraticCurveTo(cx, 62, cx + 70, 150);
          target.quadraticCurveTo(cx, 108, cx - 70, 150);
        };
        paintArc(152);
        paintArc(360);
      } else if (mood === 'blink') {
        target.ellipse(152, 132, 66, 9, -0.1, 0, Math.PI * 2);
        target.moveTo(426, 132);
        target.ellipse(360, 132, 66, 9, 0.1, 0, Math.PI * 2);
      } else if (mood === 'starry') {
        const paintStar = (cx: number, cy: number, outer: number, inner: number) => {
          for (let i = 0; i < 8; i += 1) {
            const r = i % 2 === 0 ? outer : inner;
            const ang = (i * Math.PI) / 4 - Math.PI / 2;
            const px = cx + Math.cos(ang) * r;
            const py = cy + Math.sin(ang) * r;
            if (i === 0) target.moveTo(px, py);
            else target.lineTo(px, py);
          }
          target.closePath();
        };
        paintStar(152, 128, 62, 19);
        paintStar(360, 128, 62, 19);
      } else {
        target.ellipse(152, 128, 70, 44, -0.16, 0, Math.PI * 2);
        target.moveTo(430, 128);
        target.ellipse(360, 128, 70, 44, 0.16, 0, Math.PI * 2);
      }
    };

    ctx.save();
    ctx.shadowColor = '#0EA5E9';
    ctx.shadowBlur = 32;
    ctx.fillStyle = 'rgba(14, 165, 233, 0.58)';
    traceEyes(ctx);
    ctx.fill();
    ctx.restore();

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const octx = off.getContext('2d');
    if (octx) {
      const grad = octx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, 195);
      grad.addColorStop(0, '#7CE0FF');
      grad.addColorStop(0.52, '#22A7FF');
      grad.addColorStop(1, '#0B63E5');
      octx.fillStyle = grad;
      traceEyes(octx);
      octx.fill();

      octx.globalCompositeOperation = 'destination-out';
      octx.fillStyle = 'rgba(0, 0, 0, 0.62)';
      for (let y = 0; y < height; y += 9) {
        octx.fillRect(0, y, width, 3.2);
      }
      octx.globalCompositeOperation = 'source-over';
      ctx.drawImage(off, 0, 0);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

// =====================================================================
// COMBINED WALL-E & EVE MINI-STORY SCENE
// =====================================================================

interface PlaySceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  hoveredRef: React.MutableRefObject<boolean>;
  signalPulse: number;
  celebrateNonce: number;
  isFormFocused: boolean;
  isSubmitting: boolean;
  isDelivered: boolean;
  reducedMotion: boolean;
}

const WallEAndEveScene: React.FC<PlaySceneProps> = ({
  pointerRef,
  hoveredRef,
  signalPulse,
  celebrateNonce,
  isFormFocused,
  isSubmitting,
  isDelivered,
  reducedMotion,
}) => {
  const { viewport } = useThree();

  // EVE refs
  const eveCarrierRef = useRef<THREE.Group>(null);
  const eveFloatRef = useRef<THREE.Group>(null);
  const eveTorsoRef = useRef<THREE.Group>(null);
  const eveHeadRef = useRef<THREE.Group>(null);
  const eveEyesRef = useRef<THREE.Mesh>(null);
  const eveEyesMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const activeEveEyeRef = useRef<EveEyeMood>('normal');
  const eveLeftArmRef = useRef<THREE.Group>(null);
  const eveRightArmRef = useRef<THREE.Group>(null);
  const eveHaloRef = useRef<THREE.Mesh>(null);
  const eveHaloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const eveHaloOuterRef = useRef<THREE.Mesh>(null);
  const eveHaloOuterMatRef = useRef<THREE.MeshBasicMaterial>(null);

  // WALL-E refs
  const walleCarrierRef = useRef<THREE.Group>(null);
  const walleShadowRef = useRef<THREE.Mesh>(null);
  const walleBodyGroupRef = useRef<THREE.Group>(null);
  const walleNeckRef = useRef<THREE.Group>(null);
  const walleLeftEyeRef = useRef<THREE.Group>(null);
  const walleRightEyeRef = useRef<THREE.Group>(null);
  const walleLeftArmRef = useRef<THREE.Group>(null);
  const walleRightArmRef = useRef<THREE.Group>(null);
  const walleSproutRef = useRef<THREE.Group>(null);
  const sproutLightRef = useRef<THREE.PointLight>(null);
  const walleWheelsRef = useRef<(THREE.Group | null)[]>([]);
  const walleCleatsRef = useRef<(THREE.InstancedMesh | null)[]>([null, null]);
  const walleTreadPhaseRef = useRef(0);
  const chaseSpinDoneRef = useRef(false);

  // Effects refs
  const trailRef = useRef<THREE.InstancedMesh>(null);
  const sparkRef = useRef<THREE.InstancedMesh>(null);
  const confettiRef = useRef<THREE.InstancedMesh>(null);

  const [eveMood, setEveMood] = useState<'normal' | 'happy' | 'starry'>('normal');
  const eveMoodRef = useRef<'normal' | 'happy' | 'starry'>('normal');
  const eveMoodTimerRef = useRef<number | null>(null);

  // Play timeline & physics refs
  const storyClockRef = useRef(0);
  const eveXRef = useRef(1.1);
  const eveYRef = useRef(-0.08);
  const prevEveXRef = useRef(1.1);
  const walleXRef = useRef(-1.1);
  const prevWalleXRef = useRef(-1.1);
  const typingTimerRef = useRef(0);
  const confettiTimerRef = useRef(0);
  const sparkBurstRef = useRef(0);
  const eveSpinTargetRef = useRef(0);
  const eveSpinCurrentRef = useRef(0);
  const clickBoostRef = useRef(0);
  const eveJumpYRef = useRef(0);
  const eveJumpVelRef = useRef(0);
  const walleJumpYRef = useRef(0);
  const walleJumpVelRef = useRef(0);
  const lastPulseRef = useRef(signalPulse);
  const lastCelebrateRef = useRef(celebrateNonce);
  const blinkNextRef = useRef(2.4);
  const blinkEndRef = useRef(2.54);
  const blinkingRef = useRef(false);
  const trailAccumRef = useRef(0);
  const trailCursorRef = useRef(0);
  const trailHistRef = useRef(
    Array.from({ length: TRAIL_COUNT }, () => ({ x: 0, y: 0, z: -0.2, life: 0 }))
  );

  // EVE Assets
  const eveHeadGeo = useMemo(() => createEveHeadGeometry(), []);
  const eveTorsoGeo = useMemo(() => createEveTorsoGeometry(), []);
  const eveVisorGeo = useMemo(() => createEveVisorGeometry(), []);
  const eveDisplayGeo = useMemo(() => createCurvedDisplayPatch(0.42, 0.21, -0.002, 0.018), []);
  const eveLeftArmGeo = useMemo(() => createEveArmGeometry(-1), []);
  const eveRightArmGeo = useMemo(() => createEveArmGeometry(1), []);
  const eyeTextures = useMemo(
    () => ({
      normal: createEveEyeTexture('normal'),
      happy: createEveEyeTexture('happy'),
      blink: createEveEyeTexture('blink'),
      starry: createEveEyeTexture('starry'),
    }),
    []
  );

  // WALL-E Assets
  const walleFrontTex = useMemo(() => createWallEFrontPanelTexture(), []);
  const walleBumpTex = useMemo(() => createWallEBumpTexture(), []);
  const walleDeckTex = useMemo(() => createWallEDeckTexture(), []);
  const walleStripeTex = useMemo(() => createWallEStripeTexture(), []);
  const walleTreadGeo = useMemo(() => createWallETreadGeometry(), []);
  const walleTreadCurve = useMemo(() => createWallETreadCurve(), []);
  const walleBinoGeo = useMemo(() => createWallEBinocularGeometry(), []);
  const walleBinoBezelGeo = useMemo(() => createWallEBinoBezelGeometry(), []);

  // Multi-material face array for WALL-E's main cube body
  const walleBodyMaterials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({
        map: walleStripeTex,
        bumpMap: walleBumpTex,
        bumpScale: 0.012,
        roughness: 0.58,
        metalness: 0.26,
      }), // +X right
      new THREE.MeshStandardMaterial({
        map: walleStripeTex,
        bumpMap: walleBumpTex,
        bumpScale: 0.012,
        roughness: 0.58,
        metalness: 0.26,
      }), // -X left
      new THREE.MeshStandardMaterial({
        color: '#C47D22',
        bumpMap: walleBumpTex,
        bumpScale: 0.01,
        roughness: 0.62,
        metalness: 0.25,
      }), // +Y top
      new THREE.MeshStandardMaterial({ color: '#4B3019', roughness: 0.88, metalness: 0.22 }), // -Y bottom
      new THREE.MeshStandardMaterial({
        map: walleFrontTex,
        bumpMap: walleBumpTex,
        bumpScale: 0.014,
        roughness: 0.54,
        metalness: 0.24,
      }), // +Z front
      new THREE.MeshStandardMaterial({
        color: '#3A3632',
        bumpMap: walleBumpTex,
        bumpScale: 0.012,
        roughness: 0.72,
        metalness: 0.48,
      }), // -Z back
    ],
    [walleFrontTex, walleStripeTex, walleBumpTex]
  );

  const confettiSpecs = useMemo(
    () =>
      Array.from({ length: CONFETTI_COUNT }, (_, i) => {
        const angle = (i / CONFETTI_COUNT) * Math.PI * 2 + (i % 3) * 0.2;
        return {
          vx: Math.cos(angle) * (0.48 + (i % 4) * 0.22),
          vy: 1.45 + (i % 5) * 0.24,
          vz: Math.sin(angle) * 0.3,
          spinX: 4.5 + (i % 4) * 2.1,
          spinZ: 3.5 + (i % 5) * 1.8,
          scale: 0.028 + (i % 3) * 0.01,
          colorIdx: i % 5,
        };
      }),
    []
  );

  const sparkSpecs = useMemo(
    () =>
      Array.from({ length: SPARK_COUNT }, (_, i) => ({
        angle: (i / SPARK_COUNT) * Math.PI * 2,
        speed: 0.48 + (i % 4) * 0.19,
        rise: 0.36 + (i % 5) * 0.13,
      })),
    []
  );

  useEffect(() => {
    if (confettiRef.current) {
      const palette = [_colBlue, _colCyan, _colIce, _colAmber, _colTerracotta, _colWhite];
      for (let i = 0; i < CONFETTI_COUNT; i += 1) {
        confettiRef.current.setColorAt(i, palette[i % palette.length]);
      }
      if (confettiRef.current.instanceColor) {
        confettiRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (sparkRef.current) {
      const palette = [_colMint, _colCyan, _colIce, _colAmber];
      for (let i = 0; i < SPARK_COUNT; i += 1) {
        sparkRef.current.setColorAt(i, palette[i % palette.length]);
      }
      if (sparkRef.current.instanceColor) {
        sparkRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [confettiSpecs]);

  // Dispose all procedural GPU assets cleanly on unmount
  useEffect(() => {
    return () => {
      eveHeadGeo.dispose();
      eveTorsoGeo.dispose();
      eveVisorGeo.dispose();
      eveDisplayGeo.dispose();
      eveLeftArmGeo.dispose();
      eveRightArmGeo.dispose();
      eyeTextures.normal.dispose();
      eyeTextures.happy.dispose();
      eyeTextures.blink.dispose();
      eyeTextures.starry.dispose();
      walleFrontTex.dispose();
      walleBumpTex.dispose();
      walleDeckTex.dispose();
      walleStripeTex.dispose();
      walleTreadGeo.dispose();
      walleBinoGeo.dispose();
      walleBinoBezelGeo.dispose();
      walleBodyMaterials.forEach((m) => m.dispose());
      if (eveMoodTimerRef.current !== null) window.clearTimeout(eveMoodTimerRef.current);
    };
  }, [
    eveHeadGeo,
    eveTorsoGeo,
    eveVisorGeo,
    eveDisplayGeo,
    eveLeftArmGeo,
    eveRightArmGeo,
    eyeTextures,
    walleFrontTex,
    walleBumpTex,
    walleDeckTex,
    walleStripeTex,
    walleTreadGeo,
    walleBinoGeo,
    walleBinoBezelGeo,
    walleBodyMaterials,
  ]);

  const showEveMood = (next: 'normal' | 'happy' | 'starry', ms: number) => {
    eveMoodRef.current = next;
    setEveMood(next);
    if (eveMoodTimerRef.current !== null) window.clearTimeout(eveMoodTimerRef.current);
    eveMoodTimerRef.current = window.setTimeout(() => {
      eveMoodRef.current = 'normal';
      setEveMood('normal');
    }, ms);
  };

  useEffect(() => {
    if (signalPulse !== lastPulseRef.current) {
      lastPulseRef.current = signalPulse;
      if (reducedMotion) return;
      typingTimerRef.current = 1.6;
      if (signalPulse % 7 === 1) {
        showEveMood('happy', 1000);
      }
    }
  }, [signalPulse, reducedMotion]);

  // Celebratory reunion when inquiry is delivered!
  useEffect(() => {
    if (celebrateNonce !== lastCelebrateRef.current) {
      lastCelebrateRef.current = celebrateNonce;
      if (reducedMotion) {
        showEveMood('starry', 2400);
        return;
      }
      confettiTimerRef.current = 2.5;
      eveSpinTargetRef.current += Math.PI * 2;
      eveJumpVelRef.current = 1.8;
      walleJumpVelRef.current = 1.65;
      sparkBurstRef.current = 1.2;
      showEveMood('starry', 2700);
    }
  }, [celebrateNonce, reducedMotion]);

  const handleStageClick = () => {
    if (reducedMotion) {
      showEveMood('happy', 1200);
      return;
    }
    clickBoostRef.current = 1.4;
    eveSpinTargetRef.current += Math.PI * 2;
    eveJumpVelRef.current = 1.5;
    walleJumpVelRef.current = 1.45;
    sparkBurstRef.current = 1.0;
    showEveMood(eveMood === 'happy' ? 'starry' : 'happy', 1500);
  };

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      storyClockRef.current = (storyClockRef.current + delta) % PLAY_CYCLE;
    }
    const sc = storyClockRef.current;

    typingTimerRef.current = Math.max(0, typingTimerRef.current - delta);
    confettiTimerRef.current = Math.max(0, confettiTimerRef.current - delta);
    sparkBurstRef.current = Math.max(0, sparkBurstRef.current - delta);
    clickBoostRef.current = Math.max(0, clickBoostRef.current - delta);

    // Jump physics
    if (eveJumpYRef.current > 0 || eveJumpVelRef.current !== 0) {
      eveJumpYRef.current += eveJumpVelRef.current * delta;
      eveJumpVelRef.current -= 7.2 * delta;
      if (eveJumpYRef.current <= 0) {
        eveJumpYRef.current = 0;
        eveJumpVelRef.current = 0;
      }
    }
    if (walleJumpYRef.current > 0 || walleJumpVelRef.current !== 0) {
      walleJumpYRef.current += walleJumpVelRef.current * delta;
      walleJumpVelRef.current -= 7.6 * delta;
      if (walleJumpYRef.current <= 0) {
        walleJumpYRef.current = 0;
        walleJumpVelRef.current = 0;
      }
    }

    eveSpinCurrentRef.current = THREE.MathUtils.damp(
      eveSpinCurrentRef.current,
      eveSpinTargetRef.current,
      6.0,
      delta
    );

    const activeForm = typingTimerRef.current > 0 || isFormFocused || isSubmitting;
    const isCelebrating = confettiTimerRef.current > 0.25;
    const halfSpan = Math.max(1.2, Math.min(viewport.width * 0.5 - 0.95, 7.6));

    // Story Phase Selection
    let phase: 'patrol' | 'greet' | 'gift' | 'chase' | 'celebrate' = 'patrol';
    if (isCelebrating) phase = 'celebrate';
    else if (sc < 5.2) phase = 'patrol';
    else if (sc < 9.2) phase = 'greet';
    else if (sc < 14.0) phase = 'gift';
    else phase = 'chase';

    // Target X/Y choreography for WALL-E & EVE
    let walleTargetX = -halfSpan * 0.35;
    let eveTargetX = halfSpan * 0.35;
    let eveTargetY = 0.0;
    let walleShowSprout = false;
    let eveShyFold = false;
    let eveWave = false;
    let walleWave = false;

    if (reducedMotion) {
      walleTargetX = -0.82;
      eveTargetX = 0.82;
      eveTargetY = -0.05;
    } else if (phase === 'celebrate') {
      walleTargetX = -0.62;
      eveTargetX = 0.62;
      eveTargetY = 0.02;
      walleWave = true;
      eveWave = true;
      walleShowSprout = true;
    } else if (phase === 'patrol') {
      chaseSpinDoneRef.current = false;
      // WALL-E trundles smoothly from far left toward center-left; EVE swoops playfully wide
      const u = sc / 5.2;
      walleTargetX = THREE.MathUtils.lerp(-halfSpan * 0.78, -0.82, u);
      eveTargetX = Math.sin(u * Math.PI * 1.65 - 0.4) * (halfSpan * 0.82);
      eveTargetY = 0.08 + Math.sin(u * Math.PI * 3.3) * 0.14;
    } else if (phase === 'greet') {
      // Face-to-face friendly greeting near center!
      walleTargetX = -0.78;
      eveTargetX = 0.68;
      eveTargetY = -0.1;
      walleWave = true;
      eveWave = true;
    } else if (phase === 'gift') {
      // WALL-E offers the tiny glowing green seedling sprout; EVE folds arms shyly & giggles!
      walleTargetX = -0.7;
      eveTargetX = 0.56;
      eveTargetY = -0.12;
      walleShowSprout = true;
      eveShyFold = true;
      if (sc > 10.6 && sc < 10.8 && sparkBurstRef.current <= 0.1) {
        sparkBurstRef.current = 1.05;
      }
    } else {
      // Joyful delighted spin right as EVE zooms out of the sprout gift into playful chase!
      if (!chaseSpinDoneRef.current && !reducedMotion) {
        chaseSpinDoneRef.current = true;
        eveSpinTargetRef.current += Math.PI * 2;
      }
      const u = (sc - 14.0) / 6.0;
      eveTargetX = Math.cos(u * Math.PI * 1.35) * (halfSpan * 0.88);
      eveTargetY = 0.08 + Math.sin(u * Math.PI * 2.5) * 0.14;
      walleTargetX = THREE.MathUtils.lerp(-0.7, halfSpan * 0.48, Math.min(1, u * 1.05));
    }

    if (activeForm && !isCelebrating && !reducedMotion) {
      walleTargetX = Math.min(halfSpan * 0.68, walleTargetX + 0.5);
      eveTargetX = Math.min(halfSpan * 0.82, eveTargetX + 0.6);
    }

    // Smoothly damp positions
    walleXRef.current = THREE.MathUtils.damp(walleXRef.current, walleTargetX, 2.3, delta);
    eveXRef.current = THREE.MathUtils.damp(eveXRef.current, eveTargetX, 2.8, delta);
    eveYRef.current = THREE.MathUtils.damp(eveYRef.current, eveTargetY, 3.2, delta);

    const walleVx = (walleXRef.current - prevWalleXRef.current) / Math.max(delta, 0.001);
    const eveVx = (eveXRef.current - prevEveXRef.current) / Math.max(delta, 0.001);
    prevWalleXRef.current = walleXRef.current;
    prevEveXRef.current = eveXRef.current;

    const walleDir = THREE.MathUtils.clamp(walleVx / 1.1, -1, 1);
    const eveDir = THREE.MathUtils.clamp(eveVx / 1.6, -1, 1);
    const facingEachOther = phase === 'greet' || phase === 'gift' || phase === 'celebrate' || reducedMotion;

    // -----------------------------------------------------------------
    // WALL-E KINEMATICS (Grounded tank treads on FLOOR_Y)
    // -----------------------------------------------------------------
    if (walleCarrierRef.current) {
      walleCarrierRef.current.position.x = walleXRef.current;
      walleCarrierRef.current.position.y = FLOOR_Y + walleJumpYRef.current;
    }
    if (walleShadowRef.current) {
      walleShadowRef.current.position.x = walleXRef.current;
      const shadowScale = Math.max(0.45, 1 - walleJumpYRef.current * 0.48);
      walleShadowRef.current.scale.set(shadowScale, shadowScale * 0.48, 1);
    }

    if (walleBodyGroupRef.current) {
      const chugBob = reducedMotion
        ? 0
        : Math.abs(Math.sin(t * 9.5)) * 0.015 * Math.min(1, Math.abs(walleVx)) +
          (phase === 'gift' ? Math.abs(Math.sin(t * 4.2)) * 0.016 : 0);
      const lookYaw = facingEachOther
        ? (eveXRef.current >= walleXRef.current ? 0.52 : -0.52) +
          (phase === 'gift' && !reducedMotion ? Math.sin(t * 2.8) * 0.08 : 0)
        : Math.abs(walleDir) > 0.1
        ? walleDir * 0.62
        : 0.35;
      const excitedWiggle =
        !reducedMotion && (phase === 'celebrate' || clickBoostRef.current > 0.15)
          ? Math.sin(t * 14) * 0.075
          : phase === 'gift' && !reducedMotion
          ? Math.sin(t * 3.8) * 0.032
          : 0;
      walleBodyGroupRef.current.position.y = chugBob;
      walleBodyGroupRef.current.rotation.y = THREE.MathUtils.damp(
        walleBodyGroupRef.current.rotation.y,
        lookYaw,
        5.5,
        delta
      );
      walleBodyGroupRef.current.rotation.z = THREE.MathUtils.damp(
        walleBodyGroupRef.current.rotation.z,
        reducedMotion ? 0 : -walleDir * 0.06 + excitedWiggle,
        7,
        delta
      );
    }

    // Roll tank tread sprocket wheels & march rubber cleats along triangular track contour
    walleWheelsRef.current.forEach((wheel) => {
      if (wheel) wheel.rotation.z -= walleVx * delta * 3.8;
    });
    walleTreadPhaseRef.current =
      ((walleTreadPhaseRef.current - walleVx * delta * 0.65) % 1 + 1) % 1;
    for (let side = 0; side < 2; side += 1) {
      const mesh = walleCleatsRef.current[side];
      if (!mesh) continue;
      for (let i = 0; i < TREAD_CLEAT_COUNT; i += 1) {
        const u = (i / TREAD_CLEAT_COUNT + walleTreadPhaseRef.current) % 1;
        const pt = walleTreadCurve.getPointAt(u);
        const tan = walleTreadCurve.getTangentAt(u);
        // Outward normal for counter-clockwise curve in XY is (tan.y, -tan.x)
        _cleatDummy.position.set(pt.x + tan.y * 0.015, pt.y - tan.x * 0.015, 0);
        _cleatDummy.rotation.set(0, 0, Math.atan2(tan.y, tan.x));
        _cleatDummy.scale.set(1, 1, 1);
        _cleatDummy.updateMatrix();
        mesh.setMatrixAt(i, _cleatDummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    // WALL-E Neck & iconic puppy-tilt binocular eyes looking up at EVE
    if (walleNeckRef.current) {
      const dx = eveXRef.current - walleXRef.current;
      const pitchUp = facingEachOther ? -0.24 : -0.06 + (activeForm ? -0.1 : 0);
      const yawFollow = THREE.MathUtils.clamp(dx * 0.18, -0.35, 0.35);
      const curiousTilt = reducedMotion
        ? 0
        : phase === 'greet' || phase === 'gift'
        ? Math.sin(t * 2.1) * 0.095 + 0.06
        : Math.sin(t * 1.1) * 0.04;
      walleNeckRef.current.rotation.x = THREE.MathUtils.damp(
        walleNeckRef.current.rotation.x,
        pitchUp,
        6,
        delta
      );
      walleNeckRef.current.rotation.y = THREE.MathUtils.damp(
        walleNeckRef.current.rotation.y,
        yawFollow * 0.45,
        6,
        delta
      );
      walleNeckRef.current.rotation.z = THREE.MathUtils.damp(
        walleNeckRef.current.rotation.z,
        curiousTilt,
        5,
        delta
      );
    }

    if (walleLeftEyeRef.current && walleRightEyeRef.current) {
      // Soulful puppy-dog droop angle when offering seedling sprout; perked up when waving!
      const droopBase = walleShowSprout ? 0.25 : walleWave ? 0.05 : 0.14;
      const eyeBreathe = reducedMotion ? 0 : Math.sin(t * 3.0) * 0.018;
      walleLeftEyeRef.current.rotation.z = THREE.MathUtils.damp(
        walleLeftEyeRef.current.rotation.z,
        droopBase + eyeBreathe,
        7,
        delta
      );
      walleRightEyeRef.current.rotation.z = THREE.MathUtils.damp(
        walleRightEyeRef.current.rotation.z,
        -droopBase - eyeBreathe,
        7,
        delta
      );
    }

    // WALL-E Mechanical Arms (waving, gently offering sprout, celebrating!)
    if (walleLeftArmRef.current && walleRightArmRef.current) {
      const celebrating = phase === 'celebrate' || clickBoostRef.current > 0.2;
      const sproutTwiddle = walleShowSprout && !reducedMotion ? Math.sin(t * 5.2) * 0.06 : 0;
      const leftX = walleShowSprout
        ? -0.96 + sproutTwiddle
        : celebrating
        ? -2.2 + Math.sin(t * 11) * 0.28
        : walleWave
        ? -1.15 + Math.sin(t * 6.5) * 0.18
        : -0.28 + Math.sin(t * 2.2) * 0.08;
      const rightX = walleShowSprout
        ? -0.96 - sproutTwiddle
        : walleWave || celebrating
        ? -2.15 + Math.cos(t * 12) * 0.34
        : -0.28 - Math.sin(t * 2.2) * 0.08;

      walleLeftArmRef.current.rotation.x = THREE.MathUtils.damp(
        walleLeftArmRef.current.rotation.x,
        leftX,
        8,
        delta
      );
      walleRightArmRef.current.rotation.x = THREE.MathUtils.damp(
        walleRightArmRef.current.rotation.x,
        rightX,
        8,
        delta
      );
    }

    if (walleSproutRef.current) {
      const sproutTarget = walleShowSprout ? 1.0 : 0.001;
      const nextS = THREE.MathUtils.damp(walleSproutRef.current.scale.x, sproutTarget, 8, delta);
      walleSproutRef.current.scale.setScalar(nextS);
      walleSproutRef.current.visible = nextS > 0.04;
      if (sproutLightRef.current) {
        const glowPulse = reducedMotion ? 0 : Math.sin(t * 4.5) * 0.08;
        sproutLightRef.current.intensity = THREE.MathUtils.damp(
          sproutLightRef.current.intensity,
          walleShowSprout ? 0.42 + glowPulse : 0,
          7,
          delta
        );
      }
    }

    // -----------------------------------------------------------------
    // EVE KINEMATICS (Glossy weightless flight + subtle hover aura)
    // -----------------------------------------------------------------
    if (eveCarrierRef.current) {
      eveCarrierRef.current.position.x = eveXRef.current;
    }
    const eveHoverHeight = Math.max(0, eveYRef.current + 0.12 + eveJumpYRef.current);
    if (eveHaloRef.current) {
      eveHaloRef.current.position.x = eveXRef.current;
      const innerPulse = reducedMotion ? 1 : 0.94 + Math.sin(t * 3.4) * 0.06;
      eveHaloRef.current.scale.setScalar(innerPulse * (0.9 + eveHoverHeight * 0.24));
      if (eveHaloMatRef.current) {
        eveHaloMatRef.current.opacity =
          0.18 + (hoveredRef.current ? 0.12 : 0) + (isCelebrating ? 0.16 : 0);
      }
    }
    if (eveHaloOuterRef.current) {
      eveHaloOuterRef.current.position.x = eveXRef.current;
      const outerPulse = reducedMotion ? 1 : 1.0 + Math.sin(t * 2.2 + 1.1) * 0.1;
      eveHaloOuterRef.current.scale.setScalar(outerPulse * (1 + eveHoverHeight * 0.3));
      if (eveHaloOuterMatRef.current) {
        eveHaloOuterMatRef.current.opacity =
          0.07 + (hoveredRef.current ? 0.06 : 0) + (isCelebrating ? 0.09 : 0);
      }
    }

    if (eveFloatRef.current) {
      const bob = reducedMotion
        ? 0
        : Math.sin(t * 2.5) * 0.044 + (eveShyFold ? Math.abs(Math.sin(t * 5.8)) * 0.025 : 0);
      eveFloatRef.current.position.y = eveYRef.current + bob + eveJumpYRef.current;
      const faceYaw = facingEachOther
        ? walleXRef.current <= eveXRef.current
          ? -0.42
          : 0.42
        : eveDir * 0.42;
      eveFloatRef.current.rotation.y = THREE.MathUtils.damp(
        eveFloatRef.current.rotation.y,
        eveSpinCurrentRef.current + faceYaw + (reducedMotion ? 0 : pointerRef.current.x * 0.14),
        6.2,
        delta
      );
    }

    if (eveTorsoRef.current) {
      const bankZ = reducedMotion ? 0 : -eveDir * 0.19 + (eveShyFold ? Math.sin(t * 6.2) * 0.065 : 0);
      const leanX = reducedMotion ? 0 : Math.abs(eveDir) * 0.13;
      eveTorsoRef.current.rotation.z = THREE.MathUtils.damp(eveTorsoRef.current.rotation.z, bankZ, 6, delta);
      eveTorsoRef.current.rotation.x = THREE.MathUtils.damp(eveTorsoRef.current.rotation.x, leanX, 6, delta);
    }

    if (eveHeadRef.current) {
      const headFloat = reducedMotion ? 0 : Math.sin(t * 2.5 - 0.5) * 0.022;
      eveHeadRef.current.position.y = 0.5 + headFloat;
      const lookPitch = eveShyFold ? 0.11 : activeForm ? 0.08 : -pointerRef.current.y * 0.1;
      const headTilt = eveShyFold
        ? -0.17 + Math.sin(t * 4.2) * 0.045
        : Math.sin(t * 1.4) * 0.065;
      eveHeadRef.current.rotation.x = THREE.MathUtils.damp(eveHeadRef.current.rotation.x, lookPitch, 7, delta);
      eveHeadRef.current.rotation.z = THREE.MathUtils.damp(eveHeadRef.current.rotation.z, headTilt, 6, delta);
    }

    // EVE Floating Blade Arms: Shy chest fold (image_4075ad79!), friendly wave, or gliding sweep!
    if (eveLeftArmRef.current && eveRightArmRef.current) {
      const celebrating = phase === 'celebrate' || clickBoostRef.current > 0.2;
      const lZ = eveShyFold ? 0.55 : celebrating ? -2.35 + Math.cos(t * 11) * 0.2 : -0.22;
      const rZ = eveShyFold ? -0.55 : eveWave || celebrating ? 2.25 + Math.sin(t * 12) * 0.24 : 0.22;
      const lX = eveShyFold ? -0.62 : 0.08;
      const rX = eveShyFold ? -0.62 : eveWave ? -0.22 : 0.08;
      const lPosX = eveShyFold ? -0.25 : -0.415;
      const rPosX = eveShyFold ? 0.25 : 0.415;

      eveLeftArmRef.current.rotation.z = THREE.MathUtils.damp(eveLeftArmRef.current.rotation.z, lZ, 8, delta);
      eveLeftArmRef.current.rotation.x = THREE.MathUtils.damp(eveLeftArmRef.current.rotation.x, lX, 8, delta);
      eveLeftArmRef.current.position.x = THREE.MathUtils.damp(eveLeftArmRef.current.position.x, lPosX, 8, delta);

      eveRightArmRef.current.rotation.z = THREE.MathUtils.damp(eveRightArmRef.current.rotation.z, rZ, 8, delta);
      eveRightArmRef.current.rotation.x = THREE.MathUtils.damp(eveRightArmRef.current.rotation.x, rX, 8, delta);
      eveRightArmRef.current.position.x = THREE.MathUtils.damp(eveRightArmRef.current.position.x, rPosX, 8, delta);
    }

    // EVE natural blinking & frame-accurate eye texture swapping (zero extra React renders)
    const currMood = eveMoodRef.current;
    if (!reducedMotion && currMood === 'normal' && !eveShyFold && phase !== 'greet') {
      if (t >= blinkNextRef.current && t < blinkEndRef.current) {
        blinkingRef.current = true;
      } else {
        blinkingRef.current = false;
        if (t >= blinkEndRef.current) {
          blinkNextRef.current = t + 2.6 + ((t * 1.43) % 2.4);
          blinkEndRef.current = blinkNextRef.current + 0.13;
        }
      }
    } else {
      blinkingRef.current = false;
    }

    const desiredEye: EveEyeMood =
      currMood === 'starry'
        ? 'starry'
        : currMood === 'happy' || phase === 'greet' || phase === 'gift' || phase === 'celebrate'
        ? 'happy'
        : blinkingRef.current
        ? 'blink'
        : 'normal';

    if (eveEyesMatRef.current && activeEveEyeRef.current !== desiredEye) {
      activeEveEyeRef.current = desiredEye;
      eveEyesMatRef.current.map = eyeTextures[desiredEye];
      eveEyesMatRef.current.needsUpdate = true;
    }

    if (eveEyesRef.current) {
      const dartX = THREE.MathUtils.clamp((walleXRef.current - eveXRef.current) * 0.008, -0.012, 0.012);
      eveEyesRef.current.position.x = THREE.MathUtils.damp(eveEyesRef.current.position.x, dartX, 8, delta);
    }

    // Slipstream trail particles behind EVE
    if (trailRef.current) {
      if (!reducedMotion) {
        trailAccumRef.current += delta;
        if (trailAccumRef.current >= 0.06 && Math.abs(eveVx) > 0.22) {
          trailAccumRef.current = 0;
          const slot = trailHistRef.current[trailCursorRef.current];
          slot.x = eveXRef.current - eveDir * 0.16;
          slot.y = eveYRef.current - 0.16 + Math.sin(t * 2.5) * 0.042 + eveJumpYRef.current;
          slot.z = -0.15;
          slot.life = 1.0;
          trailCursorRef.current = (trailCursorRef.current + 1) % TRAIL_COUNT;
        }
        for (let i = 0; i < TRAIL_COUNT; i += 1) {
          const p = trailHistRef.current[i];
          if (p.life > 0) {
            p.life = Math.max(0, p.life - delta * 1.5);
            _trailDummy.position.set(p.x, p.y, p.z);
            _trailDummy.scale.setScalar(p.life * 0.025);
          } else {
            _trailDummy.scale.setScalar(0);
          }
          _trailDummy.updateMatrix();
          trailRef.current.setMatrixAt(i, _trailDummy.matrix);
        }
        trailRef.current.instanceMatrix.needsUpdate = true;
      } else {
        trailRef.current.visible = false;
      }
    }

    // Gentle glowing glacier-cyan / mint / gold friendship sparks between them during gift/click
    if (sparkRef.current) {
      if (sparkBurstRef.current > 0 && !reducedMotion) {
        sparkRef.current.visible = true;
        const prog = 1 - Math.min(1, sparkBurstRef.current / 1.05);
        const cx = (walleXRef.current + eveXRef.current) * 0.5;
        const cy = -0.18;
        for (let i = 0; i < SPARK_COUNT; i += 1) {
          const sp = sparkSpecs[i];
          const r = prog * sp.speed;
          _sparkDummy.position.set(
            cx + Math.cos(sp.angle) * r,
            cy + prog * sp.rise + Math.sin(sp.angle) * r * 0.5,
            0.25
          );
          _sparkDummy.scale.setScalar((1 - prog) * 0.04);
          _sparkDummy.rotation.set(prog * 4, prog * 5, prog * 6);
          _sparkDummy.updateMatrix();
          sparkRef.current.setMatrixAt(i, _sparkDummy.matrix);
        }
        sparkRef.current.instanceMatrix.needsUpdate = true;
      } else {
        sparkRef.current.visible = false;
      }
    }

    // Celebratory Confetti Burst on Message Delivery
    if (confettiRef.current) {
      if (confettiTimerRef.current > 0 && !reducedMotion) {
        confettiRef.current.visible = true;
        const elapsed = 2.5 - confettiTimerRef.current;
        const fade = Math.min(1, confettiTimerRef.current / 0.55);
        const cx = (walleXRef.current + eveXRef.current) * 0.5;
        for (let i = 0; i < CONFETTI_COUNT; i += 1) {
          const spec = confettiSpecs[i];
          _confettiDummy.position.set(
            cx + spec.vx * elapsed * 0.9,
            0.05 + spec.vy * elapsed - 1.55 * elapsed * elapsed,
            spec.vz * elapsed
          );
          _confettiDummy.rotation.set(elapsed * spec.spinX, elapsed * 2.5, elapsed * spec.spinZ);
          _confettiDummy.scale.set(
            spec.scale * fade,
            spec.scale * 1.75 * fade,
            spec.scale * 0.32 * fade
          );
          _confettiDummy.updateMatrix();
          confettiRef.current.setMatrixAt(i, _confettiDummy.matrix);
        }
        confettiRef.current.instanceMatrix.needsUpdate = true;
      } else {
        confettiRef.current.visible = false;
      }
    }
  });

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        handleStageClick();
      }}
      onPointerOver={() => {
        hoveredRef.current = true;
      }}
      onPointerOut={() => {
        hoveredRef.current = false;
      }}
    >
      {/* Subtle Diamond Slipstream Trail Behind EVE */}
      <instancedMesh ref={trailRef} args={[undefined, undefined, TRAIL_COUNT]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#BAE6FD" transparent opacity={0.55} depthWrite={false} toneMapped={false} />
      </instancedMesh>

      {/* Soft Contact Ground Shadow Oval Beneath WALL-E */}
      <mesh ref={walleShadowRef} position={[-1.1, FLOOR_Y + 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.48, 1]}>
        <circleGeometry args={[0.56, 36]} />
        <meshBasicMaterial color="#0A1018" transparent opacity={0.38} depthWrite={false} />
      </mesh>

      {/* Clean Subtle Dual-Ring Hover Aura Beneath EVE */}
      <mesh ref={eveHaloRef} position={[0.6, FLOOR_Y + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.13, 0.3, 44]} />
        <meshBasicMaterial
          ref={eveHaloMatRef}
          color="#BAE6FD"
          transparent
          opacity={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={eveHaloOuterRef} position={[0.6, FLOOR_Y + 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.31, 0.48, 44]} />
        <meshBasicMaterial
          ref={eveHaloOuterMatRef}
          color="#38BDF8"
          transparent
          opacity={0.11}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ================================================================= */}
      {/* 1. WALL-E (Detailed Weathered Compactor, Cleated Treads, Optics)  */}
      {/* ================================================================= */}
      <group ref={walleCarrierRef} position={[-1.1, FLOOR_Y, 0]} scale={0.86}>
        <group ref={walleBodyGroupRef}>
          {/* Left & Right Triangular Rubber Caterpillar Treads (flush on y = 0) */}
          {[-0.405, 0.405].map((xPos, idx) => (
            <group key={idx} position={[xPos, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <mesh geometry={walleTreadGeo}>
                <meshStandardMaterial color="#1B1D21" roughness={0.92} metalness={0.1} />
              </mesh>
              {/* Animated Individual Chunky Rubber Cleat Pads */}
              <instancedMesh
                ref={(el) => {
                  walleCleatsRef.current[idx] = el;
                }}
                args={[undefined, undefined, TREAD_CLEAT_COUNT]}
                frustumCulled={false}
              >
                <boxGeometry args={[0.044, 0.028, 0.232]} />
                <meshStandardMaterial color="#272A30" roughness={0.88} metalness={0.14} />
              </instancedMesh>
              {/* Detailed Spoked Drive Wheels / Sprockets */}
              {[
                [-0.22, 0.115, 0.082],
                [0.2, 0.115, 0.082],
                [0.06, 0.305, 0.072],
              ].map(([wx, wy, wr], wIdx) => (
                <group
                  key={wIdx}
                  ref={(el) => {
                    walleWheelsRef.current[idx * 3 + wIdx] = el;
                  }}
                  position={[wx, wy, 0]}
                >
                  {/* Dark rubber inner rim */}
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[wr, wr, 0.244, 18]} />
                    <meshStandardMaterial color="#262930" roughness={0.78} metalness={0.28} />
                  </mesh>
                  {/* Brushed steel wheel dish */}
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[wr * 0.72, wr * 0.72, 0.258, 16]} />
                    <meshStandardMaterial color="#676D77" roughness={0.36} metalness={0.78} />
                  </mesh>
                  {/* Crossed spoked bars visible from both sides */}
                  <mesh>
                    <boxGeometry args={[wr * 1.48, wr * 0.26, 0.268]} />
                    <meshStandardMaterial color="#383D45" roughness={0.42} metalness={0.72} />
                  </mesh>
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <boxGeometry args={[wr * 1.48, wr * 0.26, 0.268]} />
                    <meshStandardMaterial color="#383D45" roughness={0.42} metalness={0.72} />
                  </mesh>
                  {/* Brass center axle hub */}
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[wr * 0.28, wr * 0.28, 0.282, 12]} />
                    <meshStandardMaterial color="#BA8844" roughness={0.32} metalness={0.82} />
                  </mesh>
                </group>
              ))}
              {/* Lower small tension bogie rollers */}
              {[-0.08, 0.06].map((rx, rIdx) => (
                <mesh key={rIdx} position={[rx, 0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, 0.252, 12]} />
                  <meshStandardMaterial color="#4D525B" roughness={0.44} metalness={0.72} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Angled Ochre-Rust Suspension Struts & Steel Axle Shafts joining Chassis to Treads */}
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.305, 0.195, -0.05]} rotation={[0, 0, side * 0.58]}>
                <boxGeometry args={[0.075, 0.16, 0.14]} />
                <meshStandardMaterial color="#9E5B1E" roughness={0.62} metalness={0.38} />
              </mesh>
              <mesh position={[side * 0.31, 0.14, 0.0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.032, 0.032, 0.16, 12]} />
                <meshStandardMaterial color="#3C4048" roughness={0.38} metalness={0.76} />
              </mesh>
            </group>
          ))}

          {/* Main Weathered Yellow Cube Compactor Chassis ("WALL·E" Logo Front) */}
          <mesh position={[0, 0.44, 0]} material={walleBodyMaterials}>
            <boxGeometry args={[0.58, 0.52, 0.5]} />
          </mesh>

          {/* Bottom Front Steel Skid Bumper Lip & Corner Bolts */}
          <mesh position={[0, 0.185, 0.242]} rotation={[0.18, 0, 0]}>
            <boxGeometry args={[0.6, 0.055, 0.075]} />
            <meshStandardMaterial color="#3F444C" roughness={0.48} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0.205, 0.258]}>
            <boxGeometry args={[0.54, 0.018, 0.024]} />
            <meshStandardMaterial color="#676D76" roughness={0.36} metalness={0.78} />
          </mesh>

          {/* Side Horizontal Arm Slider Rail Bars & End-Stops */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.302, 0.57, 0.01]}>
              <mesh>
                <boxGeometry args={[0.026, 0.055, 0.42]} />
                <meshStandardMaterial color="#4B5058" roughness={0.36} metalness={0.78} />
              </mesh>
              <mesh position={[0, 0, -0.215]}>
                <boxGeometry args={[0.038, 0.072, 0.03]} />
                <meshStandardMaterial color="#2C3037" roughness={0.55} metalness={0.62} />
              </mesh>
              <mesh position={[0, 0, 0.215]}>
                <boxGeometry args={[0.038, 0.072, 0.03]} />
                <meshStandardMaterial color="#2C3037" roughness={0.55} metalness={0.62} />
              </mesh>
            </group>
          ))}

          {/* Rear Gunmetal Battery / Cooling Vent Backpack */}
          <group position={[0, 0.45, -0.275]}>
            <RoundedBox args={[0.48, 0.42, 0.09]} radius={0.018} smoothness={3}>
              <meshStandardMaterial color="#2F333B" roughness={0.56} metalness={0.62} />
            </RoundedBox>
            {[-0.1, -0.02, 0.06, 0.14].map((vy, vIdx) => (
              <mesh key={vIdx} position={[0, vy, -0.048]}>
                <boxGeometry args={[0.36, 0.026, 0.014]} />
                <meshStandardMaterial color="#181B20" roughness={0.65} metalness={0.5} />
              </mesh>
            ))}
          </group>

          {/* Upper Chest Deck Console (Speaker Grille, Red Switch & Recessed Solar Bay) */}
          <mesh position={[0, 0.695, 0.255]}>
            <boxGeometry args={[0.54, 0.15, 0.06]} />
            <meshStandardMaterial map={walleDeckTex} roughness={0.46} metalness={0.34} />
          </mesh>

          {/* Glowing 3D Solar Charge Indicator Bars Inside Upper Chest Deck */}
          {[
            { y: 0.66, color: '#6EE7B7', emissive: '#10B981' },
            { y: 0.674, color: '#6EE7B7', emissive: '#10B981' },
            { y: 0.688, color: '#6EE7B7', emissive: '#10B981' },
            { y: 0.702, color: '#6EE7B7', emissive: '#10B981' },
            { y: 0.716, color: '#F6C05E', emissive: '#F59E0B' },
            { y: 0.73, color: '#F6C05E', emissive: '#F59E0B' },
          ].map((bar, bIdx) => (
            <mesh key={bIdx} position={[0.128, bar.y, 0.289]}>
              <boxGeometry args={[0.168, 0.0085, 0.008]} />
              <meshStandardMaterial
                color={bar.color}
                emissive={bar.emissive}
                emissiveIntensity={1.15}
                roughness={0.2}
                toneMapped={false}
              />
            </mesh>
          ))}

          {/* Brushed Steel Top Collar Deck & Corner Hinge Blocks */}
          <mesh position={[0, 0.722, 0]}>
            <boxGeometry args={[0.56, 0.06, 0.48]} />
            <meshStandardMaterial color="#676D76" roughness={0.38} metalness={0.72} />
          </mesh>
          {[-0.2, 0.2].map((hx, hIdx) => (
            <mesh key={hIdx} position={[hx, 0.758, 0.14]}>
              <boxGeometry args={[0.09, 0.032, 0.08]} />
              <meshStandardMaterial color="#4B5058" roughness={0.42} metalness={0.74} />
            </mesh>
          ))}

          {/* Articulated Left & Right Sliding-Rail Arms + 3-Fingered Scoop Hands */}
          {[-1, 1].map((side) => (
            <group
              key={side}
              ref={side === -1 ? walleLeftArmRef : walleRightArmRef}
              position={[side * 0.34, 0.57, 0.03]}
            >
              {/* Rail Slider Collar */}
              <RoundedBox args={[0.075, 0.095, 0.105]} radius={0.015} smoothness={3} position={[0, 0, -0.02]}>
                <meshStandardMaterial color="#464B54" roughness={0.4} metalness={0.76} />
              </RoundedBox>
              {/* Tapered Weathered Ochre Forearm Sleeve */}
              <mesh position={[0, -0.012, 0.135]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.044, 0.056, 0.27, 16]} />
                <meshStandardMaterial
                  color="#C87E22"
                  bumpMap={walleBumpTex}
                  bumpScale={0.01}
                  roughness={0.54}
                  metalness={0.36}
                />
              </mesh>
              {/* Ribbed Steel Elbow Knuckle & Brass Pivot Pin */}
              <mesh position={[0, -0.012, 0.265]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.038, 0.038, 0.105, 14]} />
                <meshStandardMaterial color="#585D66" roughness={0.34} metalness={0.8} />
              </mesh>
              <mesh position={[side * 0.056, -0.012, 0.265]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.018, 0.018, 0.016, 10]} />
                <meshStandardMaterial color="#BA8844" roughness={0.3} metalness={0.84} />
              </mesh>
              {/* Sculpted Wrist Bracket */}
              <RoundedBox args={[0.11, 0.088, 0.06]} radius={0.014} smoothness={3} position={[0, -0.012, 0.308]}>
                <meshStandardMaterial color="#4B5058" roughness={0.38} metalness={0.78} />
              </RoundedBox>
              {/* Broad Angled Lower Scoop Thumb Plate */}
              <mesh position={[0, -0.046, 0.39]} rotation={[0.24, 0, 0]}>
                <boxGeometry args={[0.138, 0.022, 0.14]} />
                <meshStandardMaterial color="#8E949E" roughness={0.36} metalness={0.78} />
              </mesh>
              {/* Two Upper Segmented Steel Claw Fingers with Brass Hinge Pins */}
              {[-0.036, 0.036].map((fx, fIdx) => (
                <group key={fIdx} position={[fx, 0.022, 0.33]}>
                  <mesh position={[0, 0, 0.055]} rotation={[-0.14, 0, 0]}>
                    <boxGeometry args={[0.058, 0.028, 0.115]} />
                    <meshStandardMaterial color="#A0A6B0" roughness={0.34} metalness={0.8} />
                  </mesh>
                  <mesh position={[0, -0.012, 0.125]} rotation={[0.18, 0, 0]}>
                    <boxGeometry args={[0.054, 0.022, 0.065]} />
                    <meshStandardMaterial color="#848A94" roughness={0.38} metalness={0.76} />
                  </mesh>
                  <mesh position={[0, 0.002, 0.095]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.011, 0.011, 0.068, 8]} />
                    <meshStandardMaterial color="#BA8844" roughness={0.32} metalness={0.82} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}

          {/* Tiny Iconic Glowing Green Seedling Sprout Offered to EVE */}
          <group ref={walleSproutRef} position={[0, 0.65, 0.44]} scale={0.001} visible={false}>
            <pointLight
              ref={sproutLightRef}
              position={[0, 0.14, 0.06]}
              color="#6EE7B7"
              intensity={0}
              distance={2.2}
              decay={2}
            />
            <mesh position={[0, -0.04, 0]}>
              <cylinderGeometry args={[0.068, 0.055, 0.1, 14]} />
              <meshStandardMaterial color="#5A3921" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.01, 0.012, 0.12, 8]} />
              <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={0.65} />
            </mesh>
            <mesh position={[-0.042, 0.11, 0]} rotation={[0, 0, 0.7]} scale={[1.4, 0.55, 0.6]}>
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshStandardMaterial color="#6EE7B7" emissive="#10B981" emissiveIntensity={0.85} toneMapped={false} />
            </mesh>
            <mesh position={[0.042, 0.11, 0]} rotation={[0, 0, -0.7]} scale={[1.4, 0.55, 0.6]}>
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshStandardMaterial color="#6EE7B7" emissive="#10B981" emissiveIntensity={0.85} toneMapped={false} />
            </mesh>
          </group>

          {/* Articulated Twin-Jointed Hydraulic Neck Stalk & Dual Binocular Eyes */}
          <group ref={walleNeckRef} position={[0, 0.75, 0.02]}>
            {/* Lower Bolted Collar Turret */}
            <mesh position={[0, 0.025, 0]}>
              <cylinderGeometry args={[0.088, 0.105, 0.05, 16]} />
              <meshStandardMaterial color="#4B5058" roughness={0.4} metalness={0.76} />
            </mesh>
            {/* Primary Angled Ochre-Rust Neck Strut */}
            <mesh position={[0, 0.145, 0.018]} rotation={[0.18, 0, 0]}>
              <boxGeometry args={[0.072, 0.25, 0.084]} />
              <meshStandardMaterial color="#A8621E" roughness={0.56} metalness={0.42} />
            </mesh>
            {/* Mid-Neck Brass Pivot Cylinder Joint */}
            <mesh position={[0, 0.14, 0.022]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.036, 0.036, 0.118, 14]} />
              <meshStandardMaterial color="#BA8844" roughness={0.3} metalness={0.84} />
            </mesh>
            {/* Twin Thin Brushed-Steel Side Hydraulic Piston Rods */}
            {[-0.052, 0.052].map((px, pIdx) => (
              <mesh key={pIdx} position={[px, 0.145, 0.012]} rotation={[0.18, 0, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.255, 10]} />
                <meshStandardMaterial color="#AEB4BE" roughness={0.22} metalness={0.88} />
              </mesh>
            ))}
            {/* Upper Eye-Pod Yoke Crossbar */}
            <mesh position={[0, 0.285, 0.045]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.034, 0.034, 0.21, 14]} />
              <meshStandardMaterial color="#3F444C" roughness={0.38} metalness={0.78} />
            </mesh>
            <mesh position={[0, 0.285, 0.045]}>
              <boxGeometry args={[0.09, 0.072, 0.082]} />
              <meshStandardMaterial color="#585D66" roughness={0.42} metalness={0.72} />
            </mesh>

            {/* Left & Right Multi-Layered Pixar Optical Binocular Eye Pods */}
            {[-0.148, 0.148].map((xPos, idx) => (
              <group
                key={idx}
                ref={idx === 0 ? walleLeftEyeRef : walleRightEyeRef}
                position={[xPos, 0.325, 0.072]}
              >
                {/* Outer Cream-Silver Stepped Teardrop Housing */}
                <mesh geometry={walleBinoGeo} scale={[idx === 0 ? 1 : -1, 1, 1]}>
                  <meshStandardMaterial color="#CBC6BC" roughness={0.42} metalness={0.44} />
                </mesh>
                {/* Recessed Dark Cavity Bezel */}
                <mesh
                  geometry={walleBinoBezelGeo}
                  position={[0, -0.002, 0.093]}
                  scale={[idx === 0 ? 1 : -1, 1, 1]}
                >
                  <meshStandardMaterial color="#181C22" roughness={0.46} metalness={0.58} />
                </mesh>
                {/* Top Protective Brow Hinge Cap */}
                <mesh position={[idx === 0 ? -0.02 : 0.02, 0.128, 0.02]}>
                  <boxGeometry args={[0.085, 0.024, 0.09]} />
                  <meshStandardMaterial color="#545962" roughness={0.44} metalness={0.74} />
                </mesh>
                {/* Anodized Dark Lens Barrel */}
                <mesh position={[0, -0.004, 0.104]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.068, 0.072, 0.032, 24]} />
                  <meshStandardMaterial color="#10141A" roughness={0.26} metalness={0.72} />
                </mesh>
                {/* Brushed-Silver Machined Aperture Ring */}
                <mesh position={[0, -0.004, 0.119]}>
                  <torusGeometry args={[0.058, 0.0075, 12, 28]} />
                  <meshStandardMaterial color="#BCC2CC" roughness={0.22} metalness={0.88} />
                </mesh>
                {/* Inner Dark Optical Iris Ring */}
                <mesh position={[0, -0.004, 0.112]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.052, 0.052, 0.012, 24]} />
                  <meshStandardMaterial color="#0A1220" roughness={0.35} metalness={0.55} />
                </mesh>
                {/* Glossy Convex Sapphire-Dark Curved Glass Lens Dome */}
                <mesh position={[0, -0.004, 0.112]} scale={[1, 1, 0.44]}>
                  <sphereGeometry args={[0.053, 20, 20]} />
                  <meshPhysicalMaterial
                    color="#0B1F35"
                    roughness={0.04}
                    metalness={0.18}
                    clearcoat={1.0}
                    clearcoatRoughness={0.02}
                    envMapIntensity={1.8}
                  />
                </mesh>
                {/* Dual Crisp Specular Catchlight Glints */}
                <mesh position={[-0.019, 0.017, 0.136]}>
                  <sphereGeometry args={[0.014, 12, 12]} />
                  <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
                </mesh>
                <mesh position={[0.018, -0.021, 0.135]}>
                  <sphereGeometry args={[0.0065, 10, 10]} />
                  <meshBasicMaterial color="#DFF2FF" toneMapped={false} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* 2. EVE (Glossy Pearl-White Floating Egg, Blue Scanline Eyes)      */}
      {/* ================================================================= */}
      <group ref={eveCarrierRef} position={[1.1, 0, 0]}>
        <group ref={eveFloatRef} scale={0.62}>
          <group ref={eveTorsoRef}>
            <mesh geometry={eveTorsoGeo}>
              <meshPhysicalMaterial
                color="#F4F7FB"
                roughness={0.14}
                metalness={0.04}
                clearcoat={1.0}
                clearcoatRoughness={0.04}
                envMapIntensity={1.18}
                sheen={0.22}
                sheenColor="#DCEBFF"
              />
            </mesh>

            {/* Subtle shadow disc inside hollow neck bowl */}
            <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.0, 0.86, 1]}>
              <circleGeometry args={[0.255, 36]} />
              <meshBasicMaterial color="#1A2433" transparent opacity={0.24} depthWrite={false} />
            </mesh>

            {/* Left & Right Floating Blade-Paddle Arms */}
            <group ref={eveLeftArmRef} position={[-0.415, 0.08, 0.02]}>
              <mesh geometry={eveLeftArmGeo}>
                <meshPhysicalMaterial
                  color="#F2F6FA"
                  roughness={0.15}
                  metalness={0.04}
                  clearcoat={1.0}
                  clearcoatRoughness={0.05}
                  envMapIntensity={1.18}
                />
              </mesh>
            </group>
            <group ref={eveRightArmRef} position={[0.415, 0.08, 0.02]}>
              <mesh geometry={eveRightArmGeo}>
                <meshPhysicalMaterial
                  color="#F2F6FA"
                  roughness={0.15}
                  metalness={0.04}
                  clearcoat={1.0}
                  clearcoatRoughness={0.05}
                  envMapIntensity={1.18}
                />
              </mesh>
            </group>

            {/* Floating Detached Dome Head + Curved Black Visor + Blue Scanline Eyes */}
            <group ref={eveHeadRef} position={[0, 0.5, 0]}>
              <mesh geometry={eveHeadGeo}>
                <meshPhysicalMaterial
                  color="#F6F9FD"
                  roughness={0.12}
                  metalness={0.04}
                  clearcoat={1.0}
                  clearcoatRoughness={0.035}
                  envMapIntensity={1.22}
                  sheen={0.25}
                  sheenColor="#DCEBFF"
                />
              </mesh>
              <mesh geometry={eveVisorGeo} renderOrder={1}>
                <meshPhysicalMaterial
                  color="#04060A"
                  roughness={0.05}
                  metalness={0.08}
                  clearcoat={1.0}
                  clearcoatRoughness={0.02}
                  envMapIntensity={0.85}
                />
              </mesh>
              <mesh ref={eveEyesRef} geometry={eveDisplayGeo} renderOrder={2}>
                <meshBasicMaterial
                  ref={eveEyesMatRef}
                  map={eyeTextures.normal}
                  transparent
                  opacity={0.96}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* Friendship Spark Burst (Seedling Gift / Click) */}
      <instancedMesh ref={sparkRef} args={[undefined, undefined, SPARK_COUNT]} frustumCulled={false} visible={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FFE29A" emissiveIntensity={1.6} toneMapped={false} />
      </instancedMesh>

      {/* Celebratory Confetti Burst (Message Delivered!) */}
      <instancedMesh ref={confettiRef} args={[undefined, undefined, CONFETTI_COUNT]} frustumCulled={false} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#38BDF8" emissiveIntensity={0.85} roughness={0.2} />
      </instancedMesh>
    </group>
  );
};

export interface ContactCompanionCameoProps {
  signalPulse: number;
  celebrateNonce: number;
  isFormFocused: boolean;
  isSubmitting: boolean;
  isDelivered: boolean;
}

export const ContactCompanionCameo: React.FC<ContactCompanionCameoProps> = ({
  signalPulse,
  celebrateNonce,
  isFormFocused,
  isSubmitting,
  isDelivered,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [canRenderWebGL, setCanRenderWebGL] = useState(true);
  const [hovered, setHovered] = useState(false);

  const pointerRef = useRef({ x: 0, y: 0 });
  const hoveredRef = useRef(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) {
        setCanRenderWebGL(false);
        return;
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setCanRenderWebGL(false);
    }
  }, []);

  if (!canRenderWebGL) {
    return null;
  }

  return (
    <CameoErrorBoundary>
      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
          }
        }}
        onPointerEnter={() => {
          hoveredRef.current = true;
          setHovered(true);
        }}
        onPointerLeave={() => {
          hoveredRef.current = false;
          setHovered(false);
          pointerRef.current.x = 0;
          pointerRef.current.y = 0;
        }}
        role="img"
        aria-label="Interactive 3D WALL-E and EVE playing along the footer border"
        className={`relative w-full h-[126px] sm:h-[144px] overflow-hidden rounded-t-2xl select-none touch-pan-y ${
          hovered ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {/* Serene Glacier Night-Sky / Deep-Space Backdrop Strictly Behind the Bots */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 95% at 50% 108%, rgba(56, 189, 248, 0.16) 0%, rgba(14, 116, 144, 0.09) 34%, rgba(30, 41, 59, 0.04) 62%, rgba(11, 11, 13, 0) 88%), radial-gradient(ellipse 46% 72% at 24% 92%, rgba(125, 211, 252, 0.1) 0%, rgba(11, 11, 13, 0) 70%), radial-gradient(ellipse 48% 72% at 76% 96%, rgba(99, 102, 241, 0.11) 0%, rgba(11, 11, 13, 0) 72%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 9%, black 91%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 24%, black 100%)',
            WebkitMaskComposite: 'source-in',
            maskImage:
              'linear-gradient(to right, transparent 0%, black 9%, black 91%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 24%, black 100%)',
            maskComposite: 'intersect',
          }}
        >
          {/* Delicate Crisp Distant Stars */}
          {SKY_STARS.map((star, idx) => (
            <span
              key={idx}
              className="absolute rounded-full bg-[#E8F4FF]"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.s}px`,
                height: `${star.s}px`,
                opacity: star.o,
              }}
            />
          ))}
        </div>

        <Canvas
          orthographic
          dpr={isSoftwareGl ? 1 : [1, 2]}
          camera={{ position: [0, 0, 10], zoom: 68, near: 0.1, far: 40 }}
          gl={{
            antialias: !isSoftwareGl,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          className="relative z-10"
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.06;
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
        >
          <OrthoCameraRig />
          <DuoStudioEnvironment />
          {/* Clean, Neutral True-Color Studio Lighting for Crisp Bots */}
          <hemisphereLight args={['#F5F8FC', '#2B2219', 0.68]} />
          <directionalLight position={[3.2, 4.5, 5.0]} intensity={1.38} color="#FFFBF5" />
          <directionalLight position={[-4.2, 2.2, -3.0]} intensity={1.08} color="#D8E8FF" />
          <WallEAndEveScene
            pointerRef={pointerRef}
            hoveredRef={hoveredRef}
            signalPulse={signalPulse}
            celebrateNonce={celebrateNonce}
            isFormFocused={isFormFocused}
            isSubmitting={isSubmitting}
            isDelivered={isDelivered}
            reducedMotion={prefersReducedMotion}
          />
        </Canvas>
      </div>
    </CameoErrorBoundary>
  );
};
