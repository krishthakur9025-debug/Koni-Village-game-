import { forwardRef, useImperativeHandle, useRef } from 'react';
import {
  AMAN_MOBILE_X,
  BHOLENATH_X,
  BHOLENATH_Z,
  BRIDGE_X,
  CONSTRUCTION_ROAD_Z,
  DIYA_PICKUPS,
  HANUMAN_X,
  HANUMAN_Z,
  HIGHWAY_Z,
  INDIANOIL_X,
  INNER_VILLAGE_X,
  KACHA_ROAD_Z,
  KALI_MATA_X,
  KALI_MATA_Z,
  KASIA_GANTRY_X,
  LANDMARKS,
  PIPRAICH_FORK_Z,
  POND_CENTER_X,
  POND_CENTER_Z,
  SHAMSHAN_X,
  SHAMSHAN_Z,
  SHARMA_GALI_X,
  SHARMA_ROAD_Z,
  WEST_KACHA_Z,
} from '../game/landmarks';

export interface MinimapHandle {
  draw: (
    playerX: number,
    playerZ: number,
    playerYaw: number,
    discovered: Set<string>,
    collected: Set<string>
  ) => void;
}

const W = 136;
const H = 204;

// Map world coordinates (-195..176 X, -885..65 Z) to canvas
function toMapX(x: number): number {
  return ((x - -195) / (176 - -195)) * (W - 12) + 6;
}
function toMapY(z: number): number {
  const norm = (z - -885) / (65 - -885);
  return 10 + norm * (H - 20);
}

