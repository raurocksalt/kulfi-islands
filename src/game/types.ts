import type * as THREE from 'three';

export type VehicleKind =
  | 'bugatti_bolide'
  | 'benz'
  | 'bgm'
  | 'rolls'
  | 'sedan'
  | 'suv'
  | 'hatchback'
  | 'convertible'
  | 'supercar'
  | 'porsche'
  | 'muscle'
  | 'pickup'
  | 'taxi'
  | 'ambulance'
  | 'firetruck'
  | 'garbage'
  | 'bus'
  | 'truck'
  | 'police'
  | 'motorbike'
  | 'bicycle'
  | 'plane'
  | 'speedboat'
  | 'yacht';

export type VehiclePartKey =
  | 'hood'
  | 'frontLeftDoor'
  | 'frontRightDoor'
  | 'rearLeftDoor'
  | 'rearRightDoor'
  | 'trunk';

export type WeaponId = 'fists' | 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'rpg';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  damage: number;
  fireRateMs: number;
  pellets: number;
  spread: number;
  range: number;
  auto: boolean;
}

export type TimeMode = 'cycle' | 'day' | 'night';

export type HairstyleId = 'fade' | 'pompadour' | 'mohawk' | 'long' | 'buzz' | 'frosted';
export type OutfitId = 'miami_vice' | 'kulfi_floral' | 'gold_track' | 'tuxedo' | 'beach_tank' | 'neon_racer';

export type MobileControlMode = 'auto' | 'on' | 'off';

export interface GameSettings {
  rainEnabled: boolean;
  timeMode: TimeMode;
  mobileControls: MobileControlMode;
}

export interface VehicleSpec {
  kind: VehicleKind;
  name: string;
  brand: string;
  category:
    | 'hypercar'
    | 'luxury'
    | 'sports'
    | 'muscle'
    | 'sedan'
    | 'suv'
    | 'hatchback'
    | 'convertible'
    | 'pickup'
    | 'service'
    | 'heavy'
    | 'two-wheel'
    | 'police'
    | 'aircraft'
    | 'watercraft';
  maxSpeed: number;
  accel: number;
  brake: number;
  turnSpeed: number;
  mass: number;
  length: number;
  width: number;
  height: number;
  maxHp: number;
  hasEngine: boolean;
  hasDoors: boolean;
  doorCount: 0 | 2 | 4;
  hasHood: boolean;
  hasTrunk: boolean;
  hasRoof: boolean;
  fuelCapacity: number;
  fuelBurnRate: number;
  driverSeatLocal: [number, number, number];
  firstPersonEyeLocal: [number, number, number];
  exitOffsetLocal: [number, number, number];
}

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
  minY?: number;
}

export interface BuildingFootprint {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  style:
    | 'skyscraper'
    | 'artdeco'
    | 'residential'
    | 'fuel'
    | 'parking'
    | 'workshop'
    | 'home'
    | 'restaurant'
    | 'bank'
    | 'barber'
    | 'airport'
    | 'harbor'
    | 'hospital'
    | 'police_station'
    | 'firestation'
    | 'park'
    | 'suburb';
}

export interface FuelStationInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  martPos: { x: number; z: number };
}

export interface WorkshopInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
}

export interface ParkingLotInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  w: number;
  d: number;
}

export interface FoodShopInfo {
  id: string;
  name: string;
  specialty: string;
  x: number;
  z: number;
  counterPos: { x: number; z: number };
  color: string;
}

export interface FoodItemDef {
  id: string;
  name: string;
  price: number;
  heal: number;
  desc: string;
}

export interface BankInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  vaultPos: { x: number; z: number };
}

export interface BarberInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  chairPos: { x: number; z: number };
}

export interface HospitalInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  doorPos: { x: number; z: number };
  healPos: { x: number; z: number };
}

export interface PoliceStationInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  doorPos: { x: number; z: number };
  deskPos: { x: number; z: number };
}

export interface ParkInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
}

export interface HomeInfo {
  name: string;
  x: number;
  z: number;
  doorPos: { x: number; z: number };
  sofaPos: { x: number; z: number; yaw: number };
  bedPos: { x: number; z: number; yaw: number };
  wardrobePos: { x: number; z: number };
  spawnDriveway: { x: number; z: number; yaw: number };
}

export interface AirportInfo {
  name: string;
  x: number;
  z: number;
  runwayStart: { x: number; z: number };
  runwayEnd: { x: number; z: number };
}

export interface HarborInfo {
  name: string;
  x: number;
  z: number;
}

export interface BreakablePole {
  id: string;
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  knocked: boolean;
  fallTimer: number;
  fallDirX: number;
  fallDirZ: number;
}

