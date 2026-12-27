export type GameMode = 'title' | 'playing' | 'paused' | 'victory';

export type TimeOfDay = 'morning' | 'noon' | 'golden' | 'evening';

export type CameraMode = 'third' | 'first';

export interface LandmarkDef {
  id: string;
  order: number;
  titleHi: string;
  titleEn: string;
  subtitle: string;
  descriptionHi: string;
  descriptionEn: string;
  x: number;
  z: number;
  discoverRadius: number;
  /** Teleport destination on the road facing the landmark */
  warpX: number;
  warpZ: number;
  warpYaw: number;
  accentColor: string;
  category: 'junction' | 'temple' | 'gate' | 'shop' | 'school' | 'civic';
}

export interface DiyaPickupDef {
  id: string;
  x: number;
  z: number;
  label: string;
}

export interface ColliderBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface HudSnapshot {
  mode: GameMode;
  score: number;
  bestScore: number;
  elapsedSeconds: number;
  discoveredIds: string[];
  collectedIds: string[];
  nearestLandmark: {
    id: string;
    titleHi: string;
    titleEn: string;
    distance: number;
    discovered: boolean;
  } | null;
  activeToast: {
    titleHi: string;
    titleEn: string;
    descriptionHi: string;
    descriptionEn: string;
    accentColor: string;
    points: number;
    kind: 'landmark' | 'diya';
    timestamp: number;
  } | null;
  timeOfDay: TimeOfDay;
  cameraMode: CameraMode;
  muted: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  roadLabel: string;
}
