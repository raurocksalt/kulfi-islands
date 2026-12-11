import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { VehicleKind, VehiclePartKey, VehicleSpec } from './types';

export const VEHICLE_SPECS: Record<VehicleKind, VehicleSpec> = {
  bugatti_bolide: {
    kind: 'bugatti_bolide',
    name: 'Bugatti Bolide W16',
    brand: 'Bugatti',
    category: 'hypercar',
    maxSpeed: 68,
    accel: 19.5,
    brake: 35,
    turnSpeed: 2.65,
    mass: 1240,
    length: 4.78,
    width: 2.08,
    height: 1.16,
    maxHp: 185,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.34,
    driverSeatLocal: [-0.4, 0.34, 0.04],
    firstPersonEyeLocal: [-0.4, 0.98, -0.14],
    exitOffsetLocal: [-1.68, 0, 0],
  },
  benz: {
    kind: 'benz',
    name: 'AMG GT Black Series',
    brand: 'Benz',
    category: 'luxury',
    maxSpeed: 48,
    accel: 13.5,
    brake: 28,
    turnSpeed: 2.3,
    mass: 1620,
    length: 4.66,
    width: 2.0,
    height: 1.36,
    maxHp: 140,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.28,
    driverSeatLocal: [-0.42, 0.44, 0.14],
    firstPersonEyeLocal: [-0.42, 1.14, -0.02],
    exitOffsetLocal: [-1.62, 0, 0.1],
  },
  bgm: {
    kind: 'bgm',
    name: 'M5 CS Saloon',
    brand: 'BGM',
    category: 'sports',
    maxSpeed: 46,
    accel: 12.8,
    brake: 26,
    turnSpeed: 2.32,
    mass: 1760,
    length: 4.92,
    width: 1.98,
    height: 1.46,
    maxHp: 145,
    hasEngine: true,
    hasDoors: true,
    doorCount: 4,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.28,
    driverSeatLocal: [-0.42, 0.48, -0.04],
    firstPersonEyeLocal: [-0.42, 1.2, -0.18],
    exitOffsetLocal: [-1.62, 0, -0.04],
  },
  rolls: {
    kind: 'rolls',
    name: 'Phantom VIII',
    brand: 'Rolls Royce',
    category: 'luxury',
    maxSpeed: 39,
    accel: 9.8,
    brake: 23,
    turnSpeed: 1.92,
    mass: 2560,
    length: 5.45,
    width: 2.08,
    height: 1.64,
    maxHp: 175,
    hasEngine: true,
    hasDoors: true,
    doorCount: 4,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.32,
    driverSeatLocal: [-0.46, 0.56, -0.04],
    firstPersonEyeLocal: [-0.46, 1.34, -0.18],
    exitOffsetLocal: [-1.7, 0, -0.04],
  },
  sedan: {
    kind: 'sedan',
    name: 'Accord Touring V6',
    brand: 'Aurelia',
    category: 'sedan',
    maxSpeed: 37,
    accel: 10.0,
    brake: 23,
    turnSpeed: 2.25,
    mass: 1480,
    length: 4.86,
    width: 1.92,
    height: 1.46,
    maxHp: 125,
    hasEngine: true,
    hasDoors: true,
    doorCount: 4,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.22,
    driverSeatLocal: [-0.41, 0.48, -0.04],
    firstPersonEyeLocal: [-0.41, 1.18, -0.18],
    exitOffsetLocal: [-1.58, 0, -0.04],
  },
  taxi: {
    kind: 'taxi',
    name: 'Miami Yellow Cab',
    brand: 'Metro Cab',
    category: 'service',
    maxSpeed: 36,
    accel: 9.6,
    brake: 23,
    turnSpeed: 2.25,
    mass: 1540,
    length: 4.88,
    width: 1.94,
    height: 1.48,
    maxHp: 135,
    hasEngine: true,
    hasDoors: true,
    doorCount: 4,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.22,
    driverSeatLocal: [-0.41, 0.48, -0.04],
    firstPersonEyeLocal: [-0.41, 1.2, -0.18],
    exitOffsetLocal: [-1.58, 0, -0.04],
  },
  suv: {
    kind: 'suv',
    name: 'G-63 AMG Titan 4x4',
    brand: 'Benz',
    category: 'suv',
    maxSpeed: 36,
    accel: 10.6,
    brake: 22,
    turnSpeed: 1.95,
    mass: 2880,
    length: 5.28,
    width: 2.26,
    height: 2.1,
    maxHp: 195,
    hasEngine: true,
    hasDoors: true,
    doorCount: 4,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.32,
    driverSeatLocal: [-0.48, 0.88, -0.04],
    firstPersonEyeLocal: [-0.48, 1.66, -0.18],
    exitOffsetLocal: [-1.82, 0, -0.04],
  },
  pickup: {
    kind: 'pickup',
    name: 'Raptor F-150 4x4',
    brand: 'Titan Offroad',
    category: 'pickup',
    maxSpeed: 38,
    accel: 11.2,
    brake: 22,
    turnSpeed: 2.02,
    mass: 2640,
    length: 5.52,
    width: 2.22,
    height: 1.98,
    maxHp: 190,
    hasEngine: true,
    hasDoors: true,
    doorCount: 4,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.3,
    driverSeatLocal: [-0.48, 0.82, -0.25],
    firstPersonEyeLocal: [-0.48, 1.56, -0.4],
    exitOffsetLocal: [-1.8, 0, -0.2],
  },
  muscle: {
    kind: 'muscle',
    name: 'Dominator GT V8',
    brand: 'Stallion',
    category: 'muscle',
    maxSpeed: 47,
    accel: 14.2,
    brake: 25,
    turnSpeed: 2.18,
    mass: 1680,
    length: 4.84,
    width: 2.02,
    height: 1.38,
    maxHp: 150,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.33,
    driverSeatLocal: [-0.42, 0.44, 0.14],
    firstPersonEyeLocal: [-0.42, 1.14, -0.02],
    exitOffsetLocal: [-1.62, 0, 0.1],
  },
  hatchback: {
    kind: 'hatchback',
    name: 'Golf R Clubsport',
    brand: 'Volks',
    category: 'hatchback',
    maxSpeed: 39,
    accel: 11.0,
    brake: 24,
    turnSpeed: 2.45,
    mass: 1320,
    length: 4.24,
    width: 1.88,
    height: 1.48,
    maxHp: 120,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.2,
    driverSeatLocal: [-0.4, 0.5, 0.1],
    firstPersonEyeLocal: [-0.4, 1.2, -0.06],
    exitOffsetLocal: [-1.54, 0, 0.05],
  },
  convertible: {
    kind: 'convertible',
    name: 'GranCabrio Spider',
    brand: 'Maserati',
    category: 'convertible',
    maxSpeed: 45,
    accel: 12.6,
    brake: 25,
    turnSpeed: 2.35,
    mass: 1560,
    length: 4.62,
    width: 1.96,
    height: 1.28,
    maxHp: 125,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: false,
    fuelCapacity: 100,
    fuelBurnRate: 0.27,
    driverSeatLocal: [-0.42, 0.44, 0.12],
    firstPersonEyeLocal: [-0.42, 1.14, -0.04],
    exitOffsetLocal: [-1.6, 0, 0.1],
  },
  supercar: {
    kind: 'supercar',
    name: 'Aventador SVJ',
    brand: 'Scuderia',
    category: 'sports',
    maxSpeed: 55,
    accel: 15.2,
    brake: 30,
    turnSpeed: 2.48,
    mass: 1480,
    length: 4.68,
    width: 2.08,
    height: 1.22,
    maxHp: 135,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.34,
    driverSeatLocal: [-0.42, 0.36, 0.04],
    firstPersonEyeLocal: [-0.42, 1.04, -0.1],
    exitOffsetLocal: [-1.64, 0, 0],
  },
  porsche: {
    kind: 'porsche',
    name: '911 GT3 RS',
    brand: 'Porsche',
    category: 'sports',
    maxSpeed: 49,
    accel: 14.0,
    brake: 28,
    turnSpeed: 2.45,
    mass: 1540,
    length: 4.54,
    width: 1.96,
    height: 1.32,
    maxHp: 135,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.29,
    driverSeatLocal: [-0.4, 0.42, 0.1],
    firstPersonEyeLocal: [-0.4, 1.12, -0.06],
    exitOffsetLocal: [-1.56, 0, 0],
  },
  ambulance: {
    kind: 'ambulance',
    name: 'Miami EMS Rescue',
    brand: 'Rescue Med',
    category: 'service',
    maxSpeed: 34,
    accel: 8.8,
    brake: 20,
    turnSpeed: 1.82,
    mass: 4100,
    length: 6.2,
    width: 2.28,
    height: 2.55,
    maxHp: 210,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.26,
    driverSeatLocal: [-0.52, 1.0, -1.65],
    firstPersonEyeLocal: [-0.52, 1.78, -1.78],
    exitOffsetLocal: [-1.84, 0, -1.55],
  },
  garbage: {
    kind: 'garbage',
    name: 'Sanitation Compactor',
    brand: 'City Works',
    category: 'heavy',
    maxSpeed: 24,
    accel: 5.8,
    brake: 15,
    turnSpeed: 1.48,
    mass: 9800,
    length: 7.9,
    width: 2.44,
    height: 2.95,
    maxHp: 260,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.28,
    driverSeatLocal: [-0.58, 1.24, -2.5],
    firstPersonEyeLocal: [-0.58, 2.02, -2.62],
    exitOffsetLocal: [-1.9, 0, -2.3],
  },
  bus: {
    kind: 'bus',
    name: 'Miami Metro Coach',
    brand: 'Metro Transit',
    category: 'heavy',
    maxSpeed: 27,
    accel: 6.2,
    brake: 16,
    turnSpeed: 1.45,
    mass: 9500,
    length: 9.4,
    width: 2.48,
    height: 2.9,
    maxHp: 250,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.25,
    driverSeatLocal: [-0.68, 1.15, -3.45],
    firstPersonEyeLocal: [-0.68, 1.98, -3.55],
    exitOffsetLocal: [-1.98, 0, -2.9],
  },
  truck: {
    kind: 'truck',
    name: 'Titan Cargo Hauler',
    brand: 'Titan Freight',
    category: 'heavy',
    maxSpeed: 29,
    accel: 6.8,
    brake: 17,
    turnSpeed: 1.55,
    mass: 8200,
    length: 8.1,
    width: 2.44,
    height: 3.05,
    maxHp: 230,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.29,
    driverSeatLocal: [-0.58, 1.26, -2.05],
    firstPersonEyeLocal: [-0.58, 2.04, -2.18],
    exitOffsetLocal: [-1.92, 0, -1.8],
  },
  police: {
    kind: 'police',
    name: 'Miami PD Interceptor',
    brand: 'MPD',
    category: 'police',
    maxSpeed: 45,
    accel: 12.8,
    brake: 25,
    turnSpeed: 2.32,
    mass: 1850,
    length: 4.92,
    width: 1.98,
    height: 1.48,
    maxHp: 165,
    hasEngine: true,
    hasDoors: true,
    doorCount: 4,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.24,
    driverSeatLocal: [-0.42, 0.48, -0.04],
    firstPersonEyeLocal: [-0.42, 1.2, -0.18],
    exitOffsetLocal: [-1.64, 0, -0.04],
  },
  motorbike: {
    kind: 'motorbike',
    name: 'Panigale V4S',
    brand: 'Ducati',
    category: 'two-wheel',
    maxSpeed: 48,
    accel: 15.2,
    brake: 26,
    turnSpeed: 2.75,
    mass: 210,
    length: 2.12,
    width: 0.72,
    height: 1.15,
    maxHp: 90,
    hasEngine: true,
    hasDoors: false,
    doorCount: 0,
    hasHood: false,
    hasTrunk: false,
    hasRoof: false,
    fuelCapacity: 100,
    fuelBurnRate: 0.2,
    driverSeatLocal: [0, 0.62, 0.12],
    firstPersonEyeLocal: [0, 1.32, -0.18],
    exitOffsetLocal: [-1.15, 0, 0],
  },
  bicycle: {
    kind: 'bicycle',
    name: 'Ocean Beach Cruiser',
    brand: 'Miami Cycle',
    category: 'two-wheel',
    maxSpeed: 18,
    accel: 8.0,
    brake: 18,
    turnSpeed: 3.0,
    mass: 25,
    length: 1.82,
    width: 0.58,
    height: 1.05,
    maxHp: 65,
    hasEngine: false,
    hasDoors: false,
    doorCount: 0,
    hasHood: false,
    hasTrunk: false,
    hasRoof: false,
    fuelCapacity: 100,
    fuelBurnRate: 0,
    driverSeatLocal: [0, 0.68, 0.12],
    firstPersonEyeLocal: [0, 1.34, -0.1],
    exitOffsetLocal: [-1.0, 0, 0],
  },
  plane: {
    kind: 'plane',
    name: 'Skyhawk 172 Prop',
    brand: 'Cessna Aero',
    category: 'aircraft',
    maxSpeed: 64,
    accel: 14.5,
    brake: 16,
    turnSpeed: 1.85,
    mass: 1150,
    length: 7.4,
    width: 9.2,
    height: 2.55,
    maxHp: 210,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: false,
    hasTrunk: false,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.2,
    driverSeatLocal: [-0.34, 0.92, -0.35],
    firstPersonEyeLocal: [-0.34, 1.62, -0.52],
    exitOffsetLocal: [-1.85, 0, -0.25],
  },
  firetruck: {
    kind: 'firetruck',
    name: 'Pierce Arrow XT Ladder 7',
    brand: 'Miami Fire Dept',
    category: 'service',
    maxSpeed: 30,
    accel: 7.4,
    brake: 18,
    turnSpeed: 1.56,
    mass: 10500,
    length: 8.6,
    width: 2.48,
    height: 3.15,
    maxHp: 290,
    hasEngine: true,
    hasDoors: true,
    doorCount: 2,
    hasHood: true,
    hasTrunk: true,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.28,
    driverSeatLocal: [-0.58, 1.24, -2.55],
    firstPersonEyeLocal: [-0.58, 2.02, -2.68],
    exitOffsetLocal: [-1.92, 0, -2.35],
  },
  speedboat: {
    kind: 'speedboat',
    name: 'Scarab 34 Offshore',
    brand: 'Vice Marine',
    category: 'watercraft',
    maxSpeed: 42,
    accel: 12.8,
    brake: 14,
    turnSpeed: 2.15,
    mass: 2400,
    length: 6.4,
    width: 2.25,
    height: 1.65,
    maxHp: 195,
    hasEngine: true,
    hasDoors: false,
    doorCount: 0,
    hasHood: false,
    hasTrunk: false,
    hasRoof: false,
    fuelCapacity: 100,
    fuelBurnRate: 0.24,
    driverSeatLocal: [-0.36, 0.96, 0.15],
    firstPersonEyeLocal: [-0.36, 1.72, 0.0],
    exitOffsetLocal: [-1.85, 0.35, 0.1],
  },
  yacht: {
    kind: 'yacht',
    name: 'Azimut 48 Flybridge',
    brand: 'Palma Yachts',
    category: 'watercraft',
    maxSpeed: 31,
    accel: 8.2,
    brake: 11,
    turnSpeed: 1.55,
    mass: 9200,
    length: 10.6,
    width: 3.35,
    height: 3.15,
    maxHp: 320,
    hasEngine: true,
    hasDoors: false,
    doorCount: 0,
    hasHood: false,
    hasTrunk: false,
    hasRoof: true,
    fuelCapacity: 100,
    fuelBurnRate: 0.3,
    driverSeatLocal: [0, 2.38, -0.35],
    firstPersonEyeLocal: [0, 3.12, -0.5],
    exitOffsetLocal: [-2.4, 0.5, 0.4],
  },
};

