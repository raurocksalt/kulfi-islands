import React, { useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  BedDouble,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudRain,
  Compass,
  Crosshair,
  DollarSign,
  DoorOpen,
  Eye,
  Fuel,
  Heart,
  KeyRound,
  Landmark,
  Lightbulb,
  Moon,
  Navigation,
  Plane,
  RotateCcw,
  Scissors,
  Settings,
  Shield,
  Shirt,
  Smartphone,
  Sofa,
  Star,
  Sun,
  Target,
  Utensils,
  Volume2,
  VolumeX,
  Waves,
  Wrench,
  X,
} from 'lucide-react';
import { HAIRSTYLE_DEFS, OUTFIT_DEFS } from '../game/character';
import { WEAPON_DEFS } from '../game/engine';
import {
  BANK_ROBBERY_PAYOUT,
  FOOD_MENU,
  HOSPITAL_HEAL_COST,
  MART_ROBBERY_PAYOUT,
  MISSION_DEFS,
  POLICE_BAIL_PER_STAR,
  REFUEL_COST,
  REPAIR_COST,
} from '../game/missions';
import type {
  GameSettings,
  HairstyleId,
  HudSnapshot,
  MissionId,
  MobileControlMode,
  OutfitId,
  TimeMode,
  VehiclePartKey,
  WeaponId,
} from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
  settingsOpen: boolean;
  weaponWheelOpen: boolean;
  missionsOpen: boolean;
  shopModal: { kind: 'restaurant' | 'barber' | 'wardrobe'; id: string; name: string } | null;
  onToggleSettings: () => void;
  onToggleWeaponWheel: () => void;
  onToggleMissions: () => void;
  onCloseShopModal: () => void;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onSelectWeapon: (id: WeaponId) => void;
  onBuyFood: (itemId: string) => void;
  onSelectHairstyle: (style: HairstyleId) => void;
  onSelectOutfit: (outfit: OutfitId) => void;
  onStartMission: (id: MissionId) => void;
  onAbortMission: () => void;
  onTogglePart: (part: VehiclePartKey) => void;
  onHomeAction: (action: 'door' | 'sofa' | 'bed' | 'wardrobe') => void;
  onToggleIgnition: () => void;
  onToggleHeadlights: () => void;
  onToggleSignal: (side: 'left' | 'right') => void;
  onToggleHazards: () => void;
  onTriggerHorn: () => void;
  onToggleTaxi: () => void;
  onRefuel: () => void;
  onRepairVehicle: () => void;
  onRespawn: () => void;
  onToggleMute: () => void;
}

const PART_NAMES: Record<VehiclePartKey, string> = {
  hood: 'Hood',
  frontLeftDoor: 'FL Door',
  frontRightDoor: 'FR Door',
  rearLeftDoor: 'RL Door',
  rearRightDoor: 'RR Door',
  trunk: 'Trunk',
};

