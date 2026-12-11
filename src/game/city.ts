import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ProceduralTextures } from './textures';
import type {
  AABB,
  AirportInfo,
  BankInfo,
  BarberInfo,
  BreakablePole,
  BuildingFootprint,
  CityMapData,
  FoodShopInfo,
  FuelStationInfo,
  HarborInfo,
  HomeInfo,
  HospitalInfo,
  ParkInfo,
  ParkingLotInfo,
  PoliceStationInfo,
  WorkshopInfo,
} from './types';

export const AVENUES_X = [-210, -100, 10, 120, 230];
export const STREETS_Z = [-210, -100, 10, 120, 230];
export const ROAD_WIDTH = 14;
export const WATER_LEVEL = -0.82;
export const WORLD_MIN = -680;
export const WORLD_MAX = 1480;

export const MOUNTAIN_INFO = { x: -155, z: -155, radius: 50, height: 54 };
export const TUNNEL_INFO = { x1: -203, x2: -107, z: -155, width: 13 };

export const BRIDGES = [
  { x1: 336, z1: -100, x2: 446, z2: -100, width: 14 },
  { x1: 336, z1: 120, x2: 446, z2: 120, width: 14 },
];

export const EAST_ISLAND_CENTER = { x: 595, z: 10 };
export const SECOND_CITY_CENTER = { x: 1080, z: -220 };
export const PALMA_MARINA_POS = { x: 1080, z: 30 };

const HIGHWAY_CONTROL_PTS: Array<[number, number]> = [
  [705, -35],
  [768, -85],
  [838, -148],
  [898, -190],
  [958, -220],
];

