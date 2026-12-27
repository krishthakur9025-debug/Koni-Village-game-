import * as THREE from 'three';

const FONT_HI = '"Noto Sans Devanagari", "Kohinoor Devanagari", "Mangal", sans-serif';
const FONT_EN = '"DM Sans", system-ui, sans-serif';

export interface ProceduralMaterialSet {
  textures: THREE.Texture[];
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  villageRoadMap: THREE.CanvasTexture;
  villageRoadBump: THREE.CanvasTexture;
  groundMap: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  mustardFieldMap: THREE.CanvasTexture;
  wheatFieldMap: THREE.CanvasTexture;
  paverMap: THREE.CanvasTexture;
  corrugatedMap: THREE.CanvasTexture;
  houseFacadeMap: THREE.CanvasTexture;
  cementBrickRoadMap: THREE.CanvasTexture;
  windowGlassMap: THREE.CanvasTexture;
  windowEmissiveMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finishTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

function seededNoise(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralMaterialSet {
  const textures: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // 1. Highway Asphalt (with subtle aggregate + center yellow/white dash)
  const [ac, actx] = makeCanvas(512, 512);
  const randA = seededNoise(101);
  actx.fillStyle = '#333538';
  actx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = randA() * 512;
    const y = randA() * 512;
    const v = 38 + Math.floor(randA() * 34);
    actx.fillStyle = `rgb(${v},${v},${v + 2})`;
    actx.fillRect(x, y, 2, 2);
  }
  // Dusty edge shoulders
  const leftGrad = actx.createLinearGradient(0, 0, 64, 0);
  leftGrad.addColorStop(0, 'rgba(138, 108, 74, 0.7)');
  leftGrad.addColorStop(1, 'rgba(138, 108, 74, 0)');
  actx.fillStyle = leftGrad;
  actx.fillRect(0, 0, 64, 512);
  const rightGrad = actx.createLinearGradient(448, 0, 512, 0);
  rightGrad.addColorStop(0, 'rgba(138, 108, 74, 0)');
  rightGrad.addColorStop(1, 'rgba(138, 108, 74, 0.7)');
  actx.fillStyle = rightGrad;
  actx.fillRect(448, 0, 64, 512);
  // Edge white lines
  actx.fillStyle = 'rgba(242, 236, 220, 0.8)';
  actx.fillRect(28, 0, 6, 512);
  actx.fillRect(478, 0, 6, 512);
  // Center dashed yellow line
  actx.fillStyle = '#e4b73f';
  actx.fillRect(250, 32, 12, 190);
  actx.fillRect(250, 290, 12, 190);
  const asphaltMap = track(finishTexture(ac, true, maxAnisotropy));

  // Asphalt Bump
  const [abc, abctx] = makeCanvas(256, 256);
  const randAB = seededNoise(102);
  abctx.fillStyle = '#808080';
  abctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    const v = 90 + Math.floor(randAB() * 90);
    abctx.fillStyle = `rgb(${v},${v},${v})`;
    abctx.fillRect(randAB() * 256, randAB() * 256, 2, 2);
  }
  const asphaltBump = track(finishTexture(abc, false, maxAnisotropy, 2, 2));