export interface VehicleAssetCache {
  trimMat: THREE.MeshStandardMaterial;
  carpetMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  tireMat: THREE.MeshStandardMaterial;
  sidewallMat: THREE.MeshStandardMaterial;
  rimMat: THREE.MeshStandardMaterial;
  barrelMat: THREE.MeshStandardMaterial;
  rotorMat: THREE.MeshStandardMaterial;
  caliperRedMat: THREE.MeshStandardMaterial;
  caliperBlueMat: THREE.MeshStandardMaterial;
  caliperCyanMat: THREE.MeshStandardMaterial;
  caliperSilverMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  mirrorGlassMat: THREE.MeshStandardMaterial;
  dashMat: THREE.MeshBasicMaterial;
  infoMat: THREE.MeshBasicMaterial;
  engineBlockMat: THREE.MeshStandardMaterial;
  engineAlloyMat: THREE.MeshStandardMaterial;
  engineCoverRedMat: THREE.MeshStandardMaterial;
  coolantBlueMat: THREE.MeshStandardMaterial;
  batteryYellowMat: THREE.MeshStandardMaterial;
  luggageLeatherMat: THREE.MeshStandardMaterial;
  plateMat: THREE.MeshStandardMaterial;
  whiteTrimMat: THREE.MeshStandardMaterial;
  woodTrimMat: THREE.MeshStandardMaterial;
  cyanNeonMat: THREE.MeshStandardMaterial;
  emsRedMat: THREE.MeshStandardMaterial;
  contactShadowTex: THREE.Texture;
}

export function createVehicleAssetCache(
  dashTex: THREE.Texture,
  infoTex: THREE.Texture,
  contactShadowTex: THREE.Texture
): VehicleAssetCache {
  return {
    trimMat: new THREE.MeshStandardMaterial({ color: 0x11161f, roughness: 0.55, metalness: 0.25 }),
    carpetMat: new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.92, metalness: 0.02 }),
    chromeMat: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.94 }),
    tireMat: new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.88, metalness: 0.04 }),
    sidewallMat: new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.7, metalness: 0.08 }),
    rimMat: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 }),
    barrelMat: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.8 }),
    rotorMat: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3, metalness: 0.86 }),
    caliperRedMat: new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28, metalness: 0.45 }),
    caliperBlueMat: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.28, metalness: 0.45 }),
    caliperCyanMat: new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.25, metalness: 0.55 }),
    caliperSilverMat: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.5 }),
    glassMat: new THREE.MeshStandardMaterial({
      color: 0x8fd3f4,
      roughness: 0.06,
      metalness: 0.72,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    mirrorGlassMat: new THREE.MeshStandardMaterial({ color: 0xcbe7f7, roughness: 0.05, metalness: 0.95 }),
    dashMat: new THREE.MeshBasicMaterial({ map: dashTex }),
    infoMat: new THREE.MeshBasicMaterial({ map: infoTex }),
    engineBlockMat: new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.58, metalness: 0.72 }),
    engineAlloyMat: new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.22, metalness: 0.92 }),
    engineCoverRedMat: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.3, metalness: 0.48 }),
    coolantBlueMat: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.1 }),
    batteryYellowMat: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.1 }),
    luggageLeatherMat: new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.68, metalness: 0.05 }),
    plateMat: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }),
    whiteTrimMat: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.32 }),
    woodTrimMat: new THREE.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.45, metalness: 0.1 }),
    cyanNeonMat: new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    }),
    emsRedMat: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 }),
    contactShadowTex,
  };
}

export interface VehicleRig {
  root: THREE.Group;
  sprungBody: THREE.Group;
  steeringWheel: THREE.Group | null;
  propeller: THREE.Group | null;
  wheels: Array<{
    pivot: THREE.Group;
    spinMesh: THREE.Object3D;
    isFront: boolean;
    radius: number;
  }>;
  hoodPivot: THREE.Group | null;
  frontLeftDoorPivot: THREE.Group | null;
  frontRightDoorPivot: THREE.Group | null;
  rearLeftDoorPivot: THREE.Group | null;
  rearRightDoorPivot: THREE.Group | null;
  trunkPivot: THREE.Group | null;
  frontBumperMesh: THREE.Object3D | null;
  rearBumperMesh: THREE.Object3D | null;
  windshieldMat: THREE.MeshStandardMaterial | null;
  paintMat: THREE.MeshStandardMaterial;
  originalPaintColor: number;
  partAnchors: Partial<Record<VehiclePartKey, THREE.Object3D>>;
  exhaustLocals: THREE.Vector3[];
  engineBayAnchor: THREE.Vector3;
  headlightMat: THREE.MeshStandardMaterial | null;
  taillightMat: THREE.MeshStandardMaterial | null;
  leftSignalMat: THREE.MeshStandardMaterial | null;
  rightSignalMat: THREE.MeshStandardMaterial | null;
  policeRedMat: THREE.MeshStandardMaterial | null;
  policeBlueMat: THREE.MeshStandardMaterial | null;
  contactShadow: THREE.Mesh;
}

const UP_VEC = new THREE.Vector3(0, 1, 0);

function mergePartList(geos: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  if (geos.length === 0) return null;
  const normalized: THREE.BufferGeometry[] = [];
  for (const g of geos) {
    const ng = g.index ? g.toNonIndexed() : g;
    if (!ng.attributes.normal) ng.computeVertexNormals();
    if (!ng.attributes.uv) {
      const count = ng.attributes.position.count;
      ng.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    if (ng.attributes.tangent) ng.deleteAttribute('tangent');
    normalized.push(ng);
  }
  const merged = mergeGeometries(normalized, false);
  for (const g of normalized) g.dispose();
  return merged;
}

class MeshBatcher {
  private buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();

  public add(geo: THREE.BufferGeometry, mat: THREE.Material, matrix?: THREE.Matrix4) {
    if (matrix) geo.applyMatrix4(matrix);
    let list = this.buckets.get(mat);
    if (!list) {
      list = [];
      this.buckets.set(mat, list);
    }
    list.push(geo);
  }

  public addBox(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    rx = 0,
    ry = 0,
    rz = 0
  ) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rx !== 0) g.rotateX(rx);
    if (ry !== 0) g.rotateY(ry);
    if (rz !== 0) g.rotateZ(rz);
    g.translate(x, y, z);
    this.add(g, mat);
  }

  public addCyl(
    rt: number,
    rb: number,
    h: number,
    seg: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    rx = 0,
    ry = 0,
    rz = 0
  ) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    if (rx !== 0) g.rotateX(rx);
    if (ry !== 0) g.rotateY(ry);
    if (rz !== 0) g.rotateZ(rz);
    g.translate(x, y, z);
    this.add(g, mat);
  }

  public addStrut(
    w: number,
    d: number,
    bottomPos: THREE.Vector3,
    topPos: THREE.Vector3,
    mat: THREE.Material
  ) {
    const dir = topPos.clone().sub(bottomPos);
    const len = dir.length();
    if (len < 0.0001) return;
    const g = new THREE.BoxGeometry(w, len, d);
    const q = new THREE.Quaternion().setFromUnitVectors(UP_VEC, dir.clone().normalize());
    const mid = bottomPos.clone().addScaledVector(dir, 0.5);
    const m = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1));
    this.add(g, mat, m);
  }

  public commitTo(parent: THREE.Object3D, castShadow = false, receiveShadow = true) {
    this.buckets.forEach((geos, mat) => {
      const merged = mergePartList(geos);
      if (!merged) return;
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      parent.add(mesh);
    });
    this.buckets.clear();
  }
}

/** Sculpted Multi-Piece Wheel (True-diameter dual-shoulder tire + tread blocks + concave 5 twin-spoke alloy + lug nuts + brake rotor & caliper) */
function makeDetailedWheel(
  radius: number,
  width: number,
  isHeavy: boolean,
  isBike: boolean,
  caliperMat: THREE.Material,
  assets: VehicleAssetCache,
  rimOverride?: THREE.Material,
  side: -1 | 1 = -1
): { pivot: THREE.Group; spinMesh: THREE.Group } {
  const pivot = new THREE.Group();
  const spinMesh = new THREE.Group();
  pivot.add(spinMesh);
  const alloyMat = rimOverride || assets.rimMat;

  if (isBike) {
    const spinBatch = new MeshBatcher();
    const tube = width * 0.42;
    const t = new THREE.TorusGeometry(radius - tube, tube, 10, 22);
    t.rotateY(Math.PI / 2);
    spinBatch.add(t, assets.tireMat);

    const r = new THREE.TorusGeometry(radius * 0.68, 0.02, 8, 18);
    r.rotateY(Math.PI / 2);
    spinBatch.add(r, alloyMat);
    spinBatch.addCyl(0.055, 0.055, width * 0.9, 10, 0, 0, 0, alloyMat, 0, 0, Math.PI / 2);
    for (let s = 0; s < 5; s++) {
      spinBatch.addBox(0.016, radius * 1.38, 0.018, 0, 0, 0, alloyMat, (s * Math.PI) / 5);
    }
    spinBatch.commitTo(spinMesh, false, false);
    return { pivot, spinMesh };
  }

  const spinBatch = new MeshBatcher();
  // Exact outer diameter = 2 * radius via rounded dual shoulder toruses + grooved tread band
  const shoulderTube = Math.min(width * 0.24, radius * 0.19);
  const majorR = radius - shoulderTube;
  const shoulderOffsetX = Math.max(0.02, width * 0.5 - shoulderTube);
  for (const sx of [-shoulderOffsetX, shoulderOffsetX]) {
    const shoulder = new THREE.TorusGeometry(majorR, shoulderTube, 10, 24);
    shoulder.rotateY(Math.PI / 2);
    shoulder.translate(sx, 0, 0);
    spinBatch.add(shoulder, assets.tireMat);
  }
  spinBatch.addCyl(radius * 0.992, radius * 0.992, width - shoulderTube * 1.75, 22, 0, 0, 0, assets.tireMat, 0, 0, Math.PI / 2);
  // Subtle sidewall rings & tread lugs around tire crown for realistic rotation cue
  spinBatch.addCyl(radius * 0.8, radius * 0.8, width * 0.96, 20, 0, 0, 0, assets.sidewallMat, 0, 0, Math.PI / 2);
  for (let tIdx = 0; tIdx < 16; tIdx++) {
    const a = (tIdx * Math.PI * 2) / 16;
    spinBatch.addBox(
      width * 0.72,
      0.014,
      0.036,
      0,
      Math.cos(a) * (radius - 0.004),
      Math.sin(a) * (radius - 0.004),
      assets.sidewallMat,
      a
    );
  }

  // Deep alloy rim lip + concave inner barrel
  const outFaceX = side * (width * 0.44);
  const rimLip = new THREE.TorusGeometry(radius * 0.67, 0.023, 8, 24);
  rimLip.rotateY(Math.PI / 2);
  rimLip.translate(outFaceX * 0.82, 0, 0);
  spinBatch.add(rimLip, alloyMat);
  spinBatch.addCyl(radius * 0.65, radius * 0.65, width * 0.8, 20, 0, 0, 0, assets.barrelMat, 0, 0, Math.PI / 2);

  // Sculpted center cap & 5 chrome lug nuts on outer wheel face
  spinBatch.addCyl(radius * 0.17, radius * 0.17, width * 0.86, 12, side * width * 0.04, 0, 0, alloyMat, 0, 0, Math.PI / 2);
  spinBatch.addCyl(radius * 0.09, radius * 0.09, width * 0.9, 10, side * width * 0.05, 0, 0, assets.trimMat, 0, 0, Math.PI / 2);
  for (let l = 0; l < 5; l++) {
    const la = (l * Math.PI * 2) / 5;
    spinBatch.addCyl(
      0.013,
      0.013,
      0.03,
      6,
      outFaceX * 0.95,
      Math.cos(la) * radius * 0.125,
      Math.sin(la) * radius * 0.125,
      assets.chromeMat,
      0,
      0,
      Math.PI / 2
    );
  }

  // Twin Y-Spoke 5-arm design recessed nicely inside wheel width
  const spokeCount = 5;
  const spokeWidth = Math.max(0.024, width * 0.16);
  for (let i = 0; i < spokeCount; i++) {
    const a = (i * Math.PI * 2) / spokeCount;
    for (const sgn of [-0.14, 0.14]) {
      const ang = a + sgn;
      spinBatch.addBox(
        spokeWidth,
        radius * 0.53,
        isHeavy ? 0.042 : 0.026,
        side * width * 0.3,
        Math.cos(ang) * radius * 0.38,
        Math.sin(ang) * radius * 0.38,
        alloyMat,
        ang - sgn * 0.55
      );
    }
  }
  spinBatch.commitTo(spinMesh, false, false);

  // Fixed Ventilated Brake Rotor & Painted Caliper
  const staticBatch = new MeshBatcher();
  staticBatch.addCyl(radius * 0.53, radius * 0.53, width * 0.16, 18, -side * width * 0.08, 0, 0, assets.rotorMat, 0, 0, Math.PI / 2);
  staticBatch.addBox(width * 0.24, radius * 0.3, radius * 0.2, -side * width * 0.08, radius * 0.26, -radius * 0.26, caliperMat);
  staticBatch.commitTo(pivot, false, false);

  return { pivot, spinMesh };
}

