import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GameAudioEngine } from './audio';
import {
  animateCharacterRig,
  createCharacterRig,
  HAIRSTYLE_DEFS,
  setCharacterFirstPerson,
  setCharacterHairstyle,
  setCharacterOutfit,
  setCharacterWeapon,
  type CharacterAnimState,
  type CharacterRig,
} from './character';
import {
  AIRPORT_INFO,
  AVENUES_X,
  BANKS,
  BARBERS,
  buildMiamiCity,
  FIRE_STATION_POS,
  FUEL_STATIONS,
  getCoastalRoadRadius,
  getParkingStalls,
  getTerrainHeight,
  HARBOR_INFO,
  HOME_INFO,
  HOSPITAL_SPAWN,
  HOSPITALS,
  PALMA_MARINA_POS,
  PARKS,
  POLICE_STATIONS,
  RAU_SPAWN,
  RESTAURANTS,
  SECOND_CITY_CENTER,
  STREETS_Z,
  WATER_LEVEL,
  WORKSHOPS,
  WORLD_MAX,
  WORLD_MIN,
} from './city';
import {
  BANK_ROBBERY_PAYOUT,
  BOAT_SMUGGLE_GATES,
  FOOD_MENU,
  getMissionDef,
  HOSPITAL_HEAL_COST,
  MART_ROBBERY_PAYOUT,
  MISSION_DEFS,
  PALMA_HIGHWAY_CHECKPOINTS,
  PARK_RIVAL_VEHICLES,
  POLICE_BAIL_PER_STAR,
  RACE_CHECKPOINTS,
  REFUEL_COST,
  REPAIR_COST,
  SKY_RING_TARGETS,
  TAXI_LOCATIONS,
  TUNNEL_RIVAL_SPAWNS,
} from './missions';
import { createProceduralTextures, type ProceduralTextures } from './textures';
import type {
  AABB,
  ActiveMissionHud,
  AimTargetHud,
  BreakablePole,
  CityMapData,
  FuelStationInfo,
  GameSettings,
  HairstyleId,
  HudSnapshot,
  MinimapEntity,
  MissionDef,
  MissionId,
  NearbyPartPrompt,
  OutfitId,
  ShopPromptKind,
  TaxiJobHud,
  VehicleKind,
  VehiclePartKey,
  WeaponDef,
  WeaponId,
  WorkshopInfo,
} from './types';
import {
  createVehicleAssetCache,
  createVehicleRig,
  VEHICLE_SPECS,
  type VehicleAssetCache,
  type VehicleRig,
} from './vehicles';

export const WEAPON_DEFS: WeaponDef[] = [
  { id: 'fists', name: 'Fists', damage: 25, fireRateMs: 300, pellets: 1, spread: 0, range: 2.5, auto: false },
  { id: 'pistol', name: '9mm Tactical', damage: 30, fireRateMs: 250, pellets: 1, spread: 0.008, range: 80, auto: false },
  { id: 'smg', name: 'MP5 Vector', damage: 18, fireRateMs: 95, pellets: 1, spread: 0.022, range: 70, auto: true },
  { id: 'shotgun', name: 'Combat 12G', damage: 24, fireRateMs: 650, pellets: 6, spread: 0.075, range: 45, auto: false },
  { id: 'rifle', name: 'M4 Carbine', damage: 28, fireRateMs: 115, pellets: 1, spread: 0.012, range: 100, auto: true },
  { id: 'rpg', name: 'RPG-7 Launcher', damage: 160, fireRateMs: 1050, pellets: 1, spread: 0.003, range: 125, auto: false },
];

interface VehicleEntity {
  id: string;
  kind: VehicleKind;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  vy: number;
  pitch: number;
  roll: number;
  yaw: number;
  velX: number;
  velZ: number;
  speed: number;
  throttleRamp: number;
  steerAngle: number;
  isDrifting: boolean;
  hp: number;
  maxHp: number;
  isWrecked: boolean;
  fuel: number;
  engineOn: boolean;
  headlightsOn: boolean;
  leftSignalOn: boolean;
  rightSignalOn: boolean;
  hazardsOn: boolean;
  isParkedOwnedByNPC: boolean;
  alarmTimer: number;
  partsOpen: Record<VehiclePartKey, boolean>;
  partsProgress: Record<VehiclePartKey, number>;
  occupantNpcId: string | null;
  suspPitch: number;
  suspPitchVel: number;
  suspRoll: number;
  suspRollVel: number;
  suspHeave: number;
  suspHeaveVel: number;
  exhaustAccum: number;
  damageSmokeAccum: number;
  isPolice: boolean;
  aiMode: 'grid' | 'coastal' | 'none';
  aiAxis: 'x' | 'z';
  aiDir: 1 | -1;
  aiRoadCoord: number;
  aiCoastalIdx: number;
  aiLastTurnIntersection: string;
  aiStuckTimer: number;
  aiReverseTimer: number;
}

interface NpcEntity {
  id: string;
  rig: CharacterRig;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  isPolice: boolean;
  isRival?: boolean;
  isAlly?: boolean;
  isNamedGiver?: 'Kiefer' | 'Stamo' | 'Joybeansoup';
  homePos?: { x: number; z: number };
  hostile: boolean;
  downedTimer: number;
  walkPhase: number;
  punchTimer: number;
  attackCooldown: number;
  inVehicleId: string | null;
  patrolAxis: 'x' | 'z';
  patrolDir: 1 | -1;
  patrolSpeed: number;
}

interface TaxiJobState {
  phase: 'pickup' | 'dropoff';
  passengerName: string;
  pickupIdx: number;
  dropoffIdx: number;
  targetX: number;
  targetZ: number;
  targetLabel: string;
  fareReward: number;
}

interface SmokeParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  color: THREE.Color;
}

interface RocketProjectile {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
}

interface BulletTracer {
  line: THREE.Line;
  age: number;
}

interface VehicleTransition {
  type: 'enter' | 'exit';
  vehId: string;
  progress: number;
  duration: number;
  startX: number;
  startY: number;
  startZ: number;
  endX: number;
  endY: number;
  endZ: number;
}

interface LockedAimCandidate {
  kind: 'npc' | 'vehicle';
  id: string;
  worldPos: THREE.Vector3;
  screenX: number;
  screenY: number;
  dist: number;
  label: string;
  isPolice: boolean;
}

interface SavedState {
  cash: number;
  hairstyle: HairstyleId;
  outfit: OutfitId;
  completedMissions: MissionId[];
}

const SAVE_STORAGE_KEY = 'kulfi_sim_save_v1';

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _dayColor = new THREE.Color(0x87ceeb);
const _sunsetColor = new THREE.Color(0xfb923c);
const _nightColor = new THREE.Color(0x060b18);
const _rainSkyColor = new THREE.Color(0x475569);
const _skyTemp = new THREE.Color();
const _fogTemp = new THREE.Color();

const PART_LABELS: Record<VehiclePartKey, string> = {
  hood: 'Hood',
  frontLeftDoor: 'Front L Door',
  frontRightDoor: 'Front R Door',
  rearLeftDoor: 'Rear L Door',
  rearRightDoor: 'Rear R Door',
  trunk: 'Trunk',
};

const ALL_PART_KEYS: VehiclePartKey[] = [
  'hood',
  'frontLeftDoor',
  'frontRightDoor',
  'rearLeftDoor',
  'rearRightDoor',
  'trunk',
];

const MAX_PARTICLES = 220;
const RAIN_COUNT = 340;

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onToggleMap: () => void;
  onToggleSettings: () => void;
  onToggleWeaponWheel: () => void;
  onToggleMissions: () => void;
  onOpenShopModal: (kind: 'restaurant' | 'barber' | 'wardrobe', info: { id: string; name: string }) => void;
  onReady?: () => void;
}

export class MiamiOpenWorldEngine {
  private container: HTMLElement;
  private cb: EngineCallbacks;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private starsPoints!: THREE.Points;
  private textures!: ProceduralTextures;
  private vehicleAssets!: VehicleAssetCache;
  private audio = new GameAudioEngine();
  private isSoftwareGl = false;

  private mapData!: CityMapData;
  private colliders: AABB[] = [];
  private breakablePoles: BreakablePole[] = [];
  private homeDoorPivot!: THREE.Group;
  private homeDoorCollider!: AABB;
  private homeDoorOpen = false;
  private homeDoorProgress = 0;
  private homeState: 'none' | 'sitting' | 'sleeping' = 'none';
  private sleepTimer = 0;
  private nearHomePrompt: 'door' | 'sofa' | 'bed' | 'wardrobe' | null = null;
  private nearShopPrompt: ShopPromptKind | null = null;
  private updateOcean: (t: number) => void = () => {};
  private setCityNightIntensity: (nightFactor: number) => void = () => {};

  // Player (Rau) & Persistent Cash/Style
  private rau!: CharacterRig;
  private playerX = RAU_SPAWN.x;
  private playerY = 0;
  private playerVy = 0;
  private playerZ = RAU_SPAWN.z;
  private playerYaw = -Math.PI / 2;
  private playerHealth = 100;
  private cash = 500;
  private hairstyle: HairstyleId = 'fade';
  private outfit: OutfitId = 'miami_vice';
  private completedMissions: MissionId[] = [];
  private playerWalkPhase = 0;
  private playerPunchTimer = 0;
  private isGrounded = true;
  private isSwimming = false;
  private isFlying = false;
  private isDead = false;
  private wastedReason: string | null = null;

  // Robberies & Shops
  private storeCooldowns = new Map<string, number>();
  private activeRobbery: { kind: 'mart' | 'bank'; id: string; name: string; progress: number; duration: number } | null = null;
  private refuelPaidSession = false;
  private repairPaidSession = false;

  // Missions & Taxi Jobs
  private activeMission: {
    id: MissionId;
    step: number;
    timerSec: number | null;
    dialogue: string | null;
    dialogueTimer: number;
    heistRobbed: boolean;
  } | null = null;
  private taxiJob: TaxiJobState | null = null;
  private nearMissionGiver: MissionDef | null = null;
  private missionGateMesh!: THREE.Mesh;
  private copReinforceTimer = 0;

  // Weapons, Aimbot & Combat
  private equippedWeapon: WeaponId = 'fists';
  private lastShotMs = 0;
  private lastHornMs = 0;
  private muzzleFlashTimer = 0;
  private lockedAimTarget: LockedAimCandidate | null = null;
  private isAimingAds = false;
  private rockets: RocketProjectile[] = [];
  private tracers: BulletTracer[] = [];

  // Weather & Day/Night
  private settings: GameSettings = { rainEnabled: false, timeMode: 'cycle', mobileControls: 'auto' };
  private timeOfDayHours = 12.5;
  private rainMesh!: THREE.InstancedMesh;
  private rainDrops: Array<{ x: number; y: number; z: number; spd: number }> = [];

  // Camera
  private camYaw = Math.PI / 2;
  private camPitch = -0.22;
  private camPos = new THREE.Vector3(RAU_SPAWN.x + 6, 3.5, RAU_SPAWN.z);
  private camZoomFoot = 5.4;
  private camZoomVehicle = 8.4;
  private camShake = 0;
  private isFirstPerson = false;
  private isPointerLocked = false;
  private isDraggingLook = false;
  private isMouseDown = false;
  private isUiModalOpen = false;

  // Virtual Mobile Touch Controls
  private virtualMoveX = 0;
  private virtualMoveY = 0;
  private virtualSprint = false;
  private virtualBrake = false;
  private virtualFire = false;

  // Vehicles & NPCs
  private vehicles: VehicleEntity[] = [];
  private npcs: NpcEntity[] = [];
  private activeVehicleId: string | null = null;
  private vehicleTransition: VehicleTransition | null = null;
  private headlightSpotL!: THREE.SpotLight;
  private headlightSpotR!: THREE.SpotLight;

  // Particles
  private particleMesh!: THREE.InstancedMesh;
  private particles: SmokeParticle[] = [];
  private particleCursor = 0;
  private shockwaveMesh!: THREE.Mesh;
  private shockwaveTimer = 0;

  // Wanted / Police
  private wantedLevel = 0;
  private wantedHeat = 0;
  private wantedDecayTimer = 0;

  // Waypoint
  private waypoint: { x: number; z: number; label: string } | null = null;
  private navArrows: THREE.Mesh[] = [];
  private waypointBeacon!: THREE.Group;

  // Hit sparks
  private hitSparkGroup!: THREE.Group;
  private hitSparkTimer = 0;