export interface CityMapData {
  worldMin: number;
  worldMax: number;
  islandContour: Array<[number, number]>;
  cityContour: Array<[number, number]>;
  eastIslandContour: Array<[number, number]>;
  secondCityContour: Array<[number, number]>;
  secondCityCenter: { x: number; z: number };
  countrysideHighway: Array<[number, number]>;
  coastalRoadLoop: Array<[number, number]>;
  curvedBoulevards: Array<Array<[number, number]>>;
  bridges: Array<{ x1: number; z1: number; x2: number; z2: number; width: number }>;
  tunnel: { x1: number; x2: number; z: number; width: number };
  mountain: { x: number; z: number; radius: number; height: number };
  avenuesX: number[];
  streetsZ: number[];
  roadWidth: number;
  buildings: BuildingFootprint[];
  fuelStations: FuelStationInfo[];
  workshops: WorkshopInfo[];
  parkingLots: ParkingLotInfo[];
  restaurants: FoodShopInfo[];
  banks: BankInfo[];
  barbers: BarberInfo[];
  hospitals: HospitalInfo[];
  policeStations: PoliceStationInfo[];
  parks: ParkInfo[];
  airport: AirportInfo;
  harbor: HarborInfo;
  home: HomeInfo;
}

export interface MinimapEntity {
  x: number;
  z: number;
  type:
    | 'vehicle'
    | 'police'
    | 'plane'
    | 'boat'
    | 'firetruck'
    | 'bolide'
    | 'npc'
    | 'fuel'
    | 'workshop'
    | 'home'
    | 'restaurant'
    | 'bank'
    | 'barber'
    | 'hospital'
    | 'police_station'
    | 'park'
    | 'mission';
  heading?: number;
  label?: string;
}

export interface NearbyPartPrompt {
  vehicleId: string;
  vehicleName: string;
  part: VehiclePartKey;
  label: string;
  isOpen: boolean;
}

export interface AimTargetHud {
  x: number;
  y: number;
  label: string;
  dist: number;
  isPolice: boolean;
}

export type MissionId =
  | 'kiefer_bolide'
  | 'stamo_convoy'
  | 'joy_runway'
  | 'heist_trio'
  | 'joy_race'
  | 'stamo_fire'
  | 'kiefer_smuggler'
  | 'joy_palma_express';

export interface MissionDef {
  id: MissionId;
  giver: 'Kiefer' | 'Stamo' | 'Joybeansoup';
  title: string;
  summary: string;
  reward: number;
  giverPos: { x: number; z: number };
  giverColor: string;
}

export interface ActiveMissionHud {
  id: MissionId;
  giver: 'Kiefer' | 'Stamo' | 'Joybeansoup';
  title: string;
  objective: string;
  dialogue: string | null;
  progressText: string;
  timerSec: number | null;
  reward: number;
}

export interface TaxiJobHud {
  phase: 'pickup' | 'dropoff';
  passengerName: string;
  targetLabel: string;
  fareReward: number;
  distanceM: number;
}

export type ShopPromptKind =
  | { type: 'restaurant'; id: string; name: string }
  | { type: 'mart'; id: string; name: string; cooldown: number }
  | { type: 'bank'; id: string; name: string; cooldown: number }
  | { type: 'barber'; id: string; name: string }
  | { type: 'wardrobe'; name: string }
  | { type: 'hospital'; id: string; name: string }
  | { type: 'police_station'; id: string; name: string };

export interface HudSnapshot {
  health: number;
  maxHealth: number;
  cash: number;
  wantedLevel: number;
  wantedHeat: number;
  isFirstPerson: boolean;
  isPointerLocked: boolean;
  isSwimming: boolean;
  isFlying: boolean;
  isWatercraft: boolean;
  isTaxi: boolean;
  taxiJob: TaxiJobHud | null;
  altitude: number;
  isAiming: boolean;
  aimTarget: AimTargetHud | null;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  hairstyle: HairstyleId;
  outfit: OutfitId;
  inVehicle: boolean;
  vehicleId: string | null;
  vehicleName: string;
  vehicleBrand: string;
  vehicleCategory: string;
  vehicleHp: number;
  vehicleMaxHp: number;
  vehicleWrecked: boolean;
  isDrifting: boolean;
  speedKmh: number;
  rpmRatio: number;
  engineOn: boolean;
  hasEngine: boolean;
  headlightsOn: boolean;
  leftSignalOn: boolean;
  rightSignalOn: boolean;
  hazardsOn: boolean;
  fuel: number;
  alarmActive: boolean;
  nearVehicleId: string | null;
  nearVehicleName: string | null;
  nearVehicleHasAlarm: boolean;
  nearPartPrompt: NearbyPartPrompt | null;
  nearFuelStation: FuelStationInfo | null;
  nearWorkshop: WorkshopInfo | null;
  nearHomePrompt: 'door' | 'sofa' | 'bed' | 'wardrobe' | null;
  nearShopPrompt: ShopPromptKind | null;
  nearMissionGiver: MissionDef | null;
  activeMission: ActiveMissionHud | null;
  completedMissions: MissionId[];
  homeDoorOpen: boolean;
  homeState: 'none' | 'sitting' | 'sleeping';
  isRefueling: boolean;
  isRepairing: boolean;
  robberyProgress: number | null;
  vehicleParts: Record<VehiclePartKey, boolean>;
  availableParts: VehiclePartKey[];
  equippedWeapon: WeaponId;
  settings: GameSettings;
  timeOfDayHours: number;
  waypoint: { x: number; z: number; label: string } | null;
  waypointDistance: number | null;
  minimapEntities: MinimapEntity[];
  statusToast: string | null;
  isDead: boolean;
  wastedReason: string | null;
  audioMuted: boolean;
}