function addEngineBayToBatch(
  batch: MeshBatcher,
  width: number,
  length: number,
  y: number,
  z: number,
  isBolide: boolean,
  assets: VehicleAssetCache
) {
  batch.addBox(width * 0.96, 0.16, length * 0.94, 0, y - 0.07, z, assets.trimMat);
  for (const sx of [-1, 1]) {
    batch.addBox(0.05, 0.2, length * 0.9, sx * width * 0.47, y + 0.05, z, assets.engineBlockMat);
    batch.addCyl(0.05, 0.05, length * 0.45, 8, sx * width * 0.2, y + 0.14, z + 0.04, assets.engineAlloyMat, Math.PI / 2);
    batch.addCyl(0.026, 0.026, length * 0.32, 8, sx * width * 0.28, y + 0.16, z - length * 0.16, assets.engineAlloyMat, Math.PI / 2);
  }
  batch.addBox(width * 0.46, 0.22, length * 0.5, 0, y + 0.06, z + 0.04, assets.engineBlockMat);
  batch.addBox(
    width * 0.32,
    0.08,
    length * 0.44,
    0,
    y + 0.2,
    z + 0.04,
    isBolide ? assets.cyanNeonMat : assets.engineCoverRedMat
  );
  batch.addBox(width * 0.72, 0.2, 0.06, 0, y + 0.08, z - length * 0.42, assets.engineBlockMat);
  batch.addBox(0.16, 0.13, 0.18, -width * 0.35, y + 0.08, z + length * 0.25, assets.trimMat);
  batch.addBox(0.14, 0.02, 0.14, -width * 0.35, y + 0.15, z + length * 0.25, assets.batteryYellowMat);
  batch.addCyl(0.06, 0.06, 0.12, 8, width * 0.35, y + 0.08, z + length * 0.22, assets.coolantBlueMat);
  batch.addBox(width * 0.84, 0.026, 0.04, 0, y + 0.24, z + length * 0.12, assets.engineAlloyMat);
}

function addTrunkInteriorToBatch(
  batch: MeshBatcher,
  width: number,
  trunkStartZ: number,
  trunkLen: number,
  sillY: number,
  beltY: number,
  assets: VehicleAssetCache
) {
  const cz = trunkStartZ + trunkLen * 0.5;
  const cy = sillY + 0.14;
  const innerW = width - 0.34;
  batch.addBox(innerW, 0.06, trunkLen, 0, cy + 0.02, cz, assets.carpetMat);
  batch.addBox(innerW, beltY - sillY - 0.14, 0.06, 0, cy + (beltY - sillY) * 0.42, cz - trunkLen * 0.48, assets.carpetMat);
  batch.addBox(innerW, 0.18, 0.06, 0, cy + 0.1, cz + trunkLen * 0.48, assets.carpetMat);
  batch.addCyl(0.24, 0.24, 0.025, 12, 0, cy + 0.055, cz, assets.trimMat);
  batch.addBox(0.28, 0.08, 0.18, -innerW * 0.28, cy + 0.09, cz + 0.02, assets.engineCoverRedMat);
  batch.addBox(0.42, 0.18, 0.24, innerW * 0.2, cy + 0.14, cz - 0.02, assets.luggageLeatherMat);
}

