import { useCallback, useEffect, useRef, useState } from 'react';
import { Anchor, Compass, Plane, Play, Shield, Sparkles } from 'lucide-react';
import { GameHUD } from './components/GameHUD';
import { Minimap } from './components/Minimap';
import { MobileControls } from './components/MobileControls';
import { RAU_SPAWN } from './game/city';
import { MiamiOpenWorldEngine, WEAPON_DEFS } from './game/engine';
import type {
  CityMapData,
  GameSettings,
  HairstyleId,
  HudSnapshot,
  MissionId,
  OutfitId,
  VehiclePartKey,
  WeaponId,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  health: 100,
  maxHealth: 100,
  cash: 500,
  wantedLevel: 0,
  wantedHeat: 0,
  isFirstPerson: false,
  isPointerLocked: false,
  isSwimming: false,
  isFlying: false,
  isWatercraft: false,
  isTaxi: false,
  taxiJob: null,
  altitude: 0,
  isAiming: false,
  aimTarget: null,
  playerX: RAU_SPAWN.x,
  playerZ: RAU_SPAWN.z,
  playerYaw: Math.PI / 2,
  hairstyle: 'fade',
  outfit: 'miami_vice',
  inVehicle: false,
  vehicleId: null,
  vehicleName: '',
  vehicleBrand: '',
  vehicleCategory: '',
  vehicleHp: 100,
  vehicleMaxHp: 100,
  vehicleWrecked: false,
  isDrifting: false,
  speedKmh: 0,
  rpmRatio: 0,
  engineOn: false,
  hasEngine: false,
  headlightsOn: false,
  leftSignalOn: false,
  rightSignalOn: false,
  hazardsOn: false,
  fuel: 100,
  alarmActive: false,
  nearVehicleId: null,
  nearVehicleName: null,
  nearVehicleHasAlarm: false,
  nearPartPrompt: null,
  nearFuelStation: null,
  nearWorkshop: null,
  nearHomePrompt: null,
  nearShopPrompt: null,
  nearMissionGiver: null,
  activeMission: null,
  completedMissions: [],
  homeDoorOpen: false,
  homeState: 'none',
  isRefueling: false,
  isRepairing: false,
  robberyProgress: null,
  vehicleParts: {
    hood: false,
    frontLeftDoor: false,
    frontRightDoor: false,
    rearLeftDoor: false,
    rearRightDoor: false,
    trunk: false,
  },
  availableParts: [],
  equippedWeapon: 'fists',
  settings: { rainEnabled: false, timeMode: 'cycle', mobileControls: 'auto' },
  timeOfDayHours: 12.5,
  waypoint: null,
  waypointDistance: null,
  minimapEntities: [],
  statusToast: null,
  isDead: false,
  wastedReason: null,
  audioMuted: false,
};

