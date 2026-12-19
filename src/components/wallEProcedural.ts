import * as THREE from 'three';

/**
 * Deterministic pseudo-random helper for repeatable weathering/rust patterns.
 */
function seeded(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Generates high-detail weathered ochre-yellow front compactor panel texture
 * with authentic chipped paint, rust edges, rivets, panel seams, and crisp "WALL·E" red-E logo.
 */
export function createWallEFrontPanelTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 420;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich golden-ochre industrial paint base
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#E9A738');
    bg.addColorStop(0.45, '#D48622');
    bg.addColorStop(0.85, '#B26318');
    bg.addColorStop(1, '#7D3E10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle vertical rainwater streaks & sun-bleached patches
    for (let i = 0; i < 65; i += 1) {
      const x = seeded(i * 3) * width;
      const w = 2 + seeded(i * 3 + 1) * 10;
      const h = 80 + seeded(i * 3 + 2) * (height - 80);
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(92, 40, 10, 0.14)' : 'rgba(255, 232, 168, 0.08)';
      ctx.fillRect(x, 0, w, h);
    }

    // Chipped dark-rust patches around perimeter and corners
    for (let i = 0; i < 75; i += 1) {
      const edge = i % 4;
      let px = 0;
      let py = 0;
      if (edge === 0) {
        px = seeded(i + 10) * width;
        py = seeded(i + 20) * 32;
      } else if (edge === 1) {
        px = seeded(i + 30) * width;
        py = height - seeded(i + 40) * 48;
      } else if (edge === 2) {
        px = seeded(i + 50) * 36;
        py = seeded(i + 60) * height;
      } else {
        px = width - seeded(i + 70) * 36;
        py = seeded(i + 80) * height;
      }
      const rx = 4 + seeded(i + 90) * 16;
      const ry = 3 + seeded(i + 100) * 10;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(72, 30, 10, 0.34)' : 'rgba(130, 58, 16, 0.25)';
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, seeded(i + 110) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer recessed compactor door seam & inner bevel shadow
    ctx.strokeStyle = 'rgba(42, 20, 6, 0.68)';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 18, width - 40, height - 36);
    ctx.strokeStyle = 'rgba(255, 234, 186, 0.32)';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 24, width - 52, height - 48);

    // Subtle horizontal stiffening ridge line across lower-middle door
    ctx.fillStyle = 'rgba(48, 22, 6, 0.22)';
    ctx.fillRect(28, height - 118, width - 56, 4);
    ctx.fillStyle = 'rgba(255, 230, 178, 0.22)';
    ctx.fillRect(28, height - 114, width - 56, 2);

    // Crisp metal rivets around door perimeter
    const rivetCoords: [number, number][] = [];
    for (let x = 44; x <= width - 44; x += 106) {
      rivetCoords.push([x, 42], [x, height - 40]);
    }
    for (let y = 110; y <= height - 100; y += 98) {
      rivetCoords.push([42, y], [width - 42, y]);
    }
    for (const [rx, ry] of rivetCoords) {
      ctx.fillStyle = 'rgba(38, 18, 6, 0.55)';
      ctx.beginPath();
      ctx.arc(rx + 1.5, ry + 1.5, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B87628';
      ctx.beginPath();
      ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 238, 196, 0.5)';
      ctx.beginPath();
      ctx.arc(rx - 1.8, ry - 1.8, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bottom rust & soil dust gradient
    const grime = ctx.createLinearGradient(0, height * 0.72, 0, height);
    grime.addColorStop(0, 'rgba(68, 28, 8, 0)');
    grime.addColorStop(1, 'rgba(48, 20, 6, 0.52)');
    ctx.fillStyle = grime;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    // Signature "WALL·E" Logo at bottom-right matching movie stills
    const logoY = height - 74;
    ctx.fillStyle = '#18120E';
    ctx.font = '900 62px "Inter", "Arial Black", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('WALL', 142, logoY);

    ctx.fillStyle = '#2B1F17';
    ctx.beginPath();
    ctx.arc(340, logoY + 2, 6, 0, Math.PI * 2);
    ctx.fill();

    // Red Circular E Emblem with weathered rim
    ctx.fillStyle = '#7A1A16';
    ctx.beginPath();
    ctx.arc(390, logoY, 37, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#CC2E26';
    ctx.beginPath();
    ctx.arc(390, logoY, 33, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F7F1E6';
    ctx.font = '900 44px "Inter", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('E', 390, logoY + 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates subtle brushed/pitted industrial bump texture for WALL-E's weathered steel.
 */
export function createWallEBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 480; i += 1) {
      const x = seeded(i * 5) * size;
      const y = seeded(i * 5 + 1) * size;
      const r = 1 + seeded(i * 5 + 2) * 3.5;
      const shade = Math.floor(96 + seeded(i * 5 + 3) * 64);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, r, r * 0.8);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates WALL-E's upper deck control console texture with louver speaker grille,
 * brushed dark slate bezel, red power switch, and crisp solar meter slot.
 */
export function createWallEDeckTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 160;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#1D2025';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#6C737D';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    // Subtle brushed steel divider
    ctx.fillStyle = '#4B5058';
    ctx.fillRect(244, 18, 8, height - 36);

    // Left dark speaker louver slats
    ctx.fillStyle = '#0D0F12';
    for (let y = 26; y < height - 24; y += 16) {
      ctx.fillRect(30, y, 148, 8);
      ctx.fillStyle = 'rgba(130, 140, 152, 0.25)';
      ctx.fillRect(30, y + 8, 148, 2);
      ctx.fillStyle = '#0D0F12';
    }

    // Center recessed round switch / red button
    ctx.fillStyle = '#42464D';
    ctx.beginPath();
    ctx.arc(212, height / 2, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C93228';
    ctx.beginPath();
    ctx.arc(212, height / 2, 13, 0, Math.PI * 2);
    ctx.fill();

    // Right glowing solar charge meter recess (separate glowing bars layered in 3D!)
    ctx.fillStyle = '#0B110E';
    ctx.fillRect(270, 26, 212, height - 52);
    ctx.strokeStyle = '#49525E';
    ctx.lineWidth = 4;
    ctx.strokeRect(270, 26, 212, height - 52);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates WALL-E's iconic diagonal weathered white/amber hazard stripe texture.
 */
export function createWallEStripeTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#CE7B1D';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#EFE6D5';
    for (let x = -size; x < size * 2; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 28, 0);
      ctx.lineTo(x - size + 28, size);
      ctx.lineTo(x - size, size);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle edge weathering & oil splatters
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = 'rgba(72, 34, 10, 0.22)';
      ctx.beginPath();
      ctx.arc(seeded(i * 7) * size, seeded(i * 7 + 1) * size, 3 + seeded(i * 7 + 2) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(66, 30, 8, 0.16)';
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Returns the exact closed 2D triangular caterpillar tread contour so both
 * the extruded rubber belt AND the animated individual cleat pads share one path.
 */
export function createWallETreadCurve(): THREE.CurvePath<THREE.Vector2> {
  const path = new THREE.CurvePath<THREE.Vector2>();
  const pts = [
    new THREE.Vector2(-0.34, 0.03),
    new THREE.Vector2(0.32, 0.03),
    new THREE.Vector2(0.39, 0.09),
    new THREE.Vector2(0.28, 0.25),
    new THREE.Vector2(0.14, 0.41),
    new THREE.Vector2(0.05, 0.43),
    new THREE.Vector2(-0.16, 0.34),
    new THREE.Vector2(-0.36, 0.22),
    new THREE.Vector2(-0.4, 0.12),
  ];
  for (let i = 0; i < pts.length; i += 1) {
    path.add(new THREE.LineCurve(pts[i], pts[(i + 1) % pts.length]));
  }
  return path;
}

/**
 * Builds WALL-E's beveled triangular rubber caterpillar track belt core.
 */
export function createWallETreadGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, 0.03);
  shape.lineTo(0.32, 0.03);
  shape.quadraticCurveTo(0.41, 0.03, 0.39, 0.11);
  shape.lineTo(0.18, 0.39);
  shape.quadraticCurveTo(0.11, 0.45, 0.04, 0.42);
  shape.lineTo(-0.34, 0.23);
  shape.quadraticCurveTo(-0.41, 0.19, -0.4, 0.1);
  shape.quadraticCurveTo(-0.39, 0.03, -0.34, 0.03);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    curveSegments: 18,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.1);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds WALL-E's soulful rounded-teardrop binocular eye housing (outer cream-silver shell).
 */
export function createWallEBinocularGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.135, 0.055);
  shape.quadraticCurveTo(-0.145, 0.145, -0.02, 0.145);
  shape.quadraticCurveTo(0.115, 0.145, 0.145, 0.032);
  shape.quadraticCurveTo(0.165, -0.1, 0.05, -0.128);
  shape.quadraticCurveTo(-0.088, -0.145, -0.135, -0.02);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.175,
    curveSegments: 22,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 4,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the dark recessed binocular front cavity bezel so the optical lenses sit deeply inset.
 */
export function createWallEBinoBezelGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.105, 0.042);
  shape.quadraticCurveTo(-0.115, 0.112, -0.015, 0.112);
  shape.quadraticCurveTo(0.088, 0.112, 0.112, 0.024);
  shape.quadraticCurveTo(0.128, -0.075, 0.038, -0.098);
  shape.quadraticCurveTo(-0.068, -0.112, -0.105, -0.016);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    curveSegments: 20,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 3,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}
