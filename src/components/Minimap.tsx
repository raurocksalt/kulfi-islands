import React, { useEffect, useRef } from 'react';
import {
  Compass,
  Cross,
  Fuel,
  Home,
  Landmark,
  MapPin,
  Navigation,
  ParkingSquare,
  Plane,
  Scissors,
  ShieldAlert,
  Trees,
  Utensils,
  Wrench,
  X,
} from 'lucide-react';
import type { CityMapData, HudSnapshot } from '../game/types';

interface MinimapProps {
  hud: HudSnapshot;
  mapData: CityMapData | null;
  fullMapOpen: boolean;
  onToggleFullMap: () => void;
  onSetWaypoint: (x: number, z: number, label: string) => void;
  onClearWaypoint: () => void;
}

function traceContour(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  toCanvas: (wx: number, wz: number) => [number, number],
  close = true
) {
  if (points.length === 0) return;
  ctx.beginPath();
  const [x0, z0] = toCanvas(points[0][0], points[0][1]);
  ctx.moveTo(x0, z0);
  for (let i = 1; i < points.length; i++) {
    const [x, z] = toCanvas(points[i][0], points[i][1]);
    ctx.lineTo(x, z);
  }
  if (close) ctx.closePath();
}

function drawIslandBase(
  ctx: CanvasRenderingContext2D,
  size: number,
  mapData: CityMapData,
  worldToCanvas: (wx: number, wz: number) => [number, number],
  scale: number
) {
  ctx.fillStyle = '#0e7490';
  ctx.fillRect(0, 0, size, size);

  // Main Island & East Airport Island beaches
  traceContour(ctx, mapData.islandContour, worldToCanvas);
  ctx.fillStyle = '#d6be8a';
  ctx.fill();

  traceContour(ctx, mapData.eastIslandContour, worldToCanvas);
  ctx.fillStyle = '#d6be8a';
  ctx.fill();

  traceContour(ctx, mapData.secondCityContour, worldToCanvas);
  ctx.fillStyle = '#d6be8a';
  ctx.fill();

  traceContour(ctx, mapData.cityContour, worldToCanvas);
  ctx.fillStyle = '#182230';
  ctx.fill();

  // East Island & Palma Valley Second City landmasses
  traceContour(ctx, mapData.eastIslandContour, worldToCanvas);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  traceContour(ctx, mapData.secondCityContour, worldToCanvas);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#243025';
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  // Countryside Highway connecting East Island to Palma Valley
  if (mapData.countrysideHighway.length > 1) {
    traceContour(ctx, mapData.countrysideHighway, worldToCanvas, false);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = Math.max(2.5, 13 * scale);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  // Clip grid roads inside city landmass
  ctx.save();
  traceContour(ctx, mapData.cityContour, worldToCanvas);
  ctx.clip();

  const rw = Math.max(2, mapData.roadWidth * scale);
  const roadSpan = 740 * scale;
  const [roadStartX] = worldToCanvas(-370, 0);
  const [, roadStartZ] = worldToCanvas(0, -370);
  ctx.fillStyle = '#090d16';
  for (const ax of mapData.avenuesX) {
    const [rx] = worldToCanvas(ax, 0);
    ctx.fillRect(rx - rw / 2, roadStartZ, rw, roadSpan);
  }
  for (const sz of mapData.streetsZ) {
    const [, rz] = worldToCanvas(0, sz);
    ctx.fillRect(roadStartX, rz - rw / 2, roadSpan, rw);
  }
  ctx.restore();

  // Curved Coastal Ring Highway & S-Boulevard
  if (mapData.coastalRoadLoop.length > 1) {
    traceContour(ctx, mapData.coastalRoadLoop, worldToCanvas);
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = Math.max(2, mapData.roadWidth * scale);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  for (const blvd of mapData.curvedBoulevards) {
    traceContour(ctx, blvd, worldToCanvas, false);
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = Math.max(2, mapData.roadWidth * scale);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  // Two Bridges across East Channel
  for (const br of mapData.bridges) {
    const [bx1, bz1] = worldToCanvas(br.x1, br.z1);
    const [bx2, bz2] = worldToCanvas(br.x2, br.z2);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = Math.max(3, br.width * scale);
    ctx.beginPath();
    ctx.moveTo(bx1, bz1);
    ctx.lineTo(bx2, bz2);
    ctx.stroke();
  }

  // Airport Runway
  const [rwyX1, rwyZ1] = worldToCanvas(mapData.airport.runwayStart.x, mapData.airport.runwayStart.z);
  const [rwyX2, rwyZ2] = worldToCanvas(mapData.airport.runwayEnd.x, mapData.airport.runwayEnd.z);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(4, 24 * scale);
  ctx.beginPath();
  ctx.moveTo(rwyX1, rwyZ1);
  ctx.lineTo(rwyX2, rwyZ2);
  ctx.stroke();

  // Kulfi Central Park
  for (const pk of mapData.parks) {
    const [pkx, pkz] = worldToCanvas(pk.x, pk.z);
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(pkx, pkz, Math.max(4, pk.radius * scale), 0, Math.PI * 2);
    ctx.fill();
  }

  // Mount Kulfi & Tunnel Corridor
  const [mx, mz] = worldToCanvas(mapData.mountain.x, mapData.mountain.z);
  ctx.fillStyle = '#3f6212';
  ctx.beginPath();
  ctx.arc(mx, mz, Math.max(4, mapData.mountain.radius * scale), 0, Math.PI * 2);
  ctx.fill();
  const [tx1, tz] = worldToCanvas(mapData.tunnel.x1, mapData.tunnel.z);
  const [tx2] = worldToCanvas(mapData.tunnel.x2, mapData.tunnel.z);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = Math.max(2, 6 * scale);
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(tx1, tz);
  ctx.lineTo(tx2, tz);
  ctx.stroke();
  ctx.setLineDash([]);

  // Buildings
  for (const b of mapData.buildings) {
    const [bx, bz] = worldToCanvas(b.x, b.z);
    const bw = Math.max(2, b.w * scale);
    const bd = Math.max(2, b.d * scale);
    ctx.fillStyle =
      b.style === 'home'
        ? '#10b981'
        : b.style === 'fuel'
          ? '#ea580c'
          : b.style === 'workshop'
            ? '#06b6d4'
            : b.style === 'restaurant'
              ? '#ec4899'
              : b.style === 'bank'
                ? '#38bdf8'
                : b.style === 'barber'
                  ? '#f87171'
                  : b.style === 'hospital'
                    ? '#f43f5e'
                    : b.style === 'police_station'
                      ? '#3b82f6'
                      : b.style === 'airport' || b.style === 'harbor'
                        ? '#1e293b'
                        : b.style === 'parking'
                          ? '#0f172a'
                          : '#334155';
    ctx.fillRect(bx - bw / 2, bz - bd / 2, bw, bd);
  }
}

export const Minimap: React.FC<MinimapProps> = ({
  hud,
  mapData,
  fullMapOpen,
  onToggleFullMap,
  onSetWaypoint,
  onClearWaypoint,
}) => {
  const miniRef = useRef<HTMLCanvasElement | null>(null);
  const fullRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = miniRef.current;
    if (!canvas || !mapData) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const half = size / 2;
    const zoom = 0.56;
    const zoomCoord = (wx: number, wz: number): [number, number] => [wx * zoom, wz * zoom];

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half - 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#0e7490';
    ctx.fillRect(0, 0, size, size);

    ctx.translate(half, half);
    ctx.rotate(hud.playerYaw);
    ctx.translate(-hud.playerX * zoom, -hud.playerZ * zoom);

    traceContour(ctx, mapData.islandContour, zoomCoord);
    ctx.fillStyle = '#d6be8a';
    ctx.fill();

    traceContour(ctx, mapData.eastIslandContour, zoomCoord);
    ctx.fillStyle = '#d6be8a';
    ctx.fill();

    traceContour(ctx, mapData.secondCityContour, zoomCoord);
    ctx.fillStyle = '#243025';
    ctx.fill();

    traceContour(ctx, mapData.cityContour, zoomCoord);
    ctx.fillStyle = '#182230';
    ctx.fill();

    if (mapData.countrysideHighway.length > 1) {
      traceContour(ctx, mapData.countrysideHighway, zoomCoord, false);
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 13 * zoom;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    ctx.save();
    traceContour(ctx, mapData.cityContour, zoomCoord);
    ctx.clip();
    ctx.fillStyle = '#090d16';
    const rw = mapData.roadWidth * zoom;
    for (const ax of mapData.avenuesX) {
      ctx.fillRect(ax * zoom - rw / 2, -370 * zoom, rw, 740 * zoom);
    }
    for (const sz of mapData.streetsZ) {
      ctx.fillRect(-370 * zoom, sz * zoom - rw / 2, 740 * zoom, rw);
    }
    ctx.restore();

    if (mapData.coastalRoadLoop.length > 1) {
      traceContour(ctx, mapData.coastalRoadLoop, zoomCoord);
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = mapData.roadWidth * zoom;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    for (const blvd of mapData.curvedBoulevards) {
      traceContour(ctx, blvd, zoomCoord, false);
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = mapData.roadWidth * zoom;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    for (const br of mapData.bridges) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = br.width * zoom;
      ctx.beginPath();
      ctx.moveTo(br.x1 * zoom, br.z1 * zoom);
      ctx.lineTo(br.x2 * zoom, br.z2 * zoom);
      ctx.stroke();
    }

    for (const pk of mapData.parks) {
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(pk.x * zoom, pk.z * zoom, pk.radius * zoom, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#3f6212';
    ctx.beginPath();
    ctx.arc(mapData.mountain.x * zoom, mapData.mountain.z * zoom, mapData.mountain.radius * zoom, 0, Math.PI * 2);
    ctx.fill();

    for (const b of mapData.buildings) {
      ctx.fillStyle =
        b.style === 'home'
          ? '#10b981'
          : b.style === 'fuel'
            ? '#f97316'
            : b.style === 'workshop'
              ? '#06b6d4'
              : b.style === 'restaurant'
                ? '#ec4899'
                : b.style === 'bank'
                  ? '#38bdf8'
                  : b.style === 'barber'
                    ? '#f87171'
                    : b.style === 'parking'
                      ? '#0f172a'
                      : '#334155';
      ctx.fillRect((b.x - b.w / 2) * zoom, (b.z - b.d / 2) * zoom, b.w * zoom, b.d * zoom);
    }

    for (const ent of hud.minimapEntities) {
      const ex = ent.x * zoom;
      const ez = ent.z * zoom;
      if (ent.type === 'home') {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(ex - 4, ez - 4, 8, 8);
      } else if (ent.type === 'fuel') {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(ex - 3.5, ez - 3.5, 7, 7);
      } else if (ent.type === 'workshop') {
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(ex - 3.5, ez - 3.5, 7, 7);
      } else if (ent.type === 'restaurant') {
        ctx.fillStyle = '#ec4899';
        ctx.fillRect(ex - 3.5, ez - 3.5, 7, 7);
      } else if (ent.type === 'bank') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(ex - 3.5, ez - 3.5, 7, 7);
      } else if (ent.type === 'barber') {
        ctx.fillStyle = '#f87171';
        ctx.fillRect(ex - 3.5, ez - 3.5, 7, 7);
      } else if (ent.type === 'hospital') {
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(ex - 4, ez - 4, 8, 8);
      } else if (ent.type === 'police_station') {
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(ex - 4, ez - 4, 8, 8);
      } else if (ent.type === 'park') {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(ex, ez, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.type === 'mission') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(ex, ez, 4.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.type === 'bolide') {
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(ex, ez, 3.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.type === 'boat') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(ex - 3, ez - 3, 6, 6);
      } else if (ent.type === 'firetruck') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(ex - 3, ez - 3, 6, 6);
      } else if (ent.type === 'plane') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex - 3, ez - 3, 6, 6);
      } else if (ent.type === 'police') {
        ctx.fillStyle = hud.wantedLevel > 0 ? '#ef4444' : '#3b82f6';
        ctx.beginPath();
        ctx.arc(ex, ez, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(ex - 1.5, ez - 1.5, 3, 3);
      }
    }

    if (hud.waypoint) {
      const wx = hud.waypoint.x * zoom;
      const wz = hud.waypoint.z * zoom;
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, wz, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(wx, wz, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    if (hud.waypoint) {
      const dx = hud.waypoint.x - hud.playerX;
      const dz = hud.waypoint.z - hud.playerZ;
      const worldAngle = Math.atan2(dx, -dz);
      const relAngle = worldAngle + hud.playerYaw;
      const rx = half + Math.sin(relAngle) * (half - 9);
      const ry = half - Math.cos(relAngle) * (half - 9);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(half, half - 7);
    ctx.lineTo(half + 5, half + 5);
    ctx.lineTo(half, half + 2);
    ctx.lineTo(half - 5, half + 5);
    ctx.closePath();
    ctx.fill();
  }, [hud, mapData]);

  useEffect(() => {
    if (!fullMapOpen || !fullRef.current || !mapData) return;
    const canvas = fullRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const span = mapData.worldMax - mapData.worldMin;
    const scale = size / span;
    const worldToCanvas = (wx: number, wz: number): [number, number] => [
      (wx - mapData.worldMin) * scale,
      (wz - mapData.worldMin) * scale,
    ];

    drawIslandBase(ctx, size, mapData, worldToCanvas, scale);

    const drawMarker = (wx: number, wz: number, color: string, label: string, r = 6.5) => {
      const [cx, cz] = worldToCanvas(wx, wz);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cz, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, cz + 3);
    };

    drawMarker(mapData.home.x, mapData.home.z, '#10b981', 'H', 7.5);
    mapData.fuelStations.forEach((fs) => drawMarker(fs.x, fs.z, '#f59e0b', 'F'));
    mapData.workshops.forEach((ws) => drawMarker(ws.x, ws.z, '#22d3ee', 'W'));
    mapData.restaurants.forEach((rs) => drawMarker(rs.x, rs.z, '#ec4899', 'R'));
    mapData.banks.forEach((bk) => drawMarker(bk.x, bk.z, '#38bdf8', '$'));
    mapData.barbers.forEach((br) => drawMarker(br.x, br.z, '#f87171', 'B'));
    mapData.hospitals.forEach((h) => drawMarker(h.x, h.z, '#f43f5e', '+', 7));
    mapData.policeStations.forEach((p) => drawMarker(p.x, p.z, '#3b82f6', 'PD', 7));
    mapData.parks.forEach((pk) => drawMarker(pk.x, pk.z, '#22c55e', 'P', 6.5));
    drawMarker(mapData.secondCityCenter.x, mapData.secondCityCenter.z, '#a3e635', 'PV', 7.5);
    drawMarker(mapData.airport.x, mapData.airport.z, '#ffffff', '✈', 7.5);

    for (const ent of hud.minimapEntities) {
      if (['fuel', 'workshop', 'home', 'restaurant', 'bank', 'barber', 'hospital', 'police_station', 'park'].includes(ent.type)) continue;
      const [ex, ez] = worldToCanvas(ent.x, ent.z);
      if (ent.type === 'mission') {
        drawMarker(ent.x, ent.z, '#facc15', '!', 6.5);
      } else if (ent.type === 'bolide') {
        drawMarker(ent.x, ent.z, '#22d3ee', 'B1', 6);
      } else if (ent.type === 'boat') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(ex - 2.5, ez - 2.5, 5, 5);
      } else if (ent.type === 'firetruck') {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(ex - 2.5, ez - 2.5, 5, 5);
      } else {
        ctx.fillStyle = ent.type === 'police' ? '#3b82f6' : ent.type === 'plane' ? '#ffffff' : '#cbd5e1';
        ctx.fillRect(ex - 2, ez - 2, 4, 4);
      }
    }

    if (hud.waypoint) {
      const [px, pz] = worldToCanvas(hud.playerX, hud.playerZ);
      const [wx, wz] = worldToCanvas(hud.waypoint.x, hud.waypoint.z);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(px, pz);
      ctx.lineTo(wx, wz);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(wx, wz, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    const [px, pz] = worldToCanvas(hud.playerX, hud.playerZ);
    ctx.save();
    ctx.translate(px, pz);
    ctx.rotate(-hud.playerYaw);
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 3);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [fullMapOpen, hud, mapData]);

  const handleFullMapClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!fullRef.current || !mapData) return;
    const rect = fullRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const nz = (e.clientY - rect.top) / rect.height;
    const span = mapData.worldMax - mapData.worldMin;
    const wx = Math.round(mapData.worldMin + nx * span);
    const wz = Math.round(mapData.worldMin + nz * span);
    onSetWaypoint(wx, wz, `Island Pin (${wx}, ${wz})`);
  };

  const navBtn = (x: number, z: number, label: string, Icon: React.ElementType, colorCls: string) => (
    <button
      key={label}
      type="button"
      onClick={() => {
        onSetWaypoint(x, z, label);
        onToggleFullMap();
      }}
      className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-left text-xs text-slate-200 transition-colors cursor-pointer"
    >
      <span className="flex items-center gap-2 truncate">
        <Icon className={`w-3.5 h-3.5 shrink-0 ${colorCls}`} />
        <span className="truncate">{label}</span>
      </span>
      <span className="font-mono-num text-slate-400 shrink-0">
        {Math.round(Math.hypot(x - hud.playerX, z - hud.playerZ))}m
      </span>
    </button>
  );

  return (
    <>
      <div className="fixed bottom-5 left-5 z-20 flex flex-col items-start gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleFullMap}
          title="Open Full Kulfi Island Map (M)"
          className="group relative rounded-full p-1 bg-zinc-950/90 border border-white/15 shadow-xl hover:border-cyan-400/60 transition-colors cursor-pointer"
        >
          <canvas ref={miniRef} width={156} height={156} className="rounded-full block" />
          <div className="absolute -top-1 -right-1 flex items-center gap-1 bg-zinc-900 border border-white/15 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-200">
            <Compass className="w-3 h-3 text-cyan-400" />
            <span>M</span>
          </div>
        </button>

        {hud.waypoint && (
          <div className="flex items-center gap-2 bg-zinc-950/90 border border-cyan-500/35 px-3 py-1.5 rounded-lg text-xs text-slate-200">
            <Navigation className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate max-w-[130px]">{hud.waypoint.label}</span>
            <span className="text-cyan-300 font-mono-num">{hud.waypointDistance}m</span>
            <button
              type="button"
              onClick={onClearWaypoint}
              className="text-slate-400 hover:text-white ml-1 cursor-pointer"
              aria-label="Clear destination"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {fullMapOpen && mapData && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-6 pointer-events-auto">
          <div className="w-full max-w-4xl bg-zinc-950 border border-white/15 rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
            <div className="p-4 flex items-center justify-center bg-slate-950">
              <canvas
                ref={fullRef}
                width={520}
                height={520}
                onClick={handleFullMapClick}
                className="w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-lg border border-white/10 cursor-crosshair"
              />
            </div>

            <div className="flex-1 p-5 flex flex-col justify-between gap-4 border-t md:border-t-0 md:border-l border-white/10 max-h-[540px] overflow-y-auto">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold text-white">Kulfi Island GPS</h2>
                  <button
                    type="button"
                    onClick={onToggleFullMap}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Close [M]</span>
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-1.5">
                  Click anywhere on the map to pin a route across bridges, tunnel, or East Island.
                </p>

                <div className="mt-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-300">Landmarks &amp; Second City</div>
                  {navBtn(mapData.home.x, mapData.home.z, mapData.home.name, Home, 'text-emerald-400')}
                  {navBtn(mapData.secondCityCenter.x, mapData.secondCityCenter.z, 'Palma Valley Second City', MapPin, 'text-lime-400')}
                  {mapData.parks.map((pk) => navBtn(pk.x, pk.z, pk.name, Trees, 'text-emerald-400'))}
                  {mapData.hospitals.map((h) => navBtn(h.x, h.z, h.name, Cross, 'text-rose-400'))}
                  {mapData.policeStations.map((p) => navBtn(p.x, p.z, p.name, ShieldAlert, 'text-blue-400'))}
                  {navBtn(mapData.airport.x, mapData.airport.z, mapData.airport.name, Plane, 'text-cyan-300')}
                  {navBtn(mapData.harbor.x, mapData.harbor.z, mapData.harbor.name, MapPin, 'text-sky-400')}
                  {navBtn(65, -26, '1-of-1 Bugatti Bolide VIP Spot', MapPin, 'text-cyan-400')}
                  {navBtn(mapData.tunnel.x1, mapData.tunnel.z, 'Mount Kulfi Road Tunnel', MapPin, 'text-amber-300')}

                  <div className="text-xs font-semibold text-slate-300 pt-2">Restaurants &amp; Barber</div>
                  {mapData.restaurants.map((rs) => navBtn(rs.x, rs.z, rs.name, Utensils, 'text-pink-400'))}
                  {mapData.barbers.map((br) => navBtn(br.x, br.z, br.name, Scissors, 'text-rose-400'))}

                  <div className="text-xs font-semibold text-slate-300 pt-2">Banks (Vault Heists)</div>
                  {mapData.banks.map((bk) => navBtn(bk.x, bk.z, bk.name, Landmark, 'text-sky-400'))}

                  <div className="text-xs font-semibold text-slate-300 pt-2">Workshops &amp; Parking</div>
                  {mapData.workshops.map((ws) => navBtn(ws.x, ws.z, ws.name, Wrench, 'text-cyan-400'))}
                  {mapData.parkingLots.map((lot) => navBtn(lot.x, lot.z, lot.name, ParkingSquare, 'text-sky-400'))}

                  <div className="text-xs font-semibold text-slate-300 pt-2">Fuel Bunks &amp; 24/7 Marts</div>
                  {mapData.fuelStations.map((fs) => navBtn(fs.x, fs.z, fs.name, Fuel, 'text-amber-400'))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400">
                <span>H: Home · +: Hospital · PD: Police · PV: Palma · $: Bank</span>
                {hud.waypoint && (
                  <button
                    type="button"
                    onClick={onClearWaypoint}
                    className="text-rose-400 hover:text-rose-300 font-medium cursor-pointer"
                  >
                    Clear Pin
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