function evalHighwayPoint(t: number): [number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  const segs = HIGHWAY_CONTROL_PTS.length - 1;
  const f = clamped * segs;
  const i = Math.min(segs - 1, Math.floor(f));
  const lt = f - i;
  const p0 = HIGHWAY_CONTROL_PTS[Math.max(0, i - 1)];
  const p1 = HIGHWAY_CONTROL_PTS[i];
  const p2 = HIGHWAY_CONTROL_PTS[i + 1];
  const p3 = HIGHWAY_CONTROL_PTS[Math.min(segs, i + 2)];
  const t2 = lt * lt;
  const t3 = t2 * lt;
  const cx =
    0.5 *
    (2 * p1[0] +
      (-p0[0] + p2[0]) * lt +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
  const cz =
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * lt +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
  return [cx, cz];
}

const HIGHWAY_SAMPLES: Array<[number, number]> = Array.from({ length: 29 }, (_, idx) =>
  evalHighwayPoint(idx / 28)
);

function getHighwayNearestInfo(x: number, z: number): { dist: number; t: number } {
  if (x < 680 || x > 985 || z < -280 || z > 35) return { dist: 9999, t: 0 };
  let bestD = 9999;
  let bestT = 0;
  for (let i = 0; i < HIGHWAY_SAMPLES.length - 1; i++) {
    const a = HIGHWAY_SAMPLES[i];
    const b = HIGHWAY_SAMPLES[i + 1];
    const abx = b[0] - a[0];
    const abz = b[1] - a[1];
    const len2 = abx * abx + abz * abz || 1;
    const proj = Math.max(0, Math.min(1, ((x - a[0]) * abx + (z - a[1]) * abz) / len2));
    const px = a[0] + abx * proj;
    const pz = a[1] + abz * proj;
    const d = Math.hypot(x - px, z - pz);
    if (d < bestD) {
      bestD = d;
      bestT = (i + proj) / (HIGHWAY_SAMPLES.length - 1);
    }
  }
  return { dist: bestD, t: bestT };
}

/** Organic non-square Main Island coastline radius, widened on East for Suburban Neighborhood while keeping clean bridge channel */
export function getIslandOuterRadius(theta: number): number {
  const base =
    505 +
    44 * Math.cos(2 * theta - 0.45) +
    28 * Math.sin(3 * theta + 0.85) +
    16 * Math.cos(5 * theta - 1.1);
  const eastCos = Math.max(0, Math.cos(theta) - 0.25);
  const eastChannelTrim = eastCos * 168;
  return base - eastChannelTrim;
}

export function getCityInnerRadius(theta: number): number {
  return getIslandOuterRadius(theta) - 52;
}

export function getCoastalRoadRadius(theta: number): number {
  return getCityInnerRadius(theta) - 18;
}

export function getEastIslandOuterRadius(theta: number): number {
  return 188 + 24 * Math.cos(2 * theta + 0.3) + 14 * Math.sin(3 * theta - 0.5);
}

export function getEastIslandCityRadius(theta: number): number {
  return getEastIslandOuterRadius(theta) - 34;
}

export function getSecondIslandOuterRadius(theta: number): number {
  return 285 + 26 * Math.cos(2 * theta + 0.4) + 18 * Math.sin(3 * theta - 0.65);
}

export function getSecondIslandCityRadius(theta: number): number {
  return getSecondIslandOuterRadius(theta) - 38;
}

/** Bridge surface elevation at (x, z) if on bridge deck, else null */
export function getBridgeSurfaceY(x: number, z: number): number | null {
  for (const br of BRIDGES) {
    if (x >= br.x1 && x <= br.x2 && Math.abs(z - br.z1) <= br.width * 0.5 + 0.5) {
      const t = (x - br.x1) / (br.x2 - br.x1);
      return 0.08 + Math.sin(t * Math.PI) * 7.4;
    }
  }
  return null;
}

/** Smooth mountain elevation outside the driveable tunnel */
export function getMountainSurfaceY(x: number, z: number, currentY = 0): number {
  const dx = x - MOUNTAIN_INFO.x;
  const dz = z - MOUNTAIN_INFO.z;
  const d = Math.hypot(dx, dz);
  if (d >= MOUNTAIN_INFO.radius) return 0;

  if (
    currentY < 5.6 &&
    x >= TUNNEL_INFO.x1 - 3 &&
    x <= TUNNEL_INFO.x2 + 3 &&
    Math.abs(z - TUNNEL_INFO.z) <= TUNNEL_INFO.width * 0.5 + 0.45
  ) {
    return 0;
  }

  const t = 1 - d / MOUNTAIN_INFO.radius;
  return MOUNTAIN_INFO.height * Math.pow(t, 0.94);
}

/** Shared analytical terrain elevation: Main Island, Mount Kulfi, Bridges, East Island, Countryside Highway, Palma Valley & Ocean */
export function getTerrainHeight(x: number, z: number, currentY = 0): number {
  const bridgeY = getBridgeSurfaceY(x, z);
  if (bridgeY !== null && currentY >= -1.2) {
    return bridgeY;
  }

  let bestH = -3.4;

  // Main Kulfi Island
  const r = Math.hypot(x, z);
  const theta = Math.atan2(z, x);
  const cityR = getCityInnerRadius(theta);
  const shoreR = getIslandOuterRadius(theta);
  if (r <= cityR) {
    bestH = Math.max(bestH, getMountainSurfaceY(x, z, currentY));
  } else if (r <= shoreR) {
    const t = (r - cityR) / (shoreR - cityR);
    bestH = Math.max(bestH, THREE.MathUtils.lerp(0, -1.42, t * t * (3 - 2 * t)));
  } else {
    const seaT = Math.min(1, (r - shoreR) / 48);
    bestH = Math.max(bestH, THREE.MathUtils.lerp(-1.42, -3.4, seaT));
  }

  // East Airport & Harbor Island
  const edx = x - EAST_ISLAND_CENTER.x;
  const edz = z - EAST_ISLAND_CENTER.z;
  const ed = Math.hypot(edx, edz);
  const eTheta = Math.atan2(edz, edx);
  const eCityR = getEastIslandCityRadius(eTheta);
  const eShoreR = getEastIslandOuterRadius(eTheta);
  if (ed <= eCityR) {
    bestH = Math.max(bestH, 0);
  } else if (ed <= eShoreR) {
    const t = (ed - eCityR) / (eShoreR - eCityR);
    bestH = Math.max(bestH, THREE.MathUtils.lerp(0, -1.42, t * t * (3 - 2 * t)));
  } else {
    const seaT = Math.min(1, (ed - eShoreR) / 48);
    bestH = Math.max(bestH, THREE.MathUtils.lerp(-1.42, -3.4, seaT));
  }

  // Palma Valley Second City Island
  const pdx = x - SECOND_CITY_CENTER.x;
  const pdz = z - SECOND_CITY_CENTER.z;
  const pd = Math.hypot(pdx, pdz);
  const pTheta = Math.atan2(pdz, pdx);
  const pCityR = getSecondIslandCityRadius(pTheta);
  const pShoreR = getSecondIslandOuterRadius(pTheta);
  if (pd <= pCityR) {
    bestH = Math.max(bestH, 0);
  } else if (pd <= pShoreR) {
    const t = (pd - pCityR) / (pShoreR - pCityR);
    bestH = Math.max(bestH, THREE.MathUtils.lerp(0, -1.42, t * t * (3 - 2 * t)));
  } else {
    const seaT = Math.min(1, (pd - pShoreR) / 48);
    bestH = Math.max(bestH, THREE.MathUtils.lerp(-1.42, -3.4, seaT));
  }

  // Countryside Highway Corridor connecting East Island <-> Palma Valley
  const hw = getHighwayNearestInfo(x, z);
  if (hw.dist < 62) {
    if (hw.dist <= 11.5) {
      bestH = Math.max(bestH, 0.04);
    } else if (hw.dist <= 40) {
      const edgeT = (hw.dist - 11.5) / 28.5;
      const hill = Math.sin(edgeT * Math.PI) * (5.2 + 2.4 * Math.sin(x * 0.05 + z * 0.04));
      bestH = Math.max(bestH, Math.max(0.02, hill));
    } else {
      const beachT = (hw.dist - 40) / 22;
      bestH = Math.max(bestH, THREE.MathUtils.lerp(0.02, -1.45, beachT));
    }
  }

  return bestH;
}

// Rau's Villa relocated cleanly into gated Suburban Neighborhood cul-de-sac (zero road overlap!)
export const HOME_INFO: HomeInfo = {
  name: "Rau's Suburban Villa",
  x: 280,
  z: -45,
  doorPos: { x: 272.5, z: -45 },
  sofaPos: { x: 279.5, z: -49.2, yaw: 0 },
  bedPos: { x: 284.8, z: -40.2, yaw: -Math.PI / 2 },
  wardrobePos: { x: 284.8, z: -46.5 },
  spawnDriveway: { x: 263, z: -45, yaw: Math.PI / 2 },
};

export const HOSPITAL_SPAWN = { x: -45, z: -140 };
export const RAU_SPAWN = { x: HOME_INFO.spawnDriveway.x, z: HOME_INFO.spawnDriveway.z };
export const FIRE_STATION_POS = { x: 175, z: 275 };

export const HOSPITALS: HospitalInfo[] = [
  {
    id: 'hosp_main',
    name: 'Kulfi General Hospital',
    x: -45,
    z: -158,
    doorPos: { x: -45, z: -146 },
    healPos: { x: -45, z: -157 },
  },
];

export const POLICE_STATIONS: PoliceStationInfo[] = [
  {
    id: 'pd_precinct',
    name: 'Miami PD Central Precinct',
    x: 275,
    z: 175,
    doorPos: { x: 275, z: 164 },
    deskPos: { x: 275, z: 177 },
  },
];

export const PARKS: ParkInfo[] = [
  {
    id: 'park_central',
    name: 'Kulfi Central Park',
    x: 65,
    z: -155,
    radius: 38,
  },
];

export const FUEL_STATIONS: FuelStationInfo[] = [
  { id: 'fuel_east', name: 'Ocean Drive Fuel & 24/7 Mart', x: 175, z: -155, radius: 12, martPos: { x: 175, z: -170 } },
  { id: 'fuel_downtown', name: 'Downtown Metro Fuel & Mart', x: -45, z: 65, radius: 12, martPos: { x: -45, z: 50 } },
  { id: 'fuel_west', name: 'West Harbor Fuel & Mart', x: -265, z: -45, radius: 12, martPos: { x: -265, z: -60 } },
  { id: 'fuel_north', name: 'North Beach Fuel & Mart', x: 65, z: -265, radius: 12, martPos: { x: 65, z: -280 } },
  { id: 'fuel_south', name: 'South Bay Fuel & Mart', x: -155, z: 175, radius: 12, martPos: { x: -155, z: 160 } },
  { id: 'fuel_palma', name: 'Palma Valley Oasis Fuel & Mart', x: 1130, z: -270, radius: 12, martPos: { x: 1130, z: -285 } },
];

export const WORKSHOPS: WorkshopInfo[] = [
  { id: 'shop_downtown', name: 'Downtown Customs Repair', x: 65, z: 175, radius: 11.5 },
  { id: 'shop_west', name: 'Westside Auto Repair', x: -155, z: -45, radius: 11.5 },
  { id: 'shop_palma', name: 'Palma Valley Motors Repair', x: 1030, z: -170, radius: 11.5 },
];

export const PARKING_LOTS: ParkingLotInfo[] = [
  { id: 'park_east', name: 'Oceanfront Parking Lot', x: 285, z: 65, w: 46, d: 34 },
  { id: 'park_downtown', name: 'Downtown Plaza Parking', x: 65, z: -45, w: 46, d: 34 },
  { id: 'park_north', name: 'West Coast Parking', x: -265, z: 65, w: 46, d: 34 },
  { id: 'park_south', name: 'South Marina Parking', x: 175, z: 175, w: 46, d: 34 },
  { id: 'park_palma', name: 'Palma Plaza Parking', x: 1130, z: -170, w: 46, d: 34 },
];

export const RESTAURANTS: FoodShopInfo[] = [
  {
    id: 'rest_palace',
    name: 'Kulfi Palace Diner',
    specialty: 'Classic Kulfi, Burgers & Chai',
    x: -45,
    z: -45,
    counterPos: { x: -45, z: -49.5 },
    color: '#f472b6',
  },
  {
    id: 'rest_tacos',
    name: 'Ocean Tacos & Grill',
    specialty: 'Beach Tacos & Shakes',
    x: 175,
    z: 65,
    counterPos: { x: 175, z: 60.5 },
    color: '#34d399',
  },
  {
    id: 'rest_chai',
    name: 'Royal Kulfi & Chai Bar',
    specialty: 'Mango Kulfi & Street Wraps',
    x: -155,
    z: 65,
    counterPos: { x: -155, z: 60.5 },
    color: '#fbbf24',
  },
];

export const BANKS: BankInfo[] = [
  {
    id: 'bank_downtown',
    name: 'Miami Island Bank',
    x: 65,
    z: 65,
    vaultPos: { x: 65, z: 56 },
  },
  {
    id: 'bank_harbor',
    name: 'Harbor Reserve Bank',
    x: 175,
    z: -45,
    vaultPos: { x: 175, z: -54 },
  },
];

export const BARBERS: BarberInfo[] = [
  {
    id: 'barber_fades',
    name: 'Fades & Blades Studio',
    x: -45,
    z: 175,
    chairPos: { x: -45, z: 172.5 },
  },
];

export const AIRPORT_INFO: AirportInfo = {
  name: 'Kulfi International Airport',
  x: 595,
  z: -80,
  runwayStart: { x: 472, z: -100 },
  runwayEnd: { x: 718, z: -100 },
};

export const HARBOR_INFO: HarborInfo = {
  name: 'Kulfi Harbor & Docks',
  x: 550,
  z: 120,
};

export interface ParkingStall {
  x: number;
  z: number;
  yaw: number;
}

export function getParkingStalls(): ParkingStall[] {
  const stalls: ParkingStall[] = [];
  for (const lot of PARKING_LOTS) {
    for (const rowZ of [-9, 9]) {
      for (const colX of [-14, 0, 14]) {
        stalls.push({
          x: lot.x + colX,
          z: lot.z + rowZ,
          yaw: rowZ < 0 ? Math.PI : 0,
        });
      }
    }
  }
  return stalls;
}

export interface CityBuildResult {
  mapData: CityMapData;
  colliders: AABB[];
  breakablePoles: BreakablePole[];
  homeDoorPivot: THREE.Group;
  homeDoorCollider: AABB;
  updateOcean: (time: number) => void;
  setNightIntensity: (nightFactor: number) => void;
}

function buildCoastalRibbonGeometry(
  loopPoints: Array<[number, number]>,
  width: number,
  yOffset: number,
  closed = true
): THREE.BufferGeometry {
  const n = loopPoints.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const end = closed ? n : n - 1;

  for (let i = 0; i <= end; i++) {
    const idx = closed ? i % n : Math.min(i, n - 1);
    const p = loopPoints[idx];
    const pNext = loopPoints[closed ? (idx + 1) % n : Math.min(idx + 1, n - 1)];
    const pPrev = loopPoints[closed ? (idx - 1 + n) % n : Math.max(idx - 1, 0)];
    const tx = pNext[0] - pPrev[0];
    const tz = pNext[1] - pPrev[1];
    const len = Math.hypot(tx, tz) || 1;
    const nx = -tz / len;
    const nz = tx / len;

    positions.push(p[0] - nx * (width * 0.5), yOffset, p[1] - nz * (width * 0.5));
    positions.push(p[0] + nx * (width * 0.5), yOffset, p[1] + nz * (width * 0.5));
    uvs.push(0, i * 0.5, 1, i * 0.5);

    if (i < end) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildSlopedBeachMesh(
  segments: number,
  centerX: number,
  centerZ: number,
  getCityR: (theta: number) => number,
  getShoreR: (theta: number) => number,
  sandMat: THREE.Material
): THREE.Mesh {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const ringFracs = [0.0, 0.35, 0.65, 0.95, 1.32];
  for (let rIdx = 0; rIdx < ringFracs.length; rIdx++) {
    const frac = ringFracs[rIdx];
    for (let s = 0; s <= segments; s++) {
      const theta = (s / segments) * Math.PI * 2;
      const cityR = getCityR(theta) - 3;
      const shoreR = getShoreR(theta);
      const radius = cityR + (shoreR - cityR) * frac;
      const px = centerX + Math.cos(theta) * radius;
      const pz = centerZ + Math.sin(theta) * radius;
      let py = -0.02;
      if (frac > 0.02) {
        if (frac <= 1.0) {
          const t = (radius - cityR) / (shoreR - cityR);
          py = THREE.MathUtils.lerp(0, -1.42, t * t * (3 - 2 * t));
        } else {
          const seaT = Math.min(1, (radius - shoreR) / 48);
          py = THREE.MathUtils.lerp(-1.42, -3.4, seaT);
        }
      }
      positions.push(px, py, pz);
      uvs.push(px * 0.04, pz * 0.04);
    }
  }

  const stride = segments + 1;
  for (let rIdx = 0; rIdx < ringFracs.length - 1; rIdx++) {
    for (let s = 0; s < segments; s++) {
      const a = rIdx * stride + s;
      const b = a + stride;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c, c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, sandMat);
  mesh.receiveShadow = true;
  return mesh;
}

function buildMountKulfiMesh(): THREE.Mesh {
  const segX = 56;
  const segZ = 56;
  const size = MOUNTAIN_INFO.radius * 2;
  const geo = new THREE.PlaneGeometry(size, size, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const lz = pos.getZ(i);
    const wx = MOUNTAIN_INFO.x + lx;
    const wz = MOUNTAIN_INFO.z + lz;
    const d = Math.hypot(lx, lz);
    let h = 0;
    if (d < MOUNTAIN_INFO.radius) {
      const t = 1 - d / MOUNTAIN_INFO.radius;
      h = MOUNTAIN_INFO.height * Math.pow(t, 0.94);
      // Cleanly carve arched tunnel portals on West & East ends while maintaining full mountain ridge overhead!
      const dzTunnel = Math.abs(wz - TUNNEL_INFO.z);
      if (dzTunnel < TUNNEL_INFO.width * 0.5 + 1.5) {
        const edgeFade = Math.max(0, 1 - dzTunnel / (TUNNEL_INFO.width * 0.5 + 1.5));
        if (Math.abs(wx - TUNNEL_INFO.x1) < 13 || Math.abs(wx - TUNNEL_INFO.x2) < 13) {
          h = Math.min(h, 6.2 * (1 - edgeFade * 0.98));
        } else if (wx > TUNNEL_INFO.x1 && wx < TUNNEL_INFO.x2) {
          h = Math.max(h, 8.2);
        }
      }
    }
    pos.setY(i, h);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0x4d7c3f,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(MOUNTAIN_INFO.x, -0.05, MOUNTAIN_INFO.z);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

function buildCountrysideCorridorMesh(grassMat: THREE.Material): THREE.Mesh {
  const samples = HIGHWAY_SAMPLES;
  const halfWidths = [-55, -36, -15, -10.5, 10.5, 15, 36, 55];
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < samples.length; s++) {
    const p = samples[s];
    const pNext = samples[Math.min(samples.length - 1, s + 1)];
    const pPrev = samples[Math.max(0, s - 1)];
    const tx = pNext[0] - pPrev[0];
    const tz = pNext[1] - pPrev[1];
    const len = Math.hypot(tx, tz) || 1;
    const nx = -tz / len;
    const nz = tx / len;

    for (let k = 0; k < halfWidths.length; k++) {
      const hw = halfWidths[k];
      const wx = p[0] + nx * hw;
      const wz = p[1] + nz * hw;
      let wy = 0.02;
      const absW = Math.abs(hw);
      if (absW > 50) wy = -1.6;
      else if (absW > 14) wy = 5.4 + Math.sin(wx * 0.05 + wz * 0.04) * 2.3;
      positions.push(wx, wy, wz);
      uvs.push(k * 0.8, s * 0.7);
    }
  }

  const stride = halfWidths.length;
  for (let s = 0; s < samples.length - 1; s++) {
    for (let k = 0; k < stride - 1; k++) {
      const a = s * stride + k;
      const b = a + stride;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c, c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, grassMat);
  m.receiveShadow = true;
  return m;
}

function createLuxuryYachtGeometries(): {
  hullGeo: THREE.BufferGeometry;
  cabinGeo: THREE.BufferGeometry;
  glassGeo: THREE.BufferGeometry;
  trimGeo: THREE.BufferGeometry;
} {
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, -7.2);
  hullShape.quadraticCurveTo(2.1, -3.2, 2.25, 1.2);
  hullShape.lineTo(2.05, 6.4);
  hullShape.lineTo(-2.05, 6.4);
  hullShape.lineTo(-2.25, 1.2);
  hullShape.quadraticCurveTo(-2.1, -3.2, 0, -7.2);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.45,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.22,
    bevelSegments: 2,
  });
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.translate(0, 1.45, 0);

  const cabinParts: THREE.BufferGeometry[] = [];
  const lowerCabin = new THREE.BoxGeometry(3.2, 1.05, 6.8);
  lowerCabin.translate(0, 1.9, 0.8);
  const flyBridge = new THREE.BoxGeometry(2.5, 0.72, 3.6);
  flyBridge.translate(0, 2.75, 1.1);
  const radarArch = new THREE.BoxGeometry(2.7, 0.22, 0.55);
  radarArch.translate(0, 3.45, 2.2);
  cabinParts.push(lowerCabin, flyBridge, radarArch);
  const cabinGeo = mergeGeometries(cabinParts.map((g) => g.toNonIndexed()), false)!;
  cabinParts.forEach((g) => g.dispose());

  const glassGeo = new THREE.BoxGeometry(3.05, 0.72, 2.4);
  glassGeo.rotateX(-0.22);
  glassGeo.translate(0, 2.15, -1.65);

  const trimParts: THREE.BufferGeometry[] = [];
  const teak = new THREE.BoxGeometry(3.5, 0.08, 3.2);
  teak.translate(0, 1.48, 4.5);
  for (const sx of [-0.65, 0.65]) {
    const motor = new THREE.BoxGeometry(0.42, 0.95, 0.55);
    motor.translate(sx, 1.05, 6.65);
    trimParts.push(motor);
  }
  const stripe = new THREE.BoxGeometry(4.52, 0.24, 9.6);
  stripe.translate(0, 0.82, 0.8);
  trimParts.push(teak, stripe);
  const trimGeo = mergeGeometries(trimParts.map((g) => g.toNonIndexed()), false)!;
  trimParts.forEach((g) => g.dispose());

  return { hullGeo, cabinGeo, glassGeo, trimGeo };
}

export function buildMiamiCity(
  scene: THREE.Scene,
  textures: ProceduralTextures,
  isSoftwareGl: boolean
): CityBuildResult {
  const colliders: AABB[] = [];
  const buildings: BuildingFootprint[] = [];
  const breakablePoles: BreakablePole[] = [];
  const dummy = new THREE.Object3D();

  // Compute Main Island + East Island + Palma Valley Contours
  const CONTOUR_STEPS = 88;
  const islandContour: Array<[number, number]> = [];
  const cityContour: Array<[number, number]> = [];
  const coastalRoadLoop: Array<[number, number]> = [];

  for (let i = 0; i < CONTOUR_STEPS; i++) {
    const theta = (i / CONTOUR_STEPS) * Math.PI * 2;
    const oR = getIslandOuterRadius(theta);
    const cR = getCityInnerRadius(theta);
    const rR = getCoastalRoadRadius(theta);
    islandContour.push([Math.cos(theta) * oR, Math.sin(theta) * oR]);
    cityContour.push([Math.cos(theta) * cR, Math.sin(theta) * cR]);
    coastalRoadLoop.push([Math.cos(theta) * rR, Math.sin(theta) * rR]);
  }

  const EAST_STEPS = 56;
  const eastIslandContour: Array<[number, number]> = [];
  const eastCityContour: Array<[number, number]> = [];
  const eastRoadLoop: Array<[number, number]> = [];
  for (let i = 0; i < EAST_STEPS; i++) {
    const theta = (i / EAST_STEPS) * Math.PI * 2;
    const oR = getEastIslandOuterRadius(theta);
    const cR = getEastIslandCityRadius(theta);
    const rR = cR - 14;
    eastIslandContour.push([EAST_ISLAND_CENTER.x + Math.cos(theta) * oR, EAST_ISLAND_CENTER.z + Math.sin(theta) * oR]);
    eastCityContour.push([EAST_ISLAND_CENTER.x + Math.cos(theta) * cR, EAST_ISLAND_CENTER.z + Math.sin(theta) * cR]);
    eastRoadLoop.push([EAST_ISLAND_CENTER.x + Math.cos(theta) * rR, EAST_ISLAND_CENTER.z + Math.sin(theta) * rR]);
  }

  const PALMA_STEPS = 64;
  const secondCityContour: Array<[number, number]> = [];
  const palmaCityContour: Array<[number, number]> = [];
  const palmaRoadLoop: Array<[number, number]> = [];
  for (let i = 0; i < PALMA_STEPS; i++) {
    const theta = (i / PALMA_STEPS) * Math.PI * 2;
    const oR = getSecondIslandOuterRadius(theta);
    const cR = getSecondIslandCityRadius(theta);
    const rR = cR - 16;
    secondCityContour.push([SECOND_CITY_CENTER.x + Math.cos(theta) * oR, SECOND_CITY_CENTER.z + Math.sin(theta) * oR]);
    palmaCityContour.push([SECOND_CITY_CENTER.x + Math.cos(theta) * cR, SECOND_CITY_CENTER.z + Math.sin(theta) * cR]);
    palmaRoadLoop.push([SECOND_CITY_CENTER.x + Math.cos(theta) * rR, SECOND_CITY_CENTER.z + Math.sin(theta) * rR]);
  }

  const blvdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-250, 0, -245),
    new THREE.Vector3(-285, 0, -110),
    new THREE.Vector3(-245, 0, 20),
    new THREE.Vector3(-285, 0, 155),
    new THREE.Vector3(-195, 0, 265),
    new THREE.Vector3(-40, 0, 285),
    new THREE.Vector3(120, 0, 260),
    new THREE.Vector3(245, 0, 285),
  ]);
  const curvedBoulevardPts = blvdCurve.getPoints(44).map((p): [number, number] => [p.x, p.z]);
  const curvedBoulevards = [curvedBoulevardPts];

  // 1. Surrounding Animated Ocean (lowered WATER_LEVEL & capped wave amplitude so waves NEVER clip roads!)
  const oceanGeo = new THREE.PlaneGeometry(5200, 5200, isSoftwareGl ? 16 : 44, isSoftwareGl ? 16 : 44);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    roughness: 0.14,
    metalness: 0.32,
    transparent: true,
    opacity: 0.88,
  });
  const oceanUniforms = { uTime: { value: 0 } };
  oceanMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = oceanUniforms.uTime;
    shader.vertexShader = `uniform float uTime;\n` + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float wave = sin(position.x * 0.045 + uTime * 1.4) * 0.18 + cos(position.y * 0.04 + uTime * 1.1) * 0.14;
       transformed.z += wave;`
    );
  };
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.set(380, WATER_LEVEL, -60);
  oceanMesh.receiveShadow = true;
  scene.add(oceanMesh);

  // 2. Organic Sloped Sandy Beaches (Main + East Island + Palma Valley)
  const sandMat = new THREE.MeshStandardMaterial({
    map: textures.sand,
    roughness: 0.92,
    metalness: 0.02,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    roughness: 0.88,
    metalness: 0.02,
  });
  scene.add(
    buildSlopedBeachMesh(CONTOUR_STEPS, 0, 0, getCityInnerRadius, getIslandOuterRadius, sandMat),
    buildSlopedBeachMesh(EAST_STEPS, EAST_ISLAND_CENTER.x, EAST_ISLAND_CENTER.z, getEastIslandCityRadius, getEastIslandOuterRadius, sandMat),
    buildSlopedBeachMesh(PALMA_STEPS, SECOND_CITY_CENTER.x, SECOND_CITY_CENTER.z, getSecondIslandCityRadius, getSecondIslandOuterRadius, sandMat),
    buildCountrysideCorridorMesh(grassMat)
  );

  // 3. Organic Urban Sidewalk Plateaus (Main Island + East Airport Island + Palma Valley)
  const makePlateauMesh = (pts: Array<[number, number]>) => {
    const shape = new THREE.Shape();
    pts.forEach(([cx, cz], idx) => {
      if (idx === 0) shape.moveTo(cx, -cz);
      else shape.lineTo(cx, -cz);
    });
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 0.08, uv.getY(i) * 0.08);
    }
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: textures.sidewalk, roughness: 0.88, metalness: 0.04 })
    );
    m.position.y = 0.02;
    m.receiveShadow = true;
    return m;
  };
  scene.add(makePlateauMesh(cityContour), makePlateauMesh(eastCityContour), makePlateauMesh(palmaCityContour));

  const seawallMat = new THREE.MeshStandardMaterial({ color: 0xe7dccb, roughness: 0.78 });
  const seawallMain = new THREE.Mesh(buildCoastalRibbonGeometry(cityContour, 2.4, 0.07), seawallMat);
  const seawallEast = new THREE.Mesh(buildCoastalRibbonGeometry(eastCityContour, 2.4, 0.07), seawallMat);
  const seawallPalma = new THREE.Mesh(buildCoastalRibbonGeometry(palmaCityContour, 2.4, 0.07), seawallMat);
  seawallMain.receiveShadow = true;
  seawallEast.receiveShadow = true;
  seawallPalma.receiveShadow = true;
  scene.add(seawallMain, seawallEast, seawallPalma);

  // 4. Roads: Coastal Rings + Countryside Highway + Palma Valley Grid + Inner Grid Roads + Instanced Dashes
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    roughness: 0.82,
    metalness: 0.05,
  });

  const coastalRoadMesh = new THREE.Mesh(buildCoastalRibbonGeometry(coastalRoadLoop, ROAD_WIDTH + 1.5, 0.058), roadMat);
  const eastRoadMesh = new THREE.Mesh(buildCoastalRibbonGeometry(eastRoadLoop, ROAD_WIDTH, 0.058), roadMat);
  const palmaRoadMesh = new THREE.Mesh(buildCoastalRibbonGeometry(palmaRoadLoop, ROAD_WIDTH, 0.058), roadMat);
  const curvedBlvdMesh = new THREE.Mesh(buildCoastalRibbonGeometry(curvedBoulevardPts, ROAD_WIDTH - 1.0, 0.062, false), roadMat);
  const highwayMesh = new THREE.Mesh(buildCoastalRibbonGeometry(HIGHWAY_SAMPLES, 15.5, 0.068, false), roadMat);

  // East Island central connector from Harbor/Airport to Highway start
  const eastConnector = new THREE.Mesh(new THREE.PlaneGeometry(165, ROAD_WIDTH), roadMat);
  eastConnector.rotation.x = -Math.PI / 2;
  eastConnector.position.set(640, 0.056, -35);
  eastConnector.rotation.z = 0.0;

  // Suburban Neighborhood Cul-de-sac Avenue off AVENUES_X[4] = 230 at z = -45
  const hoodSpur = new THREE.Mesh(new THREE.PlaneGeometry(34, 11), roadMat);
  hoodSpur.rotation.x = -Math.PI / 2;
  hoodSpur.position.set(246, 0.056, -45);
  const culDeSac = new THREE.Mesh(new THREE.CircleGeometry(11.5, 22), roadMat);
  culDeSac.rotation.x = -Math.PI / 2;
  culDeSac.position.set(259, 0.058, -45);

  // Palma Valley 3x3 Urban Street Grid
  const palmaAveX = [980, 1080, 1180];
  const palmaStZ = [-320, -220, -120];
  for (const px of palmaAveX) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 380), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(px, 0.055, -220);
    r.receiveShadow = true;
    scene.add(r);
  }
  for (const pz of palmaStZ) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(390, ROAD_WIDTH), roadMat);
    r.rotation.x = -Math.PI / 2;
    r.position.set(1080, 0.056, pz);
    r.receiveShadow = true;
    scene.add(r);
  }

  coastalRoadMesh.receiveShadow = true;
  eastRoadMesh.receiveShadow = true;
  palmaRoadMesh.receiveShadow = true;
  curvedBlvdMesh.receiveShadow = true;
  highwayMesh.receiveShadow = true;
  eastConnector.receiveShadow = true;
  hoodSpur.receiveShadow = true;
  culDeSac.receiveShadow = true;
  scene.add(coastalRoadMesh, eastRoadMesh, palmaRoadMesh, curvedBlvdMesh, highwayMesh, eastConnector, hoodSpur, culDeSac);

  const dashTransforms: Array<{ x: number; y: number; z: number; rotY: number }> = [];
  for (let i = 0; i < coastalRoadLoop.length; i++) {
    const p = coastalRoadLoop[i];
    const pNext = coastalRoadLoop[(i + 1) % coastalRoadLoop.length];
    dashTransforms.push({ x: (p[0] + pNext[0]) * 0.5, y: 0.082, z: (p[1] + pNext[1]) * 0.5, rotY: Math.atan2(pNext[0] - p[0], pNext[1] - p[1]) });
  }
  for (let i = 0; i < curvedBoulevardPts.length - 1; i++) {
    const p = curvedBoulevardPts[i];
    const pNext = curvedBoulevardPts[i + 1];
    dashTransforms.push({ x: (p[0] + pNext[0]) * 0.5, y: 0.086, z: (p[1] + pNext[1]) * 0.5, rotY: Math.atan2(pNext[0] - p[0], pNext[1] - p[1]) });
  }
  for (let i = 0; i < HIGHWAY_SAMPLES.length - 1; i++) {
    const p = HIGHWAY_SAMPLES[i];
    const pNext = HIGHWAY_SAMPLES[i + 1];
    dashTransforms.push({ x: (p[0] + pNext[0]) * 0.5, y: 0.092, z: (p[1] + pNext[1]) * 0.5, rotY: Math.atan2(pNext[0] - p[0], pNext[1] - p[1]) });
  }
  for (const px of palmaAveX) {
    for (let z = -390; z <= -50; z += 14) {
      if (palmaStZ.some((sz) => Math.abs(sz - z) < ROAD_WIDTH * 0.68)) continue;
      dashTransforms.push({ x: px, y: 0.078, z, rotY: 0 });
    }
  }
  for (const pz of palmaStZ) {
    for (let x = 900; x <= 1260; x += 14) {
      if (palmaAveX.some((ax) => Math.abs(ax - x) < ROAD_WIDTH * 0.68)) continue;
      dashTransforms.push({ x, y: 0.08, z: pz, rotY: Math.PI / 2 });
    }
  }

  const innerSpan = 580;
  for (const ax of AVENUES_X) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, innerSpan), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(ax, 0.054, 10);
    road.receiveShadow = true;
    scene.add(road);

    for (let z = -270; z <= 290; z += 14) {
      if (STREETS_Z.some((sz) => Math.abs(sz - z) < ROAD_WIDTH * 0.68)) continue;
      dashTransforms.push({ x: ax, y: 0.078, z, rotY: 0 });
    }
  }

  for (const sz of STREETS_Z) {
    const maxW = sz === -100 || sz === 120 ? 618 : 580;
    const centerX = sz === -100 || sz === 120 ? 36 : 10;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(maxW, ROAD_WIDTH), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(centerX, 0.056, sz);
    road.receiveShadow = true;
    scene.add(road);

    for (let x = -270; x <= (sz === -100 || sz === 120 ? 330 : 290); x += 14) {
      if (AVENUES_X.some((ax) => Math.abs(ax - x) < ROAD_WIDTH * 0.68)) continue;
      dashTransforms.push({ x, y: 0.08, z: sz, rotY: Math.PI / 2 });
    }
  }

  const dashGeo = new THREE.PlaneGeometry(0.28, 5.5);
  dashGeo.rotateX(-Math.PI / 2);
  const dashInst = new THREE.InstancedMesh(
    dashGeo,
    new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    dashTransforms.length
  );
  dashTransforms.forEach((d, idx) => {
    dummy.position.set(d.x, d.y, d.z);
    dummy.rotation.set(0, d.rotY, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    dashInst.setMatrixAt(idx, dummy.matrix);
  });
  dashInst.instanceMatrix.needsUpdate = true;
  dashInst.computeBoundingSphere();
  scene.add(dashInst);

  // Night-reactive emissive materials
  const streetLampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.25,
  });
  const neonBandMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.45,
  });
  const pinkNeonMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xec4899,
    emissiveIntensity: 0.65,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.4 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });

  // 5. Two Arched Suspension Bridges connecting Main Island <-> East Airport & Harbor Island
  const bridgeRailMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.35 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.35 });

  for (const br of BRIDGES) {
    const segs = 28;
    const len = br.x2 - br.x1;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const bx = br.x1 + t * len;
      const by = 0.08 + Math.sin(t * Math.PI) * 7.4;
      positions.push(bx, by, br.z1 - br.width * 0.5);
      positions.push(bx, by, br.z1 + br.width * 0.5);
      uvs.push(0, t * 8, 1, t * 8);
      if (i < segs) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
      if (i % 2 === 0) {
        for (const side of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.28), bridgeRailMat);
          post.position.set(bx, by + 0.52, br.z1 + side * (br.width * 0.5 - 0.15));
          scene.add(post);
        }
      }
      if (i < segs) {
        const tNext = (i + 1) / segs;
        const bxNext = br.x1 + tNext * len;
        const byNext = 0.08 + Math.sin(tNext * Math.PI) * 7.4;
        const midX = (bx + bxNext) * 0.5;
        const midY = (by + byNext) * 0.5;
        const segLen = Math.hypot(bxNext - bx, byNext - by);
        const pitch = Math.atan2(byNext - by, bxNext - bx);
        for (const side of [-1, 1]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.1, 0.32, 0.22), bridgeRailMat);
          rail.position.set(midX, midY + 0.92, br.z1 + side * (br.width * 0.5 - 0.15));
          rail.rotation.z = pitch;
          scene.add(rail);
        }
      }
    }

    const deckGeo = new THREE.BufferGeometry();
    deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    deckGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    deckGeo.setIndex(indices);
    deckGeo.computeVertexNormals();
    const deckMesh = new THREE.Mesh(deckGeo, roadMat);
    deckMesh.receiveShadow = true;
    scene.add(deckMesh);

    for (const towerFrac of [0.28, 0.72]) {
      const tx = br.x1 + len * towerFrac;
      const deckY = 0.08 + Math.sin(towerFrac * Math.PI) * 7.4;
      for (const side of [-1, 1]) {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.3, 19, 1.3), bridgeRailMat);
        pylon.position.set(tx, 9.2, br.z1 + side * (br.width * 0.5 + 0.5));
        const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), pinkNeonMat);
        beacon.position.set(tx, 19.0, br.z1 + side * (br.width * 0.5 + 0.5));
        scene.add(pylon, beacon);
      }
      const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, br.width + 2.2), bridgeRailMat);
      crossBeam.position.set(tx, Math.max(deckY + 6.5, 14.5), br.z1);
      scene.add(crossBeam);

      for (const offset of [-18, -10, 10, 18]) {
        const ax = tx + offset;
        const aFrac = Math.max(0.02, Math.min(0.98, (ax - br.x1) / len));
        const ay = 0.08 + Math.sin(aFrac * Math.PI) * 7.4;
        const cableLen = Math.hypot(ax - tx, ay - 18.2);
        for (const side of [-1, 1]) {
          const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, cableLen, 4), cableMat);
          cable.position.set((ax + tx) * 0.5, (ay + 18.2) * 0.5, br.z1 + side * (br.width * 0.5 + 0.3));
          cable.rotation.z = Math.atan2(tx - ax, 18.2 - ay);
          scene.add(cable);
        }
      }
    }
  }

  // 6. Enlarged Mount Kulfi & Clean Lit Road Tunnel
  const mountainMesh = buildMountKulfiMesh();
  scene.add(mountainMesh);

  const tunnelLen = TUNNEL_INFO.x2 - TUNNEL_INFO.x1;
  const tunnelFloor = new THREE.Mesh(new THREE.PlaneGeometry(tunnelLen + 8, TUNNEL_INFO.width), roadMat);
  tunnelFloor.rotation.x = -Math.PI / 2;
  tunnelFloor.position.set((TUNNEL_INFO.x1 + TUNNEL_INFO.x2) * 0.5, 0.066, TUNNEL_INFO.z);
  tunnelFloor.receiveShadow = true;
  scene.add(tunnelFloor);

  const tunnelConcreteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const tunnelPortalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.72 });
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(tunnelLen, 6.2, 1.2), tunnelConcreteMat);
    wall.position.set((TUNNEL_INFO.x1 + TUNNEL_INFO.x2) * 0.5, 3.1, TUNNEL_INFO.z + side * (TUNNEL_INFO.width * 0.5 + 0.6));
    scene.add(wall);
    colliders.push({
      minX: TUNNEL_INFO.x1,
      maxX: TUNNEL_INFO.x2,
      minZ: TUNNEL_INFO.z + side * (TUNNEL_INFO.width * 0.5 + 0.6) - 0.6,
      maxZ: TUNNEL_INFO.z + side * (TUNNEL_INFO.width * 0.5 + 0.6) + 0.6,
      maxY: 6.5,
    });
  }
  const tunnelCeiling = new THREE.Mesh(new THREE.BoxGeometry(tunnelLen, 0.8, TUNNEL_INFO.width + 2.4), tunnelConcreteMat);
  tunnelCeiling.position.set((TUNNEL_INFO.x1 + TUNNEL_INFO.x2) * 0.5, 6.3, TUNNEL_INFO.z);
  scene.add(tunnelCeiling);

  for (const px of [TUNNEL_INFO.x1, TUNNEL_INFO.x2]) {
    const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, TUNNEL_INFO.width + 3.2), tunnelPortalMat);
    portalHeader.position.set(px, 6.5, TUNNEL_INFO.z);
    const portalNeon = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.25, TUNNEL_INFO.width + 3.4), neonBandMat);
    portalNeon.position.set(px, 5.6, TUNNEL_INFO.z);
    scene.add(portalHeader, portalNeon);
  }
  for (let lx = TUNNEL_INFO.x1 + 10; lx <= TUNNEL_INFO.x2 - 10; lx += 16) {
    const tLamp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.9), streetLampBulbMat);
    tLamp.position.set(lx, 5.8, TUNNEL_INFO.z);
    scene.add(tLamp);
  }

  // Palma Valley Welcome Arch on Countryside Highway
  const archMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
  const palmaSignMesh = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 2.4, 0.5),
    new THREE.MeshBasicMaterial({ map: textures.signTextures.palma })
  );
  palmaSignMesh.rotation.y = Math.PI / 2;
  palmaSignMesh.position.set(945, 7.2, -220);
  for (const az of [-229.5, -210.5]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.2, 1.1), archMat);
    post.position.set(945, 4.1, az);
    scene.add(post);
  }
  scene.add(palmaSignMesh);

  // 7. Dedicated Parking Lots
  const parkingAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.85 });
  const stallPaintMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });

  for (const lot of PARKING_LOTS) {
    const pg = new THREE.Group();
    pg.position.set(lot.x, 0, lot.z);
    scene.add(pg);

    const surface = new THREE.Mesh(new THREE.PlaneGeometry(lot.w, lot.d), parkingAsphaltMat);
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.06;
    surface.receiveShadow = true;
    pg.add(surface);

    for (const rowZ of [-9, 9]) {
      for (const lineX of [-21, -7, 7, 21]) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 6.2), stallPaintMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(lineX, 0.075, rowZ);
        pg.add(stripe);
      }
    }

    for (const px of [-lot.w / 2 + 2, lot.w / 2 - 2]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.5, 6), darkMetalMat);
      pole.position.set(px, 3.25, 0);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.5), streetLampBulbMat);
      lamp.position.set(px, 6.5, 0);
      pg.add(pole, lamp);
    }

    buildings.push({ x: lot.x, z: lot.z, w: lot.w, d: lot.d, h: 2, color: '#1e293b', style: 'parking' });
  }

  // 8. Fuel Bunks + Walk-in 24/7 Robbable Mini-Mart inside EVERY Station!
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.2 });
  const accentFuelMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xf97316,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const pumpMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.4 });
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const martWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 });
  const martSignMat = new THREE.MeshBasicMaterial({ map: textures.signTextures.mart });
  const registerMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });

  for (const fs of FUEL_STATIONS) {
    const fg = new THREE.Group();
    fg.position.set(fs.x, 0, fs.z);
    scene.add(fg);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(20, 0.14, 24), padMat);
    pad.position.set(0, 0.07, -4.5);
    pad.receiveShadow = true;
    fg.add(pad);

    const zoneRing = new THREE.Mesh(
      new THREE.RingGeometry(4.8, 5.4, 28),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
    );
    zoneRing.rotation.x = -Math.PI / 2;
    zoneRing.position.set(0, 0.16, 1.5);
    fg.add(zoneRing);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.7, 9.5), canopyMat);
    roof.position.set(0, 5.2, 1.5);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(14.7, 0.32, 9.7), accentFuelMat);
    fascia.position.set(0, 5.2, 1.5);
    fg.add(roof, fascia);

    for (const px of [-5.8, 5.8]) {
      for (const pz of [-2.0, 5.0]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 5.0, 8), canopyMat);
        pillar.position.set(px, 2.5, pz);
        fg.add(pillar);
      }
    }

    for (const px of [-2.5, 2.5]) {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.85, 0.8), pumpMat);
      pump.position.set(px, 1.0, 1.5);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.84), screenMat);
      screen.position.set(px, 1.35, 1.5);
      fg.add(pump, screen);
      colliders.push({
        minX: fs.x + px - 0.65,
        maxX: fs.x + px + 0.65,
        minZ: fs.z + 1.5 - 0.55,
        maxZ: fs.z + 1.5 + 0.55,
        maxY: 2.0,
      });
    }

    const mx = fs.martPos.x;
    const mz = fs.martPos.z;
    const mg = new THREE.Group();
    mg.position.set(mx, 0, mz);
    scene.add(mg);

    const addMartWall = (lx: number, lz: number, w: number, h: number, d: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), martWallMat);
      m.position.set(lx, h / 2, lz);
      m.receiveShadow = true;
      mg.add(m);
      colliders.push({
        minX: mx + lx - w / 2,
        maxX: mx + lx + w / 2,
        minZ: mz + lz - d / 2,
        maxZ: mz + lz + d / 2,
        maxY: h,
      });
    };
    addMartWall(0, -4.5, 12.4, 4.0, 0.4);
    addMartWall(-6.0, 0, 0.4, 4.0, 9.0);
    addMartWall(6.0, 0, 0.4, 4.0, 9.0);
    addMartWall(-4.0, 4.3, 4.2, 4.0, 0.4);
    addMartWall(4.0, 4.3, 4.2, 4.0, 0.4);

    const martRoof = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.45, 9.8), pumpMat);
    martRoof.position.set(0, 4.2, 0);
    const martSign = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.5, 0.2), martSignMat);
    martSign.position.set(0, 4.8, 4.7);
    const martStripe = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.25, 10.0), accentFuelMat);
    martStripe.position.set(0, 4.0, 0);
    const regCounter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.05, 1.1), registerMat);
    regCounter.position.set(0, 0.6, -2.2);
    const shelfL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 4.2), padMat);
    shelfL.position.set(-4.1, 0.95, -0.5);
    const shelfR = shelfL.clone();
    shelfR.position.x = 4.1;
    const robRing = new THREE.Mesh(
      new THREE.RingGeometry(1.3, 1.65, 22),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide })
    );
    robRing.rotation.x = -Math.PI / 2;
    robRing.position.set(0, 0.16, -0.6);
    mg.add(martRoof, martSign, martStripe, regCounter, shelfL, shelfR, robRing);

    buildings.push({ x: fs.x, z: fs.z - 5, w: 18, d: 24, h: 6, color: '#f97316', style: 'fuel' });
  }

  // 9. Car Repair Workshops
  const shopWallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.2 });
  const shopAccentMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.55,
  });
  const liftMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, metalness: 0.5 });

  for (const ws of WORKSHOPS) {
    const wg = new THREE.Group();
    wg.position.set(ws.x, 0, ws.z);
    scene.add(wg);

    const floorPad = new THREE.Mesh(new THREE.BoxGeometry(20, 0.14, 18), padMat);
    floorPad.position.y = 0.07;
    floorPad.receiveShadow = true;
    wg.add(floorPad);

    const repairRing = new THREE.Mesh(
      new THREE.RingGeometry(4.4, 5.1, 28),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
    );
    repairRing.rotation.x = -Math.PI / 2;
    repairRing.position.y = 0.16;
    wg.add(repairRing);

    const garageRoof = new THREE.Mesh(new THREE.BoxGeometry(17, 0.65, 14), shopWallMat);
    garageRoof.position.set(0, 5.6, 0);
    const neonTrim = new THREE.Mesh(new THREE.BoxGeometry(17.3, 0.35, 14.3), shopAccentMat);
    neonTrim.position.set(0, 5.6, 0);
    wg.add(garageRoof, neonTrim);

    for (const sx of [-7.6, 7.6]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.4, 12.6), shopWallMat);
      sideWall.position.set(sx, 2.7, 0);
      wg.add(sideWall);
      colliders.push({
        minX: ws.x + sx - 0.85,
        maxX: ws.x + sx + 0.85,
        minZ: ws.z - 6.4,
        maxZ: ws.z + 6.4,
        maxY: 5.5,
      });

      const liftPost = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.8, 0.45), liftMat);
      liftPost.position.set(sx * 0.52, 1.9, 0);
      wg.add(liftPost);
    }

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.4, 0.45), shopAccentMat);
    signBoard.position.set(0, 6.7, -6.2);
    wg.add(signBoard);

    buildings.push({ x: ws.x, z: ws.z, w: 20, d: 18, h: 7, color: '#06b6d4', style: 'workshop' });
  }

  // 10. Walk-in Restaurants / Food Shops
  const restSignKeys: Record<string, keyof ProceduralTextures['signTextures']> = {
    rest_palace: 'diner',
    rest_tacos: 'tacos',
    rest_chai: 'chai',
  };
  const restFloorMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 });
  const boothMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.68 });
  const tableMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

  for (const rs of RESTAURANTS) {
    const rg = new THREE.Group();
    rg.position.set(rs.x, 0, rs.z);
    scene.add(rg);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 14), restFloorMat);
    floor.position.y = 0.07;
    floor.receiveShadow = true;
    rg.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(rs.color), roughness: 0.65 });
    const addRestWall = (lx: number, lz: number, w: number, h: number, d: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(lx, h / 2, lz);
      m.receiveShadow = true;
      rg.add(m);
      colliders.push({
        minX: rs.x + lx - w / 2,
        maxX: rs.x + lx + w / 2,
        minZ: rs.z + lz - d / 2,
        maxZ: rs.z + lz + d / 2,
        maxY: h,
      });
    };
    addRestWall(0, -6.8, 16, 4.6, 0.4);
    addRestWall(-7.8, 0, 0.4, 4.6, 14);
    addRestWall(7.8, 0, 0.4, 4.6, 14);
    addRestWall(-5.1, 6.8, 5.4, 4.6, 0.4);
    addRestWall(5.1, 6.8, 5.4, 4.6, 0.4);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.5, 14.8), shopWallMat);
    roof.position.set(0, 4.85, 0);
    const neonTrim = new THREE.Mesh(new THREE.BoxGeometry(17.1, 0.25, 15.1), pinkNeonMat);
    neonTrim.position.set(0, 4.65, 0);
    const signTex = textures.signTextures[restSignKeys[rs.id] ?? 'diner'];
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.0, 0.35), new THREE.MeshBasicMaterial({ map: signTex }));
    signBoard.position.set(0, 5.8, 7.1);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.05, 1.4), boothMat);
    counter.position.set(0, 0.62, -4.5);
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.12, 1.6), tableMat);
    counterTop.position.set(0, 1.18, -4.5);

    for (const bx of [-4.8, 4.8]) {
      for (const bz of [-1.2, 2.5]) {
        const table = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.8, 1.3), tableMat);
        table.position.set(bx, 0.48, bz);
        const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.6, 0.7), boothMat);
        seat.position.set(bx, 0.38, bz - 1.0);
        rg.add(table, seat);
      }
    }

    const orderRing = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.9, 24),
      new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })
    );
    orderRing.rotation.x = -Math.PI / 2;
    orderRing.position.set(0, 0.16, -2.5);
    rg.add(roof, neonTrim, signBoard, counter, counterTop, orderRing);

    buildings.push({ x: rs.x, z: rs.z, w: 17, d: 15, h: 6.5, color: rs.color, style: 'restaurant' });
  }

  // 11. Walk-in Banks with Open Vault Rooms
  const bankMarbleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.38, metalness: 0.1 });
  const bankVaultMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.72 });
  const goldBarMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.22 });
  const bankSignMat = new THREE.MeshBasicMaterial({ map: textures.signTextures.bank });

  for (const bk of BANKS) {
    const bg = new THREE.Group();
    bg.position.set(bk.x, 0, bk.z);
    scene.add(bg);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.16, 18), bankMarbleMat);
    floor.position.y = 0.08;
    floor.receiveShadow = true;
    bg.add(floor);

    const addBankWall = (lx: number, lz: number, w: number, h: number, d: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(lx, h / 2, lz);
      m.receiveShadow = true;
      bg.add(m);
      colliders.push({
        minX: bk.x + lx - w / 2,
        maxX: bk.x + lx + w / 2,
        minZ: bk.z + lz - d / 2,
        maxZ: bk.z + lz + d / 2,
        maxY: h,
      });
    };
    addBankWall(0, -8.8, 20, 6.2, 0.5, bankMarbleMat);
    addBankWall(-9.8, 0, 0.5, 6.2, 18, bankMarbleMat);
    addBankWall(9.8, 0, 0.5, 6.2, 18, bankMarbleMat);
    addBankWall(-6.3, 8.8, 7.0, 6.2, 0.5, bankMarbleMat);
    addBankWall(6.3, 8.8, 7.0, 6.2, 0.5, bankMarbleMat);
    addBankWall(-5.8, -3.5, 7.6, 5.2, 0.45, bankVaultMat);
    addBankWall(5.8, -3.5, 7.6, 5.2, 0.45, bankVaultMat);

    for (const cx of [-4.2, 4.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.55, 6.0, 10), bankMarbleMat);
      col.position.set(cx, 3.0, 9.6);
      bg.add(col);
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(21.2, 0.7, 19.6), bankMarbleMat);
    roof.position.set(0, 6.4, 0.2);
    const bankNeon = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.3, 19.8), neonBandMat);
    bankNeon.position.set(0, 6.0, 0.2);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.2, 0.4), bankSignMat);
    sign.position.set(0, 7.6, 9.3);

    const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.38, 16), bankVaultMat);
    vaultDoor.rotation.x = Math.PI / 2;
    vaultDoor.rotation.z = 1.15;
    vaultDoor.position.set(-2.4, 2.2, -2.1);

    for (let gx = -2.2; gx <= 2.2; gx += 1.45) {
      for (let gy = 0; gy < 3; gy++) {
        const gold = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.65), goldBarMat);
        gold.position.set(gx, 0.36 + gy * 0.38, -6.5);
        bg.add(gold);
      }
    }

    const vaultRing = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 2.15, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    vaultRing.rotation.x = -Math.PI / 2;
    vaultRing.position.set(0, 0.18, -5.2);
    bg.add(roof, bankNeon, sign, vaultDoor, vaultRing);

    buildings.push({ x: bk.x, z: bk.z, w: 21, d: 19, h: 8, color: '#38bdf8', style: 'bank' });
  }

  // 12. Walk-in Barber Shop
  const barberWallMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 });
  const barberSignMat = new THREE.MeshBasicMaterial({ map: textures.signTextures.barber });
  for (const br of BARBERS) {
    const bg = new THREE.Group();
    bg.position.set(br.x, 0, br.z);
    scene.add(bg);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.14, 12), bankMarbleMat);
    floor.position.y = 0.07;
    bg.add(floor);

    const addBarberWall = (lx: number, lz: number, w: number, h: number, d: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), barberWallMat);
      m.position.set(lx, h / 2, lz);
      bg.add(m);
      colliders.push({
        minX: br.x + lx - w / 2,
        maxX: br.x + lx + w / 2,
        minZ: br.z + lz - d / 2,
        maxZ: br.z + lz + d / 2,
        maxY: h,
      });
    };
    addBarberWall(0, -5.8, 14, 4.4, 0.4);
    addBarberWall(-6.8, 0, 0.4, 4.4, 12);
    addBarberWall(6.8, 0, 0.4, 4.4, 12);
    addBarberWall(-4.5, 5.8, 4.6, 4.4, 0.4);
    addBarberWall(4.5, 5.8, 4.6, 4.4, 0.4);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.45, 12.8), barberWallMat);
    roof.position.set(0, 4.6, 0);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.8, 0.3), barberSignMat);
    sign.position.set(0, 5.5, 6.0);

    for (const px of [-3.0, 3.0]) {
      const poleW = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.8, 10), canopyMat);
      poleW.position.set(px, 2.2, 6.2);
      const stripeR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.55, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      stripeR.position.set(px, 2.5, 6.2);
      const stripeB = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.55, 10), new THREE.MeshBasicMaterial({ color: 0x2563eb }));
      stripeB.position.set(px, 1.85, 6.2);
      bg.add(poleW, stripeR, stripeB);
    }

    for (const cx of [-3.2, 0, 3.2]) {
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.95), boothMat);
      chair.position.set(cx, 0.6, -2.8);
      const mirror = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.8, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.9, roughness: 0.08 })
      );
      mirror.position.set(cx, 2.1, -5.4);
      bg.add(chair, mirror);
    }

    const cutRing = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.75, 22),
      new THREE.MeshBasicMaterial({ color: 0xf87171, side: THREE.DoubleSide })
    );
    cutRing.rotation.x = -Math.PI / 2;
    cutRing.position.set(0, 0.16, -1.6);
    bg.add(roof, sign, cutRing);

    buildings.push({ x: br.x, z: br.z, w: 15, d: 13, h: 6, color: '#f87171', style: 'barber' });
  }

  // 12B. Walk-in Kulfi General Hospital
  const hospWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const hospTrimMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 });
  const redCrossMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  for (const hp of HOSPITALS) {
    const hg = new THREE.Group();
    hg.position.set(hp.x, 0, hp.z);
    scene.add(hg);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 20), bankMarbleMat);
    floor.position.y = 0.08;
    floor.receiveShadow = true;
    hg.add(floor);

    const addHospWall = (lx: number, lz: number, w: number, h: number, d: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hospWallMat);
      m.position.set(lx, h / 2, lz);
      m.receiveShadow = true;
      hg.add(m);
      colliders.push({
        minX: hp.x + lx - w / 2,
        maxX: hp.x + lx + w / 2,
        minZ: hp.z + lz - d / 2,
        maxZ: hp.z + lz + d / 2,
        maxY: h,
      });
    };
    addHospWall(0, -9.8, 24, 5.4, 0.5);
    addHospWall(-11.8, 0, 0.5, 5.4, 20);
    addHospWall(11.8, 0, 0.5, 5.4, 20);
    addHospWall(-7.2, 9.8, 9.2, 5.4, 0.5);
    addHospWall(7.2, 9.8, 9.2, 5.4, 0.5);

    const upperTower = new THREE.Mesh(new THREE.BoxGeometry(24.5, 9.5, 20.5), hospWallMat);
    upperTower.position.set(0, 10.2, 0);
    const blueBand = new THREE.Mesh(new THREE.BoxGeometry(25, 0.45, 21), hospTrimMat);
    blueBand.position.set(0, 5.5, 0);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 2.2, 0.4),
      new THREE.MeshBasicMaterial({ map: textures.signTextures.hospital })
    );
    sign.position.set(0, 6.8, 10.4);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.6, 0.4), redCrossMat);
    crossV.position.set(0, 11.4, 10.4);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.5, 0.4), redCrossMat);
    crossH.position.set(0, 11.4, 10.4);

    // Reception desk & ER beds + green heal ring
    const desk = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.05, 1.2), hospTrimMat);
    desk.position.set(0, 0.62, -4.5);
    for (const bx of [-7.5, 7.5]) {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.75, 1.6), canopyMat);
      bed.position.set(bx, 0.45, -4.0);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.78, 1.64), hospTrimMat);
      blanket.position.set(bx, 0.46, -4.0);
      hg.add(bed, blanket);
    }
    const healRing = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 2.05, 24),
      new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
    );
    healRing.rotation.x = -Math.PI / 2;
    healRing.position.set(0, 0.18, 1.0);
    hg.add(upperTower, blueBand, sign, crossV, crossH, desk, healRing);

    buildings.push({ x: hp.x, z: hp.z, w: 25, d: 21, h: 15, color: '#f8fafc', style: 'hospital' });
  }

  // 12C. Walk-in Miami PD Central Precinct
  const pdWallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
  const pdBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.35 });
  for (const pd of POLICE_STATIONS) {
    const pg = new THREE.Group();
    pg.position.set(pd.x, 0, pd.z);
    scene.add(pg);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.16, 18), bankMarbleMat);
    floor.position.y = 0.08;
    floor.receiveShadow = true;
    pg.add(floor);

    const addPdWall = (lx: number, lz: number, w: number, h: number, d: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pdWallMat);
      m.position.set(lx, h / 2, lz);
      pg.add(m);
      colliders.push({
        minX: pd.x + lx - w / 2,
        maxX: pd.x + lx + w / 2,
        minZ: pd.z + lz - d / 2,
        maxZ: pd.z + lz + d / 2,
        maxY: h,
      });
    };
    addPdWall(0, -8.8, 22, 5.2, 0.5);
    addPdWall(-10.8, 0, 0.5, 5.2, 18);
    addPdWall(10.8, 0, 0.5, 5.2, 18);
    addPdWall(-6.5, -8.8 ? 8.8 : 8.8, 8.6, 5.2, 0.5);
    addPdWall(6.5, 8.8, 8.6, 5.2, 0.5);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.65, 18.8), pdWallMat);
    roof.position.set(0, 5.4, 0);
    const blueStripe = new THREE.Mesh(new THREE.BoxGeometry(23.1, 0.35, 19.1), pdBlueMat);
    blueStripe.position.set(0, 5.0, 0);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 2.1, 0.4),
      new THREE.MeshBasicMaterial({ map: textures.signTextures.police })
    );
    sign.position.set(0, 6.4, 9.2);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 1.2), pdBlueMat);
    desk.position.set(0, 0.62, -2.5);
    // Holding cell bars on East interior side
    for (let bz = -6.2; bz <= -1.4; bz += 0.9) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 6), spireMatSafe(darkMetalMat));
      bar.position.set(6.4, 2.2, bz);
      pg.add(bar);
    }
    const bailRing = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.95, 24),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6, side: THREE.DoubleSide })
    );
    bailRing.rotation.x = -Math.PI / 2;
    bailRing.position.set(0, 0.18, 2.0);
    pg.add(roof, blueStripe, sign, desk, bailRing);

    buildings.push({ x: pd.x, z: pd.z, w: 23, d: 19, h: 7, color: '#2563eb', style: 'police_station' });
  }

  // 12D. Fire Station 7
  {
    const fg = new THREE.Group();
    fg.position.set(FIRE_STATION_POS.x, 0, FIRE_STATION_POS.z);
    scene.add(fg);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(22, 0.14, 22), padMat);
    pad.position.y = 0.07;
    fg.add(pad);

    const fireRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
    const bayL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.2, 16), fireRedMat);
    bayL.position.set(-8.6, 3.1, 0);
    const bayR = bayL.clone();
    bayR.position.x = 8.6;
    const bayBack = new THREE.Mesh(new THREE.BoxGeometry(18.4, 6.2, 1.2), fireRedMat);
    bayBack.position.set(0, 3.1, 7.6);
    const bayRoof = new THREE.Mesh(new THREE.BoxGeometry(19, 0.7, 17), pdWallMat);
    bayRoof.position.set(0, 6.4, 0);
    const fireSign = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 1.9, 0.35),
      new THREE.MeshBasicMaterial({ map: textures.signTextures.fire })
    );
    fireSign.position.set(0, 7.2, -8.2);
    fg.add(bayL, bayR, bayBack, bayRoof, fireSign);
    colliders.push(
      { minX: FIRE_STATION_POS.x - 9.2, maxX: FIRE_STATION_POS.x - 8.0, minZ: FIRE_STATION_POS.z - 8, maxZ: FIRE_STATION_POS.z + 8, maxY: 6.4 },
      { minX: FIRE_STATION_POS.x + 8.0, maxX: FIRE_STATION_POS.x + 9.2, minZ: FIRE_STATION_POS.z - 8, maxZ: FIRE_STATION_POS.z + 8, maxY: 6.4 },
      { minX: FIRE_STATION_POS.x - 9.2, maxX: FIRE_STATION_POS.x + 9.2, minZ: FIRE_STATION_POS.z + 7.0, maxZ: FIRE_STATION_POS.z + 8.2, maxY: 6.4 }
    );
    buildings.push({ x: FIRE_STATION_POS.x, z: FIRE_STATION_POS.z, w: 20, d: 18, h: 7.5, color: '#ef4444', style: 'firestation' });
  }

  // 12E. Kulfi Central Park (Lawn, Walkways, Illuminated Fountain, Gazebo, Park Sign)
  for (const pk of PARKS) {
    const kg = new THREE.Group();
    kg.position.set(pk.x, 0, pk.z);
    scene.add(kg);

    const lawn = new THREE.Mesh(new THREE.BoxGeometry(76, 0.14, 76), grassMat);
    lawn.position.y = 0.07;
    lawn.receiveShadow = true;
    kg.add(lawn);

    const pathMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.85 });
    const pathNS = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 76), pathMat);
    pathNS.rotation.x = -Math.PI / 2;
    pathNS.position.y = 0.15;
    const pathEW = new THREE.Mesh(new THREE.PlaneGeometry(76, 5.5), pathMat);
    pathEW.rotation.x = -Math.PI / 2;
    pathEW.position.y = 0.155;
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(11.5, 24), pathMat);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.16;

    // Central Water Fountain
    const fRim = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.75, 20), bankMarbleMat);
    fRim.position.y = 0.45;
    const fWater = new THREE.Mesh(
      new THREE.CylinderGeometry(4.7, 4.7, 0.55, 20),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.12, emissive: 0x06b6d4, emissiveIntensity: 0.4 })
    );
    fWater.position.y = 0.52;
    const fSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.9, 2.8, 12), bankMarbleMat);
    fSpire.position.y = 1.6;
    const fJet = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 1.8, 10),
      new THREE.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.75 })
    );
    fJet.position.y = 3.5;

    // Gazebo in NE corner of park
    const gazeboPad = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.1, 0.3, 8), bankMarbleMat);
    gazeboPad.position.set(18, 0.22, -18);
    const gazeboRoof = new THREE.Mesh(new THREE.ConeGeometry(5.5, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55 }));
    gazeboRoof.position.set(18, 4.4, -18);
    for (let gp = 0; gp < 6; gp++) {
      const a = (gp / 6) * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), canopyMat);
      col.position.set(18 + Math.cos(a) * 4.2, 1.8, -18 + Math.sin(a) * 4.2);
      kg.add(col);
    }

    const parkSign = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 2.0, 0.35),
      new THREE.MeshBasicMaterial({ map: textures.signTextures.park })
    );
    parkSign.position.set(0, 4.6, 36.5);
    kg.add(pathNS, pathEW, plaza, fRim, fWater, fSpire, fJet, gazeboPad, gazeboRoof, parkSign);
    colliders.push({ minX: pk.x - 5.2, maxX: pk.x + 5.2, minZ: pk.z - 5.2, maxZ: pk.z + 5.2, maxY: 3.5 });
    buildings.push({ x: pk.x, z: pk.z, w: 76, d: 76, h: 3, color: '#22c55e', style: 'park' });
  }

  // 13. Kulfi International Airport, Kulfi Harbor & Palma Marina
  const runwayLen = AIRPORT_INFO.runwayEnd.x - AIRPORT_INFO.runwayStart.x;
  const runwayCx = (AIRPORT_INFO.runwayStart.x + AIRPORT_INFO.runwayEnd.x) * 0.5;
  const runwayCz = AIRPORT_INFO.runwayStart.z;

  const runwayMesh = new THREE.Mesh(new THREE.PlaneGeometry(runwayLen, 26), parkingAsphaltMat);
  runwayMesh.rotation.x = -Math.PI / 2;
  runwayMesh.position.set(runwayCx, 0.06, runwayCz);
  runwayMesh.receiveShadow = true;
  scene.add(runwayMesh);

  const apronMesh = new THREE.Mesh(new THREE.PlaneGeometry(160, 56), padMat);
  apronMesh.rotation.x = -Math.PI / 2;
  apronMesh.position.set(570, 0.055, -58);
  apronMesh.receiveShadow = true;
  scene.add(apronMesh);

  const rwyMarkMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let rx = AIRPORT_INFO.runwayStart.x + 14; rx <= AIRPORT_INFO.runwayEnd.x - 14; rx += 14) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 0.65), rwyMarkMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(rx, 0.08, runwayCz);
    scene.add(dash);
  }
  for (let rx = AIRPORT_INFO.runwayStart.x + 6; rx <= AIRPORT_INFO.runwayEnd.x - 6; rx += 16) {
    for (const side of [-12.5, 12.5]) {
      const edgeLamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.5), streetLampBulbMat);
      edgeLamp.position.set(rx, 0.14, runwayCz + side);
      scene.add(edgeLamp);
    }
  }

  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(8, 22, 8), bankMarbleMat);
  towerBase.position.set(550, 11, -138);
  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 4.2, 4.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.75, roughness: 0.15 })
  );
  towerCab.position.set(550, 24, -138);
  const airportSign = new THREE.Mesh(
    new THREE.BoxGeometry(12, 2.5, 0.5),
    new THREE.MeshBasicMaterial({ map: textures.signTextures.airport })
  );
  airportSign.position.set(550, 16, -133.5);
  scene.add(towerBase, towerCab, airportSign);
  colliders.push({ minX: 546, maxX: 554, minZ: -142, maxZ: -134, maxY: 26 });

  const hangarMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.4, roughness: 0.6 });
  for (const hxPos of [515, 570]) {
    const hRoof = new THREE.Mesh(new THREE.BoxGeometry(26, 0.8, 22), hangarMat);
    hRoof.position.set(hxPos, 8.2, -32);
    const hWallL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 8.2, 22), hangarMat);
    hWallL.position.set(hxPos - 12.6, 4.1, -32);
    const hWallR = hWallL.clone();
    hWallR.position.x = hxPos + 12.6;
    const hBack = new THREE.Mesh(new THREE.BoxGeometry(26, 8.2, 0.8), hangarMat);
    hBack.position.set(hxPos, 4.1, -21.4);
    scene.add(hRoof, hWallL, hWallR, hBack);
    colliders.push(
      { minX: hxPos - 13, maxX: hxPos - 12, minZ: -43, maxZ: -21, maxY: 8.5 },
      { minX: hxPos + 12, maxX: hxPos + 13, minZ: -43, maxZ: -21, maxY: 8.5 },
      { minX: hxPos - 13, maxX: hxPos + 13, minZ: -22, maxZ: -20.8, maxY: 8.5 }
    );
  }
  buildings.push({ x: 595, z: -80, w: 180, d: 90, h: 12, color: '#22d3ee', style: 'airport' });

  // Airport Security Fences & Drive-through Gates
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.72, roughness: 0.35 });
  const buildFenceSegment = (x1: number, z1: number, x2: number, z2: number, h = 2.4) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const ang = Math.atan2(x2 - x1, z2 - z1);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, len), fenceMat);
    rail.position.set((x1 + x2) * 0.5, h * 0.5, (z1 + z2) * 0.5);
    rail.rotation.y = ang;
    scene.add(rail);
  };
  buildFenceSegment(464, -155, 464, -110);
  buildFenceSegment(464, -90, 464, -22);
  // Gate pillars flanking West Airport Road entrance
  for (const gz of [-110, -90]) {
    const gatePost = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 1.1), hangarMat);
    gatePost.position.set(464, 1.8, gz);
    const gateBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), streetLampBulbMat);
    gateBeacon.position.set(464, 3.8, gz);
    scene.add(gatePost, gateBeacon);
  }

  // Kulfi Harbor Wharf, Piers, Cargo Containers & Crane
  const wharfPad = new THREE.Mesh(new THREE.BoxGeometry(115, 0.5, 65), padMat);
  wharfPad.position.set(550, 0.25, 118);
  const harborSign = new THREE.Mesh(
    new THREE.BoxGeometry(11, 2.2, 0.4),
    new THREE.MeshBasicMaterial({ map: textures.signTextures.harbor })
  );
  harborSign.position.set(515, 5.5, 92);
  scene.add(wharfPad, harborSign);

  const woodPierMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
  for (const px of [510, 550, 590]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(8, 0.45, 44), woodPierMat);
    pier.position.set(px, 0.28, 168);
    scene.add(pier);
  }
  // Palma Valley South Marina Pier + Main South Marina Pier for driveable boats!
  const palmaPier = new THREE.Mesh(new THREE.BoxGeometry(10, 0.45, 44), woodPierMat);
  palmaPier.position.set(PALMA_MARINA_POS.x, 0.28, PALMA_MARINA_POS.z + 18);
  const mainSouthPier = new THREE.Mesh(new THREE.BoxGeometry(10, 0.45, 42), woodPierMat);
  mainSouthPier.position.set(-45, 0.28, 415);
  scene.add(palmaPier, mainSouthPier);

  const containerColors = [0xdc2626, 0x0284c7, 0xf59e0b, 0x16a34a];
  containerColors.forEach((cc, idx) => {
    const cx = 505 + idx * 24;
    const cz = 112;
    const cont = new THREE.Mesh(
      new THREE.BoxGeometry(12, 3.6, 5.2),
      new THREE.MeshStandardMaterial({ color: cc, roughness: 0.65 })
    );
    cont.position.set(cx, 2.1, cz);
    scene.add(cont);
    colliders.push({ minX: cx - 6, maxX: cx + 6, minZ: cz - 2.6, maxZ: cz + 2.6, maxY: 4.0 });
  });

  const craneMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, metalness: 0.4 });
  const craneTower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 20, 2.2), craneMat);
  craneTower.position.set(555, 10, 145);
  const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 28), craneMat);
  craneBoom.position.set(555, 20, 152);
  scene.add(craneTower, craneBoom);
  colliders.push({ minX: 553.8, maxX: 556.2, minZ: 143.8, maxZ: 146.2, maxY: 20 });
  buildings.push({ x: 550, z: 120, w: 115, d: 65, h: 8, color: '#38bdf8', style: 'harbor' });

  // 14. Rau's Suburban Villa & Gated Neighborhood Cul-de-sac
  const hx = HOME_INFO.x;
  const hz = HOME_INFO.z;
  const homeGroup = new THREE.Group();
  homeGroup.position.set(hx, 0, hz);
  scene.add(homeGroup);

  const villaWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
  const villaFloorMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.65 });
  const villaWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
  const villaRoofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.2 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.8 });
  const beddingMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.75 });

  const driveway = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 9), parkingAsphaltMat);
  driveway.position.set(-14, 0.04, 0);
  const homeFloor = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.14, 14.2), villaFloorMat);
  homeFloor.position.set(0, 0.07, 0);
  homeFloor.receiveShadow = true;
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.03, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92 })
  );
  rug.position.set(-1.5, 0.15, -3.5);
  homeGroup.add(driveway, homeFloor, rug);

  const addHomeWall = (lx: number, lz: number, w: number, h: number, d: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(lx, h / 2, lz);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = true;
    homeGroup.add(m);
    colliders.push({
      minX: hx + lx - w / 2,
      maxX: hx + lx + w / 2,
      minZ: hz + lz - d / 2,
      maxZ: hz + lz + d / 2,
      maxY: h,
    });
  };

  addHomeWall(7.35, 0, 0.35, 4.4, 14.2, villaWallMat);
  addHomeWall(0, -6.95, 15.0, 4.4, 0.35, villaWallMat);
  addHomeWall(0, 6.95, 15.0, 4.4, 0.35, villaWallMat);
  addHomeWall(-7.35, -4.2, 0.35, 4.4, 5.6, villaWallMat);
  addHomeWall(-7.35, 4.2, 0.35, 4.4, 5.6, villaWallMat);

  const header = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.3, 3.0), villaWallMat);
  header.position.set(-7.35, 3.75, 0);
  const homeRoof = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.45, 15.6), villaRoofMat);
  homeRoof.position.set(0, 4.55, 0);
  const homeNeon = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.18, 15.8), neonBandMat);
  homeNeon.position.set(0, 4.55, 0);
  const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 4.2), villaRoofMat);
  porchAwning.position.set(-8.6, 3.3, 0);
  homeGroup.add(header, homeRoof, homeNeon, porchAwning);

  const homeDoorPivot = new THREE.Group();
  homeDoorPivot.position.set(-7.35, 0.14, -1.4);
  const homeDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.95, 2.75), villaWoodMat);
  homeDoorMesh.position.set(0, 1.48, 1.38);
  const doorHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })
  );
  doorHandle.position.set(0, 1.35, 2.45);
  homeDoorPivot.add(homeDoorMesh, doorHandle);
  homeGroup.add(homeDoorPivot);

  const homeDoorCollider: AABB = {
    minX: hx - 7.55,
    maxX: hx - 7.15,
    minZ: hz - 1.4,
    maxZ: hz + 1.4,
    maxY: 3.1,
  };
  colliders.push(homeDoorCollider);

  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.15), sofaMat);
  sofaBase.position.set(-0.5, 0.42, -4.2);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 0.28), sofaMat);
  sofaBack.position.set(-0.5, 0.84, -4.65);
  const sofaArmL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 1.15), sofaMat);
  sofaArmL.position.set(-1.98, 0.62, -4.2);
  const sofaArmR = sofaArmL.clone();
  sofaArmR.position.x = 0.98;
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.95), villaWoodMat);
  coffeeTable.position.set(-0.5, 0.35, -2.5);
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 0.55), villaWoodMat);
  tvConsole.position.set(-0.5, 0.45, -1.0);
  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.3, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0ea5e9, emissiveIntensity: 0.35 })
  );
  tvScreen.position.set(-0.5, 1.55, -1.0);
  homeGroup.add(sofaBase, sofaBack, sofaArmL, sofaArmR, coffeeTable, tvConsole, tvScreen);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 1.1), villaWallMat);
  counter.position.set(-3.2, 0.64, 5.4);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.08, 1.2), villaRoofMat);
  counterTop.position.set(-3.2, 1.16, 5.4);
  homeGroup.add(counter, counterTop);

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.42, 2.3), villaWoodMat);
  bedFrame.position.set(4.8, 0.35, 4.8);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 2.1), villaWallMat);
  mattress.position.set(4.8, 0.65, 4.8);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.32, 2.12), beddingMat);
  blanket.position.set(4.45, 0.66, 4.8);
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.35, 2.4), villaWoodMat);
  headboard.position.set(6.2, 0.82, 4.8);
  const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.72), villaWallMat);
  pillow1.position.set(5.75, 0.85, 4.3);
  const pillow2 = pillow1.clone();
  pillow2.position.z = 5.3;

  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.6, 2.8), villaWoodMat);
  wardrobe.position.set(6.2, 1.4, -2.5);
  const wardrobeTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 2.4, 2.5),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
  );
  wardrobeTrim.position.set(5.58, 1.4, -2.5);
  const wardrobeRing = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.35, 20),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide })
  );
  wardrobeRing.rotation.x = -Math.PI / 2;
  wardrobeRing.position.set(4.6, 0.16, -2.0);
  homeGroup.add(bedFrame, mattress, blanket, headboard, pillow1, pillow2, wardrobe, wardrobeTrim, wardrobeRing);

  const ceilingLamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.8, 0.2, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  ceilingLamp.position.set(0, 4.25, 0);
  homeGroup.add(ceilingLamp);

  buildings.push({ x: hx, z: hz, w: 16, d: 15, h: 5, color: '#22d3ee', style: 'home' });

  // Neighboring Suburban Houses + Picket Fences & Estate Gate Posts around Cul-de-Sac
  const neighborPalette = [0xfef3c7, 0xd1fae5, 0xfce7f3, 0xe0f2fe];
  const neighborCoords: Array<[number, number, number]> = [
    [258, -74, 0],
    [292, -74, 1],
    [258, -16, 2],
    [292, -16, 3],
  ];
  for (const [nx, nz, nIdx] of neighborCoords) {
    const ng = new THREE.Group();
    ng.position.set(nx, 0, nz);
    scene.add(ng);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(12, 4.2, 10),
      new THREE.MeshStandardMaterial({ color: neighborPalette[nIdx % neighborPalette.length], roughness: 0.75 })
    );
    body.position.y = 2.1;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(9.2, 2.8, 4), villaWoodMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 5.6;
    const lawnYard = new THREE.Mesh(new THREE.BoxGeometry(20, 0.08, 18), grassMat);
    lawnYard.position.y = 0.04;
    ng.add(lawnYard, body, roof);
    colliders.push({ minX: nx - 6, maxX: nx + 6, minZ: nz - 5, maxZ: nz + 5, maxY: 4.5 });
    buildings.push({ x: nx, z: nz, w: 12, d: 10, h: 6, color: '#fde68a', style: 'residential' });
  }
  // Neighborhood Gated Entrance Columns + Perimeter Fence
  buildFenceSegment(241, -86, 241, -54, 1.5);
  buildFenceSegment(241, -36, 241, -4, 1.5);
  for (const gz of [-53, -37]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 1.1), bankMarbleMat);
    pillar.position.set(241, 1.6, gz);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), streetLampBulbMat);
    orb.position.set(241, 3.4, gz);
    scene.add(pillar, orb);
  }

  // 15. Dense City Skyscrapers, Art Deco & Residential Blocks (Main City + Palma Valley!)
  const skyColors = ['#38bdf8', '#22d3ee', '#93c5fd', '#64748b', '#a5f3fc', '#cbd5e1'];
  const decoColors = ['#fbcfe8', '#fde68a', '#a7f3d0', '#fed7aa', '#bae6fd', '#f5d0fe', '#e2e8f0', '#f8fafc'];

  const skyMatMap = new Map<string, THREE.MeshStandardMaterial>();
  for (const hex of skyColors) {
    skyMatMap.set(
      hex,
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        map: textures.skyscraperGlass,
        emissive: new THREE.Color(0x0c4a6e),
        emissiveMap: textures.skyscraperGlass,
        emissiveIntensity: 0.1,
        roughness: 0.18,
        metalness: 0.72,
      })
    );
  }

  const decoMatMap = new Map<string, THREE.MeshStandardMaterial>();
  for (const hex of decoColors) {
    decoMatMap.set(
      hex,
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        map: textures.artDecoFacade,
        emissive: new THREE.Color(0x334155),
        emissiveMap: textures.artDecoFacade,
        emissiveIntensity: 0.08,
        roughness: 0.65,
        metalness: 0.08,
      })
    );
  }

  const spireMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

  const addBuilding = (
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    colorHex: string,
    style: BuildingFootprint['style'],
    idxSeed: number,
    allowPalma = false
  ) => {
    if (allowPalma) {
      const pd = Math.hypot(x - SECOND_CITY_CENTER.x, z - SECOND_CITY_CENTER.z);
      const pTheta = Math.atan2(z - SECOND_CITY_CENTER.z, x - SECOND_CITY_CENTER.x);
      if (pd + Math.max(w, d) * 0.6 > getSecondIslandCityRadius(pTheta) - 24) return;
      if (palmaAveX.some((ax) => Math.abs(x - ax) < ROAD_WIDTH * 0.5 + w * 0.5 + 2)) return;
      if (palmaStZ.some((sz) => Math.abs(z - sz) < ROAD_WIDTH * 0.5 + d * 0.5 + 2)) return;
    } else {
      const dist = Math.hypot(x, z);
      const theta = Math.atan2(z, x);
      if (dist + Math.max(w, d) * 0.6 > getCoastalRoadRadius(theta) - 16) return;
      if (AVENUES_X.some((ax) => Math.abs(x - ax) < ROAD_WIDTH * 0.5 + w * 0.5 + 2)) return;
      if (STREETS_Z.some((sz) => Math.abs(z - sz) < ROAD_WIDTH * 0.5 + d * 0.5 + 2)) return;
      if (Math.hypot(x - MOUNTAIN_INFO.x, z - MOUNTAIN_INFO.z) < MOUNTAIN_INFO.radius + Math.max(w, d) * 0.5) return;
      for (const [bx, bz] of curvedBoulevardPts) {
        if (Math.hypot(x - bx, z - bz) < ROAD_WIDTH + Math.max(w, d) * 0.55) return;
      }
      // Clear Suburban Neighborhood & Police/Hospital/Park/Fire Station plots
      if (x > 238 && x < 332 && z > -94 && z < 4) return;
      if (Math.abs(x - FIRE_STATION_POS.x) < 16 + w * 0.5 && Math.abs(z - FIRE_STATION_POS.z) < 16 + d * 0.5) return;
    }

    for (const pk of PARKS) {
      if (Math.abs(x - pk.x) < 42 + w * 0.5 && Math.abs(z - pk.z) < 42 + d * 0.5) return;
    }
    for (const hp of HOSPITALS) {
      if (Math.abs(x - hp.x) < 20 + w * 0.5 && Math.abs(z - hp.z) < 20 + d * 0.5) return;
    }
    for (const pd of POLICE_STATIONS) {
      if (Math.abs(x - pd.x) < 20 + w * 0.5 && Math.abs(z - pd.z) < 20 + d * 0.5) return;
    }
    for (const fs of FUEL_STATIONS) {
      if (Math.abs(x - fs.x) < 18 + w * 0.5 && Math.abs(z - fs.z) < 26 + d * 0.5) return;
    }
    for (const ws of WORKSHOPS) {
      if (Math.abs(x - ws.x) < 18 + w * 0.5 && Math.abs(z - ws.z) < 16 + d * 0.5) return;
    }
    for (const rs of RESTAURANTS) {
      if (Math.abs(x - rs.x) < 18 + w * 0.5 && Math.abs(z - rs.z) < 16 + d * 0.5) return;
    }
    for (const bk of BANKS) {
      if (Math.abs(x - bk.x) < 20 + w * 0.5 && Math.abs(z - bk.z) < 18 + d * 0.5) return;
    }
    for (const br of BARBERS) {
      if (Math.abs(x - br.x) < 16 + w * 0.5 && Math.abs(z - br.z) < 15 + d * 0.5) return;
    }
    for (const lot of PARKING_LOTS) {
      if (Math.abs(x - lot.x) < lot.w * 0.5 + w * 0.5 + 4 && Math.abs(z - lot.z) < lot.d * 0.5 + d * 0.5 + 4) return;
    }

    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);

    const mat =
      style === 'skyscraper'
        ? skyMatMap.get(colorHex) || skyMatMap.get('#38bdf8')!
        : decoMatMap.get(colorHex) || decoMatMap.get('#e2e8f0')!;

    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mainBody.position.y = h / 2;
    mainBody.castShadow = h > 36 && !isSoftwareGl;
    mainBody.receiveShadow = true;
    group.add(mainBody);

    const trimMat = idxSeed % 2 === 0 ? neonBandMat : pinkNeonMat;
    if (style === 'skyscraper') {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, Math.min(9, h * 0.14), d * 0.72), mat);
      crown.position.y = h + Math.min(4.5, h * 0.07);
      const neonCrown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.45, d + 0.35), trimMat);
      neonCrown.position.y = h - 0.5;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.45, 10, 6), spireMat);
      spire.position.y = h + Math.min(9, h * 0.14) + 5;
      group.add(crown, neonCrown, spire);
    } else if (style === 'artdeco') {
      const neonBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.48, d + 0.3), trimMat);
      neonBand.position.y = h - 0.6;
      const midBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.25, d + 0.2), trimMat);
      midBand.position.y = h * 0.45;
      group.add(neonBand, midBand);
    }

    colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, maxY: h });
    buildings.push({ x, z, w, d, h, color: colorHex, style });
  };

  // Packed Main City Blocks (3-4 buildings per block so city feels dense and skyscraper-rich!)
  const blockCenters = [-265, -155, -45, 65, 175, 285];
  let bIdx = 0;
  for (const bx of blockCenters) {
    for (const bz of blockCenters) {
      if ((bx === -45 && bz === -155) || (bx === -155 && bz === -155) || (bx === 65 && bz === -155)) continue;
      const isDowntown = Math.abs(bx) <= 85 && Math.abs(bz) <= 85;
      const isCoastal = Math.abs(bx) >= 240 || Math.abs(bz) >= 240;

      if (isDowntown) {
        const h1 = 62 + ((bIdx * 17) % 58);
        const h2 = 44 + ((bIdx * 23) % 44);
        const h3 = 34 + ((bIdx * 13) % 36);
        const h4 = 48 + ((bIdx * 19) % 42);
        addBuilding(bx - 21, bz - 20, 24, 24, h1, skyColors[bIdx % skyColors.length], 'skyscraper', bIdx);
        addBuilding(bx + 21, bz - 20, 22, 24, h2, skyColors[(bIdx + 1) % skyColors.length], 'skyscraper', bIdx + 1);
        addBuilding(bx - 21, bz + 20, 22, 22, h3, skyColors[(bIdx + 2) % skyColors.length], 'skyscraper', bIdx + 2);
        addBuilding(bx + 21, bz + 20, 24, 24, h4, skyColors[(bIdx + 3) % skyColors.length], 'skyscraper', bIdx + 3);
      } else if (isCoastal) {
        const h1 = 16 + ((bIdx * 7) % 18);
        const h2 = 14 + ((bIdx * 11) % 16);
        const h3 = 20 + ((bIdx * 5) % 14);
        addBuilding(bx - 20, bz - 19, 22, 22, h1, decoColors[bIdx % decoColors.length], 'artdeco', bIdx);
        addBuilding(bx + 20, bz + 19, 22, 22, h2, decoColors[(bIdx + 1) % decoColors.length], 'artdeco', bIdx + 1);
        addBuilding(bx + 20, bz - 19, 20, 20, h3, decoColors[(bIdx + 2) % decoColors.length], 'artdeco', bIdx + 2);
      } else {
        const h1 = 22 + ((bIdx * 9) % 28);
        const h2 = 18 + ((bIdx * 13) % 24);
        const h3 = 28 + ((bIdx * 7) % 30);
        addBuilding(bx - 20, bz - 19, 23, 22, h1, decoColors[(bIdx + 3) % decoColors.length], 'artdeco', bIdx);
        addBuilding(bx + 20, bz + 19, 23, 22, h2, '#e2e8f0', 'residential', bIdx + 1);
        addBuilding(bx - 20, bz + 19, 20, 20, h3, skyColors[bIdx % skyColors.length], 'skyscraper', bIdx + 2);
        addBuilding(bx + 20, bz - 19, 20, 20, h2 + 6, decoColors[bIdx % decoColors.length], 'residential', bIdx + 3);
      }
      bIdx++;
    }
  }

  // Palma Valley Skyline & Art Deco Buildings
  const palmaBlocksX = [930, 1030, 1130, 1230];
  const palmaBlocksZ = [-370, -270, -170, -70];
  for (const px of palmaBlocksX) {
    for (const pz of palmaBlocksZ) {
      const isPalmaCenter = px >= 1020 && px <= 1140 && pz >= -280 && pz <= -160;
      const h1 = isPalmaCenter ? 46 + ((bIdx * 11) % 34) : 18 + ((bIdx * 7) % 18);
      const h2 = isPalmaCenter ? 36 + ((bIdx * 17) % 28) : 14 + ((bIdx * 9) % 15);
      addBuilding(px - 18, pz - 17, 23, 22, h1, isPalmaCenter ? skyColors[bIdx % skyColors.length] : decoColors[bIdx % decoColors.length], isPalmaCenter ? 'skyscraper' : 'artdeco', bIdx, true);
      addBuilding(px + 18, pz + 17, 22, 22, h2, decoColors[(bIdx + 2) % decoColors.length], isPalmaCenter ? 'artdeco' : 'residential', bIdx + 1, true);
      bIdx++;
    }
  }

  // 16. Lush Palms + Oak/Banyan Trees + Breakable Streetlight Poles
  const palmPositions: Array<[number, number, number]> = [];
  for (let i = 0; i < 72; i++) {
    const theta = (i / 72) * Math.PI * 2;
    const cR = getCityInnerRadius(theta);
    palmPositions.push([Math.cos(theta) * (cR - 5), Math.sin(theta) * (cR - 5), 1.0]);
    if (i % 2 === 0) {
      palmPositions.push([Math.cos(theta) * (cR + 13), Math.sin(theta) * (cR + 13), 0.9]);
    }
  }
  for (let i = 0; i < 36; i++) {
    const theta = (i / 36) * Math.PI * 2;
    const cR = getSecondIslandCityRadius(theta);
    palmPositions.push([SECOND_CITY_CENTER.x + Math.cos(theta) * (cR - 5), SECOND_CITY_CENTER.z + Math.sin(theta) * (cR - 5), 1.0]);
  }
  for (const ax of AVENUES_X) {
    for (let z = -230; z <= 230; z += 44) {
      if (STREETS_Z.some((sz) => Math.abs(sz - z) < 16)) continue;
      if (Math.hypot(ax - MOUNTAIN_INFO.x, z - MOUNTAIN_INFO.z) < MOUNTAIN_INFO.radius + 4) continue;
      palmPositions.push([ax + 9.2, z, 0.92]);
      palmPositions.push([ax - 9.2, z + 20, 0.95]);
    }
  }

  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.3, 6.2, 6);
  trunkGeo.translate(0, 3.1, 0);
  const palmTrunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.9 }), palmPositions.length);
  const frondGeo = new THREE.ConeGeometry(2.4, 1.4, 6);
  frondGeo.translate(0, 6.4, 0);
  const palmFronds = new THREE.InstancedMesh(frondGeo, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 }), palmPositions.length);
  palmPositions.forEach(([px, pz, sc], idx) => {
    dummy.position.set(px, getTerrainHeight(px, pz), pz);
    dummy.rotation.set(0, (idx * 1.3) % (Math.PI * 2), ((idx % 3) - 1) * 0.04);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    palmTrunks.setMatrixAt(idx, dummy.matrix);
    palmFronds.setMatrixAt(idx, dummy.matrix);
  });
  palmTrunks.instanceMatrix.needsUpdate = true;
  palmFronds.instanceMatrix.needsUpdate = true;
  palmTrunks.computeBoundingSphere();
  palmFronds.computeBoundingSphere();
  scene.add(palmTrunks, palmFronds);

  const oakPositions: Array<[number, number, number]> = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rad = 22 + (i % 4) * 7;
    const tx = MOUNTAIN_INFO.x + Math.cos(a) * rad;
    const tz = MOUNTAIN_INFO.z + Math.sin(a) * rad;
    if (Math.abs(tz - TUNNEL_INFO.z) < 11) continue;
    oakPositions.push([tx, tz, 0.85 + (i % 3) * 0.2]);
  }
  for (const pk of PARKS) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      oakPositions.push([pk.x + Math.cos(a) * 28, pk.z + Math.sin(a) * 28, 1.05]);
    }
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const tx = EAST_ISLAND_CENTER.x + Math.cos(a) * (getEastIslandCityRadius(a) - 6);
    const tz = EAST_ISLAND_CENTER.z + Math.sin(a) * (getEastIslandCityRadius(a) - 6);
    if (Math.abs(tz - (-100)) < 16 || Math.abs(tz - 120) < 16) continue;
    oakPositions.push([tx, tz, 1.0]);
  }
  const oakTrunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 3.6, 6);
  oakTrunkGeo.translate(0, 1.8, 0);
  const oakCanopyGeo = new THREE.IcosahedronGeometry(2.5, 1);
  oakCanopyGeo.translate(0, 4.6, 0);
  const oakTrunks = new THREE.InstancedMesh(oakTrunkGeo, new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }), oakPositions.length);
  const oakCanopies = new THREE.InstancedMesh(oakCanopyGeo, new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 }), oakPositions.length);
  oakPositions.forEach(([ox, oz, sc], idx) => {
    dummy.position.set(ox, getTerrainHeight(ox, oz, 20), oz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    oakTrunks.setMatrixAt(idx, dummy.matrix);
    oakCanopies.setMatrixAt(idx, dummy.matrix);
  });
  oakTrunks.instanceMatrix.needsUpdate = true;
  oakCanopies.instanceMatrix.needsUpdate = true;
  oakTrunks.computeBoundingSphere();
  oakCanopies.computeBoundingSphere();
  scene.add(oakTrunks, oakCanopies);

  // Breakable Intersection Streetlights (physics knockdown on vehicle crash!)
  const poleShaftGeo = new THREE.CylinderGeometry(0.1, 0.16, 6.2, 6);
  poleShaftGeo.translate(0, 3.1, 0);
  const poleArmGeo = new THREE.BoxGeometry(1.1, 0.16, 0.25);
  poleArmGeo.translate(0.5, 6.1, 0);
  const poleBulbGeo = new THREE.BoxGeometry(0.75, 0.16, 0.45);
  poleBulbGeo.translate(0.95, 5.98, 0);

  let poleIdCounter = 0;
  for (const ax of AVENUES_X) {
    for (const sz of STREETS_Z) {
      for (const [ox, oz, rotY] of [
        [-8.6, -8.6, Math.PI * 0.25],
        [8.6, 8.6, -Math.PI * 0.75],
      ] as const) {
        const px = ax + ox;
        const pz = sz + oz;
        const grp = new THREE.Group();
        grp.position.set(px, 0, pz);
        grp.rotation.y = rotY;
        const shaft = new THREE.Mesh(poleShaftGeo, darkMetalMat);
        const arm = new THREE.Mesh(poleArmGeo, darkMetalMat);
        const bulb = new THREE.Mesh(poleBulbGeo, streetLampBulbMat);
        grp.add(shaft, arm, bulb);
        scene.add(grp);
        breakablePoles.push({
          id: `pole_${poleIdCounter++}`,
          mesh: grp,
          x: px,
          y: 0,
          z: pz,
          knocked: false,
          fallTimer: 0,
          fallDirX: 0,
          fallDirZ: 1,
        });
      }
    }
  }

  // Remaining Instanced Streetlight Poles (Coastal Loop + Blvd + East Island + Highway + Palma)
  const lampList: Array<[number, number, number]> = [];
  for (let i = 0; i < coastalRoadLoop.length; i += 3) {
    const [cx, cz] = coastalRoadLoop[i];
    const theta = Math.atan2(cz, cx);
    lampList.push([cx + Math.cos(theta) * 9.5, cz + Math.sin(theta) * 9.5, -theta]);
  }
  for (let i = 0; i < curvedBoulevardPts.length; i += 4) {
    const [cx, cz] = curvedBoulevardPts[i];
    lampList.push([cx + 8.5, cz, Math.PI]);
  }
  for (let i = 0; i < eastRoadLoop.length; i += 4) {
    const [cx, cz] = eastRoadLoop[i];
    lampList.push([cx, cz, 0]);
  }
  for (let i = 2; i < HIGHWAY_SAMPLES.length; i += 4) {
    const [cx, cz] = HIGHWAY_SAMPLES[i];
    lampList.push([cx, cz - 9.2, 0]);
  }
  for (const px of palmaAveX) {
    for (const pz of palmaStZ) {
      lampList.push([px - 8.6, pz - 8.6, Math.PI * 0.25]);
    }
  }

  const poleGeo = new THREE.CylinderGeometry(0.1, 0.15, 6.2, 6);
  poleGeo.translate(0, 3.1, 0);
  const lampPoles = new THREE.InstancedMesh(poleGeo, darkMetalMat, lampList.length);
  const bulbGeo = new THREE.BoxGeometry(0.85, 0.18, 0.5);
  bulbGeo.translate(0.45, 6.15, 0);
  const lampBulbs = new THREE.InstancedMesh(bulbGeo, streetLampBulbMat, lampList.length);
  lampList.forEach(([lx, lz, rotY], idx) => {
    dummy.position.set(lx, 0, lz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    lampPoles.setMatrixAt(idx, dummy.matrix);
    lampBulbs.setMatrixAt(idx, dummy.matrix);
  });
  lampPoles.instanceMatrix.needsUpdate = true;
  lampBulbs.instanceMatrix.needsUpdate = true;
  lampPoles.computeBoundingSphere();
  lampBulbs.computeBoundingSphere();
  scene.add(lampPoles, lampBulbs);

  // Beach Umbrellas
  const umbColors = [0xef4444, 0x06b6d4, 0xf59e0b, 0xec4899, 0x10b981];
  const umbPoleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const umbCanopyMats = umbColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }));
  for (let i = 0; i < 24; i++) {
    const theta = (i / 24) * Math.PI * 2;
    const r = getCityInnerRadius(theta) + 22;
    const ux = Math.cos(theta) * r;
    const uz = Math.sin(theta) * r;
    const uy = getTerrainHeight(ux, uz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 6), umbPoleMat);
    pole.position.set(ux, uy + 1.15, uz);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.65, 8), umbCanopyMats[i % umbCanopyMats.length]);
    canopy.position.set(ux, uy + 2.3, uz);
    scene.add(pole, canopy);
  }

  // Sidewalk Benches, Hydrants & Bins
  const propLocations: Array<[number, number, number]> = [];
  for (const ax of AVENUES_X) {
    for (let z = -220; z <= 220; z += 44) {
      if (STREETS_Z.some((sz) => Math.abs(sz - z) < 12)) continue;
      if (Math.hypot(ax - MOUNTAIN_INFO.x, z - MOUNTAIN_INFO.z) < MOUNTAIN_INFO.radius + 4) continue;
      propLocations.push([ax + 8.8, z, 0]);
      propLocations.push([ax - 8.8, z + 18, Math.PI]);
    }
  }
  const hydrantGeo = new THREE.CylinderGeometry(0.16, 0.2, 0.85, 7);
  hydrantGeo.translate(0, 0.43, 0);
  const hydrants = new THREE.InstancedMesh(hydrantGeo, new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }), propLocations.length);
  const benchGeo = new THREE.BoxGeometry(0.65, 0.48, 2.0);
  benchGeo.translate(0, 0.26, 2.4);
  const benches = new THREE.InstancedMesh(benchGeo, new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 }), propLocations.length);
  const binGeo = new THREE.CylinderGeometry(0.24, 0.22, 0.92, 8);
  binGeo.translate(0, 0.46, -2.2);
  const trashBins = new THREE.InstancedMesh(binGeo, new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 }), propLocations.length);
  propLocations.forEach(([px, pz, rotY], idx) => {
    dummy.position.set(px, 0, pz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    hydrants.setMatrixAt(idx, dummy.matrix);
    benches.setMatrixAt(idx, dummy.matrix);
    trashBins.setMatrixAt(idx, dummy.matrix);
  });
  hydrants.instanceMatrix.needsUpdate = true;
  benches.instanceMatrix.needsUpdate = true;
  trashBins.instanceMatrix.needsUpdate = true;
  hydrants.computeBoundingSphere();
  benches.computeBoundingSphere();
  trashBins.computeBoundingSphere();
  scene.add(hydrants, benches, trashBins);

  // 17. Ambient Luxury Yachts cruising far offshore
  const { hullGeo, cabinGeo, glassGeo, trimGeo } = createLuxuryYachtGeometries();
  const yachtCount = 14;
  const boatHulls = new THREE.InstancedMesh(hullGeo, umbPoleMat, yachtCount);
  const boatCabins = new THREE.InstancedMesh(cabinGeo, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 }), yachtCount);
  const boatGlass = new THREE.InstancedMesh(glassGeo, new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.85 }), yachtCount);
  const boatTrim = new THREE.InstancedMesh(trimGeo, new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }), yachtCount);

  const boatStates: Array<{ ang: number; rad: number; spd: number; bobPhase: number }> = [];
  for (let b = 0; b < yachtCount; b++) {
    const ang = (b / yachtCount) * Math.PI * 2;
    const rad = Math.max(getIslandOuterRadius(ang), 540) + 120 + (b % 3) * 45;
    boatStates.push({
      ang,
      rad,
      spd: (b % 2 === 0 ? 1 : -1) * (0.011 + (b % 4) * 0.004),
      bobPhase: b * 0.9,
    });
  }

  const updateBoats = (time: number) => {
    for (let i = 0; i < yachtCount; i++) {
      const st = boatStates[i];
      const curAng = st.ang + time * st.spd;
      const bx = 380 + Math.cos(curAng) * (st.rad + 580);
      const bz = -60 + Math.sin(curAng) * (st.rad + 140);
      const heading = curAng + (st.spd >= 0 ? Math.PI : 0);
      dummy.position.set(bx, WATER_LEVEL - 0.18 + Math.sin(time * 1.8 + st.bobPhase) * 0.1, bz);
      dummy.rotation.set(Math.sin(time * 1.4 + st.bobPhase) * 0.03, -heading, 0);
      dummy.scale.setScalar(1.0 + (i % 3) * 0.18);
      dummy.updateMatrix();
      boatHulls.setMatrixAt(i, dummy.matrix);
      boatCabins.setMatrixAt(i, dummy.matrix);
      boatGlass.setMatrixAt(i, dummy.matrix);
      boatTrim.setMatrixAt(i, dummy.matrix);
    }
    boatHulls.instanceMatrix.needsUpdate = true;
    boatCabins.instanceMatrix.needsUpdate = true;
    boatGlass.instanceMatrix.needsUpdate = true;
    boatTrim.instanceMatrix.needsUpdate = true;
  };
  updateBoats(0);
  boatHulls.frustumCulled = false;
  boatCabins.frustumCulled = false;
  boatGlass.frustumCulled = false;
  boatTrim.frustumCulled = false;
  scene.add(boatHulls, boatCabins, boatGlass, boatTrim);

  return {
    mapData: {
      worldMin: WORLD_MIN,
      worldMax: WORLD_MAX,
      islandContour,
      cityContour,
      eastIslandContour,
      secondCityContour,
      secondCityCenter: SECOND_CITY_CENTER,
      countrysideHighway: HIGHWAY_SAMPLES,
      coastalRoadLoop,
      curvedBoulevards,
      bridges: BRIDGES,
      tunnel: TUNNEL_INFO,
      mountain: MOUNTAIN_INFO,
      avenuesX: AVENUES_X,
      streetsZ: STREETS_Z,
      roadWidth: ROAD_WIDTH,
      buildings,
      fuelStations: FUEL_STATIONS,
      workshops: WORKSHOPS,
      parkingLots: PARKING_LOTS,
      restaurants: RESTAURANTS,
      banks: BANKS,
      barbers: BARBERS,
      hospitals: HOSPITALS,
      policeStations: POLICE_STATIONS,
      parks: PARKS,
      airport: AIRPORT_INFO,
      harbor: HARBOR_INFO,
      home: HOME_INFO,
    },
    colliders,
    breakablePoles,
    homeDoorPivot,
    homeDoorCollider,
    updateOcean: (time: number) => {
      oceanUniforms.uTime.value = time;
      updateBoats(time);
    },
    setNightIntensity: (nightFactor: number) => {
      streetLampBulbMat.emissiveIntensity = THREE.MathUtils.lerp(0.15, 2.8, nightFactor);
      neonBandMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.2, nightFactor);
      pinkNeonMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.3, nightFactor);
      skyMatMap.forEach((m) => {
        m.emissiveIntensity = THREE.MathUtils.lerp(0.06, 0.9, nightFactor);
      });
      decoMatMap.forEach((m) => {
        m.emissiveIntensity = THREE.MathUtils.lerp(0.04, 0.52, nightFactor);
      });
    },
  };
}

function spireMatSafe(m: THREE.Material): THREE.Material {
  return m;
}
