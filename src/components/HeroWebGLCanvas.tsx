import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface HeroWebGLCanvasProps {
  darkMode: boolean;
  paused?: boolean;
}

// Pre-allocated math helpers at module scope (zero per-frame GC)
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();
const _targetFogColor = new THREE.Color();
const _targetCoreColor = new THREE.Color();
const _targetRingColor = new THREE.Color();
const _targetWireColor = new THREE.Color();
const _targetShaderLine = new THREE.Color();
const _targetShaderBase = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const WAVE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying float vElevation;
  varying float vRadialFade;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float distFromCenter = length(pos.xy) * 0.085;
    vRadialFade = 1.0 - smoothstep(0.35, 1.05, distFromCenter);

    float waveA = sin(pos.x * 0.42 + uTime * 0.55 + uPointer.x * 0.6) * 0.24;
    float waveB = cos(pos.y * 0.36 - uTime * 0.42 + uPointer.y * 0.5) * 0.22;
    float ridge = (valueNoise(pos.xy * 0.26 + vec2(uTime * 0.14, -uTime * 0.09)) - 0.5) * 0.48;

    float elevation = (waveA + waveB + ridge) * vRadialFade;
    pos.z += elevation;
    vElevation = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WAVE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLineColor;
  uniform vec3 uBaseColor;
  uniform float uOpacityScale;
  varying vec2 vUv;
  varying float vElevation;
  varying float vRadialFade;

  void main() {
    // Crisp architectural topographic grid + contour bands
    vec2 gridUv = vUv * 32.0;
    vec2 cell = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), vec2(0.0001));
    float gridLine = 1.0 - min(min(cell.x, cell.y), 1.0);

    float contourVal = fract((vElevation + 1.0) * 6.5);
    float contourLine = 1.0 - smoothstep(0.0, 0.09, abs(contourVal - 0.5));

    float highlight = smoothstep(-0.25, 0.45, vElevation);
    vec3 col = mix(uBaseColor, uLineColor, clamp(highlight * 0.72 + contourLine * 0.42, 0.0, 1.0));

    float alpha = (gridLine * 0.26 + contourLine * 0.22 + highlight * 0.06) * vRadialFade * uOpacityScale;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.65));
  }
