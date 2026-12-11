import * as THREE from 'three';

export interface ProceduralTextures {
  asphalt: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  skyscraperGlass: THREE.CanvasTexture;
  artDecoFacade: THREE.CanvasTexture;
  dashboardGauges: THREE.CanvasTexture;
  infotainmentScreen: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  signTextures: {
    diner: THREE.CanvasTexture;
    tacos: THREE.CanvasTexture;
    chai: THREE.CanvasTexture;
    bank: THREE.CanvasTexture;
    barber: THREE.CanvasTexture;
    mart: THREE.CanvasTexture;
    airport: THREE.CanvasTexture;
    harbor: THREE.CanvasTexture;
    hospital: THREE.CanvasTexture;
    police: THREE.CanvasTexture;
    fire: THREE.CanvasTexture;
    palma: THREE.CanvasTexture;
    park: THREE.CanvasTexture;
  };
  dispose: () => void;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function makeNeonSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  maxAniso: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 78);
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 23px monospace';
  ctx.fillText(subtitle, 256, 124);
  const tex = finalizeTexture(c, maxAniso, 1, 1, true);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextures {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  // 1. Asphalt texture
  const asphaltCanvas = document.createElement('canvas');
  asphaltCanvas.width = 256;
  asphaltCanvas.height = 256;
  const actx = asphaltCanvas.getContext('2d')!;
  actx.fillStyle = '#232730';
  actx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const shade = 26 + Math.floor(Math.random() * 24);
    actx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
    actx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const asphalt = finalizeTexture(asphaltCanvas, maxAniso, 1, 1, true);

  // 2. Sidewalk concrete paver grid
  const sidewalkCanvas = document.createElement('canvas');
  sidewalkCanvas.width = 256;
  sidewalkCanvas.height = 256;
  const sctx = sidewalkCanvas.getContext('2d')!;
  sctx.fillStyle = '#d3cec4';
  sctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = 194 + Math.floor(Math.random() * 22);
    sctx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 10})`;
    sctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  sctx.strokeStyle = 'rgba(90,85,78,0.35)';
  sctx.lineWidth = 2;
  for (let g = 0; g <= 256; g += 64) {
    sctx.beginPath();
    sctx.moveTo(g, 0);
    sctx.lineTo(g, 256);
    sctx.stroke();
    sctx.beginPath();
    sctx.moveTo(0, g);
    sctx.lineTo(256, g);
    sctx.stroke();
  }
  const sidewalk = finalizeTexture(sidewalkCanvas, maxAniso, 54, 54, true);

  // 3. Beach sand
  const sandCanvas = document.createElement('canvas');
  sandCanvas.width = 256;
  sandCanvas.height = 256;
  const sandCtx = sandCanvas.getContext('2d')!;
  sandCtx.fillStyle = '#ead5a5';
  sandCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    const r = 218 + Math.floor(Math.random() * 32);
    const g = 192 + Math.floor(Math.random() * 32);
    const b = 140 + Math.floor(Math.random() * 30);
    sandCtx.fillStyle = `rgb(${r},${g},${b})`;
    sandCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const sand = finalizeTexture(sandCanvas, maxAniso, 64, 64, true);

  // 3b. Park & Countryside Grass
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = 256;
  grassCanvas.height = 256;
  const grCtx = grassCanvas.getContext('2d')!;
  grCtx.fillStyle = '#2f7a3e';
  grCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const g = 105 + Math.floor(Math.random() * 44);
    grCtx.fillStyle = `rgb(${36 + Math.floor(Math.random() * 24)},${g},${45 + Math.floor(Math.random() * 24)})`;
    grCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const grass = finalizeTexture(grassCanvas, maxAniso, 16, 16, true);

  // 4. Skyscraper modern glass curtain wall
  const glassCanvas = document.createElement('canvas');
  glassCanvas.width = 256;
  glassCanvas.height = 256;
  const gctx = glassCanvas.getContext('2d')!;
  gctx.fillStyle = '#1b354d';
  gctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const lit = Math.random() > 0.52;
      const grad = gctx.createLinearGradient(x, y, x + 28, y + 28);
      if (lit) {
        grad.addColorStop(0, '#7dd3fc');
        grad.addColorStop(1, '#36688a');
      } else {
        grad.addColorStop(0, '#294c68');
        grad.addColorStop(1, '#142a3d');
      }
      gctx.fillStyle = grad;
      gctx.fillRect(x + 2, y + 3, 28, 25);
    }
    gctx.fillStyle = '#0d1b29';
    gctx.fillRect(0, y, 256, 3);
  }
  const skyscraperGlass = finalizeTexture(glassCanvas, maxAniso, 2, 4, true);

  // 5. Art Deco Miami Beach facade
  const decoCanvas = document.createElement('canvas');
  decoCanvas.width = 256;
  decoCanvas.height = 256;
  const dctx = decoCanvas.getContext('2d')!;
  dctx.fillStyle = '#f3ebe0';
  dctx.fillRect(0, 0, 256, 256);
  for (let y = 8; y < 256; y += 42) {
    for (let x = 10; x < 256; x += 40) {
      dctx.fillStyle = '#25394c';
      dctx.fillRect(x, y, 24, 28);
      dctx.fillStyle = '#73c2d9';
      dctx.fillRect(x + 2, y + 2, 9, 24);
      dctx.fillRect(x + 13, y + 2, 9, 24);
      dctx.fillStyle = '#ffffff';
      dctx.fillRect(x - 2, y + 28, 28, 4);
    }
  }
  const artDecoFacade = finalizeTexture(decoCanvas, maxAniso, 2, 2, true);

  // 6. High-Contrast Driver Instrument Cluster
  const dashCanvas = document.createElement('canvas');
  dashCanvas.width = 512;
  dashCanvas.height = 192;
  const dashCtx = dashCanvas.getContext('2d')!;
  dashCtx.fillStyle = '#050811';
  dashCtx.fillRect(0, 0, 512, 192);
  dashCtx.strokeStyle = '#1e293b';
  dashCtx.lineWidth = 6;
  dashCtx.strokeRect(4, 4, 504, 184);

  const drawGauge = (cx: number, cy: number, r: number, accent: string, title: string, valText: string) => {
    dashCtx.fillStyle = '#0b1222';
    dashCtx.beginPath();
    dashCtx.arc(cx, cy, r, 0, Math.PI * 2);
    dashCtx.fill();
    dashCtx.strokeStyle = '#334155';
    dashCtx.lineWidth = 4;
    dashCtx.stroke();

    dashCtx.strokeStyle = accent;
    dashCtx.lineWidth = 5;
    dashCtx.beginPath();
    dashCtx.arc(cx, cy, r - 8, Math.PI * 0.78, Math.PI * 2.05);
    dashCtx.stroke();

    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.78 + (i / 10) * Math.PI * 1.44;
      dashCtx.strokeStyle = i >= 8 ? '#ef4444' : '#f8fafc';
      dashCtx.lineWidth = 3;
      dashCtx.beginPath();
      dashCtx.moveTo(cx + Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18));
      dashCtx.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
      dashCtx.stroke();
    }

    const needleAng = Math.PI * 1.15;
    dashCtx.strokeStyle = '#f43f5e';
    dashCtx.lineWidth = 4;
    dashCtx.beginPath();
    dashCtx.moveTo(cx, cy);
    dashCtx.lineTo(cx + Math.cos(needleAng) * (r - 16), cy + Math.sin(needleAng) * (r - 16));
    dashCtx.stroke();

    dashCtx.fillStyle = '#ffffff';
    dashCtx.font = 'bold 20px monospace';
    dashCtx.textAlign = 'center';
    dashCtx.fillText(valText, cx, cy + 28);
    dashCtx.fillStyle = accent;
    dashCtx.font = 'bold 13px sans-serif';
    dashCtx.fillText(title, cx, cy + 48);
  };

  drawGauge(115, 96, 76, '#22d3ee', 'KM/H', '000');
  drawGauge(397, 96, 76, '#f59e0b', 'RPM x1000', '1.2');

  dashCtx.fillStyle = '#0f172a';
  dashCtx.fillRect(206, 28, 100, 136);
  dashCtx.strokeStyle = '#38bdf8';
  dashCtx.lineWidth = 2;
  dashCtx.strokeRect(206, 28, 100, 136);
  dashCtx.fillStyle = '#10b981';
  dashCtx.font = 'bold 34px monospace';
  dashCtx.textAlign = 'center';
  dashCtx.fillText('D', 256, 78);
  dashCtx.fillStyle = '#cbd5e1';
  dashCtx.font = 'bold 14px monospace';
  dashCtx.fillText('KULFI OS', 256, 112);
  dashCtx.fillStyle = '#f59e0b';
  dashCtx.fillRect(222, 128, 68, 10);

  const dashboardGauges = finalizeTexture(dashCanvas, maxAniso, 1, 1, true);
  dashboardGauges.wrapS = THREE.ClampToEdgeWrapping;
  dashboardGauges.wrapT = THREE.ClampToEdgeWrapping;

  // 7. Center Console Infotainment Display
  const infoCanvas = document.createElement('canvas');
  infoCanvas.width = 256;
  infoCanvas.height = 160;
  const ictx = infoCanvas.getContext('2d')!;
  ictx.fillStyle = '#09101f';
  ictx.fillRect(0, 0, 256, 160);
  ictx.strokeStyle = '#22d3ee';
  ictx.lineWidth = 4;
  ictx.strokeRect(4, 4, 248, 152);
  ictx.fillStyle = '#22d3ee';
  ictx.font = 'bold 20px sans-serif';
  ictx.fillText('KULFI NAV PRO', 20, 40);
  ictx.fillStyle = '#94a3b8';
  ictx.font = '14px monospace';
  ictx.fillText('ISLAND BLVD · 29°C', 20, 68);
  ictx.fillStyle = '#10b981';
  ictx.fillRect(20, 88, 216, 10);
  ictx.fillStyle = '#38bdf8';
  ictx.fillRect(20, 112, 140, 22);
  ictx.fillStyle = '#09101f';
  ictx.font = 'bold 13px sans-serif';
  ictx.fillText('ACTIVE ROUTE', 32, 128);

  const infotainmentScreen = finalizeTexture(infoCanvas, maxAniso, 1, 1, true);
  infotainmentScreen.wrapS = THREE.ClampToEdgeWrapping;
  infotainmentScreen.wrapT = THREE.ClampToEdgeWrapping;

  // 8. Radial contact shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const shCtx = shadowCanvas.getContext('2d')!;
  const radGrad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  radGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
  radGrad.addColorStop(0.6, 'rgba(0,0,0,0.28)');
  radGrad.addColorStop(1, 'rgba(0,0,0,0)');
  shCtx.fillStyle = radGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeTexture(shadowCanvas, maxAniso, 1, 1, false);
  contactShadow.wrapS = THREE.ClampToEdgeWrapping;
  contactShadow.wrapT = THREE.ClampToEdgeWrapping;

  const signTextures = {
    diner: makeNeonSignTexture('KULFI PALACE', 'DINER & GRILL · 24H', '#1f0b1c', '#f472b6', maxAniso),
    tacos: makeNeonSignTexture('OCEAN TACOS', 'FRESH COASTAL BITES', '#0c1f17', '#34d399', maxAniso),
    chai: makeNeonSignTexture('ROYAL KULFI', 'KULFI · CHAI · SNACKS', '#1e1307', '#fbbf24', maxAniso),
    bank: makeNeonSignTexture('ISLAND BANK', 'RESERVE & VAULT', '#09192b', '#38bdf8', maxAniso),
    barber: makeNeonSignTexture('FADES & BLADES', 'BARBER STUDIO', '#18181b', '#f87171', maxAniso),
    mart: makeNeonSignTexture('24/7 MART', 'SNACKS & REGISTER', '#1a1207', '#fb923c', maxAniso),
    airport: makeNeonSignTexture('KULFI AIRPORT', 'RUNWAY · FLY PLANES', '#0b1628', '#22d3ee', maxAniso),
    harbor: makeNeonSignTexture('KULFI HARBOR', 'MARINA & BOATS', '#091f2c', '#38bdf8', maxAniso),
    hospital: makeNeonSignTexture('KULFI HOSPITAL', 'EMERGENCY · WALK-IN ER', '#220b12', '#f87171', maxAniso),
    police: makeNeonSignTexture('MIAMI PD PRECINCT', 'HEADQUARTERS · WALK-IN', '#08142b', '#60a5fa', maxAniso),
    fire: makeNeonSignTexture('STATION 7 FIRE', 'ENGINE BAY & RESCUE', '#280a08', '#fb923c', maxAniso),
    palma: makeNeonSignTexture('PALMA VALLEY', 'NORTH COAST CITY ->', '#062118', '#34d399', maxAniso),
    park: makeNeonSignTexture('KULFI PARK', 'CENTRAL GARDENS', '#0b2112', '#4ade80', maxAniso),
  };

  return {
    asphalt,
    sidewalk,
    sand,
    grass,
    skyscraperGlass,
    artDecoFacade,
    dashboardGauges,
    infotainmentScreen,
    contactShadow,
    signTextures,
    dispose: () => {
      asphalt.dispose();
      sidewalk.dispose();
      sand.dispose();
      grass.dispose();
      skyscraperGlass.dispose();
      artDecoFacade.dispose();
      dashboardGauges.dispose();
      infotainmentScreen.dispose();
      contactShadow.dispose();
      Object.values(signTextures).forEach((t) => t.dispose());
    },
  };
}