  // 2. Rural Village Road (weathered tarmac with warm dusty earth shoulders)
  const [vc, vctx] = makeCanvas(512, 512);
  const randV = seededNoise(203);
  vctx.fillStyle = '#47433e';
  vctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const v = 54 + Math.floor(randV() * 44);
    vctx.fillStyle = `rgb(${v + 4},${v},${v - 5})`;
    vctx.fillRect(randV() * 512, randV() * 512, 3, 2);
  }
  // Warm sandy dust edges
  const vL = vctx.createLinearGradient(0, 0, 82, 0);
  vL.addColorStop(0, '#9c7d56');
  vL.addColorStop(0.55, 'rgba(156,125,86,0.45)');
  vL.addColorStop(1, 'rgba(156,125,86,0)');
  vctx.fillStyle = vL;
  vctx.fillRect(0, 0, 82, 512);
  const vR = vctx.createLinearGradient(430, 0, 512, 0);
  vR.addColorStop(0, 'rgba(156,125,86,0)');
  vR.addColorStop(0.45, 'rgba(156,125,86,0.45)');
  vR.addColorStop(1, '#9c7d56');
  vctx.fillStyle = vR;
  vctx.fillRect(430, 0, 82, 512);
  // Subtle tire tracks
  vctx.fillStyle = 'rgba(28, 25, 22, 0.25)';
  vctx.fillRect(145, 0, 48, 512);
  vctx.fillRect(318, 0, 48, 512);
  // Faint center line
  vctx.fillStyle = 'rgba(235, 225, 200, 0.45)';
  vctx.fillRect(253, 30, 6, 170);
  vctx.fillRect(253, 290, 6, 170);
  const villageRoadMap = track(finishTexture(vc, true, maxAnisotropy));

  const villageRoadBump = asphaltBump;

  // 3. Rural Ground Soil & Grass
  const [gc, gctx] = makeCanvas(512, 512);
  const randG = seededNoise(304);
  gctx.fillStyle = '#6f7c44';
  gctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const x = randG() * 512;
    const y = randG() * 512;
    const r = 1 + randG() * 4;
    const pick = randG();
    if (pick < 0.45) gctx.fillStyle = 'rgba(92, 112, 48, 0.35)';
    else if (pick < 0.78) gctx.fillStyle = 'rgba(128, 134, 68, 0.3)';
    else gctx.fillStyle = 'rgba(145, 116, 74, 0.28)';
    gctx.fillRect(x, y, r, r);
  }
  const groundMap = track(finishTexture(gc, true, maxAnisotropy, 36, 48));

  // 4. Red Indian Brick Wall
  const [bc, bctx] = makeCanvas(256, 256);
  const [bbc, bbctx] = makeCanvas(256, 256);
  const randB = seededNoise(405);
  bctx.fillStyle = '#b9a894'; // mortar
  bctx.fillRect(0, 0, 256, 256);
  bbctx.fillStyle = '#383838';
  bbctx.fillRect(0, 0, 256, 256);
  const rows = 12;
  const cols = 6;
  const bh = 256 / rows;
  const bw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : bw / 2;
    for (let c = -1; c <= cols; c++) {
      const bx = c * bw + offset + 2;
      const by = r * bh + 2;
      const shade = Math.floor((randB() - 0.5) * 28);
      bctx.fillStyle = `rgb(${164 + shade},${78 + Math.floor(shade * 0.5)},${56 + Math.floor(shade * 0.4)})`;
      bctx.fillRect(bx, by, bw - 3, bh - 3);
      const bv = 190 + Math.floor((randB() - 0.5) * 40);
      bbctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bbctx.fillRect(bx, by, bw - 3, bh - 3);
    }
  }
  const brickMap = track(finishTexture(bc, true, maxAnisotropy, 2, 1.5));
  const brickBump = track(finishTexture(bbc, false, maxAnisotropy, 2, 1.5));

  // 5. Plaster micro-relief bump map
  const [pc, pctx] = makeCanvas(256, 256);
  const randP = seededNoise(506);
  pctx.fillStyle = '#808080';
  pctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const v = 108 + Math.floor(randP() * 44);
    pctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    pctx.fillRect(randP() * 256, randP() * 256, 6, 4);
  }
  const plasterBump = track(finishTexture(pc, false, maxAnisotropy, 3, 2));

  // 6. Mustard (Sarson) Field Map — iconic UP yellow-green rows
  const [mc, mctx] = makeCanvas(256, 256);
  const randM = seededNoise(607);
  mctx.fillStyle = '#5c7c2c';
  mctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 12) {
    mctx.fillStyle = 'rgba(42, 62, 18, 0.45)';
    mctx.fillRect(x, 0, 4, 256);
  }
  for (let i = 0; i < 2400; i++) {
    const x = randM() * 256;
    const y = randM() * 256;
    const isFlower = randM() > 0.34;
    mctx.fillStyle = isFlower
      ? `hsl(${46 + randM() * 10}, ${85 + randM() * 10}%, ${50 + randM() * 12}%)`
      : `hsl(${82 + randM() * 18}, 48%, ${28 + randM() * 10}%)`;
    mctx.fillRect(x, y, 4, 4);
  }
  const mustardFieldMap = track(finishTexture(mc, true, maxAnisotropy, 4, 4));

  // 7. Wheat / Paddy Lush Green Field Map
  const [wc, wctx] = makeCanvas(256, 256);
  const randW = seededNoise(708);
  wctx.fillStyle = '#4f7a2c';
  wctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 10) {
    wctx.fillStyle = 'rgba(34, 56, 18, 0.42)';
    wctx.fillRect(x, 0, 3, 256);
  }
  for (let i = 0; i < 2200; i++) {
    const x = randW() * 256;
    const y = randW() * 256;
    wctx.fillStyle =
      randW() > 0.28
        ? `hsl(${84 + randW() * 24}, ${52 + randW() * 18}%, ${32 + randW() * 14}%)`
        : `hsl(${54 + randW() * 14}, 52%, 44%)`;
    wctx.fillRect(x, y, 3, 5);
  }
  const wheatFieldMap = track(finishTexture(wc, true, maxAnisotropy, 4, 4));

  // 8. Temple Courtyard Stone Pavers
  const [pvc, pvctx] = makeCanvas(256, 256);
  const randPV = seededNoise(809);
  pvctx.fillStyle = '#a49581';
  pvctx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const shade = Math.floor((randPV() - 0.5) * 20);
      pvctx.fillStyle = `rgb(${210 + shade},${194 + shade},${170 + shade})`;
      pvctx.fillRect(c * 64 + 3, r * 64 + 3, 58, 58);
    }
  }
  const paverMap = track(finishTexture(pvc, true, maxAnisotropy, 6, 4));

  // 9. Rolling Shutter / Corrugated Metal Texture
  const [cc, cctx] = makeCanvas(128, 256);
  cctx.fillStyle = '#5c6b78';
  cctx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 12) {
    cctx.fillStyle = 'rgba(255,255,255,0.14)';
    cctx.fillRect(0, y, 128, 3);
    cctx.fillStyle = 'rgba(0,0,0,0.28)';
    cctx.fillRect(0, y + 8, 128, 3);
  }
  const corrugatedMap = track(finishTexture(cc, true, maxAnisotropy));

  // 10. Soft radial contact shadow
  const [sc, sctx] = makeCanvas(128, 128);
  const grad = sctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(18, 12, 8, 0.52)');
  grad.addColorStop(0.55, 'rgba(18, 12, 8, 0.24)');
  grad.addColorStop(1, 'rgba(18, 12, 8, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const contactShadowMap = track(finishTexture(sc, false, 1));
  contactShadowMap.wrapS = THREE.ClampToEdgeWrapping;
  contactShadowMap.wrapT = THREE.ClampToEdgeWrapping;

  // 11. Subtle Village House Facade Texture (door, shuttered windows, plinth & eave band)
  const [hc, hctx] = makeCanvas(256, 256);
  const randH = seededNoise(911);
  hctx.fillStyle = '#f2ede4';
  hctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const shade = 228 + Math.floor((randH() - 0.5) * 26);
    hctx.fillStyle = `rgba(${shade},${shade - 4},${shade - 10},0.45)`;
    hctx.fillRect(randH() * 256, randH() * 256, 6, 4);
  }
  // Eave shadow & top terracotta fascia band
  hctx.fillStyle = 'rgba(130, 88, 60, 0.72)';
  hctx.fillRect(0, 0, 256, 18);
  // Concrete plinth base band
  hctx.fillStyle = 'rgba(102, 92, 82, 0.85)';
  hctx.fillRect(0, 224, 256, 32);
  // Center wooden doorway with warm threshold
  hctx.fillStyle = '#4e311d';
  hctx.fillRect(104, 130, 48, 96);
  hctx.strokeStyle = '#d4c3aa';
  hctx.lineWidth = 4;
  hctx.strokeRect(104, 130, 48, 96);
  // Subtle concrete overhang above doorway
  hctx.fillStyle = 'rgba(72, 66, 60, 0.55)';
  hctx.fillRect(92, 118, 72, 10);
  // Left & Right wooden-shuttered windows
  [
    [28, 128],
    [182, 128],
  ].forEach(([wx, wy]) => {
    hctx.fillStyle = '#6c5a48';
    hctx.fillRect(wx - 4, wy - 4, 54, 58);
    hctx.fillStyle = '#2d3f52';
    hctx.fillRect(wx, wy, 46, 50);
    // Window bars
    hctx.fillStyle = '#1f2937';
    hctx.fillRect(wx + 14, wy, 3, 50);
    hctx.fillRect(wx + 29, wy, 3, 50);
    hctx.fillRect(wx, wy + 24, 46, 3);
  });
  // Small upper ventilation louvers
  [
    [34, 62],
    [110, 62],
    [186, 62],
  ].forEach(([vx, vy]) => {
    hctx.fillStyle = 'rgba(55, 62, 70, 0.65)';
    hctx.fillRect(vx, vy, 36, 16);
  });
  const houseFacadeMap = track(finishTexture(hc, true, maxAnisotropy));
  houseFacadeMap.wrapS = THREE.ClampToEdgeWrapping;
  houseFacadeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 12. Interlocking Cement-Brick Road (सीमेंट ईंट / इंटरलॉकिंग रोड — Panchayat Bhawan to Sharma Niwas)
  const [cbc, cbctx] = makeCanvas(256, 256);
  const randCB = seededNoise(997);
  cbctx.fillStyle = '#5e5b56'; // mortar base
  cbctx.fillRect(0, 0, 256, 256);
  const cbRows = 16;
  const cbCols = 8;
  const cbH = 256 / cbRows;
  const cbW = 256 / cbCols;
  for (let r = 0; r < cbRows; r++) {
    const off = (r % 2) * (cbW * 0.5);
    for (let c = -1; c <= cbCols; c++) {
      const bx = c * cbW + off + 1.5;
      const by = r * cbH + 1.5;
      const isWarm = (r + c) % 3 === 0;
      const v = Math.floor((randCB() - 0.5) * 20);
      cbctx.fillStyle = isWarm
        ? `rgb(${156 + v},${118 + Math.floor(v * 0.7)},${102 + Math.floor(v * 0.6)})`
        : `rgb(${152 + v},${150 + v},${144 + v})`;
      cbctx.fillRect(bx, by, cbW - 3, cbH - 3);
      // subtle top highlight bevel
      cbctx.fillStyle = 'rgba(255,255,255,0.14)';
      cbctx.fillRect(bx, by, cbW - 3, 2);
    }
  }
  // Raised concrete edge curb bands
  cbctx.fillStyle = '#c9c2b4';
  cbctx.fillRect(0, 0, 14, 256);
  cbctx.fillRect(242, 0, 14, 256);
  cbctx.fillStyle = 'rgba(40,36,32,0.35)';
  cbctx.fillRect(14, 0, 3, 256);
  cbctx.fillRect(239, 0, 3, 256);
  const cementBrickRoadMap = track(finishTexture(cbc, true, maxAnisotropy));

  // 13. Realistic Framed Village Window Glass + Iron Grill Bars (+ matching Emissive mask)
  const [wgc, wgctx] = makeCanvas(256, 256);
  const [wec, wectx] = makeCanvas(256, 256);
  // Subtle dark slate sky-reflective glass gradient
  const wgGrad = wgctx.createLinearGradient(0, 0, 256, 256);
  wgGrad.addColorStop(0, '#415f7c');
  wgGrad.addColorStop(0.45, '#294058');
  wgGrad.addColorStop(1, '#18283a');
  wgctx.fillStyle = wgGrad;
  wgctx.fillRect(0, 0, 256, 256);
  // Soft diagonal sky reflection streaks across glass
  wgctx.fillStyle = 'rgba(215, 232, 250, 0.16)';
  wgctx.beginPath();
  wgctx.moveTo(26, 256);
  wgctx.lineTo(92, 0);
  wgctx.lineTo(132, 0);
  wgctx.lineTo(66, 256);
  wgctx.closePath();
  wgctx.fill();
  wgctx.fillStyle = 'rgba(215, 232, 250, 0.09)';
  wgctx.beginPath();
  wgctx.moveTo(148, 256);
  wgctx.lineTo(208, 0);
  wgctx.lineTo(228, 0);
  wgctx.lineTo(168, 256);
  wgctx.closePath();
  wgctx.fill();
  // Emissive mask: warm panes glow while frame & grill bars stay dark silhouettes
  wectx.fillStyle = '#ffffff';
  wectx.fillRect(0, 0, 256, 256);

  // Outer wooden/dark-metal window frame
  wgctx.strokeStyle = '#3b2416';
  wgctx.lineWidth = 24;
  wgctx.strokeRect(12, 12, 232, 232);
  wectx.strokeStyle = '#000000';
  wectx.lineWidth = 24;
  wectx.strokeRect(12, 12, 232, 232);

  // Center vertical & horizontal window mullions
  wgctx.fillStyle = '#4e311d';
  wgctx.fillRect(122, 18, 12, 220);
  wgctx.fillRect(18, 122, 220, 12);
  wectx.fillStyle = '#000000';
  wectx.fillRect(122, 18, 12, 220);
  wectx.fillRect(18, 122, 220, 12);

  // Classic Indian iron security grill bars
  wgctx.fillStyle = '#141920';
  wectx.fillStyle = '#000000';
  [58, 90, 166, 198].forEach((bx) => {
    wgctx.fillRect(bx, 18, 5, 220);
    wectx.fillRect(bx, 18, 5, 220);
  });
  [66, 186].forEach((by) => {
    wgctx.fillRect(18, by, 220, 4);
    wectx.fillRect(18, by, 220, 4);
  });

  const windowGlassMap = track(finishTexture(wgc, true, maxAnisotropy));
  windowGlassMap.wrapS = THREE.ClampToEdgeWrapping;
  windowGlassMap.wrapT = THREE.ClampToEdgeWrapping;
  const windowEmissiveMap = track(finishTexture(wec, false, maxAnisotropy));
  windowEmissiveMap.wrapS = THREE.ClampToEdgeWrapping;
  windowEmissiveMap.wrapT = THREE.ClampToEdgeWrapping;

  return {
    textures,
    asphaltMap,
    asphaltBump,
    villageRoadMap,
    villageRoadBump,
    groundMap,
    brickMap,
    brickBump,
    plasterBump,
    mustardFieldMap,
    wheatFieldMap,
    paverMap,
    corrugatedMap,
    houseFacadeMap,
    cementBrickRoadMap,
    windowGlassMap,
    windowEmissiveMap,
    contactShadowMap,
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}