/** Curved fender/quarter panel with rounded nose slope & wheel-arch cutout */
function makeCurvedFenderGeometry(
  zStart: number,
  zEnd: number,
  wheelZ: number,
  wheelR: number,
  beltY: number,
  sillY: number,
  thickness: number,
  isFront: boolean,
  noseDrop = 0.08
): THREE.BufferGeometry {
  const archR = wheelR + 0.085;
  const shape = new THREE.Shape();
  if (isFront) {
    shape.moveTo(zStart + 0.14, sillY + 0.07);
    shape.quadraticCurveTo(zStart + 0.02, sillY + 0.03, wheelZ - archR, sillY);
    shape.absarc(wheelZ, wheelR, archR, Math.PI, 0, true);
    shape.lineTo(zEnd, sillY);
    shape.lineTo(zEnd, beltY + 0.015);
    shape.quadraticCurveTo(wheelZ, beltY + 0.035, zStart + 0.08, beltY - noseDrop);
    shape.quadraticCurveTo(zStart - 0.02, (beltY + sillY) * 0.5, zStart + 0.14, sillY + 0.07);
  } else {
    shape.moveTo(zStart, sillY);
    shape.lineTo(wheelZ - archR, sillY);
    shape.absarc(wheelZ, wheelR, archR, Math.PI, 0, true);
    shape.quadraticCurveTo(zEnd - 0.04, sillY + 0.02, zEnd - 0.1, sillY + 0.08);
    shape.quadraticCurveTo(zEnd + 0.02, (beltY + sillY) * 0.55, zEnd - 0.06, beltY - 0.03);
    shape.quadraticCurveTo(wheelZ, beltY + 0.04, zStart, beltY + 0.015);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.022,
    bevelSegments: 2,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(thickness / 2, 0, 0);
  return geo;
}

/** Curved sloped hood silhouette extruded laterally for smooth automotive flow */
function makeCurvedHoodGeometry(width: number, hoodLen: number, drop: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(-hoodLen * 0.55, 0.03, -hoodLen, -drop);
  s.lineTo(-hoodLen, -drop - 0.065);
  s.quadraticCurveTo(-hoodLen * 0.55, -0.04, 0, -0.075);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(width / 2, 0, 0);
  return geo;
}

/** Curved lower bumper fairing extruded across width */
function makeCurvedBumperGeometry(
  width: number,
  height: number,
  depth: number,
  isFront: boolean
): THREE.BufferGeometry {
  const s = new THREE.Shape();
  if (isFront) {
    s.moveTo(depth * 0.5, 0);
    s.lineTo(-depth * 0.25, 0);
    s.quadraticCurveTo(-depth * 0.65, height * 0.35, -depth * 0.25, height);
    s.lineTo(depth * 0.5, height);
  } else {
    s.moveTo(-depth * 0.5, 0);
    s.lineTo(depth * 0.25, 0);
    s.quadraticCurveTo(depth * 0.62, height * 0.45, depth * 0.28, height);
    s.lineTo(-depth * 0.5, height);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(width / 2, 0, 0);
  return geo;
}

/** Sculpted stepped V-hull boat extrusion along Z (-L/2 bow -> +L/2 stern) */
function makeBoatHullGeometry(width: number, length: number, height: number): THREE.BufferGeometry {
  const halfL = length * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-halfL, height * 0.72);
  s.quadraticCurveTo(-halfL * 0.62, 0.04, 0, 0.0);
  s.lineTo(halfL - 0.15, 0.04);
  s.lineTo(halfL, height * 0.85);
  s.lineTo(halfL - 0.35, height * 0.95);
  s.lineTo(-halfL * 0.55, height);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(width / 2, 0, 0);
  return geo;
}

export function createVehicleRig(
  kind: VehicleKind,
  paintColor: number,
  assets: VehicleAssetCache
): VehicleRig {
  const spec = VEHICLE_SPECS[kind];
  const root = new THREE.Group();
  const sprungBody = new THREE.Group();
  root.add(sprungBody);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.width * 1.48, spec.length * 1.2),
    new THREE.MeshBasicMaterial({
      map: assets.contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.54,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const paintMat = new THREE.MeshStandardMaterial({
    color: paintColor,
    metalness: kind === 'bus' || kind === 'ambulance' ? 0.32 : 0.78,
    roughness: kind === 'bus' || kind === 'ambulance' ? 0.38 : 0.18,
  });

  const seatColor =
    kind === 'rolls'
      ? 0xf3e5cf
      : kind === 'convertible'
        ? 0xc26d38
        : kind === 'bugatti_bolide'
          ? 0x082f49
          : kind === 'supercar' || kind === 'benz' || kind === 'muscle'
            ? 0x991b1b
            : 0x262d38;
  const seatMat = new THREE.MeshStandardMaterial({ color: seatColor, roughness: 0.58, metalness: 0.06 });
  const interiorMat = new THREE.MeshStandardMaterial({
    color:
      kind === 'rolls'
        ? 0x452b1c
        : kind === 'convertible'
          ? 0x5c341f
          : kind === 'taxi'
            ? 0x27272a
            : 0x171c26,
    roughness: 0.72,
    metalness: 0.06,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xffffff,
    emissiveIntensity: 0.25,
    roughness: 0.08,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.26,
    roughness: 0.14,
  });
  const leftSignalMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  const rightSignalMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0,
    roughness: 0.2,
  });

  const windshieldMat = new THREE.MeshStandardMaterial({
    color: 0x8fd3f4,
    roughness: 0.06,
    metalness: 0.72,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  let policeRedMat: THREE.MeshStandardMaterial | null = null;
  let policeBlueMat: THREE.MeshStandardMaterial | null = null;
  let propeller: THREE.Group | null = null;

  const wheels: VehicleRig['wheels'] = [];
  const exhaustLocals: THREE.Vector3[] = [];
  let steeringWheel: THREE.Group | null = null;
  let hoodPivot: THREE.Group | null = null;
  let frontLeftDoorPivot: THREE.Group | null = null;
  let frontRightDoorPivot: THREE.Group | null = null;
  let rearLeftDoorPivot: THREE.Group | null = null;
  let rearRightDoorPivot: THREE.Group | null = null;
  let trunkPivot: THREE.Group | null = null;
  let frontBumperMesh: THREE.Object3D | null = null;
  let rearBumperMesh: THREE.Object3D | null = null;
  const partAnchors: Partial<Record<VehiclePartKey, THREE.Object3D>> = {};
  const engineBayAnchor = new THREE.Vector3(0, 0.75, -spec.length * 0.32);

  // =========================================================================
  // 0. DRIVEABLE WATERCRAFT: SPEEDBOAT & AZIMUT FLYBRIDGE YACHT
  // =========================================================================
  if (kind === 'speedboat' || kind === 'yacht') {
    const isYacht = kind === 'yacht';
    const L = spec.length;
    const W = spec.width;
    const batch = new MeshBatcher();

    const hullGeo = makeBoatHullGeometry(W - 0.24, L - 0.2, isYacht ? 1.18 : 0.92);
    batch.add(hullGeo, isYacht ? assets.whiteTrimMat : paintMat);

    // Lower hull stripe & waterline chine
    batch.addBox(W - 0.08, 0.14, L - 0.6, 0, isYacht ? 0.56 : 0.46, 0.15, isYacht ? paintMat : assets.whiteTrimMat);
    batch.addBox(W - 0.18, 0.07, L - 0.4, 0, isYacht ? 0.96 : 0.78, 0.12, assets.trimMat);

    // Teak cockpit deck & bow deck
    batch.addBox(W - 0.48, 0.08, L * 0.66, 0, isYacht ? 1.16 : 0.82, 0.35, assets.woodTrimMat);
    batch.addBox(W - 0.54, 0.09, L * 0.28, 0, isYacht ? 1.2 : 0.88, -L * 0.24, isYacht ? assets.whiteTrimMat : paintMat);

    // Bow chrome safety rails + Port (Red) / Starboard (Cyan-Green) Nav lights
    for (const sx of [-1, 1]) {
      batch.addCyl(0.022, 0.022, L * 0.42, 8, sx * (W * 0.42), isYacht ? 1.48 : 1.04, -L * 0.16, assets.chromeMat, Math.PI / 2);
      for (const pz of [-L * 0.34, -L * 0.18, 0]) {
        batch.addCyl(0.02, 0.02, 0.32, 6, sx * (W * 0.42), isYacht ? 1.33 : 0.9, pz, assets.chromeMat);
      }
      batch.addBox(0.1, 0.07, 0.14, sx * (W * 0.48), isYacht ? 1.38 : 0.96, -L * 0.24, sx < 0 ? assets.emsRedMat : assets.coolantBlueMat);
    }

    if (isYacht) {
      // Main Salon Superstructure + Wrap-around Tinted Glass
      batch.addBox(W - 0.56, 0.95, 4.4, 0, 1.65, -0.35, assets.whiteTrimMat);
      batch.addBox(W - 0.48, 0.62, 3.8, 0, 1.72, -0.25, windshieldMat);
      // Upper Flybridge Deck + Radar Arch + Sunpad Lounge
      batch.addBox(W - 0.66, 0.14, 4.2, 0, 2.15, -0.1, assets.whiteTrimMat);
      batch.addBox(W - 0.92, 0.36, 1.6, 0, 2.38, -1.0, assets.whiteTrimMat);
      batch.addBox(W - 0.82, 0.34, 0.05, 0, 2.52, -1.65, windshieldMat, 0.4);
      // Flybridge Helm Seat & Aft Lounge Sofas
      batch.addBox(0.56, 0.16, 0.52, 0, 2.32, -0.35, seatMat);
      batch.addBox(0.56, 0.52, 0.14, 0, 2.58, -0.14, seatMat);
      batch.addBox(W - 0.95, 0.16, 1.5, 0, 2.32, 1.05, seatMat);
      batch.addBox(W - 0.72, 0.18, 1.4, 0, 1.28, 3.35, seatMat);
      // Radar Arch + Sat Dome + Deck Floodlight
      batch.addBox(W - 0.6, 0.14, 0.36, 0, 3.05, 0.55, assets.whiteTrimMat);
      for (const sx of [-1, 1]) {
        batch.addBox(0.18, 0.9, 0.32, sx * (W * 0.36), 2.6, 0.55, assets.whiteTrimMat);
      }
      batch.addCyl(0.24, 0.24, 0.22, 12, 0, 3.2, 0.55, assets.whiteTrimMat);
      batch.addBox(0.42, 0.12, 0.12, 0, 3.06, 0.36, headlightMat);
    } else {
      // Speedboat Wrap-Around Windshield, Bolster Helm Seats, Aft Sunpad & Tower
      batch.addBox(W - 0.44, 0.36, 0.05, 0, 1.08, -0.58, windshieldMat, 0.48);
      for (const sx of [-1, 1]) {
        batch.addBox(0.05, 0.34, 0.85, sx * (W * 0.39), 1.04, -0.18, windshieldMat);
      }
      batch.addBox(W - 0.48, 0.28, 0.48, 0, 0.94, -0.45, interiorMat);
      for (const sx of [-0.36, 0.36]) {
        batch.addBox(0.46, 0.14, 0.46, sx, 0.94, 0.15, seatMat);
        batch.addBox(0.46, 0.58, 0.12, sx, 1.24, 0.36, seatMat, -0.12);
      }
      batch.addBox(W - 0.64, 0.2, 1.25, 0, 0.96, 1.55, seatMat);
      batch.addBox(W - 0.72, 0.14, 0.85, 0, 0.92, -1.75, seatMat);
      batch.addBox(0.32, 0.1, 0.08, 0, 0.98, -L * 0.46, headlightMat);
    }

    // Dual Marine Outboard Motors / Stern Drives
    const sternZ = L * 0.5 + 0.05;
    for (const sx of isYacht ? [-0.62, 0.62] : [-0.36, 0.36]) {
      batch.addBox(0.34, 0.55, 0.44, sx, isYacht ? 0.68 : 0.98, sternZ, assets.trimMat);
      batch.addBox(0.3, 0.08, 0.38, sx, isYacht ? 0.97 : 1.27, sternZ, paintMat);
      batch.addBox(0.1, 0.55, 0.22, sx, isYacht ? 0.35 : 0.52, sternZ + 0.06, assets.engineBlockMat);
    }
    batch.commitTo(sprungBody, true, true);

    // Marine Helm Dashboard & Spinning Helm Wheel
    const helmY = isYacht ? 2.55 : 1.04;
    const helmZ = isYacht ? -0.95 : -0.42;
    const helmX = spec.driverSeatLocal[0];
    const dashPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.16), assets.dashMat);
    dashPanel.position.set(helmX, helmY + 0.06, helmZ + 0.14);
    dashPanel.rotation.x = -0.35;
    sprungBody.add(dashPanel);

    const swPivot = new THREE.Group();
    swPivot.position.set(helmX, helmY, helmZ + 0.28);
    swPivot.rotation.x = 0.45;
    const swSpin = new THREE.Group();
    const swBatch = new MeshBatcher();
    const swRing = new THREE.TorusGeometry(0.145, 0.018, 8, 18);
    swBatch.add(swRing, assets.chromeMat);
    swBatch.addCyl(0.04, 0.04, 0.03, 10, 0, 0, 0, assets.trimMat, Math.PI / 2);
    swBatch.addBox(0.27, 0.022, 0.015, 0, 0, 0, assets.chromeMat);
    swBatch.addBox(0.022, 0.13, 0.015, 0, -0.06, 0, assets.chromeMat);
    swBatch.commitTo(swSpin, false, false);
    swPivot.add(swSpin);
    sprungBody.add(swPivot);
    steeringWheel = swSpin;

    // Underwater Twin Brass/Steel Props (spin via propeller group!)
    propeller = new THREE.Group();
    propeller.position.set(0, isYacht ? 0.18 : 0.32, sternZ + 0.22);
    for (const sx of isYacht ? [-0.62, 0.62] : [-0.36, 0.36]) {
      const pHub = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.04), assets.chromeMat);
      pHub.position.set(sx, 0, 0);
      const pCross = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.04), assets.chromeMat);
      pCross.position.set(sx, 0, 0);
      propeller.add(pHub, pCross);
    }
    sprungBody.add(propeller);

    exhaustLocals.push(new THREE.Vector3(-0.45, 0.38, L * 0.52), new THREE.Vector3(0.45, 0.38, L * 0.52));

    return {
      root,
      sprungBody,
      steeringWheel,
      propeller,
      wheels,
      hoodPivot: null,
      frontLeftDoorPivot: null,
      frontRightDoorPivot: null,
      rearLeftDoorPivot: null,
      rearRightDoorPivot: null,
      trunkPivot: null,
      frontBumperMesh: null,
      rearBumperMesh: null,
      windshieldMat,
      paintMat,
      originalPaintColor: paintColor,
      partAnchors,
      exhaustLocals,
      engineBayAnchor,
      headlightMat,
      taillightMat,
      leftSignalMat,
      rightSignalMat,
      policeRedMat: null,
      policeBlueMat: null,
      contactShadow: shadow,
    };
  }

  // =========================================================================
  // 1. AIRPLANE: CESSNA SKYHAWK 172 (Flyable!)
  // =========================================================================
  if (kind === 'plane') {
    const batch = new MeshBatcher();
    const noseW = makeDetailedWheel(0.24, 0.14, false, false, assets.caliperSilverMat, assets, undefined, -1);
    noseW.pivot.position.set(0, 0.24, -2.55);
    root.add(noseW.pivot);
    wheels.push({ ...noseW, isFront: true, radius: 0.24 });

    for (const sx of [-1.08, 1.08]) {
      const mw = makeDetailedWheel(0.28, 0.16, false, false, assets.caliperSilverMat, assets, undefined, sx < 0 ? -1 : 1);
      mw.pivot.position.set(sx, 0.28, 0.35);
      root.add(mw.pivot);
      wheels.push({ ...mw, isFront: false, radius: 0.28 });
      batch.addStrut(0.08, 0.08, new THREE.Vector3(sx, 0.28, 0.35), new THREE.Vector3(sx * 0.45, 0.85, 0.15), assets.chromeMat);
    }
    batch.addStrut(0.07, 0.07, new THREE.Vector3(0, 0.24, -2.55), new THREE.Vector3(0, 0.92, -2.2), assets.chromeMat);

    // Tapered Aerodynamic Fuselage
    const fuseShape = new THREE.Shape();
    fuseShape.moveTo(-3.3, 1.05);
    fuseShape.quadraticCurveTo(-2.3, 1.65, -0.9, 2.02);
    fuseShape.lineTo(0.65, 1.98);
    fuseShape.quadraticCurveTo(2.4, 1.55, 3.6, 1.38);
    fuseShape.lineTo(3.6, 1.02);
    fuseShape.quadraticCurveTo(1.8, 0.78, -0.9, 0.78);
    fuseShape.quadraticCurveTo(-2.5, 0.82, -3.3, 1.05);
    const fuseGeo = new THREE.ExtrudeGeometry(fuseShape, {
      depth: 1.24,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 2,
    });
    fuseGeo.rotateY(-Math.PI / 2);
    fuseGeo.translate(0.62, 0, 0);
    batch.add(fuseGeo, paintMat);

    // Racing Accent Stripes along Fuselage
    batch.addBox(1.52, 0.18, 4.9, 0, 1.28, 0.2, assets.emsRedMat);
    // Nose Cowling & Engine Intakes
    batch.addBox(0.92, 0.48, 0.8, 0, 1.22, -2.95, assets.trimMat);

    // Swept High Main Wing + Ailerons + Wing Struts + Tip Lights
    batch.addBox(9.2, 0.14, 1.55, 0, 2.06, -0.25, paintMat);
    batch.addBox(9.25, 0.15, 0.28, 0, 2.06, 0.56, assets.emsRedMat);
    for (const sx of [-1, 1]) {
      batch.addStrut(0.06, 0.1, new THREE.Vector3(sx * 0.65, 0.88, -0.1), new THREE.Vector3(sx * 2.75, 2.02, -0.1), assets.whiteTrimMat);
      batch.addBox(0.22, 0.12, 0.24, sx * 4.55, 2.08, -0.25, sx < 0 ? assets.emsRedMat : assets.coolantBlueMat);
    }

    // Horizontal & Vertical Tail Fins
    batch.addBox(3.1, 0.1, 0.9, 0, 1.36, 3.25, paintMat);
    batch.addBox(0.14, 1.25, 1.15, 0, 1.98, 3.15, paintMat);
    batch.addBox(0.16, 1.15, 0.28, 0, 1.98, 3.65, assets.emsRedMat);

    // Interior Cockpit Seats + Avionics Dash + Glass Canopy
    batch.addBox(1.12, 0.22, 0.42, 0, 1.24, -1.05, interiorMat);
    for (const sx of [-0.34, 0.34]) {
      batch.addBox(0.4, 0.12, 0.44, sx, 0.9, -0.35, seatMat);
      batch.addBox(0.4, 0.54, 0.1, sx, 1.18, -0.15, seatMat, -0.12);
    }
    batch.addBox(0.22, 0.14, 0.1, 0, 1.36, -3.38, headlightMat);
    batch.commitTo(sprungBody, true, true);

    // Panoramic Cockpit Glass
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 1.25), windshieldMat);
    canopy.position.set(0, 1.66, -1.25);
    canopy.rotation.x = 0.52;
    sprungBody.add(canopy);

    const avionics = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.2), assets.dashMat);
    avionics.position.set(0, 1.38, -0.82);
    avionics.rotation.x = -0.22;
    sprungBody.add(avionics);

    const yokePivot = new THREE.Group();
    yokePivot.position.set(-0.34, 1.25, -0.76);
    const yBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.03), assets.trimMat);
    yokePivot.add(yBar);
    sprungBody.add(yokePivot);
    steeringWheel = yokePivot;

    // Front Spinning Propeller Assembly
    propeller = new THREE.Group();
    propeller.position.set(0, 1.26, -3.45);
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 12), assets.chromeMat);
    spinner.rotation.x = -Math.PI / 2;
    const bladeA = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.15, 0.04), assets.trimMat);
    const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.05, 0.04), assets.trimMat);
    const tipA = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.155, 0.045), assets.batteryYellowMat);
    propeller.add(spinner, bladeA, bladeB, tipA);
    sprungBody.add(propeller);

    // Left & Right Cabin Doors
    const mkPlaneDoor = (side: -1 | 1) => {
      const p = new THREE.Group();
      p.position.set(side * 0.65, 1.22, -0.85);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.92), paintMat);
      m.position.set(0, 0, 0.46);
      p.add(m);
      sprungBody.add(p);
      return p;
    };
    frontLeftDoorPivot = mkPlaneDoor(-1);
    frontRightDoorPivot = mkPlaneDoor(1);
    exhaustLocals.push(new THREE.Vector3(-0.3, 0.92, -2.5));

    return {
      root,
      sprungBody,
      steeringWheel,
      propeller,
      wheels,
      hoodPivot: null,
      frontLeftDoorPivot,
      frontRightDoorPivot,
      rearLeftDoorPivot: null,
      rearRightDoorPivot: null,
      trunkPivot: null,
      frontBumperMesh: null,
      rearBumperMesh: null,
      windshieldMat,
      paintMat,
      originalPaintColor: paintColor,
      partAnchors,
      exhaustLocals,
      engineBayAnchor,
      headlightMat,
      taillightMat,
      leftSignalMat,
      rightSignalMat,
      policeRedMat: null,
      policeBlueMat: null,
      contactShadow: shadow,
    };
  }

  // =========================================================================
  // 2. TWO-WHEELERS (Ducati Panigale V4S & Cruiser Bicycle)
  // =========================================================================
  if (kind === 'motorbike' || kind === 'bicycle') {
    const isMoto = kind === 'motorbike';
    const wR = isMoto ? 0.32 : 0.34;
    const wW = isMoto ? 0.16 : 0.06;

    const frontW = makeDetailedWheel(wR, wW, false, !isMoto, assets.caliperRedMat, assets);
    frontW.pivot.position.set(0, wR, -0.72);
    root.add(frontW.pivot);
    wheels.push({ ...frontW, isFront: true, radius: wR });

    const rearW = makeDetailedWheel(wR, wW, false, !isMoto, assets.caliperRedMat, assets);
    rearW.pivot.position.set(0, wR, 0.72);
    root.add(rearW.pivot);
    wheels.push({ ...rearW, isFront: false, radius: wR });

    const batch = new MeshBatcher();
    batch.addBox(isMoto ? 0.24 : 0.055, isMoto ? 0.32 : 0.07, 1.05, 0, isMoto ? 0.52 : 0.58, 0, isMoto ? assets.trimMat : paintMat);

    if (isMoto) {
      // Curved sportbike fairing & fuel tank
      const fairing = makeCurvedHoodGeometry(0.36, 0.75, 0.26);
      fairing.translate(0, 0.9, -0.06);
      batch.add(fairing, paintMat);
      batch.addBox(0.28, 0.22, 0.04, 0, 0.98, -0.66, windshieldMat, -0.5);
      batch.addCyl(0.045, 0.055, 0.68, 8, 0.18, 0.38, 0.48, assets.chromeMat, Math.PI / 2);
      const dashMini = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.08), assets.dashMat);
      dashMini.position.set(0, 0.94, -0.54);
      dashMini.rotation.x = -0.65;
      sprungBody.add(dashMini);
      exhaustLocals.push(new THREE.Vector3(0.18, 0.38, 0.82));
    } else {
      batch.addCyl(0.025, 0.025, 0.8, 8, 0, 0.52, -0.22, paintMat, 0.85);
    }

    batch.addBox(isMoto ? 0.26 : 0.16, 0.09, 0.36, 0, isMoto ? 0.68 : 0.74, 0.22, assets.trimMat);
    batch.addCyl(0.032, 0.032, 0.72, 8, 0, 0.62, -0.58, assets.chromeMat, -0.3);
    batch.addBox(0.16, 0.08, 0.08, 0, 0.78, -0.82, headlightMat);
    batch.addBox(0.14, 0.07, 0.06, 0, 0.7, 0.85, taillightMat);
    batch.addBox(0.05, 0.05, 0.05, -0.14, 0.72, 0.84, leftSignalMat);
    batch.addBox(0.05, 0.05, 0.05, 0.14, 0.72, 0.84, rightSignalMat);
    batch.commitTo(sprungBody, true, true);

    const hbarGroup = new THREE.Group();
    hbarGroup.position.set(0, 0.94, -0.45);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), assets.chromeMat);
    bar.rotation.z = Math.PI / 2;
    hbarGroup.add(bar);
    sprungBody.add(hbarGroup);
    steeringWheel = hbarGroup;

    return {
      root,
      sprungBody,
      steeringWheel,
      propeller: null,
      wheels,
      hoodPivot: null,
      frontLeftDoorPivot: null,
      frontRightDoorPivot: null,
      rearLeftDoorPivot: null,
      rearRightDoorPivot: null,
      trunkPivot: null,
      frontBumperMesh: null,
      rearBumperMesh: null,
      windshieldMat,
      paintMat,
      originalPaintColor: paintColor,
      partAnchors,
      exhaustLocals,
      engineBayAnchor,
      headlightMat,
      taillightMat,
      leftSignalMat,
      rightSignalMat,
      policeRedMat: null,
      policeBlueMat: null,
      contactShadow: shadow,
    };
  }

  // =========================================================================
  // 3. HEAVY VEHICLES: BUS, CARGO TRUCK, AMBULANCE, GARBAGE COMPACTOR, FIRETRUCK
  // =========================================================================
  if (kind === 'bus' || kind === 'truck' || kind === 'ambulance' || kind === 'garbage' || kind === 'firetruck') {
    const isBus = kind === 'bus';
    const isAmb = kind === 'ambulance';
    const isGarb = kind === 'garbage';
    const isFire = kind === 'firetruck';
    const L = spec.length;
    const W = spec.width;
    const wheelR = isAmb ? 0.42 : 0.48;
    const wheelW = isAmb ? 0.25 : 0.28;

    const wheelZs = isBus
      ? [-3.1, 2.7]
      : isAmb
        ? [-1.95, 1.85]
        : [-2.35, 1.75, 2.9];
    for (let i = 0; i < wheelZs.length; i++) {
      const isFront = i === 0;
      for (const side of [-1, 1] as const) {
        const w = makeDetailedWheel(wheelR, wheelW, true, false, assets.caliperSilverMat, assets, undefined, side);
        w.pivot.position.set(side * (W * 0.47), wheelR, wheelZs[i]);
        root.add(w.pivot);
        wheels.push({ ...w, isFront, radius: wheelR });
      }
    }

    const batch = new MeshBatcher();
    batch.addBox(W - 0.14, 0.24, L - 0.2, 0, 0.58, 0, assets.trimMat);

    if (isBus) {
      // Sculpted aerodynamic rounded front bus nose + panoramic windows
      const noseGeo = makeCurvedBumperGeometry(W - 0.08, 1.15, 0.45, true);
      noseGeo.translate(0, 0.55, -L / 2 + 0.25);
      batch.add(noseGeo, paintMat);
      batch.addBox(0.12, 0.92, L - 1.8, -W * 0.48, 1.15, 0.8, paintMat);
      batch.addBox(0.12, 0.92, L - 1.8, W * 0.48, 1.15, 0.8, paintMat);
      batch.addBox(W, 0.18, L, 0, 2.78, 0, paintMat);
      for (const zPod of [-1.5, 1.5]) {
        batch.addBox(1.4, 0.22, 1.6, 0, 2.97, zPod, assets.whiteTrimMat);
      }
      for (const zP of [-L / 2 + 0.1, -1.8, 0.2, 2.2, L / 2 - 0.1]) {
        batch.addBox(0.14, 1.32, 0.18, -W * 0.48, 2.1, zP, assets.trimMat);
        batch.addBox(0.14, 1.32, 0.18, W * 0.48, 2.1, zP, assets.trimMat);
      }
      batch.addBox(0.04, 1.08, L - 0.5, -W * 0.48, 2.15, 0, windshieldMat);
      batch.addBox(0.04, 1.08, L - 0.5, W * 0.48, 2.15, 0, windshieldMat);
      batch.addBox(W - 0.24, 1.25, 0.05, 0, 2.02, -L / 2 + 0.12, windshieldMat);
      for (let z = -2.2; z <= 3.4; z += 1.05) {
        for (const sx of [-0.68, 0.68]) {
          batch.addBox(0.56, 0.12, 0.5, sx, 0.96, z, seatMat);
          batch.addBox(0.56, 0.6, 0.12, sx, 1.25, z + 0.2, seatMat);
        }
      }
      const destSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 0.22, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      destSign.position.set(0, 2.66, -L / 2 + 0.04);
      sprungBody.add(destSign);
      exhaustLocals.push(new THREE.Vector3(-0.75, 0.55, L / 2));
    } else if (isAmb) {
      // Detailed Miami EMS Ambulance: Front Cab + Box Patient Module + Red Stripes + Flashing Lights
      batch.addBox(W - 0.22, 1.65, 0.18, 0, 1.45, -1.05, assets.whiteTrimMat);
      batch.addBox(W - 0.2, 0.14, 1.85, 0, 2.25, -1.9, assets.whiteTrimMat);
      const ambHood = makeCurvedHoodGeometry(W - 0.28, 0.95, 0.18);
      ambHood.translate(0, 1.38, -2.15);
      batch.add(ambHood, assets.whiteTrimMat);
      batch.addBox(W - 0.32, 0.72, 0.05, 0, 1.8, -2.15, windshieldMat, 0.28);

      // Patient Box + Red EMS Stripes & Crosses
      batch.addBox(W, 1.88, 3.85, 0, 1.62, 1.1, assets.whiteTrimMat);
      batch.addBox(W + 0.04, 0.24, 3.88, 0, 1.25, 1.1, assets.emsRedMat);
      for (const sx of [-1, 1]) {
        batch.addBox(0.05, 0.45, 0.15, sx * (W * 0.5 + 0.02), 1.85, 1.1, assets.emsRedMat);
        batch.addBox(0.05, 0.15, 0.45, sx * (W * 0.5 + 0.02), 1.85, 1.1, assets.emsRedMat);
      }
      policeRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.6 });
      policeBlueMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xffffff, emissiveIntensity: 0.5 });
      batch.addBox(0.55, 0.14, 0.24, -0.35, 2.62, -1.35, policeRedMat);
      batch.addBox(0.55, 0.14, 0.24, 0.35, 2.62, -1.35, policeBlueMat);
      batch.addBox(0.55, 0.14, 0.24, -0.65, 2.62, 2.85, policeRedMat);
      batch.addBox(0.55, 0.14, 0.24, 0.65, 2.62, 2.85, policeRedMat);
      exhaustLocals.push(new THREE.Vector3(-0.65, 0.42, L / 2));
    } else if (isGarb) {
      // Sanitation Garbage Compactor Truck: Green Cab + Ribbed Hopper + Hydraulic Arm + Beacon
      batch.addBox(W - 0.1, 1.85, 0.18, 0, 1.65, -1.75, paintMat);
      batch.addBox(W - 0.08, 0.14, 2.15, 0, 2.6, -2.75, paintMat);
      batch.addBox(W - 0.12, 0.9, 0.24, 0, 1.12, -3.72, paintMat);
      batch.addBox(W - 0.28, 0.95, 0.05, 0, 2.02, -3.68, windshieldMat);
      // Ribbed Compactor Body
      batch.addBox(W, 2.08, 4.75, 0, 1.76, 1.05, assets.whiteTrimMat);
      for (let rz = -0.8; rz <= 2.8; rz += 0.9) {
        batch.addBox(W + 0.08, 2.12, 0.16, 0, 1.76, rz, paintMat);
      }
      batch.addBox(W + 0.04, 0.28, 4.8, 0, 1.1, 1.05, paintMat);
      batch.addCyl(0.14, 0.14, 0.18, 10, 0, 2.78, -2.3, leftSignalMat);
      exhaustLocals.push(new THREE.Vector3(0.95, 2.95, -1.65));
    } else if (isFire) {
      // Pierce Arrow XT Firetruck: Crimson Crew Cab + Chrome Pump Panel + Silver Aerial Ladder + Dual Strobes
      batch.addBox(W - 0.08, 1.9, 0.18, 0, 1.68, -1.65, assets.emsRedMat);
      batch.addBox(W - 0.06, 0.16, 2.45, 0, 2.68, -2.8, assets.emsRedMat);
      batch.addBox(W - 0.08, 0.92, 0.28, 0, 1.12, -3.95, assets.emsRedMat);
      batch.addBox(W - 0.26, 0.92, 0.05, 0, 2.04, -3.98, windshieldMat);
      batch.addBox(W + 0.12, 0.34, 0.26, 0, 0.74, -4.18, assets.chromeMat);
      // Chrome Pump Panel + Roll-up Equipment Bays + Hose Bed
      batch.addBox(W, 1.82, 5.15, 0, 1.64, 1.25, assets.emsRedMat);
      batch.addBox(W + 0.04, 1.15, 0.95, 0, 1.56, -0.75, assets.chromeMat);
      for (const sx of [-1, 1]) {
        for (const bz of [0.55, 2.1, 3.35]) {
          batch.addBox(0.06, 1.1, 1.05, sx * (W * 0.5 + 0.01), 1.54, bz, assets.whiteTrimMat);
        }
        batch.addBox(0.04, 0.14, 4.9, sx * (W * 0.5 + 0.02), 2.38, 1.25, assets.batteryYellowMat);
      }
      // Aerial Turntable & Silver Telescoping Ladder
      batch.addCyl(0.65, 0.72, 0.28, 12, 0, 2.68, 2.95, assets.chromeMat);
      for (const lx of [-0.36, 0.36]) {
        batch.addBox(0.1, 0.18, 5.9, lx, 2.96, 0.35, assets.chromeMat);
      }
      for (let r = -2.2; r <= 3.0; r += 0.42) {
        batch.addCyl(0.035, 0.035, 0.72, 6, 0, 2.96, r, assets.chromeMat, 0, 0, Math.PI / 2);
      }
      // Fire Strobe Bar & Air Horns
      policeRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.7 });
      policeBlueMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xffffff, emissiveIntensity: 0.55 });
      batch.addBox(0.85, 0.14, 0.24, -0.45, 2.84, -3.55, policeRedMat);
      batch.addBox(0.85, 0.14, 0.24, 0.45, 2.84, -3.55, policeBlueMat);
      batch.addCyl(0.055, 0.04, 0.42, 8, -0.35, 2.82, -2.9, assets.chromeMat, Math.PI / 2);
      batch.addCyl(0.055, 0.04, 0.42, 8, 0.35, 2.82, -2.9, assets.chromeMat, Math.PI / 2);
      exhaustLocals.push(new THREE.Vector3(-0.95, 0.42, L / 2));
    } else {
      // Titan Cargo Hauler Truck
      batch.addBox(W - 0.1, 1.9, 0.16, 0, 1.72, -1.3, paintMat);
      batch.addBox(W - 0.06, 0.14, 1.95, 0, 2.74, -2.22, paintMat);
      batch.addBox(W - 0.08, 0.9, 0.22, 0, 1.15, -3.12, paintMat);
      batch.addBox(W - 0.26, 0.96, 0.05, 0, 2.1, -3.08, windshieldMat);
      const aeroFairing = makeCurvedHoodGeometry(W - 0.16, 1.2, 0.35);
      aeroFairing.translate(0, 3.08, -1.35);
      batch.add(aeroFairing, paintMat);
      batch.addBox(W, 2.25, 4.7, 0, 1.88, 1.38, assets.whiteTrimMat);
      for (let rz = -0.4; rz <= 3.2; rz += 0.9) {
        batch.addBox(W + 0.05, 2.1, 0.08, 0, 1.88, rz, assets.chromeMat);
      }
      for (const sx of [-1.08, 1.08]) {
        batch.addCyl(0.06, 0.06, 2.2, 8, sx, 2.05, -1.22, assets.chromeMat);
        exhaustLocals.push(new THREE.Vector3(sx, 3.16, -1.22));
      }
    }

    batch.addBox(1.15, 0.34, 0.45, spec.driverSeatLocal[0] + 0.22, spec.driverSeatLocal[1] + 0.2, spec.driverSeatLocal[2] - 0.56, interiorMat);
    batch.addBox(0.55, 0.14, 0.52, spec.driverSeatLocal[0], spec.driverSeatLocal[1] - 0.1, spec.driverSeatLocal[2], seatMat);
    batch.addBox(0.55, 0.68, 0.14, spec.driverSeatLocal[0], spec.driverSeatLocal[1] + 0.24, spec.driverSeatLocal[2] + 0.22, seatMat);

    const frontZ = -L / 2;
    addEngineBayToBatch(batch, W * 0.68, 1.1, 0.95, frontZ + 0.52, false, assets);

    for (const sx of [-W * 0.36, W * 0.36]) {
      batch.addBox(0.34, 0.16, 0.08, sx, 0.92, frontZ + 0.02, headlightMat);
      batch.addBox(0.28, 0.16, 0.08, sx, 0.96, L / 2 - 0.02, taillightMat);
    }
    batch.addBox(0.14, 0.12, 0.08, -W * 0.44, 1.08, frontZ + 0.03, leftSignalMat);
    batch.addBox(0.14, 0.12, 0.08, -W * 0.44, 1.08, L / 2 - 0.03, leftSignalMat);
    batch.addBox(0.14, 0.12, 0.08, W * 0.44, 1.08, frontZ + 0.03, rightSignalMat);
    batch.addBox(0.14, 0.12, 0.08, W * 0.44, 1.08, L / 2 - 0.03, rightSignalMat);
    batch.commitTo(sprungBody, true, true);

    const gaugePanel = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.21), assets.dashMat);
    gaugePanel.position.set(spec.driverSeatLocal[0], spec.driverSeatLocal[1] + 0.38, spec.driverSeatLocal[2] - 0.36);
    gaugePanel.rotation.x = -0.25;
    sprungBody.add(gaugePanel);

    const swPivot = new THREE.Group();
    swPivot.position.set(spec.driverSeatLocal[0], spec.driverSeatLocal[1] + 0.3, spec.driverSeatLocal[2] - 0.3);
    swPivot.rotation.x = 0.55;
    const swSpin = new THREE.Group();
    const swRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 18), assets.trimMat);
    const swBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 0.02), assets.trimMat);
    swSpin.add(swRing, swBar);
    swPivot.add(swSpin);
    sprungBody.add(swPivot);
    steeringWheel = swSpin;

    hoodPivot = new THREE.Group();
    hoodPivot.position.set(0, 1.35, frontZ + 0.14);
    const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(W - 0.32, 0.55, 0.12), isAmb ? assets.whiteTrimMat : paintMat);
    hoodMesh.position.set(0, -0.25, -0.08);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.36, 0.06), assets.chromeMat);
    grille.position.set(0, -0.25, -0.14);
    hoodPivot.add(hoodMesh, grille);
    sprungBody.add(hoodPivot);
    const hoodAnchor = new THREE.Object3D();
    hoodAnchor.position.set(0, 1.1, frontZ - 0.3);
    sprungBody.add(hoodAnchor);
    partAnchors.hood = hoodAnchor;

    const doorZ = spec.driverSeatLocal[2];
    frontLeftDoorPivot = new THREE.Group();
    frontLeftDoorPivot.position.set(-W * 0.48, spec.driverSeatLocal[1] + 0.15, doorZ - 0.45);
    const lDoor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.9), isAmb ? assets.whiteTrimMat : paintMat);
    lDoor.position.set(0, 0, 0.45);
    frontLeftDoorPivot.add(lDoor);
    sprungBody.add(frontLeftDoorPivot);
    const lAnchor = new THREE.Object3D();
    lAnchor.position.set(-W * 0.55, 1.25, doorZ);
    sprungBody.add(lAnchor);
    partAnchors.frontLeftDoor = lAnchor;

    frontRightDoorPivot = new THREE.Group();
    frontRightDoorPivot.position.set(W * 0.48, spec.driverSeatLocal[1] + 0.15, doorZ - 0.45);
    const rDoor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.9), isAmb ? assets.whiteTrimMat : paintMat);
    rDoor.position.set(0, 0, 0.45);
    frontRightDoorPivot.add(rDoor);
    sprungBody.add(frontRightDoorPivot);
    const rAnchor = new THREE.Object3D();
    rAnchor.position.set(W * 0.55, 1.25, doorZ);
    sprungBody.add(rAnchor);
    partAnchors.frontRightDoor = rAnchor;

    trunkPivot = new THREE.Group();
    trunkPivot.position.set(0, 2.4, L / 2 - 0.06);
    const rearDoor = new THREE.Mesh(
      new THREE.BoxGeometry(W - 0.3, 1.4, 0.1),
      isAmb || isGarb ? assets.whiteTrimMat : paintMat
    );
    rearDoor.position.set(0, -0.7, 0);
    trunkPivot.add(rearDoor);
    sprungBody.add(trunkPivot);
    const tAnchor = new THREE.Object3D();
    tAnchor.position.set(0, 1.2, L / 2 + 0.35);
    sprungBody.add(tAnchor);
    partAnchors.trunk = tAnchor;

    return {
      root,
      sprungBody,
      steeringWheel,
      propeller: null,
      wheels,
      hoodPivot,
      frontLeftDoorPivot,
      frontRightDoorPivot,
      rearLeftDoorPivot: null,
      rearRightDoorPivot: null,
      trunkPivot,
      frontBumperMesh: null,
      rearBumperMesh: null,
      windshieldMat,
      paintMat,
      originalPaintColor: paintColor,
      partAnchors,
      exhaustLocals,
      engineBayAnchor,
      headlightMat,
      taillightMat,
      leftSignalMat,
      rightSignalMat,
      policeRedMat,
      policeBlueMat,
      contactShadow: shadow,
    };
  }

  // =========================================================================
  // 4. REAL-WORLD CURVED AUTOMOBILES (Bolide, Benz, BGM, Rolls, Muscle,
  //    Pickup, SUV, Porsche, Supercar, Convertible, Sedan, Taxi, Hatch, Police)
  // =========================================================================
  const L = spec.length;
  const W = spec.width;
  const isBolide = kind === 'bugatti_bolide';
  const isSUV = kind === 'suv';
  const isPickup = kind === 'pickup';
  const isHatch = kind === 'hatchback';
  const isConvertible = kind === 'convertible';
  const isRolls = kind === 'rolls';
  const isSuper = kind === 'supercar' || isBolide;
  const isPorsche = kind === 'porsche';
  const isMuscle = kind === 'muscle';
  const isBGM = kind === 'bgm';
  const isBenz = kind === 'benz';
  const isTaxi = kind === 'taxi';
  const isPolice = kind === 'police';
  const is4Door = spec.doorCount === 4;

  const wheelR = isSUV ? 0.48 : isPickup ? 0.46 : isRolls ? 0.38 : 0.34;
  const wheelW = isSUV || isPickup ? 0.33 : isSuper ? 0.31 : 0.27;
  const frontWheelZ = -L * 0.335;
  const rearWheelZ = L * 0.32;
  const sillY = isSUV ? 0.5 : isPickup ? 0.46 : isBolide ? 0.2 : 0.24;
  const beltY = isSUV ? 1.24 : isPickup ? 1.18 : isRolls ? 1.08 : isBolide ? 0.74 : isSuper ? 0.8 : 0.88;
  const roofY = spec.height - 0.03;

  const caliperMat = isBolide
    ? assets.caliperCyanMat
    : isBenz || isSuper || isPorsche || isMuscle
      ? assets.caliperRedMat
      : isBGM
        ? assets.caliperBlueMat
        : assets.caliperSilverMat;

  const staticBatch = new MeshBatcher();

  for (const [zPos, isFront] of [
    [frontWheelZ, true],
    [rearWheelZ, false],
  ] as const) {
    for (const side of [-1, 1] as const) {
      const w = makeDetailedWheel(
        wheelR,
        wheelW,
        isSUV || isPickup,
        false,
        caliperMat,
        assets,
        isBolide ? assets.cyanNeonMat : undefined,
        side
      );
      w.pivot.position.set(side * (W * 0.455), wheelR, zPos);
      root.add(w.pivot);
      wheels.push({ ...w, isFront, radius: wheelR });

      // Wheel well inner liner sealing off chassis hollow
      staticBatch.addCyl(
        wheelR + 0.085,
        wheelR + 0.085,
        0.38,
        14,
        side * (W * 0.4),
        wheelR,
        zPos,
        assets.trimMat,
        0,
        0,
        Math.PI / 2
      );

      if (isSUV || isPickup) {
        const flare = new THREE.TorusGeometry(wheelR + 0.11, 0.065, 6, 16, Math.PI);
        flare.rotateY(Math.PI / 2);
        flare.translate(side * (W * 0.49), wheelR, zPos);
        staticBatch.add(flare, assets.trimMat);
      }
    }
  }

  // Cabin geometry coordinates
  const dashZ = isSuper ? -0.82 : isPickup ? -0.95 : is4Door ? -0.76 : -0.62;
  const aPillarBotZ = dashZ - 0.1;
  const doorFrontZ = aPillarBotZ + 0.03;
  const totalDoorOpening = isPickup ? 1.56 : is4Door ? 1.88 : 1.18;
  const doorRearZ = doorFrontZ + totalDoorOpening;

  // Underbody chassis pan & front bulkhead
  staticBatch.addBox(W - 0.14, 0.11, L - 0.26, 0, sillY + 0.03, 0, assets.trimMat);
  staticBatch.addBox(W - 0.22, beltY - sillY - 0.06, 0.08, 0, (beltY + sillY) * 0.5, aPillarBotZ - 0.04, assets.trimMat);

  // Curved Extruded Fenders + Side Skirts + Pickup Bed
  const noseDrop = isBolide || isSuper || isPorsche ? 0.16 : isSUV || isPickup || isRolls ? 0.03 : 0.09;
  for (const side of [-1, 1] as const) {
    const fGeo = makeCurvedFenderGeometry(
      -L / 2 + 0.14,
      doorFrontZ,
      frontWheelZ,
      wheelR,
      beltY,
      sillY,
      0.2,
      true,
      noseDrop
    );
    fGeo.translate(side * (W * 0.41), 0, 0);
    staticBatch.add(fGeo, paintMat);

    staticBatch.addBox(
      0.21,
      0.12,
      totalDoorOpening + 0.14,
      side * (W * 0.43),
      sillY + 0.04,
      doorFrontZ + totalDoorOpening / 2,
      isBolide ? assets.cyanNeonMat : assets.trimMat
    );
    if (isSUV || isPickup) {
      staticBatch.addBox(
        0.16,
        0.055,
        totalDoorOpening + 0.16,
        side * (W * 0.525),
        sillY - 0.03,
        doorFrontZ + totalDoorOpening / 2,
        assets.chromeMat
      );
    }

    const rGeo = makeCurvedFenderGeometry(
      doorRearZ,
      L / 2 - 0.14,
      rearWheelZ,
      wheelR,
      beltY,
      sillY,
      0.2,
      false,
      noseDrop
    );
    rGeo.translate(side * (W * 0.41), 0, 0);
    staticBatch.add(rGeo, paintMat);

    // Side aero blades / sculptural rocker accents
    if (isSuper || isBenz || isBGM || isMuscle || isPorsche) {
      staticBatch.addBox(
        0.055,
        0.22,
        0.28,
        side * (W * 0.485),
        sillY + 0.24,
        doorFrontZ - 0.06,
        isBolide ? assets.cyanNeonMat : assets.trimMat
      );
      staticBatch.addBox(
        0.06,
        0.065,
        totalDoorOpening * 0.85,
        side * (W * 0.49),
        sillY + 0.03,
        doorFrontZ + totalDoorOpening * 0.5,
        isBolide ? assets.cyanNeonMat : assets.trimMat
      );
    }
    if (isTaxi) {
      // Checkered taxi door/fender stripe
      for (let cz = -1.6; cz <= 1.8; cz += 0.32) {
        staticBatch.addBox(
          0.02,
          0.08,
          0.16,
          side * (W * 0.505),
          beltY - 0.16,
          cz,
          Math.round(cz * 3) % 2 === 0 ? assets.trimMat : assets.whiteTrimMat
        );
      }
    }
  }

  // Muscle Car Dual Racing Stripes + Pickup Bed Floor
  if (isMuscle) {
    for (const sx of [-0.22, 0.22]) {
      staticBatch.addBox(0.14, 0.03, 0.5, sx, roofY + 0.03, 0.45, assets.whiteTrimMat);
    }
  }
  if (isPickup) {
    // Open Cargo Bed Liner
    const bedStart = doorRearZ + 0.05;
    const bedLen = L / 2 - bedStart - 0.2;
    staticBatch.addBox(W - 0.44, 0.08, bedLen, 0, sillY + 0.24, bedStart + bedLen * 0.5, assets.trimMat);
    staticBatch.addBox(W - 0.44, beltY - sillY - 0.1, 0.1, 0, (beltY + sillY) * 0.52, bedStart, paintMat);
  }

  // Sculpted Curved Front & Rear Bumpers + Carbon Diffuser Fins
  const frontBumperGroup = new THREE.Group();
  const fbBatch = new MeshBatcher();
  const fbGeo = makeCurvedBumperGeometry(W - 0.06, beltY - sillY - noseDrop - 0.06, 0.38, true);
  fbGeo.translate(0, sillY + 0.04, -L / 2 + 0.18);
  fbBatch.add(fbGeo, paintMat);
  fbBatch.addBox(W + 0.06, 0.055, 0.46, 0, sillY + 0.02, -L / 2 + 0.16, isBolide ? assets.cyanNeonMat : assets.trimMat);
  if (isBolide || isBenz || isSuper || isPorsche || isMuscle) {
    for (const sx of [-W * 0.48, W * 0.48]) {
      fbBatch.addBox(0.05, 0.14, 0.32, sx, sillY + 0.08, -L / 2 + 0.14, isBolide ? assets.cyanNeonMat : assets.trimMat);
    }
  }
  if (isSUV || isPickup) {
    fbBatch.addBox(1.42, 0.34, 0.12, 0, sillY + 0.28, -L / 2 - 0.08, assets.chromeMat);
    fbBatch.addBox(1.16, 0.16, 0.26, 0, sillY + 0.02, -L / 2 + 0.02, assets.chromeMat);
  }
  fbBatch.commitTo(frontBumperGroup, true, true);
  sprungBody.add(frontBumperGroup);
  frontBumperMesh = frontBumperGroup;

  const rearBumperGroup = new THREE.Group();
  const rbBatch = new MeshBatcher();
  const rbGeo = makeCurvedBumperGeometry(W - 0.06, beltY - sillY - 0.06, 0.38, false);
  rbGeo.translate(0, sillY + 0.04, L / 2 - 0.18);
  rbBatch.add(rbGeo, paintMat);
  rbBatch.addBox(W * 0.88, 0.14, 0.24, 0, sillY + 0.06, L / 2 - 0.12, assets.trimMat);
  for (const dx of [-0.28, 0, 0.28]) {
    rbBatch.addBox(0.03, 0.12, 0.2, dx, sillY + 0.05, L / 2 - 0.06, assets.trimMat);
  }
  rbBatch.addBox(0.44, 0.13, 0.03, 0, sillY + 0.28, L / 2 + 0.02, assets.plateMat);
  rbBatch.commitTo(rearBumperGroup, true, true);
  sprungBody.add(rearBumperGroup);
  rearBumperMesh = rearBumperGroup;

  // Quad / Dual Chrome Exhaust Tips
  const exhaustXs = isRolls || isBenz ? [-0.56, 0.56] : [-0.6, -0.45, 0.45, 0.6];
  for (const ex of exhaustXs) {
    staticBatch.addCyl(0.048, 0.048, 0.18, 10, ex, sillY + 0.07, L / 2 - 0.02, assets.chromeMat, Math.PI / 2);
  }
  exhaustLocals.push(
    new THREE.Vector3(-0.52, sillY + 0.07, L / 2 + 0.08),
    new THREE.Vector3(0.52, sillY + 0.07, L / 2 + 0.08)
  );

  // Signature Front Grilles + Multi-Element 3D Lighting
  const grilleY = sillY + (beltY - sillY - noseDrop) * 0.46;
  const grilleZ = -L / 2 - 0.02;
  if (isBolide) {
    // Bugatti Horseshoe Center Grille + Cyan Aero Surrounds
    staticBatch.addBox(0.56, 0.32, 0.1, 0, grilleY - 0.02, grilleZ - 0.02, assets.cyanNeonMat);
    staticBatch.addBox(0.46, 0.26, 0.12, 0, grilleY - 0.02, grilleZ - 0.03, assets.trimMat);
    for (const sx of [-W * 0.34, W * 0.34]) {
      staticBatch.addBox(0.48, 0.2, 0.1, sx, grilleY - 0.04, grilleZ + 0.02, assets.trimMat);
    }
  } else if (isRolls) {
    staticBatch.addBox(0.84, 0.52, 0.09, 0, grilleY + 0.06, grilleZ, assets.chromeMat);
    for (let s = -3; s <= 3; s++) {
      staticBatch.addBox(0.025, 0.46, 0.11, s * 0.095, grilleY + 0.06, grilleZ - 0.01, assets.trimMat);
    }
  } else if (isBGM) {
    for (const side of [-0.22, 0.22]) {
      staticBatch.addBox(0.38, 0.36, 0.06, side, grilleY, grilleZ + 0.01, assets.chromeMat);
      staticBatch.addBox(0.32, 0.3, 0.08, side, grilleY, grilleZ, assets.trimMat);
    }
  } else if (isBenz || isSUV || isPickup) {
    staticBatch.addBox(1.12, 0.32, 0.07, 0, grilleY, grilleZ, assets.trimMat);
    for (let s = -4; s <= 4; s++) {
      staticBatch.addBox(0.024, 0.28, 0.09, s * 0.105, grilleY, grilleZ - 0.01, assets.chromeMat);
    }
    staticBatch.addCyl(0.085, 0.085, 0.04, 14, 0, grilleY, grilleZ - 0.03, assets.chromeMat, Math.PI / 2);
  } else {
    staticBatch.addBox(1.18, 0.24, 0.07, 0, grilleY - 0.02, grilleZ, assets.trimMat);
  }

  // Headlights, Taillights & Turn Signals (X-wing LEDs for Bolide, Dual Round for Muscle/Porsche!)
  for (const side of [-1, 1] as const) {
    staticBatch.addBox(0.42, 0.15, 0.09, side * (W * 0.34), beltY - noseDrop - 0.1, -L / 2 + 0.04, assets.trimMat);
    if (isBolide) {
      // Bugatti Bolide X-signature front & rear LED blades!
      staticBatch.addBox(0.36, 0.045, 0.08, side * (W * 0.34), beltY - noseDrop - 0.08, -L / 2 - 0.01, assets.cyanNeonMat, 0, 0, side * 0.35);
      staticBatch.addBox(0.36, 0.045, 0.08, side * (W * 0.34), beltY - noseDrop - 0.12, -L / 2 - 0.01, headlightMat, 0, 0, -side * 0.35);
      staticBatch.addBox(0.42, 0.04, 0.08, side * (W * 0.3), beltY - 0.08, L / 2 + 0.02, taillightMat, 0, 0, 0.48);
      staticBatch.addBox(0.42, 0.04, 0.08, side * (W * 0.3), beltY - 0.08, L / 2 + 0.02, taillightMat, 0, 0, -0.48);
    } else if (isPorsche || isMuscle) {
      staticBatch.addCyl(0.08, 0.08, 0.08, 12, side * (W * 0.35), beltY - noseDrop - 0.1, -L / 2 - 0.01, headlightMat, Math.PI / 2);
      if (isMuscle) {
        staticBatch.addCyl(0.065, 0.065, 0.08, 12, side * (W * 0.25), beltY - noseDrop - 0.1, -L / 2 - 0.01, headlightMat, Math.PI / 2);
      }
      staticBatch.addBox(0.42, 0.12, 0.09, side * (W * 0.33), beltY - 0.08, L / 2 - 0.02, assets.trimMat);
      staticBatch.addBox(0.36, 0.075, 0.06, side * (W * 0.33), beltY - 0.08, L / 2 + 0.01, taillightMat);
    } else {
      staticBatch.addBox(0.36, 0.085, 0.06, side * (W * 0.34), beltY - noseDrop - 0.1, -L / 2 - 0.01, headlightMat);
      staticBatch.addBox(0.42, 0.12, 0.09, side * (W * 0.33), beltY - 0.08, L / 2 - 0.02, assets.trimMat);
      staticBatch.addBox(0.36, 0.075, 0.06, side * (W * 0.33), beltY - 0.08, L / 2 + 0.01, taillightMat);
    }
  }
  if (isBenz || isPorsche || isConvertible || isBGM) {
    staticBatch.addBox(W * 0.68, 0.035, 0.04, 0, beltY - 0.08, L / 2 + 0.01, taillightMat);
  }
  staticBatch.addBox(0.12, 0.07, 0.08, -W * 0.44, beltY - noseDrop - 0.16, -L / 2 + 0.02, leftSignalMat);
  staticBatch.addBox(0.14, 0.07, 0.08, -W * 0.43, beltY - 0.16, L / 2, leftSignalMat);
  staticBatch.addBox(0.12, 0.07, 0.08, W * 0.44, beltY - noseDrop - 0.16, -L / 2 + 0.02, rightSignalMat);
  staticBatch.addBox(0.14, 0.07, 0.08, W * 0.43, beltY - 0.16, L / 2, rightSignalMat);

  // --- PER-CAR UNIQUE INTERIORS + UNOBSTRUCTED 1ST-PERSON SIGHTLINE ---
  const cabinFloorY = sillY + 0.09;
  const trimAccentMat = isRolls
    ? assets.woodTrimMat
    : isBolide
      ? assets.cyanNeonMat
      : isMuscle || isSuper || isBenz
        ? assets.engineCoverRedMat
        : assets.chromeMat;

  staticBatch.addBox(0.28, 0.24, 1.75, 0, cabinFloorY + 0.12, 0.1, interiorMat);
  staticBatch.addBox(0.24, 0.07, 0.45, 0, cabinFloorY + 0.26, 0.32, seatMat);
  staticBatch.addBox(0.22, 0.03, 0.72, 0, cabinFloorY + 0.25, -0.15, trimAccentMat);
  staticBatch.addCyl(0.018, 0.024, 0.14, 8, 0, cabinFloorY + 0.29, -0.2, assets.chromeMat);
  staticBatch.addBox(0.06, 0.06, 0.06, 0, cabinFloorY + 0.37, -0.2, assets.trimMat);

  const dashY = beltY - 0.13;
  staticBatch.addBox(W - 0.32, 0.19, 0.4, 0, dashY, dashZ, interiorMat);
  staticBatch.addBox(W - 0.36, 0.04, 0.04, 0, dashY + 0.05, dashZ + 0.21, trimAccentMat);

  const driverX = spec.driverSeatLocal[0];
  staticBatch.addBox(0.54, 0.15, 0.14, driverX, dashY + 0.08, dashZ + 0.18, interiorMat);
  for (const vx of [-0.18, 0.18, 0.48]) {
    staticBatch.addBox(0.11, 0.06, 0.03, vx, dashY + 0.02, dashZ + 0.2, assets.chromeMat);
  }
  if (isTaxi) {
    // Taxi Fare Meter + Safety Partition Glass!
    staticBatch.addBox(0.16, 0.12, 0.08, 0, dashY + 0.14, dashZ + 0.18, assets.coolantBlueMat);
    staticBatch.addBox(W - 0.38, 0.45, 0.04, 0, beltY + 0.1, 0.42, windshieldMat);
  }

  const binnacle = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.155), assets.dashMat);
  binnacle.position.set(driverX, dashY + 0.075, dashZ + 0.256);
  binnacle.rotation.x = -0.22;
  sprungBody.add(binnacle);

  const infoScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), assets.infoMat);
  infoScreen.position.set(0, dashY + 0.06, dashZ + 0.225);
  infoScreen.rotation.x = -0.2;
  sprungBody.add(infoScreen);

  const swPivot = new THREE.Group();
  swPivot.position.set(driverX, dashY - 0.01, dashZ + 0.37);
  swPivot.rotation.x = 0.44;
  // Static steering column shaft attached to pivot; spinning rim/spokes live in swSpin so wheel spins axially!
  const swCol = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.18, 8), assets.trimMat);
  swCol.rotation.x = Math.PI / 2;
  swCol.position.z = -0.09;
  swPivot.add(swCol);
  const swSpin = new THREE.Group();
  const swBatch = new MeshBatcher();
  const swRing = new THREE.TorusGeometry(0.135, 0.018, 8, 18);
  swBatch.add(swRing, isRolls ? assets.woodTrimMat : assets.trimMat);
  swBatch.addCyl(0.042, 0.042, 0.028, 10, 0, 0, 0, assets.chromeMat, Math.PI / 2);
  swBatch.addBox(0.25, 0.022, 0.014, 0, 0, 0, trimAccentMat);
  swBatch.addBox(0.024, 0.11, 0.014, 0, -0.055, 0, trimAccentMat);
  swBatch.commitTo(swSpin, false, false);
  swPivot.add(swSpin);
  sprungBody.add(swPivot);
  steeringWheel = swSpin;

  // Front Sport-Bolstered Bucket Seats & Rear Bench
  const frontSeatZ = is4Door ? -0.04 : 0.1;
  for (const sx of [-0.42, 0.42]) {
    staticBatch.addBox(0.48, 0.12, 0.48, sx, cabinFloorY + 0.09, frontSeatZ, seatMat);
    staticBatch.addBox(0.46, 0.54, 0.12, sx, cabinFloorY + 0.36, frontSeatZ + 0.21, seatMat, -0.14);
    for (const bx of [-0.21, 0.21]) {
      staticBatch.addBox(0.07, 0.42, 0.16, sx + bx, cabinFloorY + 0.34, frontSeatZ + 0.14, trimAccentMat, -0.14);
    }
    staticBatch.addBox(0.24, 0.15, 0.1, sx, cabinFloorY + 0.68, frontSeatZ + 0.26, seatMat);
  }
  if (!isPickup && !isSuper) {
    staticBatch.addBox(W - 0.46, 0.14, 0.48, 0, cabinFloorY + 0.1, 0.82, seatMat);
    staticBatch.addBox(W - 0.46, 0.46, 0.14, 0, cabinFloorY + 0.34, 1.03, seatMat);
  }

  // --- TUMBLE-IN CURVED GREENHOUSE, PILLARS, ROOF RAILS & ZERO SIDE WINDOW POKE ---
  const roofFrontZ = isSUV ? -0.44 : isPickup ? -0.6 : isSuper ? -0.36 : -0.28;
  const roofRearZ = isSUV
    ? 2.04
    : isPickup
      ? 0.56
      : isHatch
        ? 1.56
        : isRolls
          ? 1.54
          : is4Door
            ? 1.24
            : 1.08;
  const roofLen = roofRearZ - roofFrontZ;
  const roofCenterZ = (roofFrontZ + roofRearZ) / 2;

  // Calculate exact inward tumble-in angle so side glass + door frames match A/B/C pillars with ZERO poke!
  const lowerCabinHalfW = W * 0.45;
  const upperRoofHalfW = W * 0.388;
  const greenhouseH = Math.max(0.2, roofY - beltY);
  const tumbleAngle = spec.hasRoof ? Math.atan2(lowerCabinHalfW - upperRoofHalfW, greenhouseH) : 0;

  const wsBotCenter = new THREE.Vector3(0, beltY - 0.02, aPillarBotZ);
  const wsTopCenter = new THREE.Vector3(0, roofY, roofFrontZ);
  const wsLen = wsBotCenter.distanceTo(wsTopCenter);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(W - 0.36, wsLen, 0.025), windshieldMat);
  const wsDir = wsTopCenter.clone().sub(wsBotCenter);
  windshield.position.copy(wsBotCenter).addScaledVector(wsDir, 0.5);
  windshield.quaternion.setFromUnitVectors(UP_VEC, wsDir.clone().normalize());
  windshield.renderOrder = 2;
  sprungBody.add(windshield);

  staticBatch.addBox(
    upperRoofHalfW * 2,
    0.07,
    0.1,
    0,
    roofY,
    roofFrontZ,
    isConvertible ? assets.chromeMat : paintMat
  );

  for (const side of [-1, 1] as const) {
    const aBot = new THREE.Vector3(side * lowerCabinHalfW, beltY - 0.04, aPillarBotZ);
    const aTop = new THREE.Vector3(side * upperRoofHalfW, roofY + 0.01, roofFrontZ);
    staticBatch.addStrut(0.09, 0.105, aBot, aTop, isConvertible ? assets.chromeMat : paintMat);
  }

  if (spec.hasRoof) {
    staticBatch.addBox(upperRoofHalfW * 2 + 0.06, 0.08, roofLen + 0.06, 0, roofY, roofCenterZ, paintMat);
    for (const side of [-1, 1] as const) {
      staticBatch.addBox(0.11, 0.08, roofLen + 0.06, side * upperRoofHalfW, roofY, roofCenterZ, paintMat);
    }

    if (isTaxi) {
      staticBatch.addBox(0.62, 0.18, 0.26, 0, roofY + 0.12, -0.05, leftSignalMat);
    } else if (isBolide) {
      // Bugatti Bolide Roof Air Scoop + Shark Fin
      staticBatch.addBox(0.38, 0.16, 0.65, 0, roofY + 0.09, 0.05, paintMat);
      staticBatch.addBox(0.05, 0.24, 0.9, 0, roofY + 0.15, roofRearZ + 0.35, assets.cyanNeonMat);
    } else if (!isSUV && !isPickup) {
      staticBatch.addBox(0.04, 0.09, 0.16, 0, roofY + 0.06, roofRearZ - 0.22, assets.trimMat, -0.35);
    } else if (isSUV) {
      for (const side of [-1, 1] as const) {
        staticBatch.addBox(0.07, 0.08, roofLen * 0.88, side * (W * 0.36), roofY + 0.08, roofCenterZ, assets.chromeMat);
      }
      for (const rz of [roofFrontZ + 0.3, roofCenterZ, roofRearZ - 0.3]) {
        staticBatch.addBox(W * 0.74, 0.04, 0.08, 0, roofY + 0.11, rz, assets.trimMat);
      }
      staticBatch.addBox(1.32, 0.08, 0.1, 0, roofY + 0.1, roofFrontZ + 0.06, headlightMat);
    }

    staticBatch.addBox(0.22, 0.055, 0.04, 0, roofY - 0.1, roofFrontZ + 0.12, assets.trimMat);

    // B-Pillars & C-Pillars tilted cleanly with tumbleAngle!
    const cBotZ = isSUV || isHatch ? L / 2 - 0.2 : isPickup ? roofRearZ + 0.04 : Math.min(L / 2 - 0.58, roofRearZ + 0.45);
    const rearBotCenter = new THREE.Vector3(0, beltY - 0.02, cBotZ);
    const rearTopCenter = new THREE.Vector3(0, roofY, roofRearZ);
    const cLen = rearBotCenter.distanceTo(rearTopCenter);
    const bPillarZ = is4Door ? doorFrontZ + totalDoorOpening * 0.52 : doorRearZ - 0.02;

    for (const side of [-1, 1] as const) {
      const cBot = new THREE.Vector3(side * lowerCabinHalfW, beltY - 0.04, cBotZ);
      const cTop = new THREE.Vector3(side * upperRoofHalfW, roofY + 0.01, roofRearZ);
      staticBatch.addStrut(0.13, 0.15, cBot, cTop, paintMat);

      const bBot = new THREE.Vector3(side * lowerCabinHalfW, beltY - 0.04, bPillarZ);
      const bTop = new THREE.Vector3(side * upperRoofHalfW, roofY + 0.01, bPillarZ);
      staticBatch.addStrut(0.08, 0.11, bBot, bTop, assets.trimMat);
    }

    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(upperRoofHalfW * 1.86, cLen, 0.025), windshieldMat);
    const rDir = rearTopCenter.clone().sub(rearBotCenter);
    rearGlass.position.copy(rearBotCenter).addScaledVector(rDir, 0.5);
    rearGlass.quaternion.setFromUnitVectors(UP_VEC, rDir.clone().normalize());
    rearGlass.renderOrder = 2;
    sprungBody.add(rearGlass);
  } else {
    for (const sx of [-0.42, 0.42]) {
      const hoop = new THREE.TorusGeometry(0.14, 0.028, 8, 14, Math.PI);
      hoop.translate(sx, beltY + 0.1, 0.54);
      staticBatch.add(hoop, assets.chromeMat);
    }
    staticBatch.addBox(W - 0.36, 0.08, 0.55, 0, beltY + 0.02, 0.86, interiorMat);
  }

  // Police Lightbar & Push Bar
  if (isPolice) {
    staticBatch.addBox(1.12, 0.36, 0.12, 0, sillY + 0.25, -L / 2 - 0.08, assets.trimMat);
    staticBatch.addBox(1.18, 0.06, 0.24, 0, roofY + 0.05, 0.08, assets.trimMat);
    policeRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.45 });
    policeBlueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.45 });
    staticBatch.addBox(0.54, 0.11, 0.22, -0.28, roofY + 0.11, 0.08, policeRedMat);
    staticBatch.addBox(0.54, 0.11, 0.22, 0.28, roofY + 0.11, 0.08, policeBlueMat);
  }

  // Sport Wings & Active Aero
  if (isBolide || isBenz || isSuper || isPorsche || isHatch || isMuscle) {
    const wingY = isHatch ? roofY + 0.04 : isBolide ? roofY + 0.08 : beltY + 0.18;
    const wingZ = isHatch ? roofRearZ + 0.04 : L / 2 - 0.22;
    staticBatch.addBox(
      isBolide ? W + 0.08 : W - 0.22,
      0.05,
      isBolide ? 0.36 : 0.24,
      0,
      wingY,
      wingZ,
      isBolide ? assets.cyanNeonMat : assets.trimMat
    );
    if (!isHatch) {
      for (const sx of [-0.48, 0.48]) {
        staticBatch.addBox(0.05, wingY - beltY, 0.12, sx, (wingY + beltY) * 0.5, wingZ, assets.trimMat);
      }
    }
  }

  // Engine Bay & Trunk Interior
  const hoodZStart = aPillarBotZ - 0.02;
  const hoodLen = Math.max(0.85, hoodZStart - (-L / 2 + 0.14));
  engineBayAnchor.set(0, beltY - 0.1, hoodZStart - hoodLen * 0.5);
  addEngineBayToBatch(staticBatch, W * 0.64, hoodLen * 0.8, beltY - 0.24, hoodZStart - hoodLen * 0.5, isBolide, assets);

  const trunkStartZ = isSUV || isHatch ? roofRearZ : isPickup ? L / 2 - 0.25 : Math.min(L / 2 - 0.58, roofRearZ + 0.42);
  const trunkLen = isPickup ? 0.22 : Math.max(0.45, L / 2 - trunkStartZ - 0.14);
  if (!isPickup) {
    addTrunkInteriorToBatch(staticBatch, W, trunkStartZ, trunkLen, sillY, beltY, assets);
  }

  staticBatch.commitTo(sprungBody, true, true);

  // --- CURVED OPENABLE HOOD ---
  hoodPivot = new THREE.Group();
  hoodPivot.position.set(0, beltY, hoodZStart);
  const curvedHoodGeo = makeCurvedHoodGeometry(W - 0.32, hoodLen, noseDrop);
  const hoodMesh = new THREE.Mesh(curvedHoodGeo, paintMat);
  hoodMesh.castShadow = true;
  hoodPivot.add(hoodMesh);
  if (isRolls) {
    const spirit = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.12, 8), assets.chromeMat);
    spirit.position.set(0, 0.04, -hoodLen + 0.08);
    hoodPivot.add(spirit);
  } else if (isMuscle) {
    // Supercharger Shaker Blower on Muscle Car Hood!
    const blower = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.52), assets.chromeMat);
    blower.position.set(0, 0.06, -hoodLen * 0.45);
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.12), assets.engineCoverRedMat);
    intake.position.set(0, 0.12, -hoodLen * 0.45 - 0.22);
    hoodPivot.add(blower, intake);
  } else if (isBolide) {
    const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.42), assets.trimMat);
    hoodVent.position.set(0, 0.01, -hoodLen * 0.52);
    hoodPivot.add(hoodVent);
  }
  sprungBody.add(hoodPivot);
  const hoodAnchor = new THREE.Object3D();
  hoodAnchor.position.set(0, beltY + 0.1, hoodZStart - hoodLen * 0.68);
  sprungBody.add(hoodAnchor);
  partAnchors.hood = hoodAnchor;

  // --- OPENABLE 2-DOOR OR 4-DOOR ASSEMBLIES WITH TILTED TUMBLE-IN WINDOWS (ZERO POKE!) ---
  const doorH = beltY - sillY - 0.06;
  const buildDoor = (side: -1 | 1, hingeZ: number, len: number, isFrontDoor: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * lowerCabinHalfW, sillY + doorH / 2 + 0.08, hingeZ);
    const db = new MeshBatcher();
    db.addBox(0.085, doorH, len, 0, 0, len / 2, paintMat);
    if (isPolice) {
      db.addBox(0.09, doorH - 0.06, len - 0.06, 0, 0, len / 2, assets.whiteTrimMat);
    }
    db.addBox(0.045, doorH - 0.06, len - 0.06, -side * 0.04, 0, len / 2, interiorMat);
    db.addBox(0.055, 0.06, Math.min(0.42, len * 0.5), -side * 0.065, -0.04, len * 0.48, seatMat);
    db.addBox(0.04, 0.038, 0.16, side * 0.048, doorH * 0.3, len * 0.78, assets.chromeMat);

    if (isFrontDoor) {
      db.addBox(0.15, 0.08, 0.11, side * 0.1, doorH * 0.48, 0.14, paintMat);
      db.addBox(0.11, 0.06, 0.01, side * 0.1, doorH * 0.48, 0.195, assets.mirrorGlassMat);
    }
    db.commitTo(pivot, false, true);

    if (spec.hasRoof) {
      // Upper window assembly tilted inward by tumbleAngle so it fits flush beneath roof rails!
      const glassLenSlope = Math.hypot(greenhouseH - 0.04, lowerCabinHalfW - upperRoofHalfW);
      const winFramePivot = new THREE.Group();
      winFramePivot.position.set(0, doorH * 0.5, len / 2);
      winFramePivot.rotation.z = side * tumbleAngle;

      // Trim front/rear window edges subtly on sloped windshield/C-pillar doors so zero corner protrudes
      const winW = len - (isFrontDoor ? 0.18 : 0.12);
      const glassMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, glassLenSlope, winW),
        windshieldMat
      );
      glassMesh.position.set(0, glassLenSlope * 0.5, isFrontDoor ? 0.06 : -0.02);
      glassMesh.renderOrder = 2;
      winFramePivot.add(glassMesh);

      const topFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, 0.04, winW + 0.02),
        assets.trimMat
      );
      topFrame.position.set(0, glassLenSlope, isFrontDoor ? 0.06 : -0.02);
      winFramePivot.add(topFrame);

      pivot.add(winFramePivot);
    }

    sprungBody.add(pivot);
    return pivot;
  };

  if (is4Door) {
    const frontLen = totalDoorOpening * 0.52 - 0.02;
    const rearHingeZ = doorFrontZ + totalDoorOpening * 0.52 + 0.02;
    const rearLen = totalDoorOpening * 0.48 - 0.02;

    frontLeftDoorPivot = buildDoor(-1, doorFrontZ, frontLen, true);
    const flA = new THREE.Object3D();
    flA.position.set(-W * 0.58, beltY - 0.1, doorFrontZ + frontLen * 0.5);
    sprungBody.add(flA);
    partAnchors.frontLeftDoor = flA;

    frontRightDoorPivot = buildDoor(1, doorFrontZ, frontLen, true);
    const frA = new THREE.Object3D();
    frA.position.set(W * 0.58, beltY - 0.1, doorFrontZ + frontLen * 0.5);
    sprungBody.add(frA);
    partAnchors.frontRightDoor = frA;

    rearLeftDoorPivot = buildDoor(-1, rearHingeZ, rearLen, false);
    const rlA = new THREE.Object3D();
    rlA.position.set(-W * 0.58, beltY - 0.1, rearHingeZ + rearLen * 0.5);
    sprungBody.add(rlA);
    partAnchors.rearLeftDoor = rlA;

    rearRightDoorPivot = buildDoor(1, rearHingeZ, rearLen, false);
    const rrA = new THREE.Object3D();
    rrA.position.set(W * 0.58, beltY - 0.1, rearHingeZ + rearLen * 0.5);
    sprungBody.add(rrA);
    partAnchors.rearRightDoor = rrA;
  } else {
    frontLeftDoorPivot = buildDoor(-1, doorFrontZ, totalDoorOpening, true);
    const flA = new THREE.Object3D();
    flA.position.set(-W * 0.58, beltY - 0.1, doorFrontZ + totalDoorOpening * 0.5);
    sprungBody.add(flA);
    partAnchors.frontLeftDoor = flA;

    frontRightDoorPivot = buildDoor(1, doorFrontZ, totalDoorOpening, true);
    const frA = new THREE.Object3D();
    frA.position.set(W * 0.58, beltY - 0.1, doorFrontZ + totalDoorOpening * 0.5);
    sprungBody.add(frA);
    partAnchors.frontRightDoor = frA;
  }

  // --- OPENABLE TRUNK / HATCH / PICKUP TAILGATE ---
  trunkPivot = new THREE.Group();
  trunkPivot.position.set(
    0,
    isSUV || isHatch ? roofY - 0.05 : isPickup ? sillY + 0.28 : beltY,
    trunkStartZ
  );
  const wsHeight = roofY - beltY;
  const trunkLid = new THREE.Mesh(
    new THREE.BoxGeometry(
      W - 0.34,
      isPickup ? beltY - sillY - 0.22 : 0.075,
      isSUV || isHatch ? Math.hypot(wsHeight, trunkLen) : isPickup ? 0.12 : trunkLen
    ),
    paintMat
  );
  if (isSUV || isHatch) {
    const hatchTilt = Math.atan2(trunkLen, wsHeight);
    trunkLid.rotation.x = -Math.PI / 2 + hatchTilt;
    trunkLid.position.set(0, -wsHeight / 2, trunkLen / 2);
  } else if (isPickup) {
    trunkLid.position.set(0, (beltY - sillY) * 0.4, 0.08);
  } else {
    trunkLid.position.set(0, 0, trunkLen / 2);
  }
  trunkLid.castShadow = true;
  trunkPivot.add(trunkLid);

  if (isSUV) {
    const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16), assets.tireMat);
    spareTire.rotation.x = Math.PI / 2;
    spareTire.position.set(0, -wsHeight * 0.65, trunkLen + 0.14);
    const spareCover = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.26, 14), paintMat);
    spareCover.rotation.x = Math.PI / 2;
    spareCover.position.copy(spareTire.position);
    trunkPivot.add(spareTire, spareCover);
  }
  sprungBody.add(trunkPivot);

  const trunkAnchor = new THREE.Object3D();
  trunkAnchor.position.set(0, beltY, L / 2 + 0.2);
  sprungBody.add(trunkAnchor);
  partAnchors.trunk = trunkAnchor;

  return {
    root,
    sprungBody,
    steeringWheel,
    propeller: null,
    wheels,
    hoodPivot,
    frontLeftDoorPivot,
    frontRightDoorPivot,
    rearLeftDoorPivot,
    rearRightDoorPivot,
    trunkPivot,
    frontBumperMesh,
    rearBumperMesh,
    windshieldMat,
    paintMat,
    originalPaintColor: paintColor,
    partAnchors,
    exhaustLocals,
    engineBayAnchor,
    headlightMat,
    taillightMat,
    leftSignalMat,
    rightSignalMat,
    policeRedMat,
    policeBlueMat,
    contactShadow: shadow,
  };
}