function formatClock(hoursFloat: number): string {
  const h = Math.floor(hoursFloat) % 24;
  const m = Math.floor((hoursFloat - Math.floor(hoursFloat)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  settingsOpen,
  weaponWheelOpen,
  missionsOpen,
  shopModal,
  onToggleSettings,
  onToggleWeaponWheel,
  onToggleMissions,
  onCloseShopModal,
  onUpdateSettings,
  onSelectWeapon,
  onBuyFood,
  onSelectHairstyle,
  onSelectOutfit,
  onStartMission,
  onAbortMission,
  onTogglePart,
  onHomeAction,
  onToggleIgnition,
  onToggleHeadlights,
  onToggleSignal,
  onToggleHazards,
  onTriggerHorn,
  onToggleTaxi,
  onRefuel,
  onRepairVehicle,
  onRespawn,
  onToggleMute,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const vehHpPct = Math.max(0, Math.round((hud.vehicleHp / Math.max(1, hud.vehicleMaxHp)) * 100));
  const currentWeapon = WEAPON_DEFS.find((w) => w.id === hud.equippedWeapon) || WEAPON_DEFS[0];

  const homeActionLabel =
    hud.nearHomePrompt === 'door'
      ? `${hud.homeDoorOpen ? 'Close' : 'Open'} Villa Front Door`
      : hud.nearHomePrompt === 'sofa'
        ? hud.homeState === 'sitting'
          ? 'Stand Up from Sofa'
          : 'Sit on Sofa'
        : hud.nearHomePrompt === 'bed'
          ? 'Sleep in Bed (+8h · Full Heal)'
          : hud.nearHomePrompt === 'wardrobe'
            ? 'Open Villa Wardrobe'
            : '';

  return (
    <div className="fixed inset-0 pointer-events-none z-10 flex flex-col justify-between">
      {/* Top Row: Rau Status, Cash, Weapon, Missions, Wanted Stars, Settings */}
      <div className="flex items-start justify-between p-5 gap-4">
        <div className="bg-zinc-950/92 border border-white/12 rounded-xl px-4 py-3 flex flex-wrap items-center gap-4 pointer-events-auto">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-display font-bold text-sm text-white">Rau</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-cyan-400" />
                {hud.isFirstPerson ? '1st Person [V]' : '3rd Person [V]'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-slate-300">{formatClock(hud.timeOfDayHours)}</span>
              {hud.isSwimming && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1 text-sky-300 font-medium">
                    <Waves className="w-3.5 h-3.5" />
                    Swimming
                  </span>
                </>
              )}
              {hud.isWatercraft && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1 text-cyan-300 font-medium">
                    <Anchor className="w-3.5 h-3.5" />
                    At Sea
                  </span>
                </>
              )}
              {hud.isFlying && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1 text-cyan-300 font-medium">
                    <Plane className="w-3.5 h-3.5" />
                    ALT {hud.altitude}m
                  </span>
                </>
              )}
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <Heart className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <div className="w-28 h-2.5 bg-zinc-800 rounded-sm overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    hud.health > 45 ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${hud.health}%` }}
                />
              </div>
              <span className="font-mono-num text-xs text-slate-200 w-7 text-right">
                {hud.health}
              </span>
            </div>
          </div>

          <div className="pl-4 border-l border-white/10">
            <div className="text-[11px] text-slate-400">Cash</div>
            <div className="mt-0.5 flex items-center gap-0.5 text-sm font-bold font-mono-num text-emerald-400">
              <DollarSign className="w-3.5 h-3.5" />
              <span>{hud.cash.toLocaleString()}</span>
            </div>
          </div>

          <div className="pl-4 border-l border-white/10">
            <div className="text-[11px] text-slate-400">Weapon [G]</div>
            <button
              type="button"
              onClick={onToggleWeaponWheel}
              className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{currentWeapon.name}</span>
              <span className="text-amber-400 font-mono-num">∞</span>
            </button>
          </div>

          <div className="pl-4 border-l border-white/10">
            <div className="text-[11px] text-slate-400">Wanted</div>
            <div className="flex items-center gap-1 mt-1">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <Star
                  key={lvl}
                  className={`w-4 h-4 ${
                    lvl <= hud.wantedLevel ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 pl-3 border-l border-white/10">
            <button
              type="button"
              onClick={onToggleMissions}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-500/35 text-xs font-semibold text-amber-300 transition-colors cursor-pointer flex items-center gap-1.5"
              title="Story Missions (N)"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Missions [N]</span>
            </button>
            <button
              type="button"
              onClick={onToggleSettings}
              className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-slate-200 transition-colors cursor-pointer"
              title="Settings (Tab)"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-slate-200 transition-colors cursor-pointer"
              title={hud.audioMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {hud.audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 max-w-sm">
          {hud.taxiJob && (
            <div className="bg-zinc-950/92 border border-amber-400/50 rounded-xl px-4 py-2.5 text-right shadow-xl pointer-events-auto">
              <div className="flex items-center justify-end gap-2 text-[11px] text-amber-300 font-semibold">
                <Car className="w-3.5 h-3.5" />
                <span>
                  Taxi {hud.taxiJob.phase === 'pickup' ? 'Pickup' : 'Dropoff'} · +${hud.taxiJob.fareReward}
                </span>
              </div>
              <div className="text-xs font-bold text-white mt-0.5">
                {hud.taxiJob.passengerName} → {hud.taxiJob.targetLabel} ({hud.taxiJob.distanceM}m)
              </div>
            </div>
          )}

          {hud.activeMission && (
            <div className="bg-zinc-950/92 border border-amber-400/45 rounded-xl px-4 py-3 text-right shadow-xl pointer-events-auto">
              <div className="flex items-center justify-end gap-2 text-[11px] text-amber-300 font-semibold">
                <span>{hud.activeMission.giver} · {hud.activeMission.progressText}</span>
                {hud.activeMission.timerSec !== null && (
                  <span className="font-mono-num text-rose-400">· {hud.activeMission.timerSec}s</span>
                )}
              </div>
              <div className="font-display text-sm font-bold text-white mt-0.5">
                {hud.activeMission.title} (+${hud.activeMission.reward})
              </div>
              <div className="text-xs text-slate-300 mt-1">{hud.activeMission.objective}</div>
              {hud.activeMission.dialogue && (
                <div className="mt-2 pt-2 border-t border-white/10 text-xs italic text-cyan-300">
                  &ldquo;{hud.activeMission.dialogue}&rdquo;
                </div>
              )}
              <button
                type="button"
                onClick={onAbortMission}
                className="mt-2 text-[11px] text-slate-400 hover:text-rose-400 cursor-pointer"
              >
                Cancel Mission
              </button>
            </div>
          )}

          {hud.alarmActive && (
            <div className="bg-rose-950/95 border border-rose-500/60 text-rose-200 px-3.5 py-2 rounded-lg text-xs font-semibold">
              Security Theft Alarm Active
            </div>
          )}
          {hud.statusToast && (
            <div className="bg-zinc-950/92 border border-cyan-500/35 text-slate-100 px-4 py-2 rounded-lg text-xs font-medium shadow-lg text-right">
              {hud.statusToast}
            </div>
          )}
        </div>
      </div>

      {/* Center Reticle (On Foot OR Drive-By) */}
      {(!hud.inVehicle || (hud.equippedWeapon !== 'fists' && hud.vehicleCategory !== 'aircraft')) &&
        !hud.isDead &&
        !weaponWheelOpen &&
        !settingsOpen &&
        !missionsOpen &&
        !shopModal &&
        hud.homeState !== 'sleeping' && (
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <div
              className={`rounded-full border transition-all duration-75 ${
                hud.equippedWeapon === 'fists'
                  ? 'w-2 h-2 border-white/80 bg-cyan-400/50'
                  : hud.isAiming
                    ? 'w-3.5 h-3.5 border-amber-300 flex items-center justify-center'
                    : 'w-4 h-4 border-cyan-300/90 flex items-center justify-center'
              }`}
            >
              {hud.equippedWeapon !== 'fists' && <div className="w-1 h-1 rounded-full bg-rose-400" />}
            </div>
          </div>
        )}

      {/* Soft Mouse Aimbot Target Lock Reticle (On Foot + Drive-By) */}
      {(!hud.inVehicle || (hud.equippedWeapon !== 'fists' && hud.vehicleCategory !== 'aircraft')) &&
        !hud.isDead &&
        !weaponWheelOpen &&
        !settingsOpen &&
        !missionsOpen &&
        !shopModal &&
        hud.homeState === 'none' &&
        hud.aimTarget && (
          <div
            className="fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20 flex flex-col items-center"
            style={{ left: `${hud.aimTarget.x}px`, top: `${hud.aimTarget.y}px` }}
          >
            <div
              className={`w-7 h-7 rotate-45 border-2 ${
                hud.aimTarget.isPolice
                  ? 'border-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.65)]'
                  : 'border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.55)]'
              }`}
            />
            <div className="mt-2 px-2 py-0.5 rounded bg-zinc-950/90 border border-white/15 text-[10px] font-medium text-slate-100 whitespace-nowrap">
              {hud.aimTarget.label} · <span className="font-mono-num text-cyan-300">{hud.aimTarget.dist}m</span>
            </div>
          </div>
        )}

      {/* Missions Board Modal (N key) */}
      {missionsOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 pointer-events-auto">
          <div className="bg-zinc-950 border border-white/15 rounded-2xl p-6 max-w-2xl w-full shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Kulfi Crew Missions [N]</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Optional jobs for Kiefer, Stamo, and Joybeansoup across Kulfi Island.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleMissions}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>

            <div className="space-y-3">
              {MISSION_DEFS.map((m) => {
                const isDone = hud.completedMissions.includes(m.id);
                const isActive = hud.activeMission?.id === m.id;
                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-amber-500/15 border-amber-400/60'
                        : 'bg-zinc-900/90 border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span style={{ color: m.giverColor }}>{m.giver}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-400 font-mono-num">+${m.reward.toLocaleString()}</span>
                        {isDone && (
                          <span className="flex items-center gap-1 text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Completed
                          </span>
                        )}
                      </div>
                      <div className="font-display text-base font-bold text-white mt-0.5">{m.title}</div>
                      <p className="text-xs text-slate-400 mt-1">{m.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onStartMission(m.id);
                        onToggleMissions();
                      }}
                      className={`px-4 py-2 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                      }`}
                    >
                      {isActive ? 'Restart Job' : isDone ? 'Replay Job' : 'Start Mission'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Walk-in Restaurant / Barber / Villa Wardrobe Modals */}
      {shopModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 pointer-events-auto">
          <div className="bg-zinc-950 border border-white/15 rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                {shopModal.kind === 'restaurant' ? (
                  <Utensils className="w-5 h-5 text-pink-400" />
                ) : shopModal.kind === 'barber' ? (
                  <Scissors className="w-5 h-5 text-rose-400" />
                ) : (
                  <Shirt className="w-5 h-5 text-cyan-400" />
                )}
                <div>
                  <h2 className="font-display text-xl font-bold text-white">{shopModal.name}</h2>
                  <p className="text-xs text-emerald-400 font-mono-num">
                    Your Cash: ${hud.cash.toLocaleString()} · Health: {hud.health}/100
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseShopModal}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>

            {shopModal.kind === 'restaurant' && (
              <div className="space-y-2.5">
                {FOOD_MENU.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-display font-bold text-sm text-white">{item.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                    </div>
                    <button
                      type="button"
                      disabled={hud.cash < item.price}
                      onClick={() => onBuyFood(item.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-slate-500 text-slate-950 font-bold text-xs shrink-0 cursor-pointer"
                    >
                      Buy ${item.price}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {shopModal.kind === 'barber' && (
              <div className="grid grid-cols-2 gap-2.5">
                {HAIRSTYLE_DEFS.map((style) => {
                  const active = hud.hairstyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => onSelectHairstyle(style.id)}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-rose-500/20 border-rose-400 text-white'
                          : 'bg-zinc-900 hover:bg-zinc-800 border-white/10 text-slate-200'
                      }`}
                    >
                      <div className="font-display font-bold text-sm">{style.name}</div>
                      <div className="text-xs font-mono-num text-emerald-400 mt-1">
                        {active ? 'Current Style' : style.price === 0 ? 'Free' : `$${style.price}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {shopModal.kind === 'wardrobe' && (
              <div className="grid grid-cols-2 gap-2.5">
                {OUTFIT_DEFS.map((fit) => {
                  const active = hud.outfit === fit.id;
                  return (
                    <button
                      key={fit.id}
                      type="button"
                      onClick={() => onSelectOutfit(fit.id)}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-cyan-500/20 border-cyan-400 text-white'
                          : 'bg-zinc-900 hover:bg-zinc-800 border-white/10 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-sm border border-white/20 shrink-0"
                          style={{ backgroundColor: `#${fit.shirt.toString(16).padStart(6, '0')}` }}
                        />
                        <span className="font-display font-bold text-sm">{fit.name}</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {active ? 'Equipped' : 'Wear Outfit (Free)'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Weapon Wheel Modal (G key) */}
      {weaponWheelOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 pointer-events-auto">
          <div className="bg-zinc-950 border border-white/15 rounded-2xl p-6 max-w-2xl w-full mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Weapon Wheel [G]</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  All firearms come with infinite ammo (∞). Right-click aims, left-click fires with aimbot target lock.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleWeaponWheel}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {WEAPON_DEFS.map((w, idx) => {
                const active = hud.equippedWeapon === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      onSelectWeapon(w.id);
                      onToggleWeaponWheel();
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-400 text-white'
                        : 'bg-zinc-900 hover:bg-zinc-800 border-white/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[11px] text-slate-400">[{idx + 1}]</span>
                      <span className="font-mono-num text-xs font-bold text-amber-400">∞</span>
                    </div>
                    <div className="font-display font-bold text-sm mt-1">{w.name}</div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      DMG {w.damage * w.pellets} · {w.auto ? 'Auto' : 'Semi'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal (Tab key) */}
      {settingsOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 pointer-events-auto">
          <div className="bg-zinc-950 border border-white/15 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-cyan-400" />
                <h2 className="font-display text-xl font-bold text-white">World Settings [Tab]</h2>
              </div>
              <button
                type="button"
                onClick={onToggleSettings}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Resume</span>
              </button>
            </div>

            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-zinc-900/90 border border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CloudRain className="w-5 h-5 text-sky-400 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-white">Rain Weather</div>
                    <div className="text-xs text-slate-400">Toggle tropical rain &amp; overcast sky</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ rainEnabled: !hud.settings.rainEnabled })}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    hud.settings.rainEnabled
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-zinc-800 text-slate-300 border border-white/10'
                  }`}
                >
                  {hud.settings.rainEnabled ? 'Rain ON' : 'Rain OFF'}
                </button>
              </div>

              <div className="p-4 rounded-xl bg-zinc-900/90 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-semibold text-white">Time of Day</div>
                  <span className="font-mono-num text-xs text-cyan-300">
                    {formatClock(hud.timeOfDayHours)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'cycle', label: 'Day/Night', Icon: Clock },
                      { id: 'day', label: 'Always Day', Icon: Sun },
                      { id: 'night', label: 'Always Night', Icon: Moon },
                    ] as Array<{ id: TimeMode; label: string; Icon: React.ElementType }>
                  ).map(({ id, label, Icon }) => {
                    const selected = hud.settings.timeMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onUpdateSettings({ timeMode: id })}
                        className={`py-2.5 px-2 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1.5 cursor-pointer transition-colors ${
                          selected
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                            : 'bg-zinc-950 hover:bg-zinc-800 text-slate-300 border-white/10'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-zinc-900/90 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Smartphone className="w-4 h-4 text-cyan-400" />
                    <span>Mobile Touch Controls</span>
                  </div>
                  <span className="text-[11px] text-slate-400">Joystick + Look Pad</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'auto', label: 'Auto Detect' },
                      { id: 'on', label: 'Always On' },
                      { id: 'off', label: 'Off' },
                    ] as Array<{ id: MobileControlMode; label: string }>
                  ).map(({ id, label }) => {
                    const selected = hud.settings.mobileControls === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onUpdateSettings({ mobileControls: id })}
                        className={`py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                          selected
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                            : 'bg-zinc-950 hover:bg-zinc-800 text-slate-300 border-white/10'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Villa Sleep Overlay */}
      {hud.homeState === 'sleeping' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 pointer-events-auto">
          <div className="bg-zinc-950 border border-emerald-500/40 rounded-xl px-7 py-5 text-center shadow-2xl">
            <BedDouble className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <div className="font-display text-lg font-bold text-white">Resting at Rau&apos;s Villa</div>
            <div className="text-xs text-slate-400 mt-1">
              Passing 8 hours · Restoring health &amp; clearing wanted heat ·{' '}
              <span className="font-mono-num text-cyan-300">{formatClock(hud.timeOfDayHours)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Dramatic WASTED Overlay */}
      {hud.isDead && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-black/80 via-rose-950/65 to-black/90 p-6 pointer-events-auto">
          <div className="animate-wasted bg-zinc-950/95 border border-rose-500/50 rounded-2xl px-8 py-7 max-w-md w-full text-center shadow-[0_0_60px_rgba(225,29,72,0.45)]">
            <div className="text-xs font-mono-num uppercase tracking-[0.25em] text-rose-400">
              Kulfi General Hospital Dispatch
            </div>
            <h2 className="font-display text-5xl sm:text-6xl font-black tracking-widest text-rose-500 mt-2 drop-shadow-[0_2px_18px_rgba(244,63,94,0.65)]">
              WASTED
            </h2>
            <p className="text-sm font-medium text-slate-200 mt-3">
              {hud.wastedReason || 'Rau was knocked out on the streets of Kulfi Island.'}
            </p>
            <p className="text-xs text-slate-400 mt-1.5">
              Hospital discharge restores full health and clears active police warrants.
            </p>
            <button
              type="button"
              onClick={onRespawn}
              className="mt-6 w-full py-3 px-5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Respawn at Kulfi General Hospital</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Interactive Prompts + Controls Dock */}
      <div className="flex flex-col items-center pb-5 px-4 gap-3">
        {hud.robberyProgress !== null && (
          <div className="bg-zinc-950/95 border border-amber-500/60 rounded-xl px-5 py-3 w-72 shadow-2xl">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-300 mb-1.5">
              <span className="flex items-center gap-1.5">
                <Landmark className="w-4 h-4" />
                Robbing Cash...
              </span>
              <span className="font-mono-num">{Math.round(hud.robberyProgress * 100)}%</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-sm overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-75"
                style={{ width: `${hud.robberyProgress * 100}%` }}
              />
            </div>
          </div>
        )}

        {!hud.inVehicle && hud.nearMissionGiver && (
          <div className="bg-zinc-950/92 border border-amber-400/50 rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs text-slate-100 pointer-events-auto shadow-xl">
            <Target className="w-4 h-4 text-amber-400" />
            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono-num font-bold">
              E
            </span>
            <span>
              Talk to <strong>{hud.nearMissionGiver.giver}</strong> · Start &ldquo;{hud.nearMissionGiver.title}&rdquo; (+${hud.nearMissionGiver.reward})
            </span>
          </div>
        )}

        {!hud.inVehicle && hud.nearShopPrompt && hud.robberyProgress === null && (
          <div className="bg-zinc-950/92 border border-pink-500/45 rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs text-slate-100 pointer-events-auto shadow-xl">
            <span className="px-1.5 py-0.5 rounded bg-pink-500 text-slate-950 font-mono-num font-bold">
              E
            </span>
            {hud.nearShopPrompt.type === 'restaurant' && (
              <span>Order Food at {hud.nearShopPrompt.name}</span>
            )}
            {hud.nearShopPrompt.type === 'barber' && (
              <span>Get a Haircut at {hud.nearShopPrompt.name}</span>
            )}
            {hud.nearShopPrompt.type === 'wardrobe' && (
              <span>Change Outfit at {hud.nearShopPrompt.name}</span>
            )}
            {hud.nearShopPrompt.type === 'mart' && (
              <span>
                {hud.nearShopPrompt.cooldown > 0
                  ? `${hud.nearShopPrompt.name} Cool-down (${Math.ceil(hud.nearShopPrompt.cooldown)}s)`
                  : `Rob ${hud.nearShopPrompt.name} (+$${MART_ROBBERY_PAYOUT})`}
              </span>
            )}
            {hud.nearShopPrompt.type === 'bank' && (
              <span>
                {hud.nearShopPrompt.cooldown > 0
                  ? `${hud.nearShopPrompt.name} Vault Locked (${Math.ceil(hud.nearShopPrompt.cooldown)}s)`
                  : `Crack Vault at ${hud.nearShopPrompt.name} (+$${BANK_ROBBERY_PAYOUT})`}
              </span>
            )}
            {hud.nearShopPrompt.type === 'hospital' && (
              <span>
                {hud.health >= 100
                  ? `${hud.nearShopPrompt.name} · Health Full (100%)`
                  : `Heal at ${hud.nearShopPrompt.name} (-$${HOSPITAL_HEAL_COST})`}
              </span>
            )}
            {hud.nearShopPrompt.type === 'police_station' && (
              <span>
                {hud.wantedLevel === 0
                  ? `${hud.nearShopPrompt.name} · Clean Record (0 Wanted)`
                  : `Post Bail at ${hud.nearShopPrompt.name} (-$${hud.wantedLevel * POLICE_BAIL_PER_STAR})`}
              </span>
            )}
          </div>
        )}

        {!hud.inVehicle && hud.homeState === 'sitting' && !hud.nearHomePrompt && (
          <div className="bg-zinc-950/92 border border-emerald-500/40 rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs text-slate-100 pointer-events-auto shadow-xl">
            <Sofa className="w-4 h-4 text-emerald-400" />
            <span>Relaxing on Sofa · Press WASD or click to stand up</span>
            <button
              type="button"
              onClick={() => onHomeAction('sofa')}
              className="px-2.5 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold cursor-pointer"
            >
              Stand Up
            </button>
          </div>
        )}

        {!hud.inVehicle && hud.nearHomePrompt && hud.nearShopPrompt?.type !== 'wardrobe' && hud.homeState !== 'sleeping' && (
          <div className="bg-zinc-950/92 border border-emerald-500/45 rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs text-slate-100 pointer-events-auto shadow-xl">
            {hud.nearHomePrompt === 'door' ? (
              <DoorOpen className="w-4 h-4 text-emerald-400" />
            ) : hud.nearHomePrompt === 'sofa' ? (
              <Sofa className="w-4 h-4 text-emerald-400" />
            ) : (
              <BedDouble className="w-4 h-4 text-emerald-400" />
            )}
            <button
              type="button"
              onClick={() => hud.nearHomePrompt && onHomeAction(hud.nearHomePrompt)}
              className="flex items-center gap-2 cursor-pointer"
            >
              <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono-num font-bold">
                E
              </span>
              <span className="font-medium hover:text-emerald-300">{homeActionLabel}</span>
            </button>
          </div>
        )}

        {!hud.inVehicle && (hud.nearVehicleName || hud.nearPartPrompt) && (
          <div className="bg-zinc-950/92 border border-white/15 rounded-xl px-4 py-2.5 flex items-center gap-4 text-xs text-slate-100 shadow-xl">
            {hud.nearVehicleName && (
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 font-mono-num font-bold">
                  F
                </span>
                <span>
                  {hud.nearVehicleHasAlarm ? 'Steal' : 'Enter'} {hud.nearVehicleName}
                </span>
              </div>
            )}
            {hud.nearPartPrompt && (
              <div className="flex items-center gap-2 pl-3 border-l border-white/15">
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono-num font-bold">
                  E
                </span>
                <span>
                  {hud.nearPartPrompt.isOpen ? 'Close' : 'Open'} {hud.nearPartPrompt.label}
                </span>
              </div>
            )}
          </div>
        )}

        {hud.inVehicle && hud.nearFuelStation && (
          <div className="bg-zinc-950/92 border border-amber-500/45 rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs text-slate-100 pointer-events-auto shadow-xl">
            <Fuel className="w-4 h-4 text-amber-400" />
            <span>
              {hud.nearFuelStation.name} · Fuel {hud.fuel}% · Walk inside 24/7 Mart behind pumps
            </span>
            <button
              type="button"
              onClick={onRefuel}
              className="px-3 py-1 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold cursor-pointer"
            >
              {hud.isRefueling ? 'Refueling...' : `Refuel ($${REFUEL_COST})`}
            </button>
          </div>
        )}

        {hud.inVehicle && hud.nearWorkshop && (
          <div className="bg-zinc-950/92 border border-cyan-500/45 rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs text-slate-100 pointer-events-auto shadow-xl">
            <Wrench className="w-4 h-4 text-cyan-400" />
            <span>
              {hud.nearWorkshop.name} · Body {vehHpPct}%
            </span>
            <button
              type="button"
              onClick={onRepairVehicle}
              className="px-3 py-1 rounded-md bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold cursor-pointer"
            >
              {hud.isRepairing ? 'Repairing...' : `Repair ($${REPAIR_COST})`}
            </button>
          </div>
        )}

        <div className="hidden md:flex flex-col items-center pointer-events-auto">
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="mb-1.5 px-3 py-1 rounded-t-lg bg-zinc-950/90 border border-b-0 border-white/15 text-[11px] font-medium text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="bg-zinc-950/92 border border-white/15 rounded-xl px-4 py-2.5 shadow-2xl flex flex-wrap items-center justify-center gap-3 max-w-4xl">
              {hud.availableParts.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pr-3 border-r border-white/10">
                  {hud.availableParts.map((part) => {
                    const isOpen = hud.vehicleParts[part];
                    return (
                      <button
                        key={part}
                        type="button"
                        onClick={() => onTogglePart(part)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isOpen
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-zinc-900 hover:bg-zinc-800 text-slate-200 border border-white/10'
                        }`}
                      >
                        {isOpen ? `Close ${PART_NAMES[part]}` : `Open ${PART_NAMES[part]}`}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
                <span>
                  <strong className="text-white">WASD</strong> Move / Drive
                </span>
                {hud.vehicleCategory === 'aircraft' ? (
                  <>
                    <span>
                      <strong className="text-white">Space</strong> Climb
                    </span>
                    <span>
                      <strong className="text-white">Q</strong> Descend
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      <strong className="text-white">Shift</strong> Run
                    </span>
                    <span>
                      <strong className="text-white">Space</strong> {hud.inVehicle ? 'Drift' : 'Jump / Swim'}
                    </span>
                  </>
                )}
                {hud.inVehicle && (
                  <span>
                    <strong className="text-white">H</strong> Horn
                  </span>
                )}
                {hud.isTaxi && (
                  <span>
                    <strong className="text-amber-300">T</strong> Taxi Job
                  </span>
                )}
                <span>
                  <strong className="text-white">V</strong> 1st Person
                </span>
                <span>
                  <strong className="text-white">F</strong> Enter/Exit
                </span>
                <span>
                  <strong className="text-white">E</strong> Interact
                </span>
                <span>
                  <strong className="text-white">G</strong> Weapons
                </span>
                <span>
                  <strong className="text-white">N</strong> Missions
                </span>
                <span>
                  <strong className="text-white">Tab</strong> Settings
                </span>
                <span>
                  <strong className="text-white">M</strong> Map
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom-Right Vehicle & Flight Cluster */}
      {hud.inVehicle && (
        <div className="fixed bottom-5 right-5 z-20 bg-zinc-950/92 border border-white/15 rounded-xl p-4 w-72 shadow-2xl pointer-events-auto">
          <div className="flex items-baseline justify-between gap-2">
            <div className="truncate">
              <div className="flex items-center gap-2 text-[11px] text-cyan-400 font-medium">
                <span>{hud.vehicleBrand}</span>
                {hud.isDrifting && <span className="text-amber-400 font-bold">· DRIFT</span>}
                {hud.vehicleCategory === 'aircraft' && (
                  <span className="text-emerald-400 font-bold">· ALT {hud.altitude}m</span>
                )}
              </div>
              <div className="font-display text-sm font-bold text-white truncate">
                {hud.vehicleName}
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="font-display text-3xl font-bold text-white font-mono-num leading-none">
                {hud.speedKmh}
              </span>
              <span className="text-[10px] text-slate-400 ml-1">KM/H</span>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                <span>Engine {hud.hasEngine ? (hud.engineOn ? 'Running' : 'Off [R]') : 'Pedal'}</span>
                <span className="font-mono-num">
                  {hud.vehicleCategory === 'aircraft' ? (
                    <span className="flex items-center gap-1">
                      <Compass className="w-3 h-3 text-cyan-400" />
                      {Math.round(hud.altitude)}m
                    </span>
                  ) : (
                    `${Math.round(hud.rpmRatio * 7.5)}k RPM`
                  )}
                </span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-sm overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all duration-75"
                  style={{ width: `${hud.rpmRatio * 100}%` }}
                />
              </div>
            </div>

            {hud.hasEngine && (
              <div>
                <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                  <span>Fuel</span>
                  <span className={`font-mono-num ${hud.fuel < 20 ? 'text-rose-400' : 'text-slate-300'}`}>
                    {hud.fuel}%
                  </span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.fuel < 20 ? 'bg-rose-500' : 'bg-amber-400'
                    }`}
                    style={{ width: `${hud.fuel}%` }}
                  />
                </div>
              </div>
            )}

            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-slate-400" />
                  Condition
                </span>
                <span className={`font-mono-num ${vehHpPct < 35 ? 'text-rose-400' : 'text-slate-300'}`}>
                  {vehHpPct}%
                </span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-sm overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    vehHpPct < 35 ? 'bg-rose-500' : vehHpPct < 65 ? 'bg-amber-400' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${vehHpPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-6 gap-1.5">
            <button
              type="button"
              onClick={onToggleIgnition}
              className={`py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-0.5 cursor-pointer ${
                hud.engineOn
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-zinc-900 text-slate-300 border border-white/10'
              }`}
              title="Start / Stop Engine (R)"
            >
              <KeyRound className="w-3 h-3" />
              <span>R</span>
            </button>

            <button
              type="button"
              onClick={onToggleHeadlights}
              className={`py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-0.5 cursor-pointer ${
                hud.headlightsOn
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-zinc-900 text-slate-300 border border-white/10'
              }`}
              title="Toggle Headlights (L)"
            >
              <Lightbulb className="w-3 h-3" />
              <span>L</span>
            </button>

            <button
              type="button"
              onClick={onTriggerHorn}
              className="py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-0.5 cursor-pointer bg-zinc-900 hover:bg-zinc-800 text-amber-300 border border-white/10"
              title="Sound Horn (H)"
            >
              <Volume2 className="w-3 h-3" />
              <span>H</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSignal('left')}
              className={`py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                hud.leftSignalOn
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-zinc-900 text-slate-300 border border-white/10'
              }`}
              title="Left Turn Signal (Z)"
            >
              ◀ Z
            </button>

            <button
              type="button"
              onClick={() => onToggleSignal('right')}
              className={`py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                hud.rightSignalOn
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-zinc-900 text-slate-300 border border-white/10'
              }`}
              title="Right Turn Signal (C)"
            >
              C ▶
            </button>

            <button
              type="button"
              onClick={onToggleHazards}
              className={`py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-0.5 cursor-pointer ${
                hud.hazardsOn
                  ? 'bg-rose-500 text-white'
                  : 'bg-zinc-900 text-slate-300 border border-white/10'
              }`}
              title="Hazard Lights (X)"
            >
              <AlertTriangle className="w-3 h-3" />
              <span>X</span>
            </button>
          </div>

          {hud.isTaxi && (
            <button
              type="button"
              onClick={onToggleTaxi}
              className={`mt-2 w-full py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                hud.taxiJob
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-amber-300 border border-amber-400/40'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{hud.taxiJob ? 'Cancel Taxi Fare [T]' : 'Start Taxi Fare Job [T]'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