export interface SignBoardSpec {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  draw: () => void;
}

export function createSignTexture(
  options: {
    width?: number;
    height?: number;
    bg: string;
    border: string;
    title: string;
    subtitle?: string;
    titleColor?: string;
    subtitleColor?: string;
    accentStripe?: string;
    fontSize?: number;
    subFontSize?: number;
  },
  maxAnisotropy: number
): SignBoardSpec {
  const w = options.width ?? 512;
  const h = options.height ?? 160;
  const [canvas, ctx] = makeCanvas(w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = options.bg;
    ctx.fillRect(0, 0, w, h);

    if (options.accentStripe) {
      ctx.fillStyle = options.accentStripe;
      ctx.fillRect(0, h - 18, w, 18);
    }

    ctx.strokeStyle = options.border;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const mainY = options.subtitle ? h * 0.42 : h * 0.5;
    ctx.fillStyle = options.titleColor ?? '#ffffff';
    ctx.font = `800 ${options.fontSize ?? 52}px ${FONT_HI}`;
    ctx.fillText(options.title, w / 2, mainY, w - 34);

    if (options.subtitle) {
      ctx.fillStyle = options.subtitleColor ?? '#fef3c7';
      ctx.font = `600 ${options.subFontSize ?? 24}px ${FONT_EN}`;
      ctx.fillText(options.subtitle, w / 2, h * 0.72, w - 36);
    }

    texture.needsUpdate = true;
  };

  draw();
  return { canvas, texture, draw };
}

