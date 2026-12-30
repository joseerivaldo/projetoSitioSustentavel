import * as THREE from 'three';

function makeCanvas(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function seeded(s = 1337) {
  let seed = s >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function configureTex(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGrass() {
  const size = 512, c = makeCanvas(size), ctx = c.getContext('2d');
  const rng = seeded(101);
  ctx.fillStyle = '#4e7d3c';
  ctx.fillRect(0, 0, size, size);

  // Soft tonal patches
  for (let i = 0; i < 160; i++) {
    const x = rng() * size, y = rng() * size, r = 18 + rng() * 55;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const tint = rng() > 0.5 ? 'rgba(98,148,62,0.22)' : 'rgba(56,92,42,0.20)';
    g.addColorStop(0, tint);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Grass blades
  for (let i = 0; i < 6500; i++) {
    const x = rng() * size, y = rng() * size;
    const len = 4 + rng() * 9, ang = -Math.PI / 2 + (rng() - 0.5) * 0.9;
    const bright = 80 + Math.floor(rng() * 58);
    ctx.strokeStyle = `rgba(${Math.floor(bright * 0.72)},${bright + 28},${Math.floor(bright * 0.44)},0.55)`;
    ctx.lineWidth = 0.9 + rng() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  return configureTex(c, 8, 8, true);
}

function createSoil() {
  const size = 512, c = makeCanvas(size), ctx = c.getContext('2d');
  const b = makeCanvas(size), bctx = b.getContext('2d');
  const rng = seeded(202);
  ctx.fillStyle = '#735336';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rng() * size, y = rng() * size, r = 10 + rng() * 38;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const dark = rng() > 0.48;
    g.addColorStop(0, dark ? 'rgba(72,48,28,0.28)' : 'rgba(138,100,62,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 8000; i++) {
    const x = rng() * size, y = rng() * size, r = 0.8 + rng() * 2.4;
    const v = 65 + Math.floor(rng() * 75);
    ctx.fillStyle = `rgba(${v + 28},${Math.floor(v * 0.82)},${Math.floor(v * 0.56)},0.65)`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    const bv = 80 + Math.floor(rng() * 140);
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.55)`;
    bctx.beginPath(); bctx.arc(x, y, r, 0, Math.PI * 2); bctx.fill();
  }
  return {
    map: configureTex(c, 3, 3, true),
    bumpMap: configureTex(b, 3, 3, false)
  };
}

function createPath() {
  const size = 512, c = makeCanvas(size), ctx = c.getContext('2d');
  const b = makeCanvas(size), bctx = b.getContext('2d');
  const rng = seeded(303);
  ctx.fillStyle = '#b98e62';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = rng() * size, y = rng() * size, r = 14 + rng() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rng() > 0.5 ? 'rgba(150,108,70,0.22)' : 'rgba(208,168,120,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Small compacted laterite gravel pebbles
  for (let i = 0; i < 4200; i++) {
    const x = rng() * size, y = rng() * size, r = 0.8 + rng() * 2.8;
    const tone = rng();
    ctx.fillStyle = tone > 0.7 ? 'rgba(218,195,168,0.55)' : (tone > 0.35 ? 'rgba(138,94,58,0.5)' : 'rgba(165,120,78,0.5)');
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.2, r * 0.8, rng() * 3.14, 0, Math.PI * 2); ctx.fill();
    const bv = tone > 0.5 ? 190 : 75;
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.45)`;
    bctx.beginPath(); bctx.arc(x, y, r, 0, Math.PI * 2); bctx.fill();
  }
  return {
    map: configureTex(c, 3, 4, true),
    bumpMap: configureTex(b, 3, 4, false)
  };
}

function createMulch() {
  const size = 512, c = makeCanvas(size), ctx = c.getContext('2d');
  const b = makeCanvas(size), bctx = b.getContext('2d');
  const rng = seeded(404);
  ctx.fillStyle = '#6e5231';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#606060';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3400; i++) {
    const x = rng() * size, y = rng() * size;
    const len = 8 + rng() * 22, w = 2 + rng() * 5, ang = rng() * Math.PI * 2;
    const pick = rng();
    const col = pick > 0.7 ? '#b58d52' : (pick > 0.35 ? '#8f6938' : '#523b21');
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, 0, len * 0.5, w * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const bv = pick > 0.5 ? 210 : 95;
    bctx.save(); bctx.translate(x, y); bctx.rotate(ang);
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.65)`;
    bctx.beginPath(); bctx.ellipse(0, 0, len * 0.5, w * 0.5, 0, 0, Math.PI * 2); bctx.fill();
    bctx.restore();
  }
  return {
    map: configureTex(c, 2, 2, true),
    bumpMap: configureTex(b, 2, 2, false)
  };
}

function createWood() {
  const size = 512, c = makeCanvas(size), ctx = c.getContext('2d');
  const b = makeCanvas(size), bctx = b.getContext('2d');
  const rng = seeded(505);
  ctx.fillStyle = '#8b613c';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, size, size);

  const planks = 6;
  const ph = size / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    const delta = Math.floor((rng() - 0.5) * 26);
    ctx.fillStyle = `rgb(${139 + delta},${96 + Math.floor(delta * 0.75)},${60 + Math.floor(delta * 0.5)})`;
    ctx.fillRect(0, y0, size, ph);

    // Grain streaks
    for (let g = 0; g < 65; g++) {
      const gy = y0 + rng() * ph;
      ctx.strokeStyle = rng() > 0.45 ? 'rgba(68,42,20,0.22)' : 'rgba(195,148,96,0.16)';
      ctx.lineWidth = 0.8 + rng() * 2.0;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= size; x += 32) {
        ctx.lineTo(x, gy + Math.sin(x * 0.02 + g) * 2.2);
      }
      ctx.stroke();
      bctx.strokeStyle = rng() > 0.5 ? 'rgba(200,200,200,0.25)' : 'rgba(60,60,60,0.25)';
      bctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(size, gy); bctx.stroke();
    }
    // Plank seam
    ctx.fillStyle = 'rgba(38,24,12,0.72)';
    ctx.fillRect(0, y0, size, 2.5);
    bctx.fillStyle = '#181818';
    bctx.fillRect(0, y0, size, 3);
  }
  return {
    map: configureTex(c, 1, 1, true),
    bumpMap: configureTex(b, 1, 1, false)
  };
}

function createRoof(tint = '#7b7166') {
  const size = 512, c = makeCanvas(size), ctx = c.getContext('2d');
  const b = makeCanvas(size), bctx = b.getContext('2d');
  const rng = seeded(606);
  const col = new THREE.Color(tint);
  const waves = 14;
  for (let x = 0; x < size; x++) {
    const s = Math.sin((x / size) * waves * Math.PI * 2) * 0.5 + 0.5;
    const f = 0.72 + s * 0.36;
    const r = Math.min(255, Math.round(col.r * 255 * f));
    const g = Math.min(255, Math.round(col.g * 255 * f));
    const bl = Math.min(255, Math.round(col.b * 255 * f));
    ctx.fillStyle = `rgb(${r},${g},${bl})`;
    ctx.fillRect(x, 0, 1, size);
    const bv = Math.round(s * 255);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, 0, 1, size);
  }
  // Subtle weathering & moss hints from Amazon humidity
  for (let i = 0; i < 120; i++) {
    const x = rng() * size, y = rng() * size, r = 8 + rng() * 32;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rng() > 0.65 ? 'rgba(65,82,48,0.18)' : 'rgba(42,38,34,0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return {
    map: configureTex(c, 2, 1, true),
    bumpMap: configureTex(b, 2, 1, false)
  };
}

function createConcrete() {
  const size = 512, c = makeCanvas(size), ctx = c.getContext('2d');
  const b = makeCanvas(size), bctx = b.getContext('2d');
  const rng = seeded(707);
  ctx.fillStyle = '#a3a198';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 160; i++) {
    const x = rng() * size, y = rng() * size, r = 14 + rng() * 52;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rng() > 0.5 ? 'rgba(130,126,118,0.25)' : 'rgba(182,180,170,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 5000; i++) {
    const x = rng() * size, y = rng() * size, r = 0.7 + rng() * 2;
    const v = 105 + Math.floor(rng() * 90);
    ctx.fillStyle = `rgba(${v},${v},${v - 5},0.35)`;
    ctx.fillRect(x, y, r, r);
    bctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    bctx.fillRect(x, y, r, r);
  }
  return {
    map: configureTex(c, 2, 1, true),
    bumpMap: configureTex(b, 2, 1, false)
  };
}

function createWireMesh() {
  const size = 256, c = makeCanvas(size), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(205,212,216,0.72)';
  ctx.lineWidth = 3.2;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
  }
  return configureTex(c, 4, 2, true);
}

function createSombrite() {
  const size = 256, c = makeCanvas(size), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = 'rgba(18,22,24,0.34)';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(12,15,17,0.72)';
  ctx.lineWidth = 2.0;
  for (let i = 0; i <= size; i += 10) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
  }
  return configureTex(c, 3, 2, true);
}

function createWaterNormals() {
  const size = 512, c = makeCanvas(size), ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const h = (u, v) => {
    const a = u * Math.PI * 2, b = v * Math.PI * 2;
    return (
      Math.sin(a * 3 + b * 2) * 0.35 +
      Math.cos(a * 5 - b * 4) * 0.25 +
      Math.sin(a * 8 + b * 7) * 0.16 +
      Math.cos(a * 11 - b * 9) * 0.12 +
      Math.sin(a * 15 + b * 13) * 0.07 +
      Math.cos(a * 2 - b * 6) * 0.18
    );
  };
  const eps = 1 / size;
  const strength = 2.6;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const dx = (h(u + eps, v) - h(u - eps, v)) * strength;
      const dy = (h(u, v + eps) - h(u, v - eps)) * strength;
      let nx = -dx, ny = -dy, nz = 1.0;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      const idx = (y * size + x) * 4;
      d[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return configureTex(c, 1, 1, false);
}

function createPalmFrondAlpha() {
  // Orientada ao longo do eixo +U (x: 0..w = base→ponta, y: 0..h = largura)
  const w = 512, h = 256, c = makeCanvas(w);
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const rng = seeded(808);
  ctx.clearRect(0, 0, w, h);

  const mid = h / 2;
  // Ráquis central
  ctx.strokeStyle = '#6c9138';
  ctx.lineCap = 'round';
  for (let x = 0; x < w - 12; x += 6) {
    const t = x / w;
    ctx.lineWidth = Math.max(1.5, 9 * (1 - t * 0.85));
    ctx.beginPath(); ctx.moveTo(x, mid); ctx.lineTo(x + 7, mid); ctx.stroke();
  }
  // Folíolos pinados individuais
  const pairs = 34;
  for (let i = 1; i < pairs; i++) {
    const t = i / pairs;
    const x0 = 18 + t * (w - 32);
    const len = Math.sin(Math.pow(t, 0.72) * Math.PI) * (h * 0.48) + 8;
    const lw = (1 - t * 0.45) * 9.5 + 3;
    const tilt = 12 + t * 28;
    for (const side of [-1, 1]) {
      const shade = 0.82 + rng() * 0.34;
      const r = Math.round(52 * shade), g = Math.round(134 * shade), b = Math.round(48 * shade);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.moveTo(x0 - lw * 0.45, mid);
      ctx.quadraticCurveTo(x0 + tilt * 0.55, mid + side * len * 0.55, x0 + tilt, mid + side * len);
      ctx.quadraticCurveTo(x0 + tilt * 0.35 - lw * 0.35, mid + side * len * 0.5, x0 + lw * 0.45, mid);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createBananaLeafAlpha() {
  const w = 512, h = 256, c = makeCanvas(w);
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const rng = seeded(909);
  ctx.clearRect(0, 0, w, h);
  const mid = h / 2;

  // Silhueta larga arredondada com leves rasgos de vento
  for (let side of [-1, 1]) {
    let x = 14;
    while (x < w - 18) {
      const segW = 24 + rng() * 44;
      const x1 = Math.min(w - 14, x + segW);
      const t0 = x / w, t1 = x1 / w;
      const hw0 = Math.sin(Math.pow(t0, 0.65) * Math.PI) * (h * 0.44);
      const hw1 = Math.sin(Math.pow(t1, 0.65) * Math.PI) * (h * 0.44);
      const shade = 0.88 + rng() * 0.22;
      ctx.fillStyle = `rgb(${Math.round(80 * shade)},${Math.round(162 * shade)},${Math.round(52 * shade)})`;
      ctx.beginPath();
      ctx.moveTo(x, mid);
      ctx.lineTo(x + 2, mid + side * hw0);
      ctx.lineTo(x1 - 2, mid + side * hw1);
      ctx.lineTo(x1, mid);
      ctx.closePath();
      ctx.fill();
      // Subtle parallel veins
      ctx.strokeStyle = 'rgba(42,96,26,0.32)';
      ctx.lineWidth = 1.4;
      for (let vx = x + 6; vx < x1 - 4; vx += 8) {
        const vt = vx / w;
        const vhw = Math.sin(Math.pow(vt, 0.65) * Math.PI) * (h * 0.43);
        ctx.beginPath(); ctx.moveTo(vx, mid); ctx.lineTo(vx + 5, mid + side * vhw); ctx.stroke();
      }
      x = x1 + (rng() > 0.58 ? 4 + rng() * 5 : 0);
    }
  }
  // Nervura central robusta
  ctx.strokeStyle = '#92b84c';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w - 16, mid); ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createGrassBlade() {
  const w = 128, h = 256, c = makeCanvas(w);
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const rng = seeded(1010);
  ctx.clearRect(0, 0, w, h);

  const blades = 7;
  for (let i = 0; i < blades; i++) {
    const bx = 18 + (i / (blades - 1)) * (w - 36) + (rng() - 0.5) * 10;
    const tipX = bx + (rng() - 0.5) * 46;
    const bh = 110 + rng() * 125;
    const bw = 7 + rng() * 5;
    const grad = ctx.createLinearGradient(0, h, 0, h - bh);
    grad.addColorStop(0, '#365c29');
    grad.addColorStop(0.55, '#5b943e');
    grad.addColorStop(1, '#8cc255');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx - bw, h);
    ctx.quadraticCurveTo(bx - bw * 0.25, h - bh * 0.55, tipX, h - bh);
    ctx.quadraticCurveTo(bx + bw * 0.4, h - bh * 0.55, bx + bw, h);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createBark() {
  const size = 256, c = makeCanvas(size), ctx = c.getContext('2d');
  const b = makeCanvas(size), bctx = b.getContext('2d');
  const rng = seeded(1111);
  ctx.fillStyle = '#6c523b'; ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const x = rng() * size, y = rng() * size, lw = 2 + rng() * 5, lh = 16 + rng() * 48;
    const dark = rng() > 0.45;
    ctx.fillStyle = dark ? 'rgba(48,34,22,0.42)' : 'rgba(138,108,82,0.34)';
    ctx.fillRect(x, y, lw, lh);
    bctx.fillStyle = dark ? 'rgba(55,55,55,0.5)' : 'rgba(195,195,195,0.45)';
    bctx.fillRect(x, y, lw, lh);
  }
  return { map: configureTex(c, 1, 2, true), bumpMap: configureTex(b, 1, 2, false) };
}

export function buildTextures() {
  return {
    grass: createGrass(),
    soil: createSoil(),
    path: createPath(),
    mulch: createMulch(),
    wood: createWood(),
    roofFiber: createRoof('#7f766b'),
    roofClay: createRoof('#8f5d42'),
    concrete: createConcrete(),
    wire: createWireMesh(),
    sombrite: createSombrite(),
    waterNormals: createWaterNormals(),
    palmFrondAlpha: createPalmFrondAlpha(),
    bananaLeafAlpha: createBananaLeafAlpha(),
    grassBlade: createGrassBlade(),
    bark: createBark()
  };
}
