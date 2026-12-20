import * as THREE from 'three';

/**
 * Builds a clean, artifact-free beveled rounded-rectangle / pill BufferGeometry
 * with independent XY corner radius and Z bevel thickness (eliminates normal inversion
 * when XY corner radius exceeds half-depth).
 */
export function createRoundedPillGeometry(
  width: number,
  height: number,
  cornerRadius: number,
  depth: number,
  bevelSize = 0.016,
  bevelThickness = 0.016,
  bevelSegments = 5
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(cornerRadius, hw - 0.001, hh - 0.001);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    curveSegments: 28,
    bevelEnabled: bevelSize > 0 && bevelThickness > 0,
    bevelSize,
    bevelThickness,
    bevelSegments,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Probes WebGL renderer info once without leaking a context.
 * Used strictly to scale expensive multi-pass rendering cost (DPR, transmission)
 * on software rasterizers while keeping identical scene geometry and design.
 */
export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

/**
 * Generates a subtle, soft satin-porcelain plinth texture with delicate concentric rings
 * (no harsh mechanical ticks) for a clean gallery-sculpture aesthetic.
 */
export function createPorcelainPlinthTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    ctx.fillStyle = '#EAE3D5';
    ctx.fillRect(0, 0, size, size);

    const radial = ctx.createRadialGradient(cx, cy, 30, cx, cy, size * 0.49);
    radial.addColorStop(0, 'rgba(255, 251, 244, 0.55)');
    radial.addColorStop(0.68, 'rgba(234, 227, 213, 0.0)');
    radial.addColorStop(1, 'rgba(42, 36, 29, 0.06)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, size, size);

    // One ultra-delicate champagne ring inlay
    ctx.strokeStyle = 'rgba(229, 154, 56, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 206, 0, Math.PI * 2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a silky curved optical glass reflection streak for the rounded visor.
 */
export function createGlassSheenTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    // Primary upper-left studio softbox reflection arc
    ctx.save();
    ctx.translate(width * 0.31, height * 0.24);
    ctx.rotate(-0.42);

    const grad = ctx.createLinearGradient(0, -56, 0, 56);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(0.45, 'rgba(255, 252, 246, 0.22)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.08)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 155, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Secondary delicate lower-right lens catchlight arc
    ctx.save();
    ctx.translate(width * 0.72, height * 0.78);
    ctx.rotate(-0.38);
    const rimGrad = ctx.createLinearGradient(0, -24, 0, 24);
    rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    rimGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.12)');
    rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 82, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Smooth rounded-rectangle OLED visor ambient aura shader:
 * Uses exact rounded-box SDF masking for buttery-smooth interior depth,
 * gentle breathing edge glow, and zero flickering scanlines.
 */
export function createMuseVisorGlowMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uActivity: { value: 0.1 },
      uHover: { value: 0 },
      uPrimaryColor: { value: new THREE.Color('#7DD3FC') },
      uWarmColor: { value: new THREE.Color('#F5B062') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uActivity;
      uniform float uHover;
      uniform vec3 uPrimaryColor;
      uniform vec3 uWarmColor;

      float sdRoundedBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      void main() {
        vec2 p = (vUv - 0.5) * vec2(1.42, 1.0);
        float d = sdRoundedBox(p, vec2(0.66, 0.45), 0.34);

        // Smooth interior velvet edge halo (no harsh lines or sweep flicker)
        float innerEdge = smoothstep(-0.22, -0.02, d) * (1.0 - smoothstep(-0.02, 0.015, d));
        float centerAmbient = (1.0 - smoothstep(0.0, 0.45, length(p * vec2(0.7, 1.0)))) * 0.09;

        // Subtle calm breath only when actively thinking/streaming
        float gentleBreath = 0.88 + 0.12 * sin(uTime * 2.2);
        float rimStrength = (0.09 + uHover * 0.07 + uActivity * 0.14) * gentleBreath;

        vec3 glowCol = mix(uPrimaryColor, uWarmColor, 0.15 + uHover * 0.18);
        float mask = 1.0 - smoothstep(-0.02, 0.01, d);
        float alpha = clamp(innerEdge * rimStrength + centerAmbient * (0.6 + uActivity * 0.5), 0.0, 0.32) * mask;

        gl_FragColor = vec4(glowCol, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}