/**
 * Specialized Indian green highway directional board for Koni Tiraha.
 */
export function createHighwaySignTexture(maxAnisotropy: number): SignBoardSpec {
  const w = 1024;
  const h = 360;
  const [canvas, ctx] = makeCanvas(w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  const draw = () => {
    ctx.fillStyle = '#0f5c3e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Header
    ctx.fillStyle = '#facc15';
    ctx.textAlign = 'center';
    ctx.font = `800 54px ${FONT_HI}`;
    ctx.fillText('कोनी तिराहा  ·  KONI TIRAHA', w / 2, 74);

    // Hairline divider
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(48, 114, w - 96, 4);

    // Straight north: Koni / Pipraich
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 42px ${FONT_HI}`;
    ctx.fillText('↑  कोनी गांव  ·  पिपराइच  9 km', w / 2, 180);

    // Left (West): Gorakhpur | Right (East): Kasia
    ctx.textAlign = 'left';
    ctx.font = `700 34px ${FONT_HI}`;
    ctx.fillText('← गोरखपुर (Gorakhpur)', 54, 278, w / 2 - 70);

    ctx.textAlign = 'right';
    ctx.fillText('कसया (Kasia) →', w - 54, 278, w / 2 - 70);

    texture.needsUpdate = true;
  };

  draw();
  return { canvas, texture, draw };
}