`;

/**
 * Interactive Three.js WebGL architectural backdrop for the Hero stage.
 * Renders a composite 7-part Neural Lattice Gyroscope + GLSL topographic shader field
 * with RoomEnvironment studio reflections, cursor/scroll damping, and software-WebGL pacing.
 */
export const HeroWebGLCanvas: React.FC<HeroWebGLCanvasProps> = ({
  darkMode,
  paused = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const darkModeRef = useRef(darkMode);
  const pausedRef = useRef(paused);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  darkModeRef.current = darkMode;
  pausedRef.current = paused;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0x000000, 0);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 720;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialFogHex = darkModeRef.current ? 0x07080b : 0xf7f3eb;
    const fog = new THREE.FogExp2(initialFogHex, 0.052);
    scene.fog = fog;

    // Mandatory RoomEnvironment PBR reflections on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.8, 9.6);

    // Balanced 3-Point Studio Lighting Rig (warm ivory key + parchment/stone fill + terracotta rim)
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(5.5, 7.0, 6.5);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xfef3c7, 0x44403c, 1.05);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xd95d39, 1.85);
    rimLight.position.set(-6.0, 2.5, -5.0);
    scene.add(rimLight);

    // =========================================================================
    // Composite 7-Part Procedural Architectural Sculpture: Neural Lattice Gyroscope
    // =========================================================================
    const sculptureGroup = new THREE.Group();
    const baseOffsetX = width >= 1024 ? 2.35 : 0;
    const baseScale = width >= 1024 ? 1.06 : 0.78;
    sculptureGroup.position.set(baseOffsetX, width >= 1024 ? 0.2 : 0.7, width >= 1024 ? -1.35 : -2.1);
    sculptureGroup.scale.setScalar(baseScale);
    scene.add(sculptureGroup);

    // Part 1: Primary faceted metallic core
    const coreGeo = new THREE.IcosahedronGeometry(1.08, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0x1e293b : 0xe7e0d4,
      metalness: 0.86,
      roughness: 0.25,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculptureGroup.add(coreMesh);

    // Part 2: Inner architectural octahedron heart (contrasting matte roughness)
    const innerGeo = new THREE.OctahedronGeometry(0.62, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: darkModeRef.current ? 0xe59a38 : 0xd95d39,
      metalness: 0.32,
      roughness: 0.55,
      emissive: new THREE.Color(0xd95d39),
      emissiveIntensity: 0.24,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    sculptureGroup.add(innerMesh);

    // Part 3: Crisp geodesic wireframe tension cage
    const wireBaseGeo = new THREE.IcosahedronGeometry(1.38, 1);
    const wireGeo = new THREE.EdgesGeometry(wireBaseGeo);
    wireBaseGeo.dispose();
    const wireMat = new THREE.LineBasicMaterial({
      color: darkModeRef.current ? 0xe59a38 : 0xd95d39,
      transparent: true,
      opacity: darkModeRef.current ? 0.34 : 0.26,
    });
    const wireCage = new THREE.LineSegments(wireGeo, wireMat);
    sculptureGroup.add(wireCage);

    // Part 4: Primary beveled extruded equatorial gimbal ring
    const ringShape = new THREE.Shape();
    ringShape.absarc(0, 0, 1.88, 0, Math.PI * 2, false);
    const ringHole = new THREE.Path();
    ringHole.absarc(0, 0, 1.72, 0, Math.PI * 2, true);
    ringShape.holes.push(ringHole);

    const extrudedRingGeo = new THREE.ExtrudeGeometry(ringShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.014,
      curveSegments: 72,
    });
    extrudedRingGeo.center();

    const brushedMetalMat = new THREE.MeshPhysicalMaterial({
      color: darkModeRef.current ? 0x94a3b8 : 0x292524,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
    });
    const primaryGimbal = new THREE.Mesh(extrudedRingGeo, brushedMetalMat);
    primaryGimbal.rotation.x = Math.PI * 0.36;
    primaryGimbal.rotation.y = Math.PI * 0.12;
    sculptureGroup.add(primaryGimbal);

    // Part 5: Secondary inclined meridian ring
    const secondaryRingGeo = new THREE.TorusGeometry(2.24, 0.022, 16, 128);
    const secondaryRingMat = new THREE.MeshStandardMaterial({
      color: darkModeRef.current ? 0xe59a38 : 0xe59a38,
      metalness: 0.72,
      roughness: 0.28,
    });
    const secondaryGimbal = new THREE.Mesh(secondaryRingGeo, secondaryRingMat);
    secondaryGimbal.rotation.set(Math.PI * 0.62, Math.PI * 0.28, 0);
    sculptureGroup.add(secondaryGimbal);

    // Part 6: Outer vernier calibration ring + 48 instanced precision ticks
    const vernierGroup = new THREE.Group();
    vernierGroup.rotation.set(Math.PI * 0.2, -Math.PI * 0.22, 0.18);
    sculptureGroup.add(vernierGroup);

    const outerRingGeo = new THREE.TorusGeometry(2.74, 0.013, 12, 144);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: darkModeRef.current ? 0x64748b : 0x78716c,
      metalness: 0.85,
      roughness: 0.28,
    });
    const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
    vernierGroup.add(outerRingMesh);

    const tickCount = 48;
    const tickGeo = new THREE.BoxGeometry(0.02, 0.1, 0.02);
    const tickMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.78,
      roughness: 0.28,
    });
    const tickInstances = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    tickInstances.frustumCulled = false;

    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 4 === 0;
      const r = 2.74;
      _dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      _dummy.rotation.set(0, 0, angle - Math.PI / 2);
      _dummy.scale.set(isMajor ? 1.35 : 0.85, isMajor ? 1.55 : 0.85, 1);
      _dummy.updateMatrix();
      tickInstances.setMatrixAt(i, _dummy.matrix);
      _tempColor.setHex(isMajor ? 0xd95d39 : 0x78716c);
      tickInstances.setColorAt(i, _tempColor);
    }
    tickInstances.instanceMatrix.needsUpdate = true;
    if (tickInstances.instanceColor) tickInstances.instanceColor.needsUpdate = true;
    tickInstances.computeBoundingSphere();
    vernierGroup.add(tickInstances);

    // Part 7: 56 Instanced Orbital Semantic Nodes along harmonic bands
    const nodeCount = 56;
    const nodeGeo = new THREE.OctahedronGeometry(0.052, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.65,
      roughness: 0.25,
    });
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    nodeInstances.frustumCulled = false;

    interface OrbitNode {
      radius: number;
      angle: number;
      speed: number;
      inclination: number;
      phase: number;
      scale: number;
    }
    const orbitNodes: OrbitNode[] = [];
    const paletteHex = [0xd95d39, 0xe59a38, 0x292524, 0x9a3412];

    for (let i = 0; i < nodeCount; i++) {
      const band = i % 3;
      const radius = band === 0 ? 1.62 : band === 1 ? 2.38 : 3.05;
      const angle = (i / nodeCount) * Math.PI * 2 + band * 0.7;
      const speed = (band === 0 ? 0.22 : band === 1 ? -0.15 : 0.11) * (0.85 + (i % 5) * 0.08);
      const inclination = (band - 1) * 0.52 + Math.sin(i * 1.7) * 0.24;
      const phase = i * 0.63;
      const scale = 0.85 + ((i * 37) % 30) / 100; // ±15% variation

      orbitNodes.push({ radius, angle, speed, inclination, phase, scale });
      _tempColor.setHex(paletteHex[i % paletteHex.length]);
      nodeInstances.setColorAt(i, _tempColor);
    }
    if (nodeInstances.instanceColor) nodeInstances.instanceColor.needsUpdate = true;
    sculptureGroup.add(nodeInstances);

    // Part 8: Expansive GLSL Topographic Wave Shader Field beneath the sculpture
    const waveGeo = new THREE.PlaneGeometry(24, 16, 72, 48);
    const waveMat = new THREE.ShaderMaterial({
      vertexShader: WAVE_VERTEX_SHADER,
      fragmentShader: WAVE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uLineColor: { value: new THREE.Color(darkModeRef.current ? 0xe59a38 : 0xd95d39) },
        uBaseColor: { value: new THREE.Color(darkModeRef.current ? 0x44403c : 0xa8a29e) },
        uOpacityScale: { value: darkModeRef.current ? 0.78 : 0.42 },
      },
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI * 0.42;
    waveMesh.position.set(0.8, -2.55, -2.2);
    scene.add(waveMesh);

    // Pre-warm shaders on hardware GPUs (skip on software WebGL per directive)
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth input & scroll state
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    let scrollTarget = 0;
    let scrollSmooth = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handleScroll = () => {
      const heroHeight = Math.max(container.clientHeight || 720, 480);
      scrollTarget = THREE.MathUtils.clamp(window.scrollY / heroHeight, 0, 1.3);
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      sculptureGroup.position.x = w >= 1024 ? 2.35 : w >= 640 ? 0.4 : 0;
      sculptureGroup.position.z = w >= 1024 ? -1.35 : -2.1;
      sculptureGroup.scale.setScalar(w >= 1024 ? 1.06 : 0.78);
      if (prefersReducedMotion || pausedRef.current) {
        renderer.render(scene, camera);
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();

    function updateScene(dt: number) {
      const isDark = darkModeRef.current;
      const motionActive = !prefersReducedMotion && !pausedRef.current;

      if (motionActive) {
        elapsed += dt;
      }

      // Exponential damping for pointer & scroll
      pointerSmooth.x = THREE.MathUtils.damp(pointerSmooth.x, pointerTarget.x, 4.5, dt);
      pointerSmooth.y = THREE.MathUtils.damp(pointerSmooth.y, pointerTarget.y, 4.5, dt);
      scrollSmooth = THREE.MathUtils.damp(scrollSmooth, scrollTarget, 5.5, dt);

      // Smoothly transition theme colors without tearing down WebGL
      _targetFogColor.setHex(isDark ? 0x07080b : 0xf7f3eb);
      fog.color.lerp(_targetFogColor, Math.min(1, dt * 6));

      _targetCoreColor.setHex(isDark ? 0x1e293b : 0xe7e0d4);
      coreMat.color.lerp(_targetCoreColor, Math.min(1, dt * 6));

      _targetRingColor.setHex(isDark ? 0x94a3b8 : 0x292524);
      brushedMetalMat.color.lerp(_targetRingColor, Math.min(1, dt * 6));

      _targetWireColor.setHex(isDark ? 0xe59a38 : 0xd95d39);
      wireMat.color.lerp(_targetWireColor, Math.min(1, dt * 6));
      wireMat.opacity = THREE.MathUtils.damp(wireMat.opacity, isDark ? 0.36 : 0.25, 6, dt);

      _targetShaderLine.setHex(isDark ? 0xe59a38 : 0xd95d39);
      _targetShaderBase.setHex(isDark ? 0x44403c : 0xa8a29e);
      waveMat.uniforms.uLineColor.value.lerp(_targetShaderLine, Math.min(1, dt * 6));
      waveMat.uniforms.uBaseColor.value.lerp(_targetShaderBase, Math.min(1, dt * 6));
      waveMat.uniforms.uOpacityScale.value = THREE.MathUtils.damp(
        waveMat.uniforms.uOpacityScale.value,
        isDark ? 0.78 : 0.42,
        6,
        dt
      );
      waveMat.uniforms.uTime.value = elapsed;
      waveMat.uniforms.uPointer.value.set(pointerSmooth.x, pointerSmooth.y);

      // Composite sculpture kinematics
      coreMesh.rotation.y = elapsed * 0.22 + pointerSmooth.x * 0.32;
      coreMesh.rotation.x = elapsed * 0.14 - pointerSmooth.y * 0.24;
      innerMesh.rotation.y = -elapsed * 0.45;
      innerMesh.rotation.z = elapsed * 0.3;
      wireCage.rotation.y = -elapsed * 0.12 + pointerSmooth.x * 0.18;
      wireCage.rotation.x = elapsed * 0.08;

      primaryGimbal.rotation.z = elapsed * 0.18;
      primaryGimbal.rotation.x = Math.PI * 0.36 + pointerSmooth.y * 0.18;

      secondaryGimbal.rotation.y = Math.PI * 0.28 - elapsed * 0.24;
      secondaryGimbal.rotation.x = Math.PI * 0.62 + Math.sin(elapsed * 0.3) * 0.12;

      vernierGroup.rotation.z = 0.18 + elapsed * 0.08;

      // Update instanced orbital nodes
      for (let i = 0; i < nodeCount; i++) {
        const n = orbitNodes[i];
        const a = n.angle + elapsed * n.speed;
        const x = Math.cos(a) * n.radius;
        const y = Math.sin(a) * Math.sin(n.inclination) * n.radius + Math.sin(elapsed * 0.9 + n.phase) * 0.06;
        const z = Math.sin(a) * Math.cos(n.inclination) * n.radius;

        _dummy.position.set(x, y, z);
        _dummy.rotation.set(elapsed * 0.6 + n.phase, elapsed * 0.4, 0);
        _dummy.scale.setScalar(n.scale);
        _dummy.updateMatrix();
        nodeInstances.setMatrixAt(i, _dummy.matrix);
      }
      nodeInstances.instanceMatrix.needsUpdate = true;

      // Scroll-coupled camera descent & gentle pointer parallax
      sculptureGroup.position.y = 0.35 - scrollSmooth * 1.15;
      camera.position.x = pointerSmooth.x * 0.55;
      camera.position.y = 0.8 + pointerSmooth.y * 0.35 - scrollSmooth * 0.9;
      camera.position.z = 9.6 - scrollSmooth * 0.85;
      camera.lookAt(0.75, -0.15 - scrollSmooth * 0.65, -0.8);
    }

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 100);
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Skip rendering when scrolled completely past the hero to save GPU
      if (scrollTarget < 1.25) {
        updateScene(dt);
        renderer.render(scene, camera);
      }

      if (prefersReducedMotion) {
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initial render + compute instanced bounds once populated
    updateScene(0.016);
    nodeInstances.computeBoundingSphere();
    renderer.render(scene, camera);

    if (!prefersReducedMotion) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.LineSegments).isLineSegments) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${
          darkMode
            ? 'bg-[radial-gradient(60rem_36rem_at_78%_30%,rgba(229,154,56,0.14),transparent_65%)]'
            : 'bg-[radial-gradient(60rem_36rem_at_78%_30%,rgba(217,93,57,0.1),transparent_65%)]'
        }`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
    >
      {/* Dedicated isolated WebGL mount node */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Soft bottom feather vignette so WebGL blends seamlessly into the page canvas */}
      <div
        className={`absolute inset-x-0 bottom-0 h-28 pointer-events-none ${
          darkMode
            ? 'bg-gradient-to-t from-[#07080B] via-[#07080B]/60 to-transparent'
            : 'bg-gradient-to-t from-[#F7F3EB] via-[#F7F3EB]/70 to-transparent'
        }`}
      />
    </div>
  );
};
