import {
  COLLIDERS,
  CONSTRUCTION_ROAD_Z,
  DIYA_POINTS,
  HIGHWAY_HALF_WIDTH,
  HIGHWAY_Z,
  INNER_VILLAGE_X,
  KACHA_ROAD_Z,
  KASIA_GANTRY_X,
  LANDMARK_POINTS,
  LANDMARKS,
  PIPRAICH_FORK_Z,
  PIPRAICH_ROAD_HALF_WIDTH,
  SHARMA_GALI_X,
  SHARMA_ROAD_Z,
  VILLAGE_ROAD_HALF_WIDTH,
  WEST_KACHA_Z,
  WORLD_BOUNDS,
} from './landmarks';
import type { ColliderBox, DiyaPickupDef, LandmarkDef } from './types';

export function clampToWorld(x: number, z: number, margin = 2): { x: number; z: number } {
  return {
    x: Math.max(WORLD_BOUNDS.minX + margin, Math.min(WORLD_BOUNDS.maxX - margin, x)),
    z: Math.max(WORLD_BOUNDS.minZ + margin, Math.min(WORLD_BOUNDS.maxZ - margin, z)),
  };
}

export function overlapsCollider(
  x: number,
  z: number,
  radius: number,
  box: ColliderBox
): boolean {
  const closestX = Math.max(box.minX, Math.min(x, box.maxX));
  const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
  const dx = x - closestX;
  const dz = z - closestZ;
  return dx * dx + dz * dz < radius * radius;
}

export function checkCollision(
  x: number,
  z: number,
  radius = 0.6,
  colliders: ColliderBox[] = COLLIDERS
): boolean {
  for (let i = 0; i < colliders.length; i++) {
    if (overlapsCollider(x, z, radius, colliders[i])) {
      return true;
    }
  }
  return false;
}

export function resolveMovement(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  radius = 0.6,
  colliders: ColliderBox[] = COLLIDERS
): { x: number; z: number; collided: boolean } {
  const clamped = clampToWorld(nextX, nextZ);
  if (!checkCollision(clamped.x, clamped.z, radius, colliders)) {
    return { x: clamped.x, z: clamped.z, collided: false };
  }

  let outX = curX;
  let outZ = curZ;

  if (!checkCollision(clamped.x, curZ, radius, colliders)) {
    outX = clamped.x;
  }
  if (!checkCollision(curX, clamped.z, radius, colliders)) {
    outZ = clamped.z;
  }

  return { x: outX, z: outZ, collided: true };
}

export function distance2D(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(ax - bx, az - bz);
}

export function findNearestLandmark(
  x: number,
  z: number,
  discoveredIds: Set<string>,
  landmarks: LandmarkDef[] = LANDMARKS
): { landmark: LandmarkDef; distance: number; discovered: boolean } | null {
  if (landmarks.length === 0) return null;
  let best: LandmarkDef = landmarks[0];
  let bestDist = Infinity;

  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    const d = distance2D(x, z, lm.x, lm.z);
    if (d < bestDist) {
      bestDist = d;
      best = lm;
    }
  }

  return {
    landmark: best,
    distance: bestDist,
    discovered: discoveredIds.has(best.id),
  };
}

export function findDiscoverableLandmarks(
  x: number,
  z: number,
  discoveredIds: Set<string>,
  landmarks: LandmarkDef[] = LANDMARKS
): LandmarkDef[] {
  const found: LandmarkDef[] = [];
  for (let i = 0; i < landmarks.length; i++) {
    const lm = landmarks[i];
    if (discoveredIds.has(lm.id)) continue;
    if (distance2D(x, z, lm.x, lm.z) <= lm.discoverRadius) {
      found.push(lm);
    }
  }
  return found;
}

export function findCollectedPickups(
  x: number,
  z: number,
  collectedIds: Set<string>,
  pickups: DiyaPickupDef[],
  radius = 1.9
): DiyaPickupDef[] {
  const found: DiyaPickupDef[] = [];
  for (let i = 0; i < pickups.length; i++) {
    const p = pickups[i];
    if (collectedIds.has(p.id)) continue;
    if (distance2D(x, z, p.x, p.z) <= radius) {
      found.push(p);
    }
  }
  return found;
}

export function calculateScore(discoveredCount: number, collectedCount: number): number {
  return discoveredCount * LANDMARK_POINTS + collectedCount * DIYA_POINTS;
}

export function isVillageComplete(
  discoveredCount: number,
  totalLandmarks: number = LANDMARKS.length
): boolean {
  return totalLandmarks > 0 && discoveredCount >= totalLandmarks;
}

