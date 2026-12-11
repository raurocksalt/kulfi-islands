import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  ArrowDown,
  ArrowUp,
  CarFront,
  Crosshair,
  Eye,
  Flame,
  Hand,
  KeyRound,
  Lightbulb,
  Navigation,
  Swords,
  Volume2,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface MobileControlsProps {
  hud: HudSnapshot;
  modalOpen: boolean;
  onMove: (x: number, y: number) => void;
  onLook: (dx: number, dy: number) => void;
  onActionHold: (action: 'sprint' | 'brake' | 'fire' | 'aim', active: boolean) => void;
  onActionTap: (
    action: 'jump' | 'enter' | 'interact' | 'engine' | 'lights' | 'hazards' | 'horn' | 'camera' | 'taxi'
  ) => void;
  onZoom: (delta: number) => void;
  onToggleWeaponWheel: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  hud,
  modalOpen,
  onMove,
  onLook,
  onActionHold,
  onActionTap,
  onZoom,
  onToggleWeaponWheel,
}) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);

  const joyTouchIdRef = useRef<number | null>(null);
  const joyCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lookTouchIdRef = useRef<number | null>(null);
  const lookLastRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const onMoveRef = useRef(onMove);
  const onActionHoldRef = useRef(onActionHold);

  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  useEffect(() => {
    onActionHoldRef.current = onActionHold;
  }, [onActionHold]);

  useEffect(() => {
    const checkTouch = () => {
      const hasTouch =
        typeof window !== 'undefined' &&
        ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 900);
      setIsTouchDevice((prev) => (prev === hasTouch ? prev : hasTouch));
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const enabled =
    hud.settings.mobileControls === 'on' ||
    (hud.settings.mobileControls === 'auto' && isTouchDevice);
  const controlsInactive = !enabled || modalOpen || hud.isDead;

  useEffect(() => {
    if (!controlsInactive) return;
    onMoveRef.current(0, 0);
    setKnobOffset((prev) => (prev.x === 0 && prev.y === 0 ? prev : { x: 0, y: 0 }));
    setJoyActive(false);
    joyTouchIdRef.current = null;
    lookTouchIdRef.current = null;
    onActionHoldRef.current('fire', false);
    onActionHoldRef.current('aim', false);
    onActionHoldRef.current('sprint', false);
    onActionHoldRef.current('brake', false);
  }, [controlsInactive]);

  if (!enabled || modalOpen || hud.isDead) return null;

  const maxRadius = 46;

  const handleJoyStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (joyTouchIdRef.current !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const rect = e.currentTarget.getBoundingClientRect();
    joyTouchIdRef.current = t.identifier;
    joyCenterRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    setJoyActive(true);
    updateJoyFromClient(t.clientX, t.clientY);
  };

  const updateJoyFromClient = (cx: number, cy: number) => {
    let dx = cx - joyCenterRef.current.x;
    let dy = cy - joyCenterRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    onMove(dx / maxRadius, -dy / maxRadius);
  };

  const handleJoyMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (joyTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === joyTouchIdRef.current) {
        updateJoyFromClient(t.clientX, t.clientY);
        break;
      }
    }
  };

  const handleJoyEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (joyTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchIdRef.current) {
        joyTouchIdRef.current = null;
        setJoyActive(false);
        setKnobOffset({ x: 0, y: 0 });
        onMove(0, 0);
        break;
      }
    }
  };

  const handleLookStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    lookTouchIdRef.current = t.identifier;
    lookLastRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleLookMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === lookTouchIdRef.current) {
        const dx = t.clientX - lookLastRef.current.x;
        const dy = t.clientY - lookLastRef.current.y;
        lookLastRef.current = { x: t.clientX, y: t.clientY };
        onLook(dx * 1.45, dy * 1.45);
        break;
      }
    }
  };

  const handleLookEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchIdRef.current) {
        lookTouchIdRef.current = null;
        break;
      }
    }
  };

  const canEnterNearby = Boolean(hud.nearVehicleName && !hud.inVehicle);
  const canInteractNearby = Boolean(
    !hud.inVehicle &&
      (hud.nearMissionGiver || hud.nearShopPrompt || hud.nearHomePrompt || hud.nearPartPrompt)
  );
  const isPlane = hud.vehicleCategory === 'aircraft';
  const isBoat = hud.isWatercraft;
  const canDriveBy = hud.inVehicle && !isPlane && hud.equippedWeapon !== 'fists';

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Right Half Camera Drag Pad */}
      <div
        onTouchStart={handleLookStart}
        onTouchMove={handleLookMove}
        onTouchEnd={handleLookEnd}
        onTouchCancel={handleLookEnd}
        className="touch-none-zone fixed right-0 top-16 bottom-28 left-1/3 pointer-events-auto"
        aria-label="Touch camera look pad"
      />

      {/* Left Virtual Analog Joystick */}
      <div
        onTouchStart={handleJoyStart}
        onTouchMove={handleJoyMove}
        onTouchEnd={handleJoyEnd}
        onTouchCancel={handleJoyEnd}
        className="touch-none-zone fixed left-5 bottom-44 sm:bottom-48 w-32 h-32 rounded-full bg-zinc-950/65 border-2 border-white/20 flex items-center justify-center pointer-events-auto shadow-xl"
      >
        <div className="w-20 h-20 rounded-full border border-white/10 pointer-events-none" />
        <div
          className={`w-12 h-12 rounded-full border-2 shadow-lg pointer-events-none transition-transform duration-75 ${
            joyActive ? 'bg-cyan-400/90 border-white' : 'bg-zinc-800/90 border-cyan-400/60'
          }`}
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Top-Right Compact Touch Camera Controls (View & Zoom) */}
      <div className="fixed right-3 top-24 flex flex-col gap-2 pointer-events-auto">
        <button
          type="button"
          onTouchStart={(e) => {
            e.preventDefault();
            onActionTap('camera');
          }}
          onClick={() => onActionTap('camera')}
          className="touch-none-zone w-11 h-11 rounded-lg bg-zinc-950/85 border border-white/15 text-cyan-300 flex items-center justify-center shadow-lg active:scale-95"
          title="Toggle 1st/3rd Person"
        >
          <Eye className="w-5 h-5" />
        </button>
        <button
          type="button"
          onTouchStart={(e) => {
            e.preventDefault();
            onZoom(-1.4);
          }}
          onClick={() => onZoom(-1.4)}
          className="touch-none-zone w-11 h-11 rounded-lg bg-zinc-950/85 border border-white/15 text-slate-200 flex items-center justify-center shadow-lg active:scale-95"
          title="Zoom In"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          type="button"
          onTouchStart={(e) => {
            e.preventDefault();
            onZoom(1.4);
          }}
          onClick={() => onZoom(1.4)}
          className="touch-none-zone w-11 h-11 rounded-lg bg-zinc-950/85 border border-white/15 text-slate-200 flex items-center justify-center shadow-lg active:scale-95"
          title="Zoom Out"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom-Right Context Touch Action Buttons (>= 44x44px hit targets) */}
      {!hud.inVehicle ? (
        <div className="fixed right-4 bottom-20 flex flex-col items-end gap-2.5 pointer-events-auto">
          <div className="flex items-center gap-2.5">
            {canInteractNearby && (
              <button
                type="button"
                onTouchStart={(e) => {
                  e.preventDefault();
                  onActionTap('interact');
                }}
                onClick={() => onActionTap('interact')}
                className="touch-none-zone h-12 px-4 rounded-xl bg-amber-400 text-slate-950 font-display font-bold text-xs flex items-center gap-1.5 shadow-xl active:scale-95"
              >
                <Hand className="w-4 h-4" />
                <span>USE [E]</span>
              </button>
            )}
            {canEnterNearby && (
              <button
                type="button"
                onTouchStart={(e) => {
                  e.preventDefault();
                  onActionTap('enter');
                }}
                onClick={() => onActionTap('enter')}
                className="touch-none-zone h-12 px-4 rounded-xl bg-cyan-400 text-slate-950 font-display font-bold text-xs flex items-center gap-1.5 shadow-xl active:scale-95"
              >
                <CarFront className="w-4 h-4" />
                <span>DRIVE</span>
              </button>
            )}
            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                onToggleWeaponWheel();
              }}
              onClick={onToggleWeaponWheel}
              className="touch-none-zone w-12 h-12 rounded-xl bg-zinc-950/90 border border-white/20 text-amber-300 flex items-center justify-center shadow-lg active:scale-95"
              title="Weapons"
            >
              <Swords className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                onActionHold('sprint', true);
              }}
              onTouchEnd={() => onActionHold('sprint', false)}
              onTouchCancel={() => onActionHold('sprint', false)}
              className="touch-none-zone w-13 h-13 rounded-xl bg-zinc-950/90 border border-emerald-400/50 text-emerald-300 font-bold text-[11px] flex flex-col items-center justify-center shadow-lg active:bg-emerald-500 active:text-slate-950"
            >
              <Zap className="w-4 h-4" />
              <span>RUN</span>
            </button>

            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                onActionTap('jump');
              }}
              onClick={() => onActionTap('jump')}
              className="touch-none-zone w-13 h-13 rounded-xl bg-zinc-950/90 border border-cyan-400/50 text-cyan-300 font-bold text-[11px] flex flex-col items-center justify-center shadow-lg active:bg-cyan-400 active:text-slate-950"
            >
              <ArrowUp className="w-4 h-4" />
              <span>JUMP</span>
            </button>

            {hud.equippedWeapon !== 'fists' && (
              <button
                type="button"
                onTouchStart={(e) => {
                  e.preventDefault();
                  onActionHold('aim', true);
                }}
                onTouchEnd={() => onActionHold('aim', false)}
                onTouchCancel={() => onActionHold('aim', false)}
                className="touch-none-zone w-13 h-13 rounded-xl bg-zinc-950/90 border border-amber-400/50 text-amber-300 font-bold text-[11px] flex flex-col items-center justify-center shadow-lg active:bg-amber-400 active:text-slate-950"
              >
                <Crosshair className="w-4 h-4" />
                <span>AIM</span>
              </button>
            )}

            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                onActionHold('fire', true);
              }}
              onTouchEnd={() => onActionHold('fire', false)}
              onTouchCancel={() => onActionHold('fire', false)}
              className="touch-none-zone w-16 h-16 rounded-full bg-rose-500/90 border-2 border-white/80 text-white font-display font-bold text-xs flex flex-col items-center justify-center shadow-2xl active:scale-95"
            >
              <Flame className="w-5 h-5" />
              <span>{hud.equippedWeapon === 'fists' ? 'HIT' : 'FIRE'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="fixed right-4 bottom-52 sm:bottom-56 flex flex-col items-end gap-2 pointer-events-auto">
          <div className="flex items-center gap-2">
            {hud.isTaxi && (
              <button
                type="button"
                onTouchStart={(e) => {
                  e.preventDefault();
                  onActionTap('taxi');
                }}
                onClick={() => onActionTap('taxi')}
                className="touch-none-zone h-11 px-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-lg active:scale-95"
              >
                <Navigation className="w-4 h-4" />
                <span>TAXI</span>
              </button>
            )}
            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                onActionTap('horn');
              }}
              onClick={() => onActionTap('horn')}
              className="touch-none-zone h-11 px-3 rounded-xl bg-zinc-950/90 border border-white/20 text-amber-300 font-bold text-xs flex items-center gap-1 shadow-lg active:scale-95"
            >
              <Volume2 className="w-4 h-4" />
              <span>HORN</span>
            </button>
            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                onActionTap('lights');
              }}
              onClick={() => onActionTap('lights')}
              className="touch-none-zone w-11 h-11 rounded-xl bg-zinc-950/90 border border-white/20 text-cyan-300 flex items-center justify-center shadow-lg active:scale-95"
            >
              <Lightbulb className="w-4 h-4" />
            </button>
            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                onActionTap('engine');
              }}
              onClick={() => onActionTap('engine')}
              className="touch-none-zone w-11 h-11 rounded-xl bg-zinc-950/90 border border-white/20 text-emerald-300 flex items-center justify-center shadow-lg active:scale-95"
            >
              <KeyRound className="w-4 h-4" />
            </button>
            <button
              type="button"
              onTouchStart={(e) => {
                e.preventDefault();
                onActionTap('enter');
              }}
              onClick={() => onActionTap('enter')}
              className="touch-none-zone h-11 px-3.5 rounded-xl bg-rose-500/90 text-white font-display font-bold text-xs flex items-center gap-1 shadow-lg active:scale-95"
            >
              <span>EXIT</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {canDriveBy && (
              <button
                type="button"
                onTouchStart={(e) => {
                  e.preventDefault();
                  onActionHold('fire', true);
                }}
                onTouchEnd={() => onActionHold('fire', false)}
                onTouchCancel={() => onActionHold('fire', false)}
                className="touch-none-zone w-14 h-14 rounded-full bg-rose-500/90 border-2 border-white text-white font-bold text-[11px] flex flex-col items-center justify-center shadow-xl active:scale-95"
              >
                <Crosshair className="w-4 h-4" />
                <span>FIRE</span>
              </button>
            )}

            {isPlane ? (
              <>
                <button
                  type="button"
                  onTouchStart={(e) => {
                    e.preventDefault();
                    onMove(0, -1);
                  }}
                  onTouchEnd={() => onMove(0, 0)}
                  className="touch-none-zone w-13 h-13 rounded-xl bg-zinc-950/90 border border-cyan-400/50 text-cyan-300 font-bold text-[10px] flex flex-col items-center justify-center shadow-lg"
                >
                  <ArrowDown className="w-4 h-4" />
                  <span>PITCH</span>
                </button>
                <button
                  type="button"
                  onTouchStart={(e) => {
                    e.preventDefault();
                    onActionHold('brake', true);
                  }}
                  onTouchEnd={() => onActionHold('brake', false)}
                  className="touch-none-zone w-14 h-14 rounded-xl bg-cyan-500/90 text-slate-950 font-bold text-xs flex flex-col items-center justify-center shadow-lg"
                >
                  <ArrowUp className="w-5 h-5" />
                  <span>CLIMB</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onTouchStart={(e) => {
                  e.preventDefault();
                  onActionHold('brake', true);
                }}
                onTouchEnd={() => onActionHold('brake', false)}
                onTouchCancel={() => onActionHold('brake', false)}
                className="touch-none-zone w-15 h-14 rounded-xl bg-zinc-950/90 border border-amber-400/60 text-amber-300 font-display font-bold text-xs flex flex-col items-center justify-center shadow-xl active:bg-amber-400 active:text-slate-950"
              >
                {isBoat ? <Anchor className="w-4 h-4" /> : null}
                <span>{isBoat ? 'ANCHOR' : 'DRIFT'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