  // Loop & Input
  private keys: Record<string, boolean> = {};
  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private lastHudEmit = 0;
  private statusToast: string | null = null;
  private statusToastTimer = 0;
  private isRefueling = false;
  private refuelTickAccum = 0;
  private isRepairing = false;
  private repairTickAccum = 0;
  private nearPartPrompt: NearbyPartPrompt | null = null;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.cb = callbacks;
    this.loadSavedState();
    this.init();
  }

  private loadSavedState() {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedState>;
      if (typeof parsed.cash === 'number' && Number.isFinite(parsed.cash)) {
        this.cash = Math.max(0, Math.round(parsed.cash));
      }
      if (parsed.hairstyle) this.hairstyle = parsed.hairstyle;
      if (parsed.outfit) this.outfit = parsed.outfit;
      if (Array.isArray(parsed.completedMissions)) {
        this.completedMissions = parsed.completedMissions;
      }
    } catch {
      // Ignore invalid save data
    }
  }

  private saveProgress() {
    try {
      const data: SavedState = {
        cash: Math.round(this.cash),
        hairstyle: this.hairstyle,
        outfit: this.outfit,
        completedMissions: this.completedMissions,
      };
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
  }

  private detectSoftwareGl(): boolean {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  }

  private init() {
    this.isSoftwareGl = this.detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      this.container.clientWidth || window.innerWidth,
      this.container.clientHeight || window.innerHeight
    );

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.FogExp2(0x9edaf2, 0.0012);

    this.camera = new THREE.PerspectiveCamera(
      68,
      (this.container.clientWidth || window.innerWidth) /
        (this.container.clientHeight || window.innerHeight),
      0.1,
      1450
    );

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xbbe9ff, 0x5c5346, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4d6, 1.8);
    this.sunLight.position.set(120, 150, 80);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    const d = 65;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 15;
    this.sunLight.shadow.camera.far = 360;
    this.sunLight.shadow.bias = -0.0006;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.headlightSpotL = new THREE.SpotLight(0xfffbeb, 0, 65, Math.PI / 5, 0.45, 1.3);
    this.headlightSpotR = new THREE.SpotLight(0xfffbeb, 0, 65, Math.PI / 5, 0.45, 1.3);
    this.scene.add(this.headlightSpotL, this.headlightSpotL.target);
    this.scene.add(this.headlightSpotR, this.headlightSpotR.target);

    this.initSkyStars();
    this.initRainSystem();

    this.textures = createProceduralTextures(this.renderer);
    this.vehicleAssets = createVehicleAssetCache(
      this.textures.dashboardGauges,
      this.textures.infotainmentScreen,
      this.textures.contactShadow
    );

    const city = buildMiamiCity(this.scene, this.textures, this.isSoftwareGl);
    this.mapData = city.mapData;
    this.colliders = city.colliders;
    this.breakablePoles = city.breakablePoles;
    this.homeDoorPivot = city.homeDoorPivot;
    this.homeDoorCollider = city.homeDoorCollider;
    this.updateOcean = city.updateOcean;
    this.setCityNightIntensity = city.setNightIntensity;

    // Player Character: Rau
    this.rau = createCharacterRig(
      {
        shirtColor: 0x0f172a,
        pantsColor: 0x1e293b,
        skinColor: 0xd99b66,
        hairColor: 0x111827,
        shoeColor: 0xf8fafc,
        isRau: true,
      },
      this.textures.contactShadow
    );
    setCharacterHairstyle(this.rau, this.hairstyle);
    setCharacterOutfit(this.rau, this.outfit);
    this.rau.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.scene.add(this.rau.root);

    this.initParticlePool();
    this.spawnInitialWorldEntities();
    this.createNavigationVisuals();

    // Glowing Sky/Race Mission Gate Ring
    this.missionGateMesh = new THREE.Mesh(
      new THREE.TorusGeometry(6.5, 0.42, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 })
    );
    this.missionGateMesh.visible = false;
    this.scene.add(this.missionGateMesh);

    this.hitSparkGroup = new THREE.Group();
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), sparkMat);
      s.position.set(Math.cos(i * 1.2) * 0.24, Math.sin(i * 1.2) * 0.24, 0);
      this.hitSparkGroup.add(s);
    }
    this.hitSparkGroup.visible = false;
    this.scene.add(this.hitSparkGroup);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.showToast('Welcome to Kulfi Simulator! Talk to Kiefer outside or explore the island.');
    this.emitHud(true);
    this.cb.onReady?.();
    this.startLoop();
  }

  private initSkyStars() {
    const count = 350;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.15 + Math.random() * 0.85);
      const r = 740;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.starsPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0xf8fafc, size: 2.4, transparent: true, opacity: 0 })
    );
    this.scene.add(this.starsPoints);
  }

  private initRainSystem() {
    const geo = new THREE.BoxGeometry(0.025, 1.15, 0.025);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.rainMesh = new THREE.InstancedMesh(geo, mat, RAIN_COUNT);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.visible = false;
    for (let i = 0; i < RAIN_COUNT; i++) {
      this.rainDrops.push({
        x: (Math.random() - 0.5) * 60,
        y: Math.random() * 28,
        z: (Math.random() - 0.5) * 60,
        spd: 24 + Math.random() * 8,
      });
    }
    this.scene.add(this.rainMesh);
  }

  private initParticlePool() {
    const geo = new THREE.IcosahedronGeometry(0.32, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    this.particleMesh = new THREE.InstancedMesh(geo, mat, MAX_PARTICLES);
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(MAX_PARTICLES * 3),
      3
    );

    const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        maxAge: 1,
        startScale: 0.2,
        endScale: 0.8,
        color: new THREE.Color(0xcbd5e1),
      });
      this.particleMesh.setMatrixAt(i, zeroMat);
      this.particleMesh.setColorAt(i, new THREE.Color(0xcbd5e1));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    this.particleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.particleMesh);

    this.shockwaveMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    this.shockwaveMesh.visible = false;
    this.scene.add(this.shockwaveMesh);
  }

  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxAge: number,
    startScale: number,
    endScale: number,
    hexColor: number
  ) {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.age = 0;
    p.maxAge = maxAge;
    p.startScale = startScale;
    p.endScale = endScale;
    p.color.setHex(hexColor);
  }

  private createNavigationVisuals() {
    this.waypointBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.4, 48, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 24;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.5, 20),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.15;
    this.waypointBeacon.add(beam, ring);
    this.waypointBeacon.visible = false;
    this.scene.add(this.waypointBeacon);

    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 0.85);
    arrowShape.lineTo(0.65, -0.45);
    arrowShape.lineTo(0.24, -0.45);
    arrowShape.lineTo(0, 0.12);
    arrowShape.lineTo(-0.24, -0.45);
    arrowShape.lineTo(-0.65, -0.45);
    arrowShape.closePath();

    const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, { depth: 0.14, bevelEnabled: false });
    arrowGeo.rotateX(-Math.PI / 2);

    const arrowMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.9,
    });

    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(arrowGeo, arrowMat);
      m.visible = false;
      this.scene.add(m);
      this.navArrows.push(m);
    }
  }

  private spawnVehicle(
    id: string,
    kind: VehicleKind,
    color: number,
    x: number,
    z: number,
    yaw: number,
    isParkedOwnedByNPC: boolean,
    aiMode: 'grid' | 'coastal' | 'none' = 'grid',
    aiAxis: 'x' | 'z' = 'z',
    aiDir: 1 | -1 = 1,
    aiRoadCoord = 0,
    aiCoastalIdx = 0
  ): VehicleEntity {
    const spec = VEHICLE_SPECS[kind];
    const rig = createVehicleRig(kind, color, this.vehicleAssets);
    const groundY = Math.max(WATER_LEVEL - 1.2, getTerrainHeight(x, z));
    rig.root.position.set(x, groundY, z);
    rig.root.rotation.y = yaw;
    this.scene.add(rig.root);

    const entity: VehicleEntity = {
      id,
      kind,
      rig,
      x,
      y: groundY,
      z,
      vy: 0,
      pitch: 0,
      roll: 0,
      yaw,
      velX: 0,
      velZ: 0,
      speed: 0,
      throttleRamp: 0,
      steerAngle: 0,
      isDrifting: false,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      isWrecked: false,
      fuel: 75 + Math.random() * 24,
      engineOn: !isParkedOwnedByNPC && kind !== 'bicycle' && kind !== 'plane',
      headlightsOn: false,
      leftSignalOn: false,
      rightSignalOn: false,
      hazardsOn: false,
      isParkedOwnedByNPC,
      alarmTimer: 0,
      partsOpen: {
        hood: false,
        frontLeftDoor: false,
        frontRightDoor: false,
        rearLeftDoor: false,
        rearRightDoor: false,
        trunk: false,
      },
      partsProgress: {
        hood: 0,
        frontLeftDoor: 0,
        frontRightDoor: 0,
        rearLeftDoor: 0,
        rearRightDoor: 0,
        trunk: 0,
      },
      occupantNpcId: null,
      suspPitch: 0,
      suspPitchVel: 0,
      suspRoll: 0,
      suspRollVel: 0,
      suspHeave: 0,
      suspHeaveVel: 0,
      exhaustAccum: 0,
      damageSmokeAccum: 0,
      isPolice: kind === 'police',
      aiMode,
      aiAxis,
      aiDir,
      aiRoadCoord,
      aiCoastalIdx,
      aiLastTurnIntersection: '',
      aiStuckTimer: 0,
      aiReverseTimer: 0,
    };
    this.vehicles.push(entity);
    return entity;
  }

  private spawnNpc(
    id: string,
    x: number,
    z: number,
    isPolice: boolean,
    inVehicleId: string | null = null,
    patrolAxis: 'x' | 'z' = 'z',
    opts?: {
      shirtColor?: number;
      pantsColor?: number;
      hairStyle?: HairstyleId;
      isRival?: boolean;
      isNamedGiver?: 'Kiefer' | 'Stamo' | 'Joybeansoup';
    }
  ): NpcEntity {
    const shirtPalette = [0xf43f5e, 0x10b981, 0xf59e0b, 0x3b82f6, 0xec4899, 0xf8fafc, 0x8b5cf6];
    const pantsPalette = [0x1e293b, 0x334155, 0x475569, 0x0f172a, 0x78350f];
    const skinPalette = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac];
    const hairPalette = [0x111827, 0x451a03, 0x92400e, 0x713f12];
    const hash = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);

    const [sx, sz] = inVehicleId ? [x, z] : this.resolveBuildingCollision(x, z, 0.55);

    const rig = createCharacterRig(
      isPolice
        ? {
            shirtColor: 0x1e3a8a,
            pantsColor: 0x0f172a,
            skinColor: skinPalette[hash % skinPalette.length],
            hairColor: 0x111827,
            shoeColor: 0x090d16,
            isPolice: true,
          }
        : {
            shirtColor: opts?.shirtColor ?? shirtPalette[hash % shirtPalette.length],
            pantsColor: opts?.pantsColor ?? pantsPalette[hash % pantsPalette.length],
            skinColor: skinPalette[hash % skinPalette.length],
            hairColor: hairPalette[hash % hairPalette.length],
            accentColor: opts?.isNamedGiver ? 0xfacc15 : undefined,
          },
      this.textures.contactShadow
    );
    if (opts?.hairStyle) setCharacterHairstyle(rig, opts.hairStyle);
    if (isPolice || opts?.isRival) setCharacterWeapon(rig, 'pistol');
    rig.root.position.set(sx, getTerrainHeight(sx, sz), sz);
    this.scene.add(rig.root);

    const npc: NpcEntity = {
      id,
      rig,
      x: sx,
      z: sz,
      yaw: 0,
      hp: isPolice ? 105 : opts?.isRival ? 90 : opts?.isNamedGiver ? 999 : 55,
      maxHp: isPolice ? 105 : opts?.isRival ? 90 : opts?.isNamedGiver ? 999 : 55,
      isPolice,
      isRival: opts?.isRival,
      isNamedGiver: opts?.isNamedGiver,
      homePos: opts?.isNamedGiver ? { x: sx, z: sz } : undefined,
      hostile: Boolean(opts?.isRival),
      downedTimer: 0,
      walkPhase: Math.random() * Math.PI * 2,
      punchTimer: 0,
      attackCooldown: 0,
      inVehicleId,
      patrolAxis,
      patrolDir: hash % 2 === 0 ? 1 : -1,
      patrolSpeed: opts?.isNamedGiver ? 0 : isPolice ? 3.2 : 2.3 + (hash % 3) * 0.35,
    };
    this.npcs.push(npc);
    return npc;
  }

  private spawnInitialWorldEntities() {
    // 1. Rau's Personal Car parked right in his Villa Driveway! (Zero theft alarm!)
    this.spawnVehicle(
      'rau_home_car',
      'benz',
      0x0f172a,
      HOME_INFO.spawnDriveway.x + 4,
      HOME_INFO.spawnDriveway.z - 5.5,
      HOME_INFO.spawnDriveway.yaw,
      false,
      'none'
    );

    // 1-of-1 SPECIAL CAR: Only ONE Bugatti Bolide W16 in the entire game!
    this.spawnVehicle(
      'vip_bolide',
      'bugatti_bolide',
      0x0284c7,
      65,
      -26,
      Math.PI / 2,
      true,
      'none'
    );

    // 3 Flyable Skyhawk 172 Planes at Kulfi International Airport!
    this.spawnVehicle(
      'plane_runway',
      'plane',
      0xf8fafc,
      AIRPORT_INFO.runwayStart.x + 18,
      AIRPORT_INFO.runwayStart.z,
      -Math.PI / 2,
      false,
      'none'
    );
    this.spawnVehicle('plane_hangar_1', 'plane', 0x38bdf8, 515, -56, Math.PI, false, 'none');
    this.spawnVehicle('plane_hangar_2', 'plane', 0xfacc15, 570, -56, Math.PI, false, 'none');

    // 2. Parked Vehicles & Bikes inside Parking Lots (Stealing triggers alarm!)
    const parkingFleet: Array<[VehicleKind, number]> = [
      ['muscle', 0xdc2626],
      ['pickup', 0x0f766e],
      ['benz', 0x18181b],
      ['bgm', 0x0284c7],
      ['rolls', 0xf8fafc],
      ['suv', 0x1e293b],
      ['convertible', 0xef4444],
      ['porsche', 0xfacc15],
      ['supercar', 0xdc2626],
      ['motorbike', 0xef4444],
      ['taxi', 0xfacc15],
      ['hatchback', 0x10b981],
      ['ambulance', 0xf8fafc],
      ['bicycle', 0x06b6d4],
    ];

    const stalls = getParkingStalls();
    stalls.forEach((stall, idx) => {
      if (idx % 3 === 2) return;
      const [kind, color] = parkingFleet[idx % parkingFleet.length];
      this.spawnVehicle(`parklot_${idx}`, kind, color, stall.x, stall.z, stall.yaw, true, 'none');
    });

    // Extra coastal boardwalk bikes ready to hop on near beaches!
    for (let b = 0; b < 6; b++) {
      const theta = (b / 6) * Math.PI * 2 + 0.3;
      const r = getCoastalRoadRadius(theta) + 12;
      const bx = Math.cos(theta) * r;
      const bz = Math.sin(theta) * r;
      this.spawnVehicle(
        `boardwalk_bike_${b}`,
        b % 2 === 0 ? 'motorbike' : 'bicycle',
        b % 2 === 0 ? 0xf97316 : 0x14b8a6,
        bx,
        bz,
        theta,
        false,
        'none'
      );
    }

    // 3. Smooth Traffic: Diverse Mix (NO Bugatti Bolide in traffic — only 1 Bolide in world!)
    const trafficKinds: Array<[VehicleKind, number]> = [
      ['sedan', 0x475569],
      ['taxi', 0xfacc15],
      ['muscle', 0xb91c1c],
      ['suv', 0x111827],
      ['pickup', 0x1d4ed8],
      ['motorbike', 0xdc2626],
      ['bgm', 0xf8fafc],
      ['benz', 0x0f172a],
      ['ambulance', 0xf8fafc],
      ['bicycle', 0x14b8a6],
      ['rolls', 0x334155],
      ['porsche', 0xfacc15],
      ['garbage', 0x15803d],
      ['supercar', 0xe11d48],
      ['convertible', 0xf43f5e],
      ['bus', 0x0284c7],
      ['truck', 0xe2e8f0],
      ['hatchback', 0x0ea5e9],
      ['police', 0x0f172a],
    ];

    let tIdx = 0;
    const coastalPts = this.mapData.coastalRoadLoop;
    for (let c = 0; c < 12; c++) {
      const idx = Math.floor((c / 12) * coastalPts.length);
      const nextIdx = (idx + 1) % coastalPts.length;
      const p = coastalPts[idx];
      const pNext = coastalPts[nextIdx];
      const yaw = Math.atan2(-(pNext[0] - p[0]), -(pNext[1] - p[1]));
      const [kind, color] = c % 4 === 0 ? (['police', 0x0f172a] as const) : trafficKinds[tIdx % trafficKinds.length];
      const vId = `traffic_${tIdx}`;
      const veh = this.spawnVehicle(vId, kind, color, p[0], p[1], yaw, false, 'coastal', 'z', 1, 0, nextIdx);
      const driver = this.spawnNpc(`driver_${tIdx}`, p[0], p[1], kind === 'police', vId);
      veh.occupantNpcId = driver.id;
      tIdx++;
    }

    for (let a = 0; a < AVENUES_X.length; a++) {
      const roadX = AVENUES_X[a];
      for (const zStart of [-145, 75]) {
        const dir: 1 | -1 = (a + Math.abs(zStart)) % 2 === 0 ? 1 : -1;
        const laneX = roadX + (dir === 1 ? -3.5 : 3.5);
        const yaw = dir === 1 ? Math.PI : 0;
        const [kind, color] = trafficKinds[tIdx % trafficKinds.length];
        const vId = `traffic_${tIdx}`;
        const veh = this.spawnVehicle(vId, kind, color, laneX, zStart, yaw, false, 'grid', 'z', dir, roadX);
        const driver = this.spawnNpc(`driver_${tIdx}`, laneX, zStart, kind === 'police', vId);
        veh.occupantNpcId = driver.id;
        tIdx++;
      }
    }

    for (let s = 0; s < STREETS_Z.length; s++) {
      const roadZ = STREETS_Z[s];
      const xStart = s % 2 === 0 ? -150 : 65;
      const dir: 1 | -1 = s % 2 === 0 ? 1 : -1;
      const laneZ = roadZ + (dir === 1 ? 3.5 : -3.5);
      const yaw = dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      const [kind, color] = s === 2 ? (['police', 0x0f172a] as const) : trafficKinds[tIdx % trafficKinds.length];
      const vId = `traffic_${tIdx}`;
      const veh = this.spawnVehicle(vId, kind, color, xStart, laneZ, yaw, false, 'grid', 'x', dir, roadZ);
      const driver = this.spawnNpc(`driver_${tIdx}`, xStart, laneZ, kind === 'police', vId);
      veh.occupantNpcId = driver.id;
      tIdx++;
    }

    // Firetruck at Station 7, Ambulance outside Kulfi General, Police cruiser at Precinct, Downtown Taxi
    this.spawnVehicle('station_firetruck', 'firetruck', 0xdc2626, FIRE_STATION_POS.x - 9, FIRE_STATION_POS.z - 8, 0, false, 'none');
    this.spawnVehicle('hospital_ambulance', 'ambulance', 0xf8fafc, -28, -142, Math.PI / 2, false, 'none');
    this.spawnVehicle('precinct_police', 'police', 0x0f172a, 258, 162, Math.PI, false, 'none');
    this.spawnVehicle('downtown_taxi', 'taxi', 0xfacc15, -32, -24, -Math.PI / 2, false, 'none');

    // Pilotable Speedboats & Luxury Yachts at Kulfi Harbor, Main South Pier, & Palma Valley Marina!
    this.spawnVehicle('harbor_speedboat_1', 'speedboat', 0xef4444, 534, 198, 0, false, 'none');
    this.spawnVehicle('harbor_speedboat_2', 'speedboat', 0x0284c7, 566, 198, 0, false, 'none');
    this.spawnVehicle('harbor_yacht', 'yacht', 0xf8fafc, 608, 205, -0.35, false, 'none');
    this.spawnVehicle('south_pier_boat', 'speedboat', 0x10b981, -45, 455, Math.PI, false, 'none');
    this.spawnVehicle('palma_marina_boat', 'speedboat', 0xf59e0b, PALMA_MARINA_POS.x, PALMA_MARINA_POS.z + 32, Math.PI, false, 'none');

    // Palma Valley Second City Vehicles & Citizens
    this.spawnVehicle('palma_taxi', 'taxi', 0xfacc15, SECOND_CITY_CENTER.x + 12, SECOND_CITY_CENTER.z + 18, Math.PI / 2, false, 'none');
    this.spawnVehicle('palma_supercar', 'supercar', 0xec4899, SECOND_CITY_CENTER.x - 24, SECOND_CITY_CENTER.z - 16, 0, true, 'none');
    this.spawnVehicle('palma_suv', 'suv', 0x0f172a, SECOND_CITY_CENTER.x + 28, SECOND_CITY_CENTER.z - 22, -Math.PI / 2, true, 'none');
    for (let p = 0; p < 12; p++) {
      const px = SECOND_CITY_CENTER.x - 55 + (p % 4) * 35;
      const pz = SECOND_CITY_CENTER.z - 55 + Math.floor(p / 4) * 45;
      this.spawnNpc(`palma_ped_${p}`, px, pz, p === 3 || p === 9, null, p % 2 === 0 ? 'x' : 'z');
    }

    // 4. Heavy Sidewalk Pedestrians (~76 Citizens across Sidewalks, Beaches, Park & Airport!)
    for (let i = 0; i < 76; i++) {
      if (i < 16) {
        const theta = (i / 16) * Math.PI * 2;
        const r = getCoastalRoadRadius(theta) + (i % 2 === 0 ? 14 : 25);
        this.spawnNpc(`ped_${i}`, Math.cos(theta) * r, Math.sin(theta) * r, false, null, i % 2 === 0 ? 'x' : 'z');
      } else if (i < 24) {
        const px = 490 + (i - 16) * 14;
        const pz = i % 2 === 0 ? 98 : -78;
        this.spawnNpc(`ped_${i}`, px, pz, false, null, 'x');
      } else if (i < 30) {
        // Strollers inside Kulfi Central Park
        const ang = ((i - 24) / 6) * Math.PI * 2;
        this.spawnNpc(`ped_${i}`, PARKS[0].x + Math.cos(ang) * 16, PARKS[0].z + Math.sin(ang) * 16, false, null, i % 2 === 0 ? 'x' : 'z');
      } else {
        const useAx = i % 2 === 0;
        const roadCoord = useAx ? AVENUES_X[i % AVENUES_X.length] : STREETS_Z[i % STREETS_Z.length];
        const offset = i % 4 < 2 ? 9.2 : -9.2;
        const span = -230 + ((i * 31) % 460);
        const px = useAx ? roadCoord + offset : span;
        const pz = useAx ? span : roadCoord + offset;
        this.spawnNpc(`ped_${i}`, px, pz, false, null, useAx ? 'z' : 'x');
      }
    }

    // 5. Plenty of Foot Patrol Cops (14 Officers across city!)
    for (let i = 0; i < 14; i++) {
      const cx = i < 10 ? AVENUES_X[i % AVENUES_X.length] + (i % 2 === 0 ? 9.2 : -9.2) : 490 + (i - 10) * 35;
      const cz = i < 10 ? -200 + (i % 5) * 95 : i % 2 === 0 ? -72 : 102;
      this.spawnNpc(`cop_foot_${i}`, cx, cz, true, null, 'z');
    }

    // 6. Named Story Characters: Kiefer, Stamo, Joybeansoup
    this.spawnNpc('named_kiefer', MISSION_DEFS[0].giverPos.x, MISSION_DEFS[0].giverPos.z, false, null, 'z', {
      shirtColor: 0xf59e0b,
      pantsColor: 0x0f172a,
      hairStyle: 'pompadour',
      isNamedGiver: 'Kiefer',
    });
    this.spawnNpc('named_stamo', MISSION_DEFS[1].giverPos.x, MISSION_DEFS[1].giverPos.z, false, null, 'z', {
      shirtColor: 0x06b6d4,
      pantsColor: 0x1e293b,
      hairStyle: 'mohawk',
      isNamedGiver: 'Stamo',
    });
    this.spawnNpc('named_joy', MISSION_DEFS[2].giverPos.x, MISSION_DEFS[2].giverPos.z, false, null, 'z', {
      shirtColor: 0xec4899,
      pantsColor: 0x1e293b,
      hairStyle: 'frosted',
      isNamedGiver: 'Joybeansoup',
    });
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('wheel', this.onWheel, { passive: true });
    document.addEventListener('pointerlockchange', this.onPointerLockChange);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('mousedown', this.onMouseDown);
    canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  private onContextMenu = (e: MouseEvent) => e.preventDefault();

  private onPointerLockChange = () => {
    this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud(true);
  };

  private onWheel = (e: WheelEvent) => {
    const step = e.deltaY * 0.008;
    if (this.activeVehicleId) {
      this.camZoomVehicle = THREE.MathUtils.clamp(this.camZoomVehicle + step, 4.0, 22.0);
    } else {
      this.camZoomFoot = THREE.MathUtils.clamp(this.camZoomFoot + step, 2.5, 13.0);
    }
  };

  private onMouseDown = (e: MouseEvent) => {
    this.audio.unlock();
    if (this.isUiModalOpen) return;

    if (e.button === 0) {
      this.isMouseDown = true;
      const isTouchOnly = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
      if (!this.isPointerLocked && !isTouchOnly && this.settings.mobileControls !== 'on') {
        this.renderer.domElement.requestPointerLock?.();
      }
      this.isDraggingLook = true;
      const activeVeh = this.activeVehicleId ? this.vehicles.find((v) => v.id === this.activeVehicleId) : null;
      const canDriveBy = Boolean(activeVeh && VEHICLE_SPECS[activeVeh.kind].category !== 'aircraft' && this.equippedWeapon !== 'fists');
      if ((!this.activeVehicleId || canDriveBy) && !this.vehicleTransition && !this.isDead && this.homeState === 'none') {
        this.fireEquippedWeapon(performance.now());
      }
    } else if (e.button === 2) {
      this.isDraggingLook = true;
      if (!this.activeVehicleId && this.equippedWeapon !== 'fists') {
        this.isAimingAds = true;
      }
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.isMouseDown = false;
    if (e.button === 2) this.isAimingAds = false;
    this.isDraggingLook = false;
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.isUiModalOpen) return;
    if (!this.isPointerLocked && !this.isDraggingLook) return;
    const sens = this.isAimingAds ? 0.0014 : 0.0024;
    this.camYaw -= e.movementX * sens;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch - e.movementY * sens, -1.15, 1.15);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    this.audio.unlock();
    const code = e.code;

    if (code === 'Tab') {
      e.preventDefault();
      if (!this.keys[code]) {
        if (document.pointerLockElement) document.exitPointerLock?.();
        this.cb.onToggleSettings();
      }
      this.keys[code] = true;
      return;
    }

    if (code === 'Space') {
      if (document.activeElement === document.body || document.activeElement === this.renderer.domElement) {
        e.preventDefault();
      }
    }

    if (!this.keys[code]) {
      if (code === 'KeyG') {
        if (document.pointerLockElement) document.exitPointerLock?.();
        this.cb.onToggleWeaponWheel();
      } else if (code === 'KeyM') {
        if (document.pointerLockElement) document.exitPointerLock?.();
        this.cb.onToggleMap();
      } else if (code === 'KeyN') {
        if (document.pointerLockElement) document.exitPointerLock?.();
        this.cb.onToggleMissions();
      } else if (code === 'KeyV') {
        this.isFirstPerson = !this.isFirstPerson;
        if (this.isFirstPerson && this.activeVehicleId) {
          this.camYaw = 0;
          this.camPitch = -0.11;
        }
        this.showToast(this.isFirstPerson ? 'First-Person View' : 'Third-Person View');
        this.emitHud(true);
      } else if (code === 'KeyF') {
        this.handleEnterOrExitVehicle();
      } else if (code === 'KeyE') {
        this.handleContextInteractE();
      } else if (code === 'KeyR') {
        this.handleToggleIgnition();
      } else if (code === 'KeyH') {
        this.triggerHornFromUI();
      } else if (code === 'KeyT') {
        this.toggleTaxiJobFromUI();
      } else if (code === 'KeyL') {
        this.handleToggleHeadlights();
      } else if (code === 'KeyZ') {
        this.handleToggleSignal('left');
      } else if (code === 'KeyC') {
        this.handleToggleSignal('right');
      } else if (code === 'KeyX') {
        this.handleToggleHazards();
      } else if (
        code === 'Space' &&
        !this.activeVehicleId &&
        !this.vehicleTransition &&
        !this.isDead
      ) {
        if (this.homeState === 'sitting') {
          this.homeState = 'none';
        } else if (this.isGrounded && !this.isSwimming) {
          this.playerVy = 8.4;
          this.isGrounded = false;
        }
      }
    }

    this.keys[code] = true;
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  // --- Public UI API ---
  public setUiModalOpen(open: boolean) {
    this.isUiModalOpen = open;
    if (open) {
      this.isMouseDown = false;
      this.isDraggingLook = false;
      this.isAimingAds = false;
      if (document.pointerLockElement) document.exitPointerLock?.();
    }
  }

  public updateSettings(partial: Partial<GameSettings>) {
    this.settings = { ...this.settings, ...partial };
    if (this.settings.timeMode === 'day') this.timeOfDayHours = 13.5;
    if (this.settings.timeMode === 'night') this.timeOfDayHours = 23.0;
    this.emitHud(true);
  }

  public selectWeapon(id: WeaponId) {
    this.equippedWeapon = id;
    setCharacterWeapon(this.rau, id);
    const w = WEAPON_DEFS.find((d) => d.id === id);
    if (w) this.showToast(`Equipped ${w.name} (Infinite Ammo)`);
    this.emitHud(true);
  }

  public buyFood(itemId: string) {
    const item = FOOD_MENU.find((f) => f.id === itemId);
    if (!item) return;
    if (this.cash < item.price) {
      this.showToast(`Not enough cash! Need $${item.price}.`);
      return;
    }
    this.cash -= item.price;
    this.playerHealth = Math.min(100, this.playerHealth + item.heal);
    this.audio.playRepairChime();
    this.saveProgress();
    this.showToast(`Ate ${item.name} (+${item.heal} HP, -$${item.price})`);
    this.emitHud(true);
  }

  public selectHairstyle(style: HairstyleId) {
    const def = HAIRSTYLE_DEFS.find((h) => h.id === style);
    if (!def) return;
    if (style !== this.hairstyle && def.price > 0) {
      if (this.cash < def.price) {
        this.showToast(`Need $${def.price} for ${def.name}`);
        return;
      }
      this.cash -= def.price;
    }
    this.hairstyle = style;
    setCharacterHairstyle(this.rau, style);
    this.audio.playRepairChime();
    this.saveProgress();
    this.showToast(`New haircut: ${def.name}`);
    this.emitHud(true);
  }

  public selectOutfit(outfitId: OutfitId) {
    this.outfit = outfitId;
    setCharacterOutfit(this.rau, outfitId);
    this.audio.playDoorLatch();
    this.saveProgress();
    this.showToast(`Changed into ${outfitId.replace('_', ' ')} style`);
    this.emitHud(true);
  }

  public startMission(id: MissionId) {
    const def = getMissionDef(id);
    // Clean any temporary rivals/allies from prior mission
    this.cleanupMissionEntities();

    if (id === 'kiefer_bolide') {
      this.activeMission = {
        id,
        step: 0,
        timerSec: null,
        dialogue: "Kiefer: Grab that 1-of-1 Bugatti Bolide in Downtown Plaza and bring it to Kulfi Harbor!",
        dialogueTimer: 6,
        heistRobbed: false,
      };
      this.setWaypoint(65, -26, '1-of-1 Bugatti Bolide');
    } else if (id === 'stamo_convoy') {
      TUNNEL_RIVAL_SPAWNS.forEach((sp, idx) => {
        this.spawnNpc(`rival_${idx}`, sp.x, sp.z, false, null, 'x', {
          shirtColor: 0x7f1d1d,
          pantsColor: 0x111827,
          isRival: true,
        });
      });
      this.activeMission = {
        id,
        step: 0,
        timerSec: null,
        dialogue: 'Stamo: 4 rival enforcers blocked Mount Kulfi Tunnel! Clear them out and return to me.',
        dialogueTimer: 6,
        heistRobbed: false,
      };
      this.setWaypoint(-155, -155, 'Mount Kulfi Tunnel Enforcers');
    } else if (id === 'joy_runway') {
      this.activeMission = {
        id,
        step: 0,
        timerSec: null,
        dialogue: 'Joybeansoup: Hop in the Cessna Skyhawk at the Airport and fly through all 3 Sky Rings!',
        dialogueTimer: 6,
        heistRobbed: false,
      };
      this.setWaypoint(AIRPORT_INFO.runwayStart.x + 18, AIRPORT_INFO.runwayStart.z, 'Skyhawk 172 Runway');
    } else if (id === 'heist_trio') {
      // Turn Kiefer & Stamo into fighting allies for the bank job!
      for (const n of this.npcs) {
        if (n.isNamedGiver === 'Kiefer' || n.isNamedGiver === 'Stamo') {
          n.isAlly = true;
          n.x = this.playerX + (n.isNamedGiver === 'Kiefer' ? -2 : 2);
          n.z = this.playerZ + 1.5;
          setCharacterWeapon(n.rig, 'rifle');
        }
      }
      this.activeMission = {
        id,
        step: 0,
        timerSec: null,
        dialogue: "Kiefer: Stamo's got your six! Walk into Miami Island Bank Vault and grab the gold!",
        dialogueTimer: 6,
        heistRobbed: false,
      };
      this.setWaypoint(BANKS[0].vaultPos.x, BANKS[0].vaultPos.z, 'Miami Island Bank Vault');
    } else if (id === 'joy_race') {
      this.activeMission = {
        id,
        step: 0,
        timerSec: 95,
        dialogue: 'Joybeansoup: Clock is ticking! Hit all 5 Boulevard checkpoints before 95 seconds!',
        dialogueTimer: 6,
        heistRobbed: false,
      };
      this.setWaypoint(RACE_CHECKPOINTS[0].x, RACE_CHECKPOINTS[0].z, RACE_CHECKPOINTS[0].label);
    } else if (id === 'stamo_fire') {
      PARK_RIVAL_VEHICLES.forEach((sp, idx) => {
        const rv = this.spawnVehicle(`rival_veh_${idx}`, 'suv', 0x7f1d1d, sp.x, sp.z, sp.yaw, false, 'none');
        rv.hp = 65;
        rv.maxHp = 65;
      });
      this.activeMission = {
        id,
        step: 0,
        timerSec: null,
        dialogue: 'Stamo: Grab the Firetruck at Station 7 or heavy weapons and smash all 3 blockade SUVs near Central Park!',
        dialogueTimer: 7,
        heistRobbed: false,
      };
      this.setWaypoint(PARKS[0].x, PARKS[0].z, 'Kulfi Central Park Blockade');
    } else if (id === 'kiefer_smuggler') {
      this.activeMission = {
        id,
        step: 0,
        timerSec: null,
        dialogue: 'Kiefer: Grab a Speedboat at Kulfi Harbor Docks and hit all 3 sea buoys to Palma Valley Marina!',
        dialogueTimer: 7,
        heistRobbed: false,
      };
      this.setWaypoint(BOAT_SMUGGLE_GATES[0].x, BOAT_SMUGGLE_GATES[0].z, BOAT_SMUGGLE_GATES[0].label);
    } else if (id === 'joy_palma_express') {
      this.activeMission = {
        id,
        step: 0,
        timerSec: 90,
        dialogue: 'Joybeansoup: Hit the Countryside Highway east to Palma Valley Plaza before 90 seconds!',
        dialogueTimer: 7,
        heistRobbed: false,
      };
      this.setWaypoint(PALMA_HIGHWAY_CHECKPOINTS[0].x, PALMA_HIGHWAY_CHECKPOINTS[0].z, PALMA_HIGHWAY_CHECKPOINTS[0].label);
    }

    this.showToast(`Mission Started: ${def.title}`);
    this.emitHud(true);
  }

  public abortMission() {
    if (!this.activeMission) return;
    this.cleanupMissionEntities();
    this.activeMission = null;
    this.missionGateMesh.visible = false;
    this.clearWaypoint();
    this.showToast('Mission cancelled');
    this.emitHud(true);
  }

  private cleanupMissionEntities() {
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const n = this.npcs[i];
      if (n.isRival) {
        this.scene.remove(n.rig.root);
        this.npcs.splice(i, 1);
      } else if (n.isNamedGiver && n.homePos) {
        n.isAlly = false;
        n.x = n.homePos.x;
        n.z = n.homePos.z;
        setCharacterWeapon(n.rig, 'fists');
      }
    }
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      if (v.id.startsWith('rival_veh_')) {
        if (this.activeVehicleId === v.id) this.activeVehicleId = null;
        this.scene.remove(v.rig.root);
        this.vehicles.splice(i, 1);
      }
    }
    this.missionGateMesh.visible = false;
  }

  public togglePartFromUI(part: VehiclePartKey) {
    const veh = this.getActiveOrNearestVehicle(5.5);
    if (!veh) return;
    const spec = VEHICLE_SPECS[veh.kind];
    if (
      (part === 'hood' && !spec.hasHood) ||
      (part === 'trunk' && !spec.hasTrunk) ||
      ((part === 'frontLeftDoor' || part === 'frontRightDoor') && !spec.hasDoors) ||
      ((part === 'rearLeftDoor' || part === 'rearRightDoor') && spec.doorCount < 4)
    ) {
      return;
    }
    veh.partsOpen[part] = !veh.partsOpen[part];
    this.audio.playDoorLatch();
    this.showToast(`${veh.partsOpen[part] ? 'Opened' : 'Closed'} ${PART_LABELS[part]}`);
    this.emitHud(true);
  }

  public toggleHomeAction(action: 'door' | 'sofa' | 'bed' | 'wardrobe') {
    if (action === 'wardrobe') {
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.cb.onOpenShopModal('wardrobe', { id: 'villa_wardrobe', name: "Rau's Villa Wardrobe" });
      return;
    }
    if (action === 'door') {
      this.homeDoorOpen = !this.homeDoorOpen;
      this.audio.playDoorLatch();
      this.showToast(this.homeDoorOpen ? 'Opened Villa Front Door' : 'Closed Villa Front Door');
    } else if (action === 'sofa') {
      if (this.homeState === 'sitting') {
        this.homeState = 'none';
        this.showToast('Stood up from Sofa');
      } else {
        this.homeState = 'sitting';
        this.playerX = HOME_INFO.sofaPos.x;
        this.playerZ = HOME_INFO.sofaPos.z;
        this.playerYaw = HOME_INFO.sofaPos.yaw;
        this.showToast('Relaxing on Sofa · Move or press E to stand');
      }
    } else if (action === 'bed') {
      this.homeState = 'sleeping';
      this.sleepTimer = 2.2;
      this.playerX = HOME_INFO.bedPos.x;
      this.playerZ = HOME_INFO.bedPos.z;
      this.playerYaw = HOME_INFO.bedPos.yaw;
      this.showToast('Sleeping in Bed (+8 hours, Health restored!)');
    }
    this.emitHud(true);
  }

  public toggleHeadlightsFromUI() {
    this.handleToggleHeadlights();
  }

  public toggleIgnitionFromUI() {
    this.handleToggleIgnition();
  }

  public toggleSignalFromUI(side: 'left' | 'right') {
    this.handleToggleSignal(side);
  }

  public toggleHazardsFromUI() {
    this.handleToggleHazards();
  }

  public triggerHornFromUI() {
    if (!this.activeVehicleId) return;
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh || veh.isWrecked) return;
    const now = performance.now();
    if (now - this.lastHornMs < 240) return;
    this.lastHornMs = now;
    const spec = VEHICLE_SPECS[veh.kind];
    const hornKind =
      spec.category === 'watercraft'
        ? 'boat'
        : spec.category === 'heavy' || veh.kind === 'ambulance' || veh.kind === 'firetruck'
          ? 'heavy'
          : 'car';
    this.audio.playHorn(hornKind);
    for (const npc of this.npcs) {
      if (npc.inVehicleId || npc.downedTimer > 0 || npc.isNamedGiver) continue;
      if (Math.hypot(npc.x - veh.x, npc.z - veh.z) < 15) {
        npc.walkPhase += 0.4;
      }
    }
  }

  public toggleTaxiJobFromUI() {
    const veh = this.activeVehicleId ? this.vehicles.find((v) => v.id === this.activeVehicleId) : null;
    if (!veh || veh.kind !== 'taxi') {
      if (this.taxiJob) {
        this.taxiJob = null;
        this.clearWaypoint();
        this.emitHud(true);
      }
      return;
    }
    if (this.taxiJob) {
      this.taxiJob = null;
      this.clearWaypoint();
      this.showToast('Taxi Fare Cancelled');
      this.emitHud(true);
      return;
    }
    let pIdx = Math.floor(Math.random() * TAXI_LOCATIONS.length);
    let dIdx = Math.floor(Math.random() * TAXI_LOCATIONS.length);
    if (dIdx === pIdx) dIdx = (pIdx + 3) % TAXI_LOCATIONS.length;
    const pickup = TAXI_LOCATIONS[pIdx];
    const dropoff = TAXI_LOCATIONS[dIdx];
    const dist = Math.hypot(dropoff.x - pickup.x, dropoff.z - pickup.z);
    const names = ['Mateo', 'Elena', 'Marcus', 'Priya', 'Lucas', 'Nina'];
    this.taxiJob = {
      phase: 'pickup',
      passengerName: names[Math.floor(Math.random() * names.length)],
      pickupIdx: pIdx,
      dropoffIdx: dIdx,
      targetX: pickup.x,
      targetZ: pickup.z,
      targetLabel: pickup.label,
      fareReward: Math.round(90 + dist * 0.25),
    };
    this.setWaypoint(pickup.x, pickup.z, `Pickup: ${pickup.label}`);
    this.showToast(`Taxi Dispatch: Pick up ${this.taxiJob.passengerName} at ${pickup.label}`);
    this.emitHud(true);
  }

  public setVirtualMove(x: number, y: number) {
    this.virtualMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.virtualMoveY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public addVirtualLook(dx: number, dy: number) {
    if (this.isUiModalOpen) return;
    this.camYaw -= dx * 0.0042;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch - dy * 0.0036, -1.15, 1.15);
  }

  public setVirtualAction(action: 'sprint' | 'brake' | 'fire' | 'aim', active: boolean) {
    this.audio.unlock();
    if (action === 'sprint') this.virtualSprint = active;
    else if (action === 'brake') this.virtualBrake = active;
    else if (action === 'aim') this.isAimingAds = active && !this.activeVehicleId && this.equippedWeapon !== 'fists';
    else if (action === 'fire') {
      this.virtualFire = active;
      if (active && !this.isUiModalOpen && !this.vehicleTransition && !this.isDead && this.homeState === 'none') {
        const activeVeh = this.activeVehicleId ? this.vehicles.find((v) => v.id === this.activeVehicleId) : null;
        const canDriveBy = Boolean(activeVeh && VEHICLE_SPECS[activeVeh.kind].category !== 'aircraft' && this.equippedWeapon !== 'fists');
        if (!this.activeVehicleId || canDriveBy) {
          this.fireEquippedWeapon(performance.now());
        }
      }
    }
  }

  public triggerVirtualAction(
    action: 'jump' | 'enter' | 'interact' | 'engine' | 'lights' | 'hazards' | 'horn' | 'camera' | 'taxi'
  ) {
    this.audio.unlock();
    if (action === 'enter') this.handleEnterOrExitVehicle();
    else if (action === 'interact') this.handleContextInteractE();
    else if (action === 'engine') this.handleToggleIgnition();
    else if (action === 'lights') this.handleToggleHeadlights();
    else if (action === 'hazards') this.handleToggleHazards();
    else if (action === 'horn') this.triggerHornFromUI();
    else if (action === 'taxi') this.toggleTaxiJobFromUI();
    else if (action === 'camera') {
      this.isFirstPerson = !this.isFirstPerson;
      if (this.isFirstPerson && this.activeVehicleId) {
        this.camYaw = 0;
        this.camPitch = -0.11;
      }
      this.showToast(this.isFirstPerson ? 'First-Person View' : 'Third-Person View');
      this.emitHud(true);
    } else if (action === 'jump' && !this.activeVehicleId && !this.vehicleTransition && !this.isDead) {
      if (this.homeState === 'sitting') {
        this.homeState = 'none';
      } else if (this.isGrounded && !this.isSwimming) {
        this.playerVy = 8.4;
        this.isGrounded = false;
      }
    }
  }

  public adjustZoom(delta: number) {
    if (this.activeVehicleId) {
      this.camZoomVehicle = THREE.MathUtils.clamp(this.camZoomVehicle + delta, 4.0, 22.0);
    } else {
      this.camZoomFoot = THREE.MathUtils.clamp(this.camZoomFoot + delta, 2.5, 13.0);
    }
  }

  public toggleMute(): boolean {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.emitHud(true);
    return next;
  }

  public setWaypoint(x: number, z: number, label = 'Custom Destination') {
    this.waypoint = { x, z, label };
    this.waypointBeacon.position.set(x, Math.max(0, getTerrainHeight(x, z)), z);
    this.waypointBeacon.visible = true;
    this.showToast(`Navigation set: ${label}`);
    this.emitHud(true);
  }

  public clearWaypoint() {
    this.waypoint = null;
    this.waypointBeacon.visible = false;
    this.navArrows.forEach((a) => (a.visible = false));
    this.emitHud(true);
  }

  public respawnRau() {
    this.isDead = false;
    this.wastedReason = null;
    this.isFlying = false;
    this.homeState = 'none';
    this.playerHealth = 100;
    this.wantedLevel = 0;
    this.wantedHeat = 0;
    this.activeVehicleId = null;
    this.vehicleTransition = null;
    this.playerX = HOSPITAL_SPAWN.x;
    this.playerZ = HOSPITAL_SPAWN.z;
    this.playerY = 0;
    this.playerVy = 0;
    this.rau.root.visible = true;
    this.rau.root.position.set(this.playerX, 0, this.playerZ);
    this.showToast('Discharged from Kulfi General Hospital');
    this.emitHud(true);
  }

  public refuelStepFromUI() {
    this.tryRefuel(0.35);
  }

  public repairVehicleFromUI() {
    this.repairActiveVehicleNow();
  }

  private showToast(msg: string) {
    this.statusToast = msg;
    this.statusToastTimer = 3.4;
  }

  // --- Aimbot Target Lock Scan (On-Foot & Drive-By) ---
  private updateAimTargetLock() {
    const activeVeh = this.activeVehicleId ? this.vehicles.find((v) => v.id === this.activeVehicleId) : null;
    const isDriveBy = Boolean(activeVeh && VEHICLE_SPECS[activeVeh.kind].category !== 'aircraft');
    if (
      (this.activeVehicleId && !isDriveBy) ||
      this.vehicleTransition ||
      this.isDead ||
      this.equippedWeapon === 'fists' ||
      this.homeState !== 'none'
    ) {
      this.lockedAimTarget = null;
      return;
    }

    const def = WEAPON_DEFS.find((w) => w.id === this.equippedWeapon) || WEAPON_DEFS[0];
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const halfW = w * 0.5;
    const halfH = h * 0.5;

    const effYaw = isDriveBy && this.isFirstPerson && activeVeh ? activeVeh.yaw + this.camYaw : this.camYaw;
    const cosP = Math.cos(this.camPitch);
    const camDirX = -Math.sin(effYaw) * cosP;
    const camDirY = Math.sin(this.camPitch);
    const camDirZ = -Math.cos(effYaw) * cosP;

    let best: LockedAimCandidate | null = null;
    let bestScore = Infinity;

    const consider = (
      kind: 'npc' | 'vehicle',
      id: string,
      tx: number,
      ty: number,
      tz: number,
      label: string,
      isPolice: boolean
    ) => {
      const dx = tx - this.playerX;
      const dy = ty - (this.playerY + 1.35);
      const dz = tz - this.playerZ;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > def.range || dist < 1.2) return;

      const cx = tx - this.camera.position.x;
      const cy = ty - this.camera.position.y;
      const cz = tz - this.camera.position.z;
      const cLen = Math.hypot(cx, cy, cz) || 1;
      const dot = (cx / cLen) * camDirX + (cy / cLen) * camDirY + (cz / cLen) * camDirZ;
      if (dot < 0.88) return;

      _projVec.set(tx, ty, tz).project(this.camera);
      if (_projVec.z > 1) return;
      const sx = (_projVec.x * 0.5 + 0.5) * w;
      const sy = (-_projVec.y * 0.5 + 0.5) * h;
      const screenDist = Math.hypot(sx - halfW, sy - halfH);
      if (screenDist > 155) return;

      const score = screenDist + dist * 0.65 - (isPolice ? 12 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = {
          kind,
          id,
          worldPos: new THREE.Vector3(tx, ty, tz),
          screenX: sx,
          screenY: sy,
          dist: Math.round(dist),
          label,
          isPolice,
        };
      }
    };

    for (const npc of this.npcs) {
      if (npc.inVehicleId || npc.downedTimer > 0 || npc.isNamedGiver || npc.isAlly) continue;
      consider(
        'npc',
        npc.id,
        npc.x,
        getTerrainHeight(npc.x, npc.z) + 1.22,
        npc.z,
        npc.isPolice ? 'MPD Officer' : npc.isRival ? 'Rival Enforcer' : 'Citizen',
        npc.isPolice
      );
    }

    for (const v of this.vehicles) {
      if (v.isWrecked || v.id === this.activeVehicleId) continue;
      consider(
        'vehicle',
        v.id,
        v.x,
        Math.max(v.y, getTerrainHeight(v.x, v.z)) + VEHICLE_SPECS[v.kind].height * 0.52,
        v.z,
        VEHICLE_SPECS[v.kind].name,
        v.isPolice
      );
    }

    this.lockedAimTarget = best;
  }

  // --- Weapons & Shooting ---
  private fireEquippedWeapon(nowMs: number) {
    const def = WEAPON_DEFS.find((w) => w.id === this.equippedWeapon) || WEAPON_DEFS[0];
    if (nowMs - this.lastShotMs < def.fireRateMs) return;

    const activeVeh = this.activeVehicleId ? this.vehicles.find((v) => v.id === this.activeVehicleId) : null;
    if (def.id === 'fists') {
      if (activeVeh) return;
      this.lastShotMs = nowMs;
      this.performPlayerPunch();
      return;
    }

    this.lastShotMs = nowMs;
    this.playerPunchTimer = 0.2;
    this.muzzleFlashTimer = 0.065;
    if (!activeVeh) this.rau.muzzleFlash.visible = true;
    this.audio.playGunshot(def.id);

    const effYaw = activeVeh && this.isFirstPerson ? activeVeh.yaw + this.camYaw : this.camYaw;
    if (!activeVeh) this.playerYaw = this.camYaw + Math.PI;

    const cosP = Math.cos(this.camPitch);
    let dirX = -Math.sin(effYaw) * cosP;
    let dirY = Math.sin(this.camPitch);
    let dirZ = -Math.cos(effYaw) * cosP;

    const muzzleX = this.playerX + dirX * (activeVeh ? 1.1 : 0.62);
    const muzzleY = this.playerY + (activeVeh ? 1.18 : 1.42);
    const muzzleZ = this.playerZ + dirZ * (activeVeh ? 1.1 : 0.62);

    if (this.lockedAimTarget) {
      const tp = this.lockedAimTarget.worldPos;
      const ax = tp.x - muzzleX;
      const ay = tp.y - muzzleY;
      const az = tp.z - muzzleZ;
      const aLen = Math.hypot(ax, ay, az) || 1;
      dirX = ax / aLen;
      dirY = ay / aLen;
      dirZ = az / aLen;
    }

    const rayStartX = this.lockedAimTarget ? muzzleX : this.camera.position.x;
    const rayStartY = this.lockedAimTarget ? muzzleY : this.camera.position.y;
    const rayStartZ = this.lockedAimTarget ? muzzleZ : this.camera.position.z;
    const startDist = this.lockedAimTarget ? 0.2 : this.isFirstPerson ? 0.5 : this.camZoomFoot + 0.4;

    if (def.id === 'rpg') {
      const rocket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      rocket.position.set(muzzleX, muzzleY, muzzleZ);
      const v = new THREE.Vector3(dirX, dirY, dirZ).normalize();
      rocket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
      this.scene.add(rocket);
      this.rockets.push({
        mesh: rocket,
        x: muzzleX,
        y: muzzleY,
        z: muzzleZ,
        vx: v.x * 58,
        vy: v.y * 58,
        vz: v.z * 58,
        age: 0,
      });
      return;
    }

    for (let p = 0; p < def.pellets; p++) {
      const rx = dirX + (Math.random() - 0.5) * def.spread;
      const ry = dirY + (Math.random() - 0.5) * def.spread;
      const rz = dirZ + (Math.random() - 0.5) * def.spread;
      const len = Math.hypot(rx, ry, rz) || 1;
      const dx = rx / len;
      const dy = ry / len;
      const dz = rz / len;

      let hitX = rayStartX + dx * (startDist + def.range);
      let hitY = Math.max(0.05, rayStartY + dy * (startDist + def.range));
      let hitZ = rayStartZ + dz * (startDist + def.range);

      for (let d = startDist; d <= startDist + def.range; d += 0.9) {
        const tx = rayStartX + dx * d;
        const ty = rayStartY + dy * d;
        const tz = rayStartZ + dz * d;

        if (ty <= getTerrainHeight(tx, tz, ty) + 0.04) {
          hitX = tx;
          hitY = getTerrainHeight(tx, tz, ty) + 0.04;
          hitZ = tz;
          break;
        }

        let hitWall = false;
        for (const b of this.colliders) {
          if (tx >= b.minX && tx <= b.maxX && tz >= b.minZ && tz <= b.maxZ && ty <= b.maxY) {
            hitWall = true;
            break;
          }
        }
        if (hitWall) {
          hitX = tx;
          hitY = ty;
          hitZ = tz;
          this.spawnParticle(tx, ty, tz, 0, 1.5, 0, 0.35, 0.14, 0.45, 0xcbd5e1);
          break;
        }

        let hitActor = false;
        for (const npc of this.npcs) {
          if (npc.inVehicleId || npc.downedTimer > 0 || npc.isNamedGiver || npc.isAlly) continue;
          const ny = getTerrainHeight(npc.x, npc.z);
          if (Math.hypot(tx - npc.x, tz - npc.z) < 0.85 && ty >= ny && ty <= ny + 1.95) {
            hitActor = true;
            npc.hp -= def.damage;
            npc.hostile = true;
            this.hitSparkGroup.position.set(tx, ty, tz);
            this.hitSparkGroup.visible = true;
            this.hitSparkTimer = 0.12;
            if (npc.hp <= 0) {
              npc.downedTimer = npc.isRival ? 9999 : 15;
              if (!npc.isRival) {
                this.addWantedHeat(npc.isPolice ? 90 : 45);
                this.cash += npc.isPolice ? 35 : 15;
                this.saveProgress();
              }
              this.showToast(
                npc.isRival
                  ? 'Rival Enforcer Eliminated!'
                  : npc.isPolice
                    ? 'Officer Down! +$35'
                    : 'NPC Eliminated! +$15'
              );
            } else if (!npc.isRival) {
              this.addWantedHeat(npc.isPolice ? 40 : 18);
            }
            break;
          }
        }
        if (hitActor) {
          hitX = tx;
          hitY = ty;
          hitZ = tz;
          break;
        }

        let hitCar = false;
        for (const v of this.vehicles) {
          if (v.id === this.activeVehicleId) continue;
          const sp = VEHICLE_SPECS[v.kind];
          if (Math.hypot(tx - v.x, tz - v.z) < sp.length * 0.5 && ty >= v.y && ty <= v.y + sp.height + 0.35) {
            hitCar = true;
            if (!v.isWrecked) {
              v.hp = Math.max(0, v.hp - def.damage * 0.45);
              this.updateVehicleDamageVisuals(v);
              this.spawnParticle(tx, ty, tz, 0, 2, 0, 0.28, 0.18, 0.45, 0xfacc15);
              if (v.occupantNpcId) {
                const drv = this.npcs.find((n) => n.id === v.occupantNpcId);
                if (drv) drv.hostile = true;
                this.addWantedHeat(18);
              }
              if (v.hp <= 0) {
                this.triggerVehicleExplosion(v);
              }
            }
            break;
          }
        }
        if (hitCar) {
          hitX = tx;
          hitY = ty;
          hitZ = tz;
          break;
        }
      }

      this.spawnTracer(muzzleX, muzzleY, muzzleZ, hitX, hitY, hitZ);
    }
  }

  private spawnTracer(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, colorHex = 0xfef08a) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x1, y1, z1),
      new THREE.Vector3(x2, y2, z2),
    ]);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.88 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.tracers.push({ line, age: 0 });
  }

  private detonateRocket(rx: number, ry: number, rz: number) {
    this.audio.playExplosion();
    this.shockwaveMesh.position.set(rx, Math.max(0.6, ry), rz);
    this.shockwaveMesh.scale.setScalar(0.6);
    this.shockwaveMesh.visible = true;
    this.shockwaveTimer = 0.55;

    for (let i = 0; i < 34; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3 + Math.random() * 12;
      const isFire = i < 18;
      this.spawnParticle(
        rx,
        Math.max(0.5, ry),
        rz,
        Math.cos(ang) * spd,
        4 + Math.random() * 9,
        Math.sin(ang) * spd,
        isFire ? 0.65 : 1.4,
        0.75,
        isFire ? 2.6 : 3.4,
        isFire ? 0xf97316 : 0x1e293b
      );
    }

    let hitAny = false;
    for (const npc of this.npcs) {
      if (npc.inVehicleId || npc.downedTimer > 0 || npc.isNamedGiver || npc.isAlly) continue;
      if (Math.hypot(npc.x - rx, npc.z - rz) < 10) {
        npc.hp = 0;
        npc.downedTimer = npc.isRival ? 9999 : 16;
        if (!npc.isRival) hitAny = true;
      }
    }
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - rx, v.z - rz);
      if (d < 11 && !v.isWrecked) {
        v.hp = 0;
        this.triggerVehicleExplosion(v);
        hitAny = true;
      }
    }
    if (hitAny) this.addWantedHeat(85);
  }

  // --- Context E (Mission Givers, Shops, Robberies, Home, Vehicle Parts) ---
  private handleContextInteractE() {
    if (this.nearMissionGiver) {
      this.startMission(this.nearMissionGiver.id);
      return;
    }
    if (this.nearShopPrompt) {
      if (this.nearShopPrompt.type === 'restaurant') {
        if (document.pointerLockElement) document.exitPointerLock?.();
        this.cb.onOpenShopModal('restaurant', {
          id: this.nearShopPrompt.id,
          name: this.nearShopPrompt.name,
        });
        return;
      }
      if (this.nearShopPrompt.type === 'barber') {
        if (document.pointerLockElement) document.exitPointerLock?.();
        this.cb.onOpenShopModal('barber', {
          id: this.nearShopPrompt.id,
          name: this.nearShopPrompt.name,
        });
        return;
      }
      if (this.nearShopPrompt.type === 'wardrobe') {
        this.toggleHomeAction('wardrobe');
        return;
      }
      if (this.nearShopPrompt.type === 'hospital') {
        if (this.playerHealth >= 100) {
          this.showToast('Health is already 100%!');
          return;
        }
        if (this.cash < HOSPITAL_HEAL_COST) {
          this.showToast(`Need $${HOSPITAL_HEAL_COST} for hospital treatment!`);
          return;
        }
        this.cash -= HOSPITAL_HEAL_COST;
        this.playerHealth = 100;
        this.audio.playRepairChime();
        this.saveProgress();
        this.showToast(`Treated at Kulfi General Hospital! Health 100% (-$${HOSPITAL_HEAL_COST})`);
        this.emitHud(true);
        return;
      }
      if (this.nearShopPrompt.type === 'police_station') {
        if (this.wantedLevel === 0) {
          this.showToast('Clean record! No active Miami PD warrants.');
          return;
        }
        const bail = this.wantedLevel * POLICE_BAIL_PER_STAR;
        if (this.cash < bail) {
          this.showToast(`Need $${bail} bail to clear ${this.wantedLevel}-Star Wanted level!`);
          return;
        }
        this.cash -= bail;
        this.wantedLevel = 0;
        this.wantedHeat = 0;
        this.audio.playRepairChime();
        this.saveProgress();
        this.showToast(`Bail posted (-$${bail})! All Wanted Stars cleared.`);
        this.emitHud(true);
        return;
      }
      if (this.nearShopPrompt.type === 'mart' || this.nearShopPrompt.type === 'bank') {
        if (this.nearShopPrompt.cooldown > 0) {
          this.showToast(`Robbery on cooldown (${Math.ceil(this.nearShopPrompt.cooldown)}s remaining)`);
          return;
        }
        if (!this.activeRobbery) {
          const isBank = this.nearShopPrompt.type === 'bank';
          this.activeRobbery = {
            kind: this.nearShopPrompt.type,
            id: this.nearShopPrompt.id,
            name: this.nearShopPrompt.name,
            progress: 0,
            duration: isBank ? 4.2 : 2.4,
          };
          this.showToast(
            isBank ? 'Cracking Bank Vault... Stay inside!' : 'Emptying 24/7 Mart Register... Hold still!'
          );
          this.emitHud(true);
        }
        return;
      }
    }
    if (this.nearHomePrompt) {
      this.toggleHomeAction(this.nearHomePrompt);
      return;
    }
    if (this.nearPartPrompt) {
      this.togglePartFromUI(this.nearPartPrompt.part);
    }
  }

  private handleToggleIgnition() {
    if (!this.activeVehicleId) return;
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh) return;
    if (veh.isWrecked) {
      this.showToast('Vehicle is wrecked! Visit a Workshop.');
      return;
    }
    const spec = VEHICLE_SPECS[veh.kind];
    if (!spec.hasEngine) {
      this.showToast('Bicycle is pedal-powered!');
      return;
    }
    if (!veh.engineOn && veh.fuel <= 0.2) {
      this.showToast('Out of fuel! Visit a Fuel Bunk to refuel.');
      return;
    }
    veh.engineOn = !veh.engineOn;
    if (veh.engineOn) {
      this.audio.playIgnition();
      this.showToast(
        veh.kind === 'plane'
          ? 'Propeller Engine Started! Hold W on runway, Space to climb'
          : `${spec.name} Engine Started`
      );
    } else {
      this.showToast('Engine Stopped');
    }
    this.emitHud(true);
  }

  private handleToggleHeadlights() {
    if (!this.activeVehicleId) return;
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh || veh.isWrecked) return;
    veh.headlightsOn = !veh.headlightsOn;
    this.showToast(`Headlights ${veh.headlightsOn ? 'ON' : 'OFF'}`);
    this.emitHud(true);
  }

  private handleToggleSignal(side: 'left' | 'right') {
    if (!this.activeVehicleId) return;
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh || veh.isWrecked) return;
    veh.hazardsOn = false;
    if (side === 'left') {
      veh.leftSignalOn = !veh.leftSignalOn;
      if (veh.leftSignalOn) veh.rightSignalOn = false;
    } else {
      veh.rightSignalOn = !veh.rightSignalOn;
      if (veh.rightSignalOn) veh.leftSignalOn = false;
    }
    this.emitHud(true);
  }

  private handleToggleHazards() {
    if (!this.activeVehicleId) return;
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh || veh.isWrecked) return;
    veh.hazardsOn = !veh.hazardsOn;
    if (veh.hazardsOn) {
      veh.leftSignalOn = false;
      veh.rightSignalOn = false;
    }
    this.showToast(`Hazard Lights ${veh.hazardsOn ? 'ON' : 'OFF'}`);
    this.emitHud(true);
  }

  private handleEnterOrExitVehicle() {
    if (this.isDead || this.vehicleTransition || this.homeState !== 'none') return;

    if (this.activeVehicleId) {
      const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
      this.activeVehicleId = null;
      this.isFlying = false;
      this.audio.stopEngine();
      this.headlightSpotL.intensity = 0;
      this.headlightSpotR.intensity = 0;
      if (veh) {
        const spec = VEHICLE_SPECS[veh.kind];
        const [ex, , ez] = spec.exitOffsetLocal;
        const [sx, sy, sz] = spec.driverSeatLocal;
        const cos = Math.cos(veh.yaw);
        const sin = Math.sin(veh.yaw);
        const exitX = veh.x + ex * cos + ez * sin;
        const exitZ = veh.z - ex * sin + ez * cos;
        const seatX = veh.x + sx * cos + sz * sin;
        const seatZ = veh.z - sx * sin + sz * cos;
        const exitGround = Math.max(WATER_LEVEL - 0.72, getTerrainHeight(exitX, exitZ, veh.y));

        if (spec.hasDoors) {
          veh.partsOpen.frontLeftDoor = true;
          this.audio.playDoorLatch();
        }
        this.vehicleTransition = {
          type: 'exit',
          vehId: veh.id,
          progress: 0,
          duration: spec.hasDoors ? 0.42 : 0.22,
          startX: seatX,
          startY: veh.y + sy - 0.5,
          startZ: seatZ,
          endX: exitX,
          endY: exitGround,
          endZ: exitZ,
        };
        if (this.isFirstPerson) this.camYaw = veh.yaw;
        this.showToast(`Exiting ${spec.name}`);
      }
      this.emitHud(true);
      return;
    }

    const nearest = this.getActiveOrNearestVehicle(7.2);
    if (!nearest) return;
    if (nearest.isWrecked) {
      this.showToast('Cannot drive a wrecked vehicle!');
      return;
    }

    if (nearest.occupantNpcId) {
      const npc = this.npcs.find((n) => n.id === nearest.occupantNpcId);
      if (npc) {
        npc.inVehicleId = null;
        npc.x = nearest.x + 2.4;
        npc.z = nearest.z;
        npc.rig.root.visible = true;
        npc.hostile = true;
        nearest.occupantNpcId = null;
        this.addWantedHeat(npc.isPolice ? 65 : 30);
      }
    }

    if (nearest.isParkedOwnedByNPC) {
      nearest.alarmTimer = 9.0;
      nearest.isParkedOwnedByNPC = false;
      this.addWantedHeat(25);
      this.showToast(`Theft Alarm Triggered! Press R to start ${VEHICLE_SPECS[nearest.kind].name}`);
    } else {
      const spec = VEHICLE_SPECS[nearest.kind];
      this.showToast(
        nearest.kind === 'plane'
          ? `Boarding ${spec.name} · Press R to start prop, W throttle, Space climb`
          : spec.category === 'watercraft'
            ? `Boarding ${spec.name} · Press R for marine engine`
            : spec.hasEngine
              ? `Entering ${spec.name} · Press R to start engine`
              : `Mounting ${spec.name}`
      );
    }

    nearest.speed = 0;
    nearest.velX = 0;
    nearest.velZ = 0;
    this.refuelPaidSession = false;
    this.repairPaidSession = false;
    const spec = VEHICLE_SPECS[nearest.kind];
    const [sx, sy, sz] = spec.driverSeatLocal;
    const cos = Math.cos(nearest.yaw);
    const sin = Math.sin(nearest.yaw);
    const seatX = nearest.x + sx * cos + sz * sin;
    const seatZ = nearest.z - sx * sin + sz * cos;

    if (spec.hasDoors) {
      nearest.partsOpen.frontLeftDoor = true;
      this.audio.playDoorLatch();
    }
    this.vehicleTransition = {
      type: 'enter',
      vehId: nearest.id,
      progress: 0,
      duration: spec.hasDoors ? 0.44 : 0.24,
      startX: this.playerX,
      startY: this.playerY,
      startZ: this.playerZ,
      endX: seatX,
      endY: nearest.y + sy - 0.5,
      endZ: seatZ,
    };
    this.emitHud(true);
  }

  private getActiveOrNearestVehicle(maxDist: number): VehicleEntity | null {
    if (this.activeVehicleId) {
      return this.vehicles.find((v) => v.id === this.activeVehicleId) || null;
    }
    let best: VehicleEntity | null = null;
    let bestD = maxDist;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  private performPlayerPunch() {
    if (this.playerPunchTimer > 0) return;
    this.playerPunchTimer = 0.28;

    const aimX = this.isFirstPerson ? -Math.sin(this.camYaw) : Math.sin(this.playerYaw);
    const aimZ = this.isFirstPerson ? -Math.cos(this.camYaw) : Math.cos(this.playerYaw);
    if (this.isFirstPerson) this.playerYaw = this.camYaw + Math.PI;

    let hitSomeone = false;
    for (const npc of this.npcs) {
      if (npc.inVehicleId || npc.downedTimer > 0 || npc.isNamedGiver || npc.isAlly) continue;
      const dx = npc.x - this.playerX;
      const dz = npc.z - this.playerZ;
      const dist = Math.hypot(dx, dz);
      if (dist <= 2.4) {
        const dot = dist > 0.01 ? (dx / dist) * aimX + (dz / dist) * aimZ : 1;
        if (dot > 0.2) {
          hitSomeone = true;
          npc.hp -= 25;
          npc.hostile = true;
          npc.x += aimX * 0.7;
          npc.z += aimZ * 0.7;
          this.hitSparkGroup.position.set(npc.x, 1.3, npc.z);
          this.hitSparkGroup.visible = true;
          this.hitSparkTimer = 0.16;

          if (npc.hp <= 0) {
            npc.downedTimer = npc.isRival ? 9999 : 14;
            if (!npc.isRival) {
              this.addWantedHeat(npc.isPolice ? 90 : 45);
              this.cash += npc.isPolice ? 35 : 15;
              this.saveProgress();
            }
            this.showToast(npc.isPolice ? 'Officer Down! +$35' : 'NPC Knocked Out +$15');
          } else if (!npc.isRival) {
            this.addWantedHeat(npc.isPolice ? 45 : 22);
          }
          break;
        }
      }
    }
    this.audio.playPunch(hitSomeone);
  }

  private addWantedHeat(amount: number) {
    this.wantedHeat = Math.min(600, this.wantedHeat + amount);
    this.wantedLevel = Math.min(5, Math.ceil(this.wantedHeat / 115));
    this.wantedDecayTimer = 36;
  }

  private updateVehicleDamageVisuals(v: VehicleEntity) {
    const dmgRatio = 1 - v.hp / v.maxHp;
    if (v.rig.frontBumperMesh) {
      v.rig.frontBumperMesh.position.z = dmgRatio * 0.16;
      v.rig.frontBumperMesh.rotation.x = dmgRatio * 0.14;
      v.rig.frontBumperMesh.rotation.z = dmgRatio * 0.08;
    }
    if (v.rig.rearBumperMesh) {
      v.rig.rearBumperMesh.position.z = -dmgRatio * 0.14;
      v.rig.rearBumperMesh.rotation.x = -dmgRatio * 0.1;
    }
    if (v.rig.windshieldMat) {
      if (dmgRatio > 0.5) {
        v.rig.windshieldMat.opacity = 0.62;
        v.rig.windshieldMat.color.setHex(0x64748b);
        v.rig.windshieldMat.roughness = 0.48;
      } else {
        v.rig.windshieldMat.opacity = 0.28;
        v.rig.windshieldMat.color.setHex(0x8fd3f4);
        v.rig.windshieldMat.roughness = 0.06;
      }
    }
  }

  private applyVehicleDamage(v: VehicleEntity, impactSpeed: number, nowMs: number) {
    if (v.isWrecked || impactSpeed < 11.5) return;
    const dmg = (impactSpeed - 10.5) * 0.82;
    v.hp = Math.max(0, v.hp - dmg);
    v.suspHeaveVel -= Math.min(2.0, impactSpeed * 0.09);
    if (v.id === this.activeVehicleId) {
      this.camShake = Math.min(0.65, this.camShake + Math.min(0.45, impactSpeed * 0.015));
    }
    this.audio.playCrash(Math.min(1, impactSpeed / 32), nowMs);
    this.updateVehicleDamageVisuals(v);

    if (v.hp <= 0) {
      this.triggerVehicleExplosion(v);
    }
  }

  private triggerVehicleExplosion(v: VehicleEntity) {
    if (v.isWrecked) return;
    v.isWrecked = true;
    v.engineOn = false;
    v.headlightsOn = false;
    v.leftSignalOn = false;
    v.rightSignalOn = false;
    v.hazardsOn = false;
    v.speed = 0;
    v.velX = 0;
    v.velZ = 0;
    v.vy = 0;
    v.partsOpen.hood = true;

    v.rig.paintMat.color.setHex(0x18181b);
    v.rig.paintMat.roughness = 0.92;
    v.rig.paintMat.metalness = 0.25;
    this.updateVehicleDamageVisuals(v);

    this.audio.playExplosion();
    this.shockwaveMesh.position.set(v.x, v.y + 1.0, v.z);
    this.shockwaveMesh.scale.setScalar(0.5);
    this.shockwaveMesh.visible = true;
    this.shockwaveTimer = 0.55;
    if (Math.hypot(v.x - this.playerX, v.z - this.playerZ) < 42) {
      this.camShake = Math.max(this.camShake, 0.7);
    }

    for (let i = 0; i < 36; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 11;
      const isFire = i < 20;
      this.spawnParticle(
        v.x + (Math.random() - 0.5) * 1.4,
        v.y + 0.7 + Math.random() * 0.8,
        v.z + (Math.random() - 0.5) * 1.4,
        Math.cos(ang) * spd,
        4 + Math.random() * 9,
        Math.sin(ang) * spd,
        isFire ? 0.65 + Math.random() * 0.45 : 1.5 + Math.random() * 1.1,
        isFire ? 0.8 : 0.9,
        isFire ? 2.4 : 3.2,
        isFire ? (i % 2 === 0 ? 0xf97316 : 0xfacc15) : 0x1e293b
      );
    }

    this.addWantedHeat(65);
    this.showToast(`${VEHICLE_SPECS[v.kind].name} Wrecked & Exploded!`);

    // INSTANT DEATH if Rau is inside the car when it blasts!
    if (this.activeVehicleId === v.id) {
      this.activeVehicleId = null;
      this.isFlying = false;
      this.audio.stopEngine();
      this.headlightSpotL.intensity = 0;
      this.headlightSpotR.intensity = 0;
      this.playerHealth = 0;
      this.isDead = true;
      this.wastedReason = `Caught in ${VEHICLE_SPECS[v.kind].name} Explosion`;
      this.playerX = v.x - 2.6;
      this.playerZ = v.z;
      this.playerY = v.y;
      this.rau.root.visible = true;
      this.showToast('Car Exploded! Rau died instantly in the blast.');
      this.emitHud(true);
    }
  }

  private resolveBuildingCollision(x: number, z: number, radius: number, currentY = 0): [number, number] {
    let rx = THREE.MathUtils.clamp(x, WORLD_MIN + 24 + radius, WORLD_MAX - 24 - radius);
    let rz = THREE.MathUtils.clamp(z, WORLD_MIN + 24 + radius, WORLD_MAX - 24 - radius);

    for (const b of this.colliders) {
      if (b === this.homeDoorCollider && this.homeDoorOpen) continue;
      if (currentY > b.maxY + 0.25) continue;
      const cx = THREE.MathUtils.clamp(rx, b.minX, b.maxX);
      const cz = THREE.MathUtils.clamp(rz, b.minZ, b.maxZ);
      const dx = rx - cx;
      const dz = rz - cz;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          const penL = Math.abs(rx - b.minX);
          const penR = Math.abs(b.maxX - rx);
          const penT = Math.abs(rz - b.minZ);
          const penB = Math.abs(b.maxZ - rz);
          const m = Math.min(penL, penR, penT, penB);
          if (m === penL) rx = b.minX - radius;
          else if (m === penR) rx = b.maxX + radius;
          else if (m === penT) rz = b.minZ - radius;
          else rz = b.maxZ + radius;
        }
      }
    }
    return [rx, rz];
  }

  private getVehicleRoofHeightAt(x: number, z: number, y: number): number {
    let bestY = -100;
    for (const v of this.vehicles) {
      if (v.id === this.activeVehicleId) continue;
      const spec = VEHICLE_SPECS[v.kind];
      if (spec.category === 'watercraft' || spec.kind === 'bicycle') continue;
      const dx = x - v.x;
      const dz = z - v.z;
      if (dx * dx + dz * dz > 64) continue;
      const cos = Math.cos(v.yaw);
      const sin = Math.sin(v.yaw);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      const hw = spec.width * 0.48;
      const hl = spec.length * 0.48;
      const topY = v.y + spec.height;
      if (Math.abs(lx) < hw + 0.18 && Math.abs(lz) < hl + 0.18 && y >= topY - 0.55) {
        if (topY > bestY) bestY = topY;
      }
    }
    return bestY;
  }

  private resolveVehicleFootCollision(x: number, z: number, y: number, radius: number): [number, number] {
    let rx = x;
    let rz = z;
    for (const v of this.vehicles) {
      if (v.id === this.activeVehicleId) continue;
      const spec = VEHICLE_SPECS[v.kind];
      if (spec.category === 'watercraft') continue;
      const dx = rx - v.x;
      const dz = rz - v.z;
      if (dx * dx + dz * dz > 64) continue;
      const topY = v.y + spec.height;
      if (y >= topY - 0.45) continue;
      const cos = Math.cos(v.yaw);
      const sin = Math.sin(v.yaw);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      const hw = spec.width * 0.48 + radius;
      const hl = spec.length * 0.48 + radius;
      if (Math.abs(lx) < hw && Math.abs(lz) < hl) {
        const penX = hw - Math.abs(lx);
        const penZ = hl - Math.abs(lz);
        let pushLx = 0;
        let pushLz = 0;
        if (penX < penZ) {
          pushLx = lx >= 0 ? penX : -penX;
        } else {
          pushLz = lz >= 0 ? penZ : -penZ;
        }
        rx += pushLx * cos + pushLz * sin;
        rz += -pushLx * sin + pushLz * cos;
      }
    }
    return [rx, rz];
  }

  private getNearestFuelStation(x: number, z: number): FuelStationInfo | null {
    for (const fs of FUEL_STATIONS) {
      if (Math.hypot(x - fs.x, z - fs.z) <= fs.radius) return fs;
    }
    return null;
  }

  private getNearestWorkshop(x: number, z: number): WorkshopInfo | null {
    for (const ws of WORKSHOPS) {
      if (Math.hypot(x - ws.x, z - ws.z) <= ws.radius) return ws;
    }
    return null;
  }

  private tryRefuel(dt: number) {
    if (!this.activeVehicleId) return;
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh || veh.isWrecked) return;
    const fs = this.getNearestFuelStation(veh.x, veh.z);
    if (!fs || Math.abs(veh.speed) > 2.5) {
      this.isRefueling = false;
      return;
    }
    if (veh.fuel < 99.5) {
      if (!this.refuelPaidSession) {
        if (this.cash < REFUEL_COST) {
          this.isRefueling = false;
          this.showToast(`Need $${REFUEL_COST} cash to refuel!`);
          return;
        }
        this.cash -= REFUEL_COST;
        this.refuelPaidSession = true;
        this.saveProgress();
        this.showToast(`Refueling (-$${REFUEL_COST})`);
      }
      veh.fuel = Math.min(100, veh.fuel + dt * 36);
      this.isRefueling = true;
      this.refuelTickAccum += dt;
      if (this.refuelTickAccum > 0.25) {
        this.refuelTickAccum = 0;
        this.audio.playRefuelTick();
      }
    } else {
      this.isRefueling = false;
      this.refuelPaidSession = false;
    }
  }

  private repairActiveVehicleNow() {
    if (!this.activeVehicleId) return;
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh) return;
    const ws = this.getNearestWorkshop(veh.x, veh.z);
    if (!ws) return;
    if (!this.repairPaidSession && veh.hp < veh.maxHp - 0.5) {
      if (this.cash < REPAIR_COST) {
        this.showToast(`Need $${REPAIR_COST} cash for repairs!`);
        return;
      }
      this.cash -= REPAIR_COST;
      this.repairPaidSession = true;
      this.saveProgress();
    }

    veh.hp = veh.maxHp;
    veh.isWrecked = false;
    veh.partsOpen.hood = false;
    veh.rig.paintMat.color.setHex(veh.rig.originalPaintColor);
    veh.rig.paintMat.roughness = veh.kind === 'bus' ? 0.42 : 0.2;
    veh.rig.paintMat.metalness = veh.kind === 'bus' ? 0.25 : 0.74;
    this.updateVehicleDamageVisuals(veh);
    this.isRepairing = false;
    this.repairPaidSession = false;
    this.audio.playRepairChime();
    this.showToast(`${VEHICLE_SPECS[veh.kind].name} Repaired (-$${REPAIR_COST})`);
    this.emitHud(true);
  }

  private tryAutoWorkshopRepair(dt: number) {
    if (!this.activeVehicleId) {
      this.isRepairing = false;
      return;
    }
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh) return;
    const ws = this.getNearestWorkshop(veh.x, veh.z);
    if (!ws || Math.abs(veh.speed) > 2.5) {
      this.isRepairing = false;
      return;
    }
    if (veh.hp < veh.maxHp) {
      if (!this.repairPaidSession) {
        if (this.cash < REPAIR_COST) {
          this.isRepairing = false;
          this.showToast(`Need $${REPAIR_COST} cash to repair!`);
          return;
        }
        this.cash -= REPAIR_COST;
        this.repairPaidSession = true;
        this.saveProgress();
        this.showToast(`Workshop Repairing (-$${REPAIR_COST})`);
      }
      veh.hp = Math.min(veh.maxHp, veh.hp + dt * 55);
      this.isRepairing = true;
      this.updateVehicleDamageVisuals(veh);
      this.repairTickAccum += dt;
      if (veh.hp >= veh.maxHp - 0.1) {
        this.repairActiveVehicleNow();
      } else if (this.repairTickAccum > 0.35) {
        this.repairTickAccum = 0;
        this.audio.playRefuelTick();
      }
    } else {
      this.isRepairing = false;
    }
  }

  // --- Day/Night Cycle & Rain System ---
  private updateAtmosphereAndRain(dt: number) {
    if (this.homeState === 'sleeping') {
      this.timeOfDayHours = (this.timeOfDayHours + dt * 3.6) % 24;
    } else if (this.settings.timeMode === 'cycle') {
      this.timeOfDayHours = (this.timeOfDayHours + dt * 0.14) % 24;
    } else if (this.settings.timeMode === 'day') {
      this.timeOfDayHours = 13.5;
    } else {
      this.timeOfDayHours = 23.0;
    }

    const h = this.timeOfDayHours;
    let dayFactor = 0;
    if (h >= 8 && h <= 17) dayFactor = 1;
    else if (h > 5 && h < 8) dayFactor = (h - 5) / 3;
    else if (h > 17 && h < 20) dayFactor = 1 - (h - 17) / 3;

    const sunsetFactor =
      (h >= 5.5 && h <= 8.5 ? Math.sin(((h - 5.5) / 3) * Math.PI) : 0) +
      (h >= 16.5 && h <= 19.5 ? Math.sin(((h - 16.5) / 3) * Math.PI) : 0);

    const nightFactor = 1 - dayFactor;
    this.setCityNightIntensity(nightFactor);

    _skyTemp.copy(_nightColor).lerp(_dayColor, dayFactor);
    if (sunsetFactor > 0.01) {
      _skyTemp.lerp(_sunsetColor, Math.min(0.6, sunsetFactor * 0.65));
    }
    if (this.settings.rainEnabled) {
      _skyTemp.lerp(_rainSkyColor, 0.55);
    }

    (this.scene.background as THREE.Color).copy(_skyTemp);
    if (this.scene.fog instanceof THREE.FogExp2) {
      _fogTemp.copy(_skyTemp);
      this.scene.fog.color.copy(_fogTemp);
      this.scene.fog.density = this.settings.rainEnabled ? 0.004 : 0.0011;
    }

    this.hemiLight.intensity = THREE.MathUtils.lerp(0.24, 0.74, dayFactor) * (this.settings.rainEnabled ? 0.8 : 1);
    this.sunLight.intensity = THREE.MathUtils.lerp(0.22, 1.85, dayFactor) * (this.settings.rainEnabled ? 0.55 : 1);
    this.sunLight.color.setHex(dayFactor < 0.2 ? 0x93c5fd : sunsetFactor > 0.35 ? 0xfdba74 : 0xfff4d6);

    const sunAngle = ((h - 6) / 12) * Math.PI;
    const sunElev = Math.max(22, Math.sin(sunAngle) * 145);
    const sunSide = Math.cos(sunAngle) * 140;
    this.sunLight.position.set(this.playerX + sunSide, sunElev, this.playerZ + 65);
    this.sunLight.target.position.set(this.playerX, 0, this.playerZ);

    (this.starsPoints.material as THREE.PointsMaterial).opacity =
      this.settings.rainEnabled ? 0 : Math.max(0, nightFactor * 0.9);
    this.starsPoints.position.set(this.playerX, 0, this.playerZ);

    this.rainMesh.visible = this.settings.rainEnabled;
    if (this.settings.rainEnabled) {
      const cx = this.camera.position.x;
      const cz = this.camera.position.z;
      _quat.setFromEuler(new THREE.Euler(0.08, 0, 0.06));
      _scale.setScalar(1);
      for (let i = 0; i < RAIN_COUNT; i++) {
        const drop = this.rainDrops[i];
        drop.y -= drop.spd * dt;
        drop.x -= 2.5 * dt;
        if (drop.y < 0) {
          drop.y = 24 + Math.random() * 6;
          drop.x = (Math.random() - 0.5) * 56;
          drop.z = (Math.random() - 0.5) * 56;
        }
        _pos.set(cx + drop.x, drop.y, cz + drop.z);
        _mat4.compose(_pos, _quat, _scale);
        this.rainMesh.setMatrixAt(i, _mat4);
      }
      this.rainMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private updateMissionsAndRobbery(dt: number, elapsed: number) {
    // Store cooldowns tick down
    this.storeCooldowns.forEach((val, key) => {
      const next = val - dt;
      if (next <= 0) this.storeCooldowns.delete(key);
      else this.storeCooldowns.set(key, next);
    });

    // Robbery Progress
    if (this.activeRobbery) {
      const rob = this.activeRobbery;
      const targetPos =
        rob.kind === 'mart'
          ? FUEL_STATIONS.find((f) => f.id === rob.id)?.martPos
          : BANKS.find((b) => b.id === rob.id)?.vaultPos;
      if (!targetPos || this.activeVehicleId || Math.hypot(this.playerX - targetPos.x, this.playerZ - targetPos.z) > 6.5) {
        this.activeRobbery = null;
        this.showToast('Robbery aborted — left register/vault!');
      } else {
        rob.progress += dt;
        if (rob.progress >= rob.duration) {
          const payout = rob.kind === 'bank' ? BANK_ROBBERY_PAYOUT : MART_ROBBERY_PAYOUT;
          this.cash += payout;
          this.storeCooldowns.set(rob.id, rob.kind === 'bank' ? 140 : 90);
          this.addWantedHeat(rob.kind === 'bank' ? 230 : 95);
          this.saveProgress();
          this.audio.playRepairChime();
          this.showToast(`${rob.name} Robbed! +$${payout} · Police Inbound!`);
          if (rob.kind === 'bank' && this.activeMission?.id === 'heist_trio' && this.activeMission.step === 0) {
            this.activeMission.heistRobbed = true;
            this.activeMission.step = 1;
            this.activeMission.dialogue = 'Stamo: We got the cash! Lose all Wanted Stars to finish the job!';
            this.activeMission.dialogueTimer = 6;
            this.clearWaypoint();
          }
          this.activeRobbery = null;
          this.emitHud(true);
        }
      }
    }

    // Active Mission Logic
    const m = this.activeMission;
    if (!m) {
      this.missionGateMesh.visible = false;
      return;
    }
    if (m.dialogueTimer > 0) {
      m.dialogueTimer -= dt;
      if (m.dialogueTimer <= 0) m.dialogue = null;
    }
    if (m.timerSec !== null) {
      m.timerSec -= dt;
      if (m.timerSec <= 0) {
        this.showToast('Mission Failed — Time expired!');
        this.abortMission();
        return;
      }
    }

    const activeVeh = this.activeVehicleId ? this.vehicles.find((v) => v.id === this.activeVehicleId) : null;

    if (m.id === 'kiefer_bolide') {
      if (m.step === 0 && activeVeh?.id === 'vip_bolide') {
        m.step = 1;
        m.dialogue = 'Kiefer: Nice! Now bring that Bolide fast to Kulfi Harbor Docks!';
        m.dialogueTimer = 6;
        this.setWaypoint(HARBOR_INFO.x, HARBOR_INFO.z, 'Kulfi Harbor Delivery');
      } else if (m.step === 1 && activeVeh?.id === 'vip_bolide') {
        if (Math.hypot(activeVeh.x - HARBOR_INFO.x, activeVeh.z - HARBOR_INFO.z) < 28) {
          this.completeMission('kiefer_bolide');
        }
      }
    } else if (m.id === 'stamo_convoy') {
      const aliveRivals = this.npcs.filter((n) => n.isRival && n.downedTimer <= 0).length;
      if (m.step === 0 && aliveRivals === 0) {
        m.step = 1;
        m.dialogue = 'Stamo: Tunnel is clear! Meet me back outside Kulfi Palace Diner.';
        m.dialogueTimer = 6;
        const giverPos = getMissionDef('stamo_convoy').giverPos;
        this.setWaypoint(giverPos.x, giverPos.z, 'Meet Stamo');
      } else if (m.step === 1) {
        const giverPos = getMissionDef('stamo_convoy').giverPos;
        if (Math.hypot(this.playerX - giverPos.x, this.playerZ - giverPos.z) < 9) {
          this.completeMission('stamo_convoy');
        }
      }
    } else if (m.id === 'joy_runway') {
      if (activeVeh?.kind === 'plane') {
        const target = SKY_RING_TARGETS[m.step];
        if (target) {
          this.missionGateMesh.visible = true;
          this.missionGateMesh.position.set(target.x, target.y, target.z);
          this.missionGateMesh.rotation.y = elapsed * 1.4;
          if (!this.waypoint || Math.hypot(this.waypoint.x - target.x, this.waypoint.z - target.z) > 5) {
            this.setWaypoint(target.x, target.z, target.label);
          }
          if (Math.hypot(activeVeh.x - target.x, activeVeh.y - target.y, activeVeh.z - target.z) < 16) {
            this.audio.playRepairChime();
            m.step++;
            if (m.step >= SKY_RING_TARGETS.length) {
              this.completeMission('joy_runway');
            } else {
              const nxt = SKY_RING_TARGETS[m.step];
              this.setWaypoint(nxt.x, nxt.z, nxt.label);
              this.showToast(`Sky Ring Cleared! Head to ${nxt.label}`);
            }
          }
        }
      } else {
        this.missionGateMesh.visible = false;
      }
    } else if (m.id === 'heist_trio') {
      if (m.step === 1 && this.wantedLevel === 0) {
        this.completeMission('heist_trio');
      }
    } else if (m.id === 'joy_race') {
      const cp = RACE_CHECKPOINTS[m.step];
      if (cp) {
        this.missionGateMesh.visible = true;
        this.missionGateMesh.position.set(cp.x, 3.6, cp.z);
        this.missionGateMesh.rotation.y = elapsed * 1.6;
          if (Math.hypot(this.playerX - cp.x, this.playerZ - cp.z) < 13) {
            this.audio.playRepairChime();
            m.step++;
            if (m.step >= RACE_CHECKPOINTS.length) {
              this.completeMission('joy_race');
            } else {
              const nxt = RACE_CHECKPOINTS[m.step];
              this.setWaypoint(nxt.x, nxt.z, nxt.label);
              this.showToast(`Checkpoint ${m.step}/${RACE_CHECKPOINTS.length}!`);
            }
          }
        }
      } else if (m.id === 'stamo_fire') {
        const aliveTargets = this.vehicles.filter((v) => v.id.startsWith('rival_veh_') && !v.isWrecked).length;
        if (m.step === 0 && aliveTargets === 0) {
          m.step = 1;
          m.dialogue = 'Stamo: Blockade smashed! Head back to Fire Station 7 South Bay.';
          m.dialogueTimer = 6;
          const gp = getMissionDef('stamo_fire').giverPos;
          this.setWaypoint(gp.x, gp.z, 'Return to Stamo');
        } else if (m.step === 1) {
          const gp = getMissionDef('stamo_fire').giverPos;
          if (Math.hypot(this.playerX - gp.x, this.playerZ - gp.z) < 12) {
            this.completeMission('stamo_fire');
          }
        }
      } else if (m.id === 'kiefer_smuggler') {
        const g = BOAT_SMUGGLE_GATES[m.step];
        if (g && activeVeh && VEHICLE_SPECS[activeVeh.kind].category === 'watercraft') {
          this.missionGateMesh.visible = true;
          this.missionGateMesh.position.set(g.x, WATER_LEVEL + 2.8, g.z);
          this.missionGateMesh.rotation.y = elapsed * 1.4;
          if (Math.hypot(activeVeh.x - g.x, activeVeh.z - g.z) < 18) {
            this.audio.playRepairChime();
            m.step++;
            if (m.step >= BOAT_SMUGGLE_GATES.length) {
              this.completeMission('kiefer_smuggler');
            } else {
              const nxt = BOAT_SMUGGLE_GATES[m.step];
              this.setWaypoint(nxt.x, nxt.z, nxt.label);
              this.showToast(`Buoy ${m.step}/${BOAT_SMUGGLE_GATES.length} Cleared!`);
            }
          }
        } else {
          this.missionGateMesh.visible = false;
        }
      } else if (m.id === 'joy_palma_express') {
        const cp = PALMA_HIGHWAY_CHECKPOINTS[m.step];
        if (cp) {
          this.missionGateMesh.visible = true;
          this.missionGateMesh.position.set(cp.x, 3.8, cp.z);
          this.missionGateMesh.rotation.y = elapsed * 1.5;
          if (Math.hypot(this.playerX - cp.x, this.playerZ - cp.z) < 18) {
            this.audio.playRepairChime();
            m.step++;
            if (m.step >= PALMA_HIGHWAY_CHECKPOINTS.length) {
              this.completeMission('joy_palma_express');
            } else {
              const nxt = PALMA_HIGHWAY_CHECKPOINTS[m.step];
              this.setWaypoint(nxt.x, nxt.z, nxt.label);
              this.showToast(`Highway Sector ${m.step}/${PALMA_HIGHWAY_CHECKPOINTS.length}!`);
            }
          }
        }
      }
  }

  private completeMission(id: MissionId) {
    const def = getMissionDef(id);
    this.cash += def.reward;
    if (!this.completedMissions.includes(id)) {
      this.completedMissions.push(id);
    }
    this.cleanupMissionEntities();
    this.activeMission = null;
    this.missionGateMesh.visible = false;
    this.clearWaypoint();
    this.saveProgress();
    this.audio.playRepairChime();
    this.showToast(`Mission Passed: ${def.title}! +$${def.reward}`);
    this.emitHud(true);
  }

  // --- Main Loop ---
  private update(dt: number, elapsed: number, nowMs: number) {
    this.updateOcean(elapsed);
    this.updateAtmosphereAndRain(dt);

    // Home Door Smooth Swing
    this.homeDoorProgress = THREE.MathUtils.lerp(
      this.homeDoorProgress,
      this.homeDoorOpen ? 1 : 0,
      1 - Math.exp(-9 * dt)
    );
    this.homeDoorPivot.rotation.y = this.homeDoorProgress * 1.45;

    if (this.statusToastTimer > 0) {
      this.statusToastTimer -= dt;
      if (this.statusToastTimer <= 0) this.statusToast = null;
    }
    if (this.hitSparkTimer > 0) {
      this.hitSparkTimer -= dt;
      if (this.hitSparkTimer <= 0) this.hitSparkGroup.visible = false;
    }
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= dt;
      if (this.muzzleFlashTimer <= 0) this.rau.muzzleFlash.visible = false;
    }
    if (this.shockwaveTimer > 0) {
      this.shockwaveTimer -= dt;
      const p = 1 - this.shockwaveTimer / 0.55;
      this.shockwaveMesh.scale.setScalar(1 + p * 11);
      (this.shockwaveMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - p) * 0.6);
      if (this.shockwaveTimer <= 0) this.shockwaveMesh.visible = false;
    }

    if (this.camShake > 0) {
      this.camShake = Math.max(0, this.camShake - dt * 1.9);
    }

    // Taxi Fare Side-Mission Update
    if (this.taxiJob) {
      const activeVeh = this.activeVehicleId ? this.vehicles.find((v) => v.id === this.activeVehicleId) : null;
      if (!activeVeh || activeVeh.kind !== 'taxi') {
        this.taxiJob = null;
        this.clearWaypoint();
      } else if (Math.hypot(activeVeh.x - this.taxiJob.targetX, activeVeh.z - this.taxiJob.targetZ) < 12 && Math.abs(activeVeh.speed) < 6) {
        if (this.taxiJob.phase === 'pickup') {
          const drop = TAXI_LOCATIONS[this.taxiJob.dropoffIdx];
          this.taxiJob.phase = 'dropoff';
          this.taxiJob.targetX = drop.x;
          this.taxiJob.targetZ = drop.z;
          this.taxiJob.targetLabel = drop.label;
          this.audio.playRepairChime();
          this.setWaypoint(drop.x, drop.z, `Dropoff: ${drop.label}`);
          this.showToast(`${this.taxiJob.passengerName} aboard! Drive to ${drop.label}.`);
        } else {
          const pay = this.taxiJob.fareReward;
          this.cash += pay;
          this.saveProgress();
          this.audio.playRepairChime();
          this.showToast(`Taxi Fare Complete! Earned +$${pay}`);
          this.taxiJob = null;
          this.clearWaypoint();
          this.emitHud(true);
        }
      }
    }

    // Slower Wanted Decay + Dynamic Cop Reinforcements + Police Roadblocks at 3+ Stars
    if (this.wantedLevel > 0) {
      const copNearby = this.npcs.some(
        (n) => n.isPolice && n.downedTimer <= 0 && Math.hypot(n.x - this.playerX, n.z - this.playerZ) < 62
      );
      if (copNearby) {
        this.wantedDecayTimer = Math.max(this.wantedDecayTimer, 22);
      } else {
        this.wantedDecayTimer -= dt;
        if (this.wantedDecayTimer <= 0) {
          this.wantedHeat = Math.max(0, this.wantedHeat - dt * 3.2);
          this.wantedLevel = this.wantedHeat <= 2 ? 0 : Math.min(5, Math.ceil(this.wantedHeat / 115));
        }
      }

      this.copReinforceTimer -= dt;
      if (this.wantedLevel >= 2 && this.copReinforceTimer <= 0) {
        this.copReinforceTimer = this.wantedLevel >= 3 ? 7.5 : 10.0;
        const nearbyCops = this.npcs.filter(
          (n) => n.isPolice && n.downedTimer <= 0 && !n.inVehicleId && Math.hypot(n.x - this.playerX, n.z - this.playerZ) < 75
        ).length;
        if (nearbyCops < this.wantedLevel * 2 && this.npcs.length < 135) {
          const ang = Math.random() * Math.PI * 2;
          const sx = this.playerX + Math.cos(ang) * 46;
          const sz = this.playerZ + Math.sin(ang) * 46;
          if (getTerrainHeight(sx, sz) > WATER_LEVEL) {
            this.spawnNpc(`cop_backup_${Math.floor(nowMs)}`, sx, sz, true, null, 'z');
          }
        }
      }
    }
    this.audio.updatePoliceSiren(this.wantedLevel > 0, elapsed);

    const activeVehFire = this.activeVehicleId ? this.vehicles.find((v) => v.id === this.activeVehicleId) : null;
    const canFireNow =
      (!this.activeVehicleId || (activeVehFire && VEHICLE_SPECS[activeVehFire.kind].category !== 'aircraft' && this.equippedWeapon !== 'fists'));
    if (
      (this.isMouseDown || this.virtualFire) &&
      !this.isUiModalOpen &&
      canFireNow &&
      !this.vehicleTransition &&
      !this.isDead &&
      this.homeState === 'none'
    ) {
      const def = WEAPON_DEFS.find((w) => w.id === this.equippedWeapon);
      if (def?.auto || this.virtualFire) {
        this.fireEquippedWeapon(nowMs);
      }
    }

    if (!this.isDead) {
      if (this.vehicleTransition) {
        this.updateVehicleTransition(dt);
      } else if (this.activeVehicleId) {
        this.updatePlayerDriving(dt, nowMs);
      } else {
        this.updatePlayerOnFoot(dt, elapsed);
      }
    }

    this.updateMissionsAndRobbery(dt, elapsed);
    this.updateProjectiles(dt);
    this.updateVehicles(dt, elapsed, nowMs);
    this.updateParticles(dt);
    this.updateNpcs(dt, nowMs);
    this.updateNearbyPartPrompt();
    this.updateWorldProximityPrompts();
    this.updateNavigationArrows(elapsed);
    this.updateCamera(dt);
    this.updateAimTargetLock();

    if (nowMs - this.lastHudEmit > 60) {
      this.lastHudEmit = nowMs;
      this.emitHud(false);
    }
  }

  private updateVehicleTransition(dt: number) {
    const tr = this.vehicleTransition;
    if (!tr) return;
    tr.progress += dt / tr.duration;
    const t = Math.min(1, tr.progress);
    const veh = this.vehicles.find((v) => v.id === tr.vehId);

    this.playerX = THREE.MathUtils.lerp(tr.startX, tr.endX, t);
    this.playerY = THREE.MathUtils.lerp(tr.startY, tr.endY, t) + Math.sin(t * Math.PI) * 0.22;
    this.playerZ = THREE.MathUtils.lerp(tr.startZ, tr.endZ, t);
    this.rau.root.visible = true;
    this.rau.root.position.set(this.playerX, this.playerY, this.playerZ);
    if (veh) {
      this.rau.root.rotation.y = veh.yaw + Math.PI;
    }
    setCharacterFirstPerson(this.rau, false, false);
    animateCharacterRig(this.rau, t > 0.5 && tr.type === 'enter' ? 'sit' : 'walk', t * 6, 0, dt);

    if (t >= 1) {
      if (veh && VEHICLE_SPECS[veh.kind].hasDoors) {
        veh.partsOpen.frontLeftDoor = false;
        this.audio.playDoorLatch();
      }
      if (tr.type === 'enter' && veh) {
        this.activeVehicleId = veh.id;
        if (this.isFirstPerson) {
          this.camYaw = 0;
          this.camPitch = -0.11;
        }
      } else {
        this.playerY = Math.max(WATER_LEVEL - 0.72, getTerrainHeight(this.playerX, this.playerZ, this.playerY));
        this.isGrounded = true;
      }
      this.vehicleTransition = null;
      this.emitHud(true);
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const tr = this.tracers[i];
      tr.age += dt;
      (tr.line.material as THREE.LineBasicMaterial).opacity = Math.max(0, 1 - tr.age / 0.12);
      if (tr.age >= 0.12) {
        this.scene.remove(tr.line);
        tr.line.geometry.dispose();
        (tr.line.material as THREE.Material).dispose();
        this.tracers.splice(i, 1);
      }
    }

    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.age += dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.z += r.vz * dt;
      r.mesh.position.set(r.x, r.y, r.z);

      this.spawnParticle(r.x, r.y, r.z, 0, 0.4, 0, 0.45, 0.2, 0.65, 0xe2e8f0);

      let exploded = r.y <= getTerrainHeight(r.x, r.z, r.y) + 0.15 || r.age > 3.2;
      if (!exploded) {
        for (const b of this.colliders) {
          if (r.x >= b.minX && r.x <= b.maxX && r.z >= b.minZ && r.z <= b.maxZ && r.y <= b.maxY) {
            exploded = true;
            break;
          }
        }
      }
      if (!exploded) {
        for (const v of this.vehicles) {
          if (Math.hypot(r.x - v.x, r.z - v.z) < 2.2 && Math.abs(r.y - v.y) < 2.6) {
            exploded = true;
            break;
          }
        }
      }
      if (!exploded) {
        for (const n of this.npcs) {
          if (!n.inVehicleId && n.downedTimer <= 0 && !n.isNamedGiver && Math.hypot(r.x - n.x, r.z - n.z) < 1.1 && r.y < 1.9) {
            exploded = true;
            break;
          }
        }
      }

      if (exploded) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        (r.mesh.material as THREE.Material).dispose();
        this.rockets.splice(i, 1);
        this.detonateRocket(r.x, r.y, r.z);
      }
    }
  }

  private updatePlayerOnFoot(dt: number, elapsed: number) {
    this.isFlying = false;
    this.rau.root.visible = !this.isFirstPerson || this.equippedWeapon !== 'fists';
    if (this.playerPunchTimer > 0) {
      this.playerPunchTimer = Math.max(0, this.playerPunchTimer - dt);
    }

    if (this.homeState === 'sleeping') {
      this.sleepTimer -= dt;
      this.rau.root.position.set(HOME_INFO.bedPos.x, 0.72, HOME_INFO.bedPos.z);
      this.rau.root.rotation.y = HOME_INFO.bedPos.yaw;
      setCharacterFirstPerson(this.rau, false, false);
      animateCharacterRig(this.rau, 'sleep', elapsed, 0, dt);
      if (this.sleepTimer <= 0) {
        this.homeState = 'none';
        this.playerHealth = 100;
        this.wantedLevel = 0;
        this.wantedHeat = 0;
        this.playerX = HOME_INFO.bedPos.x - 2.1;
        this.playerZ = HOME_INFO.bedPos.z;
        this.playerY = 0;
        this.showToast('Rested! Health 100% & Wanted Cleared.');
        this.emitHud(true);
      }
      return;
    }

    const kbFwd = (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0);
    const kbRgt = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
    const forwardInput = THREE.MathUtils.clamp(kbFwd + this.virtualMoveY, -1, 1);
    const rightInput = THREE.MathUtils.clamp(kbRgt + this.virtualMoveX, -1, 1);

    if (this.homeState === 'sitting') {
      if (Math.abs(forwardInput) > 0.1 || Math.abs(rightInput) > 0.1) {
        this.homeState = 'none';
      } else {
        this.rau.root.position.set(HOME_INFO.sofaPos.x, 0.24, HOME_INFO.sofaPos.z);
        this.rau.root.rotation.y = HOME_INFO.sofaPos.yaw;
        setCharacterFirstPerson(this.rau, this.isFirstPerson, false);
        animateCharacterRig(this.rau, 'sit', elapsed, 0, dt);
        return;
      }
    }

    const isRunning = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.virtualSprint);
    const fwdX = -Math.sin(this.camYaw);
    const fwdZ = -Math.cos(this.camYaw);
    const rgtX = Math.cos(this.camYaw);
    const rgtZ = -Math.sin(this.camYaw);

    let moveX = fwdX * forwardInput + rgtX * rightInput;
    let moveZ = fwdZ * forwardInput + rgtZ * rightInput;
    const moveLen = Math.hypot(moveX, moveZ);

    const terrainY = getTerrainHeight(this.playerX, this.playerZ, this.playerY);
    const inWaterNow = terrainY < WATER_LEVEL - 0.14;
    this.isSwimming = inWaterNow;

    let animState: CharacterAnimState = inWaterNow ? 'swim' : 'idle';

    if (moveLen > 0.02) {
      const mag = Math.min(1, moveLen);
      moveX /= moveLen;
      moveZ /= moveLen;
      const moveSpeed = (inWaterNow ? (isRunning ? 6.2 : 3.8) : isRunning ? 10.6 : 5.3) * mag;
      const [bx, bz] = this.resolveBuildingCollision(
        this.playerX + moveX * moveSpeed * dt,
        this.playerZ + moveZ * moveSpeed * dt,
        0.45,
        this.playerY
      );
      const [rx, rz] = this.resolveVehicleFootCollision(bx, bz, this.playerY, 0.42);
      this.playerX = rx;
      this.playerZ = rz;

      if (!this.isFirstPerson && this.equippedWeapon === 'fists') {
        const targetYaw = Math.atan2(moveX, moveZ);
        let diff = targetYaw - this.playerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.playerYaw += diff * Math.min(1, 12 * dt);
      }

      this.playerWalkPhase += dt * (inWaterNow ? 8.5 : isRunning ? 13 : 8);
      if (!inWaterNow) animState = isRunning ? 'run' : 'walk';

      if (inWaterNow && Math.random() < 0.35) {
        this.spawnParticle(
          this.playerX,
          WATER_LEVEL + 0.06,
          this.playerZ,
          (Math.random() - 0.5) * 1.1,
          0.9,
          (Math.random() - 0.5) * 1.1,
          0.45,
          0.18,
          0.65,
          0xe0f7fa
        );
      }
    } else {
      this.playerWalkPhase += dt * (inWaterNow ? 3.2 : 1.4);
    }

    if (this.isFirstPerson || this.equippedWeapon !== 'fists') {
      this.playerYaw = this.camYaw + Math.PI;
    }

    const vehSurfaceY = this.getVehicleRoofHeightAt(this.playerX, this.playerZ, this.playerY);
    const groundNow = Math.max(getTerrainHeight(this.playerX, this.playerZ, this.playerY), vehSurfaceY);
    if (this.isSwimming && vehSurfaceY < WATER_LEVEL) {
      const swimSurfaceY = WATER_LEVEL - 0.72 + Math.sin(elapsed * 2.5) * 0.04;
      this.playerY = THREE.MathUtils.lerp(this.playerY, swimSurfaceY, 1 - Math.exp(-8 * dt));
      this.playerVy = 0;
      this.isGrounded = true;
    } else if (!this.isGrounded || this.playerVy !== 0 || this.playerY > groundNow + 0.04) {
      this.playerVy -= 22 * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY <= groundNow) {
        this.playerY = groundNow;
        this.playerVy = 0;
        this.isGrounded = true;
      } else {
        animState = 'jump';
      }
    } else {
      this.playerY = groundNow;
    }

    setCharacterFirstPerson(
      this.rau,
      this.isFirstPerson,
      this.equippedWeapon !== 'fists' && !this.isSwimming
    );
    this.rau.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.rau.root.rotation.y = this.isFirstPerson ? this.camYaw + Math.PI : this.playerYaw;
    this.rau.shadow.visible = !this.isSwimming && !this.isFirstPerson;
    this.rau.shadow.position.y = Math.max(0.02, groundNow - this.playerY + 0.02);

    animateCharacterRig(
      this.rau,
      animState,
      this.playerWalkPhase,
      this.playerPunchTimer,
      dt,
      this.equippedWeapon !== 'fists' && !this.isSwimming
    );
    this.audio.stopEngine();

    if (this.playerHealth < 100 && this.wantedLevel === 0) {
      this.playerHealth = Math.min(100, this.playerHealth + dt * 1.4);
    }
  }

  private updatePlayerDriving(dt: number, nowMs: number) {
    const veh = this.vehicles.find((v) => v.id === this.activeVehicleId);
    if (!veh || veh.isWrecked) {
      this.activeVehicleId = null;
      this.isFlying = false;
      return;
    }

    const spec = VEHICLE_SPECS[veh.kind];
    const kbThrottle = (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0);
    const kbSteer = (this.keys['KeyA'] ? 1 : 0) - (this.keys['KeyD'] ? 1 : 0);
    const throttle = THREE.MathUtils.clamp(kbThrottle + this.virtualMoveY, -1, 1);
    const steerInput = THREE.MathUtils.clamp(kbSteer - this.virtualMoveX, -1, 1);
    const handbrake = Boolean(this.keys['Space'] || this.virtualBrake);

    // WATERCRAFT BOAT & YACHT PHYSICS
    if (spec.category === 'watercraft') {
      this.isFlying = false;
      const canPower = veh.engineOn && veh.fuel > 0;
      if (throttle > 0 && canPower) {
        veh.speed = Math.min(spec.maxSpeed, veh.speed + spec.accel * dt);
      } else if (throttle < 0) {
        veh.speed = Math.max(-9, veh.speed - spec.brake * dt);
      } else {
        veh.speed *= Math.exp(-1.1 * dt);
      }
      veh.steerAngle = THREE.MathUtils.lerp(veh.steerAngle, steerInput * 0.55, 1 - Math.exp(-7 * dt));
      const speedTurn = Math.min(1, 0.28 + Math.abs(veh.speed) / 14);
      veh.yaw += veh.steerAngle * spec.turnSpeed * speedTurn * (veh.speed >= -0.2 ? 1 : -1) * dt;
      veh.roll = THREE.MathUtils.lerp(veh.roll, -steerInput * Math.min(0.22, Math.abs(veh.speed) * 0.01), dt * 5);
      veh.pitch = THREE.MathUtils.lerp(veh.pitch, throttle * 0.065, dt * 4);

      const bFwdX = -Math.sin(veh.yaw);
      const bFwdZ = -Math.cos(veh.yaw);
      veh.velX = bFwdX * veh.speed;
      veh.velZ = bFwdZ * veh.speed;
      const nX = THREE.MathUtils.clamp(veh.x + veh.velX * dt, WORLD_MIN + 24, WORLD_MAX - 24);
      const nZ = THREE.MathUtils.clamp(veh.z + veh.velZ * dt, WORLD_MIN + 24, WORLD_MAX - 24);
      const nextGround = getTerrainHeight(nX, nZ, WATER_LEVEL);
      if (nextGround < WATER_LEVEL - 0.16) {
        veh.x = nX;
        veh.z = nZ;
      } else {
        veh.speed *= -0.25;
        veh.velX = 0;
        veh.velZ = 0;
      }
      veh.y = WATER_LEVEL - 0.12 + Math.sin(nowMs * 0.003 + veh.x * 0.08) * 0.06;
      if (veh.engineOn) {
        veh.fuel = Math.max(0, veh.fuel - spec.fuelBurnRate * (0.1 + Math.abs(veh.speed) / spec.maxSpeed) * dt);
      }
      if (Math.abs(veh.speed) > 3.5 && Math.random() < 0.65) {
        const backX = Math.sin(veh.yaw);
        const backZ = Math.cos(veh.yaw);
        this.spawnParticle(
          veh.x + backX * (spec.length * 0.48),
          WATER_LEVEL + 0.14,
          veh.z + backZ * (spec.length * 0.48),
          backX * 2.2 + (Math.random() - 0.5) * 1.4,
          0.9 + Math.random() * 0.7,
          backZ * 2.2 + (Math.random() - 0.5) * 1.4,
          0.6,
          0.35,
          1.35,
          0xe0f7fa
        );
      }

      const [sx, sy, sz] = spec.driverSeatLocal;
      const cos = Math.cos(veh.yaw);
      const sin = Math.sin(veh.yaw);
      this.playerX = veh.x + sx * cos + sz * sin;
      this.playerZ = veh.z - sx * sin + sz * cos;
      this.playerY = veh.y + sy - 0.54;
      this.rau.root.visible = !this.isFirstPerson;
      setCharacterFirstPerson(this.rau, this.isFirstPerson, false);
      this.rau.root.position.set(this.playerX, this.playerY, this.playerZ);
      this.rau.root.rotation.y = veh.yaw + Math.PI;
      animateCharacterRig(this.rau, 'sit', 0, 0, dt);
      this.audio.updateEngine(veh.engineOn, veh.engineOn ? 0.25 + (Math.abs(veh.speed) / spec.maxSpeed) * 0.75 : 0, veh.kind === 'yacht');
      return;
    }

    // AIRCRAFT FLIGHT PHYSICS
    if (veh.kind === 'plane') {
      const canPower = veh.engineOn && veh.fuel > 0;
      const groundY = getTerrainHeight(veh.x, veh.z, veh.y);
      const airborne = veh.y > groundY + 0.35;
      this.isFlying = airborne;

      if (throttle > 0 && canPower) {
        veh.speed = Math.min(spec.maxSpeed, veh.speed + spec.accel * dt);
      } else if (throttle < 0) {
        veh.speed = Math.max(airborne ? 20 : -5, veh.speed - spec.brake * dt);
      } else if (airborne && canPower) {
        veh.speed = THREE.MathUtils.lerp(veh.speed, 34, dt * 0.6);
      } else {
        veh.speed *= Math.exp(-0.75 * dt);
      }

      const climbInput =
        (this.keys['Space'] || this.keys['ArrowUp'] || this.virtualSprint ? 1 : 0) -
        (this.keys['KeyQ'] || this.keys['ArrowDown'] || this.virtualBrake ? 1 : 0);

      if (Math.abs(veh.speed) > 22 && climbInput > 0 && canPower) {
        veh.vy = THREE.MathUtils.lerp(veh.vy, 14, dt * 3.2);
      } else if (airborne) {
        const targetVy = climbInput < 0 ? -15 : canPower ? -0.4 : -9.5;
        veh.vy = THREE.MathUtils.lerp(veh.vy, targetVy, dt * 2.8);
      } else {
        veh.vy = 0;
      }

      veh.y = Math.min(165, veh.y + veh.vy * dt);
      if (veh.y <= groundY) {
        veh.y = groundY;
        veh.vy = 0;
      }

      const turnRate = airborne ? 1.35 : Math.min(1, Math.abs(veh.speed) / 8) * 1.45;
      veh.yaw += steerInput * turnRate * dt;
      veh.roll = THREE.MathUtils.lerp(veh.roll, airborne ? -steerInput * 0.48 : 0, dt * 6);
      veh.pitch = THREE.MathUtils.lerp(
        veh.pitch,
        airborne ? THREE.MathUtils.clamp(veh.vy * 0.032, -0.35, 0.42) : 0,
        dt * 5
      );

      const fwdX = -Math.sin(veh.yaw);
      const fwdZ = -Math.cos(veh.yaw);
      veh.velX = fwdX * veh.speed;
      veh.velZ = fwdZ * veh.speed;

      const nx = veh.x + veh.velX * dt;
      const nz = veh.z + veh.velZ * dt;
      const [rx, rz] = this.resolveBuildingCollision(nx, nz, 1.4, veh.y);
      veh.x = rx;
      veh.z = rz;

      if (veh.y < WATER_LEVEL - 0.35 && !airborne) {
        veh.engineOn = false;
        veh.y = WATER_LEVEL;
      }

      if (veh.engineOn) {
        veh.fuel = Math.max(0, veh.fuel - spec.fuelBurnRate * dt);
      }

      const [sx, sy, sz] = spec.driverSeatLocal;
      const cos = Math.cos(veh.yaw);
      const sin = Math.sin(veh.yaw);
      this.playerX = veh.x + sx * cos + sz * sin;
      this.playerZ = veh.z - sx * sin + sz * cos;
      this.playerY = veh.y + sy - 0.56;
      this.rau.root.visible = !this.isFirstPerson;
      setCharacterFirstPerson(this.rau, this.isFirstPerson, false);
      this.rau.root.position.set(this.playerX, this.playerY, this.playerZ);
      this.rau.root.rotation.y = veh.yaw + Math.PI;
      animateCharacterRig(this.rau, 'sit', 0, 0, dt);

      this.audio.updateEngine(veh.engineOn, veh.engineOn ? 0.35 + (Math.abs(veh.speed) / spec.maxSpeed) * 0.7 : 0, false);
      return;
    }

    this.isFlying = false;
    veh.pitch = 0;
    veh.roll = 0;

    const fs = this.getNearestFuelStation(veh.x, veh.z);
    if (fs && Math.abs(veh.speed) < 2.2) {
      this.tryRefuel(dt);
    } else {
      this.isRefueling = false;
    }

    const ws = this.getNearestWorkshop(veh.x, veh.z);
    if (ws && Math.abs(veh.speed) < 2.2) {
      this.tryAutoWorkshopRepair(dt);
    } else {
      this.isRepairing = false;
    }

    const canPower = !spec.hasEngine || (veh.engineOn && veh.fuel > 0);
    const targetRamp = throttle > 0 && canPower ? 1 : 0;
    veh.throttleRamp = THREE.MathUtils.lerp(veh.throttleRamp, targetRamp, 1 - Math.exp(-3.2 * dt));

    const fwdX = -Math.sin(veh.yaw);
    const fwdZ = -Math.cos(veh.yaw);
    const rgtX = Math.cos(veh.yaw);
    const rgtZ = -Math.sin(veh.yaw);

    let forwardVel = veh.velX * fwdX + veh.velZ * fwdZ;
    let lateralVel = veh.velX * rgtX + veh.velZ * rgtZ;

    let longAccel = 0;
    if (throttle > 0 && canPower) {
      const speedRatio = Math.max(0, forwardVel) / spec.maxSpeed;
      const torque = spec.accel * (0.35 + 0.65 * veh.throttleRamp) * (1 - 0.42 * speedRatio);
      forwardVel += torque * dt;
      longAccel = torque;
    } else if (throttle < 0) {
      if (forwardVel > 1.2) {
        forwardVel -= spec.brake * dt;
        longAccel = -spec.brake;
      } else if (canPower) {
        forwardVel -= spec.accel * 0.45 * dt;
        longAccel = -spec.accel * 0.45;
      }
    } else {
      const drag = forwardVel * (0.45 + Math.abs(forwardVel) * 0.015);
      forwardVel -= drag * dt;
      if (Math.abs(forwardVel) < 0.08) forwardVel = 0;
    }

    if (handbrake) {
      forwardVel *= Math.exp(-2.1 * dt);
      longAccel = -14;
    }

    forwardVel = THREE.MathUtils.clamp(forwardVel, -spec.maxSpeed * 0.35, spec.maxSpeed);

    const targetSteer = steerInput * 0.54;
    veh.steerAngle = THREE.MathUtils.lerp(veh.steerAngle, targetSteer, 1 - Math.exp(-9 * dt));

    const absSpeed = Math.hypot(forwardVel, lateralVel);
    let yawRate = 0;
    if (absSpeed > 0.35) {
      const speedFactor = THREE.MathUtils.clamp(absSpeed / 9, 0.25, 1.0);
      const dirSign = forwardVel >= -0.2 ? 1 : -1;
      const driftYawBoost = handbrake ? 1.48 : 1.0;
      yawRate = veh.steerAngle * spec.turnSpeed * speedFactor * dirSign * driftYawBoost;
      veh.yaw += yawRate * dt;
    }

    const lateralGrip = handbrake ? 1.55 : 7.8;
    lateralVel *= Math.exp(-lateralGrip * dt);
    veh.isDrifting =
      spec.category !== 'two-wheel' &&
      ((handbrake && absSpeed > 6.5 && Math.abs(steerInput) > 0) || Math.abs(lateralVel) > 3.2);

    if (veh.isDrifting && Math.random() < 0.6) {
      const nCos = Math.cos(veh.yaw);
      const nSin = Math.sin(veh.yaw);
      const rearZ = spec.length * 0.32;
      for (const side of [-1, 1]) {
        const wx = veh.x + side * spec.width * 0.44 * nCos + rearZ * nSin;
        const wz = veh.z - side * spec.width * 0.44 * nSin + rearZ * nCos;
        this.spawnParticle(
          wx,
          veh.y + 0.16,
          wz,
          (Math.random() - 0.5) * 1.4,
          0.6 + Math.random() * 0.9,
          (Math.random() - 0.5) * 1.4,
          0.6,
          0.35,
          1.2,
          0xe2e8f0
        );
      }
    }

    const nFwdX = -Math.sin(veh.yaw);
    const nFwdZ = -Math.cos(veh.yaw);
    const nRgtX = Math.cos(veh.yaw);
    const nRgtZ = -Math.sin(veh.yaw);
    veh.velX = nFwdX * forwardVel + nRgtX * lateralVel;
    veh.velZ = nFwdZ * forwardVel + nRgtZ * lateralVel;
    veh.speed = forwardVel;

    // Tightened suspension pitch & roll so vehicles never tilt awkwardly on acceleration/braking
    const pitchForce = THREE.MathUtils.clamp(longAccel * 0.0014, -0.025, 0.025);
    const rollForce = THREE.MathUtils.clamp(-forwardVel * yawRate * 0.0012, -0.032, 0.032);
    veh.suspPitchVel += ((pitchForce - veh.suspPitch) * 65 - veh.suspPitchVel * 8.5) * dt;
    veh.suspPitch += veh.suspPitchVel * dt;
    veh.suspRollVel += ((rollForce - veh.suspRoll) * 70 - veh.suspRollVel * 9.0) * dt;
    veh.suspRoll += veh.suspRollVel * dt;

    const groundY = getTerrainHeight(veh.x, veh.z, veh.y);
    veh.y = groundY;
    if (groundY < -0.02 && absSpeed > 3) {
      veh.suspHeaveVel += Math.sin(nowMs * 0.03) * 0.35 * dt * 12;
    }

    if (groundY < WATER_LEVEL - 0.52) {
      veh.engineOn = false;
      veh.speed = 0;
      veh.velX = 0;
      veh.velZ = 0;
      this.spawnParticle(veh.x, WATER_LEVEL + 0.2, veh.z, 0, 2.2, 0, 0.7, 0.5, 1.5, 0xe0f7fa);
      this.activeVehicleId = null;
      this.audio.stopEngine();
      this.headlightSpotL.intensity = 0;
      this.headlightSpotR.intensity = 0;
      this.playerX = veh.x - 2.0;
      this.playerZ = veh.z;
      this.playerY = WATER_LEVEL - 0.72;
      this.isSwimming = true;
      this.rau.root.visible = true;
      this.showToast('Vehicle flooded in deep ocean! Swim back to shore.');
      this.emitHud(true);
      return;
    }

    if (spec.hasEngine && veh.engineOn) {
      const burn = (0.06 + (absSpeed / spec.maxSpeed) * 0.94) * spec.fuelBurnRate * dt;
      veh.fuel = Math.max(0, veh.fuel - burn);
      if (veh.fuel <= 0) {
        veh.engineOn = false;
        this.showToast('Out of fuel! Coast to a Fuel Bunk.');
      }
    }

    const nextX = veh.x + veh.velX * dt;
    const nextZ = veh.z + veh.velZ * dt;
    const radius = Math.max(0.85, spec.width * 0.54);
    const [rx, rz] = this.resolveBuildingCollision(nextX, nextZ, radius, veh.y);

    if (Math.hypot(rx - nextX, rz - nextZ) > 0.06) {
      this.applyVehicleDamage(veh, absSpeed, nowMs);
      veh.velX *= -0.28;
      veh.velZ *= -0.28;
      veh.speed *= -0.28;
    }
    veh.x = rx;
    veh.z = rz;
    veh.y = getTerrainHeight(veh.x, veh.z, veh.y);

    // Knock down Breakable Streetlight Poles on impact!
    if (absSpeed > 5.5) {
      for (const pole of this.breakablePoles) {
        if (pole.knocked) continue;
        if (Math.hypot(veh.x - pole.x, veh.z - pole.z) < radius + 0.65 && Math.abs(veh.y - pole.y) < 3.5) {
          pole.knocked = true;
          pole.fallTimer = 0;
          const spdLen = Math.hypot(veh.velX, veh.velZ) || 1;
          pole.fallDirX = veh.velX / spdLen;
          pole.fallDirZ = veh.velZ / spdLen;
          this.audio.playPoleBreak();
          this.camShake = Math.min(0.45, this.camShake + 0.14);
          veh.speed *= 0.88;
          veh.velX *= 0.88;
          veh.velZ *= 0.88;
          for (let s = 0; s < 5; s++) {
            this.spawnParticle(pole.x, pole.y + 3.2, pole.z, (Math.random() - 0.5) * 3, 2 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.45, 0.15, 0.35, 0xfacc15);
          }
        }
      }
    }

    for (const other of this.vehicles) {
      if (other.id === veh.id) continue;
      const oSpec = VEHICLE_SPECS[other.kind];
      const minDist = radius + Math.max(0.85, oSpec.width * 0.54);
      const dx = other.x - veh.x;
      const dz = other.z - veh.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.001 && dist < minDist && Math.abs(other.y - veh.y) < 3) {
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minDist - dist;
        veh.x -= nx * overlap * 0.5;
        veh.z -= nz * overlap * 0.5;
        other.x += nx * overlap * 0.5;
        other.z += nz * overlap * 0.5;

        const relSpeed = Math.hypot(veh.velX - other.velX, veh.velZ - other.velZ);
        if (relSpeed > 11.5 || (veh.kind === 'firetruck' && relSpeed > 6.5)) {
          this.applyVehicleDamage(veh, relSpeed * (veh.kind === 'firetruck' ? 0.3 : 0.75), nowMs);
          this.applyVehicleDamage(other, relSpeed * (veh.kind === 'firetruck' ? 1.45 : 0.85), nowMs);
          other.velX += nx * relSpeed * 0.45;
          other.velZ += nz * relSpeed * 0.45;
          veh.velX *= 0.45;
          veh.velZ *= 0.45;
        }
      }
    }

    if (absSpeed > 4.5) {
      for (const npc of this.npcs) {
        if (npc.inVehicleId || npc.downedTimer > 0 || npc.isNamedGiver || npc.isAlly) continue;
        if (Math.hypot(npc.x - veh.x, npc.z - veh.z) < radius + 0.65) {
          npc.downedTimer = npc.isRival ? 9999 : 16;
          npc.hp = 0;
          this.audio.playPunch(true);
          if (!npc.isRival) {
            this.addWantedHeat(npc.isPolice ? 95 : 55);
            this.showToast('Pedestrian Struck! Police Alerted');
          }
        }
      }
    }

    const [sx, sy, sz] = spec.driverSeatLocal;
    const cos = Math.cos(veh.yaw);
    const sin = Math.sin(veh.yaw);
    this.playerX = veh.x + sx * cos + sz * sin;
    this.playerZ = veh.z - sx * sin + sz * cos;
    this.playerY = veh.y + sy - 0.58 + veh.suspHeave;
    // Hide Rau only in first-person inside car so cockpit & gauges are 100% unobstructed; visible cleanly tucked in 3rd-person!
    this.rau.root.visible = !this.isFirstPerson;
    setCharacterFirstPerson(this.rau, this.isFirstPerson, false);
    this.rau.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.rau.root.rotation.y = veh.yaw + Math.PI;
    animateCharacterRig(this.rau, 'sit', 0, 0, dt);

    const rpm = veh.engineOn
      ? Math.min(1.1, 0.14 + (absSpeed / spec.maxSpeed) * 0.8 + veh.throttleRamp * 0.22)
      : 0;
    this.audio.updateEngine(spec.hasEngine && veh.engineOn, rpm, spec.category === 'heavy');

    if (veh.headlightsOn && !veh.isWrecked) {
      const frontDist = spec.length * 0.48;
      const targetDist = 28;
      this.headlightSpotL.intensity = 65;
      this.headlightSpotR.intensity = 65;

      const lx = -spec.width * 0.32;
      const rxOff = spec.width * 0.32;
      this.headlightSpotL.position.set(veh.x + lx * cos - frontDist * sin, veh.y + 0.75, veh.z - lx * sin - frontDist * cos);
      this.headlightSpotL.target.position.set(veh.x + lx * cos - targetDist * sin, veh.y + 0.1, veh.z - lx * sin - targetDist * cos);
      this.headlightSpotR.position.set(veh.x + rxOff * cos - frontDist * sin, veh.y + 0.75, veh.z - rxOff * sin - frontDist * cos);
      this.headlightSpotR.target.position.set(veh.x + rxOff * cos - targetDist * sin, veh.y + 0.1, veh.z - rxOff * sin - targetDist * cos);
    } else {
      this.headlightSpotL.intensity = 0;
      this.headlightSpotR.intensity = 0;
    }
  }

  private updateVehicles(dt: number, elapsed: number, nowMs: number) {
    const blinkPhase = Math.floor(elapsed * 2.4) % 2 === 0;
    const isNight = this.timeOfDayHours < 6.5 || this.timeOfDayHours > 18.5;
    const coastalPts = this.mapData.coastalRoadLoop;

    for (const v of this.vehicles) {
      const spec = VEHICLE_SPECS[v.kind];
      const isPlayerDriving = v.id === this.activeVehicleId;
      const distToPlayer = Math.hypot(v.x - this.playerX, v.z - this.playerZ);

      if (!isPlayerDriving && !v.isWrecked && v.occupantNpcId) {
        if (isNight) v.headlightsOn = true;

        if (v.isPolice && this.wantedLevel > 0) {
          v.headlightsOn = true;
          const activePursueVeh = this.activeVehicleId !== null;
          if (distToPlayer < (activePursueVeh && this.wantedLevel >= 3 ? 8.5 : 16.5)) {
            v.speed = THREE.MathUtils.lerp(v.speed, 0, dt * 6.0);
            if (Math.abs(v.speed) < 2.0) {
              const officer = this.npcs.find((n) => n.id === v.occupantNpcId);
              if (officer) {
                officer.inVehicleId = null;
                officer.hostile = true;
                const cos = Math.cos(v.yaw);
                const sin = Math.sin(v.yaw);
                officer.x = v.x - 1.8 * cos;
                officer.z = v.z + 1.8 * sin;
                officer.rig.root.visible = true;
                v.occupantNpcId = null;
                v.partsOpen.frontLeftDoor = true;
                this.audio.playDoorLatch();
              }
            }
          } else {
            const dx = this.playerX - v.x;
            const dz = this.playerZ - v.z;
            const desiredYaw = Math.atan2(-dx, -dz);
            let diff = desiredYaw - v.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            v.steerAngle = THREE.MathUtils.clamp(diff, -0.52, 0.52);
            v.yaw += v.steerAngle * (this.wantedLevel >= 3 ? 2.8 : 2.4) * dt;
            v.speed = THREE.MathUtils.lerp(v.speed, this.wantedLevel >= 3 ? 27.5 : 22.5, dt * 3.5);
          }
        } else {
          const fwdX = -Math.sin(v.yaw);
          const fwdZ = -Math.cos(v.yaw);
          const rgtX = Math.cos(v.yaw);
          const rgtZ = -Math.sin(v.yaw);

          let blockedFront = false;
          let avoidSteer = 0;

          for (const other of this.vehicles) {
            if (other.id === v.id) continue;
            const ox = other.x - v.x;
            const oz = other.z - v.z;
            const d = Math.hypot(ox, oz);
            if (d < 13.5 && d > 0.1) {
              const fwdDot = (ox / d) * fwdX + (oz / d) * fwdZ;
              if (fwdDot > 0.68) {
                const sideDot = (ox / d) * rgtX + (oz / d) * rgtZ;
                if (d < 6.5) blockedFront = true;
                avoidSteer += sideDot >= 0 ? 0.38 : -0.38;
              }
            }
          }

          if (distToPlayer < 8.5 && distToPlayer > 0.1) {
            const px = this.playerX - v.x;
            const pz = this.playerZ - v.z;
            if ((px / distToPlayer) * fwdX + (pz / distToPlayer) * fwdZ > 0.72) {
              blockedFront = true;
            }
          }

          const cruiseSpd =
            v.kind === 'bicycle' ? 6.2 : v.kind === 'bus' || v.kind === 'truck' || v.kind === 'garbage' ? 11.2 : 14.8;

          if (v.aiReverseTimer > 0) {
            v.aiReverseTimer -= dt;
            v.speed = THREE.MathUtils.lerp(v.speed, -6.0, dt * 5.0);
            v.steerAngle = -0.45;
            v.yaw += v.steerAngle * 1.4 * dt;
          } else {
            if (blockedFront) {
              v.aiStuckTimer += dt;
              if (v.aiStuckTimer > 1.8) {
                v.aiReverseTimer = 1.15;
                v.aiStuckTimer = 0;
              }
            } else {
              v.aiStuckTimer = Math.max(0, v.aiStuckTimer - dt * 2);
            }

            if (v.aiMode === 'coastal') {
              const tgt = coastalPts[v.aiCoastalIdx];
              const dx = tgt[0] - v.x;
              const dz = tgt[1] - v.z;
              if (Math.hypot(dx, dz) < 15) {
                v.aiCoastalIdx = (v.aiCoastalIdx + 1) % coastalPts.length;
              }
              const targetYaw = Math.atan2(-dx, -dz);
              let diff = targetYaw - v.yaw;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              v.steerAngle = THREE.MathUtils.clamp(diff + avoidSteer, -0.5, 0.5);
              v.yaw += v.steerAngle * 2.2 * dt;
              v.speed = THREE.MathUtils.lerp(v.speed, blockedFront ? 0 : cruiseSpd, dt * 3.5);
            } else {
              v.steerAngle = THREE.MathUtils.clamp(avoidSteer, -0.35, 0.35);
              v.yaw += v.steerAngle * 1.5 * dt;
              v.speed = THREE.MathUtils.lerp(v.speed, blockedFront ? 0 : cruiseSpd, dt * 3.5);

              if (Math.abs(avoidSteer) < 0.05) {
                const laneYaw =
                  v.aiAxis === 'z'
                    ? v.aiDir === 1
                      ? Math.PI
                      : 0
                    : v.aiDir === 1
                      ? -Math.PI / 2
                      : Math.PI / 2;
                let yDiff = laneYaw - v.yaw;
                while (yDiff > Math.PI) yDiff -= Math.PI * 2;
                while (yDiff < -Math.PI) yDiff += Math.PI * 2;
                v.yaw += yDiff * Math.min(1, 2.5 * dt);
              }

              const posAlong = v.aiAxis === 'z' ? v.z : v.x;
              const crossRoads = v.aiAxis === 'z' ? STREETS_Z : AVENUES_X;
              for (const cr of crossRoads) {
                if (Math.abs(posAlong - cr) < 1.3) {
                  const key = `${v.aiAxis}_${v.aiRoadCoord}_${cr}`;
                  if (v.aiLastTurnIntersection !== key) {
                    v.aiLastTurnIntersection = key;
                    const atBoundary =
                      (v.aiDir === 1 && cr >= 230) || (v.aiDir === -1 && cr <= -210);
                    if (atBoundary || Math.random() < 0.3) {
                      const turnDir: 1 | -1 = atBoundary
                        ? cr >= 230
                          ? -1
                          : 1
                        : Math.random() < 0.5
                          ? 1
                          : -1;
                      if (v.aiAxis === 'z') {
                        v.aiAxis = 'x';
                        v.aiDir = v.aiRoadCoord >= 230 ? -1 : v.aiRoadCoord <= -210 ? 1 : turnDir;
                        v.aiRoadCoord = cr;
                        v.z = cr + (v.aiDir === 1 ? 3.5 : -3.5);
                        v.yaw = v.aiDir === 1 ? -Math.PI / 2 : Math.PI / 2;
                      } else {
                        v.aiAxis = 'z';
                        v.aiDir = v.aiRoadCoord >= 230 ? -1 : v.aiRoadCoord <= -210 ? 1 : turnDir;
                        v.aiRoadCoord = cr;
                        v.x = cr + (v.aiDir === 1 ? -3.5 : 3.5);
                        v.yaw = v.aiDir === 1 ? Math.PI : 0;
                      }
                    }
                  }
                }
              }
            }
          }
        }

        const fwdX = -Math.sin(v.yaw);
        const fwdZ = -Math.cos(v.yaw);
        const nx = v.x + fwdX * v.speed * dt;
        const nz = v.z + fwdZ * v.speed * dt;
        const [rx, rz] = this.resolveBuildingCollision(nx, nz, spec.width * 0.52, v.y);
        if (Math.hypot(rx - nx, rz - nz) > 0.05) {
          v.aiReverseTimer = 0.9;
        }
        v.x = rx;
        v.z = rz;
        v.velX = fwdX * v.speed;
        v.velZ = fwdZ * v.speed;
      } else if (!isPlayerDriving) {
        if (Math.hypot(v.velX, v.velZ) > 0.1) {
          v.velX *= Math.exp(-3.0 * dt);
          v.velZ *= Math.exp(-3.0 * dt);
          v.speed = Math.hypot(v.velX, v.velZ);
          const [rx, rz] = this.resolveBuildingCollision(
            v.x + v.velX * dt,
            v.z + v.velZ * dt,
            spec.width * 0.52,
            v.y
          );
          v.x = rx;
          v.z = rz;
        } else {
          v.speed = 0;
        }
      }

      if (!isPlayerDriving) {
        v.suspPitchVel += (-v.suspPitch * 55 - v.suspPitchVel * 8) * dt;
        v.suspPitch += v.suspPitchVel * dt;
        v.suspRollVel += (-v.suspRoll * 55 - v.suspRollVel * 8) * dt;
        v.suspRoll += v.suspRollVel * dt;
      }
      v.suspHeaveVel += (-v.suspHeave * 85 - v.suspHeaveVel * 9.5) * dt;
      v.suspHeave += v.suspHeaveVel * dt;

      if (spec.category === 'watercraft') {
        if (!isPlayerDriving) {
          v.y = WATER_LEVEL - 0.12 + Math.sin(elapsed * 2.4 + v.x * 0.08) * 0.05;
          v.pitch = THREE.MathUtils.lerp(v.pitch, Math.sin(elapsed * 1.9 + v.z * 0.05) * 0.02, dt * 3);
          v.roll = THREE.MathUtils.lerp(v.roll, Math.cos(elapsed * 1.6 + v.x * 0.05) * 0.025, dt * 3);
        }
      } else if (v.kind !== 'plane' || !isPlayerDriving) {
        const groundY = Math.max(WATER_LEVEL - 1.1, getTerrainHeight(v.x, v.z, v.y));
        v.y = groundY;
      }
      v.rig.root.position.set(v.x, v.y, v.z);
      v.rig.root.rotation.order = 'YXZ';
      v.rig.root.rotation.y = v.yaw;
      v.rig.root.rotation.x = v.kind === 'plane' || spec.category === 'watercraft' ? v.pitch : 0;
      v.rig.root.rotation.z = v.kind === 'plane' || spec.category === 'watercraft' ? v.roll : 0;
      v.rig.sprungBody.rotation.x = THREE.MathUtils.clamp(v.suspPitch, -0.04, 0.04);
      v.rig.sprungBody.rotation.z = THREE.MathUtils.clamp(v.suspRoll, -0.045, 0.045);
      v.rig.sprungBody.position.y = THREE.MathUtils.clamp(v.suspHeave, -0.14, 0.16);

      if (v.rig.propeller) {
        if (v.engineOn && !v.isWrecked) {
          v.rig.propeller.rotation.z += (10 + Math.abs(v.speed) * 0.55) * dt;
        }
      }

      if (distToPlayer < 110 || isPlayerDriving) {
        for (const w of v.rig.wheels) {
          if (w.isFront) w.pivot.rotation.y = v.steerAngle;
          w.spinMesh.rotation.x -= (v.speed / w.radius) * dt;
        }
        if (v.rig.steeringWheel) {
          v.rig.steeringWheel.rotation.z = v.steerAngle * 2.6;
        }
      }

      const damp = 1 - Math.exp(-9 * dt);
      ALL_PART_KEYS.forEach((key) => {
        const target = v.partsOpen[key] ? 1 : 0;
        v.partsProgress[key] = THREE.MathUtils.lerp(v.partsProgress[key], target, damp);
      });
      if (v.rig.hoodPivot) v.rig.hoodPivot.rotation.x = v.partsProgress.hood * 0.85;
      if (v.rig.frontLeftDoorPivot) v.rig.frontLeftDoorPivot.rotation.y = -v.partsProgress.frontLeftDoor * 1.1;
      if (v.rig.frontRightDoorPivot) v.rig.frontRightDoorPivot.rotation.y = v.partsProgress.frontRightDoor * 1.1;
      if (v.rig.rearLeftDoorPivot) v.rig.rearLeftDoorPivot.rotation.y = -v.partsProgress.rearLeftDoor * 1.1;
      if (v.rig.rearRightDoorPivot) v.rig.rearRightDoorPivot.rotation.y = v.partsProgress.rearRightDoor * 1.1;
      if (v.rig.trunkPivot) v.rig.trunkPivot.rotation.x = -v.partsProgress.trunk * 0.95;

      // Exhaust Smoke
      if (
        spec.hasEngine &&
        v.engineOn &&
        !v.isWrecked &&
        v.rig.exhaustLocals.length > 0 &&
        distToPlayer < 55
      ) {
        const isAccel = isPlayerDriving && Boolean(this.keys['KeyW']);
        const isIdle = Math.abs(v.speed) < 1.5 && !isAccel;
        const interval = isAccel ? 0.05 : isIdle ? 0.25 : 0.11;

        v.exhaustAccum += dt;
        if (v.exhaustAccum >= interval) {
          v.exhaustAccum = 0;
          const cos = Math.cos(v.yaw);
          const sin = Math.sin(v.yaw);
          const backX = Math.sin(v.yaw);
          const backZ = Math.cos(v.yaw);
          for (const exLocal of v.rig.exhaustLocals) {
            const wx = v.x + exLocal.x * cos + exLocal.z * sin;
            const wz = v.z - exLocal.x * sin + exLocal.z * cos;
            const ejectSpd = isAccel ? 4.2 : isIdle ? 0.55 : 2.1;
            this.spawnParticle(
              wx,
              v.y + exLocal.y,
              wz,
              backX * ejectSpd + (Math.random() - 0.5) * 0.4,
              isAccel ? 0.9 : isIdle ? 0.55 : 0.7,
              backZ * ejectSpd + (Math.random() - 0.5) * 0.4,
              isAccel ? 0.7 : isIdle ? 1.1 : 0.8,
              isIdle ? 0.12 : isAccel ? 0.24 : 0.16,
              isIdle ? 0.42 : isAccel ? 0.92 : 0.6,
              isAccel ? 0x64748b : isIdle ? 0xe2e8f0 : 0x94a3b8
            );
          }
        }
      }

      const hpRatio = v.hp / v.maxHp;
      if ((hpRatio < 0.65 || v.isWrecked) && distToPlayer < 85) {
        v.damageSmokeAccum += dt;
        const dmgInterval = v.isWrecked ? 0.13 : hpRatio < 0.3 ? 0.09 : 0.2;
        if (v.damageSmokeAccum >= dmgInterval) {
          v.damageSmokeAccum = 0;
          const cos = Math.cos(v.yaw);
          const sin = Math.sin(v.yaw);
          const anc = v.rig.engineBayAnchor;
          const wx = v.x + anc.x * cos + anc.z * sin;
          const wz = v.z - anc.x * sin + anc.z * cos;
          const showFire = hpRatio < 0.3 && !v.isWrecked && Math.random() < 0.45;
          this.spawnParticle(
            wx + (Math.random() - 0.5) * 0.4,
            v.y + anc.y + 0.2,
            wz + (Math.random() - 0.5) * 0.4,
            (Math.random() - 0.5) * 0.6,
            2.1 + Math.random() * 1.4,
            (Math.random() - 0.5) * 0.6,
            showFire ? 0.38 : 1.25,
            showFire ? 0.35 : 0.32,
            showFire ? 0.65 : 1.3,
            showFire ? 0xf97316 : v.isWrecked ? 0x1e293b : 0x475569
          );
        }
      }

      if (v.alarmTimer > 0) {
        v.alarmTimer = Math.max(0, v.alarmTimer - dt);
        this.audio.playCarAlarmPulse(nowMs);
      }

      const alarmFlash = v.alarmTimer > 0 && blinkPhase;
      const hazardFlash = v.hazardsOn && blinkPhase;

      if (v.rig.headlightMat) {
        v.rig.headlightMat.emissiveIntensity = !v.isWrecked && (v.headlightsOn || alarmFlash) ? 2.4 : 0.12;
      }
      if (v.rig.taillightMat) {
        const braking = isPlayerDriving && Boolean(this.keys['KeyS'] || this.keys['Space']);
        v.rig.taillightMat.emissiveIntensity = v.isWrecked
          ? 0
          : braking
            ? 2.6
            : v.headlightsOn || alarmFlash
              ? 1.35
              : 0.2;
      }
      const leftOn = !v.isWrecked && ((v.leftSignalOn && blinkPhase) || alarmFlash || hazardFlash);
      const rightOn = !v.isWrecked && ((v.rightSignalOn && blinkPhase) || alarmFlash || hazardFlash);
      if (v.rig.leftSignalMat) v.rig.leftSignalMat.emissiveIntensity = leftOn ? 2.8 : 0;
      if (v.rig.rightSignalMat) v.rig.rightSignalMat.emissiveIntensity = rightOn ? 2.8 : 0;

      if ((v.leftSignalOn || v.rightSignalOn || v.hazardsOn) && isPlayerDriving && !v.isWrecked) {
        this.audio.playBlinkerTick(nowMs);
      }

      if ((v.isPolice || v.kind === 'ambulance' || v.kind === 'firetruck') && v.rig.policeRedMat && v.rig.policeBlueMat) {
        const pursuing = (this.wantedLevel > 0 || v.kind === 'ambulance' || (v.kind === 'firetruck' && isPlayerDriving)) && !v.isWrecked;
        const flashPhase = Math.floor(elapsed * 7) % 2 === 0;
        v.rig.policeRedMat.emissiveIntensity = pursuing ? (flashPhase ? 3.0 : 0.2) : 0.35;
        v.rig.policeBlueMat.emissiveIntensity = pursuing ? (!flashPhase ? 3.0 : 0.2) : 0.35;
      }
    }

    // Animate knocked streetlight poles falling over
    for (const pole of this.breakablePoles) {
      if (pole.knocked && pole.fallTimer < 0.72) {
        pole.fallTimer = Math.min(0.72, pole.fallTimer + dt);
        const t = pole.fallTimer / 0.72;
        const angle = t * t * 1.48;
        pole.mesh.rotation.x = pole.fallDirZ * angle;
        pole.mesh.rotation.z = -pole.fallDirX * angle;
      }
    }
  }

  private updateParticles(dt: number) {
    let dirty = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        _scale.set(0, 0, 0);
        _pos.set(0, -50, 0);
        _mat4.compose(_pos, _quat, _scale);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vx *= Math.exp(-1.4 * dt);
      p.vz *= Math.exp(-1.4 * dt);

      const t = p.age / p.maxAge;
      const sc = THREE.MathUtils.lerp(p.startScale, p.endScale, t) * (1 - t * 0.45);
      _pos.set(p.x, p.y, p.z);
      _scale.setScalar(Math.max(0.01, sc));
      _mat4.compose(_pos, _quat, _scale);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (dirty) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private handleForcedExitFromPolice(veh: VehicleEntity, cop: NpcEntity) {
    const spec = VEHICLE_SPECS[veh.kind];
    if (spec.hasDoors) veh.partsOpen.frontLeftDoor = true;
    veh.speed = 0;
    veh.velX = 0;
    veh.velZ = 0;
    this.activeVehicleId = null;
    this.isFlying = false;
    this.audio.stopEngine();
    this.headlightSpotL.intensity = 0;
    this.headlightSpotR.intensity = 0;

    const cos = Math.cos(veh.yaw);
    const sin = Math.sin(veh.yaw);
    this.playerX = veh.x - 1.9 * cos;
    this.playerZ = veh.z + 1.9 * sin;
    this.playerY = Math.max(WATER_LEVEL - 0.72, getTerrainHeight(this.playerX, this.playerZ));
    this.rau.root.visible = true;
    this.playerHealth = Math.max(0, this.playerHealth - 12);
    cop.punchTimer = 0.28;
    cop.attackCooldown = 1.4;
    this.audio.playPunch(true);
    this.showToast('Pulled out of vehicle by Miami PD!');
    if (this.playerHealth <= 0) {
      this.isDead = true;
      this.wastedReason = 'Busted by Miami PD';
      this.showToast('Busted! Respawn at Hospital.');
    }
    this.emitHud(true);
  }

  private updateNpcs(dt: number, _nowMs: number) {
    const activeVeh = this.activeVehicleId
      ? this.vehicles.find((v) => v.id === this.activeVehicleId) || null
      : null;

    for (const npc of this.npcs) {
      if (npc.inVehicleId) {
        const veh = this.vehicles.find((v) => v.id === npc.inVehicleId);
        if (veh && !veh.isWrecked) {
          const spec = VEHICLE_SPECS[veh.kind];
          const [sx, sy, sz] = spec.driverSeatLocal;
          const cos = Math.cos(veh.yaw);
          const sin = Math.sin(veh.yaw);
          npc.x = veh.x + sx * cos + sz * sin;
          npc.z = veh.z - sx * sin + sz * cos;
          npc.rig.root.position.set(npc.x, veh.y + sy - 0.58 + veh.suspHeave, npc.z);
          npc.rig.root.rotation.y = veh.yaw + Math.PI;
          animateCharacterRig(npc.rig, 'sit', 0, 0, dt);
          continue;
        } else if (veh && veh.isWrecked) {
          npc.inVehicleId = null;
          npc.downedTimer = 15;
        }
      }

      if (npc.downedTimer > 0) {
        npc.downedTimer -= dt;
        npc.rig.root.rotation.x = Math.PI / 2;
        npc.rig.root.position.set(npc.x, Math.max(0.2, getTerrainHeight(npc.x, npc.z) + 0.2), npc.z);
        if (npc.downedTimer <= 0 && !npc.isRival) {
          npc.hp = npc.maxHp;
          npc.hostile = false;
          npc.rig.root.rotation.x = 0;
        }
        continue;
      }

      if (npc.punchTimer > 0) npc.punchTimer = Math.max(0, npc.punchTimer - dt);
      if (npc.attackCooldown > 0) npc.attackCooldown = Math.max(0, npc.attackCooldown - dt);

      // Mission Ally AI (Kiefer / Stamo during Bank Heist!)
      if (npc.isAlly) {
        const dxP = this.playerX - npc.x;
        const dzP = this.playerZ - npc.z;
        const dP = Math.hypot(dxP, dzP);
        let anim: CharacterAnimState = 'idle';
        if (dP > 4.2 && !this.activeVehicleId) {
          npc.yaw = Math.atan2(dxP, dzP);
          const [rx, rz] = this.resolveBuildingCollision(
            npc.x + (dxP / dP) * 6.4 * dt,
            npc.z + (dzP / dP) * 6.4 * dt,
            0.4
          );
          npc.x = rx;
          npc.z = rz;
          npc.walkPhase += dt * 11;
          anim = 'run';
        }
        const targetCop = this.npcs.find(
          (c) => (c.isPolice || c.isRival) && c.downedTimer <= 0 && !c.inVehicleId && Math.hypot(c.x - npc.x, c.z - npc.z) < 28
        );
        if (targetCop && npc.attackCooldown <= 0) {
          npc.attackCooldown = 0.85;
          npc.punchTimer = 0.2;
          npc.yaw = Math.atan2(targetCop.x - npc.x, targetCop.z - npc.z);
          this.audio.playGunshot('rifle');
          this.spawnTracer(npc.x, 1.4, npc.z, targetCop.x, 1.3, targetCop.z, 0x38bdf8);
          targetCop.hp -= 35;
          if (targetCop.hp <= 0) targetCop.downedTimer = 15;
        }
        const gy = getTerrainHeight(npc.x, npc.z);
        npc.rig.root.position.set(npc.x, gy, npc.z);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, anim, npc.walkPhase, npc.punchTimer, dt, true);
        continue;
      }

      // Named Mission Giver standing stationary looking at player
      if (npc.isNamedGiver) {
        const dx = this.playerX - npc.x;
        const dz = this.playerZ - npc.z;
        if (Math.hypot(dx, dz) < 14) {
          npc.yaw = Math.atan2(dx, dz);
        }
        const gy = getTerrainHeight(npc.x, npc.z);
        npc.rig.root.position.set(npc.x, gy, npc.z);
        npc.rig.root.rotation.y = npc.yaw;
        animateCharacterRig(npc.rig, 'idle', npc.walkPhase, 0, dt, false);
        continue;
      }

      const distToPlayer = Math.hypot(this.playerX - npc.x, this.playerZ - npc.z);
      const isChasingPlayer =
        !this.isDead &&
        !this.isFlying &&
        ((npc.hostile && distToPlayer < 45) ||
          (npc.isPolice && this.wantedLevel > 0 && distToPlayer < 68));

      let anim: CharacterAnimState = 'walk';
      let holdingGun = false;

      if (isChasingPlayer) {
        const dx = this.playerX - npc.x;
        const dz = this.playerZ - npc.z;
        npc.yaw = Math.atan2(dx, dz);

        if (
          npc.isPolice &&
          activeVeh &&
          Math.abs(activeVeh.speed) < 6.5 &&
          Math.hypot(activeVeh.x - npc.x, activeVeh.z - npc.z) < 3.2 &&
          npc.attackCooldown <= 0
        ) {
          this.handleForcedExitFromPolice(activeVeh, npc);
          continue;
        }

        if ((npc.isPolice || npc.isRival) && distToPlayer < 28 && distToPlayer > 3.2) {
          holdingGun = true;
          anim = distToPlayer > 12 ? 'run' : 'idle';
          if (distToPlayer > 10) {
            const [rx, rz] = this.resolveBuildingCollision(
              npc.x + (dx / distToPlayer) * 5.2 * dt,
              npc.z + (dz / distToPlayer) * 5.2 * dt,
              0.4
            );
            npc.x = rx;
            npc.z = rz;
            npc.walkPhase += dt * 11;
          }
          if (npc.attackCooldown <= 0) {
            npc.punchTimer = 0.2;
            npc.attackCooldown = Math.max(0.75, 1.45 - this.wantedLevel * 0.14);
            this.audio.playGunshot('pistol');
            const ny = getTerrainHeight(npc.x, npc.z);
            this.spawnTracer(
              npc.x,
              ny + 1.4,
              npc.z,
              this.playerX + (Math.random() - 0.5) * 0.5,
              this.playerY + 1.25,
              this.playerZ + (Math.random() - 0.5) * 0.5,
              0xfca5a5
            );
            const hitChance = activeVeh ? (Math.abs(activeVeh.speed) > 16 ? 0.22 : 0.55) : 0.72;
            if (Math.random() < hitChance) {
              const dmg = activeVeh ? 5 : 8;
              this.playerHealth = Math.max(0, this.playerHealth - dmg);
              if (this.playerHealth <= 0) {
                this.isDead = true;
                this.wastedReason = npc.isPolice
                  ? 'Gunned down by Miami PD'
                  : 'Gunned down by Rival Enforcers';
                this.showToast('Wasted! Respawn at Kulfi General Hospital.');
                this.emitHud(true);
              }
            }
          }
        } else if (distToPlayer > 1.6) {
          const spd = npc.isPolice ? 5.8 : 4.6;
          const [rx, rz] = this.resolveBuildingCollision(
            npc.x + (dx / distToPlayer) * spd * dt,
            npc.z + (dz / distToPlayer) * spd * dt,
            0.4
          );
          const [vx, vz] = this.resolveVehicleFootCollision(rx, rz, getTerrainHeight(rx, rz), 0.38);
          npc.x = vx;
          npc.z = vz;
          npc.walkPhase += dt * 11;
          anim = 'run';
        } else {
          anim = 'idle';
          if (npc.attackCooldown <= 0 && !this.activeVehicleId) {
            npc.punchTimer = 0.28;
            npc.attackCooldown = 1.05;
            const dmg = npc.isPolice ? 14 : 9;
            this.playerHealth = Math.max(0, this.playerHealth - dmg);
            this.audio.playPunch(true);
            if (this.playerHealth <= 0) {
              this.isDead = true;
              this.wastedReason = npc.isPolice ? 'Subdued by Miami PD' : 'Knocked out in Street Brawl';
              this.showToast('Rau was knocked out! Click Respawn to continue.');
              this.emitHud(true);
            }
          }
        }
      } else {
        const step = npc.patrolSpeed * npc.patrolDir * dt;
        const nx = npc.patrolAxis === 'x' ? npc.x + step : npc.x;
        const nz = npc.patrolAxis === 'z' ? npc.z + step : npc.z;
        const [rx, rz] = this.resolveBuildingCollision(nx, nz, 0.45);
        const hCheck = getTerrainHeight(rx, rz);
        const [vx, vz] = this.resolveVehicleFootCollision(rx, rz, hCheck, 0.38);
        if (Math.hypot(vx - nx, vz - nz) > 0.08 || hCheck < WATER_LEVEL - 0.1) {
          npc.patrolDir = npc.patrolDir === 1 ? -1 : 1;
        } else {
          npc.x = vx;
          npc.z = vz;
        }
        npc.yaw =
          npc.patrolAxis === 'z'
            ? npc.patrolDir === 1
              ? 0
              : Math.PI
            : npc.patrolDir === 1
              ? Math.PI / 2
              : -Math.PI / 2;
        npc.walkPhase += dt * 6.5;
      }

      const gy = Math.max(WATER_LEVEL - 0.5, getTerrainHeight(npc.x, npc.z));
      npc.rig.root.position.set(npc.x, gy, npc.z);
      npc.rig.root.rotation.y = npc.yaw;
      animateCharacterRig(npc.rig, anim, npc.walkPhase, npc.punchTimer, dt, holdingGun);
    }
  }

  private updateNearbyPartPrompt() {
    if (this.activeVehicleId || this.vehicleTransition || this.homeState !== 'none') {
      this.nearPartPrompt = null;
      return;
    }

    let bestPrompt: NearbyPartPrompt | null = null;
    let bestDist = 2.7;

    for (const v of this.vehicles) {
      if (v.isWrecked || Math.hypot(v.x - this.playerX, v.z - this.playerZ) > 7.5) continue;
      const spec = VEHICLE_SPECS[v.kind];

      ALL_PART_KEYS.forEach((part) => {
        const anchor = v.rig.partAnchors[part];
        if (!anchor) return;
        anchor.getWorldPosition(_vec3A);
        const d = Math.hypot(_vec3A.x - this.playerX, _vec3A.z - this.playerZ);
        if (d < bestDist) {
          bestDist = d;
          bestPrompt = {
            vehicleId: v.id,
            vehicleName: spec.name,
            part,
            label: PART_LABELS[part],
            isOpen: v.partsOpen[part],
          };
        }
      });
    }

    this.nearPartPrompt = bestPrompt;
  }

  private updateWorldProximityPrompts() {
    if (this.activeVehicleId || this.vehicleTransition || this.homeState === 'sleeping') {
      this.nearHomePrompt = null;
      this.nearShopPrompt = null;
      this.nearMissionGiver = null;
      return;
    }

    // Home Villa prompts
    const dDoor = Math.hypot(this.playerX - HOME_INFO.doorPos.x, this.playerZ - HOME_INFO.doorPos.z);
    const dSofa = Math.hypot(this.playerX - HOME_INFO.sofaPos.x, this.playerZ - HOME_INFO.sofaPos.z);
    const dBed = Math.hypot(this.playerX - HOME_INFO.bedPos.x, this.playerZ - HOME_INFO.bedPos.z);
    const dWard = Math.hypot(this.playerX - HOME_INFO.wardrobePos.x, this.playerZ - HOME_INFO.wardrobePos.z);

    if (dWard < 2.6) this.nearHomePrompt = 'wardrobe';
    else if (dBed < 2.5) this.nearHomePrompt = 'bed';
    else if (dSofa < 2.6) this.nearHomePrompt = 'sofa';
    else if (dDoor < 3.0) this.nearHomePrompt = 'door';
    else this.nearHomePrompt = null;

    // Shop / Bank / Mini-Mart / Barber prompts
    let shopPrompt: ShopPromptKind | null = null;
    if (dWard < 2.6) {
      shopPrompt = { type: 'wardrobe', name: "Rau's Villa Wardrobe" };
    }
    if (!shopPrompt) {
      for (const rs of RESTAURANTS) {
        if (Math.hypot(this.playerX - rs.counterPos.x, this.playerZ - rs.counterPos.z) < 3.6) {
          shopPrompt = { type: 'restaurant', id: rs.id, name: rs.name };
          break;
        }
      }
    }
    if (!shopPrompt) {
      for (const br of BARBERS) {
        if (Math.hypot(this.playerX - br.chairPos.x, this.playerZ - br.chairPos.z) < 3.6) {
          shopPrompt = { type: 'barber', id: br.id, name: br.name };
          break;
        }
      }
    }
    if (!shopPrompt) {
      for (const fs of FUEL_STATIONS) {
        if (Math.hypot(this.playerX - fs.martPos.x, this.playerZ - fs.martPos.z) < 4.5) {
          shopPrompt = {
            type: 'mart',
            id: fs.id,
            name: fs.name,
            cooldown: this.storeCooldowns.get(fs.id) || 0,
          };
          break;
        }
      }
    }
    if (!shopPrompt) {
      for (const bk of BANKS) {
        if (Math.hypot(this.playerX - bk.vaultPos.x, this.playerZ - bk.vaultPos.z) < 5.0) {
          shopPrompt = {
            type: 'bank',
            id: bk.id,
            name: bk.name,
            cooldown: this.storeCooldowns.get(bk.id) || 0,
          };
          break;
        }
      }
    }
    if (!shopPrompt) {
      for (const h of HOSPITALS) {
        if (Math.hypot(this.playerX - h.healPos.x, this.playerZ - h.healPos.z) < 3.6) {
          shopPrompt = { type: 'hospital', id: h.id, name: h.name };
          break;
        }
      }
    }
    if (!shopPrompt) {
      for (const p of POLICE_STATIONS) {
        if (Math.hypot(this.playerX - p.deskPos.x, this.playerZ - p.deskPos.z) < 3.8) {
          shopPrompt = { type: 'police_station', id: p.id, name: p.name };
          break;
        }
      }
    }
    this.nearShopPrompt = shopPrompt;

    // Named Mission Givers
    if (!this.activeMission) {
      let found: MissionDef | null = null;
      for (const m of MISSION_DEFS) {
        if (Math.hypot(this.playerX - m.giverPos.x, this.playerZ - m.giverPos.z) < 4.2) {
          found = m;
          break;
        }
      }
      this.nearMissionGiver = found;
    } else {
      this.nearMissionGiver = null;
    }
  }

  private updateNavigationArrows(elapsed: number) {
    if (!this.waypoint) return;
    const dx = this.waypoint.x - this.playerX;
    const dz = this.waypoint.z - this.playerZ;
    const totalDist = Math.hypot(dx, dz);

    if (totalDist < 9 && !this.activeMission) {
      this.showToast(`Arrived at ${this.waypoint.label}!`);
      this.clearWaypoint();
      return;
    }

    const dirX = dx / Math.max(0.01, totalDist);
    const dirZ = dz / Math.max(0.01, totalDist);
    const arrowYaw = Math.atan2(-dirX, -dirZ);
    const pulse = Math.sin(elapsed * 4.5) * 0.14;

    this.navArrows.forEach((arrow, i) => {
      const distAhead = 4.5 + i * 4.5;
      if (distAhead < totalDist - 2 && !this.isFlying) {
        const ax = this.playerX + dirX * distAhead;
        const az = this.playerZ + dirZ * distAhead;
        arrow.visible = true;
        arrow.position.set(
          ax,
          Math.max(WATER_LEVEL + 0.35, getTerrainHeight(ax, az)) + 0.45 + pulse + (i % 2) * 0.08,
          az
        );
        arrow.rotation.y = arrowYaw;
      } else {
        arrow.visible = false;
      }
    });
  }

  private updateCamera(dt: number) {
    const activeVeh = this.activeVehicleId
      ? this.vehicles.find((v) => v.id === this.activeVehicleId) || null
      : null;

    const targetFov = this.isAimingAds ? 46 : this.isFirstPerson && activeVeh ? 74 : 68;
    if (Math.abs(this.camera.fov - targetFov) > 0.15) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 1 - Math.exp(-12 * dt));
      this.camera.updateProjectionMatrix();
    }

    const cosP = Math.cos(this.camPitch);
    const sinP = Math.sin(this.camPitch);
    const lookX = -Math.sin(this.camYaw) * cosP;
    const lookY = sinP;
    const lookZ = -Math.cos(this.camYaw) * cosP;

    if (this.isFirstPerson) {
      if (activeVeh) {
        const spec = VEHICLE_SPECS[activeVeh.kind];
        const [ex, ey, ez] = spec.firstPersonEyeLocal;
        const cos = Math.cos(activeVeh.yaw);
        const sin = Math.sin(activeVeh.yaw);
        this.camera.position.set(
          activeVeh.x + ex * cos + ez * sin,
          activeVeh.y + ey + activeVeh.suspHeave,
          activeVeh.z - ex * sin + ez * cos
        );
        const totalYaw = activeVeh.yaw + this.camYaw;
        const vLookX = -Math.sin(totalYaw) * cosP;
        const vLookZ = -Math.cos(totalYaw) * cosP;
        _vec3B.set(
          this.camera.position.x + vLookX * 14,
          this.camera.position.y + lookY * 14,
          this.camera.position.z + vLookZ * 14
        );
        this.camera.lookAt(_vec3B);
      } else {
        const eyeY = this.isSwimming ? WATER_LEVEL + 0.35 : this.playerY + 1.62;
        this.camera.position.set(this.playerX, eyeY, this.playerZ);
        _vec3B.set(
          this.camera.position.x + lookX * 12,
          this.camera.position.y + lookY * 12,
          this.camera.position.z + lookZ * 12
        );
        this.camera.lookAt(_vec3B);
      }
      return;
    }

    const targetX = activeVeh ? activeVeh.x : this.playerX;
    const targetY = activeVeh
      ? activeVeh.y +
        (activeVeh.kind === 'plane'
          ? 2.2
          : VEHICLE_SPECS[activeVeh.kind].category === 'heavy'
            ? 2.2
            : 1.42)
      : this.isSwimming
        ? WATER_LEVEL + 0.55
        : this.playerY + 1.48;
    const targetZ = activeVeh ? activeVeh.z : this.playerZ;

    const baseZoom = activeVeh
      ? this.camZoomVehicle +
        (activeVeh.kind === 'plane' ? 5.2 : VEHICLE_SPECS[activeVeh.kind].category === 'heavy' ? 3.5 : 0)
      : this.camZoomFoot;

    const desiredCamX = targetX - lookX * baseZoom;
    const desiredCamY = Math.max(WATER_LEVEL + 0.45, targetY - lookY * baseZoom);
    const desiredCamZ = targetZ - lookZ * baseZoom;

    const damp = 1 - Math.exp(-16 * dt);
    this.camPos.x = THREE.MathUtils.lerp(this.camPos.x, desiredCamX, damp);
    this.camPos.y = THREE.MathUtils.lerp(this.camPos.y, desiredCamY, damp);
    this.camPos.z = THREE.MathUtils.lerp(this.camPos.z, desiredCamZ, damp);

    const shakeMag = this.camShake * 0.35;
    this.camera.position.set(
      this.camPos.x + (shakeMag > 0.005 ? (Math.random() - 0.5) * shakeMag : 0),
      this.camPos.y + (shakeMag > 0.005 ? (Math.random() - 0.5) * shakeMag : 0),
      this.camPos.z + (shakeMag > 0.005 ? (Math.random() - 0.5) * shakeMag : 0)
    );
    this.camera.lookAt(targetX, targetY, targetZ);
  }

  private emitHud(_force: boolean) {
    const activeVeh = this.activeVehicleId
      ? this.vehicles.find((v) => v.id === this.activeVehicleId) || null
      : null;
    const nearVeh = this.getActiveOrNearestVehicle(5.2);
    const fuelStation = activeVeh ? this.getNearestFuelStation(activeVeh.x, activeVeh.z) : null;
    const workshop = activeVeh ? this.getNearestWorkshop(activeVeh.x, activeVeh.z) : null;
    const spec = activeVeh ? VEHICLE_SPECS[activeVeh.kind] : null;

    const availableParts: VehiclePartKey[] = [];
    const targetVeh = activeVeh || nearVeh;
    if (targetVeh && !targetVeh.isWrecked) {
      const s = VEHICLE_SPECS[targetVeh.kind];
      if (s.hasHood) availableParts.push('hood');
      if (s.hasDoors) {
        availableParts.push('frontLeftDoor', 'frontRightDoor');
        if (s.doorCount === 4) availableParts.push('rearLeftDoor', 'rearRightDoor');
      }
      if (s.hasTrunk) availableParts.push('trunk');
    }

    const minimapEntities: MinimapEntity[] = [
      { x: HOME_INFO.x, z: HOME_INFO.z, type: 'home' },
      ...FUEL_STATIONS.map((f) => ({ x: f.x, z: f.z, type: 'fuel' as const })),
      ...WORKSHOPS.map((w) => ({ x: w.x, z: w.z, type: 'workshop' as const })),
      ...RESTAURANTS.map((r) => ({ x: r.x, z: r.z, type: 'restaurant' as const })),
      ...BANKS.map((b) => ({ x: b.x, z: b.z, type: 'bank' as const })),
      ...BARBERS.map((br) => ({ x: br.x, z: br.z, type: 'barber' as const })),
      ...HOSPITALS.map((h) => ({ x: h.x, z: h.z, type: 'hospital' as const })),
      ...POLICE_STATIONS.map((p) => ({ x: p.x, z: p.z, type: 'police_station' as const })),
      ...PARKS.map((pk) => ({ x: pk.x, z: pk.z, type: 'park' as const })),
      ...MISSION_DEFS.map((m) => ({ x: m.giverPos.x, z: m.giverPos.z, type: 'mission' as const, label: m.giver })),
      ...this.vehicles.map((v) => ({
        x: v.x,
        z: v.z,
        type: (v.kind === 'plane'
          ? 'plane'
          : VEHICLE_SPECS[v.kind].category === 'watercraft'
            ? 'boat'
            : v.kind === 'firetruck'
              ? 'firetruck'
              : v.kind === 'bugatti_bolide'
                ? 'bolide'
                : v.isPolice
                  ? 'police'
                  : 'vehicle') as MinimapEntity['type'],
        heading: v.yaw,
      })),
    ];

    const aimTarget: AimTargetHud | null = this.lockedAimTarget
      ? {
          x: this.lockedAimTarget.screenX,
          y: this.lockedAimTarget.screenY,
          label: this.lockedAimTarget.label,
          dist: this.lockedAimTarget.dist,
          isPolice: this.lockedAimTarget.isPolice,
        }
      : null;

    let activeMissionHud: ActiveMissionHud | null = null;
    if (this.activeMission) {
      const m = this.activeMission;
      const def = getMissionDef(m.id);
      let objective = def.summary;
      let progressText = '';
      if (m.id === 'kiefer_bolide') {
        objective = m.step === 0 ? 'Hijack the 1-of-1 Bugatti Bolide in Downtown Plaza' : 'Deliver the Bolide to Kulfi Harbor Docks';
        progressText = m.step === 0 ? 'Step 1/2' : 'Step 2/2';
      } else if (m.id === 'stamo_convoy') {
        const left = this.npcs.filter((n) => n.isRival && n.downedTimer <= 0).length;
        objective = m.step === 0 ? `Eliminate Tunnel Rivals (${4 - left}/4)` : 'Return to Stamo at Kulfi Palace Diner';
        progressText = `${4 - left}/4 Enforcers`;
      } else if (m.id === 'joy_runway') {
        objective = `Fly a Cessna Skyhawk through Sky Rings (${m.step}/${SKY_RING_TARGETS.length})`;
        progressText = `Ring ${Math.min(SKY_RING_TARGETS.length, m.step + 1)}/${SKY_RING_TARGETS.length}`;
      } else if (m.id === 'heist_trio') {
        objective = m.step === 0 ? 'Enter Miami Island Bank Vault and press [E] to crack vault' : 'Escape all Police Wanted Stars!';
        progressText = m.step === 0 ? 'Rob Vault' : 'Lose Heat';
      } else if (m.id === 'joy_race') {
        objective = `Hit Boulevard Checkpoints (${m.step}/${RACE_CHECKPOINTS.length})`;
        progressText = `${m.step}/${RACE_CHECKPOINTS.length}`;
      } else if (m.id === 'stamo_fire') {
        const aliveRivalVehs = this.vehicles.filter((v) => v.id.startsWith('park_rival_') && !v.isWrecked).length;
        objective = `Smash or wreck all Rival Blockade Cars at Central Park (${3 - aliveRivalVehs}/3)`;
        progressText = `${3 - aliveRivalVehs}/3 Blockades`;
      } else if (m.id === 'kiefer_smuggler') {
        objective = `Pilot Speedboat through Offshore Sea Buoys (${m.step}/${BOAT_SMUGGLE_GATES.length})`;
        progressText = `Buoy ${Math.min(BOAT_SMUGGLE_GATES.length, m.step + 1)}/${BOAT_SMUGGLE_GATES.length}`;
      } else if (m.id === 'joy_palma_express') {
        objective = `Sprint Countryside Highway to Palma Valley (${m.step}/${PALMA_HIGHWAY_CHECKPOINTS.length})`;
        progressText = `${m.step}/${PALMA_HIGHWAY_CHECKPOINTS.length}`;
      }
      activeMissionHud = {
        id: m.id,
        giver: def.giver,
        title: def.title,
        objective,
        dialogue: m.dialogue,
        progressText,
        timerSec: m.timerSec !== null ? Math.max(0, Math.ceil(m.timerSec)) : null,
        reward: def.reward,
      };
    }

    this.onHudUpdateWrapper({
      health: Math.round(this.playerHealth),
      maxHealth: 100,
      cash: Math.round(this.cash),
      wantedLevel: this.wantedLevel,
      wantedHeat: this.wantedHeat,
      isFirstPerson: this.isFirstPerson,
      isPointerLocked: this.isPointerLocked,
      isSwimming: this.isSwimming,
      isFlying: this.isFlying,
      isWatercraft: Boolean(spec?.category === 'watercraft'),
      isTaxi: Boolean(activeVeh?.kind === 'taxi'),
      taxiJob: this.taxiJob
        ? {
            phase: this.taxiJob.phase,
            passengerName: this.taxiJob.passengerName,
            targetLabel: this.taxiJob.targetLabel,
            fareReward: this.taxiJob.fareReward,
            distanceM: Math.round(
              Math.hypot(this.taxiJob.targetX - this.playerX, this.taxiJob.targetZ - this.playerZ)
            ),
          }
        : null,
      altitude: activeVeh ? Math.max(0, Math.round(activeVeh.y)) : 0,
      isAiming: this.isAimingAds,
      aimTarget,
      playerX: activeVeh ? activeVeh.x : this.playerX,
      playerZ: activeVeh ? activeVeh.z : this.playerZ,
      playerYaw: activeVeh ? activeVeh.yaw : this.camYaw,
      hairstyle: this.hairstyle,
      outfit: this.outfit,
      inVehicle: Boolean(activeVeh),
      vehicleId: activeVeh?.id || null,
      vehicleName: spec?.name || '',
      vehicleBrand: spec?.brand || '',
      vehicleCategory: spec?.category || '',
      vehicleHp: activeVeh ? Math.round(activeVeh.hp) : 100,
      vehicleMaxHp: spec?.maxHp || 100,
      vehicleWrecked: activeVeh?.isWrecked || false,
      isDrifting: activeVeh?.isDrifting || false,
      speedKmh: activeVeh ? Math.round(Math.hypot(activeVeh.velX, activeVeh.velZ) * 3.6) : 0,
      rpmRatio:
        activeVeh && spec
          ? activeVeh.engineOn
            ? Math.min(1, 0.14 + (Math.abs(activeVeh.speed) / spec.maxSpeed) * 0.86)
            : 0
          : 0,
      engineOn: activeVeh?.engineOn || false,
      hasEngine: spec?.hasEngine ?? false,
      headlightsOn: activeVeh?.headlightsOn || false,
      leftSignalOn: activeVeh?.leftSignalOn || false,
      rightSignalOn: activeVeh?.rightSignalOn || false,
      hazardsOn: activeVeh?.hazardsOn || false,
      fuel: activeVeh ? Math.round(activeVeh.fuel) : 100,
      alarmActive: Boolean(activeVeh && activeVeh.alarmTimer > 0),
      nearVehicleId: !activeVeh && nearVeh && !nearVeh.isWrecked ? nearVeh.id : null,
      nearVehicleName:
        !activeVeh && nearVeh && !nearVeh.isWrecked ? VEHICLE_SPECS[nearVeh.kind].name : null,
      nearVehicleHasAlarm: Boolean(!activeVeh && nearVeh?.isParkedOwnedByNPC),
      nearPartPrompt: this.nearPartPrompt,
      nearFuelStation: fuelStation,
      nearWorkshop: workshop,
      nearHomePrompt: this.nearHomePrompt,
      nearShopPrompt: this.nearShopPrompt,
      nearMissionGiver: this.nearMissionGiver,
      activeMission: activeMissionHud,
      completedMissions: [...this.completedMissions],
      homeDoorOpen: this.homeDoorOpen,
      homeState: this.homeState,
      isRefueling: this.isRefueling,
      isRepairing: this.isRepairing,
      robberyProgress: this.activeRobbery
        ? Math.min(1, this.activeRobbery.progress / this.activeRobbery.duration)
        : null,
      vehicleParts: targetVeh
        ? { ...targetVeh.partsOpen }
        : {
            hood: false,
            frontLeftDoor: false,
            frontRightDoor: false,
            rearLeftDoor: false,
            rearRightDoor: false,
            trunk: false,
          },
      availableParts,
      equippedWeapon: this.equippedWeapon,
      settings: { ...this.settings },
      timeOfDayHours: this.timeOfDayHours,
      waypoint: this.waypoint,
      waypointDistance: this.waypoint
        ? Math.round(Math.hypot(this.waypoint.x - this.playerX, this.waypoint.z - this.playerZ))
        : null,
      minimapEntities,
      statusToast: this.statusToast,
      isDead: this.isDead,
      wastedReason: this.wastedReason,
      audioMuted: this.audio.isMuted(),
    });
  }

  private onHudUpdateWrapper(snapshot: HudSnapshot) {
    this.cb.onHudUpdate(snapshot);
  }

  public getMapData(): CityMapData {
    return this.mapData;
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;
      this.update(dt, elapsed, performance.now());
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    tick();
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('wheel', this.onWheel);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('mousedown', this.onMouseDown);
    canvas.removeEventListener('contextmenu', this.onContextMenu);

    this.audio.dispose();
    this.textures.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
        else m.material?.dispose();
      }
    });
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