const LOADING_TIPS = [
  'There is only 1 Bugatti Bolide W16 on Kulfi Island — check Downtown Plaza.',
  'Cross the East Bridges & Countryside Highway to reach Palma Valley Second City.',
  'Board Scarab Speedboats or Luxury Yachts at Kulfi Harbor Marina and Palma Marina.',
  'Meet Kiefer, Stamo, and Joybeansoup for optional story jobs, or drive a Taxi and press [T].',
];

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MiamiOpenWorldEngine | null>(null);
  const [gamePhase, setGamePhase] = useState<'title' | 'loading' | 'playing'>('title');
  const [loadPct, setLoadPct] = useState(0);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [mapData, setMapData] = useState<CityMapData | null>(null);
  const [fullMapOpen, setFullMapOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [weaponWheelOpen, setWeaponWheelOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [shopModal, setShopModal] = useState<{
    kind: 'restaurant' | 'barber' | 'wardrobe';
    id: string;
    name: string;
  } | null>(null);

  const closeOtherModals = useCallback(() => {
    setFullMapOpen(false);
    setSettingsOpen(false);
    setWeaponWheelOpen(false);
    setMissionsOpen(false);
    setShopModal(null);
  }, []);

  const toggleMap = useCallback(() => {
    setSettingsOpen(false);
    setWeaponWheelOpen(false);
    setMissionsOpen(false);
    setShopModal(null);
    setFullMapOpen((prev) => !prev);
  }, []);

  const toggleSettings = useCallback(() => {
    setFullMapOpen(false);
    setWeaponWheelOpen(false);
    setMissionsOpen(false);
    setShopModal(null);
    setSettingsOpen((prev) => !prev);
  }, []);

  const toggleWeaponWheel = useCallback(() => {
    setFullMapOpen(false);
    setSettingsOpen(false);
    setMissionsOpen(false);
    setShopModal(null);
    setWeaponWheelOpen((prev) => !prev);
  }, []);

  const toggleMissions = useCallback(() => {
    setFullMapOpen(false);
    setSettingsOpen(false);
    setWeaponWheelOpen(false);
    setShopModal(null);
    setMissionsOpen((prev) => !prev);
  }, []);

  const openShopModal = useCallback(
    (kind: 'restaurant' | 'barber' | 'wardrobe', info: { id: string; name: string }) => {
      closeOtherModals();
      setShopModal({ kind, ...info });
    },
    [closeOtherModals]
  );

  const handleVirtualMove = useCallback((x: number, y: number) => {
    engineRef.current?.setVirtualMove(x, y);
  }, []);

  const handleVirtualLook = useCallback((dx: number, dy: number) => {
    engineRef.current?.addVirtualLook(dx, dy);
  }, []);

  const handleVirtualActionHold = useCallback(
    (action: 'sprint' | 'brake' | 'fire' | 'aim', active: boolean) => {
      engineRef.current?.setVirtualAction(action, active);
    },
    []
  );

  const handleVirtualActionTap = useCallback(
    (
      action:
        | 'jump'
        | 'enter'
        | 'interact'
        | 'engine'
        | 'lights'
        | 'hazards'
        | 'horn'
        | 'camera'
        | 'taxi'
    ) => {
      engineRef.current?.triggerVirtualAction(action);
    },
    []
  );

  const handleZoom = useCallback((delta: number) => {
    engineRef.current?.adjustZoom(delta);
  }, []);

  useEffect(() => {
    engineRef.current?.setUiModalOpen(
      fullMapOpen || settingsOpen || weaponWheelOpen || missionsOpen || shopModal !== null || gamePhase !== 'playing'
    );
  }, [fullMapOpen, settingsOpen, weaponWheelOpen, missionsOpen, shopModal, gamePhase]);

  useEffect(() => {
    if (!weaponWheelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < WEAPON_DEFS.length) {
        engineRef.current?.selectWeapon(WEAPON_DEFS[idx].id);
        setWeaponWheelOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [weaponWheelOpen]);

  useEffect(() => {
    if (gamePhase === 'title') return;
    const el = mountRef.current;
    if (!el || engineRef.current) return;

    const timer = window.setInterval(() => {
      setLoadPct((p) => (p < 88 ? p + 12 : p));
    }, 85);

    const engine = new MiamiOpenWorldEngine(el, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onToggleMap: toggleMap,
      onToggleSettings: toggleSettings,
      onToggleWeaponWheel: toggleWeaponWheel,
      onToggleMissions: toggleMissions,
      onOpenShopModal: openShopModal,
      onReady: () => {
        setLoadPct(100);
        window.setTimeout(() => setGamePhase('playing'), 450);
      },
    });
    engineRef.current = engine;
    setMapData(engine.getMapData());

    return () => {
      window.clearInterval(timer);
      engine.dispose();
      engineRef.current = null;
    };
  }, [gamePhase === 'title', toggleMap, toggleSettings, toggleWeaponWheel, toggleMissions, openShopModal]);

  const handleStartGame = () => {
    setLoadPct(18);
    setGamePhase('loading');
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      <div ref={mountRef} className="w-full h-full" />

      {/* Opening Title Screen */}
      {gamePhase === 'title' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-950 via-cyan-950/90 to-zinc-950 p-4 sm:p-6 overflow-y-auto">
          <div className="max-w-3xl w-full bg-zinc-950/95 border border-cyan-400/25 rounded-2xl p-6 sm:p-10 shadow-[0_0_70px_rgba(34,211,238,0.16)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono-num tracking-widest uppercase text-cyan-400">
                Kulfi Island + Palma Valley · Edition 3.0
              </div>
              <div className="text-[11px] font-mono-num text-amber-300">
                Desktop &amp; Mobile Touch Ready
              </div>
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-bold text-white mt-2 tracking-tight">
              KULFI SIMULATOR
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl leading-relaxed">
              Roam Kulfi Island&apos;s coastal city, Kulfi Central Park, gated Villa neighborhood, enlarged Mount Kulfi Tunnel, Airport, and the Countryside Highway to Palma Valley Second City. Drive hypercars, Firetruck, Taxis, fly planes, and pilot boats with drive-by combat.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
              <div className="p-3.5 rounded-xl bg-zinc-900/90 border border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Sparkles className="w-4 h-4" />
                  <span>8 Story Missions + Taxi</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Crew jobs with Kiefer, Stamo &amp; Joybeansoup plus on-demand Taxi fares [T].
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900/90 border border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                  <Anchor className="w-4 h-4" />
                  <span>Land, Sea &amp; Sky</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Detailed Muscle cars, Firetruck, Bugatti Bolide, Speedboats, Yachts &amp; Cessnas.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900/90 border border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <Shield className="w-4 h-4" />
                  <span>Walk-in City</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  General Hospital ($40 heal), Miami PD Precinct (Bail), Diners, Barber &amp; Banks.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleStartGame}
                className="px-7 py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-bold text-base flex items-center gap-2.5 shadow-lg cursor-pointer transition-colors"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>Enter Kulfi City</span>
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>WASD Move · F Drive · H Horn · Click Shoot · N Missions · M Map</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Short Loading Screen */}
      {gamePhase === 'loading' && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-6">
          <div className="max-w-md w-full text-center">
            <div className="text-xs font-mono-num uppercase tracking-widest text-cyan-400">
              Loading Kulfi Island
            </div>
            <h2 className="font-display text-3xl font-bold text-white mt-1">KULFI SIMULATOR</h2>
            <div className="mt-5 h-2.5 w-full bg-zinc-800 rounded-sm overflow-hidden border border-white/10">
              <div
                className="h-full bg-cyan-400 transition-all duration-150"
                style={{ width: `${loadPct}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-xs font-mono-num text-slate-400">
              <span>Building roads, vehicles &amp; airport...</span>
              <span>{loadPct}%</span>
            </div>
            <p className="mt-5 text-xs text-slate-400 italic">
              Tip: {LOADING_TIPS[Math.floor((loadPct / 30) % LOADING_TIPS.length)]}
            </p>
          </div>
        </div>
      )}

      {/* Active Gameplay HUD & Minimap */}
      {gamePhase === 'playing' && (
        <>
          <GameHUD
            hud={hud}
            settingsOpen={settingsOpen}
            weaponWheelOpen={weaponWheelOpen}
            missionsOpen={missionsOpen}
            shopModal={shopModal}
            onToggleSettings={toggleSettings}
            onToggleWeaponWheel={toggleWeaponWheel}
            onToggleMissions={toggleMissions}
            onCloseShopModal={() => setShopModal(null)}
            onUpdateSettings={(partial: Partial<GameSettings>) =>
              engineRef.current?.updateSettings(partial)
            }
            onSelectWeapon={(id: WeaponId) => engineRef.current?.selectWeapon(id)}
            onBuyFood={(itemId: string) => engineRef.current?.buyFood(itemId)}
            onSelectHairstyle={(style: HairstyleId) => engineRef.current?.selectHairstyle(style)}
            onSelectOutfit={(outfit: OutfitId) => engineRef.current?.selectOutfit(outfit)}
            onStartMission={(id: MissionId) => engineRef.current?.startMission(id)}
            onAbortMission={() => engineRef.current?.abortMission()}
            onTogglePart={(part: VehiclePartKey) => engineRef.current?.togglePartFromUI(part)}
            onHomeAction={(action) => engineRef.current?.toggleHomeAction(action)}
            onToggleIgnition={() => engineRef.current?.toggleIgnitionFromUI()}
            onToggleHeadlights={() => engineRef.current?.toggleHeadlightsFromUI()}
            onToggleSignal={(side) => engineRef.current?.toggleSignalFromUI(side)}
            onToggleHazards={() => engineRef.current?.toggleHazardsFromUI()}
            onTriggerHorn={() => engineRef.current?.triggerHornFromUI()}
            onToggleTaxi={() => engineRef.current?.toggleTaxiJobFromUI()}
            onRefuel={() => engineRef.current?.refuelStepFromUI()}
            onRepairVehicle={() => engineRef.current?.repairVehicleFromUI()}
            onRespawn={() => engineRef.current?.respawnRau()}
            onToggleMute={() => engineRef.current?.toggleMute()}
          />

          <MobileControls
            hud={hud}
            modalOpen={fullMapOpen || settingsOpen || weaponWheelOpen || missionsOpen || shopModal !== null}
            onMove={handleVirtualMove}
            onLook={handleVirtualLook}
            onActionHold={handleVirtualActionHold}
            onActionTap={handleVirtualActionTap}
            onZoom={handleZoom}
            onToggleWeaponWheel={toggleWeaponWheel}
          />

          <Minimap
            hud={hud}
            mapData={mapData}
            fullMapOpen={fullMapOpen}
            onToggleFullMap={toggleMap}
            onSetWaypoint={(x, z, label) => engineRef.current?.setWaypoint(x, z, label)}
            onClearWaypoint={() => engineRef.current?.clearWaypoint()}
          />
        </>
      )}
    </div>
  );
}