export function getRoadLabelAt(x: number, z: number): string {
  // Pipraich Road passing under Jungle Kauria 4-lane elevated underpass
  if (Math.abs(x - -176.1) <= 10 && z <= -740 && z >= -905) {
    if (z <= -830 && z >= -854) return 'जंगल कौड़िया अंडरपास · पिपराइच मार्ग';
    return 'पिपराइच मार्ग · Pipraich Road';
  }
  // Northern East-West 4-Lane Ring Highway (Pipraich -> Jungle Kauria -> Kasia link)
  if (z <= -832 && z >= -854) {
    return 'उत्तर 4-लेन रिंग रोड · जंगल कौड़िया मार्ग';
  }
  // North-South 4-Lane Jungle Kauria connector & Kasia elevated overpass
  if (Math.abs(x - 148) <= 12 && ((z <= -10 && z >= -850) || (z >= 10 && z <= 110))) {
    return '4-लेन फ्लाईओवर मार्ग · Jungle Kauria ↔ Lucknow';
  }
  if (Math.abs(z - HIGHWAY_Z) <= (x >= 104 ? 15.0 : HIGHWAY_HALF_WIDTH + 0.8)) {
    if (x <= -60 && x >= -104) return 'गोरखपुर बड़ा पुल · Gorakhpur Bridge';
    if (x < -10) return 'गोरखपुर मार्ग · Gorakhpur Rd';
    if (x >= 136 && x <= 160) return 'कसया 6-लेन हाइवे · फ्लाईओवर अंडरपास (6-Lane NH)';
    if (x >= KASIA_GANTRY_X - 4) return 'कसया 6-लेन हाइवे · Kasia 6-Lane NH';
    if (x > 10) return 'कसया मार्ग · Kasia Rd';
    return 'कोनी तिराहा · Koni Tiraha';
  }
  if (x >= -62 && x <= -40 && z >= 6 && z <= 25) {
    return 'हनुमान जी मंदिर व साधु बाबा कुटी · Hanuman Ji';
  }
  if (x <= -100 && x >= -146 && z >= 6 && z <= 50) {
    return 'भोलेनाथ घाट व श्मशान मार्ग · River Path';
  }
  if (x >= 38 && x <= 70 && z <= -5.5 && z >= -34) {
    return 'इंडियन ऑयल पेट्रोल पंप · IndianOil Pump';
  }
  if (z > HIGHWAY_HALF_WIDTH) {
    return 'मंदिर प्रांगण · Temple Complex';
  }
  if (Math.abs(z - CONSTRUCTION_ROAD_Z) <= 4.2 && x < -VILLAGE_ROAD_HALF_WIDTH) {
    return 'निर्माणाधीन बिल्डिंग मार्ग · 5 Towers Rd';
  }
  if (Math.abs(z - WEST_KACHA_Z) <= 4.5 && x < -VILLAGE_ROAD_HALF_WIDTH && x >= -88) {
    return 'बायां कच्चा रास्ता · West Kacha Rd';
  }
  if (Math.abs(z - KACHA_ROAD_Z) <= 4.2 && x > VILLAGE_ROAD_HALF_WIDTH) {
    return 'कच्चा रास्ता · Kacha Road';
  }
  // Cement-brick east road with left drain off Panchayat Bhawan leading to Sharma Niwas
  if (Math.abs(z - SHARMA_ROAD_Z) <= 4.5 && x >= INNER_VILLAGE_X - 1 && x <= 104) {
    return 'सीमेंट-ईंट रोड · Sharma Niwas Rd';
  }
  if (Math.abs(x - SHARMA_GALI_X) <= 4.5 && z >= -692 && z <= -636) {
    return 'शर्मा निवास गली · Sharma Niwas Lane';
  }
  if (z <= -780 && z >= -802 && x >= -40 && x <= 32) {
    return 'काली माता मंदिर व सीमेंट-ईंट मार्ग · Kali Mata';
  }
  if (z <= -720 && z >= -815 && x >= -16 && x <= 52) {
    return 'आधा तालाब व नाली मार्ग · Village Pond';
  }
  if (Math.hypot(x - -60.0, z - -585.0) <= 18.0) {
    return 'गुप्ता जनसेवा केन्द्र · Gupta Jan Seva Kendra';
  }
  // Check diagonal NW Pipraich branch starting at (0, -528) heading (-X, -Z)
  if (z < PIPRAICH_FORK_Z + 4 && x < -VILLAGE_ROAD_HALF_WIDTH) {
    const expectedZ = PIPRAICH_FORK_Z + (x + 2) * 1.24;
    if (Math.abs(z - expectedZ) <= PIPRAICH_ROAD_HALF_WIDTH + 9.0) {
      return 'पिपराइच मार्ग · Pipraich Road';
    }
  }
  // Inner Koni Village Road passing RIGHT of Community Toilet (x=+16) going North
  if (z < PIPRAICH_FORK_Z - 6 && Math.abs(x - INNER_VILLAGE_X) <= VILLAGE_ROAD_HALF_WIDTH + 1.4) {
    return 'कोनी गांव अंदरूनी मार्ग · Village Road';
  }
  if (Math.abs(x) <= VILLAGE_ROAD_HALF_WIDTH + 1.0 && z <= 0 && z >= PIPRAICH_FORK_Z - 14) {
    return 'कोनी गांव मार्ग · Village Road';
  }
  return 'कोनी गांव · Fields & Lanes';
}

export function formatElapsed(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Steps back from the player focus point toward the desired third-person camera
 * position and pulls in early before entering any building collider box.
 */
export function pullCameraOutOfColliders(
  targetX: number,
  targetZ: number,
  camX: number,
  camZ: number,
  padding = 0.75,
  colliders: ColliderBox[] = COLLIDERS
): { x: number; z: number; pulledIn: boolean } {
  const steps = 16;
  let lastClearX = targetX;
  let lastClearZ = targetZ;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const sx = targetX + (camX - targetX) * t;
    const sz = targetZ + (camZ - targetZ) * t;
    if (checkCollision(sx, sz, padding, colliders)) {
      return { x: lastClearX, z: lastClearZ, pulledIn: true };
    }
    lastClearX = sx;
    lastClearZ = sz;
  }
  return { x: camX, z: camZ, pulledIn: false };
}