export const Minimap = forwardRef<MinimapHandle>(function Minimap(_, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useImperativeHandle(ref, () => ({
    draw(playerX, playerZ, playerYaw, discovered, collected) {
      const c = canvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(24, 19, 14, 0.88)';
      ctx.fillRect(0, 0, W, H);

      // Highway (Gorakhpur <-> Kasia)
      const hy = toMapY(HIGHWAY_Z);
      // West river crossing under Gorakhpur bridge
      ctx.fillStyle = 'rgba(14, 165, 233, 0.55)';
      ctx.fillRect(toMapX(BRIDGE_X - 14), hy - 14, toMapX(BRIDGE_X + 14) - toMapX(BRIDGE_X - 14), 30);
      // Cement-brick riverside path, Bholenath statue & Shamshan Ghat pavilion
      ctx.fillStyle = '#c9a992';
      ctx.fillRect(toMapX(-116), hy + 1, 3, toMapY(48) - hy);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(toMapX(BHOLENATH_X - 4), toMapY(BHOLENATH_Z - 4), 4.5, 4.5);
      ctx.fillStyle = '#a1a1aa';
      ctx.fillRect(toMapX(SHAMSHAN_X - 5), toMapY(SHAMSHAN_Z - 4), 5.5, 4.2);

      // Hanuman Ji & Sadhu Baba kuti (Gorakhpur Rd south/left)
      ctx.fillStyle = '#f97316';
      ctx.fillRect(toMapX(HANUMAN_X - 3), toMapY(HANUMAN_Z - 3), 4.2, 4.2);

      // Extended Pipraich Road passing north underneath Jungle Kauria 4-lane underpass
      ctx.fillStyle = '#6b6359';
      ctx.fillRect(toMapX(-179), toMapY(-878), toMapX(-173) - toMapX(-179), toMapY(-742) - toMapY(-878));

      // Northern East-West 4-lane Ring Highway & Jungle Kauria -> Kasia 4-lane overpass connector
      ctx.fillStyle = '#4b5563';
      ctx.fillRect(toMapX(-192), toMapY(-850), toMapX(160) - toMapX(-192), toMapY(-834) - toMapY(-850));
      ctx.fillRect(toMapX(140), toMapY(-846), toMapX(156) - toMapX(140), toMapY(56) - toMapY(-846));
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(toMapX(-192), toMapY(-842));
      ctx.lineTo(toMapX(148), toMapY(-842));
      ctx.lineTo(toMapX(148), toMapY(54));
      ctx.stroke();
      // Jungle Kauria underpass bridge marker over Pipraich Rd
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(toMapX(-186), toMapY(-851), toMapX(-166) - toMapX(-186), toMapY(-833) - toMapY(-851));

      // 2-lane main highway + East 6-lane divided Kasia highway & gantry
      ctx.fillStyle = '#57534e';
      ctx.fillRect(4, hy - 2.4, toMapX(104) - 4, 4.8);
      ctx.fillRect(toMapX(104), hy - 5.4, W - 4 - toMapX(104), 10.8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(toMapX(KASIA_GANTRY_X), hy - 0.6, W - 6 - toMapX(KASIA_GANTRY_X), 1.2);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(toMapX(KASIA_GANTRY_X) - 1.2, hy - 6.6, 2.4, 13.2);
      // Elevated 4-lane overpass crossing over Kasia 6-lane highway
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(toMapX(141), hy - 11, toMapX(155) - toMapX(141), 22);

      // IndianOil Petrol Pump & Aman Mobile along Kasia Rd North
      ctx.fillStyle = '#f26522';
      ctx.fillRect(toMapX(INDIANOIL_X - 8), toMapY(-26), 8.5, 4.5);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(toMapX(AMAN_MOBILE_X - 4), toMapY(-21), 5, 3.8);

      // Main Village road (North to fork z=-528)
      const vx = toMapX(0);
      const forkY = toMapY(PIPRAICH_FORK_Z);
      ctx.fillStyle = '#6b6359';
      ctx.fillRect(vx - 2.0, forkY, 4.0, hy - forkY);

      // 30-30 mohalla band flanking main road before School
      ctx.fillStyle = 'rgba(217, 179, 130, 0.30)';
      ctx.fillRect(vx - 6, toMapY(-468), 3.5, toMapY(-271) - toMapY(-468));
      ctx.fillRect(vx + 2.5, toMapY(-468), 3.5, toMapY(-271) - toMapY(-468));

      // Right-side Inner Koni Village Road (passing RIGHT of Community Toilet at x=+16, North to pond)
      const ivx = toMapX(INNER_VILLAGE_X);
      ctx.strokeStyle = '#6b6359';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(vx, forkY);
      ctx.lineTo(ivx, toMapY(-544));
      ctx.lineTo(ivx, toMapY(-746));
      ctx.stroke();

      // Half-size Village Pond shifted East + 10-10 West homes
      const pondX = toMapX(POND_CENTER_X - 9);
      const pondY = toMapY(POND_CENTER_Z - 9);
      const pondW = toMapX(POND_CENTER_X + 9) - pondX;
      const pondH = toMapY(POND_CENTER_Z + 9) - pondY;
      ctx.fillStyle = 'rgba(14, 165, 233, 0.78)';
      ctx.fillRect(pondX, pondY, pondW, pondH);
      ctx.strokeStyle = 'rgba(217, 179, 130, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(pondX - 2, pondY - 2, pondW + 4, pondH + 4);
      ctx.fillStyle = 'rgba(217, 179, 130, 0.48)';
      ctx.fillRect(toMapX(0), toMapY(-774), toMapX(10) - toMapX(0), toMapY(-724) - toMapY(-774));

      // Narrow drain line along inner road leading into pond
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(toMapX(12), toMapY(-552));
      ctx.lineTo(toMapX(12), toMapY(-749));
      ctx.stroke();

      // 15-15 mohalla band along inner road
      ctx.fillStyle = 'rgba(217, 179, 130, 0.38)';
      ctx.fillRect(ivx - 6, toMapY(-642), 3.2, toMapY(-553) - toMapY(-642));
      ctx.fillRect(ivx + 2.5, toMapY(-642), 3.2, toMapY(-553) - toMapY(-642));

      // Cement-brick east road + north drain at Panchayat Bhawan -> Sharma Niwas
      const sy = toMapY(SHARMA_ROAD_Z);
      const sgx = toMapX(SHARMA_GALI_X);
      ctx.strokeStyle = '#c9a992';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ivx, sy);
      ctx.lineTo(toMapX(102), sy);
      ctx.moveTo(sgx, sy);
      ctx.lineTo(sgx, toMapY(-638));
      ctx.stroke();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(toMapX(19), toMapY(SHARMA_ROAD_Z - 3.4));
      ctx.lineTo(toMapX(102), toMapY(SHARMA_ROAD_Z - 3.4));
      ctx.stroke();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.fillRect(toMapX(77), toMapY(-674), 4.5, 6);
      // 3 compact window-only houses across the alley from Sharma Niwas
      ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.fillRect(toMapX(60), toMapY(-677), 3.0, 4.8);

      // Diagonal NW Pipraich Fork (LEFT side of Community Toilet) extended with 80–80 homes
      ctx.strokeStyle = 'rgba(217, 179, 130, 0.34)';
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(toMapX(-18), toMapY(-552));
      ctx.lineTo(toMapX(-138), toMapY(-702));
      ctx.stroke();
      ctx.strokeStyle = '#6b6359';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(vx, forkY);
      ctx.lineTo(toMapX(-142), toMapY(-708));
      ctx.stroke();
      // Gupta Jan Seva Kendra corner shop (left side of Pipraich Road)
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(toMapX(-62), toMapY(-587), 4.2, 4.2);

      // Cement-brick link road from Kali Mata Mandir (Pond North edge) West to Pipraich Rd
      ctx.strokeStyle = '#c9a992';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(toMapX(KALI_MATA_X), toMapY(-783));
      ctx.lineTo(toMapX(-38), toMapY(-783));
      ctx.lineTo(toMapX(-140), toMapY(-708));
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(toMapX(KALI_MATA_X - 3), toMapY(KALI_MATA_Z - 3), 4.0, 4.0);

      // West Branch Road to 5 Towers inside perimeter boundary wall
      const ty = toMapY(CONSTRUCTION_ROAD_Z);
      ctx.fillStyle = '#9a7b5a';
      ctx.fillRect(toMapX(-84), ty - 1.6, vx - toMapX(-84), 3.2);
      ctx.strokeStyle = 'rgba(231, 223, 209, 0.65)';
      ctx.lineWidth = 1;
      ctx.strokeRect(toMapX(-88), toMapY(-143), toMapX(-32) - toMapX(-88), toMapY(-97) - toMapY(-143));
      ctx.fillStyle = 'rgba(249, 115, 22, 0.55)';
      ctx.fillRect(toMapX(-52), toMapY(-114), 8, 5);
      ctx.fillRect(toMapX(-68), toMapY(-114), 8, 5);
      ctx.fillRect(toMapX(-84), toMapY(-126), 8, 5);
      ctx.fillRect(toMapX(-52), toMapY(-138), 8, 5);
      ctx.fillRect(toMapX(-68), toMapY(-138), 8, 5);

      // Opposite East & West Kacha Dirt Roads at z=-194 (+ 4 four-floor buildings West)
      const ky = toMapY(KACHA_ROAD_Z);
      ctx.fillStyle = '#b48854';
      ctx.fillRect(toMapX(-60), ky - 1.5, toMapX(40) - toMapX(-60), 3.0);
      ctx.fillStyle = 'rgba(234, 88, 12, 0.65)';
      ctx.fillRect(toMapX(-63), toMapY(-187), 4.5, 4);
      ctx.fillRect(toMapX(-79), toMapY(-187), 4.5, 4);
      ctx.fillRect(toMapX(-63), toMapY(-211), 4.5, 4);
      ctx.fillRect(toMapX(-79), toMapY(-211), 4.5, 4);

      // Temple courtyard + 6-tree orchard
      ctx.fillStyle = 'rgba(234, 88, 12, 0.28)';
      ctx.fillRect(toMapX(-16), toMapY(14), toMapX(16) - toMapX(-16), 7);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
      ctx.fillRect(toMapX(18), toMapY(14), 12, 7);

      // Compass labels
      ctx.fillStyle = 'rgba(245, 222, 179, 0.72)';
      ctx.font = '600 8px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('N', ivx, 9);
      ctx.textAlign = 'left';
      ctx.fillText('W', 5, hy - 5);
      ctx.textAlign = 'right';
      ctx.fillText('E', W - 5, hy - 5);

      // Collectible diyas
      for (const d of DIYA_PICKUPS) {
        if (collected.has(d.id)) continue;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(toMapX(d.x), toMapY(d.z), 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Landmarks (28)
      for (const lm of LANDMARKS) {
        const isDone = discovered.has(lm.id);
        ctx.fillStyle = isDone ? '#4ade80' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(toMapX(lm.x), toMapY(lm.z), isDone ? 2.2 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Player marker
      const px = Math.max(8, Math.min(W - 8, toMapX(playerX)));
      const ppy = Math.max(8, Math.min(H - 8, toMapY(playerZ)));
      ctx.save();
      ctx.translate(px, ppy);
      ctx.rotate(-playerYaw);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -5.0);
      ctx.lineTo(3.8, 4.0);
      ctx.lineTo(0, 1.8);
      ctx.lineTo(-3.8, 4.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },
  }));

  return (
    <div
      className="rounded-lg border border-amber-200/25 overflow-hidden shadow-lg"
      style={{ backgroundColor: 'rgba(24, 19, 14, 0.88)' }}
      aria-label="Village minimap"
    >
      <canvas ref={canvasRef} width={W} height={H} className="block w-[118px] h-[176px] sm:w-[136px] sm:h-[204px]" />
    </div>
  );
});
