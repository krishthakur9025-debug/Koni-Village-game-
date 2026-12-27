import * as THREE from 'three';
import {
  AMAN_MOBILE_X,
  BHOLENATH_X,
  BHOLENATH_Z,
  BRIDGE_X,
  CONSTRUCTION_ROAD_Z,
  DIYA_PICKUPS,
  GUPTA_X,
  GUPTA_Z,
  HANUMAN_X,
  HANUMAN_Z,
  HIGHWAY_HALF_WIDTH,
  HIGHWAY_Z,
  INDIANOIL_X,
  INNER_VILLAGE_X,
  KACHA_ROAD_Z,
  KALI_MATA_X,
  KALI_MATA_Z,
  KASIA_GANTRY_X,
  LANDMARKS,
  PIPRAICH_FORK_Z,
  PIPRAICH_ROAD_HALF_WIDTH,
  POND_CENTER_X,
  POND_CENTER_Z,
  SHAMSHAN_X,
  SHAMSHAN_Z,
  SHARMA_GALI_X,
  SHARMA_ROAD_Z,
  VILLAGE_ROAD_HALF_WIDTH,
  WEST_KACHA_Z,
} from '../game/landmarks';
import {
  createHighwaySignTexture,
  createSignTexture,
  type ProceduralMaterialSet,
  type SignBoardSpec,
} from './textures';
import {
  createCyclistActor,
  createPlayingChildActor,
  createSeatedVillager,
  createTractorProp,
  type CyclistRig,
  type PlayingChildRig,
} from './actors';

export interface LandmarkMarkerRig {
  id: string;
  group: THREE.Group;
  diamond: THREE.Mesh;
  ring: THREE.Mesh;
  discovered: boolean;
}

export interface PickupRig {
  id: string;
  group: THREE.Group;
  flame: THREE.Mesh;
  collected: boolean;
  baseY: number;
}

export interface VehicleRig {
  group: THREE.Group;
  axis: 'x' | 'z';
  direction: 1 | -1;
  speed: number;
  minPos: number;
  maxPos: number;
  wheels: THREE.Object3D[];
}

export interface BuiltVillageWorld {
  root: THREE.Group;
  markers: LandmarkMarkerRig[];
  pickups: PickupRig[];
  signSpecs: SignBoardSpec[];
  lampBulbs: THREE.MeshStandardMaterial[];
  windowMaterials: THREE.MeshStandardMaterial[];
  diyaFlames: THREE.Mesh[];
  flags: THREE.Mesh[];
  barberPole: THREE.Mesh;
  craneJib: THREE.Group;
  birds: THREE.Group[];
  cyclists: CyclistRig[];
  playingChildren: PlayingChildRig[];
  seatedHeads: THREE.Mesh[];
  vehicles: VehicleRig[];
  wavingArms: THREE.Object3D[];
  eveningLights: THREE.PointLight[];
  dispose: () => void;
}

function makePlasterMat(
  color: number,
  bump: THREE.Texture,
  roughness = 0.88,
  metalness = 0.0
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    bumpMap: bump,
    bumpScale: 0.04,
    roughness,
    metalness,
  });
}

function makeSignMesh(spec: SignBoardSpec, width: number, height: number): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    map: spec.texture,
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.05,
  });
  return new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.14), mat);
}

export function buildVillageWorld(
  tex: ProceduralMaterialSet,
  maxAnisotropy: number
): BuiltVillageWorld {
  const root = new THREE.Group();
  const signSpecs: SignBoardSpec[] = [];
  const lampBulbs: THREE.MeshStandardMaterial[] = [];
  const windowMaterials: THREE.MeshStandardMaterial[] = [];
  const diyaFlames: THREE.Mesh[] = [];
  const flags: THREE.Mesh[] = [];
  const eveningLights: THREE.PointLight[] = [];
  const markers: LandmarkMarkerRig[] = [];
  const pickups: PickupRig[] = [];
  const vehicles: VehicleRig[] = [];
  const wavingArms: THREE.Object3D[] = [];

  // Shared helper: compact road car, Indian green-yellow auto-rickshaw, or UPSRTC-style bus (faces local +X; wheels spin around Z)
  const createRoadVehicle = (kind: 'car' | 'auto' | 'bus', bodyHex: number): { group: THREE.Group; wheels: THREE.Object3D[] } => {
    const vg = new THREE.Group();
    const wheels: THREE.Object3D[] = [];
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.72 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const addWheel = (wx: number, wy: number, wz: number, r: number) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.22, 10), tireMat);
      tire.rotation.x = Math.PI / 2;
      wg.add(tire);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.24, 8), rimMat);
      rim.rotation.x = Math.PI / 2;
      wg.add(rim);
      vg.add(wg);
      wheels.push(wg);
    };
    if (kind === 'car') {
      const bodyMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.35, metalness: 0.35 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.72, 1.72), bodyMat);
      chassis.position.set(0, 0.68, 0);
      chassis.castShadow = true;
      vg.add(chassis);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.62, 1.54), bodyMat);
      cabin.position.set(-0.2, 1.32, 0);
      cabin.castShadow = true;
      vg.add(cabin);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.44, 1.58), glassMat);
      glass.position.set(-0.2, 1.3, 0);
      vg.add(glass);
      [-0.58, 0.58].forEach((lz) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.32), headMat);
        hl.position.set(2.0, 0.72, lz);
        vg.add(hl);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.32), tailMat);
        tl.position.set(-2.0, 0.72, lz);
        vg.add(tl);
      });
      addWheel(1.26, 0.36, 0.84, 0.36);
      addWheel(1.26, 0.36, -0.84, 0.36);
      addWheel(-1.26, 0.36, 0.84, 0.36);
      addWheel(-1.26, 0.36, -0.84, 0.36);
    } else if (kind === 'bus') {
      // Iconic Indian red/saffron-and-cream highway passenger bus
      const busLower = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.42, metalness: 0.25 });
      const busUpper = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.48 });
      const lower = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.05, 2.38), busLower);
      lower.position.set(0, 1.02, 0);
      lower.castShadow = true;
      vg.add(lower);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.38, 2.34), busUpper);
      upper.position.set(0, 2.22, 0);
      upper.castShadow = true;
      vg.add(upper);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.78, 2.4), glassMat);
      winBand.position.set(0, 2.28, 0);
      vg.add(winBand);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 2.12), glassMat);
      frontGlass.position.set(4.38, 2.24, 0);
      vg.add(frontGlass);
      const roofRack = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 1.92), darkMetalMat);
      roofRack.position.set(-0.4, 2.98, 0);
      vg.add(roofRack);
      [-0.78, 0.78].forEach((lz) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.38), headMat);
        hl.position.set(4.42, 0.92, lz);
        vg.add(hl);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.36), tailMat);
        tl.position.set(-4.42, 0.96, lz);
        vg.add(tl);
      });
      addWheel(2.65, 0.48, 1.18, 0.48);
      addWheel(2.65, 0.48, -1.18, 0.48);
      addWheel(-2.65, 0.48, 1.18, 0.48);
      addWheel(-2.65, 0.48, -1.18, 0.48);
    } else {
      // Classic Indian green-and-yellow auto-rickshaw
      const autoGreen = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, metalness: 0.2 });
      const autoYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.58 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.62, 1.3), autoGreen);
      base.position.set(0, 0.58, 0);
      base.castShadow = true;
      vg.add(base);
      const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 1.05), autoGreen);
      cowl.position.set(1.06, 0.94, 0);
      vg.add(cowl);
      const wShield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 1.06), glassMat);
      wShield.position.set(1.02, 1.32, 0);
      wShield.rotation.z = 0.22;
      vg.add(wShield);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 1.32), autoYellow);
      canopy.position.set(-0.08, 1.66, 0);
      canopy.castShadow = true;
      vg.add(canopy);
      const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.88, 1.28), autoYellow);
      backPanel.position.set(-1.14, 1.22, 0);
      vg.add(backPanel);
      [[-0.22, 0.6], [-0.22, -0.6], [0.88, 0.56], [0.88, -0.56]].forEach(([px, pz]) => {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.86, 6), darkMetalMat);
        st.position.set(px, 1.24, pz);
        vg.add(st);
      });
      const autoLamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.24), headMat);
      autoLamp.position.set(1.4, 0.88, 0);
      vg.add(autoLamp);
      addWheel(1.05, 0.25, 0, 0.25);
      addWheel(-0.92, 0.26, 0.64, 0.26);
      addWheel(-0.92, 0.26, -0.64, 0.26);
    }
    return { group: vg, wheels };
  };

  // Shared helper: standing villager waving raised right arm to flag down a passing bus
  const createWavingVillager = (shirtHex: number, lowerHex: number, rotY: number, raiseWave = true) => {
    const wg = new THREE.Group();
    wg.rotation.y = rotY;
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xb98258, roughness: 0.78 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.86 });
    const lowerMat = new THREE.MeshStandardMaterial({ color: lowerHex, roughness: 0.9 });
    [-0.12, 0.12].forEach((lx) => {
      const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.72, 7), lowerMat);
      legMesh.position.set(lx, 0.36, 0);
      wg.add(legMesh);
    });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.64, 0.26), shirtMat);
    torso.position.set(0, 1.04, 0);
    torso.castShadow = true;
    wg.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), skinMat);
    head.position.set(0, 1.54, 0);
    wg.add(head);
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.168, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.9 })
    );
    hairCap.position.set(0, 1.57, 0);
    wg.add(hairCap);
    // Left arm hanging calmly
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.54, 6), shirtMat);
    leftArm.position.set(-0.27, 1.06, 0);
    wg.add(leftArm);
    // Right arm pivoted at shoulder so VillageEngine waves it overhead!
    const armPivot = new THREE.Group();
    armPivot.position.set(0.27, 1.32, 0);
    const armGeo = new THREE.CylinderGeometry(0.055, 0.048, 0.56, 6);
    armGeo.translate(0, -0.26, 0);
    const rightArm = new THREE.Mesh(armGeo, shirtMat);
    armPivot.add(rightArm);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.062, 7, 7), skinMat);
    palm.position.set(0, -0.54, 0);
    armPivot.add(palm);
    wg.add(armPivot);
    if (raiseWave) {
      armPivot.rotation.z = -2.45;
      wavingArms.push(armPivot);
    }
    return wg;
  };

  const trackSign = (s: SignBoardSpec) => {
    signSpecs.push(s);
    return s;
  };

  // Shared PBR materials
  const brickMat = new THREE.MeshStandardMaterial({
    map: tex.brickMap,
    bumpMap: tex.brickBump,
    bumpScale: 0.08,
    color: 0xffffff,
    roughness: 0.9,
  });
  const concreteMat = makePlasterMat(0xd0c6b6, tex.plasterBump, 0.92);
  const rawConcreteMat = makePlasterMat(0x9a9791, tex.plasterBump, 0.95);
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x26313a, roughness: 0.38, metalness: 0.72 });
  const blueSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e4a8c, roughness: 0.36, metalness: 0.62 });
  const saffronMat = makePlasterMat(0xe06d1b, tex.plasterBump, 0.78);
  const creamMat = makePlasterMat(0xe8dec8, tex.plasterBump, 0.86);
  const woodMat = makePlasterMat(0x6e4726, tex.plasterBump, 0.78);
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b422, roughness: 0.22, metalness: 0.88 });
  const shutterMat = new THREE.MeshStandardMaterial({
    map: tex.corrugatedMap,
    color: 0xc2cdd6,
    roughness: 0.45,
    metalness: 0.55,
  });
  const tinRoofMat = new THREE.MeshStandardMaterial({
    map: tex.corrugatedMap,
    color: 0x8ea0b2,
    roughness: 0.4,
    metalness: 0.68,
  });

  const makeWindowMat = () => {
    const m = new THREE.MeshStandardMaterial({
      map: tex.windowGlassMap,
      emissiveMap: tex.windowEmissiveMap,
      color: 0xffffff,
      emissive: 0xffc05e,
      emissiveIntensity: 0.08,
      roughness: 0.22,
      metalness: 0.35,
    });
    windowMaterials.push(m);
    return m;
  };
  const winMat = makeWindowMat();

  const makeBulbMat = () => {
    const m = new THREE.MeshStandardMaterial({
      color: 0xfff3c8,
      emissive: 0xffc857,
      emissiveIntensity: 0.15,
      roughness: 0.2,
    });
    lampBulbs.push(m);
    return m;
  };

  // =========================================================================
  // 1. TERRAIN & ROADS (Gorakhpur West <-- 0 --> Kasia East, Village North)
  // =========================================================================
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(920, 1540),
    new THREE.MeshStandardMaterial({ map: tex.groundMap, color: 0xffffff, roughness: 0.96 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -430);
  ground.receiveShadow = true;
  root.add(ground);

  // Main East–West 2-lane Highway (Gorakhpur West -210 .. Kasia transition +104)
  const hwyMap = tex.asphaltMap.clone();
  hwyMap.needsUpdate = true;
  hwyMap.repeat.set(1, 16.5);
  hwyMap.rotation = Math.PI / 2;
  hwyMap.center.set(0.5, 0.5);
  const highway = new THREE.Mesh(
    new THREE.PlaneGeometry(314, HIGHWAY_HALF_WIDTH * 2),
    new THREE.MeshStandardMaterial({
      map: hwyMap,
      bumpMap: tex.asphaltBump,
      bumpScale: 0.04,
      color: 0xffffff,
      roughness: 0.88,
    })
  );
  highway.rotation.x = -Math.PI / 2;
  highway.position.set(-53, 0.03, HIGHWAY_Z);
  highway.receiveShadow = true;
  root.add(highway);

  // Northbound Village Road (Koni Tiraha -> Y-Fork at PIPRAICH_FORK_Z = -528)
  const vRoadMap = tex.villageRoadMap.clone();
  vRoadMap.needsUpdate = true;
  vRoadMap.repeat.set(1, 58);
  const villageRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(VILLAGE_ROAD_HALF_WIDTH * 2, 522.6),
    new THREE.MeshStandardMaterial({
      map: vRoadMap,
      bumpMap: tex.villageRoadBump,
      bumpScale: 0.04,
      color: 0xffffff,
      roughness: 0.9,
    })
  );
  villageRoad.rotation.x = -Math.PI / 2;
  villageRoad.position.set(0, 0.039, -266.7);
  villageRoad.receiveShadow = true;
  root.add(villageRoad);

  // Subtle corner shoulder apron at Koni Tiraha
  const junctionPad = new THREE.Mesh(
    new THREE.PlaneGeometry(VILLAGE_ROAD_HALF_WIDTH * 2 + 2.8, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x6e5e4b, roughness: 0.95 })
  );
  junctionPad.rotation.x = -Math.PI / 2;
  junctionPad.position.set(0, 0.02, -6.5);
  junctionPad.receiveShadow = true;
  root.add(junctionPad);

  // West Branch Road (Left turn at z=-120 leading to 5 massive 5-6 floor under-construction towers)
  const westBranchMap = tex.villageRoadMap.clone();
  westBranchMap.needsUpdate = true;
  westBranchMap.repeat.set(1, 11);
  westBranchMap.rotation = Math.PI / 2;
  westBranchMap.center.set(0.5, 0.5);
  const towerRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 6.2),
    new THREE.MeshStandardMaterial({ map: westBranchMap, color: 0xdccbb4, roughness: 0.94 })
  );
  towerRoad.rotation.x = -Math.PI / 2;
  towerRoad.position.set(-40, 0.036, CONSTRUCTION_ROAD_Z);
  towerRoad.receiveShadow = true;
  root.add(towerRoad);

  const leftTurnPost = new THREE.Group();
  leftTurnPost.position.set(-4.8, 0, -115.2);
  const ltPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.1, 8), darkMetalMat);
  ltPole.position.set(0, 1.55, -0.14);
  leftTurnPost.add(ltPole);
  const ltSign = trackSign(
    createSignTexture(
      {
        bg: '#ea580c',
        border: '#fef3c7',
        title: '← 5 बड़ी बिल्डिंग (5–6 फ्लोर)',
        subtitle: 'निर्माणाधीन परिसर गेट',
        fontSize: 38,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const ltMesh = makeSignMesh(ltSign, 4.3, 1.25);
  ltMesh.position.y = 2.85;
  leftTurnPost.add(ltMesh);
  root.add(leftTurnPost);

  // Entry gate ("थोड़ा सा एक गेट है") across West branch road before the 5 tall buildings
  const siteGate = new THREE.Group();
  siteGate.position.set(-15.5, 0, CONSTRUCTION_ROAD_Z);
  [-3.6, 3.6].forEach((pz) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.1, 0.75), creamMat);
    pil.position.set(0, 2.05, pz);
    pil.castShadow = true;
    siteGate.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 0.95), saffronMat);
    cap.position.set(0, 4.2, pz);
    siteGate.add(cap);
  });
  const sgBeam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 7.9), darkMetalMat);
  sgBeam.position.set(0, 4.1, 0);
  siteGate.add(sgBeam);
  const sgSign = trackSign(
    createSignTexture(
      {
        bg: '#7c2d12',
        border: '#fde047',
        title: 'निर्माणाधीन सरकारी परिसर गेट',
        subtitle: '5 सरकारी भवन · 5–6 फ्लोर निर्माण',
        fontSize: 36,
        subFontSize: 20,
      },
      maxAnisotropy
    )
  );
  const sgSignMesh = makeSignMesh(sgSign, 5.4, 1.05);
  sgSignMesh.rotation.y = Math.PI / 2;
  sgSignMesh.position.set(0.26, 4.65, 0);
  siteGate.add(sgSignMesh);
  // Open double iron gate leaves swung clear so player walks right through
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Group();
    leaf.position.set(0, 0, side * 3.15);
    leaf.rotation.y = side * -1.1;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 2.4), darkMetalMat);
    bar.position.set(0, 1.15, -side * 1.15);
    leaf.add(bar);
    siteGate.add(leaf);
  });
  root.add(siteGate);

  // NEW: East Kacha (Dirt) Road at z=-194 with Electrical Transformer on its LEFT side
  const kachaMat = new THREE.MeshStandardMaterial({
    color: 0xa67f52,
    bumpMap: tex.plasterBump,
    bumpScale: 0.09,
    roughness: 0.98,
  });
  const kachaRoad = new THREE.Mesh(new THREE.PlaneGeometry(42, 5.2), kachaMat);
  kachaRoad.rotation.x = -Math.PI / 2;
  kachaRoad.position.set(24.2, 0.034, KACHA_ROAD_Z);
  kachaRoad.receiveShadow = true;
  root.add(kachaRoad);

  // Subtle dusty wheel ruts on the kacha road
  const rutMat = new THREE.MeshStandardMaterial({ color: 0x7c5c39, roughness: 0.99 });
  [-1.1, 1.1].forEach((rz) => {
    const rut = new THREE.Mesh(new THREE.PlaneGeometry(41, 0.65), rutMat);
    rut.rotation.x = -Math.PI / 2;
    rut.position.set(24.2, 0.037, KACHA_ROAD_Z + rz);
    root.add(rut);
  });

  // Small Kacha Road sign at junction facing approaching village road
  const krPost = new THREE.Group();
  krPost.position.set(4.8, 0, -190.2);
  krPost.rotation.y = -Math.PI / 4;
  const krPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.7, 7), darkMetalMat);
  krPole.position.y = 1.35;
  krPost.add(krPole);
  const krSign = trackSign(
    createSignTexture(
      { bg: '#78350f', border: '#fde68a', title: 'कच्चा रास्ता →', subtitle: 'ट्रांसफार्मर (बाएं)', fontSize: 44, subFontSize: 22 },
      maxAnisotropy
    )
  );
  const krMesh = makeSignMesh(krSign, 3.3, 1.05);
  krMesh.position.y = 2.5;
  krPost.add(krMesh);
  root.add(krPost);

  // Electrical Transformer on LEFT (North edge) of Kacha Road (x=12.6, z=-198.5)
  const trGroup = new THREE.Group();
  trGroup.position.set(12.6, 0, -198.5);
  const trPad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 2.4), rawConcreteMat);
  trPad.position.y = 0.15;
  trGroup.add(trPad);
  // Double H-pole concrete posts
  [-1.05, 1.05].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 0.24), rawConcreteMat);
    p.position.set(px, 2.6, 0);
    p.castShadow = true;
    trGroup.add(p);
  });
  // Steel cross-arms
  [2.55, 4.35].forEach((cy) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.22), darkMetalMat);
    arm.position.set(0, cy, 0);
    trGroup.add(arm);
  });
  // Transformer oil tank body + cooling fins
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.42, metalness: 0.68 });
  const trTank = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.95), tankMat);
  trTank.position.set(0, 3.2, 0);
  trTank.castShadow = true;
  trGroup.add(trTank);
  for (let fx = -0.55; fx <= 0.56; fx += 0.27) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 1.22), darkMetalMat);
    fin.position.set(fx, 3.2, 0);
    trGroup.add(fin);
  }
  // Ceramic HV bushings/insulators
  const cerMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.3 });
  [-0.45, 0, 0.45].forEach((bx) => {
    const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.45, 8), cerMat);
    bush.position.set(bx, 4.0, 0);
    trGroup.add(bush);
  });
  const dangerSpec = trackSign(
    createSignTexture(
      { bg: '#facc15', border: '#dc2626', title: 'सावधान 11kV', subtitle: 'DANGER · ट्रांसफार्मर', titleColor: '#991b1b', subtitleColor: '#1f2937', fontSize: 52, subFontSize: 24 },
      maxAnisotropy
    )
  );
  const dangerPlate = makeSignMesh(dangerSpec, 1.55, 0.62);
  dangerPlate.position.set(-1.12, 1.85, 0);
  dangerPlate.rotation.y = -Math.PI / 2;
  trGroup.add(dangerPlate);
  root.add(trGroup);

  // Diagonal NW Pipraich Branch Road starting strictly at (0, -528) heading LEFT (-X, -Z) (1500m toward Pipraich)
  const pipLen = 280;
  const pipTheta = 0.68;
  const pipMap = tex.villageRoadMap.clone();
  pipMap.needsUpdate = true;
  pipMap.repeat.set(1, 32);
  const pipRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(PIPRAICH_ROAD_HALF_WIDTH * 2, pipLen),
    new THREE.MeshStandardMaterial({ map: pipMap, color: 0xffffff, roughness: 0.9 })
  );
  pipRoad.rotation.x = -Math.PI / 2;
  pipRoad.rotation.z = pipTheta;
  pipRoad.position.set(
    -Math.sin(pipTheta) * (pipLen / 2),
    0.035,
    PIPRAICH_FORK_Z - Math.cos(pipTheta) * (pipLen / 2)
  );
  pipRoad.receiveShadow = true;
  root.add(pipRoad);

  // 2D point-to-segment distance helper so houses & trees NEVER sit inside any road!
  const distToSeg = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => {
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
    return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
  };
  const pDirX = -Math.sin(pipTheta);
  const pDirZ = -Math.cos(pipTheta);
  const pRightX = Math.cos(pipTheta);
  const pRightZ = -Math.sin(pipTheta);
  const kmJoinX = pDirX * 240;
  const kmJoinZ = PIPRAICH_FORK_Z + pDirZ * 240;
  const kmBendX = -38.0;
  const kmBendZ = -783.2;
  const isClearOfLinkAndPipRoads = (px: number, pz: number, pad = 6.2) => {
    // Clear of cement-brick link East-West section (Kali Mata -> bend)
    if (distToSeg(px, pz, 16.0, -783.2, kmBendX, kmBendZ) < pad) return false;
    // Clear of cement-brick link diagonal section (bend -> Pipraich Rd junction)
    if (distToSeg(px, pz, kmBendX, kmBendZ, kmJoinX, kmJoinZ) < pad) return false;
    // Clear of Pipraich Road carriageway itself
    if (distToSeg(px, pz, 0, PIPRAICH_FORK_Z, pDirX * pipLen, PIPRAICH_FORK_Z + pDirZ * pipLen) < pad + 1.2) return false;
    // Clear of Pipraich Road straight northern extension toward Jungle Kauria underpass
    if (distToSeg(px, pz, -176.1, -742.0, -176.1, -910.0) < pad + 1.2) return false;
    // Clear of Northern 4-lane east-west ring highway & east connector
    if (Math.abs(pz - -842.0) < pad + 8.4) return false;
    if (distToSeg(px, pz, 148.0, -842.0, 148.0, -108.0) < pad + 8.4) return false;
    // Clear of East cement-brick road & south alley to Sharma Niwas
    if (distToSeg(px, pz, INNER_VILLAGE_X, SHARMA_ROAD_Z, INNER_VILLAGE_X + 92.0, SHARMA_ROAD_Z) < pad + 1.2) return false;
    if (distToSeg(px, pz, SHARMA_GALI_X, SHARMA_ROAD_Z, SHARMA_GALI_X, SHARMA_ROAD_Z + 54.0) < pad + 1.0) return false;
    return true;
  };

  // 80–80 instanced houses + shade trees flanking Pipraich Road ("पिपराईच जाने वाले रस्ते में अगल बगल 80-80 घर और कुछ पेड़")
  // All homes strictly on the SIDES of the road, NEVER in the middle of Pipraich Rd, its northern extension,
  // the 4-lane ring highway, or the cement-brick link road!
  const pipHouses: { x: number; z: number; rotY: number; col: number }[] = [];
  const pipPalette = [0xe8dcc8, 0xd8b48a, 0x99b8a4, 0xcab5a0, 0xadc6dc, 0xd9a88a, 0xc0d4a8];
  for (let side of [-1, 1]) {
    let placed = 0;
    for (let k = 0; k < 42 && placed < 80; k++) {
      const s = 38 + k * 6.0;
      if (s > pipLen - 14) break;
      for (let row = 0; row < 2 && placed < 80; row++) {
        const off = 8.4 + row * 7.8;
        const hx = pDirX * s + pRightX * side * off;
        const hz = PIPRAICH_FORK_Z + pDirZ * s + pRightZ * side * off;
        if (!isClearOfLinkAndPipRoads(hx, hz, 6.4)) continue;
        // Keep Gupta Jan Seva Kendra corner shop (left/SW, s~82) & opposite camera pocket clear
        if (Math.hypot(hx - GUPTA_X, hz - GUPTA_Z) < 11.5) continue;
        if (side === 1 && s >= 70 && s <= 94) continue;
        pipHouses.push({
          x: hx,
          z: hz,
          rotY: pipTheta + (side > 0 ? Math.PI : 0),
          col: pipPalette[(placed + row + (side > 0 ? 2 : 0)) % pipPalette.length],
        });
        placed++;
      }
    }
    // Place remaining houses neatly along the sides of Pipraich Road's straight northern approach (clear of the underpass!)
    for (let kz = 0; kz < 10 && placed < 80; kz++) {
      const nz = -756.0 - kz * 6.8;
      for (let row = 0; row < 2 && placed < 80; row++) {
        const hx = -176.1 + side * (11.2 + row * 7.6);
        if (!isClearOfLinkAndPipRoads(hx, nz, 6.4)) continue;
        pipHouses.push({
          x: hx,
          z: nz,
          rotY: side > 0 ? Math.PI : 0,
          col: pipPalette[(placed + row + (side > 0 ? 2 : 0)) % pipPalette.length],
        });
        placed++;
      }
    }
  }
  const pipBodyGeo = new THREE.BoxGeometry(5.0, 3.1, 5.0);
  const pipRoofGeo = new THREE.BoxGeometry(5.3, 0.32, 5.3);
  const pipBodies = new THREE.InstancedMesh(
    pipBodyGeo,
    new THREE.MeshStandardMaterial({ map: tex.houseFacadeMap, color: 0xffffff, roughness: 0.88 }),
    pipHouses.length
  );
  const pipRoofs = new THREE.InstancedMesh(pipRoofGeo, concreteMat, pipHouses.length);
  const pipDum = new THREE.Object3D();
  const pipClr = new THREE.Color();
  pipHouses.forEach((ph, idx) => {
    const taller = idx % 4 === 0 ? 1.5 : 1.0;
    pipDum.position.set(ph.x, 1.55 * taller, ph.z);
    pipDum.rotation.set(0, ph.rotY, 0);
    pipDum.scale.set(1, taller, 1);
    pipDum.updateMatrix();
    pipBodies.setMatrixAt(idx, pipDum.matrix);
    pipClr.setHex(ph.col);
    pipBodies.setColorAt(idx, pipClr);
    pipDum.position.set(ph.x, 3.1 * taller + 0.16, ph.z);
    pipDum.scale.set(1, 1, 1);
    pipDum.updateMatrix();
    pipRoofs.setMatrixAt(idx, pipDum.matrix);
  });
  pipBodies.computeBoundingSphere();
  pipRoofs.computeBoundingSphere();
  root.add(pipBodies);
  root.add(pipRoofs);

  // Cement-brick link road from Kali Mata Mandir (Pond North edge) across West to Pipraich Road!
  const kmLinkMapW = tex.cementBrickRoadMap.clone();
  kmLinkMapW.needsUpdate = true;
  kmLinkMapW.repeat.set(1, 14);
  kmLinkMapW.rotation = Math.PI / 2;
  kmLinkMapW.center.set(0.5, 0.5);
  const kmLinkA = new THREE.Mesh(
    new THREE.PlaneGeometry(56.0, 3.8),
    new THREE.MeshStandardMaterial({ map: kmLinkMapW, color: 0xffffff, roughness: 0.88 })
  );
  kmLinkA.rotation.x = -Math.PI / 2;
  kmLinkA.position.set(-12.0, 0.044, -783.2);
  kmLinkA.receiveShadow = true;
  root.add(kmLinkA);

  const kmDx = kmJoinX - kmBendX;
  const kmDz = kmJoinZ - kmBendZ;
  const kmDiagLen = Math.hypot(kmDx, kmDz);
  const kmLinkMapD = tex.cementBrickRoadMap.clone();
  kmLinkMapD.needsUpdate = true;
  kmLinkMapD.repeat.set(1, Math.round(kmDiagLen / 4));
  const kmLinkB = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, kmDiagLen + 1.5),
    new THREE.MeshStandardMaterial({ map: kmLinkMapD, color: 0xffffff, roughness: 0.88 })
  );
  kmLinkB.rotation.x = -Math.PI / 2;
  kmLinkB.rotation.z = Math.atan2(kmDx, kmDz);
  kmLinkB.position.set((kmBendX + kmJoinX) / 2, 0.044, (kmBendZ + kmJoinZ) / 2);
  kmLinkB.receiveShadow = true;
  root.add(kmLinkB);

  // 15–15 Houses strictly on BOTH sides of the cement-brick link road ("रोड के अगल बगल में 15-15 घर हो बीच में नहीं खेत भी नहीं हो")
  const kmNormX = -kmDz / kmDiagLen;
  const kmNormZ = kmDx / kmDiagLen;
  const kmFaceRot = Math.atan2(kmNormX, kmNormZ);
  const kmLinkHouseCoords: { x: number; z: number; rotY: number; col: number }[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 15; i++) {
      const t = 0.08 + (i / 14) * 0.84;
      const cx = kmBendX + kmDx * t;
      const cz = kmBendZ + kmDz * t;
      const hx = cx + kmNormX * side * 7.0;
      const hz = cz + kmNormZ * side * 7.0;
      if (!isClearOfLinkAndPipRoads(hx, hz, 5.4)) continue;
      kmLinkHouseCoords.push({
        x: hx,
        z: hz,
        rotY: kmFaceRot + (side > 0 ? Math.PI : 0),
        col: pipPalette[(i + (side > 0 ? 3 : 0)) % pipPalette.length],
      });
    }
  }
  const kmHouseBodies = new THREE.InstancedMesh(
    new THREE.BoxGeometry(5.2, 3.1, 4.8),
    new THREE.MeshStandardMaterial({ map: tex.houseFacadeMap, color: 0xffffff, roughness: 0.88 }),
    kmLinkHouseCoords.length
  );
  const kmHouseRoofs = new THREE.InstancedMesh(
    new THREE.BoxGeometry(5.5, 0.32, 5.1),
    concreteMat,
    kmLinkHouseCoords.length
  );
  const kmDum = new THREE.Object3D();
  const kmClr = new THREE.Color();
  kmLinkHouseCoords.forEach((kh, idx) => {
    const taller = idx % 5 === 0 ? 1.45 : 1.0;
    kmDum.position.set(kh.x, 1.55 * taller, kh.z);
    kmDum.rotation.set(0, kh.rotY, 0);
    kmDum.scale.set(1, taller, 1);
    kmDum.updateMatrix();
    kmHouseBodies.setMatrixAt(idx, kmDum.matrix);
    kmClr.setHex(kh.col);
    kmHouseBodies.setColorAt(idx, kmClr);
    kmDum.position.set(kh.x, 3.1 * taller + 0.16, kh.z);
    kmDum.scale.set(1, 1, 1);
    kmDum.updateMatrix();
    kmHouseRoofs.setMatrixAt(idx, kmDum.matrix);
  });
  kmHouseBodies.computeBoundingSphere();
  kmHouseRoofs.computeBoundingSphere();
  if (kmHouseBodies.instanceColor) kmHouseBodies.instanceColor.needsUpdate = true;
  root.add(kmHouseBodies, kmHouseRoofs);

  // =========================================================================
  // 1g. PIPRAICH RD LEFT CORNER (~500m): GUPTA JAN SEVA KENDRA (गुप्ता जनसेवा केन्द्र)
  //     Large 2-floor corner house with ground-floor 1-room CSC/online service shop!
  // =========================================================================
  const guptaGroup = new THREE.Group();
  guptaGroup.position.set(GUPTA_X, 0, GUPTA_Z);
  guptaGroup.rotation.y = pipTheta + Math.PI / 2; // Front (+Z) faces perpendicular onto Pipraich Road!

  const gApron = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 0.14, 10.6),
    new THREE.MeshStandardMaterial({ map: tex.paverMap, color: 0xe6dcc8, roughness: 0.86 })
  );
  gApron.position.set(0, 0.07, 0.6);
  gApron.receiveShadow = true;
  guptaGroup.add(gApron);

  const gWallMat = makePlasterMat(0xf5ead6, tex.plasterBump, 0.84);
  const gAccentMat = makePlasterMat(0x1d4ed8, tex.plasterBump, 0.72);
  const gWinMat = makeWindowMat();
  const gPlinth = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.36, 8.2), concreteMat);
  gPlinth.position.y = 0.18;
  guptaGroup.add(gPlinth);
  const gMain = new THREE.Mesh(new THREE.BoxGeometry(9.2, 6.8, 7.6), gWallMat);
  gMain.position.set(0, 3.76, -0.2);
  gMain.castShadow = true;
  guptaGroup.add(gMain);
  const gFloorBand = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.28, 8.2), gAccentMat);
  gFloorBand.position.set(0, 3.68, 0.0);
  guptaGroup.add(gFloorBand);
  const gRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.34, 8.2), concreteMat);
  gRoof.position.set(0, 7.3, -0.2);
  guptaGroup.add(gRoof);
  const gParapet = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.65, 8.1), gAccentMat);
  gParapet.position.set(0, 7.72, -0.2);
  guptaGroup.add(gParapet);
  const gTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 1.25, 10),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
  );
  gTank.position.set(-2.6, 8.55, -1.8);
  guptaGroup.add(gTank);

  // Ground-floor 1-room shopfront bay: Gupta Jan Seva Kendra (open interior, glowing monitor desk, rolled shutter)
  const gShopRecess = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.55, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xfff8e1, emissive: 0xfde68a, emissiveIntensity: 0.38, roughness: 0.7 })
  );
  gShopRecess.position.set(2.05, 1.65, 3.62);
  guptaGroup.add(gShopRecess);
  const gShutter = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 0.42, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.48, metalness: 0.68 })
  );
  gShutter.position.set(2.05, 2.86, 3.66);
  guptaGroup.add(gShutter);
  const gCounter = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.88, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 })
  );
  gCounter.position.set(2.05, 0.82, 3.85);
  guptaGroup.add(gCounter);
  const gMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.48, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.9, roughness: 0.25 })
  );
  gMonitor.position.set(2.05, 1.52, 3.82);
  guptaGroup.add(gMonitor);
  const gBench = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.42, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
  );
  gBench.position.set(-2.2, 0.35, 4.35);
  guptaGroup.add(gBench);
  // Residential home door & barred window beside the shop room
  const gDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 2.25, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 })
  );
  gDoor.position.set(-2.3, 1.5, 3.62);
  guptaGroup.add(gDoor);
  // Upper-floor balcony railing + door + symmetric barred glowing windows
  const gBalc = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.22, 1.45), concreteMat);
  gBalc.position.set(0, 3.84, 4.2);
  guptaGroup.add(gBalc);
  const gRailTop = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.08, 0.08), darkMetalMat);
  gRailTop.position.set(0, 4.88, 4.86);
  guptaGroup.add(gRailTop);
  for (let rx = -4.5; rx <= 4.5; rx += 0.5) {
    const pick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.98, 6), darkMetalMat);
    pick.position.set(rx, 4.38, 4.86);
    guptaGroup.add(pick);
  }
  const gUpDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 2.1, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.68 })
  );
  gUpDoor.position.set(0, 4.98, 3.62);
  guptaGroup.add(gUpDoor);
  [-2.6, 2.6].forEach((wx) => {
    const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.32, 0.16), gWinMat);
    wPane.position.set(wx, 5.45, 3.62);
    guptaGroup.add(wPane);
  });
  // Bold Hindi signboard above the shopfront
  const gSignSpec = trackSign(
    createSignTexture(
      {
        width: 960,
        height: 200,
        bg: '#1e3a8a',
        border: '#facc15',
        accentStripe: '#ea580c',
        title: 'गुप्ता जनसेवा केन्द्र',
        subtitle: 'GUPTA JAN SEVA KENDRA · CSC व ऑनलाइन सेवा',
        titleColor: '#fef08a',
        subtitleColor: '#dbeafe',
        fontSize: 72,
        subFontSize: 26,
      },
      maxAnisotropy
    )
  );
  const gSignMesh = makeSignMesh(gSignSpec, 6.4, 1.12);
  gSignMesh.position.set(0, 4.34, 4.94);
  guptaGroup.add(gSignMesh);
  const gLight = new THREE.PointLight(0xffefc2, 0, 26, 1.4);
  gLight.position.set(1.8, 3.2, 5.4);
  guptaGroup.add(gLight);
  eveningLights.push(gLight);
  root.add(guptaGroup);

  // Connector bending RIGHT past the Community Toilet: (0, -528) -> (INNER_VILLAGE_X, -544)
  const connLen = Math.hypot(INNER_VILLAGE_X, 16);
  const connMap = tex.villageRoadMap.clone();
  connMap.needsUpdate = true;
  connMap.repeat.set(1, 3);
  const connRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(VILLAGE_ROAD_HALF_WIDTH * 2, connLen),
    new THREE.MeshStandardMaterial({
      map: connMap,
      bumpMap: tex.villageRoadBump,
      bumpScale: 0.04,
      color: 0xffffff,
      roughness: 0.9,
    })
  );
  connRoad.rotation.x = -Math.PI / 2;
  connRoad.rotation.z = -Math.PI / 4;
  connRoad.position.set(INNER_VILLAGE_X / 2, 0.037, PIPRAICH_FORK_Z - 8);
  connRoad.receiveShadow = true;
  root.add(connRoad);

  // Inner Koni Village Road running straight North on the RIGHT of Community Toilet (x=+16) to the Pond south ring road
  const innerLen = 208.0;
  const innerRoadMap = tex.villageRoadMap.clone();
  innerRoadMap.needsUpdate = true;
  innerRoadMap.repeat.set(1, 22);
  const innerRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(VILLAGE_ROAD_HALF_WIDTH * 2, innerLen),
    new THREE.MeshStandardMaterial({
      map: innerRoadMap,
      bumpMap: tex.villageRoadBump,
      bumpScale: 0.04,
      color: 0xffffff,
      roughness: 0.9,
    })
  );
  innerRoad.rotation.x = -Math.PI / 2;
  innerRoad.position.set(INNER_VILLAGE_X, 0.039, -544.0 - innerLen / 2);
  innerRoad.receiveShadow = true;
  root.add(innerRoad);

  // East Branch Road off Panchayat Bhawan (SHARMA_ROAD_Z = -690) -> CEMENT-BRICK (सीमेंट ईंट / इंटरलॉकिंग) ROAD
  const eastRoadMap = tex.cementBrickRoadMap.clone();
  eastRoadMap.needsUpdate = true;
  eastRoadMap.repeat.set(1, 22);
  eastRoadMap.rotation = Math.PI / 2;
  eastRoadMap.center.set(0.5, 0.5);
  const sharmaEastRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(92, 6.0),
    new THREE.MeshStandardMaterial({
      map: eastRoadMap,
      bumpMap: tex.villageRoadBump,
      bumpScale: 0.05,
      color: 0xf4eee6,
      roughness: 0.88,
    })
  );
  sharmaEastRoad.rotation.x = -Math.PI / 2;
  sharmaEastRoad.position.set(INNER_VILLAGE_X + 46, 0.04, SHARMA_ROAD_Z);
  sharmaEastRoad.receiveShadow = true;
  root.add(sharmaEastRoad);

  // Narrow concrete drain (पतली नाली) along LEFT (North, -Z) edge of cement-brick road from Panchayat to Sharma Niwas
  const eDrainXStart = INNER_VILLAGE_X + 2.8;
  const eDrainXEnd = 104.0;
  const eDrainLen = eDrainXEnd - eDrainXStart;
  const eDrainMidX = (eDrainXStart + eDrainXEnd) / 2;
  const eDrainZ = SHARMA_ROAD_Z - 3.35;
  const drainWallMatShared = new THREE.MeshStandardMaterial({ color: 0xb6b0a4, roughness: 0.9 });
  const drainWaterMatShared = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.14,
    metalness: 0.42,
    emissive: 0x083344,
    emissiveIntensity: 0.25,
  });
  const eDrainWallN = new THREE.Mesh(new THREE.BoxGeometry(eDrainLen, 0.28, 0.16), drainWallMatShared);
  eDrainWallN.position.set(eDrainMidX, 0.14, eDrainZ - 0.34);
  const eDrainWallS = new THREE.Mesh(new THREE.BoxGeometry(eDrainLen, 0.28, 0.16), drainWallMatShared);
  eDrainWallS.position.set(eDrainMidX, 0.14, eDrainZ + 0.34);
  const eDrainWater = new THREE.Mesh(new THREE.BoxGeometry(eDrainLen - 0.2, 0.1, 0.56), drainWaterMatShared);
  eDrainWater.position.set(eDrainMidX, 0.11, eDrainZ);
  root.add(eDrainWallN, eDrainWallS, eDrainWater);
  // Flat concrete culvert slabs across north drain at key house approaches
  [28, 43, 58, 72, 84].forEach((cx) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.0), concreteMat);
    slab.position.set(cx, 0.26, eDrainZ);
    root.add(slab);
  });

  // South Alley (गली दक्षिण दिशा को) at x = SHARMA_GALI_X = 72 — CEMENT-BRICK pavers continuing to Sharma Niwas
  const galiLen = 54.0;
  const galiMap = tex.cementBrickRoadMap.clone();
  galiMap.needsUpdate = true;
  galiMap.repeat.set(1, 13);
  const sharmaGali = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, galiLen),
    new THREE.MeshStandardMaterial({
      map: galiMap,
      bumpMap: tex.villageRoadBump,
      bumpScale: 0.05,
      color: 0xf4eee6,
      roughness: 0.88,
    })
  );
  sharmaGali.rotation.x = -Math.PI / 2;
  sharmaGali.position.set(SHARMA_GALI_X, 0.039, SHARMA_ROAD_Z + galiLen / 2);
  sharmaGali.receiveShadow = true;
  root.add(sharmaGali);

  // Matched tarmac/paver joint hubs so Y-fork, elbow & East junction blend smoothly
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x4b4642,
    bumpMap: tex.villageRoadBump,
    bumpScale: 0.03,
    roughness: 0.91,
  });
  const brickHubMat = new THREE.MeshStandardMaterial({
    color: 0x9b8c82,
    bumpMap: tex.villageRoadBump,
    bumpScale: 0.04,
    roughness: 0.88,
  });
  const elbowShoulderMat = new THREE.MeshStandardMaterial({
    color: 0x7e664b,
    roughness: 0.97,
  });
  [
    [0, PIPRAICH_FORK_Z, VILLAGE_ROAD_HALF_WIDTH - 0.12, false],
    [INNER_VILLAGE_X, -544.0, VILLAGE_ROAD_HALF_WIDTH - 0.12, false],
    [SHARMA_GALI_X, SHARMA_ROAD_Z, 2.85, true],
  ].forEach(([hx, hz, hr, isBrick]) => {
    const rad = hr as number;
    const sh = new THREE.Mesh(new THREE.CircleGeometry(rad + 0.18, 20), elbowShoulderMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(hx as number, 0.033, hz as number);
    sh.receiveShadow = true;
    root.add(sh);
    const hub = new THREE.Mesh(new THREE.CircleGeometry(rad, 20), isBrick ? brickHubMat : hubMat);
    hub.rotation.x = -Math.PI / 2;
    hub.position.set(hx as number, 0.042, hz as number);
    hub.receiveShadow = true;
    root.add(hub);
  });

  // Directional fork sign before the Y-split (pole behind board so text never clips)
  const forkSignPost = new THREE.Group();
  forkSignPost.position.set(-5.4, 0, PIPRAICH_FORK_Z + 3.8);
  forkSignPost.rotation.y = 0.22;
  const fsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.0, 8), darkMetalMat);
  fsPole.position.set(0, 1.5, -0.16);
  forkSignPost.add(fsPole);
  const fsSpec = trackSign(
    createSignTexture(
      {
        bg: '#065f46',
        border: '#fef08a',
        title: '← पिपराइच मार्ग',
        subtitle: 'कोनी गांव (15-15 घर) →',
        fontSize: 44,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const fsMesh = makeSignMesh(fsSpec, 3.9, 1.15);
  fsMesh.position.y = 2.75;
  forkSignPost.add(fsMesh);
  root.add(forkSignPost);

  // Small signpost at Panchayat East turn pointing to Sharma Niwas
  const snDirPost = new THREE.Group();
  snDirPost.position.set(20.6, 0, SHARMA_ROAD_Z - 4.4);
  snDirPost.rotation.y = -0.35;
  const sndPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.7, 8), darkMetalMat);
  sndPole.position.set(0, 1.35, -0.14);
  snDirPost.add(sndPole);
  const sndSpec = trackSign(
    createSignTexture(
      {
        bg: '#7f1d1d',
        border: '#fde047',
        title: 'शर्मा निवास (2 फ्लोर) →',
        subtitle: '10 छोटे घर · दक्षिण गली',
        fontSize: 40,
        subFontSize: 21,
      },
      maxAnisotropy
    )
  );
  const sndMesh = makeSignMesh(sndSpec, 3.6, 1.05);
  sndMesh.position.y = 2.55;
  snDirPost.add(sndMesh);
  root.add(snDirPost);

  // Stone walkway across highway to Temple Complex
  const templeWalk = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 11),
    new THREE.MeshStandardMaterial({ map: tex.paverMap, color: 0xffffff, roughness: 0.88 })
  );
  templeWalk.rotation.x = -Math.PI / 2;
  templeWalk.position.set(0, 0.04, 10.5);
  templeWalk.receiveShadow = true;
  root.add(templeWalk);

  // Highway Directional Signboard at Koni Tiraha (elevated cleanly east of tin-roof chai shop so it never blocks it)
  const hwyGantry = new THREE.Group();
  hwyGantry.position.set(14.5, 0, -6.2);
  [-1.95, 1.95].forEach((px) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 5.7, 8), darkMetalMat);
    pole.position.set(px, 2.85, -0.18);
    pole.castShadow = true;
    hwyGantry.add(pole);
  });
  const hwySignSpec = trackSign(createHighwaySignTexture(maxAnisotropy));
  const hwySignBoard = makeSignMesh(hwySignSpec, 4.7, 1.65);
  hwySignBoard.position.set(0, 5.05, 0);
  hwySignBoard.castShadow = true;
  hwyGantry.add(hwySignBoard);
  hwyGantry.rotation.y = -0.16;
  root.add(hwyGantry);

  // =========================================================================
  // 1B. HIGHWAY ROADSIDE STALLS: चाय, समोसा, पान भंडार, फल की दुकान (BOTH sides!)
  // =========================================================================
  const addHighwayStall = (
    x: number,
    z: number,
    rotY: number,
    title: string,
    subtitle: string,
    bg: string,
    border: string,
    awningColor: number,
    stallKind: 'chai' | 'samosa' | 'paan' | 'fruit'
  ) => {
    const st = new THREE.Group();
    st.position.set(x, 0, z);
    st.rotation.y = rotY;

    const wallCol =
      stallKind === 'chai'
        ? 0xd9a86c
        : stallKind === 'samosa'
        ? 0xd69678
        : stallKind === 'fruit'
        ? 0xd9b382
        : 0x7cb38e;
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.8, 3.0), makePlasterMat(wallCol, tex.plasterBump));
    base.position.y = 1.4;
    base.castShadow = true;
    st.add(base);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.85, 0.9), woodMat);
    counter.position.set(0, 0.45, 1.55);
    st.add(counter);

    if (stallKind === 'samosa') {
      const tray = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.52, 0.58),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.2, transparent: true, opacity: 0.72 })
      );
      tray.position.set(0, 1.15, 1.55);
      st.add(tray);
    } else if (stallKind === 'chai') {
      const kettle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.28, 0.42, 10),
        new THREE.MeshStandardMaterial({ color: 0xb4bcc4, roughness: 0.25, metalness: 0.82 })
      );
      kettle.position.set(-0.5, 1.1, 1.55);
      st.add(kettle);
    } else if (stallKind === 'fruit') {
      const fruitColors = [0xf97316, 0xef4444, 0xfacc15, 0x22c55e];
      fruitColors.forEach((fc, idx) => {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.62), woodMat);
        crate.position.set(-1.26 + idx * 0.84, 1.0, 1.55);
        st.add(crate);
        const mound = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 10, 8),
          new THREE.MeshStandardMaterial({ color: fc, roughness: 0.55 })
        );
        mound.scale.set(1.15, 0.65, 0.9);
        mound.position.set(-1.26 + idx * 0.84, 1.18, 1.55);
        st.add(mound);
      });
    }

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.14, 1.9),
      new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.72 })
    );
    awning.position.set(0, 2.75, 1.55);
    awning.rotation.x = 0.22;
    st.add(awning);

    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.45), woodMat);
    bench.position.set(0, 0.42, 2.55);
    st.add(bench);

    const spec = trackSign(
      createSignTexture({ bg, border, title, subtitle, fontSize: 54, subFontSize: 22 }, maxAnisotropy)
    );
    const sm = makeSignMesh(spec, 4.4, 1.1);
    sm.position.set(0, 3.25, 1.52);
    st.add(sm);
    root.add(st);
  };

  // West (Gorakhpur side) of Tiraha
  addHighwayStall(-14.5, -9.5, 0, 'चाय की दुकान', 'गरम चाय · CHAI STALL', '#78350f', '#fde68a', 0xb45309, 'chai');
  addHighwayStall(-21.5, -9.5, 0, 'समोसा भण्डार', 'गरम समोसा · नाश्ता', '#991b1b', '#fecaca', 0xdc2626, 'samosa');
  addHighwayStall(-28.5, -9.5, 0, 'फल की दुकान', 'ताज़ा फल · FRUIT STALL', '#15803d', '#fde047', 0xea580c, 'fruit');
  addHighwayStall(-16.5, 9.2, Math.PI, 'समोसा · चाय', 'नाश्ता एवं चाय', '#9a3412', '#fde68a', 0xea580c, 'samosa');
  addHighwayStall(-23.5, 9.2, Math.PI, 'फल भंडार', 'सेब · केला · आम', '#047857', '#fef08a', 0x16a34a, 'fruit');
  // East (Kasia side) of Tiraha
  addHighwayStall(14.5, -9.5, 0, 'पान भंडार', 'बनारसी पान · कोल्ड ड्रिंक', '#14532d', '#86efac', 0x15803d, 'paan');
  addHighwayStall(21.5, -9.5, 0, 'चाय समोसा', 'CHAI & SAMOSA POINT', '#7c2d12', '#fcd34d', 0xc2410c, 'chai');
  addHighwayStall(28.5, -9.5, 0, 'फल की दुकान', 'ताज़ा फल · FRUIT STALL', '#166534', '#fde047', 0xd97706, 'fruit');
  addHighwayStall(16.5, 9.2, Math.PI, 'पान भंडार', 'चाय एवं पान भंडार', '#166534', '#fde047', 0x16a34a, 'paan');
  addHighwayStall(23.5, 9.2, Math.PI, 'फल भंडार', 'सेब · केला · संतरा', '#9a3412', '#fde047', 0xf59e0b, 'fruit');

  // =========================================================================
  // 1b. WEST HIGHWAY (GORAKHPUR): BIG RIVER/CANAL BRIDGE (गोरखपुर बड़ा पुल)
  // =========================================================================
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(BRIDGE_X, 0, HIGHWAY_Z);

  // Flowing blue-teal canal/river running North–South beneath the bridge
  const riverWater = new THREE.Mesh(
    new THREE.PlaneGeometry(28.0, 260.0),
    new THREE.MeshStandardMaterial({
      color: 0x0c7490,
      roughness: 0.14,
      metalness: 0.45,
      emissive: 0x063547,
      emissiveIntensity: 0.28,
    })
  );
  riverWater.rotation.x = -Math.PI / 2;
  riverWater.position.set(0, 0.015, 0);
  bridgeGroup.add(riverWater);

  // Muddy/sandy canal embankment strips (split North & South so they never cross the bridge road deck!)
  const bankMat = new THREE.MeshStandardMaterial({ color: 0x8a704c, roughness: 0.96 });
  [-15.2, 15.2].forEach((bx) => {
    [-68.3, 68.3].forEach((bz) => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 123.4), bankMat);
      bank.position.set(bx, 0.02, bz);
      bank.receiveShadow = true;
      bridgeGroup.add(bank);
    });
  });

  // Wide concrete highway bridge deck (slightly elevated cleanly at y=0.055 so player walks smoothly onto it)
  const brLen = 44.0;
  const brDeck = new THREE.Mesh(
    new THREE.BoxGeometry(brLen, 0.26, 12.6),
    concreteMat
  );
  brDeck.position.set(0, -0.06, 0);
  brDeck.receiveShadow = true;
  bridgeGroup.add(brDeck);

  // Seamless asphalt approach ramps joining main highway cleanly onto both ends of the bridge
  const rampLen = 4.5;
  const rampAsphMap = tex.asphaltMap.clone();
  rampAsphMap.needsUpdate = true;
  rampAsphMap.repeat.set(1, 0.3);
  rampAsphMap.rotation = Math.PI / 2;
  rampAsphMap.center.set(0.5, 0.5);
  const rampMat = new THREE.MeshStandardMaterial({
    map: rampAsphMap,
    bumpMap: tex.asphaltBump,
    bumpScale: 0.04,
    roughness: 0.88,
  });
  [-1, 1].forEach((side) => {
    const rampPivot = new THREE.Group();
    rampPivot.position.set(side * (brLen / 2 + rampLen / 2), 0.054, 0);
    rampPivot.rotation.z = side * -Math.atan2(0.044, rampLen);
    const rampSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(rampLen + 0.08, HIGHWAY_HALF_WIDTH * 2),
      rampMat
    );
    rampSurface.rotation.x = -Math.PI / 2;
    rampSurface.receiveShadow = true;
    rampPivot.add(rampSurface);
    bridgeGroup.add(rampPivot);
  });

  // Asphalt top lane across bridge
  const brAsphMap = tex.asphaltMap.clone();
  brAsphMap.needsUpdate = true;
  brAsphMap.repeat.set(1, 3);
  brAsphMap.rotation = Math.PI / 2;
  brAsphMap.center.set(0.5, 0.5);
  const brRoadTop = new THREE.Mesh(
    new THREE.PlaneGeometry(brLen, HIGHWAY_HALF_WIDTH * 2),
    new THREE.MeshStandardMaterial({ map: brAsphMap, bumpMap: tex.asphaltBump, bumpScale: 0.04, roughness: 0.88 })
  );
  brRoadTop.rotation.x = -Math.PI / 2;
  brRoadTop.position.set(0, 0.075, 0);
  brRoadTop.receiveShadow = true;
  bridgeGroup.add(brRoadTop);

  // Concrete bridge side parapets + orange-white highway guardrail chevrons + bridge lamps
  const brRailWhite = new THREE.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.78 });
  const brRailOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 });
  [-6.05, 6.05].forEach((rz) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(brLen, 0.48, 0.58), concreteMat);
    curb.position.set(0, 0.28, rz);
    curb.castShadow = true;
    bridgeGroup.add(curb);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(brLen, 0.16, 0.24), brRailWhite);
    railTop.position.set(0, 1.32, rz);
    bridgeGroup.add(railTop);
    const railMid = new THREE.Mesh(new THREE.BoxGeometry(brLen, 0.12, 0.18), brRailOrange);
    railMid.position.set(0, 0.92, rz);
    bridgeGroup.add(railMid);
    for (let px = -21; px <= 21; px += 3.5) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 1.12, 0.34),
        Math.abs(px) === 21 ? brRailOrange : brRailWhite
      );
      post.position.set(px, 0.86, rz);
      post.castShadow = true;
      bridgeGroup.add(post);
    }
    // Bridge streetlamp poles
    [-14, 0, 14].forEach((lx) => {
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 7), darkMetalMat);
      lp.position.set(lx, 2.75, rz);
      bridgeGroup.add(lp);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.1), darkMetalMat);
      arm.position.set(lx, 5.3, rz + (rz > 0 ? -0.5 : 0.5));
      bridgeGroup.add(arm);
      const bBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), makeBulbMat());
      bBulb.position.set(lx, 5.18, rz + (rz > 0 ? -1.0 : 1.0));
      bridgeGroup.add(bBulb);
    });
  });

  // Prominent highway bridge welcome signboard on east approach facing Tiraha (+X)
  const brSignSpec = trackSign(
    createSignTexture(
      {
        bg: '#0f5c3e',
        border: '#f8fafc',
        title: 'गोरखपुर बड़ा पुल (500 मी.)',
        subtitle: 'GORAKHPUR HIGHWAY BRIDGE',
        fontSize: 42,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const brSignMesh = makeSignMesh(brSignSpec, 5.4, 1.32);
  brSignMesh.position.set(17.8, 3.65, -6.2);
  brSignMesh.rotation.y = Math.PI / 2 - 0.14;
  bridgeGroup.add(brSignMesh);
  const brSignPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.5, 8), darkMetalMat);
  brSignPole.position.set(17.55, 1.75, -6.26);
  bridgeGroup.add(brSignPole);

  const brLight = new THREE.PointLight(0xffe0a3, 0, 28, 1.5);
  brLight.position.set(0, 6.0, 0);
  bridgeGroup.add(brLight);
  eveningLights.push(brLight);
  root.add(bridgeGroup);

  // =========================================================================
  // 1b2. PAST BRIDGE LEFT (SOUTH): CEMENT-BRICK PATH, SEATED BHOLENATH STATUE,
  //      OPEN FIELD & SHAMSHAN GHAR PAVILION WITH SEATING BENCHES
  // =========================================================================
  const riverComplex = new THREE.Group();

  // Cement-brick path turning left (South) right after crossing the bridge Westward
  const riverBrickMap = tex.cementBrickRoadMap.clone();
  riverBrickMap.needsUpdate = true;
  riverBrickMap.repeat.set(1, 11);
  const riverBrickPath = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 44.0),
    new THREE.MeshStandardMaterial({ map: riverBrickMap, color: 0xffffff, roughness: 0.88 })
  );
  riverBrickPath.rotation.x = -Math.PI / 2;
  riverBrickPath.position.set(-114.5, 0.035, 27.4);
  riverBrickPath.receiveShadow = true;
  riverComplex.add(riverBrickPath);

  // Short brick spur East leading straight to Bholenath Ghat
  const ghatSpurMap = tex.cementBrickRoadMap.clone();
  ghatSpurMap.needsUpdate = true;
  ghatSpurMap.repeat.set(2, 1);
  const ghatSpur = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 5.2),
    new THREE.MeshStandardMaterial({ map: ghatSpurMap, color: 0xffffff, roughness: 0.88 })
  );
  ghatSpur.rotation.x = -Math.PI / 2;
  ghatSpur.position.set(-111.0, 0.036, BHOLENATH_Z);
  ghatSpur.receiveShadow = true;
  riverComplex.add(ghatSpur);

  // Open riverside grassy/sandy field ahead along the cement-brick path
  const riverField = new THREE.Mesh(
    new THREE.PlaneGeometry(36.0, 38.0),
    new THREE.MeshStandardMaterial({ color: 0x6b8444, roughness: 0.96 })
  );
  riverField.rotation.x = -Math.PI / 2;
  riverField.position.set(-134.5, 0.015, 29.0);
  riverField.receiveShadow = true;
  riverComplex.add(riverField);

  // Brick path spur West from main brick lane to Shamshan Ghat pavilion
  const shamSpur = new THREE.Mesh(
    new THREE.PlaneGeometry(14.0, 4.2),
    new THREE.MeshStandardMaterial({ map: ghatSpurMap, color: 0xffffff, roughness: 0.88 })
  );
  shamSpur.rotation.x = -Math.PI / 2;
  shamSpur.position.set(-121.0, 0.036, SHAMSHAN_Z);
  shamSpur.receiveShadow = true;
  riverComplex.add(shamSpur);

  // GRAND SEATED BHOLENATH (LORD SHIVA) STATUE beside the river bank
  const shivaGroup = new THREE.Group();
  shivaGroup.position.set(BHOLENATH_X, 0, BHOLENATH_Z);
  // Facing West-Northwest (-X, -Z) toward visitors descending the cement-brick path from the bridge
  shivaGroup.rotation.y = -Math.PI / 2 - 0.32;

  const ghatStone = makePlasterMat(0xdcd1bf, tex.plasterBump, 0.82);
  const ghatTerracotta = makePlasterMat(0xb84a27, tex.plasterBump, 0.84);
  const shivaSkinMat = new THREE.MeshStandardMaterial({
    color: 0x5c8ab0,
    roughness: 0.42,
    metalness: 0.14,
  });
  const tigerSkinMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.82,
  });
  const jataHairMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b18,
    roughness: 0.84,
  });

  // Tiered octagonal/square river ghat base
  const gBase1 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.42, 8.2), ghatStone);
  gBase1.position.y = 0.21;
  gBase1.receiveShadow = true;
  gBase1.castShadow = true;
  shivaGroup.add(gBase1);
  const gBase2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.48, 6.8), ghatTerracotta);
  gBase2.position.y = 0.66;
  gBase2.castShadow = true;
  shivaGroup.add(gBase2);
  // Front & river-side steps
  for (let s = 0; s < 2; s++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 0.65), ghatStone);
    st.position.set(0, 0.11 + s * 0.22, 4.35 - s * 0.55);
    shivaGroup.add(st);
  }
  // Ornate carved lotus pedestal (Padmasana)
  const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.45, 0.62, 16), saffronMat);
  lotusBase.position.y = 1.21;
  lotusBase.castShadow = true;
  shivaGroup.add(lotusBase);
  const lotusRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.18, 8, 18), goldMat);
  lotusRing.rotation.x = Math.PI / 2;
  lotusRing.position.y = 1.5;
  shivaGroup.add(lotusRing);

  // Subtle glowing sacred mandala halo behind Shiva's head
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.075, 10, 28), goldMat);
  halo.position.set(0, 4.35, -0.52);
  shivaGroup.add(halo);

  // Crossed legs in serene meditation (Padmasana) with tiger-skin dhoti
  const dhotiBase = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.58, 0.72, 14), tigerSkinMat);
  dhotiBase.scale.set(1.18, 1.0, 0.92);
  dhotiBase.position.set(0, 1.88, 0.08);
  dhotiBase.castShadow = true;
  shivaGroup.add(dhotiBase);
  [-0.95, 0.95].forEach((kx) => {
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), shivaSkinMat);
    knee.scale.set(1.18, 0.78, 1.1);
    knee.position.set(kx, 1.94, 0.56);
    knee.castShadow = true;
    shivaGroup.add(knee);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.32, 10), shivaSkinMat);
    shin.rotation.z = kx > 0 ? 1.32 : -1.32;
    shin.rotation.y = kx > 0 ? -0.35 : 0.35;
    shin.position.set(kx * 0.55, 1.82, 0.72);
    shivaGroup.add(shin);
  });

  // Broad calm seated torso (Neelkanth blue-stone finish)
  const shivaWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.68, 0.85, 14), shivaSkinMat);
  shivaWaist.scale.set(1.12, 1.0, 0.78);
  shivaWaist.position.set(0, 2.55, 0.0);
  shivaWaist.castShadow = true;
  shivaGroup.add(shivaWaist);
  const shivaChest = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.72, 1.02, 14), shivaSkinMat);
  shivaChest.scale.set(1.16, 1.0, 0.76);
  shivaChest.position.set(0, 3.36, 0.0);
  shivaChest.castShadow = true;
  shivaGroup.add(shivaChest);
  // White sacred thread & coiled serpent (Vasuki) around neck
  const serpent = new THREE.Mesh(
    new THREE.TorusGeometry(0.44, 0.085, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 })
  );
  serpent.rotation.x = Math.PI / 2 - 0.16;
  serpent.position.set(0, 3.84, 0.14);
  shivaGroup.add(serpent);
  const rudraksha = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.055, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.78 })
  );
  rudraksha.rotation.x = Math.PI / 2 - 0.62;
  rudraksha.position.set(0, 3.55, 0.34);
  shivaGroup.add(rudraksha);

  // Relaxed meditative arms resting gracefully toward the knees
  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), shivaSkinMat);
    sh.position.set(side * 1.02, 3.68, 0.02);
    shivaGroup.add(sh);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 1.25, 10), shivaSkinMat);
    upperArm.position.set(side * 1.15, 3.05, 0.12);
    upperArm.rotation.z = side * 0.16;
    upperArm.rotation.x = -0.15;
    upperArm.castShadow = true;
    shivaGroup.add(upperArm);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 1.12, 10), shivaSkinMat);
    forearm.position.set(side * 0.94, 2.34, 0.48);
    forearm.rotation.z = side * -0.58;
    forearm.rotation.x = 0.85;
    shivaGroup.add(forearm);
  });
  // Meditating palms resting in lap
  const hands = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), shivaSkinMat);
  hands.scale.set(1.4, 0.55, 0.9);
  hands.position.set(0, 2.15, 0.76);
  shivaGroup.add(hands);

  // Neck, serene head, tripundra tilak, red third eye, matted jata bun & crescent moon
  const sNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.34, 12), shivaSkinMat);
  sNeck.position.set(0, 3.98, 0.04);
  shivaGroup.add(sNeck);
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), shivaSkinMat);
  sHead.position.set(0, 4.42, 0.06);
  sHead.castShadow = true;
  shivaGroup.add(sHead);
  // Matted hair crown (Jata Mukuta)
  const jataBase = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), jataHairMat);
  jataBase.position.set(0, 4.46, 0.0);
  shivaGroup.add(jataBase);
  const jataBun = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.58, 12), jataHairMat);
  jataBun.position.set(0, 5.04, -0.04);
  shivaGroup.add(jataBun);
  // Golden glowing crescent moon (Chandrama) on Shiva's hair bun
  const moon = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.045, 8, 14, Math.PI * 1.25),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  moon.rotation.z = 0.75;
  moon.position.set(0.24, 5.06, 0.14);
  shivaGroup.add(moon);
  // White Tripundra lines & tiny red third eye facing +Z
  for (let ty = 0; ty < 3; ty++) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.028, 0.03),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    line.position.set(0, 4.54 + ty * 0.055, 0.50);
    shivaGroup.add(line);
  }
  const thirdEye = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.11, 0.035),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  thirdEye.position.set(0, 4.59, 0.508);
  shivaGroup.add(thirdEye);

  // Tall gleaming Golden Trishul (Trident) & Damru standing right beside Bholenath
  const trishulShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 5.1, 8), goldMat);
  trishulShaft.position.set(-1.95, 3.2, 0.55);
  trishulShaft.castShadow = true;
  shivaGroup.add(trishulShaft);
  const trMid = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.72, 6), goldMat);
  trMid.position.set(-1.95, 6.0, 0.55);
  shivaGroup.add(trMid);
  [-0.28, 0.28].forEach((tx) => {
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.62, 6), goldMat);
    prong.position.set(-1.95 + tx, 5.75, 0.55);
    shivaGroup.add(prong);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.06), goldMat);
    bar.position.set(-1.95 + tx * 0.5, 5.45, 0.55);
    shivaGroup.add(bar);
  });
  const damru = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.06, 0.28, 8), woodMat);
  damru.rotation.z = Math.PI / 2;
  damru.position.set(-1.95, 4.95, 0.55);
  shivaGroup.add(damru);

  // Flanking corner lamps & brass diyas on the ghat platform
  [
    [-3.5, 3.5],
    [3.5, 3.5],
    [-3.5, -3.5],
    [3.5, -3.5],
  ].forEach(([dx, dz]) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.36), ghatTerracotta);
    pillar.position.set(dx, 0.9, dz);
    shivaGroup.add(pillar);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), makeBulbMat());
    cap.position.set(dx, 1.5, dz);
    shivaGroup.add(cap);
  });

  // Hindi nameplate facing the cement-brick path
  const shivaSign = trackSign(
    createSignTexture(
      {
        width: 768,
        height: 176,
        bg: '#0c4a6e',
        border: '#facc15',
        accentStripe: '#ea580c',
        title: 'भोलेनाथ जी प्रतिमा · नदी घाट',
        subtitle: 'BHOLENATH STATUE · RIVER BANK',
        titleColor: '#fef08a',
        subtitleColor: '#e0f2fe',
        fontSize: 52,
        subFontSize: 24,
      },
      maxAnisotropy
    )
  );
  const shivaSignMesh = makeSignMesh(shivaSign, 4.8, 1.05);
  shivaSignMesh.position.set(0, 1.0, 4.18);
  shivaGroup.add(shivaSignMesh);

  const shivaLight = new THREE.PointLight(0xffd27f, 0, 26, 1.5);
  shivaLight.position.set(0, 5.2, 4.2);
  shivaGroup.add(shivaLight);
  eveningLights.push(shivaLight);
  riverComplex.add(shivaGroup);

  // =========================================================================
  // 1b3. GORAKHPUR RD LEFT JUST BEFORE RIVER (x=-51, z=15): SMALL EAST-FACING
  //      HANUMAN JI STATUE, SADHU BABA THATCHED HUT (कुटी) & FLOWERING TREES
  // =========================================================================
  const hanumanComplex = new THREE.Group();
  hanumanComplex.position.set(HANUMAN_X, 0, HANUMAN_Z);
  hanumanComplex.rotation.y = -Math.PI / 2; // Facing East (+X) with Sadhu Baba hut behind to the West (-X)!

  // Short brick walkway connecting North from East-facing front courtyard up to Gorakhpur highway
  const hPath = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 10.6),
    new THREE.MeshStandardMaterial({ map: tex.cementBrickRoadMap, color: 0xffffff, roughness: 0.9 })
  );
  hPath.rotation.x = -Math.PI / 2;
  hPath.rotation.z = Math.PI / 2;
  hPath.position.set(-4.3, 0.032, -4.4);
  hPath.receiveShadow = true;
  hanumanComplex.add(hPath);

  // Smaller humble Hanuman Ji shrine ("छोटे से हनुमान जी की मूर्ति") facing East (+X)
  const hShrine = new THREE.Group();
  hShrine.rotation.y = Math.PI;
  hShrine.scale.setScalar(0.78);
  const hBase1 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.44, 4.8), concreteMat);
  hBase1.position.y = 0.22;
  hBase1.receiveShadow = true;
  hBase1.castShadow = true;
  hShrine.add(hBase1);
  const hBase2 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.42, 3.6), saffronMat);
  hBase2.position.y = 0.65;
  hShrine.add(hBase2);
  // Decorative low arched shrine backdrop (fixed semicircle spanning -X..+X upward!)
  const hBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 0.34), creamMat);
  hBack.position.set(0, 2.65, -1.25);
  hBack.castShadow = true;
  hShrine.add(hBack);
  const hArchTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.7, 1.7, 0.36, 20, 1, false, Math.PI / 2, Math.PI),
    saffronMat
  );
  hArchTop.rotation.x = Math.PI / 2;
  hArchTop.position.set(0, 4.45, -1.25);
  hShrine.add(hArchTop);
  const hArchBorder = new THREE.Mesh(
    new THREE.TorusGeometry(1.7, 0.09, 8, 24, Math.PI),
    goldMat
  );
  hArchBorder.position.set(0, 4.45, -1.07);
  hShrine.add(hArchBorder);
  // Flanking small arched pilasters on shrine backdrop
  [-1.65, 1.65].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.65, 8), saffronMat);
    pil.position.set(px, 2.68, -1.12);
    hShrine.add(pil);
  });
  // Triangular saffron temple flag (ध्वजा)
  const hPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.35, 6), goldMat);
  hPole.position.set(0, 6.65, -1.22);
  hShrine.add(hPole);
  const hFlag = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 3), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.7 }));
  hFlag.rotation.z = -Math.PI / 2;
  hFlag.position.set(0.36, 7.05, -1.22);
  hShrine.add(hFlag);
  flags.push(hFlag);

  // Standing vermilion-orange Lord Hanuman Ji statue holding Golden Gada & Sanjeevani hill
  const sindoorMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48, metalness: 0.08 });
  const hDhoti = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.92, 12), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 }));
  hDhoti.position.set(0, 1.65, 0.05);
  hShrine.add(hDhoti);
  [-0.24, 0.24].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 1.0, 10), sindoorMat);
    leg.position.set(lx, 1.28, 0.05);
    hShrine.add(leg);
  });
  const hTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.44, 1.15, 12), sindoorMat);
  hTorso.scale.set(1.18, 1.0, 0.78);
  hTorso.position.set(0, 2.55, 0.05);
  hTorso.castShadow = true;
  hShrine.add(hTorso);
  const hGarland = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.075, 8, 16), new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.6 }));
  hGarland.rotation.x = Math.PI / 2 - 0.55;
  hGarland.position.set(0, 2.75, 0.28);
  hShrine.add(hGarland);
  const hHead = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), sindoorMat);
  hHead.position.set(0, 3.45, 0.06);
  hHead.castShadow = true;
  hShrine.add(hHead);
  const hCrown = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.58, 8), goldMat);
  hCrown.position.set(0, 3.92, 0.04);
  hShrine.add(hCrown);
  // Right arm holding tall golden Gada (mace)
  const hArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.12, 8), sindoorMat);
  hArmR.position.set(-0.78, 2.75, 0.12);
  hArmR.rotation.z = 0.28;
  hShrine.add(hArmR);
  const gadaShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 2.35, 8), goldMat);
  gadaShaft.position.set(-1.02, 2.25, 0.28);
  hShrine.add(gadaShaft);
  const gadaHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), goldMat);
  gadaHead.scale.set(1.0, 1.25, 1.0);
  gadaHead.position.set(-1.02, 3.45, 0.28);
  hShrine.add(gadaHead);
  // Left raised arm holding small green Sanjeevani mountain
  const hArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.05, 8), sindoorMat);
  hArmL.position.set(0.75, 3.25, 0.15);
  hArmL.rotation.z = -0.52;
  hShrine.add(hArmL);
  const sanjeevani = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.55, 7), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 }));
  sanjeevani.position.set(1.08, 3.92, 0.18);
  hShrine.add(sanjeevani);

  const hSignSpec = trackSign(
    createSignTexture(
      {
        width: 768,
        height: 168,
        bg: '#7c2d12',
        border: '#facc15',
        accentStripe: '#ea580c',
        title: 'हनुमान जी · साधु बाबा कुटी',
        subtitle: 'HANUMAN JI STATUE & ASHRAM',
        titleColor: '#fef08a',
        subtitleColor: '#fed7aa',
        fontSize: 52,
        subFontSize: 24,
      },
      maxAnisotropy
    )
  );
  const hSignMesh = makeSignMesh(hSignSpec, 4.4, 0.96);
  hSignMesh.position.set(0, 0.92, 2.38);
  hShrine.add(hSignMesh);
  const hLight = new THREE.PointLight(0xffb347, 0, 22, 1.5);
  hLight.position.set(0, 3.4, 2.8);
  hShrine.add(hLight);
  eveningLights.push(hLight);
  hanumanComplex.add(hShrine);

  // Sadhu Baba's Thatched Mud Hut ("पीछे झोपड़ी जिसमें एक साधु बाबा रहते हैं")
  const sadhuHut = new THREE.Group();
  sadhuHut.position.set(0, 0, 6.4);
  const shWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.55, 4.4), makePlasterMat(0xc49a6c, tex.plasterBump, 0.96));
  shWall.position.y = 1.28;
  shWall.castShadow = true;
  sadhuHut.add(shWall);
  const shRoof = new THREE.Mesh(
    new THREE.ConeGeometry(4.2, 2.15, 4),
    new THREE.MeshStandardMaterial({ color: 0xc29843, roughness: 0.98, flatShading: true })
  );
  shRoof.rotation.y = Math.PI / 4;
  shRoof.position.y = 3.5;
  shRoof.castShadow = true;
  sadhuHut.add(shRoof);
  const shDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.75, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 })
  );
  shDoor.position.set(0, 0.92, -2.22);
  sadhuHut.add(shDoor);
  // Seated saffron-robed Sadhu Baba meditating right outside the hut on a wooden mat
  const baba = new THREE.Group();
  baba.position.set(2.05, 0, -2.55);
  const mat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.98), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 }));
  mat.position.y = 0.04;
  baba.add(mat);
  const bLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.3, 10), saffronMat);
  bLegs.position.y = 0.2;
  baba.add(bLegs);
  const bTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.66, 10), saffronMat);
  bTorso.position.y = 0.62;
  baba.add(bTorso);
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), new THREE.MeshStandardMaterial({ color: 0xb07d52, roughness: 0.72 }));
  bHead.position.y = 1.1;
  baba.add(bHead);
  const bBeard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.88 }));
  bBeard.rotation.x = Math.PI;
  bBeard.position.set(0, 0.94, -0.15);
  baba.add(bBeard);
  sadhuHut.add(baba);
  hanumanComplex.add(sadhuHut);

  // Lush Colorful Flowering Trees ("अगल बगल फूल की पेड़") flanking Hanuman Ji & Sadhu Baba kuti
  const flowerColors = [0xf43f5e, 0xfacc15, 0xf97316, 0xec4899];
  const blossomOffsets: [number, number, number, number][] = [
    [-1.15, 3.85, -1.0, 0.36],
    [1.1, 4.05, -0.95, 0.38],
    [-0.35, 4.75, -1.1, 0.4],
    [0.55, 4.85, -0.5, 0.36],
    [-1.35, 3.2, -0.35, 0.34],
    [1.35, 3.3, -0.25, 0.36],
    [0.0, 5.15, 0.0, 0.42],
    [-0.95, 4.45, 0.55, 0.36],
    [0.95, 4.35, 0.75, 0.38],
    [-1.0, 3.2, 1.05, 0.34],
    [0.85, 3.15, 1.1, 0.34],
    [0.05, 3.8, -1.45, 0.38],
    [-0.1, 3.7, 1.4, 0.38],
    [0.6, 3.05, -1.2, 0.3],
    [-0.65, 3.05, -1.15, 0.3],
    [0.15, 4.95, 0.95, 0.36],
  ];
  [
    [-5.6, -1.2],
    [5.6, -0.8],
    [-6.2, 5.2],
    [6.2, 5.6],
    [-4.8, 10.2],
    [4.8, 10.0],
  ].forEach(([fx, fz], idx) => {
    const ft = new THREE.Group();
    ft.position.set(fx, 0, fz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.7, 7), new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.95 }));
    trunk.position.y = 1.35;
    ft.add(trunk);
    const foliage = new THREE.Mesh(new THREE.IcosahedronGeometry(1.58, 1), new THREE.MeshStandardMaterial({ color: 0x2f6b29, roughness: 0.9, flatShading: true }));
    foliage.position.y = 3.55;
    ft.add(foliage);
    const primaryCol = flowerColors[idx % flowerColors.length];
    const accentCol = flowerColors[(idx + 1) % flowerColors.length];
    const blMat1 = new THREE.MeshStandardMaterial({ color: primaryCol, roughness: 0.65 });
    const blMat2 = new THREE.MeshStandardMaterial({ color: accentCol, roughness: 0.65 });
    blossomOffsets.forEach(([bx, by, bz, br], bi) => {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(br, 7, 7), bi % 3 === 0 ? blMat2 : blMat1);
      bloom.position.set(bx, by, bz);
      ft.add(bloom);
    });
    hanumanComplex.add(ft);
  });

  root.add(hanumanComplex);

  // SHAMSHAN GHAR PAVILION (Right side past open field) with seating benches for villagers
  const shamshan = new THREE.Group();
  shamshan.position.set(SHAMSHAN_X, 0, SHAMSHAN_Z);
  shamshan.rotation.y = Math.PI / 2; // Open side facing East (+X) toward the brick path & river

  const smFloor = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.36, 7.6), concreteMat);
  smFloor.position.y = 0.18;
  smFloor.receiveShadow = true;
  smFloor.castShadow = true;
  shamshan.add(smFloor);
  // Wide sheltering roof supported on 8 stout pillars (open airy shed so people can sit comfortably)
  const smRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.34, 8.2), makePlasterMat(0xe7dfd1, tex.plasterBump, 0.86));
  smRoof.position.y = 3.85;
  smRoof.castShadow = true;
  shamshan.add(smRoof);
  const smTrim = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.18, 8.3), saffronMat);
  smTrim.position.y = 3.68;
  shamshan.add(smTrim);
  [-4.6, -1.5, 1.5, 4.6].forEach((px) => {
    [-3.1, 3.1].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.35, 0.42), creamMat);
      col.position.set(px, 2.02, pz);
      col.castShadow = true;
      shamshan.add(col);
    });
  });
  // Low protective back wall & 4 long concrete seating benches inside/outside ("कि लोग वहां बैठ सके")
  const smBackWall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.25, 0.28), makePlasterMat(0xdcd1bf, tex.plasterBump, 0.9));
  smBackWall.position.set(0, 0.98, -3.1);
  shamshan.add(smBackWall);
  const benchMat = makePlasterMat(0x9ca3af, tex.plasterBump, 0.84);
  [-2.6, 2.6].forEach((bx) => {
    [-1.4, 1.4].forEach((bz) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.62), benchMat);
      seat.position.set(bx, 0.78, bz);
      seat.castShadow = true;
      shamshan.add(seat);
      [-1.3, 1.3].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.52), ghatTerracotta);
        leg.position.set(bx + lx, 0.56, bz);
        shamshan.add(leg);
      });
    });
  });
  const smSign = trackSign(
    createSignTexture(
      {
        width: 768,
        height: 170,
        bg: '#3f3f46',
        border: '#f59e0b',
        accentStripe: '#ea580c',
        title: 'श्मशान घर · मुक्तिधाम',
        subtitle: 'SHAMSHAN GHAR · विश्राम बैठने का स्थान',
        titleColor: '#fef3c7',
        subtitleColor: '#e4e4e7',
        fontSize: 54,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const smSignMesh = makeSignMesh(smSign, 5.4, 1.1);
  smSignMesh.position.set(0, 4.45, 4.02);
  shamshan.add(smSignMesh);
  const smLamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), makeBulbMat());
  smLamp.position.set(0, 3.48, 0);
  shamshan.add(smLamp);
  const smLight = new THREE.PointLight(0xffdfb0, 0, 22, 1.5);
  smLight.position.set(0, 3.2, 0.6);
  shamshan.add(smLight);
  eveningLights.push(smLight);
  riverComplex.add(shamshan);

  root.add(riverComplex);

  // =========================================================================
  // 1c. EAST HIGHWAY (KASIA): INDIANOIL PETROL PUMP (बड़ा फील्ड व पंप)
  // =========================================================================
  const ioGroup = new THREE.Group();
  ioGroup.position.set(INDIANOIL_X, 0, -19.0);
  const ioOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf26522, roughness: 0.36 });
  const ioBlueMat = new THREE.MeshStandardMaterial({ color: 0x003da5, roughness: 0.38 });
  const ioWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });

  // Open paved forecourt connecting cleanly to Kasia highway
  const ioField = new THREE.Mesh(
    new THREE.PlaneGeometry(32.0, 27.0),
    new THREE.MeshStandardMaterial({ color: 0x9c8b6e, roughness: 0.94 })
  );
  ioField.rotation.x = -Math.PI / 2;
  ioField.position.set(0, 0.024, 0.8);
  ioField.receiveShadow = true;
  ioGroup.add(ioField);

  const ioApron = new THREE.Mesh(
    new THREE.PlaneGeometry(24.0, 17.5),
    new THREE.MeshStandardMaterial({ map: tex.paverMap, color: 0xcbd5e1, roughness: 0.86 })
  );
  ioApron.rotation.x = -Math.PI / 2;
  ioApron.position.set(0, 0.04, 1.0);
  ioApron.receiveShadow = true;
  ioGroup.add(ioApron);

  // 4 white structural canopy columns
  [
    [-6.2, -3.2],
    [6.2, -3.2],
    [-6.2, 3.2],
    [6.2, 3.2],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.2, 0.65), ioWhiteMat);
    col.position.set(px, 2.6, pz);
    col.castShadow = true;
    ioGroup.add(col);
    const colBand = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.7), ioBlueMat);
    colBand.position.set(px, 0.45, pz);
    ioGroup.add(colBand);
  });

  // Iconic orange-and-blue IndianOil canopy roof
  const ioRoof = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.55, 9.8), ioWhiteMat);
  ioRoof.position.set(0, 5.35, 0);
  ioRoof.castShadow = true;
  ioGroup.add(ioRoof);
  const ioFasciaOrange = new THREE.Mesh(new THREE.BoxGeometry(16.24, 0.72, 10.04), ioOrangeMat);
  ioFasciaOrange.position.set(0, 5.72, 0);
  ioGroup.add(ioFasciaOrange);
  const ioFasciaBlue = new THREE.Mesh(new THREE.BoxGeometry(16.28, 0.36, 10.08), ioBlueMat);
  ioFasciaBlue.position.set(0, 5.26, 0);
  ioGroup.add(ioFasciaBlue);

  // Crisp IndianOil signboards on South (highway-facing), West, and East faces
  const ioSignSpec = trackSign(
    createSignTexture(
      {
        width: 1024,
        height: 220,
        bg: '#003da5',
        border: '#f26522',
        accentStripe: '#f26522',
        title: 'IndianOil  ·  इंडियन ऑयल',
        subtitle: 'PETROL · DIESEL · XP95 · कोनी, कसया मार्ग',
        titleColor: '#ffffff',
        subtitleColor: '#fde68a',
        fontSize: 64,
        subFontSize: 28,
      },
      maxAnisotropy
    )
  );
  const ioSignS = makeSignMesh(ioSignSpec, 10.5, 1.55);
  ioSignS.position.set(0, 5.66, 5.08);
  ioGroup.add(ioSignS);
  const ioSignW = makeSignMesh(ioSignSpec, 7.2, 1.35);
  ioSignW.position.set(-8.18, 5.66, 0);
  ioSignW.rotation.y = -Math.PI / 2;
  ioGroup.add(ioSignW);
  const ioSignE = makeSignMesh(ioSignSpec, 7.2, 1.35);
  ioSignE.position.set(8.18, 5.66, 0);
  ioSignE.rotation.y = Math.PI / 2;
  ioGroup.add(ioSignE);

  // 2 fuel dispenser islands with 4 orange/blue pumps
  [-4.0, 4.0].forEach((ix) => {
    const island = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 1.9), concreteMat);
    island.position.set(ix, 0.14, 0);
    ioGroup.add(island);
    [-1.05, 1.05].forEach((ox) => {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.75, 0.62), ioWhiteMat);
      pump.position.set(ix + ox, 1.15, 0);
      pump.castShadow = true;
      ioGroup.add(pump);
      const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.42, 0.68), ioOrangeMat);
      topCap.position.set(ix + ox, 2.08, 0);
      ioGroup.add(topCap);
      const scr = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.36, 0.66),
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      scr.position.set(ix + ox, 1.56, 0);
      ioGroup.add(scr);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.28, 0.66), ioBlueMat);
      band.position.set(ix + ox, 0.56, 0);
      ioGroup.add(band);
    });
  });

  // Recessed warm LED strip lights underneath the IndianOil canopy
  [-4.0, 0, 4.0].forEach((lx) => {
    [-1.9, 1.9].forEach((lz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.42), makeBulbMat());
      strip.position.set(lx, 5.05, lz);
      ioGroup.add(strip);
    });
  });

  // Safety orange-and-white bollards flanking the fuel islands
  [-6.2, -1.8, 1.8, 6.2].forEach((bx) => {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.92, 8), ioOrangeMat);
    bol.position.set(bx, 0.46, 1.55);
    bol.castShadow = true;
    ioGroup.add(bol);
    const bBand = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.116, 0.18, 8), ioWhiteMat);
    bBand.position.set(bx, 0.72, 1.55);
    ioGroup.add(bBand);
  });

  // Rear attendant office building with framed glass mullions, door & service signboard
  const ioOffice = new THREE.Mesh(new THREE.BoxGeometry(13.6, 3.6, 4.8), ioWhiteMat);
  ioOffice.position.set(0, 1.8, -9.4);
  ioOffice.castShadow = true;
  ioGroup.add(ioOffice);
  const ioOffBand = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.5, 5.0), ioOrangeMat);
  ioOffBand.position.set(0, 3.65, -9.4);
  ioGroup.add(ioOffBand);
  const ioOffBlue = new THREE.Mesh(new THREE.BoxGeometry(13.7, 0.34, 4.9), ioBlueMat);
  ioOffBlue.position.set(0, 0.17, -9.4);
  ioGroup.add(ioOffBlue);
  const ioOffGlass = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.65, 0.14), makeWindowMat());
  ioOffGlass.position.set(-1.1, 1.9, -6.96);
  ioGroup.add(ioOffGlass);
  const ioOffDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 2.35, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
  );
  ioOffDoor.position.set(4.1, 1.25, -6.96);
  ioGroup.add(ioOffDoor);
  const ioOffSpec = trackSign(
    createSignTexture(
      {
        bg: '#003da5',
        border: '#f26522',
        title: 'OFFICE · हवा / पानी · FREE AIR',
        subtitle: '24x7 SERVICE · कोनी, कसया मार्ग',
        titleColor: '#ffffff',
        subtitleColor: '#fde047',
        fontSize: 36,
        subFontSize: 20,
      },
      maxAnisotropy
    )
  );
  const ioOffSign = makeSignMesh(ioOffSpec, 5.8, 0.86);
  ioOffSign.position.set(-0.2, 3.16, -6.92);
  ioGroup.add(ioOffSign);

  // Tall IndianOil Price Monolith Totem near the highway entrance
  const totem = new THREE.Group();
  totem.position.set(-13.5, 0, 10.0);
  const tCol = new THREE.Mesh(new THREE.BoxGeometry(1.35, 6.2, 0.42), ioBlueMat);
  tCol.position.y = 3.1;
  tCol.castShadow = true;
  totem.add(tCol);
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.4, 0.46), ioOrangeMat);
  tTop.position.y = 6.5;
  totem.add(tTop);
  const tSpec = trackSign(
    createSignTexture(
      {
        width: 256,
        height: 512,
        bg: '#003da5',
        border: '#f26522',
        title: 'IndianOil',
        subtitle: 'PETROL · DIESEL',
        titleColor: '#ffffff',
        subtitleColor: '#fde047',
        fontSize: 48,
        subFontSize: 28,
      },
      maxAnisotropy
    )
  );
  const tFace = makeSignMesh(tSpec, 1.28, 2.5);
  tFace.position.set(0, 4.9, 0.24);
  totem.add(tFace);
  ioGroup.add(totem);

  const ioLight = new THREE.PointLight(0xfff4d6, 0, 32, 1.4);
  ioLight.position.set(0, 4.8, 0);
  ioGroup.add(ioLight);
  eveningLights.push(ioLight);
  root.add(ioGroup);

  // =========================================================================
  // 1d. EAST HIGHWAY (KASIA): 2-FLOOR HOUSE WITH "अमन मोबाइल" ON UPPER FLOOR
  // =========================================================================
  const amanGroup = new THREE.Group();
  amanGroup.position.set(AMAN_MOBILE_X, 0, -16.5);
  const amCream = makePlasterMat(0xf1e6d2, tex.plasterBump, 0.86);
  const amTrim = makePlasterMat(0x1e40af, tex.plasterBump, 0.8);
  const amGround = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.6, 8.8), amCream);
  amGround.position.y = 1.8;
  amGround.castShadow = true;
  amanGroup.add(amGround);
  const amPlinth = new THREE.Mesh(new THREE.BoxGeometry(9.45, 0.34, 9.05), amTrim);
  amPlinth.position.y = 0.17;
  amanGroup.add(amPlinth);
  const amSlab = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.26, 9.8), concreteMat);
  amSlab.position.set(0, 3.72, 0.45);
  amSlab.castShadow = true;
  amanGroup.add(amSlab);
  const amSecond = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.4, 8.4), amCream);
  amSecond.position.set(0, 5.55, -0.2);
  amSecond.castShadow = true;
  amanGroup.add(amSecond);
  const amRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.28, 8.8), amTrim);
  amRoof.position.set(0, 7.38, -0.2);
  amanGroup.add(amRoof);
  // Ground-floor door, frame overhang & framed window
  const amDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.55, 0.12), amTrim);
  amDoorFrame.position.set(-2.2, 1.38, 4.39);
  amanGroup.add(amDoorFrame);
  const amDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 2.35, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.72 })
  );
  amDoor.position.set(-2.2, 1.28, 4.42);
  amanGroup.add(amDoor);
  const amWinFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.6, 0.12), amTrim);
  amWinFrame.position.set(2.1, 2.0, 4.39);
  amanGroup.add(amWinFrame);
  const amWinG = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 0.16), makeWindowMat());
  amWinG.position.set(2.1, 2.0, 4.42);
  amanGroup.add(amWinG);
  const amWinHood = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.12, 0.55), concreteMat);
  amWinHood.position.set(2.1, 2.86, 4.65);
  amanGroup.add(amWinHood);
  // Concrete porch entry steps grounding the front doorway
  const amStep1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 1.0), concreteMat);
  amStep1.position.set(-2.2, 0.11, 5.05);
  amStep1.receiveShadow = true;
  const amStep2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.65), concreteMat);
  amStep2.position.set(-2.2, 0.24, 4.78);
  amanGroup.add(amStep1, amStep2);
  // Upper-floor AMAN MOBILE shop shutter & prominent glowing signboard facing Kasia Highway (+Z)
  const amShutter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 0.18), shutterMat);
  amShutter.position.set(0, 4.95, 4.02);
  amanGroup.add(amShutter);
  const amSignSpec = trackSign(
    createSignTexture(
      {
        width: 768,
        height: 192,
        bg: '#1e3a8a',
        border: '#facc15',
        accentStripe: '#38bdf8',
        title: 'अमन मोबाइल',
        subtitle: 'AMAN MOBILE · ऊपरी तल (2nd Floor Shop)',
        titleColor: '#fde047',
        subtitleColor: '#e0f2fe',
        fontSize: 66,
        subFontSize: 26,
      },
      maxAnisotropy
    )
  );
  const amSign = makeSignMesh(amSignSpec, 6.4, 1.45);
  amSign.position.set(0, 6.72, 4.24);
  amanGroup.add(amSign);
  // Open black iron balcony railing along upper floor front
  const amRailTop = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.09, 0.09), darkMetalMat);
  amRailTop.position.set(0, 4.86, 5.2);
  amanGroup.add(amRailTop);
  for (let rx = -4.6; rx <= 4.65; rx += 0.55) {
    const pk = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.0, 6), darkMetalMat);
    pk.position.set(rx, 4.35, 5.2);
    amanGroup.add(pk);
  }
  const amLight = new THREE.PointLight(0x93c5fd, 0, 22, 1.5);
  amLight.position.set(0, 5.8, 6.2);
  amanGroup.add(amLight);
  eveningLights.push(amLight);
  root.add(amanGroup);

  // =========================================================================
  // 1e. EAST HIGHWAY (KASIA): 6-LANE DIVIDED HIGHWAY (3+3) & OVERHEAD GANTRY
  //     ("कसया, कुशीनगर, मुजफ्फरपुर, पड़रौना" at start of middle divider)
  // =========================================================================
  const k4Group = new THREE.Group();
  // Smooth engineered trapezoidal asphalt transition flare widening 2-lane (10.8m) to 6-lane (28.4m)
  const flareShape = new THREE.Shape();
  flareShape.moveTo(0, -5.4);
  flareShape.lineTo(12.0, -14.2);
  flareShape.lineTo(12.0, 14.2);
  flareShape.lineTo(0, 5.4);
  flareShape.closePath();
  const flare = new THREE.Mesh(
    new THREE.ShapeGeometry(flareShape),
    new THREE.MeshStandardMaterial({ color: 0x35373c, roughness: 0.9 })
  );
  flare.rotation.x = -Math.PI / 2;
  flare.position.set(94.0, 0.028, 0);
  flare.receiveShadow = true;
  k4Group.add(flare);

  // Twin 3-lane divided asphalt carriageways (3 lanes North + 3 lanes South = 6 lanes total!)
  const k6AsphMap = tex.asphaltMap.clone();
  k6AsphMap.needsUpdate = true;
  k6AsphMap.repeat.set(1, 6.5);
  k6AsphMap.rotation = Math.PI / 2;
  k6AsphMap.center.set(0.5, 0.5);
  const k6LaneMat = new THREE.MeshStandardMaterial({
    map: k6AsphMap,
    bumpMap: tex.asphaltBump,
    bumpScale: 0.04,
    roughness: 0.88,
  });
  const laneDashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  [-7.6, 7.6].forEach((cz) => {
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(106, 13.2), k6LaneMat);
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(159, 0.032, cz);
    lane.receiveShadow = true;
    k4Group.add(lane);
    // Crisp white lane-divider dashes delineating 3 individual lanes on each side
    [-2.2, 2.2].forEach((lo) => {
      for (let lx = 109; lx < 208; lx += 7.5) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.16), laneDashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(lx, 0.042, cz + lo);
        k4Group.add(dash);
      }
    });
  });

  // Central raised concrete median divider with Indian black-and-yellow curb stripes
  const medBase = new THREE.Mesh(
    new THREE.BoxGeometry(96, 0.34, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.84 })
  );
  medBase.position.set(158, 0.17, 0);
  medBase.receiveShadow = true;
  k4Group.add(medBase);
  const medYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
  for (let mx = 111.5; mx < 204; mx += 3.2) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.36, 1.4), medYellowMat);
    stripe.position.set(mx, 0.18, 0);
    k4Group.add(stripe);
  }
  const nosePost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.15, 8), medYellowMat);
  nosePost.position.set(109.2, 0.58, 0);
  k4Group.add(nosePost);
  const noseCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  noseCap.position.set(109.2, 1.2, 0);
  k4Group.add(noseCap);

  // Massive overhead steel gantry portal spanning all 6 lanes at median start (KASIA_GANTRY_X = 110.5)
  const gantry = new THREE.Group();
  gantry.position.set(KASIA_GANTRY_X, 0, 0);
  [-15.0, 15.0].forEach((gz) => {
    const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 9.0, 8), darkMetalMat);
    legA.position.set(0, 4.5, gz);
    legA.castShadow = true;
    gantry.add(legA);
    const footing = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.52, 1.35), concreteMat);
    footing.position.set(0, 0.26, gz);
    gantry.add(footing);
  });
  [7.15, 8.45].forEach((ty) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 30.6), darkMetalMat);
    beam.position.set(0, ty, 0);
    beam.castShadow = true;
    gantry.add(beam);
  });
  for (let bz = -13.6; bz <= 13.6; bz += 2.7) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.3, 0.16), darkMetalMat);
    brace.position.set(0, 7.8, bz);
    gantry.add(brace);
  }
  const k6SignSpec = trackSign(
    createSignTexture(
      {
        width: 1680,
        height: 360,
        bg: '#0b5d3b',
        border: '#f8fafc',
        accentStripe: '#facc15',
        title: '↑ कसया · कुशीनगर · मुजफ्फरपुर · पड़रौना (सीधे)',
        subtitle: '← जंगल कौड़िया (बाएं · 4-लेन)    |    लखनऊ (दाएं · 4-लेन) →',
        titleColor: '#ffffff',
        subtitleColor: '#fef08a',
        fontSize: 64,
        subFontSize: 34,
      },
      maxAnisotropy
    )
  );
  const k6SignW = makeSignMesh(k6SignSpec, 22.0, 3.2);
  k6SignW.rotation.y = -Math.PI / 2;
  k6SignW.position.set(-0.26, 7.75, 0);
  gantry.add(k6SignW);
  const k6SignE = makeSignMesh(k6SignSpec, 22.0, 3.2);
  k6SignE.rotation.y = Math.PI / 2;
  k6SignE.position.set(0.26, 7.75, 0);
  gantry.add(k6SignE);

  [-7.5, 0, 7.5].forEach((lz) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.72), makeBulbMat());
    lamp.position.set(-0.68, 5.2, lz);
    gantry.add(lamp);
  });
  const k6Light = new THREE.PointLight(0xfff4d6, 0, 42, 1.4);
  k6Light.position.set(-2.5, 6.2, 0);
  gantry.add(k6Light);
  eveningLights.push(k6Light);
  k4Group.add(gantry);

  // --- ELEVATED 4-LANE OVERPASS / FLYOVER AT x = 148 (Jungle Kauria North ↔ Lucknow South) ---
  const ovGroup = new THREE.Group();
  const ovX = 148.0;
  const ovY = 6.2;
  const ovW = 16.4;
  const ovDeckLen = 112.0; // spans z = -56..+56 clear over Kasia 6-lane divided highway
  const ovConcMat = makePlasterMat(0xcfd4da, tex.plasterBump, 0.88);
  const ovAsphMat = new THREE.MeshStandardMaterial({ map: k6AsphMap, bumpMap: tex.asphaltBump, bumpScale: 0.04, roughness: 0.88 });
  const ovDeckSlab = new THREE.Mesh(new THREE.BoxGeometry(ovW, 0.92, ovDeckLen), ovConcMat);
  ovDeckSlab.position.set(ovX, ovY - 0.46, 0);
  ovDeckSlab.castShadow = true;
  ovDeckSlab.receiveShadow = true;
  ovGroup.add(ovDeckSlab);
  const ovSurface = new THREE.Mesh(new THREE.PlaneGeometry(ovW - 1.2, ovDeckLen), ovAsphMat);
  ovSurface.rotation.x = -Math.PI / 2;
  ovSurface.position.set(ovX, ovY + 0.02, 0);
  ovGroup.add(ovSurface);
  // Central yellow divider barrier + white dashed lane dividers on overpass
  const ovMed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, ovDeckLen), medYellowMat);
  ovMed.position.set(ovX, ovY + 0.32, 0);
  ovGroup.add(ovMed);
  [-4.2, 4.2].forEach((oxOff) => {
    for (let lz = -52; lz <= 52; lz += 7.5) {
      const ovDash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.6), laneDashMat);
      ovDash.rotation.x = -Math.PI / 2;
      ovDash.position.set(ovX + oxOff, ovY + 0.04, lz);
      ovGroup.add(ovDash);
    }
  });
  // Concrete parapets + steel guardrails + highway lamp posts on both sides of flyover
  [-ovW / 2 + 0.35, ovW / 2 - 0.35].forEach((sideX) => {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, ovDeckLen), ovConcMat);
    parapet.position.set(ovX + sideX, ovY + 0.52, 0);
    parapet.castShadow = true;
    ovGroup.add(parapet);
    const guardRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, ovDeckLen), darkMetalMat);
    guardRail.position.set(ovX + sideX, ovY + 1.28, 0);
    ovGroup.add(guardRail);
    for (let pz = -48; pz <= 48; pz += 24) {
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 4.2, 6), darkMetalMat);
      lp.position.set(ovX + sideX, ovY + 2.6, pz);
      ovGroup.add(lp);
      const lb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.25), makeBulbMat());
      lb.position.set(ovX + sideX * 0.9, ovY + 4.65, pz);
      ovGroup.add(lb);
    }
  });
  // North & South sloped 4-lane approach ramps (z = ±56..±108 descending cleanly to ground y = 0.06)
  const rampRun = 52.0;
  const rampAngle = Math.atan2(ovY, rampRun);
  const rampHyp = Math.hypot(ovY, rampRun);
  [-1, 1].forEach((dirZ) => {
    const rampZ = dirZ * (ovDeckLen / 2 + rampRun / 2);
    const rSlab = new THREE.Mesh(new THREE.BoxGeometry(ovW, 0.85, rampHyp), ovConcMat);
    rSlab.position.set(ovX, ovY / 2 - 0.35, rampZ);
    rSlab.rotation.x = dirZ * rampAngle;
    rSlab.receiveShadow = true;
    ovGroup.add(rSlab);
    const rAsph = new THREE.Mesh(new THREE.PlaneGeometry(ovW - 1.2, rampHyp), ovAsphMat);
    rAsph.rotation.x = -Math.PI / 2 + dirZ * rampAngle;
    rAsph.position.set(ovX, ovY / 2 + 0.09, rampZ);
    ovGroup.add(rAsph);
    // Retaining embankment wall beneath each sloped ramp
    const embShape = new THREE.Shape();
    embShape.moveTo(0, 0);
    embShape.lineTo(rampRun, 0);
    embShape.lineTo(dirZ < 0 ? rampRun : 0, ovY - 0.4);
    embShape.closePath();
    const embGeo = new THREE.ExtrudeGeometry(embShape, { depth: ovW - 0.6, bevelEnabled: false });
    const embMesh = new THREE.Mesh(embGeo, makePlasterMat(0xb6bcc4, tex.plasterBump, 0.9));
    embMesh.rotation.y = -Math.PI / 2;
    embMesh.position.set(ovX + (ovW - 0.6) / 2, 0, dirZ < 0 ? -ovDeckLen / 2 - rampRun : ovDeckLen / 2);
    embMesh.receiveShadow = true;
    ovGroup.add(embMesh);
  });
  // Concrete pier columns clear of all 6 lanes (outer edges z=±16.8, median z=0, plus approach piers z=±36, ±54)
  [-54, -36, -16.8, 0, 16.8, 36, 54].forEach((pz) => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(ovW - 0.8, 0.9, 1.8), ovConcMat);
    cap.position.set(ovX, ovY - 1.15, pz);
    ovGroup.add(cap);
    const pierXs = pz === 0 ? [ovX - 5.2, ovX, ovX + 5.2] : [ovX - 5.2, ovX + 5.2];
    pierXs.forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, ovY - 1.4, 10), ovConcMat);
      col.position.set(px, (ovY - 1.4) / 2, pz);
      col.castShadow = true;
      ovGroup.add(col);
    });
  });
  // Side fascia directional board facing West onto Kasia highway underpass approach
  const ovBoardSpec = trackSign(
    createSignTexture(
      {
        width: 1560,
        height: 240,
        bg: '#0b5d3b',
        border: '#f8fafc',
        accentStripe: '#facc15',
        title: '← जंगल कौड़िया (4-लेन)    ·    फ्लाईओवर    ·    लखनऊ (4-लेन) →',
        subtitle: 'JUNGLE KAURIA (NORTH)   <---   KASIA 6-LANE UNDERPASS   --->   LUCKNOW (SOUTH)',
        titleColor: '#fef08a',
        subtitleColor: '#f8fafc',
        fontSize: 54,
        subFontSize: 28,
      },
      maxAnisotropy
    )
  );
  const ovBoardW = makeSignMesh(ovBoardSpec, 28.0, 2.0);
  ovBoardW.rotation.y = -Math.PI / 2;
  ovBoardW.position.set(ovX - ovW / 2 - 0.14, 5.55, 0);
  ovGroup.add(ovBoardW);
  const ovBoardE = makeSignMesh(ovBoardSpec, 28.0, 2.0);
  ovBoardE.rotation.y = Math.PI / 2;
  ovBoardE.position.set(ovX + ovW / 2 + 0.14, 5.55, 0);
  ovGroup.add(ovBoardE);
  k4Group.add(ovGroup);

  // Slip-road shoulders & distinct angled Left/Right connecting slip roads (Jungle Kauria North & Lucknow South)
  const slipApron = new THREE.Mesh(new THREE.PlaneGeometry(34.0, 40.0), new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.92 }));
  slipApron.rotation.x = -Math.PI / 2;
  slipApron.position.set(ovX, 0.024, 0);
  k4Group.add(slipApron);
  [-1, 1].forEach((sideZ) => {
    const slipRoad = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 62.0), ovAsphMat);
    slipRoad.rotation.x = -Math.PI / 2;
    slipRoad.rotation.z = sideZ * 0.42;
    slipRoad.position.set(131.5, 0.032, sideZ * 42.0);
    k4Group.add(slipRoad);
    // Roadside exit sign marking Left->Jungle Kauria and Right->Lucknow slip road (clear inside gantry sightline!)
    const exPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 6), darkMetalMat);
    exPost.position.set(124.5, 1.6, sideZ * 15.0);
    k4Group.add(exPost);
    const exSpec = trackSign(
      createSignTexture(
        {
          width: 720,
          height: 170,
          bg: '#0b5d3b',
          border: '#f8fafc',
          title: sideZ < 0 ? '← जंगल कौड़िया स्लिप रोड' : 'लखनऊ स्लिप रोड →',
          subtitle: sideZ < 0 ? 'LEFT 4-LANE CONNECTING RAMP' : 'RIGHT 4-LANE CONNECTING RAMP',
          titleColor: '#fef08a',
          subtitleColor: '#f8fafc',
          fontSize: 48,
          subFontSize: 22,
        },
        maxAnisotropy
      )
    );
    const exSign = makeSignMesh(exSpec, 5.2, 1.2);
    exSign.rotation.y = -Math.PI / 2;
    exSign.position.set(124.35, 3.15, sideZ * 15.0);
    k4Group.add(exSign);
  });

  // Animated traffic on Kasia 6-lane highway + elevated 4-lane flyover!
  const kasiaTrafficSpecs: { kind: 'car' | 'auto' | 'bus'; col: number; x: number; z: number; dir: 1 | -1; speed: number }[] = [
    { kind: 'car', col: 0xdc2626, x: 118, z: 5.2, dir: 1, speed: 12.5 },
    { kind: 'auto', col: 0x15803d, x: 158, z: 10.6, dir: 1, speed: 7.4 },
    { kind: 'bus', col: 0xb91c1c, x: 176, z: -5.2, dir: -1, speed: 11.2 },
    { kind: 'auto', col: 0x15803d, x: 132, z: -10.6, dir: -1, speed: 7.8 },
  ];
  kasiaTrafficSpecs.forEach((sp) => {
    const v = createRoadVehicle(sp.kind, sp.col);
    v.group.position.set(sp.x, 0.04, sp.z);
    v.group.rotation.y = sp.dir === 1 ? 0 : Math.PI;
    root.add(v.group);
    vehicles.push({ group: v.group, axis: 'x', direction: sp.dir, speed: sp.speed, minPos: 112, maxPos: 202, wheels: v.wheels });
  });
  const flyoverTrafficSpecs: { kind: 'car' | 'auto'; col: number; xOff: number; z: number; dir: 1 | -1; speed: number }[] = [
    { kind: 'car', col: 0x2563eb, xOff: -3.8, z: -38, dir: 1, speed: 14.0 },
    { kind: 'auto', col: 0x15803d, xOff: -6.0, z: 18, dir: 1, speed: 8.6 },
    { kind: 'car', col: 0xf8fafc, xOff: 3.8, z: 32, dir: -1, speed: 15.0 },
    { kind: 'car', col: 0xf97316, xOff: 6.0, z: -12, dir: -1, speed: 11.8 },
  ];
  flyoverTrafficSpecs.forEach((sp) => {
    const v = createRoadVehicle(sp.kind, sp.col);
    v.group.position.set(ovX + sp.xOff, ovY + 0.04, sp.z);
    v.group.rotation.y = sp.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
    root.add(v.group);
    vehicles.push({ group: v.group, axis: 'z', direction: sp.dir, speed: sp.speed, minPos: -50, maxPos: 50, wheels: v.wheels });
  });

  // --- NORTHERN EAST-WEST 4-LANE RING HIGHWAY (z = -842) + EAST CONNECTOR (x = 148, z = -842..-108) ---
  const rhGroup = new THREE.Group();
  const rhZ = -842.0;
  const rhW = 16.8;
  const rhAsph = tex.asphaltMap.clone();
  rhAsph.needsUpdate = true;
  rhAsph.repeat.set(1, 20);
  rhAsph.rotation = Math.PI / 2;
  rhAsph.center.set(0.5, 0.5);
  const rhRoadMat = new THREE.MeshStandardMaterial({ map: rhAsph, bumpMap: tex.asphaltBump, bumpScale: 0.04, roughness: 0.88 });
  // Main east ground-level 4-lane ring highway (x = -118..+186) + far west ground continuation (x = -304..-234)
  const rhMainLen = 304.0;
  const rhSurface = new THREE.Mesh(new THREE.PlaneGeometry(rhMainLen, rhW), rhRoadMat);
  rhSurface.rotation.x = -Math.PI / 2;
  rhSurface.position.set(34.0, 0.036, rhZ);
  rhSurface.receiveShadow = true;
  rhGroup.add(rhSurface);
  const rhWestGround = new THREE.Mesh(new THREE.PlaneGeometry(72.0, rhW), rhRoadMat);
  rhWestGround.rotation.x = -Math.PI / 2;
  rhWestGround.position.set(-270.0, 0.036, rhZ);
  rhWestGround.receiveShadow = true;
  rhGroup.add(rhWestGround);
  // Central divider barrier + lane dashes along ground-level ring highway (stops cleanly at ramp toe x=-118)
  const rhMed = new THREE.Mesh(new THREE.BoxGeometry(rhMainLen - 8, 0.34, 0.9), medYellowMat);
  rhMed.position.set(34.0, 0.17, rhZ);
  rhGroup.add(rhMed);
  [-4.2, 4.2].forEach((rzOff) => {
    for (let rx = -112; rx <= 178; rx += 8.0) {
      const rhDash = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.18), laneDashMat);
      rhDash.rotation.x = -Math.PI / 2;
      rhDash.position.set(rx, 0.05, rhZ + rzOff);
      rhGroup.add(rhDash);
    }
  });
  // East 4-lane connector linking Northern ring highway (z=-842) cleanly down to Kasia overpass North ramp (z=-108)
  const jkLen = 736.0;
  const jkRoad = new THREE.Mesh(new THREE.PlaneGeometry(ovW, jkLen), rhRoadMat);
  jkRoad.rotation.x = -Math.PI / 2;
  jkRoad.position.set(ovX, 0.034, -475.0);
  jkRoad.receiveShadow = true;
  rhGroup.add(jkRoad);
  const jkMed = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.32, jkLen - 16), medYellowMat);
  jkMed.position.set(ovX, 0.16, -475.0);
  rhGroup.add(jkMed);
  [-4.2, 4.2].forEach((oxOff) => {
    for (let lz = -830; lz <= -116; lz += 10.0) {
      const jkDash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 4.0), laneDashMat);
      jkDash.rotation.x = -Math.PI / 2;
      jkDash.position.set(ovX + oxOff, 0.048, lz);
      rhGroup.add(jkDash);
    }
  });
  // Extend Pipraich Road north along x = -176.1 passing cleanly UNDER the 4-lane Jungle Kauria ring highway!
  const pipUnderX = -176.1;
  const pipNorthExt = new THREE.Mesh(
    new THREE.PlaneGeometry(PIPRAICH_ROAD_HALF_WIDTH * 2, 168.0),
    new THREE.MeshStandardMaterial({ map: tex.villageRoadMap, color: 0x9b9287, roughness: 0.9 })
  );
  pipNorthExt.rotation.x = -Math.PI / 2;
  pipNorthExt.position.set(pipUnderX, 0.044, -826.0);
  pipNorthExt.receiveShadow = true;
  rhGroup.add(pipNorthExt);

  // Elevated 4-lane Jungle Kauria Underpass Bridge spanning OVER Pipraich Road (x = -196..-156, y = 5.4m)
  const puY = 5.4;
  const puSpan = 40.0;
  const puDeck = new THREE.Mesh(new THREE.BoxGeometry(puSpan, 0.85, rhW + 0.4), ovConcMat);
  puDeck.position.set(pipUnderX, puY - 0.42, rhZ);
  puDeck.castShadow = true;
  puDeck.receiveShadow = true;
  rhGroup.add(puDeck);
  const puSurf = new THREE.Mesh(new THREE.PlaneGeometry(puSpan, rhW - 0.8), rhRoadMat);
  puSurf.rotation.x = -Math.PI / 2;
  puSurf.position.set(pipUnderX, puY + 0.02, rhZ);
  rhGroup.add(puSurf);
  const puMed = new THREE.Mesh(new THREE.BoxGeometry(puSpan - 2, 0.34, 0.72), medYellowMat);
  puMed.position.set(pipUnderX, puY + 0.18, rhZ);
  rhGroup.add(puMed);
  [-rhW / 2 + 0.35, rhW / 2 - 0.35].forEach((szOff) => {
    const pPar = new THREE.Mesh(new THREE.BoxGeometry(puSpan, 0.95, 0.55), ovConcMat);
    pPar.position.set(pipUnderX, puY + 0.48, rhZ + szOff);
    rhGroup.add(pPar);
  });
  // Concrete abutment piers flanking Pipraich Road cleanly (leaving full lane open underneath!)
  [pipUnderX - 6.8, pipUnderX + 6.8].forEach((px) => {
    [-5.8, 0, 5.8].forEach((pzOff) => {
      const pCol = new THREE.Mesh(new THREE.BoxGeometry(1.1, puY - 0.7, 1.3), ovConcMat);
      pCol.position.set(px, (puY - 0.7) / 2, rhZ + pzOff);
      pCol.castShadow = true;
      rhGroup.add(pCol);
    });
  });
  // West & East sloped approach ramps grouped cleanly so asphalt never misaligns from concrete slab
  const puRampRun = 38.0;
  const puRampAng = Math.atan2(puY, puRampRun);
  const puRampHyp = Math.hypot(puY, puRampRun);
  [-1, 1].forEach((dirX) => {
    const rGroup = new THREE.Group();
    rGroup.position.set(pipUnderX + dirX * (puSpan / 2 + puRampRun / 2), puY / 2 - 0.32, rhZ);
    rGroup.rotation.z = -dirX * puRampAng;
    const prSlab = new THREE.Mesh(new THREE.BoxGeometry(puRampHyp, 0.8, rhW + 0.2), ovConcMat);
    prSlab.receiveShadow = true;
    rGroup.add(prSlab);
    const prAsph = new THREE.Mesh(new THREE.PlaneGeometry(puRampHyp, rhW - 0.8), rhRoadMat);
    prAsph.rotation.x = -Math.PI / 2;
    prAsph.position.y = 0.42;
    rGroup.add(prAsph);
    const prMed = new THREE.Mesh(new THREE.BoxGeometry(puRampHyp - 1.5, 0.3, 0.72), medYellowMat);
    prMed.position.y = 0.56;
    rGroup.add(prMed);
    rhGroup.add(rGroup);
    // Retaining wedge wall underneath each sloped approach ramp
    const puEmb = new THREE.Shape();
    puEmb.moveTo(0, 0);
    puEmb.lineTo(puRampRun, 0);
    puEmb.lineTo(dirX < 0 ? puRampRun : 0, puY - 0.4);
    puEmb.closePath();
    const puEmbGeo = new THREE.ExtrudeGeometry(puEmb, { depth: rhW - 0.8, bevelEnabled: false });
    const puEmbMesh = new THREE.Mesh(puEmbGeo, makePlasterMat(0xb6bcc4, tex.plasterBump, 0.9));
    puEmbMesh.position.set(
      dirX < 0 ? pipUnderX - puSpan / 2 - puRampRun : pipUnderX + puSpan / 2,
      0,
      rhZ - (rhW - 0.8) / 2
    );
    rhGroup.add(puEmbMesh);
  });
  // Bold green underpass signage facing South down Pipraich Road
  const puSignSpec = trackSign(
    createSignTexture(
      {
        width: 1400,
        height: 240,
        bg: '#0b5d3b',
        border: '#f8fafc',
        accentStripe: '#facc15',
        title: 'जंगल कौड़िया अंडरपास · पिपराइच मार्ग',
        subtitle: 'JUNGLE KAURIA 4-LANE OVERHEAD   |   PIPRAICH ROAD PASSES BELOW ↑',
        titleColor: '#fef08a',
        subtitleColor: '#f8fafc',
        fontSize: 56,
        subFontSize: 28,
      },
      maxAnisotropy
    )
  );
  const puSignS = makeSignMesh(puSignSpec, 15.0, 2.2);
  puSignS.position.set(pipUnderX, puY + 0.15, rhZ + rhW / 2 + 0.32);
  rhGroup.add(puSignS);

  // Overhead green directional board at Northern 4-lane ring highway near bus stop (faces East/West traffic!)
  const rhSignGantry = new THREE.Group();
  rhSignGantry.position.set(-10.0, 0, rhZ);
  [-9.6, 9.6].forEach((sz) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 7.6, 8), darkMetalMat);
    leg.position.set(0, 3.8, sz);
    leg.castShadow = true;
    rhSignGantry.add(leg);
  });
  const rhBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 19.6), darkMetalMat);
  rhBeam.position.set(0, 6.4, 0);
  rhSignGantry.add(rhBeam);
  const rhBoardSpec = trackSign(
    createSignTexture(
      {
        width: 1560,
        height: 290,
        bg: '#0b5d3b',
        border: '#f8fafc',
        accentStripe: '#facc15',
        title: '↑ जंगल कौड़िया · लखनऊ · कसया  |  ← पिपराइच',
        subtitle: '4-LANE RING HIGHWAY · कोनी उत्तर बस स्टॉप · MOVING TRAFFIC',
        titleColor: '#ffffff',
        subtitleColor: '#fef08a',
        fontSize: 56,
        subFontSize: 28,
      },
      maxAnisotropy
    )
  );
  const rhBoard = makeSignMesh(rhBoardSpec, 17.0, 2.6);
  rhBoard.rotation.y = -Math.PI / 2;
  rhBoard.position.set(-0.26, 6.2, 0);
  rhSignGantry.add(rhBoard);
  const rhBoardB = makeSignMesh(rhBoardSpec, 17.0, 2.6);
  rhBoardB.rotation.y = Math.PI / 2;
  rhBoardB.position.set(0.26, 6.2, 0);
  rhSignGantry.add(rhBoardB);
  rhGroup.add(rhSignGantry);

  // --- BUS STOP SHELTER & WAVING VILLAGERS AT (-24, -829.8) (wide curb clear in front!) ---
  const busGroup = new THREE.Group();
  busGroup.position.set(-24.0, 0, rhZ + 12.2);
  const busSlab = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.24, 3.4), concreteMat);
  busSlab.position.y = 0.12;
  busSlab.receiveShadow = true;
  busGroup.add(busSlab);
  const busBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.35 });
  const busBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.35, 0.18), busBlue);
  busBack.position.set(0, 1.38, 1.32);
  busBack.castShadow = true;
  busGroup.add(busBack);
  [-3.8, 3.8].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.55, 0.16), darkMetalMat);
    post.position.set(px, 1.4, -1.05);
    busGroup.add(post);
    const postB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.55, 0.16), darkMetalMat);
    postB.position.set(px, 1.4, 1.28);
    busGroup.add(postB);
  });
  const busRoof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.18, 3.6), tinRoofMat);
  busRoof.position.set(0, 2.72, 0.05);
  busRoof.rotation.x = 0.08;
  busRoof.castShadow = true;
  busGroup.add(busRoof);
  const busBench = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 0.72), concreteMat);
  busBench.position.set(0, 0.42, 0.78);
  busGroup.add(busBench);
  const busSignSpec = trackSign(
    createSignTexture(
      {
        width: 920,
        height: 170,
        bg: '#1e3a8a',
        border: '#facc15',
        title: 'कोनी 4-लेन बस स्टॉप',
        subtitle: 'BUS STOP · हाथ उठाकर बस रोकें',
        titleColor: '#fef08a',
        subtitleColor: '#e0f2fe',
        fontSize: 60,
        subFontSize: 28,
      },
      maxAnisotropy
    )
  );
  const busSignMesh = makeSignMesh(busSignSpec, 6.2, 1.05);
  busSignMesh.position.set(0, 3.02, -1.56);
  busSignMesh.rotation.y = Math.PI;
  busGroup.add(busSignMesh);
  // 4 villagers standing clearly at the highway curb — 3 actively waving raised arms at passing cars/autos!
  const busMain = createWavingVillager(0xf97316, 0xf8fafc, Math.PI, true);
  busMain.position.set(-0.6, 0, -2.0);
  busGroup.add(busMain);
  const wv2 = createWavingVillager(0xe11d48, 0x1e293b, Math.PI + 0.18, true);
  wv2.position.set(-2.3, 0, -1.9);
  busGroup.add(wv2);
  const wv3 = createWavingVillager(0x16a34a, 0xfef3c7, Math.PI - 0.16, true);
  wv3.position.set(2.1, 0, -1.95);
  busGroup.add(wv3);
  const wv4 = createWavingVillager(0x2563eb, 0x334155, Math.PI, false);
  wv4.position.set(0.95, 0, -0.1);
  busGroup.add(wv4);
  rhGroup.add(busGroup);

  // Moving cars, green-yellow auto-rickshaws & Indian buses along Northern 4-lane ring highway & East connector
  const rhTrafficSpecs: { kind: 'car' | 'auto' | 'bus'; col: number; x: number; z: number; dir: 1 | -1; speed: number }[] = [
    { kind: 'bus', col: 0xdc2626, x: -62, z: rhZ + 4.4, dir: 1, speed: 9.8 },
    { kind: 'auto', col: 0x15803d, x: -42, z: rhZ + 6.4, dir: 1, speed: 8.8 },
    { kind: 'car', col: 0xf8fafc, x: -12, z: rhZ + 3.2, dir: 1, speed: 16.5 },
    { kind: 'auto', col: 0x15803d, x: 35, z: rhZ + 6.2, dir: 1, speed: 8.4 },
    { kind: 'car', col: 0x0284c7, x: 88, z: rhZ + 4.4, dir: 1, speed: 14.2 },
    { kind: 'bus', col: 0xc2410c, x: 64, z: rhZ - 4.4, dir: -1, speed: 10.6 },
    { kind: 'auto', col: 0x15803d, x: 6, z: rhZ - 6.4, dir: -1, speed: 8.6 },
    { kind: 'car', col: 0x1e293b, x: -28, z: rhZ - 3.6, dir: -1, speed: 17.0 },
    { kind: 'car', col: 0xfacc15, x: -92, z: rhZ - 4.6, dir: -1, speed: 14.4 },
  ];
  rhTrafficSpecs.forEach((sp) => {
    const v = createRoadVehicle(sp.kind, sp.col);
    v.group.position.set(sp.x, 0.04, sp.z);
    v.group.rotation.y = sp.dir === 1 ? 0 : Math.PI;
    rhGroup.add(v.group);
    vehicles.push({ group: v.group, axis: 'x', direction: sp.dir, speed: sp.speed, minPos: -112, maxPos: 168, wheels: v.wheels });
  });
  // Connector traffic running between Northern ring highway (z=-842) and Kasia flyover ramp (z=-108)
  const jkTrafficSpecs: { kind: 'car' | 'auto'; col: number; xOff: number; z: number; dir: 1 | -1; speed: number }[] = [
    { kind: 'car', col: 0xea580c, xOff: -4.2, z: -760, dir: 1, speed: 14.5 },
    { kind: 'auto', col: 0x15803d, xOff: -6.2, z: -480, dir: 1, speed: 8.6 },
    { kind: 'car', col: 0x3b82f6, xOff: 4.2, z: -260, dir: -1, speed: 15.2 },
    { kind: 'car', col: 0xf8fafc, xOff: 4.2, z: -620, dir: -1, speed: 14.0 },
  ];
  jkTrafficSpecs.forEach((sp) => {
    const v = createRoadVehicle(sp.kind, sp.col);
    v.group.position.set(ovX + sp.xOff, 0.04, sp.z);
    v.group.rotation.y = sp.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
    rhGroup.add(v.group);
    vehicles.push({ group: v.group, axis: 'z', direction: sp.dir, speed: sp.speed, minPos: -828, maxPos: -116, wheels: v.wheels });
  });

  // 500+ INSTANCED CROP FIELDS (mustard, golden wheat, green paddy, tilled earth) flanking the Northern 4-lane highway
  const wfColors = [0x84cc16, 0xeab308, 0x4d7c0f, 0xca8a04, 0x22c55e, 0xa16207, 0x65a30d];
  const wfCoords: { x: number; z: number; col: number }[] = [];
  // North side of ring highway: 36 cols x 10 rows = 360 plots (keeping extended Pipraich Road corridor clear!)
  for (let c = 0; c < 36; c++) {
    for (let r = 0; r < 10; r++) {
      const fx = -195 + c * 11.2;
      if (Math.abs(fx - pipUnderX) < 10.5) continue;
      wfCoords.push({
        x: fx,
        z: -858 - r * 11.0,
        col: wfColors[(c * 3 + r * 5) % wfColors.length],
      });
    }
  }
  // East of Jungle Kauria connector: 6 cols x 32 rows = 192 plots
  for (let c = 0; c < 6; c++) {
    for (let r = 0; r < 32; r++) {
      const fz = -824 + r * 22.0;
      if (Math.abs(fz) < 30) continue;
      wfCoords.push({
        x: 164 + c * 10.6,
        z: fz,
        col: wfColors[(c + r * 2) % wfColors.length],
      });
    }
  }
  const wfGeo = new THREE.BoxGeometry(10.0, 0.14, 9.8);
  const wfInst = new THREE.InstancedMesh(
    wfGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94 }),
    wfCoords.length
  );
  const wfDum = new THREE.Object3D();
  const wfClr = new THREE.Color();
  wfCoords.forEach((f, idx) => {
    wfDum.position.set(f.x, 0.05, f.z);
    wfDum.rotation.set(0, 0, 0);
    wfDum.scale.set(1, 1, 1);
    wfDum.updateMatrix();
    wfInst.setMatrixAt(idx, wfDum.matrix);
    wfClr.setHex(f.col);
    wfInst.setColorAt(idx, wfClr);
  });
  wfInst.computeBoundingSphere();
  if (wfInst.instanceColor) wfInst.instanceColor.needsUpdate = true;
  wfInst.receiveShadow = true;
  rhGroup.add(wfInst);

  root.add(rhGroup);
  root.add(k4Group);

  // =========================================================================
  // 1f. WEST KACHA DIRT ROAD (z = -246) & 4 UNDER-CONSTRUCTION 4-FLOOR BUILDINGS
  // =========================================================================
  const wkGroup = new THREE.Group();
  const wkDirtMap = tex.villageRoadMap.clone();
  wkDirtMap.needsUpdate = true;
  wkDirtMap.repeat.set(1, 9);
  wkDirtMap.rotation = Math.PI / 2;
  wkDirtMap.center.set(0.5, 0.5);
  const wkRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(58, 5.6),
    new THREE.MeshStandardMaterial({ map: wkDirtMap, color: 0xc29864, roughness: 0.98 })
  );
  wkRoad.rotation.x = -Math.PI / 2;
  wkRoad.position.set(-31.5, 0.036, WEST_KACHA_Z);
  wkRoad.receiveShadow = true;
  wkGroup.add(wkRoad);

  // Construction yard apron at the end of West Kacha road
  const wkYard = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 44),
    new THREE.MeshStandardMaterial({ color: 0xb79367, roughness: 0.98 })
  );
  wkYard.rotation.x = -Math.PI / 2;
  wkYard.position.set(-66.0, 0.022, WEST_KACHA_Z);
  wkYard.receiveShadow = true;
  wkGroup.add(wkYard);

  // Turnoff signboard on Village Road facing approaching traffic
  const wkSignSpec = trackSign(
    createSignTexture(
      {
        bg: '#b45309',
        border: '#fef3c7',
        title: '← बायां कच्चा रास्ता',
        subtitle: '4 फ्लोर निर्माणाधीन बिल्डिंग (800 मी.)',
        fontSize: 42,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const wkSign = makeSignMesh(wkSignSpec, 3.6, 0.92);
  wkSign.position.set(-4.8, 2.55, WEST_KACHA_Z + 4.2);
  wkSign.rotation.y = Math.PI / 6;
  wkGroup.add(wkSign);
  const wkPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.5, 7), darkMetalMat);
  wkPole.position.set(-4.85, 1.25, WEST_KACHA_Z + 4.12);
  wkGroup.add(wkPole);

  // Helper building 4-floor exposed brick + concrete frame under-construction block
  const scaffMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.65 });
  const buildFourFloorWIP = (cx: number, cz: number, filledFloors: number) => {
    const b = new THREE.Group();
    b.position.set(cx, 0, cz);
    const w = 9.4;
    const d = 9.4;
    const floorH = 3.1;
    // Ground plinth
    const pl = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.35, d + 0.5), rawConcreteMat);
    pl.position.y = 0.175;
    b.add(pl);
    // 4 concrete slabs & 4 corners + center columns
    for (let f = 0; f < 4; f++) {
      const ySlab = 0.35 + (f + 1) * floorH;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.24, d + 0.25), rawConcreteMat);
      slab.position.y = ySlab;
      slab.castShadow = true;
      slab.receiveShadow = true;
      b.add(slab);
      if (f < filledFloors) {
        const core = new THREE.Mesh(new THREE.BoxGeometry(w - 0.65, floorH - 0.24, d - 0.65), brickMat);
        core.position.y = ySlab - floorH / 2;
        core.castShadow = true;
        b.add(core);
      }
      // Corner & mid RCC columns
      [-w / 2 + 0.22, 0, w / 2 - 0.22].forEach((px) => {
        [-d / 2 + 0.22, d / 2 - 0.22].forEach((pz) => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, floorH, 0.42), rawConcreteMat);
          col.position.set(px, ySlab - floorH / 2, pz);
          b.add(col);
        });
      });
    }
    // Protruding top roof rebar rods
    const topY = 0.35 + 4 * floorH + 0.45;
    [-w / 2 + 0.22, 0, w / 2 - 0.22].forEach((px) => {
      [-d / 2 + 0.22, d / 2 - 0.22].forEach((pz) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 5), darkMetalMat);
        rod.position.set(px, topY, pz);
        b.add(rod);
      });
    });
    // Light front bamboo/steel scaffolding frame facing East (+X toward village road)
    for (let sz = -4.2; sz <= 4.3; sz += 2.8) {
      const vp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 11.4, 5), scaffMat);
      vp.position.set(w / 2 + 0.55, 5.7, sz);
      b.add(vp);
    }
    [3.4, 6.5, 9.6].forEach((sy) => {
      const hp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8.8), scaffMat);
      hp.position.set(w / 2 + 0.55, sy, 0);
      b.add(hp);
    });
    return b;
  };
  wkGroup.add(buildFourFloorWIP(-58, -182, 3));
  wkGroup.add(buildFourFloorWIP(-74, -182, 2));
  wkGroup.add(buildFourFloorWIP(-58, -206, 3));
  wkGroup.add(buildFourFloorWIP(-74, -206, 2));
  // Small sand & brick stacks near yard entrance
  const wkSandPile = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.35, 10), new THREE.MeshStandardMaterial({ color: 0xd4b27a, roughness: 0.98 }));
  wkSandPile.position.set(-50.5, 0.65, -190.0);
  wkGroup.add(wkSandPile);
  const wkBrickStack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.8), brickMat);
  wkBrickStack.position.set(-50.5, 0.58, -198.2);
  wkGroup.add(wkBrickStack);
  root.add(wkGroup);

  // Small roadside thatched hut opposite Koni Tiraha beside temple steps ("रोड के दूसरी तरफ एक छोटा सा झोपड़ी")
  const miniHut = new THREE.Group();
  miniHut.position.set(8.4, 0, 12.2);
  const mhtWalls = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.0, 2.8), makePlasterMat(0xb68b5d, tex.plasterBump, 0.95));
  mhtWalls.position.y = 1.0;
  mhtWalls.castShadow = true;
  miniHut.add(mhtWalls);
  const mhtRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 1.45, 4),
    new THREE.MeshStandardMaterial({ color: 0xc29843, roughness: 0.98, flatShading: true })
  );
  mhtRoof.rotation.y = Math.PI / 4;
  mhtRoof.position.y = 2.68;
  mhtRoof.castShadow = true;
  miniHut.add(mhtRoof);
  const mhtDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.48, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x452613, roughness: 0.88 })
  );
  mhtDoor.position.set(0, 0.74, -1.42);
  miniHut.add(mhtDoor);
  root.add(miniHut);

  // =========================================================================
  // 2. TEMPLE COMPLEX: Center-Front 4-Cornered Mud Hut + 6-Tree Orchard beside it
  //    BEHIND them: Shiv (Left) · Chhatri Baba (Center) · Shani Dev (Right)
  // =========================================================================
  const templeGroup = new THREE.Group();
  const courtyard = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.42, 26.5),
    new THREE.MeshStandardMaterial({ map: tex.paverMap, color: 0xffffff, roughness: 0.86 })
  );
  courtyard.position.set(0, 0.21, 26.2);
  courtyard.receiveShadow = true;
  templeGroup.add(courtyard);

  const stepMat = makePlasterMat(0xd4c2a3, tex.plasterBump, 0.85);
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(10, 0.18, 0.8), stepMat);
  step1.position.set(0, 0.09, 12.4);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.28, 0.6), stepMat);
  step2.position.set(0, 0.14, 12.8);
  templeGroup.add(step1, step2);

  const templeLight = new THREE.PointLight(0xff9f43, 0, 26, 1.6);
  templeLight.position.set(0, 4.5, 17);
  templeGroup.add(templeLight);
  eveningLights.push(templeLight);

  const addDiya = (x: number, y: number, z: number, parent: THREE.Object3D) => {
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.09, 0.09, 10),
      new THREE.MeshStandardMaterial({ color: 0xa0522d, roughness: 0.72 })
    );
    bowl.position.set(x, y + 0.045, z);
    parent.add(bowl);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.18, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    flame.position.set(x, y + 0.18, z);
    parent.add(flame);
    diyaFlames.push(flame);
  };

  // --- (0) Prominent Roadside Bust Shrine (एक आदमी का बड़ा सा अस्थल — आधा शरीर प्रतिमा) ---
  // Positioned across Gorakhpur–Kasia highway right before stepping down into the temple courtyard
  const bustShrine = new THREE.Group();
  bustShrine.position.set(-5.6, 0, 9.0);
  bustShrine.scale.setScalar(1.48);
  const bsBase = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.56, 2.05), makePlasterMat(0xe5d3b3, tex.plasterBump, 0.88));
  bsBase.position.y = 0.28;
  bsBase.castShadow = true;
  bsBase.receiveShadow = true;
  bustShrine.add(bsBase);
  const bsStep = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.55), stepMat);
  bsStep.position.set(0, 0.09, -1.18);
  bustShrine.add(bsStep);
  const bsTrim = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.12, 2.14), saffronMat);
  bsTrim.position.y = 0.56;
  bustShrine.add(bsTrim);
  // Corner pillars holding a small protective canopy roof
  [
    [-0.96, -0.82],
    [0.96, -0.82],
    [-0.96, 0.82],
    [0.96, 0.82],
  ].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 2.15, 8), creamMat);
    pil.position.set(px, 1.66, pz);
    pil.castShadow = true;
    bustShrine.add(pil);
  });
  const bsBack = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.95, 0.2), creamMat);
  bsBack.position.set(0, 1.56, 0.82);
  bustShrine.add(bsBack);
  const bsRoof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 0.72, 4), saffronMat);
  bsRoof.rotation.y = Math.PI / 4;
  bsRoof.position.y = 3.18;
  bsRoof.castShadow = true;
  bustShrine.add(bsRoof);
  const bsKalash = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), goldMat);
  bsKalash.position.y = 3.6;
  bustShrine.add(bsKalash);
  // Half-body bust statue (pedestal + chest/shoulders + head + tilak — NO lower body/legs!)
  const bsPed = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 0.68), creamMat);
  bsPed.position.set(0, 0.88, 0.06);
  bustShrine.add(bsPed);
  const statueMat = new THREE.MeshStandardMaterial({ color: 0xf1dfd1, roughness: 0.55, metalness: 0.08 });
  const shawlMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.72 });
  const bustChest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.52, 12), statueMat);
  bustChest.scale.set(1.22, 1.0, 0.78);
  bustChest.position.set(0, 1.4, 0.06);
  bustChest.castShadow = true;
  bustShrine.add(bustChest);
  // Angavastram/garland drape over upper shoulders
  const bsGarland = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.055, 8, 14), shawlMat);
  bsGarland.rotation.x = Math.PI / 2 - 0.35;
  bsGarland.position.set(0, 1.56, 0.01);
  bustShrine.add(bsGarland);
  const bsNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.16, 10), statueMat);
  bsNeck.position.set(0, 1.72, 0.06);
  bustShrine.add(bsNeck);
  const bsHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), statueMat);
  bsHead.position.set(0, 1.98, 0.06);
  bsHead.castShadow = true;
  bustShrine.add(bsHead);
  const bsHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.216, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.78 })
  );
  bsHair.position.set(0, 2.0, 0.08);
  bustShrine.add(bsHair);
  // Subtle forehead tilak facing the highway (-Z)
  const bsTilak = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.03), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
  bsTilak.position.set(0, 2.02, -0.145);
  bustShrine.add(bsTilak);
  // Small signboard facing the highway (-Z), cleared between head top and roof overhang
  const bsSign = trackSign(
    createSignTexture(
      { bg: '#7c2d12', border: '#fde047', title: 'अस्थल · अर्ध प्रतिमा', subtitle: 'सड़क पार बड़ा स्थान', fontSize: 40, subFontSize: 21 },
      maxAnisotropy
    )
  );
  const bsSignMesh = makeSignMesh(bsSign, 2.05, 0.5);
  bsSignMesh.rotation.y = Math.PI;
  bsSignMesh.position.set(0, 2.52, -1.04);
  bustShrine.add(bsSignMesh);
  addDiya(0, 0.62, -0.58, bustShrine);
  templeGroup.add(bustShrine);

  // --- (A) Shani Dev Mandir (BACK-RIGHT/West behind the hut: x=-11, z=32) ---
  const shani = new THREE.Group();
  shani.position.set(-11, 0.42, 32);
  const darkStone = makePlasterMat(0x3b4048, tex.plasterBump, 0.62, 0.14);
  const shPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.5, 5.8), darkStone);
  shPlinth.position.y = 0.25;
  shani.add(shPlinth);
  const shTrim = new THREE.Mesh(new THREE.BoxGeometry(6.14, 0.14, 5.94), saffronMat);
  shTrim.position.y = 0.5;
  shani.add(shTrim);
  const shBody = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.5, 4.4), darkStone);
  shBody.position.y = 2.2;
  shBody.castShadow = true;
  shani.add(shBody);
  const shDome = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3.0, 4), darkStone);
  shDome.rotation.y = Math.PI / 4;
  shDome.position.y = 5.4;
  shDome.castShadow = true;
  shani.add(shDome);
  const shKalash = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.95, 10), goldMat);
  shKalash.position.y = 7.3;
  shani.add(shKalash);
  const shArch = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.5, 0.22), goldMat);
  shArch.position.set(0, 1.75, -2.22);
  shani.add(shArch);
  const shaniInner = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.2, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x0f0f12, roughness: 0.4 })
  );
  shaniInner.position.set(0, 1.65, -2.24);
  shani.add(shaniInner);
  const shaniSign = trackSign(
    createSignTexture(
      { bg: '#111827', border: '#f59e0b', title: 'शनि देव मंदिर', subtitle: 'Shani Dev Mandir', fontSize: 50 },
      maxAnisotropy
    )
  );
  const shSignMesh = makeSignMesh(shaniSign, 3.8, 0.98);
  shSignMesh.position.set(0, 3.85, -2.35);
  shSignMesh.rotation.y = Math.PI;
  shani.add(shSignMesh);
  addDiya(-1.1, 0.5, -2.6, shani);
  addDiya(1.1, 0.5, -2.6, shani);
  templeGroup.add(shani);

  // --- (B) Chhatri Baba Mandir (BACK-CENTER behind the hut: x=0, z=34) ---
  const chhatri = new THREE.Group();
  chhatri.position.set(0, 0.42, 34.0);
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 0.45, 8), stepMat);
  cBase.position.y = 0.22;
  chhatri.add(cBase);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.2, 8), creamMat);
    pil.position.set(Math.cos(ang) * 2.65, 2.0, Math.sin(ang) * 2.65);
    pil.castShadow = true;
    chhatri.add(pil);
  }
  const cEave = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.35, 8), saffronMat);
  cEave.position.y = 3.65;
  chhatri.add(cEave);
  const cDome = new THREE.Mesh(new THREE.SphereGeometry(2.85, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), creamMat);
  cDome.position.y = 3.8;
  cDome.castShadow = true;
  chhatri.add(cDome);
  const cKalash = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 10), goldMat);
  cKalash.position.y = 6.95;
  chhatri.add(cKalash);
  const cAltar = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 0.9, 8), saffronMat);
  cAltar.position.y = 0.9;
  chhatri.add(cAltar);
  const chhatriSign = trackSign(
    createSignTexture(
      { bg: '#9a3412', border: '#fde68a', title: 'छतरी बाबा मंदिर', subtitle: 'Chhatri Baba', fontSize: 48 },
      maxAnisotropy
    )
  );
  const cSignMesh = makeSignMesh(chhatriSign, 3.6, 0.95);
  cSignMesh.position.set(0, 3.9, -3.5);
  cSignMesh.rotation.y = Math.PI;
  chhatri.add(cSignMesh);
  addDiya(-0.8, 0.45, -1.6, chhatri);
  addDiya(0.8, 0.45, -1.6, chhatri);
  templeGroup.add(chhatri);

  // --- (C) Shiv Mandir (BACK-LEFT/East behind the hut: x=+11, z=32) ---
  const shiv = new THREE.Group();
  shiv.position.set(11, 0.42, 32);
  const sPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.65, 6.2), stepMat);
  sPlinth.position.y = 0.32;
  shiv.add(sPlinth);
  const sSanctum = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.9, 4.8), creamMat);
  sSanctum.position.y = 2.6;
  sSanctum.castShadow = true;
  shiv.add(sSanctum);
  const sDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 2.5, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.95 })
  );
  sDoor.position.set(0, 1.9, -2.38);
  shiv.add(sDoor);
  const sFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.8, 0.14), saffronMat);
  sFrame.position.set(0, 2.05, -2.42);
  shiv.add(sFrame);
  for (let i = 0; i < 6; i++) {
    const w = 4.3 - i * 0.58;
    const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 0.88, w), i % 2 === 0 ? saffronMat : creamMat);
    tier.position.y = 4.95 + i * 0.84;
    tier.castShadow = true;
    shiv.add(tier);
  }
  const sKalash = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.25, 12), goldMat);
  sKalash.position.y = 10.6;
  shiv.add(sKalash);
  const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), goldMat);
  sPole.position.set(0.32, 11.4, 0);
  shiv.add(sPole);
  const sFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.8, 6, 1),
    new THREE.MeshStandardMaterial({ color: 0xff5a1f, side: THREE.DoubleSide, roughness: 0.8 })
  );
  sFlag.position.set(0.98, 11.9, 0);
  shiv.add(sFlag);
  flags.push(sFlag);
  const shivSign = trackSign(
    createSignTexture(
      { bg: '#7c2d12', border: '#fcd34d', title: 'शिव मंदिर', subtitle: 'Shri Shiv Mandir', fontSize: 56 },
      maxAnisotropy
    )
  );
  const sSignMesh = makeSignMesh(shivSign, 3.8, 0.98);
  sSignMesh.position.set(0, 4.05, -2.55);
  sSignMesh.rotation.y = Math.PI;
  shiv.add(sSignMesh);
  addDiya(-1.2, 0.65, -2.85, shiv);
  addDiya(1.2, 0.65, -2.85, shiv);
  templeGroup.add(shiv);

  // --- (D) Large 4-Cornered Mud Hut ("पहले बीच में बड़ा सा चार कोना मे झोपड़ी है") ---
  const tMudHut = new THREE.Group();
  tMudHut.position.set(0.0, 0.42, 19.2);
  const mhPlaster = makePlasterMat(0xb08458, tex.plasterBump, 0.95);
  const mhDarkMud = makePlasterMat(0x8c6239, tex.plasterBump, 0.96);
  const mhThatch = new THREE.MeshStandardMaterial({ color: 0xc29843, roughness: 0.98, flatShading: true });
  const mhThatchDark = new THREE.MeshStandardMaterial({ color: 0x8f6b2a, roughness: 0.98, flatShading: true });
  const mhBamboo = new THREE.MeshStandardMaterial({ color: 0x7c5a32, roughness: 0.9 });
  // Square 4-corner earthen plinth
  const mhPlinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.36, 7.2), mhDarkMud);
  mhPlinth.position.y = 0.18;
  mhPlinth.receiveShadow = true;
  tMudHut.add(mhPlinth);
  // Square mud-plaster core room
  const mhBody = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.65, 5.2), mhPlaster);
  mhBody.position.set(0, 1.68, 0);
  mhBody.castShadow = true;
  mhBody.receiveShadow = true;
  tMudHut.add(mhBody);
  // Wooden doorway facing highway (-Z) and side door facing Shiv Mandir (-X)
  const mhDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.2), mhBamboo);
  mhDoorFrame.position.set(0, 1.4, -2.62);
  tMudHut.add(mhDoorFrame);
  const mhDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 1.92, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x452613, roughness: 0.88 })
  );
  mhDoor.position.set(0, 1.32, -2.64);
  tMudHut.add(mhDoor);
  const mhSideDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 1.95, 1.28),
    new THREE.MeshStandardMaterial({ color: 0x452613, roughness: 0.88 })
  );
  mhSideDoor.position.set(-2.62, 1.34, 0);
  tMudHut.add(mhSideDoor);
  // Small rustic front windows
  [-1.75, 1.75].forEach((wx) => {
    const mWin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.16), new THREE.MeshStandardMaterial({ color: 0x291a10, roughness: 0.9 }));
    mWin.position.set(wx, 1.85, -2.6);
    tMudHut.add(mWin);
  });
  // 4 sturdy bamboo corner posts at the 4 corners of the square veranda
  [
    [-3.25, -3.25],
    [3.25, -3.25],
    [-3.25, 3.25],
    [3.25, 3.25],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 2.68, 7), mhBamboo);
    post.position.set(px, 1.68, pz);
    post.castShadow = true;
    tMudHut.add(post);
  });
  // True 4-sided pyramidal thatch hip roof ("चार कोना झोपड़ी")
  const mhHipRoof = new THREE.Mesh(new THREE.ConeGeometry(5.68, 2.55, 4), mhThatch);
  mhHipRoof.rotation.y = Math.PI / 4;
  mhHipRoof.position.set(0, 4.18, 0);
  mhHipRoof.castShadow = true;
  mhHipRoof.receiveShadow = true;
  tMudHut.add(mhHipRoof);
  // Woven dark thatch rim collar + peak bundle
  const mhApex = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.55, 4), mhThatchDark);
  mhApex.rotation.y = Math.PI / 4;
  mhApex.position.set(0, 5.45, 0);
  tMudHut.add(mhApex);
  // Eaves border beam around all 4 sides
  const mhBeam = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.12, 6.7), mhBamboo);
  mhBeam.position.set(0, 2.94, 0);
  tMudHut.add(mhBeam);
  // Porch details: clay water pot (matka) & rustic wooden charpai cot
  const potMat = new THREE.MeshStandardMaterial({ color: 0xa0522d, roughness: 0.78 });
  const matka = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), potMat);
  matka.position.set(2.15, 0.6, -2.95);
  tMudHut.add(matka);
  const cotTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.1, 0.88), new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.95 }));
  cotTop.position.set(-1.85, 0.72, -3.02);
  tMudHut.add(cotTop);
  [[-2.58, -3.38], [-1.12, -3.38], [-2.58, -2.66], [-1.12, -2.66]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.36, 6), mhBamboo);
    leg.position.set(lx, 0.54, lz);
    tMudHut.add(leg);
  });
  const mhSignSpec = trackSign(
    createSignTexture(
      { bg: '#78350f', border: '#fde68a', title: 'चार-कोना झोपड़ी', subtitle: 'मंदिर प्रांगण के बीच बड़ी झोपड़ी', fontSize: 42, subFontSize: 20 },
      maxAnisotropy
    )
  );
  const mhSign = makeSignMesh(mhSignSpec, 3.4, 0.76);
  mhSign.position.set(0, 2.58, -3.86);
  mhSign.rotation.y = Math.PI;
  tMudHut.add(mhSign);
  [-1.15, 1.15].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.55), mhBamboo);
    strut.position.set(sx, 2.74, -3.56);
    tMudHut.add(strut);
  });
  addDiya(-0.92, 0.36, -3.18, tMudHut);
  templeGroup.add(tMudHut);

  // --- (E) 5-Tree Orchard ("उसके झोपड़ी के बगल में 5 पेड़ की बगीचा है") right beside the center hut ---
  const orchardPad = new THREE.Mesh(
    new THREE.BoxGeometry(15.2, 0.14, 12.6),
    new THREE.MeshStandardMaterial({ color: 0x4b7530, roughness: 0.95 })
  );
  orchardPad.position.set(14.8, 0.49, 19.6);
  templeGroup.add(orchardPad);
  const orchardSignSpec = trackSign(
    createSignTexture(
      { bg: '#14532d', border: '#fde68a', title: 'बगीचा (5 पेड़)', subtitle: 'आम एवं नीम बाग़', fontSize: 48, subFontSize: 22 },
      maxAnisotropy
    )
  );
  const orchardSign = makeSignMesh(orchardSignSpec, 3.6, 0.92);
  orchardSign.position.set(14.8, 1.92, 13.5);
  orchardSign.rotation.y = Math.PI;
  templeGroup.add(orchardSign);
  const osPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 6), woodMat);
  osPole.position.set(14.8, 1.17, 13.55);
  templeGroup.add(osPole);

  const orchardTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.94 });
  const orchardCrownCols = [0x2d6a2e, 0x3a7d32, 0x245828, 0x438236, 0x316e2c];
  const orchardPositions: [number, number, number][] = [
    [10.2, 16.2, 1.08],
    [19.4, 16.4, 1.06],
    [14.8, 19.6, 1.2],
    [10.4, 22.8, 1.12],
    [19.2, 22.6, 1.08],
  ];
  orchardPositions.forEach(([ox, oz, sc], i) => {
    const t = new THREE.Group();
    t.position.set(ox, 0.56, oz);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.36 * sc, 3.2 * sc, 7), orchardTrunkMat);
    tr.position.y = 1.6 * sc;
    tr.castShadow = true;
    t.add(tr);
    const cr = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.95 * sc, 1),
      new THREE.MeshStandardMaterial({ color: orchardCrownCols[i], roughness: 0.9, flatShading: true })
    );
    cr.position.y = 3.85 * sc;
    cr.castShadow = true;
    t.add(cr);
    templeGroup.add(t);
  });

  root.add(templeGroup);

  // =========================================================================
  // 3. HELPER FACTORIES (Village House & Entrance Shop)
  // =========================================================================
  const buildVillageHouse = (
    x: number,
    z: number,
    width: number,
    depth: number,
    height: number,
    wallColor: number,
    facing: 'east' | 'west',
    useBrick = false,
    floors = 1
  ): THREE.Group => {
    const h = new THREE.Group();
    h.position.set(x, 0, z);
    const totalH = height * floors;
    const mat = useBrick ? brickMat : makePlasterMat(wallColor, tex.plasterBump, 0.88);
    const body = new THREE.Mesh(new THREE.BoxGeometry(depth, totalH, width), mat);
    body.position.y = totalH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    h.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(depth + 0.35, 0.26, width + 0.35), concreteMat);
    roof.position.y = totalH + 0.13;
    h.add(roof);

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(depth + 0.18, 0.42, width + 0.18),
      makePlasterMat(0x7c6f60, tex.plasterBump, 0.94)
    );
    plinth.position.y = 0.21;
    h.add(plinth);

    const band = new THREE.Mesh(
      new THREE.BoxGeometry(depth + 0.12, 0.22, width + 0.12),
      makePlasterMat(0x8c735b, tex.plasterBump, 0.85)
    );
    band.position.y = totalH - 0.12;
    h.add(band);

    const paraH = 0.58;
    [
      { x: 0, z: width / 2, w: depth + 0.2, d: 0.2 },
      { x: 0, z: -width / 2, w: depth + 0.2, d: 0.2 },
      { x: depth / 2, z: 0, w: 0.2, d: width + 0.2 },
      { x: -depth / 2, z: 0, w: 0.2, d: width + 0.2 },
    ].forEach((p) => {
      const pw = new THREE.Mesh(new THREE.BoxGeometry(p.w, paraH, p.d), mat);
      pw.position.set(p.x, totalH + 0.26 + paraH / 2, p.z);
      h.add(pw);
    });

    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.0, 0.14), winMat);
    sideWin.position.set(0, Math.min(2.1, totalH - 1.2), width / 2 + 0.03);
    h.add(sideWin);
    const sideWinBack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.0, 0.14), winMat);
    sideWinBack.position.set(0, Math.min(2.1, totalH - 1.2), -width / 2 - 0.03);
    h.add(sideWinBack);

    if (floors > 1 || Math.abs(Math.sin(z * 1.7)) > 0.55) {
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 1.05, 10),
        new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.45 })
      );
      tank.position.set(facing === 'east' ? -depth * 0.25 : depth * 0.25, totalH + 0.85, width * 0.2);
      h.add(tank);
    }

    const dir = facing === 'east' ? 1 : -1;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.15, 1.15), woodMat);
    door.position.set(dir * (depth / 2 + 0.02), 1.07, 0);
    h.add(door);

    for (let fl = 0; fl < floors; fl++) {
      const wy = fl * height + 1.8;
      [-width * 0.28, width * 0.28].forEach((wz) => {
        if (fl === 0 && Math.abs(wz) < 1.2) return;
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.08, 1.0), winMat);
        win.position.set(dir * (depth / 2 + 0.03), wy, wz);
        h.add(win);
      });
    }
    return h;
  };

  const buildShopUnit = (
    x: number,
    z: number,
    facing: 'east' | 'west',
    wallColor: number,
    bg: string,
    border: string,
    awningCol: number,
    title: string,
    subtitle: string
  ) => {
    const dir = facing === 'east' ? 1 : -1;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.8, 5.6), makePlasterMat(wallColor, tex.plasterBump));
    body.position.y = 1.9;
    body.castShadow = true;
    g.add(body);
    const shut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 3.8), shutterMat);
    shut.position.set(dir * 3.12, 1.25, 0);
    g.add(shut);
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.12, 5.2),
      new THREE.MeshStandardMaterial({ color: awningCol, roughness: 0.58 })
    );
    awning.position.set(dir * 3.7, 2.58, 0);
    awning.rotation.z = dir * -0.22;
    g.add(awning);
    const spec = trackSign(
      createSignTexture({ bg, border, title, subtitle, fontSize: 44, subFontSize: 21 }, maxAnisotropy)
    );
    const sm = makeSignMesh(spec, 5.3, 1.28);
    sm.rotation.y = dir * (Math.PI / 2);
    sm.position.set(dir * 3.18, 3.3, 0);
    g.add(sm);
    root.add(g);
  };

  // --- Entrance Market BEFORE the Single-Pole Gate ---
  // Tin-roof (टीन-छत) Chai & Samosa Shop with tables & chairs (मेज कुर्सी) RIGHT BEFORE Neeraj Mobile!
  const tinChai = new THREE.Group();
  tinChai.position.set(8.4, 0, -11.3);
  const tcTinMat = new THREE.MeshStandardMaterial({
    color: 0x6b7c8e,
    roughness: 0.42,
    metalness: 0.68,
    side: THREE.DoubleSide,
  });
  const tcPlaster = makePlasterMat(0xe7d2b4, tex.plasterBump, 0.9);
  const tcTrim = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 });
  const tcSteelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });

  // Ground concrete floor pad under shop & seating area
  const tcPad = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 5.4), concreteMat);
  tcPad.position.set(-0.5, 0.07, 0);
  tcPad.receiveShadow = true;
  tinChai.add(tcPad);

  // Back + side walls (open front facing West -X toward the road!)
  const tcBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.0, 5.0), tcPlaster);
  tcBack.position.set(1.86, 1.5, 0);
  tcBack.castShadow = true;
  tinChai.add(tcBack);
  [-2.36, 2.36].forEach((sz) => {
    const tcSide = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.9, 0.26), tcPlaster);
    tcSide.position.set(0.5, 1.45, sz);
    tcSide.castShadow = true;
    tinChai.add(tcSide);
    const tcDado = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.55, 0.3), tcTrim);
    tcDado.position.set(0.5, 0.35, sz);
    tinChai.add(tcDado);
  });

  // Front iron support poles holding the sloped tin-roof awning over the tables & chairs
  [-2.25, 2.25].forEach((pz) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.6, 8), darkMetalMat);
    pole.position.set(-2.75, 1.3, pz);
    pole.castShadow = true;
    tinChai.add(pole);
  });

  // Sloped corrugated iron TIN ROOF ("टीन-छत") spanning shop + seating porch
  const tcRoof = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 5.7), tcTinMat);
  tcRoof.position.set(-0.45, 2.92, 0);
  tcRoof.rotation.z = 0.16;
  tcRoof.castShadow = true;
  tinChai.add(tcRoof);
  // Corrugation ribs across the tin sheet for authentic realism
  for (let rz = -2.45; rz <= 2.45; rz += 0.45) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(5.42, 0.05, 0.08), darkMetalMat);
    rib.position.set(-0.45, 3.0, rz);
    rib.rotation.z = 0.16;
    tinChai.add(rib);
  }

  // Service counter with tea kettle & golden samosa glass showcase
  const tcCounter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.92, 3.9), woodMat);
  tcCounter.position.set(0.85, 0.53, 0);
  tinChai.add(tcCounter);
  const tcKettle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.36, 10), tcSteelMat);
  tcKettle.position.set(0.75, 1.18, -0.85);
  tinChai.add(tcKettle);
  const tcGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.46, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.18, transparent: true, opacity: 0.65 })
  );
  tcGlass.position.set(0.72, 1.22, 0.7);
  tinChai.add(tcGlass);
  const tcSamosaMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.68 });
  [-0.28, 0, 0.28].forEach((sz) => {
    const sam = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 4), tcSamosaMat);
    sam.position.set(0.72, 1.12, 0.7 + sz);
    tinChai.add(sam);
  });

  // Tables & Chairs ("मेज कुर्सी") under the tin-roof shade facing the village road!
  const tcTableMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 });
  const tcChairMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.52 });
  [-1.25, 1.1].forEach((tz) => {
    const tbl = new THREE.Group();
    tbl.position.set(-1.35, 0.14, tz);
    const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 1.2), tcTableMat);
    tTop.position.y = 0.72;
    tbl.add(tTop);
    [
      [-0.38, -0.48],
      [0.38, -0.48],
      [-0.38, 0.48],
      [0.38, 0.48],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.72, 0.07), darkMetalMat);
      leg.position.set(lx, 0.36, lz);
      tbl.add(leg);
    });
    // 2 plastic/wooden chairs flanking each table (North & South edges)
    [-0.82, 0.82].forEach((cz) => {
      const ch = new THREE.Group();
      ch.position.set(0, 0, cz);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.44), tcChairMat);
      seat.position.y = 0.44;
      ch.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.06), tcChairMat);
      back.position.set(0, 0.68, cz > 0 ? 0.19 : -0.19);
      ch.add(back);
      [
        [-0.18, -0.16],
        [0.18, -0.16],
        [-0.18, 0.16],
        [0.18, 0.16],
      ].forEach(([lx, lz]) => {
        const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.05), darkMetalMat);
        cLeg.position.set(lx, 0.22, lz);
        ch.add(cLeg);
      });
      tbl.add(ch);
    });
    tinChai.add(tbl);
  });

  // Prominent tin-roof front fascia signboard
  const tcSignSpec = trackSign(
    createSignTexture(
      {
        bg: '#7c2d12',
        border: '#fde047',
        title: 'चाय · समोसा दुकान',
        subtitle: 'TIN-SHED TEA · मेज कुर्सी बैठने की व्यवस्था',
        fontSize: 48,
        subFontSize: 21,
      },
      maxAnisotropy
    )
  );
  const tcSignMesh = makeSignMesh(tcSignSpec, 4.9, 1.05);
  tcSignMesh.rotation.y = -Math.PI / 2;
  tcSignMesh.position.set(-3.12, 2.75, 0);
  tinChai.add(tcSignMesh);

  const tcLight = new THREE.PointLight(0xffcb6b, 0, 14, 1.6);
  tcLight.position.set(-0.6, 2.4, 0);
  tinChai.add(tcLight);
  eveningLights.push(tcLight);
  root.add(tinChai);

  buildShopUnit(9.9, -17.4, 'west', 0xcde2f5, '#0369a1', '#facc15', 0x0284c7, 'नीरज मोबाइल कम्यूनिकेशन', 'NEERAJ MOBILE COMMUNICATION · रिपेयर');
  buildShopUnit(9.9, -23.2, 'west', 0xead4be, '#9a3412', '#fde68a', 0xc2410c, 'मिठाई एवं कपड़ा भंडार', 'SWEETS & CLOTH SHOP');

  // --- Opposite the Tin-Roof Chai-Samosa Shop: TWO THATCHED HUTS (झोपड़ी)! ---
  // (1) Fruit Hut: केला (Bananas), सेब (Apples), नारियल (Coconuts)
  // (2) Adjacent Chai–Samosa Hut
  const buildThatchedHut = (
    x: number,
    z: number,
    kind: 'fruit' | 'chai',
    title: string,
    subtitle: string,
    bg: string,
    border: string
  ) => {
    const hut = new THREE.Group();
    hut.position.set(x, 0, z);
    const bambooMat = makePlasterMat(0x8d6e3f, tex.plasterBump, 0.92);
    const thatchMain = makePlasterMat(0xc49f4c, tex.plasterBump, 0.96);
    const thatchDark = makePlasterMat(0x9b7934, tex.plasterBump, 0.98);
    const mudWallMat = makePlasterMat(0xb99364, tex.plasterBump, 0.95);

    // Compact earthen raised floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 5.2), mudWallMat);
    floor.position.y = 0.11;
    floor.receiveShadow = true;
    hut.add(floor);
    // Low mud back wall & half side walls so the open hut faces East (+X) toward tinChai
    const backW = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.55, 4.9), mudWallMat);
    backW.position.set(-2.22, 1.4, 0);
    backW.castShadow = true;
    hut.add(backW);
    [-2.34, 2.34].forEach((sz) => {
      const sideW = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.25, 0.24), mudWallMat);
      sideW.position.set(-0.6, 0.82, sz);
      hut.add(sideW);
    });
    // Bamboo corner posts supporting thatched roof
    [
      [-2.15, -2.25],
      [-2.15, 2.25],
      [2.1, -2.25],
      [2.1, 2.25],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 2.85, 7), bambooMat);
      post.position.set(px, 1.52, pz);
      post.castShadow = true;
      hut.add(post);
    });
    // Front bamboo eave beam
    const eaveBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.0, 7), bambooMat);
    eaveBeam.rotation.x = Math.PI / 2;
    eaveBeam.position.set(2.1, 2.72, 0);
    hut.add(eaveBeam);
    // Layered pitched straw/thatch roof (झोपड़ी की छत)
    const roofBack = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.34, 6.0), thatchDark);
    roofBack.position.set(-1.15, 3.45, 0);
    roofBack.rotation.z = 0.42;
    roofBack.castShadow = true;
    hut.add(roofBack);
    const roofFront = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.34, 6.0), thatchMain);
    roofFront.position.set(1.2, 3.35, 0);
    roofFront.rotation.z = -0.38;
    roofFront.castShadow = true;
    hut.add(roofFront);
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 6.1, 8), thatchDark);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.set(0.0, 4.18, 0);
    hut.add(ridge);

    // Front wooden display counter
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.86, 4.15), woodMat);
    counter.position.set(1.1, 0.62, 0);
    hut.add(counter);

    if (kind === 'fruit') {
      // Crates of Apples (सेब) & Coconuts (नारियल) + Hanging Banana Bunches (केला)!
      const appleMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
      const bananaMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
      const coconutMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 });
      const greenCocoMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.82 });

      // Red apple crate
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 1.05), woodMat);
      c1.position.set(1.12, 1.12, -1.25);
      hut.add(c1);
      for (let i = 0; i < 6; i++) {
        const ap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), appleMat);
        ap.position.set(0.95 + (i % 2) * 0.34, 1.3, -1.55 + Math.floor(i / 2) * 0.3);
        hut.add(ap);
      }
      // Yellow banana mound on counter + 2 hanging banana bunches from eave beam!
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 1.05), woodMat);
      c2.position.set(1.12, 1.12, 0);
      hut.add(c2);
      const bPile = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.8), bananaMat);
      bPile.position.set(1.12, 1.3, 0);
      hut.add(bPile);
      [-1.0, 1.0].forEach((bz) => {
        const bunch = new THREE.Group();
        bunch.position.set(1.98, 2.38, bz);
        for (let k = 0; k < 4; k++) {
          const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.42, 6), bananaMat);
          finger.position.set((k % 2 - 0.5) * 0.12, -0.18, (Math.floor(k / 2) - 0.5) * 0.12);
          finger.rotation.z = (k % 2 - 0.5) * 0.35;
          bunch.add(finger);
        }
        hut.add(bunch);
      });
      // Stacked brown & green coconuts (नारियल)
      const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 1.15), woodMat);
      c3.position.set(1.12, 1.12, 1.32);
      hut.add(c3);
      for (let i = 0; i < 5; i++) {
        const coco = new THREE.Mesh(new THREE.SphereGeometry(0.17, 9, 8), i % 2 === 0 ? coconutMat : greenCocoMat);
        coco.position.set(0.96 + (i % 2) * 0.32, 1.34 + (i === 4 ? 0.22 : 0), 1.02 + Math.floor((i % 4) / 2) * 0.52);
        hut.add(coco);
      }
    } else {
      // Chai–Samosa Hut props: kettle, samosa glass tray, rustic wooden bench
      const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.38, 10), tcSteelMat);
      kettle.position.set(1.05, 1.24, -0.9);
      hut.add(kettle);
      const sBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.42, 1.05),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.2, transparent: true, opacity: 0.65 })
      );
      sBox.position.set(1.08, 1.26, 0.65);
      hut.add(sBox);
      [-0.25, 0, 0.25].forEach((sz) => {
        const sam = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.15, 4), tcSamosaMat);
        sam.position.set(1.08, 1.16, 0.65 + sz);
        hut.add(sam);
      });
      const bench = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 2.3), woodMat);
      bench.position.set(2.3, 0.46, 0);
      hut.add(bench);
    }

    const spec = trackSign(
      createSignTexture({ bg, border, title, subtitle, fontSize: 42, subFontSize: 21 }, maxAnisotropy)
    );
    const sm = makeSignMesh(spec, 4.4, 0.98);
    sm.rotation.y = Math.PI / 2;
    sm.position.set(3.04, 2.88, 0);
    hut.add(sm);
    [-1.45, 1.45].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), bambooMat);
      strut.position.set(2.56, 2.78, sz);
      strut.rotation.z = 0.14;
      hut.add(strut);
    });
    root.add(hut);
  };

  buildThatchedHut(-9.3, -12.6, 'fruit', 'फल की दुकान (झोपड़ी)', 'केला · सेब · नारियल', '#14532d', '#facc15');
  buildThatchedHut(-9.3, -19.2, 'chai', 'चाय · समोसा दुकान (झोपड़ी)', 'गरम चाय व ताज़ा समोसा', '#78350f', '#fde047');

  // --- SINGLE-POLE CANTILEVERED IRON GATE (Right side x=+4.6, z=-28, reads "पिपराइच 9 km") ---
  const gate = new THREE.Group();
  gate.position.set(0, 0, -28);
  const gBase = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.15, 1.25), concreteMat);
  gBase.position.set(4.6, 0.57, 0);
  gBase.castShadow = true;
  gate.add(gBase);
  // Single tall steel pole on RIGHT side only
  const mainPole = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.6, 0.42), blueSteelMat);
  mainPole.position.set(4.6, 3.8, 0);
  mainPole.castShadow = true;
  gate.add(mainPole);
  const poleFin = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), goldMat);
  poleFin.position.set(4.6, 7.25, 0);
  gate.add(poleFin);
  // Decorative saffron bands on the single right pole
  [2.0, 3.2, 4.4].forEach((by) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), saffronMat);
    band.position.set(4.6, by, 0);
    gate.add(band);
  });
  // Cantilever steel arm sweeping left across the village road
  const armTop = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 0.34), blueSteelMat);
  armTop.position.set(0.4, 6.55, 0);
  const armBot = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.22, 0.34), blueSteelMat);
  armBot.position.set(0.4, 4.95, 0);
  const brace = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.18), saffronMat);
  brace.position.set(3.85, 4.18, 0);
  brace.rotation.z = 0.72;
  gate.add(armTop, armBot, brace);

  const gateSignSpec = trackSign(
    createSignTexture(
      {
        width: 1024,
        height: 280,
        bg: '#1d4ed8',
        border: '#facc15',
        accentStripe: '#ea580c',
        title: 'पिपराइच  9 km',
        subtitle: 'कोनी गांव प्रवेश द्वार  ·  KONI VILLAGE',
        titleColor: '#ffffff',
        subtitleColor: '#fef08a',
        fontSize: 96,
        subFontSize: 34,
      },
      maxAnisotropy
    )
  );
  const gFront = makeSignMesh(gateSignSpec, 7.8, 1.85);
  gFront.position.set(0.25, 5.75, 0.2);
  const gBack = makeSignMesh(gateSignSpec, 7.8, 1.85);
  gBack.position.set(0.25, 5.75, -0.2);
  gBack.rotation.y = Math.PI;
  gate.add(gFront, gBack);
  root.add(gate);

  // Intro houses just past the single-pole gate (z = -33.5)
  root.add(buildVillageHouse(-10.1, -33.5, 5.8, 6.0, 3.5, 0xd8b384, 'east', false, 1));
  root.add(buildVillageHouse(10.1, -33.5, 5.8, 6.0, 3.5, 0x99b8a4, 'west', true, 1));

  // =========================================================================
  // 4. BIG MULTI-SHOP HOUSE (Gym · Online Class · Carpenter on RIGHT, z=-70)
  //    THEN SUNNY KIRANA (LEFT, z=-84) & HARDWARE STORE (RIGHT, z=-84)
  // =========================================================================
  root.add(buildVillageHouse(-10.0, -70, 8.4, 6.2, 3.6, 0xddb99a, 'east', false, 1));

  const bigHouse = new THREE.Group();
  bigHouse.position.set(16.0, 0, -70);
  const bhMain = new THREE.Mesh(new THREE.BoxGeometry(8.6, 7.4, 14.6), makePlasterMat(0xdfcdb2, tex.plasterBump));
  bhMain.position.y = 3.7;
  bhMain.castShadow = true;
  bigHouse.add(bhMain);
  const balcony = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 13.8), concreteMat);
  balcony.position.set(-4.8, 3.85, 0);
  bigHouse.add(balcony);
  // Open balcony railing bars instead of a solid dark slab
  [4.82, 4.38].forEach((ry) => {
    const hRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 13.8), darkMetalMat);
    hRail.position.set(-5.42, ry, 0);
    bigHouse.add(hRail);
  });
  for (let rz = -6.6; rz <= 6.6; rz += 1.1) {
    const vPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.06), darkMetalMat);
    vPost.position.set(-5.42, 4.38, rz);
    bigHouse.add(vPost);
  }
  [-4.4, 0, 4.4].forEach((wz) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 1.6), winMat);
    w.position.set(-4.33, 5.45, wz);
    bigHouse.add(w);
  });
  const bhTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 1.4, 12),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 })
  );
  bhTank.position.set(1.5, 8.1, -3.5);
  bigHouse.add(bhTank);
  // Sloped corrugated iron tin-roof ("घर के आगे टीन छत बड़ा सा") covering the Gym, Online Class & Carpenter front!
  const bhTinShed = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.14, 15.6),
    new THREE.MeshStandardMaterial({ map: tex.corrugatedMap, color: 0x7a8fa3, roughness: 0.42, metalness: 0.65, side: THREE.DoubleSide })
  );
  bhTinShed.position.set(-5.45, 3.62, 0);
  bhTinShed.rotation.z = 0.14;
  bhTinShed.castShadow = true;
  bigHouse.add(bhTinShed);
  [-6.8, -2.3, 2.3, 6.8].forEach((sz) => {
    const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.44, 7), darkMetalMat);
    sPost.position.set(-6.48, 1.72, sz);
    bigHouse.add(sPost);
  });
  [
    { z: 4.6, bg: '#18181b', border: '#ef4444', title: 'जिम', subtitle: 'GYM & FITNESS', stripe: '#dc2626' },
    { z: 0, bg: '#0369a1', border: '#e0f2fe', title: 'ऑनलाइन क्लास', subtitle: 'ONLINE CLASS', stripe: '#facc15' },
    { z: -4.6, bg: '#78350f', border: '#fde68a', title: 'कारपेंटर की दुकान', subtitle: 'CARPENTER SHOP', stripe: '#d97706' },
  ].forEach((b) => {
    const bayShut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.45, 3.6), shutterMat);
    bayShut.position.set(-4.32, 1.24, b.z);
    bigHouse.add(bayShut);
    const spec = trackSign(
      createSignTexture(
        { bg: b.bg, border: b.border, accentStripe: b.stripe, title: b.title, subtitle: b.subtitle, fontSize: 48, subFontSize: 22 },
        maxAnisotropy
      )
    );
    const mesh = makeSignMesh(spec, 4.15, 0.96);
    mesh.rotation.y = -Math.PI / 2;
    mesh.position.set(-6.68, 3.98, b.z);
    bigHouse.add(mesh);
  });

  // Grand extra-wide entrance archway ("द्वार खूब बड़ा सा") framing the 2-floor Multi-Shop House
  const bhGateMat = makePlasterMat(0x9a3412, tex.plasterBump, 0.8);
  [-7.15, 7.15].forEach((gz) => {
    const gPil = new THREE.Mesh(new THREE.BoxGeometry(0.95, 6.6, 0.95), bhGateMat);
    gPil.position.set(-6.15, 3.3, gz);
    gPil.castShadow = true;
    bigHouse.add(gPil);
    const gCap = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 1.18), saffronMat);
    gCap.position.set(-6.15, 6.75, gz);
    bigHouse.add(gCap);
  });
  const bhArchBeam = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.62, 15.6), bhGateMat);
  bhArchBeam.position.set(-6.15, 6.55, 0);
  bigHouse.add(bhArchBeam);
  const bhArchGold = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 15.7), goldMat);
  bhArchGold.position.set(-6.15, 6.9, 0);
  bigHouse.add(bhArchGold);

  // Open grassy/sandy field ("रोड के दाएं दिशा में बड़ा सा फील्ड") right before AND in front of the 2-floor house
  const gymField = new THREE.Mesh(
    new THREE.BoxGeometry(28.0, 0.08, 8.8),
    new THREE.MeshStandardMaterial({ color: 0x99ab64, roughness: 0.96 })
  );
  gymField.position.set(19.6, 0.04, -58.0);
  gymField.receiveShadow = true;
  root.add(gymField);

  // Spacious front open field ("घर के आगे बड़ा सा फील्ड है") between main village road and tin-roof porch
  const gymFrontField = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.08, 17.6),
    new THREE.MeshStandardMaterial({ color: 0x9db068, roughness: 0.96 })
  );
  gymFrontField.position.set(7.0, 0.04, -70.0);
  gymFrontField.receiveShadow = true;
  root.add(gymFrontField);

  const bhLight = new THREE.PointLight(0xffd27f, 0, 18, 1.6);
  bhLight.position.set(-5.6, 3.4, 0);
  bigHouse.add(bhLight);
  eveningLights.push(bhLight);
  root.add(bigHouse);

  // Sunny Kirana Store — compact 2-FLOOR SHOP ("2 फ़्लोर छोटा दुकान सन्नी किराना स्टोर", LEFT/West z=-84)
  const kirana = new THREE.Group();
  kirana.position.set(-9.8, 0, -84);
  const kWallMat = makePlasterMat(0xe6c87a, tex.plasterBump);
  const kTrimMat = makePlasterMat(0xa63a2a, tex.plasterBump);
  const kBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.1, 8.6), kWallMat);
  kBody.position.y = 2.05;
  kBody.castShadow = true;
  kirana.add(kBody);
  const kSideBand = new THREE.Mesh(new THREE.BoxGeometry(6.92, 0.36, 8.72), kTrimMat);
  kSideBand.position.y = 0.24;
  kirana.add(kSideBand);
  // Second floor above Sunny Kirana Store
  const kSlab2 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.26, 8.9), concreteMat);
  kSlab2.position.set(0.32, 4.18, 0);
  kirana.add(kSlab2);
  const kBody2 = new THREE.Mesh(new THREE.BoxGeometry(6.1, 3.05, 8.0), makePlasterMat(0xf4e3b2, tex.plasterBump));
  kBody2.position.set(-0.32, 5.82, 0);
  kBody2.castShadow = true;
  kirana.add(kBody2);
  const kRoof2 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.26, 8.3), kTrimMat);
  kRoof2.position.set(-0.32, 7.45, 0);
  kirana.add(kRoof2);
  // Upper balcony railing facing road (+X) + 2 framed windows
  const kRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8.5), darkMetalMat);
  kRailTop.position.set(3.98, 5.18, 0);
  kirana.add(kRailTop);
  for (let krz = -4.0; krz <= 4.05; krz += 0.55) {
    const kBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.9, 6), darkMetalMat);
    kBar.position.set(3.98, 4.72, krz);
    kirana.add(kBar);
  }
  [-1.95, 1.95].forEach((wz) => {
    const kw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 1.35), winMat);
    kw.position.set(2.74, 5.9, wz);
    kirana.add(kw);
  });
  const kTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 1.1, 10),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
  );
  kTank.position.set(-1.6, 8.12, -2.0);
  kirana.add(kTank);
  const kShut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 5.2), shutterMat);
  kShut.position.set(3.42, 1.35, 0);
  kirana.add(kShut);
  const kAwning = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.12, 8.2),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 })
  );
  kAwning.position.set(4.1, 2.75, 0);
  kAwning.rotation.z = -0.22;
  kirana.add(kAwning);
  const sackMat = makePlasterMat(0xc8a97e, tex.plasterBump, 0.96);
  [-1.9, -1.25, 1.7].forEach((sz) => {
    const sack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.68, 0.55), sackMat);
    sack.position.set(3.85, 0.34, sz);
    kirana.add(sack);
  });
  const kiranaSign = trackSign(
    createSignTexture(
      {
        bg: '#facc15',
        border: '#b91c1c',
        title: 'सन्नी किराना स्टोर',
        subtitle: 'SUNNY KIRANA STORE · 2 फ्लोर जनरल मर्चेंट',
        titleColor: '#7f1d1d',
        subtitleColor: '#1f2937',
        fontSize: 52,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const kSignMesh = makeSignMesh(kiranaSign, 7.6, 1.55);
  kSignMesh.rotation.y = Math.PI / 2;
  kSignMesh.position.set(3.48, 3.65, 0);
  kirana.add(kSignMesh);
  const kLight = new THREE.PointLight(0xffd27f, 0, 14, 1.6);
  kLight.position.set(4.6, 2.8, 0);
  kirana.add(kLight);
  eveningLights.push(kLight);
  root.add(kirana);

  // Hardware Store (RIGHT / East opposite Sunny Kirana, z=-84)
  const hardware = new THREE.Group();
  hardware.position.set(10.0, 0, -84);
  const hwBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.2, 8.6), makePlasterMat(0xa4bfd4, tex.plasterBump));
  hwBody.position.y = 2.1;
  hwBody.castShadow = true;
  hardware.add(hwBody);
  const hwBase = new THREE.Mesh(new THREE.BoxGeometry(6.92, 0.36, 8.72), makePlasterMat(0x274c6b, tex.plasterBump));
  hwBase.position.y = 0.24;
  hardware.add(hwBase);
  const hwShut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 5.6), shutterMat);
  hwShut.position.set(-3.42, 1.35, 0);
  hardware.add(hwShut);
  const hwAwning = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.12, 8.0),
    new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.65 })
  );
  hwAwning.position.set(-4.0, 2.75, 0);
  hwAwning.rotation.z = 0.22;
  hardware.add(hwAwning);
  const hwSign = trackSign(
    createSignTexture(
      {
        bg: '#0c4a6e',
        border: '#bae6fd',
        title: 'हार्डवेयर की दुकान',
        subtitle: 'HARDWARE STORE · पाइप, पेंट एवं औज़ार',
        fontSize: 52,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const hwSignMesh = makeSignMesh(hwSign, 7.6, 1.55);
  hwSignMesh.rotation.y = -Math.PI / 2;
  hwSignMesh.position.set(-3.48, 3.65, 0);
  hardware.add(hwSignMesh);
  root.add(hardware);
  // Village house right beside the Hardware Store ("इसके बगल में एक घर है")
  root.add(buildVillageHouse(18.8, -84.0, 6.6, 6.2, 3.6, 0xe2c7a2, 'west', false, 1));

  // =========================================================================
  // 5. 5 GIANT 5–6 FLOOR BUILDINGS UNDER CONSTRUCTION (West branch z=-120)
  // =========================================================================
  const buildUnderConstructionTower = (x: number, z: number, floors: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const w = 12.2;
    const d = 11.2;
    const fh = 3.2;
    const greenNetMat = new THREE.MeshStandardMaterial({
      color: 0x1e6b43,
      roughness: 0.9,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
    });
    const scaffoldMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ad, roughness: 0.42, metalness: 0.7 });

    for (let f = 0; f <= floors; f++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, d), rawConcreteMat);
      slab.position.y = f * fh + 0.17;
      slab.castShadow = true;
      slab.receiveShadow = true;
      g.add(slab);
    }

    const xs = [-w / 2 + 0.45, -w / 6, w / 6, w / 2 - 0.45];
    const zs = [-d / 2 + 0.45, 0, d / 2 - 0.45];
    const totalH = floors * fh + 1.1;
    xs.forEach((cx) => {
      zs.forEach((cz) => {
        if (Math.abs(cx) < w / 3 && cz === 0) return;
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, totalH, 0.42), rawConcreteMat);
        col.position.set(cx, totalH / 2, cz);
        g.add(col);
      });
    });

    const filledFloors = Math.max(2, floors - 2);
    for (let f = 0; f < filledFloors; f++) {
      const yMid = f * fh + fh / 2;
      const fw = new THREE.Mesh(new THREE.BoxGeometry(w - 1.2, fh - 0.35, 0.28), brickMat);
      fw.position.set(0, yMid, d / 2 - 0.48);
      const bw = fw.clone();
      bw.position.z = -d / 2 + 0.48;
      const lw = new THREE.Mesh(new THREE.BoxGeometry(0.28, fh - 0.35, d - 1.2), brickMat);
      lw.position.set(-w / 2 + 0.48, yMid, 0);
      const rw = lw.clone();
      rw.position.x = w / 2 - 0.48;
      g.add(fw, bw, lw, rw);
    }

    const net = new THREE.Mesh(new THREE.PlaneGeometry(d - 0.6, fh * 2.5), greenNetMat);
    net.rotation.y = Math.PI / 2;
    net.position.set(w / 2 + 0.38, fh * 3.1, 0);
    g.add(net);

    for (let sz = -d / 2; sz <= d / 2; sz += 2.9) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, floors * fh + 0.8, 6), scaffoldMat);
      pole.position.set(w / 2 + 0.6, (floors * fh + 0.8) / 2, sz);
      g.add(pole);
    }
    return g;
  };

  root.add(buildUnderConstructionTower(-45.5, -108, 6));
  root.add(buildUnderConstructionTower(-61.5, -108, 5));
  root.add(buildUnderConstructionTower(-77.5, -120, 6));
  root.add(buildUnderConstructionTower(-45.5, -132, 5));
  root.add(buildUnderConstructionTower(-61.5, -132, 6));

  // Tall yellow Tower Crane offset beside Tower 1 so center corridor frames cleanly
  const craneBase = new THREE.Group();
  craneBase.position.set(-54, 0, -114);
  const craneMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.55 });
  const mast = new THREE.Mesh(new THREE.BoxGeometry(1.1, 30, 1.1), craneMat);
  mast.position.y = 15;
  craneBase.add(mast);
  const craneJib = new THREE.Group();
  craneJib.position.y = 29.5;
  const jibBoom = new THREE.Mesh(new THREE.BoxGeometry(26, 0.85, 0.85), craneMat);
  jibBoom.position.x = 8.5;
  const counterWt = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 1.5), rawConcreteMat);
  counterWt.position.x = -5.5;
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 11, 6), darkMetalMat);
  cable.position.set(17, -5.5, 0);
  craneJib.add(jibBoom, counterWt, cable);
  craneBase.add(craneJib);
  root.add(craneBase);

  const sandMat = makePlasterMat(0xb99d73, tex.plasterBump, 0.98);
  const sandPile = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.35, 10), sandMat);
  sandPile.position.set(-34, 0.65, -113.5);
  root.add(sandPile);
  const brickStack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.6), brickMat);
  brickStack.position.set(-34, 0.55, -126.2);
  root.add(brickStack);

  // Full perimeter boundary wall surrounding all 5 under-construction government buildings ("बिल्डिंग के किनारे किनारे बाउंड्री बनी है")
  const twGroup = new THREE.Group();
  const twWallMat = makePlasterMat(0xe7dfd1, tex.plasterBump, 0.9);
  const twCapMat = makePlasterMat(0x9a3412, tex.plasterBump, 0.85);
  const addWallSeg = (x: number, z: number, lenX: number, lenZ: number) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(lenX, 2.3, lenZ), twWallMat);
    w.position.set(x, 1.15, z);
    w.castShadow = true;
    w.receiveShadow = true;
    twGroup.add(w);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(lenX + 0.14, 0.18, lenZ + 0.14), twCapMat);
    cap.position.set(x, 2.38, z);
    twGroup.add(cap);
  };
  // North, South, West walls
  addWallSeg(-60, -143, 56.4, 0.45);
  addWallSeg(-60, -97, 56.4, 0.45);
  addWallSeg(-88, -120, 0.45, 46.4);
  // East wall split for wide entrance gate opening centered at z=-120 (z=-124.5..-115.5)
  addWallSeg(-32, -133.75, 0.45, 18.5);
  addWallSeg(-32, -106.25, 0.45, 18.5);
  // Corner & entrance brick pilasters
  [
    [-88, -143], [-88, -97], [-32, -143], [-32, -97], [-32, -124.5], [-32, -115.5],
  ].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.95, 0.85), twWallMat);
    pil.position.set(px, 1.48, pz);
    pil.castShadow = true;
    twGroup.add(pil);
    const pCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.24, 1.02), twCapMat);
    pCap.position.set(px, 3.06, pz);
    twGroup.add(pCap);
  });
  root.add(twGroup);

  // =========================================================================
  // 6. WEST COMMERCIAL HOUSE (Online CSC · Medical · Iron Shop) + 2-FL 4-ROOM HOUSE
  //    OPPOSITE EAST TIN-ROOF 3-ROOM (Sharma Shringar · Salon · RO Water Plant)
  // =========================================================================
  const cscBlock = new THREE.Group();
  cscBlock.position.set(-10.5, 0, -164);
  const cbMain = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.5, 14.6), makePlasterMat(0xdcd3c6, tex.plasterBump));
  cbMain.position.y = 2.25;
  cbMain.castShadow = true;
  cscBlock.add(cbMain);
  const cbRoof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.28, 15.0), concreteMat);
  cbRoof.position.y = 4.64;
  cscBlock.add(cbRoof);

  [
    { z: -4.6, bg: '#312e81', border: '#c7d2fe', stripe: '#facc15', title: 'ऑनलाइन CSC केंद्र', subtitle: 'ONLINE SERVICE · जन सेवा केंद्र' },
    { z: 0, bg: '#14532d', border: '#86efac', stripe: '#ef4444', title: 'मेडिकल स्टोर', subtitle: 'MEDICAL STORE · दवा की दुकान' },
    { z: 4.6, bg: '#1e293b', border: '#f97316', stripe: '#fb923c', title: 'लोहे की दुकान', subtitle: 'IRON & WELDING WORKS' },
  ].forEach((b) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.45, 3.6), shutterMat);
    sh.position.set(3.92, 1.24, b.z);
    cscBlock.add(sh);
    const spec = trackSign(
      createSignTexture(
        { bg: b.bg, border: b.border, accentStripe: b.stripe, title: b.title, subtitle: b.subtitle, fontSize: 44, subFontSize: 20 },
        maxAnisotropy
      )
    );
    const sm = makeSignMesh(spec, 4.2, 1.2);
    sm.rotation.y = Math.PI / 2;
    sm.position.set(3.98, 3.45, b.z);
    cscBlock.add(sm);
  });
  // Green medical plus sign & iron grill prop
  const medCrossMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const cH = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.72), medCrossMat);
  cH.position.set(4.06, 2.8, 0);
  const cV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.28), medCrossMat);
  cV.position.set(4.06, 2.8, 0);
  cscBlock.add(cH, cV);
  const grill = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 2.1, 1.55),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.8 })
  );
  grill.position.set(4.32, 1.05, 5.4);
  grill.rotation.z = -0.14;
  cscBlock.add(grill);
  root.add(cscBlock);

  // Adjacent 2-Floor, 4-Room House (West: z=-179)
  const fourRoom = new THREE.Group();
  fourRoom.position.set(-10.4, 0, -179);
  const frBody = new THREE.Mesh(new THREE.BoxGeometry(7.0, 6.8, 11.4), makePlasterMat(0xcaa182, tex.plasterBump));
  frBody.position.y = 3.4;
  frBody.castShadow = true;
  fourRoom.add(frBody);
  const frSlab = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 11.8), concreteMat);
  frSlab.position.set(0.3, 3.45, 0);
  fourRoom.add(frSlab);
  // Open iron balcony railing bars along 2nd floor of 4-room house
  [4.32, 3.92].forEach((ry) => {
    const hRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 11.6), darkMetalMat);
    hRail.position.set(4.1, ry, 0);
    fourRoom.add(hRail);
  });
  const frPicketGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.84, 6);
  for (let rz = -5.5; rz <= 5.55; rz += 0.65) {
    const pk = new THREE.Mesh(frPicketGeo, darkMetalMat);
    pk.position.set(4.1, 3.94, rz);
    fourRoom.add(pk);
  }
  // 4 slim small rooms side-by-side ("पतला छोटा छोटा 4 कमरा") clearly framed on 2 floors
  [-4.1, -1.35, 1.35, 4.1].forEach((rz) => {
    const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.05, 0.92), woodMat);
    d1.position.set(3.52, 1.04, rz);
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.72), winMat);
    w1.position.set(3.52, 2.45, rz);
    const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.98, 0.92), woodMat);
    d2.position.set(3.52, 4.55, rz);
    const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.72), winMat);
    w2.position.set(3.52, 5.82, rz);
    fourRoom.add(d1, w1, d2, w2);
  });
  // Thin dividing pilasters accentuating the 4 narrow room bays
  [-2.72, 0, 2.72].forEach((pz) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.22, 6.8, 0.2), creamMat);
    pil.position.set(3.54, 3.4, pz);
    fourRoom.add(pil);
  });
  const frSpec = trackSign(
    createSignTexture(
      { bg: '#7c2d12', border: '#fde68a', title: '2 फ्लोर · 4 पतले छोटे कमरे', subtitle: 'निवास भवन', fontSize: 44, subFontSize: 22 },
      maxAnisotropy
    )
  );
  const frSign = makeSignMesh(frSpec, 4.8, 1.02);
  frSign.rotation.y = Math.PI / 2;
  frSign.position.set(3.62, 6.28, 0);
  fourRoom.add(frSign);
  root.add(fourRoom);

  // Opposite East 3-Room Commercial Building with Sloped IRON TIN ROOF (लोहे की टिन-छत),
  // Small open front field ("घर के आगे छोटा सा फील्ड"), 3 small entry steps & LARGE FRONT PORCH!
  const tbFrontField = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.06, 16.4),
    new THREE.MeshStandardMaterial({ color: 0xb8a37b, roughness: 0.96 })
  );
  tbFrontField.position.set(4.9, 0.03, -174);
  tbFrontField.receiveShadow = true;
  root.add(tbFrontField);
  const threeBay = new THREE.Group();
  threeBay.position.set(12.2, 0, -174);
  const tbBasePlinth = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 0.42, 15.6),
    new THREE.MeshStandardMaterial({ map: tex.paverMap, color: 0xded4c5, roughness: 0.85 })
  );
  tbBasePlinth.position.set(-0.9, 0.21, 0);
  tbBasePlinth.receiveShadow = true;
  threeBay.add(tbBasePlinth);
  // 3 small entry steps leading smoothly onto the large concrete front porch facing West (-X)
  [
    { x: -5.92, y: 0.28, h: 0.28 },
    { x: -6.18, y: 0.18, h: 0.18 },
    { x: -6.44, y: 0.09, h: 0.1 },
  ].forEach((st) => {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.32, st.h, 14.8), concreteMat);
    step.position.set(st.x, st.y, 0);
    step.receiveShadow = true;
    threeBay.add(step);
  });
  const tbMain = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.2, 14.4), makePlasterMat(0xd9c9b6, tex.plasterBump));
  tbMain.position.y = 2.52;
  tbMain.castShadow = true;
  threeBay.add(tbMain);
  // Distinctive sloped corrugated iron tin roof overhanging the entire wide porch!
  const tinRoof = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.18, 16.0), tinRoofMat);
  tinRoof.position.set(-0.85, 4.98, 0);
  tinRoof.rotation.z = 0.14;
  tinRoof.castShadow = true;
  threeBay.add(tinRoof);
  const tinTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 16.0), darkMetalMat);
  tinTrim.position.set(-5.95, 4.26, 0);
  threeBay.add(tinTrim);

  // Front iron support pillars & grand frame for the tin-roof veranda
  const tbArchMat = makePlasterMat(0x881337, tex.plasterBump, 0.8);
  [-7.25, 7.25].forEach((gz) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.45, 0.75), tbArchMat);
    pil.position.set(-5.55, 2.72, gz);
    pil.castShadow = true;
    threeBay.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.26, 0.96), saffronMat);
    cap.position.set(-5.55, 5.56, gz);
    threeBay.add(cap);
  });
  const tbArchBeam = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.44, 15.5), tbArchMat);
  tbArchBeam.position.set(-5.55, 5.38, 0);
  threeBay.add(tbArchBeam);
  const tbArchGold = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 15.6), goldMat);
  tbArchGold.position.set(-5.55, 5.66, 0);
  threeBay.add(tbArchGold);

  [
    { z: 4.6, bg: '#881337', border: '#fda4af', stripe: '#fbbf24', title: 'शर्मा श्रृंगार भवन एवं जनरल स्टोर', subtitle: 'SHARMA SHRINGAR & GENERAL STORE', frameColor: 0xf43f5e },
    { z: 0, bg: '#0284c7', border: '#f8fafc', stripe: '#ef4444', title: 'सैलून', subtitle: 'HAIR SALON', frameColor: 0x38bdf8 },
    { z: -4.6, bg: '#0e7490', border: '#a5f3fc', stripe: '#22d3ee', title: 'श्री राम RO वॉटर प्लांट', subtitle: 'SHRI RAM RO WATER PLANT', frameColor: 0x06b6d4 },
  ].forEach((r) => {
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.55, 3.8),
      new THREE.MeshStandardMaterial({ color: r.frameColor, roughness: 0.45 })
    );
    trim.position.set(-3.82, 1.72, r.z);
    threeBay.add(trim);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 3.2), shutterMat);
    sh.position.set(-3.84, 1.55, r.z);
    threeBay.add(sh);
    const spec = trackSign(
      createSignTexture(
        { bg: r.bg, border: r.border, accentStripe: r.stripe, title: r.title, subtitle: r.subtitle, fontSize: 36, subFontSize: 18 },
        maxAnisotropy
      )
    );
    const sm = makeSignMesh(spec, 4.3, 1.25);
    sm.rotation.y = -Math.PI / 2;
    sm.position.set(-3.9, 3.65, r.z);
    threeBay.add(sm);
  });

  const barberPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 1.05, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.2 })
  );
  barberPole.position.set(-4.15, 2.4, -2.0);
  threeBay.add(barberPole);

  const jarMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 0.86,
  });
  for (let i = 0; i < 4; i++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 10), jarMat);
    jar.position.set(-4.25, 0.74, -3.5 - i * 0.56);
    threeBay.add(jar);
  }
  const tbLight = new THREE.PointLight(0xffe0a3, 0, 18, 1.6);
  tbLight.position.set(-5.2, 3.7, 0);
  threeBay.add(tbLight);
  eveningLights.push(tbLight);
  root.add(threeBay);

  // =========================================================================
  // 7. BIG 2-FLOOR HOUSE (Left after Kacha Rd), 30-30 HOMES + DIH BABA,
  //    2-2 HOMES, & PRIMARY SCHOOL KONI (DIAGONALLY ANGLED ON LEFT!)
  // =========================================================================
  // Big 2-floor house on LEFT (West) past Kacha Road before 40–40 fields
  root.add(buildVillageHouse(-11.5, -208.0, 9.0, 8.2, 3.9, 0xd8b48a, 'east', false, 2));

  // Shared-geometry mohalla house builder (blazing fast on software WebGL for ~105 homes!)
  const mhPlasterPalette = [
    0xd8b48a, 0x99b8a4, 0xcab5a0, 0xadc6dc, 0xd9a88a, 0xc0d4a8, 0xe0be9f,
  ].map((c) => makePlasterMat(c, tex.plasterBump, 0.88));
  const mhDoorMat = new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.78 });
  const mhParapetGeo = new THREE.BoxGeometry(6.35, 0.48, 5.55);
  const mhBody1Geo = new THREE.BoxGeometry(6.2, 3.4, 5.4);
  const mhBody2Geo = new THREE.BoxGeometry(5.9, 2.85, 5.1);
  const mhParapet2Geo = new THREE.BoxGeometry(6.05, 0.42, 5.25);
  const mhDoorGeo = new THREE.BoxGeometry(0.16, 2.05, 1.15);
  const mhWinGeo = new THREE.BoxGeometry(0.16, 1.05, 1.05);
  const mhCanopyGeo = new THREE.BoxGeometry(0.95, 0.14, 1.85);
  const mhBaseGeo = new THREE.BoxGeometry(6.4, 0.28, 5.6);

  const addMohallaHouse = (
    x: number,
    z: number,
    facing: 'east' | 'west' | 'north' | 'south',
    idx: number,
    forceTwoFloor = false
  ) => {
    const h = new THREE.Group();
    h.position.set(x, 0, z);
    if (facing === 'west') h.rotation.y = Math.PI;
    if (facing === 'north') h.rotation.y = Math.PI / 2;
    if (facing === 'south') h.rotation.y = -Math.PI / 2;

    const isBrick = idx % 5 === 2;
    const hasSecondFloor = forceTwoFloor || idx % 4 === 3;
    const bodyMat = isBrick ? brickMat : mhPlasterPalette[idx % mhPlasterPalette.length];

    const plinth = new THREE.Mesh(mhBaseGeo, concreteMat);
    plinth.position.y = 0.14;
    h.add(plinth);

    const b1 = new THREE.Mesh(mhBody1Geo, bodyMat);
    b1.position.y = 1.98;
    b1.castShadow = idx % 3 === 0;
    h.add(b1);

    const p1 = new THREE.Mesh(mhParapetGeo, concreteMat);
    p1.position.y = 3.92;
    h.add(p1);

    const door = new THREE.Mesh(mhDoorGeo, mhDoorMat);
    door.position.set(3.12, 1.3, 0);
    h.add(door);

    const canopy = new THREE.Mesh(mhCanopyGeo, concreteMat);
    canopy.position.set(3.5, 2.52, 0);
    h.add(canopy);

    const win1 = new THREE.Mesh(mhWinGeo, winMat);
    win1.position.set(3.12, 1.85, 1.6);
    h.add(win1);
    const win2 = new THREE.Mesh(mhWinGeo, winMat);
    win2.position.set(3.12, 1.85, -1.6);
    h.add(win2);

    if (hasSecondFloor) {
      const f2Mat = mhPlasterPalette[(idx + 3) % mhPlasterPalette.length];
      const b2 = new THREE.Mesh(mhBody2Geo, f2Mat);
      b2.position.y = 5.55;
      h.add(b2);
      const p2 = new THREE.Mesh(mhParapet2Geo, concreteMat);
      p2.position.y = 7.18;
      h.add(p2);
      const uWin = new THREE.Mesh(mhWinGeo, winMat);
      uWin.position.set(2.98, 5.55, 0);
      h.add(uWin);
    }
    root.add(h);
  };

  // 30–30 Houses set BACK from main road (x=±13.6, z=-274 to -465.4) with WIDE open Dih Baba clearing on LEFT
  for (let i = 0; i < 30; i++) {
    const hz = -274.0 - i * 6.6;
    addMohallaHouse(13.6, hz, 'west', i + 11);
    if (i >= 14 && i <= 16) continue; // Wide open space ("बड़ा सा जगह") around sacred tree + Dih Baba shrine!
    addMohallaHouse(-13.6, hz, 'east', i);
  }

  // Small Sacred Dih Baba Temple inside a WIDE open clearing under a lush sacred tree
  const dihBaba = new THREE.Group();
  dihBaba.position.set(-12.0, 0, -373.0);
  const dbClearing = new THREE.Mesh(
    new THREE.PlaneGeometry(17.5, 22.0),
    new THREE.MeshStandardMaterial({ color: 0xc2ab80, roughness: 0.96 })
  );
  dbClearing.rotation.x = -Math.PI / 2;
  dbClearing.position.set(1.0, 0.03, 0);
  dbClearing.receiveShadow = true;
  dihBaba.add(dbClearing);

  // Sacred shade tree rising behind & arching cleanly over the small shrine
  const dbBarkMat = new THREE.MeshStandardMaterial({ color: 0x563c26, roughness: 0.96 });
  const dbLeafDark = new THREE.MeshStandardMaterial({ color: 0x285422, roughness: 0.92, flatShading: true });
  const dbLeafMid = new THREE.MeshStandardMaterial({ color: 0x386c29, roughness: 0.9, flatShading: true });
  const dbTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 6.2, 8), dbBarkMat);
  dbTrunk.position.set(-1.6, 3.1, -1.6);
  dbTrunk.castShadow = true;
  dihBaba.add(dbTrunk);
  // Sweeping bough angling across above the shrine
  const dbBough = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.6, 7), dbBarkMat);
  dbBough.position.set(-0.3, 5.4, -0.5);
  dbBough.rotation.z = -0.68;
  dbBough.rotation.x = 0.45;
  dihBaba.add(dbBough);
  const canopySpecs: [number, number, number, number, THREE.Material][] = [
    [-1.4, 7.2, -1.4, 2.85, dbLeafDark],
    [0.5, 7.45, -0.2, 2.55, dbLeafMid],
    [-0.1, 7.85, 1.35, 2.25, dbLeafDark],
    [-2.5, 6.85, 0.35, 2.15, dbLeafMid],
    [0.95, 6.65, -1.55, 2.05, dbLeafDark],
    [-0.4, 8.75, -0.35, 2.05, dbLeafMid],
  ];
  canopySpecs.forEach(([cx, cy, cz, cr, cm]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(cr, 1), cm);
    puff.position.set(cx, cy, cz);
    puff.scale.set(1.12, 0.72, 1.08);
    puff.castShadow = true;
    dihBaba.add(puff);
  });

  const dbBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 5.4), concreteMat);
  dbBase.position.y = 0.22;
  dihBaba.add(dbBase);
  const dbStep = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 2.4), concreteMat);
  dbStep.position.set(2.9, 0.12, 0);
  dihBaba.add(dbStep);
  const dbWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.55, 3.6), creamMat);
  dbWall.position.set(-0.2, 1.72, 0);
  dbWall.castShadow = true;
  dihBaba.add(dbWall);
  const dbBand = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.34, 3.72), saffronMat);
  dbBand.position.set(-0.2, 2.9, 0);
  dihBaba.add(dbBand);
  const dbDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.55, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 })
  );
  dbDoor.position.set(1.52, 1.25, 0);
  dihBaba.add(dbDoor);
  const dbDome1 = new THREE.Mesh(new THREE.ConeGeometry(2.15, 2.35, 8), saffronMat);
  dbDome1.position.set(-0.2, 4.18, 0);
  dbDome1.castShadow = true;
  dihBaba.add(dbDome1);
  const dbKalash = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), goldMat);
  dbKalash.position.set(-0.2, 5.42, 0);
  dihBaba.add(dbKalash);
  const dbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.5, 6), goldMat);
  dbPole.position.set(0.95, 3.9, 1.35);
  dihBaba.add(dbPole);
  const dbFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, side: THREE.DoubleSide })
  );
  dbFlag.position.set(1.36, 4.42, 1.35);
  dihBaba.add(dbFlag);
  flags.push(dbFlag);
  const dbSign = trackSign(
    createSignTexture(
      {
        bg: '#9a3412',
        border: '#facc15',
        title: 'डीह बाबा मंदिर',
        subtitle: 'पेड़ के नीचे · ग्राम देवता',
        titleColor: '#fef3c7',
        subtitleColor: '#fde68a',
        fontSize: 52,
        subFontSize: 24,
      },
      maxAnisotropy
    )
  );
  const dbSignMesh = makeSignMesh(dbSign, 3.2, 0.88);
  dbSignMesh.rotation.y = Math.PI / 2;
  dbSignMesh.position.set(1.58, 2.55, 0);
  dihBaba.add(dbSignMesh);
  const dbLight = new THREE.PointLight(0xffb347, 0, 14, 1.6);
  dbLight.position.set(2.4, 2.2, 0);
  dihBaba.add(dbLight);
  eveningLights.push(dbLight);
  root.add(dihBaba);

  // 2–2 Houses set BACK from main road just before Primary School Koni
  [-476.0, -484.0].forEach((hz, k) => {
    addMohallaHouse(-13.6, hz, 'east', k + 5);
    addMohallaHouse(13.6, hz, 'west', k + 14);
  });

  // Primary School Koni on LEFT (West) side, tilted diagonally inside spacious boundary wall
  // with DOUBLE IRON GATE ON SOUTH SIDE (दक्षिणी दिशा में डबल लोहे का गेट) & BIG TREE INSIDE!
  const school = new THREE.Group();
  school.position.set(-18.5, 0, -502.5);
  school.rotation.y = 0.34;
  const schYellow = makePlasterMat(0xdca93f, tex.plasterBump, 0.86);
  const schCream = makePlasterMat(0xeae0ca, tex.plasterBump, 0.86);
  const schBlueTrim = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.78 });
  const yard = new THREE.Mesh(
    new THREE.PlaneGeometry(19.0, 23.0),
    new THREE.MeshStandardMaterial({ color: 0xbba478, roughness: 0.95 })
  );
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(2.0, 0.03, 0);
  yard.receiveShadow = true;
  school.add(yard);

  // Full compound boundary wall (Back West, North, East closed, SOUTH split for Double Iron Gate!)
  const schBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.65, 23.0), schCream);
  schBackWall.position.set(-7.35, 0.82, 0);
  schBackWall.castShadow = true;
  school.add(schBackWall);
  const schBackCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 23.1), saffronMat);
  schBackCap.position.set(-7.35, 1.72, 0);
  school.add(schBackCap);

  // North wall (closed)
  const schNorthWall = new THREE.Mesh(new THREE.BoxGeometry(19.0, 1.65, 0.32), schCream);
  schNorthWall.position.set(2.0, 0.82, -11.35);
  schNorthWall.castShadow = true;
  school.add(schNorthWall);
  const schNorthBot = new THREE.Mesh(new THREE.BoxGeometry(19.05, 0.32, 0.36), schBlueTrim);
  schNorthBot.position.set(2.0, 0.18, -11.35);
  school.add(schNorthBot);
  const schNorthCap = new THREE.Mesh(new THREE.BoxGeometry(19.1, 0.16, 0.42), saffronMat);
  schNorthCap.position.set(2.0, 1.72, -11.35);
  school.add(schNorthCap);

  // East wall facing road (solid low boundary wall so school building + tricolor shine over it)
  const schEastWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 23.0), schCream);
  schEastWall.position.set(11.35, 0.78, 0);
  schEastWall.castShadow = true;
  school.add(schEastWall);
  const schEastBot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 23.05), schBlueTrim);
  schEastBot.position.set(11.35, 0.18, 0);
  school.add(schEastBot);
  const schEastCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 23.1), saffronMat);
  schEastCap.position.set(11.35, 1.62, 0);
  school.add(schEastCap);

  // SOUTH boundary wall split for DOUBLE IRON GATE at the SOUTH-EAST CORNER (दक्षिणी-पूरब दिशा के कोने पर)!
  const schSouthW = new THREE.Mesh(new THREE.BoxGeometry(12.85, 1.65, 0.32), schCream);
  schSouthW.position.set(-0.925, 0.82, 11.35);
  schSouthW.castShadow = true;
  school.add(schSouthW);
  const schSouthWBot = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.32, 0.36), schBlueTrim);
  schSouthWBot.position.set(-0.925, 0.18, 11.35);
  school.add(schSouthWBot);
  const schSouthWCap = new THREE.Mesh(new THREE.BoxGeometry(12.95, 0.16, 0.42), saffronMat);
  schSouthWCap.position.set(-0.925, 1.72, 11.35);
  school.add(schSouthWCap);

  const schSouthE = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.65, 0.32), schCream);
  schSouthE.position.set(10.9, 0.82, 11.35);
  schSouthE.castShadow = true;
  school.add(schSouthE);
  const schSouthEBot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.32, 0.36), schBlueTrim);
  schSouthEBot.position.set(10.9, 0.18, 11.35);
  school.add(schSouthEBot);
  const schSouthECap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.42), saffronMat);
  schSouthECap.position.set(10.9, 1.72, 11.35);
  school.add(schSouthECap);

  // SOUTH-EAST CORNER Double Iron Gate (दक्षिणी-पूरब कोने पर डबल लोहे का गेट) & concrete pillars
  [5.5, 10.5].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.75, 0.65), schCream);
    pil.position.set(px, 1.38, 11.35);
    pil.castShadow = true;
    school.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.84), saffronMat);
    cap.position.set(px, 2.86, 11.35);
    school.add(cap);
  });
  const schGateBarGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.95, 6);
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Group();
    leaf.position.set(8.0 + side * 2.25, 0, 11.35);
    leaf.rotation.y = side * 0.65;
    for (let bi = 0; bi < 6; bi++) {
      const bar = new THREE.Mesh(schGateBarGeo, darkMetalMat);
      bar.position.set(-side * (bi * 0.35), 1.08, 0);
      leaf.add(bar);
    }
    const gTop = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.07, 0.07), darkMetalMat);
    gTop.position.set(-side * 0.9, 2.02, 0);
    leaf.add(gTop);
    const gBot = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.07, 0.07), darkMetalMat);
    gBot.position.set(-side * 0.9, 0.25, 0);
    leaf.add(gBot);
    school.add(leaf);
  });

  // Large lush shade tree INSIDE the spacious school compound yard ("स्कूल के अंदर बड़ा सा पेड़")
  const schTree = new THREE.Group();
  schTree.position.set(7.2, 0, -6.2);
  const stBark = new THREE.MeshStandardMaterial({ color: 0x563c26, roughness: 0.95 });
  const stTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.56, 5.2, 8), stBark);
  stTrunk.position.y = 2.6;
  stTrunk.castShadow = true;
  schTree.add(stTrunk);
  [
    [0, 6.2, 0, 2.9, 0x2a5a24],
    [-1.4, 5.7, 1.1, 2.1, 0x38702a],
    [1.3, 5.8, -0.9, 2.2, 0x2f6426],
  ].forEach(([cx, cy, cz, cr, col]) => {
    const p = new THREE.Mesh(
      new THREE.IcosahedronGeometry(cr as number, 1),
      new THREE.MeshStandardMaterial({ color: col as number, roughness: 0.9, flatShading: true })
    );
    p.position.set(cx as number, cy as number, cz as number);
    p.scale.set(1.08, 0.78, 1.08);
    p.castShadow = true;
    schTree.add(p);
  });
  school.add(schTree);

  const schBody = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.2, 13.8), schYellow);
  schBody.position.set(-0.6, 2.1, 0);
  schBody.castShadow = true;
  school.add(schBody);
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 14.0), schCream);
  porchRoof.position.set(4.0, 3.35, 0);
  school.add(porchRoof);
  for (let pz = -6.0; pz <= 6.0; pz += 3.0) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.3, 0.35), schCream);
    pil.position.set(5.0, 1.65, pz);
    school.add(pil);
  }
  [-4.0, 0, 4.0].forEach((dz) => {
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.2, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x3b4d2b, roughness: 0.72 })
    );
    door.position.set(2.95, 1.1, dz);
    school.add(door);
  });
  const schSign = trackSign(
    createSignTexture(
      {
        width: 1024,
        height: 220,
        bg: '#f59e0b',
        border: '#1e3a8a',
        title: 'प्राथमिक विद्यालय कोनी',
        subtitle: 'PRIMARY SCHOOL KONI · पढ़ेगा इंडिया तभी तो बढ़ेगा इंडिया',
        titleColor: '#1e3a8a',
        subtitleColor: '#451a03',
        fontSize: 66,
        subFontSize: 24,
      },
      maxAnisotropy
    )
  );
  const schSignMesh = makeSignMesh(schSign, 11.2, 1.7);
  schSignMesh.rotation.y = Math.PI / 2;
  schSignMesh.position.set(5.15, 4.05, 0);
  school.add(schSignMesh);
  const flagDais = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.35, 12), concreteMat);
  flagDais.position.set(7.4, 0.17, 7.2);
  school.add(flagDais);
  const flagPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 6.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.4 })
  );
  flagPole.position.set(7.4, 3.2, 7.2);
  school.add(flagPole);
  const [fc, fctx] = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 160;
    return [c, c.getContext('2d')!];
  })();
  fctx.fillStyle = '#FF9933';
  fctx.fillRect(0, 0, 256, 54);
  fctx.fillStyle = '#FFFFFF';
  fctx.fillRect(0, 54, 256, 52);
  fctx.fillStyle = '#138808';
  fctx.fillRect(0, 106, 256, 54);
  fctx.strokeStyle = '#000080';
  fctx.lineWidth = 4;
  fctx.beginPath();
  fctx.arc(128, 80, 20, 0, Math.PI * 2);
  fctx.stroke();
  const flagTex = new THREE.CanvasTexture(fc);
  flagTex.colorSpace = THREE.SRGBColorSpace;
  const tricolor = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 1.18, 8, 1),
    new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.85 })
  );
  tricolor.position.set(8.32, 5.65, 7.2);
  school.add(tricolor);
  flags.push(tricolor);
  root.add(school);

  // =========================================================================
  // 8. COMMUNITY TOILET (Between Roads), 15-15 HOUSES, PANCHAYAT BHAWAN,
  //    DEEP VILLAGE CONTINUATION, & 2-FLOOR SHARMA NIWAS BRANCH
  // =========================================================================
  const toilet = new THREE.Group();
  toilet.position.set(4.0, 0, -548.0);
  toilet.rotation.y = 0;
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.15, 5.4), makePlasterMat(0xcde6f5, tex.plasterBump));
  tBody.position.y = 1.57;
  tBody.castShadow = true;
  toilet.add(tBody);
  const tBand = new THREE.Mesh(
    new THREE.BoxGeometry(5.72, 0.44, 5.52),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 })
  );
  tBand.position.y = 3.0;
  toilet.add(tBand);
  [-1.4, 1.4].forEach((dx) => {
    const d = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 2.0, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.55 })
    );
    d.position.set(dx, 1.0, 2.72);
    toilet.add(d);
  });
  const tTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.98, 10),
    new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.45 })
  );
  tTank.position.set(0.4, 3.72, 0);
  toilet.add(tTank);
  const tSign = trackSign(
    createSignTexture(
      {
        bg: '#0369a1',
        border: '#facc15',
        title: 'सामुदायिक शौचालय',
        subtitle: '← पिपराइच मार्ग  |  कोनी गांव मार्ग →',
        fontSize: 48,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const tSignMesh = makeSignMesh(tSign, 5.4, 1.18);
  tSignMesh.position.set(0, 3.8, 2.78);
  toilet.add(tSignMesh);
  root.add(toilet);

  // 15–15 Houses lining BOTH sides of the inner village road (x=+16, z=-555 to -639)
  for (let i = 0; i < 15; i++) {
    const hz = -555.0 - i * 6.0;
    addMohallaHouse(6.3, hz, 'east', i);
    addMohallaHouse(25.7, hz, 'west', i + 17);
  }

  // Grand North-facing 2-Floor House ("बड़ा सा 2 फ्लोर का घर उत्तर दिशा के ओर मुंह और ऊपर रेलिंग लगा है")
  // + WIDE OPEN FIELD ("बड़ा सा फ़ील्ड/जगह") with NEEM TREE RIGHT IN THE CENTER!
  const neemGateHouse = buildVillageHouse(0, 0, 10.6, 8.2, 3.8, 0xe8d6b8, 'east', false, 2);
  neemGateHouse.position.set(2.2, 0, -658.0);
  neemGateHouse.rotation.y = Math.PI / 2; // faces North (-Z)
  // Prominent iron balcony & rooftop terrace railing facing North (-Z) along top edge
  [4.28, 4.78, 8.22, 8.68].forEach((ry) => {
    const hr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 10.5), darkMetalMat);
    hr.position.set(4.2, ry, 0);
    neemGateHouse.add(hr);
  });
  const ngPicketGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6);
  for (let rz = -5.0; rz <= 5.05; rz += 0.62) {
    const pMid = new THREE.Mesh(ngPicketGeo, darkMetalMat);
    pMid.position.set(4.2, 4.32, rz);
    neemGateHouse.add(pMid);
    const pTop = new THREE.Mesh(ngPicketGeo, darkMetalMat);
    pTop.position.set(4.2, 8.28, rz);
    neemGateHouse.add(pTop);
  }
  const ngBalcSlab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.2, 10.8), concreteMat);
  ngBalcSlab.position.set(4.45, 3.88, 0);
  neemGateHouse.add(ngBalcSlab);
  root.add(neemGateHouse);
  // Open earthen/grassy field ("बड़ा सा फ़ील्ड") right in front (North) of the house
  const neemField = new THREE.Mesh(
    new THREE.BoxGeometry(18.0, 0.08, 16.5),
    new THREE.MeshStandardMaterial({ color: 0xa2b36e, roughness: 0.96 })
  );
  neemField.position.set(2.0, 0.04, -670.5);
  neemField.receiveShadow = true;
  root.add(neemField);
  // Soft inner dirt circle right under the Neem tree shade
  const neemDirt = new THREE.Mesh(
    new THREE.CircleGeometry(3.6, 18),
    new THREE.MeshStandardMaterial({ color: 0xbba47d, roughness: 0.98 })
  );
  neemDirt.rotation.x = -Math.PI / 2;
  neemDirt.position.set(2.0, 0.09, -670.5);
  root.add(neemDirt);
  // Lush NEEM tree standing RIGHT IN THE CENTER of the open field ("फ़ील्ड के बीच में नीम का पेड़")
  const neemCenterTree = new THREE.Group();
  neemCenterTree.position.set(2.0, 0, -670.5);
  const nmTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.48, 5.0, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.96 })
  );
  nmTrunk.position.set(0, 2.5, 0);
  nmTrunk.castShadow = true;
  neemCenterTree.add(nmTrunk);
  [
    [0, 6.2, 0, 2.8, 0x2f6829],
    [-1.5, 5.6, 0.9, 2.1, 0x3f7b31],
    [1.4, 5.7, -0.8, 2.15, 0x265822],
    [0.2, 5.4, 1.5, 1.7, 0x35702a],
  ].forEach(([cx, cy, cz, cr, col]) => {
    const p = new THREE.Mesh(
      new THREE.IcosahedronGeometry(cr as number, 1),
      new THREE.MeshStandardMaterial({ color: col as number, roughness: 0.9, flatShading: true })
    );
    p.position.set(cx as number, cy as number, cz as number);
    p.castShadow = true;
    neemCenterTree.add(p);
  });
  root.add(neemCenterTree);
  // Flanking houses beside the North-facing house & open field
  addMohallaHouse(-8.5, -658.0, 'east', 2);
  addMohallaHouse(-8.5, -667.5, 'east', 7);

  // Panchayat Bhawan Koni (LEFT / West side inside full boundary wall + front iron gate at z=-664)
  const panchayat = new THREE.Group();
  panchayat.position.set(2.8, 0, SHARMA_ROAD_Z);
  const pbGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
  const pbFloor = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 0.35, 15.8),
    new THREE.MeshStandardMaterial({ map: tex.paverMap, color: 0xffffff, roughness: 0.85 })
  );
  pbFloor.position.set(0.6, 0.17, 0);
  panchayat.add(pbFloor);

  // Full compound boundary wall around Panchayat Bhawan (cream + green plinth + saffron coping)
  const pbBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 15.8), creamMat);
  pbBackWall.position.set(-5.55, 0.78, 0);
  pbBackWall.castShadow = true;
  panchayat.add(pbBackWall);
  const pbBackCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 15.9), saffronMat);
  pbBackCap.position.set(-5.55, 1.62, 0);
  panchayat.add(pbBackCap);

  [-7.75, 7.75].forEach((wz) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.55, 0.32), creamMat);
    sw.position.set(0.6, 0.78, wz);
    sw.castShadow = true;
    panchayat.add(sw);
    const swBot = new THREE.Mesh(new THREE.BoxGeometry(12.65, 0.3, 0.36), pbGreenMat);
    swBot.position.set(0.6, 0.17, wz);
    panchayat.add(swBot);
    const swCap = new THREE.Mesh(new THREE.BoxGeometry(12.7, 0.16, 0.42), saffronMat);
    swCap.position.set(0.6, 1.62, wz);
    panchayat.add(swCap);
  });

  [-5.05, 5.05].forEach((fz) => {
    const fw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 5.4), creamMat);
    fw.position.set(6.75, 0.78, fz);
    fw.castShadow = true;
    panchayat.add(fw);
    const fwBot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 5.44), pbGreenMat);
    fwBot.position.set(6.75, 0.17, fz);
    panchayat.add(fwBot);
    const fwCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 5.5), saffronMat);
    fwCap.position.set(6.75, 1.62, fz);
    panchayat.add(fwCap);
  });

  // Front double iron gate & concrete pillars facing East (+X)
  [-2.3, 2.3].forEach((pz) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.4, 0.62), creamMat);
    pil.position.set(6.75, 1.2, pz);
    pil.castShadow = true;
    panchayat.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.22, 0.78), saffronMat);
    cap.position.set(6.75, 2.5, pz);
    panchayat.add(cap);
  });
  const pbGateBarGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.8, 6);
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Group();
    leaf.position.set(6.75, 0, side * 2.02);
    leaf.rotation.y = side * -0.58;
    for (let bi = 0; bi < 6; bi++) {
      const bar = new THREE.Mesh(pbGateBarGeo, darkMetalMat);
      bar.position.set(0, 1.0, -side * (bi * 0.34));
      leaf.add(bar);
    }
    const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.95), darkMetalMat);
    gTop.position.set(0, 1.88, -side * 0.85);
    leaf.add(gTop);
    const gBot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.95), darkMetalMat);
    gBot.position.set(0, 0.22, -side * 0.85);
    leaf.add(gBot);
    panchayat.add(leaf);
  });

  const pbBody = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.8, 12.0), creamMat);
  pbBody.position.set(-0.6, 2.6, 0);
  pbBody.castShadow = true;
  panchayat.add(pbBody);
  [-2.6, 1.4].forEach((wx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.25, 0.16), winMat);
    sw.position.set(wx, 2.6, 6.02);
    panchayat.add(sw);
    const swFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.48, 0.1), saffronMat);
    swFrame.position.set(wx, 2.6, 6.0);
    panchayat.add(swFrame);
  });
  const pbBandTop = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.42, 12.2), saffronMat);
  pbBandTop.position.set(-0.6, 4.8, 0);
  panchayat.add(pbBandTop);
  const pbBandBot = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.42, 12.2), pbGreenMat);
  pbBandBot.position.set(-0.6, 0.65, 0);
  panchayat.add(pbBandBot);
  for (let pz = -4.5; pz <= 4.5; pz += 3.0) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 3.9, 10), creamMat);
    col.position.set(4.1, 2.15, pz);
    panchayat.add(col);
  }
  const pbPorch = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 11.4), concreteMat);
  pbPorch.position.set(4.1, 4.15, 0);
  panchayat.add(pbPorch);
  const pbSign = trackSign(
    createSignTexture(
      {
        width: 1024,
        height: 220,
        bg: '#f8fafc',
        border: '#15803d',
        accentStripe: '#ea580c',
        title: 'पंचायत भवन कोनी',
        subtitle: 'GRAM PANCHAYAT KONI · विकास खंड',
        titleColor: '#14532d',
        subtitleColor: '#9a3412',
        fontSize: 70,
        subFontSize: 24,
      },
      maxAnisotropy
    )
  );
  const pbSignMesh = makeSignMesh(pbSign, 9.6, 1.6);
  pbSignMesh.rotation.y = Math.PI / 2;
  pbSignMesh.position.set(4.38, 5.05, 0);
  panchayat.add(pbSignMesh);
  const pbLight = new THREE.PointLight(0xffd27f, 0, 20, 1.6);
  pbLight.position.set(5.4, 3.6, 0);
  panchayat.add(pbLight);
  eveningLights.push(pbLight);
  root.add(panchayat);

  // --- Narrow Roadside Drain ("पतली नाली") along west edge of inner village road flowing East into half-size Pond ---
  const drainLen = 212.0;
  const drainWaterMat = new THREE.MeshStandardMaterial({
    color: 0x164e63,
    roughness: 0.16,
    metalness: 0.35,
  });
  const drainCurb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, drainLen), concreteMat);
  drainCurb.position.set(11.45, 0.12, -552.0 - drainLen / 2);
  root.add(drainCurb);
  const drainCurbR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, drainLen), concreteMat);
  drainCurbR.position.set(12.55, 0.12, -552.0 - drainLen / 2);
  root.add(drainCurbR);
  const drainWater = new THREE.Mesh(new THREE.PlaneGeometry(0.92, drainLen), drainWaterMat);
  drainWater.rotation.x = -Math.PI / 2;
  drainWater.position.set(12.0, 0.09, -552.0 - drainLen / 2);
  root.add(drainWater);
  // Concrete culvert slab bridging the drain in front of Panchayat Bhawan gate
  const pbBridge = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 4.9), concreteMat);
  pbBridge.position.set(12.0, 0.25, SHARMA_ROAD_Z);
  pbBridge.receiveShadow = true;
  root.add(pbBridge);
  // East-turn feeder culvert spout carrying roadside drain water into West bank of East-shifted Pond (x=17)
  const outfallPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 5.2, 10), concreteMat);
  outfallPipe.rotation.z = Math.PI / 2;
  outfallPipe.position.set(14.5, 0.16, POND_CENTER_Z);
  root.add(outfallPipe);
  const outfallStream = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.44, 0.48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
  );
  outfallStream.position.set(17.15, 0.09, POND_CENTER_Z);
  root.add(outfallStream);

  // --- HALF-SIZE VILLAGE POND SHIFTED EAST (26, -764) — 18x18 basin, 10–10 homes on West side ---
  const pondGroup = new THREE.Group();
  pondGroup.position.set(POND_CENTER_X, 0, POND_CENTER_Z);
  const pondBankMat = new THREE.MeshStandardMaterial({ color: 0x8a7250, roughness: 0.96 });
  // Earthen embankment apron surrounding half-size pond
  const pondApron = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.18, 22.0), pondBankMat);
  pondApron.position.y = 0.05;
  pondApron.receiveShadow = true;
  pondGroup.add(pondApron);
  // Water surface (18 × 18 -> x=17..35, z=-773..-755 matching collider exactly)
  const pondWater = new THREE.Mesh(
    new THREE.PlaneGeometry(18.0, 18.0),
    new THREE.MeshStandardMaterial({
      color: 0x0e7490,
      roughness: 0.12,
      metalness: 0.45,
      emissive: 0x083344,
      emissiveIntensity: 0.25,
    })
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = 0.15;
  pondGroup.add(pondWater);
  // Brick bathing ghat steps on south bank
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.72), brickMat);
    step.position.set(0.0, 0.12 + s * 0.12, 9.0 + s * 0.62);
    pondGroup.add(step);
  }
  // Floating lotus pads across shrunk pond
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  [
    [-5.2, -4.4], [-3.0, 3.6], [4.2, -5.0], [5.8, 2.8], [0.8, 0.6], [-1.6, -5.2], [5.4, -1.6],
  ].forEach(([lx, lz]) => {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.76, 10), lotusMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(lx, 0.17, lz);
    pondGroup.add(pad);
  });
  const pondSign = trackSign(
    createSignTexture(
      {
        bg: '#0c4a6e',
        border: '#7dd3fc',
        title: 'कोनी गांव तालाब (पूरब)',
        subtitle: 'पश्चिम में 10–10 घर · नाली का पानी तालाब में',
        fontSize: 46,
        subFontSize: 21,
      },
      maxAnisotropy
    )
  );
  const pondSignMesh = makeSignMesh(pondSign, 5.2, 1.15);
  pondSignMesh.position.set(2.0, 2.15, 11.4);
  pondGroup.add(pondSignMesh);
  const pSignPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.9, 8), darkMetalMat);
  pSignPole.position.set(2.0, 0.95, 11.26);
  pondGroup.add(pSignPole);

  // Perimeter ring roads & drains scaled tightly around the half-size pond (±12.6 / ±10.6)
  const pRingMat = new THREE.MeshStandardMaterial({ map: tex.villageRoadMap, color: 0xded3c2, roughness: 0.92 });
  const pDrainMat = new THREE.MeshStandardMaterial({ color: 0x164e63, roughness: 0.16, metalness: 0.35 });
  const pRoadW = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 28.4), pRingMat);
  pRoadW.rotation.x = -Math.PI / 2;
  pRoadW.position.set(-12.6, 0.04, 0);
  pondGroup.add(pRoadW);
  const pRoadE = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 28.4), pRingMat);
  pRoadE.rotation.x = -Math.PI / 2;
  pRoadE.position.set(12.6, 0.04, 0);
  pondGroup.add(pRoadE);
  const pRoadN = new THREE.Mesh(new THREE.PlaneGeometry(28.4, 3.2), pRingMat);
  pRoadN.rotation.x = -Math.PI / 2;
  pRoadN.position.set(0, 0.04, -12.6);
  pondGroup.add(pRoadN);
  const pRoadS = new THREE.Mesh(new THREE.PlaneGeometry(28.4, 3.2), pRingMat);
  pRoadS.rotation.x = -Math.PI / 2;
  pRoadS.position.set(0, 0.04, 12.6);
  pondGroup.add(pRoadS);
  const pDrainW = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 21.2), pDrainMat);
  pDrainW.rotation.x = -Math.PI / 2;
  pDrainW.position.set(-10.6, 0.08, 0);
  pondGroup.add(pDrainW);
  const pDrainE = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 21.2), pDrainMat);
  pDrainE.rotation.x = -Math.PI / 2;
  pDrainE.position.set(10.6, 0.08, 0);
  pondGroup.add(pDrainE);
  const pDrainN = new THREE.Mesh(new THREE.PlaneGeometry(21.2, 0.62), pDrainMat);
  pDrainN.rotation.x = -Math.PI / 2;
  pDrainN.position.set(0, 0.08, -10.6);
  pondGroup.add(pDrainN);
  root.add(pondGroup);

  // --- 10–10 NEAT HOMES ON NEWLY OPENED WEST SIDE + EAST/NORTH/SOUTH POND HOMES ---
  const pondHouseCoords: { x: number; z: number; rotY: number; col: number }[] = [];
  const phColors = [0xd8b48a, 0x99b8a4, 0xcab5a0, 0xadc6dc, 0xd9a88a, 0xc0d4a8, 0xe0be9f];
  const pushPondHouse = (hx: number, hz: number, rotY: number, col: number, isPondW = false) => {
    if (!isClearOfLinkAndPipRoads(hx, hz, 6.2)) return;
    // Keep Pond South warp (20, -734) & camera (21.6, -726.8) completely unobstructed
    if (hx >= 14.5 && hx <= 27.5 && hz >= -744 && hz <= -720) return;
    // Prevent South-bank overflow homes from stacking on top of the 10–10 West-side homes
    if (!isPondW && hx >= -2.5 && hx <= 11.5 && hz >= -778 && hz <= -719) return;
    pondHouseCoords.push({ x: hx, z: hz, rotY, col });
  };
  // 10–10 (20) dedicated West-side houses lining the newly opened West side of the shrunk East pond!
  for (let r = 0; r < 10; r++) {
    const wz = -774.0 + r * 5.6;
    pushPondHouse(1.4, wz, 0, phColors[r % phColors.length], true);
    pushPondHouse(8.0, wz, 0, phColors[(r + 3) % phColors.length], true);
  }
  // 35 houses along East bank
  for (let i = 0; i < 35; i++) {
    const col = Math.floor(i / 10);
    const row = i % 10;
    pushPondHouse(
      POND_CENTER_X + 18.0 + col * 7.6,
      POND_CENTER_Z - 26 + row * 5.9,
      Math.PI,
      phColors[(i + 2) % phColors.length]
    );
  }
  // 35 houses along North bank (cleanly north of pRoadN/kmLinkA with open center & east courtyard for Kali Mata Ji Mandir!)
  for (let i = 0; i < 35; i++) {
    const row = Math.floor(i / 10);
    const ci = i % 10;
    if ((row === 0 && ci >= 2 && ci <= 6) || (row === 1 && ci >= 2 && ci <= 5)) continue;
    pushPondHouse(
      POND_CENTER_X - 30 + ci * 6.0,
      POND_CENTER_Z - 24.8 - row * 8.0,
      -Math.PI / 2,
      phColors[(i + 4) % phColors.length]
    );
  }

  // --- KALI MATA JI MANDIR ("तालाब के उत्तर दिशा में 2 घरों के बीच पूरब की ओर") ---
  const kaliGroup = new THREE.Group();
  kaliGroup.position.set(KALI_MATA_X, 0, KALI_MATA_Z);
  kaliGroup.rotation.y = Math.PI / 2; // Facing East (+X) toward morning sun!
  const kmPlinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.48, 7.2), makePlasterMat(0xe5d3b3, tex.plasterBump, 0.85));
  kmPlinth.position.y = 0.24;
  kmPlinth.receiveShadow = true;
  kmPlinth.castShadow = true;
  kaliGroup.add(kmPlinth);
  const kmTrim = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.16, 7.4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 }));
  kmTrim.position.y = 0.5;
  kaliGroup.add(kmTrim);
  // Sanctum walls & open East archway
  const kmBody = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.2, 4.4), makePlasterMat(0xfef2f2, tex.plasterBump, 0.82));
  kmBody.position.set(0, 2.15, -0.4);
  kmBody.castShadow = true;
  kaliGroup.add(kmBody);
  const kmBand = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.28, 4.6), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.68 }));
  kmBand.position.set(0, 3.65, -0.4);
  kaliGroup.add(kmBand);
  // Dark sacred doorway + flanking red pillars & lintel
  const kmDoor = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.35, 0.22), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.75 }));
  kmDoor.position.set(0, 1.72, 1.82);
  kaliGroup.add(kmDoor);
  [-1.08, 1.08].forEach((px) => {
    const kPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 2.48, 8), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 }));
    kPillar.position.set(px, 1.76, 2.02);
    kaliGroup.add(kPillar);
  });
  const kmLintel = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 0.45), goldMat);
  kmLintel.position.set(0, 2.95, 1.98);
  kaliGroup.add(kmLintel);
  // Kali Mata idol inside with golden halo, red chunari, garland, eyes & trishul
  const kmHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.62, 20),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  kmHalo.position.set(0, 2.05, 1.95);
  kaliGroup.add(kmHalo);
  const kmIdol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.38, 12), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 }));
  kmIdol.position.set(0, 1.36, 1.99);
  kaliGroup.add(kmIdol);
  const kmChunari = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.5, 0.78, 12), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }));
  kmChunari.position.set(0, 1.15, 2.0);
  kaliGroup.add(kmChunari);
  const kmGarland = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.055, 8, 16), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 }));
  kmGarland.rotation.x = Math.PI / 2 - 0.5;
  kmGarland.position.set(0, 1.56, 2.24);
  kaliGroup.add(kmGarland);
  const kmHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42 }));
  kmHead.position.set(0, 2.06, 2.02);
  kaliGroup.add(kmHead);
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
    eye.position.set(ex, 2.08, 2.24);
    kaliGroup.add(eye);
  });
  const kmBindi = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  kmBindi.position.set(0, 2.16, 2.24);
  kaliGroup.add(kmBindi);
  const kmTongue = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.04), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
  kmTongue.position.set(0, 1.97, 2.25);
  kaliGroup.add(kmTongue);
  const kmCrown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.46, 8), goldMat);
  kmCrown.position.set(0, 2.44, 2.02);
  kaliGroup.add(kmCrown);
  // Golden Trishul beside Maa Kali
  const kmTrishulShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.05, 6), goldMat);
  kmTrishulShaft.position.set(0.65, 1.65, 2.14);
  kaliGroup.add(kmTrishulShaft);
  const kmTrishulBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.04), goldMat);
  kmTrishulBar.position.set(0.65, 2.42, 2.14);
  kaliGroup.add(kmTrishulBar);
  [-0.14, 0, 0.14].forEach((tx, ti) => {
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.03, ti === 1 ? 0.34 : 0.24, 6), goldMat);
    prong.position.set(0.65 + tx, ti === 1 ? 2.66 : 2.56, 2.14);
    kaliGroup.add(prong);
  });
  // Carved stepped Shikhara spire + brass kalash + red flag
  const kmSpire1 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.4, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.68 }));
  kmSpire1.rotation.y = Math.PI / 4;
  kmSpire1.position.set(0, 4.95, -0.4);
  kmSpire1.castShadow = true;
  kaliGroup.add(kmSpire1);
  const kmSpire2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.6, 4), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 }));
  kmSpire2.rotation.y = Math.PI / 4;
  kmSpire2.position.set(0, 6.25, -0.4);
  kaliGroup.add(kmSpire2);
  const kmKalash = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), goldMat);
  kmKalash.position.set(0, 7.2, -0.4);
  kaliGroup.add(kmKalash);
  const kmFlag = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 3), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 }));
  kmFlag.rotation.z = -Math.PI / 2;
  kmFlag.position.set(0.38, 7.55, -0.4);
  kaliGroup.add(kmFlag);
  flags.push(kmFlag);
  // Hindi signboard facing East (+X)
  const kmSignSpec = trackSign(
    createSignTexture(
      {
        width: 768,
        height: 170,
        bg: '#7f1d1d',
        border: '#facc15',
        accentStripe: '#ea580c',
        title: 'काली माता जी मंदिर',
        subtitle: 'KALI MATA MANDIR · पूरब मुखी (तालाब उत्तर)',
        titleColor: '#fef08a',
        subtitleColor: '#fee2e2',
        fontSize: 62,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const kmSignMesh = makeSignMesh(kmSignSpec, 4.4, 0.96);
  kmSignMesh.position.set(0, 3.35, 2.02);
  kaliGroup.add(kmSignMesh);
  const kmLight = new THREE.PointLight(0xff9a76, 0, 22, 1.5);
  kmLight.position.set(0, 3.1, 3.2);
  kaliGroup.add(kmLight);
  eveningLights.push(kmLight);
  root.add(kaliGroup);
  // 35 houses along South-West & South-East banks (leaving center village road & drain wide open!)
  for (let i = 0; i < 35; i++) {
    const side = i < 18 ? -1 : 1;
    const idx = i < 18 ? i : i - 18;
    const rx = idx % 6;
    const rz = Math.floor(idx / 6);
    pushPondHouse(
      POND_CENTER_X + side * (11.5 + rx * 6.5),
      POND_CENTER_Z + 22.0 + rz * 7.8,
      Math.PI / 2,
      phColors[(i + 5) % phColors.length]
    );
  }
  const phBodyGeo = new THREE.BoxGeometry(5.2, 3.2, 5.2);
  const phRoofGeo = new THREE.BoxGeometry(5.5, 0.35, 5.5);
  const phBodies = new THREE.InstancedMesh(
    phBodyGeo,
    new THREE.MeshStandardMaterial({
      map: tex.houseFacadeMap,
      color: 0xffffff,
      roughness: 0.88,
    }),
    pondHouseCoords.length
  );
  const phRoofs = new THREE.InstancedMesh(phRoofGeo, concreteMat, pondHouseCoords.length);
  const phDum = new THREE.Object3D();
  const phClr = new THREE.Color();
  pondHouseCoords.forEach((ph, idx) => {
    phDum.position.set(ph.x, 1.6, ph.z);
    phDum.rotation.set(0, ph.rotY, 0);
    phDum.scale.set(1, 1 + (idx % 3 === 0 ? 0.55 : 0), 1);
    phDum.updateMatrix();
    phBodies.setMatrixAt(idx, phDum.matrix);
    phClr.setHex(ph.col);
    phBodies.setColorAt(idx, phClr);
    phDum.position.set(ph.x, 3.35 * (idx % 3 === 0 ? 1.28 : 1), ph.z);
    phDum.scale.set(1, 1, 1);
    phDum.updateMatrix();
    phRoofs.setMatrixAt(idx, phDum.matrix);
  });
  phBodies.computeBoundingSphere();
  phRoofs.computeBoundingSphere();
  if (phBodies.instanceColor) phBodies.instanceColor.needsUpdate = true;
  root.add(phBodies, phRoofs);

  // --- East Road Branch off Panchayat (z=-690): 15–15 SMALL HOUSES (front row 5+5 + 2 backing rows each side),
  //     big 2-fl house on Left (North), South Alley (x=72) leading to West-side GRAND 2-FLOOR SHARMA NIWAS,
  //     plus 50–50 instanced village homes flanking the alley neighborhood! ---
  [28, 35.5, 43, 50.5, 58].forEach((hx, idx) => {
    addMohallaHouse(hx, SHARMA_ROAD_Z + 7.2, 'north', idx + 1);
    addMohallaHouse(hx, SHARMA_ROAD_Z - 7.2, 'south', idx + 6);
  });
  // Backing rows (10 more on each side = 15–15 total) + 50–50 flanking houses around Sharma Niwas via fast InstancedMesh
  const eastFlankCoords: { x: number; z: number; rotY: number; col: number }[] = [];
  [28, 35.5, 43, 50.5, 58].forEach((hx, idx) => {
    // 2 extra rows south (skipping behind x=58 where Sharma Niwas sits!) and 2 extra rows north
    if (hx <= 51) {
      eastFlankCoords.push({ x: hx, z: SHARMA_ROAD_Z + 14.5, rotY: 0, col: phColors[(idx + 1) % phColors.length] });
      eastFlankCoords.push({ x: hx, z: SHARMA_ROAD_Z + 22.0, rotY: 0, col: phColors[(idx + 3) % phColors.length] });
    } else {
      eastFlankCoords.push({ x: hx - 20.5, z: SHARMA_ROAD_Z + 29.5, rotY: 0, col: phColors[(idx + 1) % phColors.length] });
      eastFlankCoords.push({ x: hx - 13.0, z: SHARMA_ROAD_Z + 29.5, rotY: 0, col: phColors[(idx + 3) % phColors.length] });
    }
    eastFlankCoords.push({ x: hx, z: SHARMA_ROAD_Z - 15.0, rotY: 0, col: phColors[(idx + 2) % phColors.length] });
    eastFlankCoords.push({ x: hx, z: SHARMA_ROAD_Z - 22.5, rotY: 0, col: phColors[(idx + 4) % phColors.length] });
  });
  // 50 homes south-west cluster (clear of mohalla-e-15 at x=22.4..29.0) & 50 homes east flank (clear of alley-entry-house)
  for (let i = 0; i < 50; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    eastFlankCoords.push({
      x: 34.5 + col * 6.8,
      z: -628.0 + row * 6.4,
      rotY: (i % 2) * Math.PI,
      col: phColors[(i + 1) % phColors.length],
    });
    eastFlankCoords.push({
      x: 94.0 + col * 7.2,
      z: -678.0 + row * 6.6,
      rotY: Math.PI / 2,
      col: phColors[(i + 3) % phColors.length],
    });
  }
  const efBodies = new THREE.InstancedMesh(
    phBodyGeo,
    new THREE.MeshStandardMaterial({
      map: tex.houseFacadeMap,
      color: 0xffffff,
      roughness: 0.88,
    }),
    eastFlankCoords.length
  );
  const efRoofs = new THREE.InstancedMesh(phRoofGeo, concreteMat, eastFlankCoords.length);
  eastFlankCoords.forEach((eh, idx) => {
    const tall = idx % 5 === 0 ? 1.48 : 1;
    phDum.position.set(eh.x, 1.6 * tall, eh.z);
    phDum.rotation.set(0, eh.rotY, 0);
    phDum.scale.set(0.96, tall, 0.96);
    phDum.updateMatrix();
    efBodies.setMatrixAt(idx, phDum.matrix);
    phClr.setHex(eh.col);
    efBodies.setColorAt(idx, phClr);
    phDum.position.set(eh.x, 3.2 * tall + 0.14, eh.z);
    phDum.scale.set(0.98, 1, 0.98);
    phDum.updateMatrix();
    efRoofs.setMatrixAt(idx, phDum.matrix);
  });
  efBodies.computeBoundingSphere();
  efRoofs.computeBoundingSphere();
  if (efBodies.instanceColor) efBodies.instanceColor.needsUpdate = true;
  root.add(efBodies, efRoofs);

  // Big 2-floor house on Left (North side of East road, past the south alley, facing South +Z)
  const eastBig2Fl = buildVillageHouse(0, 0, 7.6, 10.6, 3.8, 0xe8cfb4, 'east', false, 2);
  eastBig2Fl.position.set(84.0, 0, SHARMA_ROAD_Z - 10.5);
  eastBig2Fl.rotation.y = -Math.PI / 2;
  root.add(eastBig2Fl);

  // 1–2 floor corner house right at the start of the South Alley leading to Sharma Niwas
  root.add(buildVillageHouse(78.6, -682.6, 5.8, 6.0, 3.5, 0xded2bd, 'west', false, 2));

  // Courtyard paved apron along the East side of South Alley ("रोड के उस पार") for Sharma Niwas & 2 small homes
  const snYard = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.14, 33.5),
    new THREE.MeshStandardMaterial({ map: tex.paverMap, color: 0xe6dcc8, roughness: 0.85 })
  );
  snYard.position.set(80.2, 0.07, -659.2);
  snYard.receiveShadow = true;
  root.add(snYard);

  // GRAND 2-FLOOR SHARMA NIWAS (East side of South alley — "रोड के उस पार", facing West -X onto x=72)
  const sharmaHouse = new THREE.Group();
  sharmaHouse.position.set(82.0, 0, -668.0);
  sharmaHouse.rotation.y = Math.PI;
  const snCreamMat = makePlasterMat(0xf4ead5, tex.plasterBump, 0.84);
  const snTerraMat = makePlasterMat(0xb84a27, tex.plasterBump, 0.8);
  const snLitWinMat = makeWindowMat();

  // Ground floor plinth & main block (8.8 × 3.7 × 11.6)
  const snPlinth = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.34, 12.1), snTerraMat);
  snPlinth.position.set(0.1, 0.17, 0);
  sharmaHouse.add(snPlinth);
  const snGround = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.7, 11.6), snCreamMat);
  snGround.position.set(0, 2.02, 0);
  snGround.castShadow = true;
  sharmaHouse.add(snGround);

  // Ground-floor wooden door + framed windows on East front facade (+X)
  const snMainDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 2.45, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 })
  );
  snMainDoor.position.set(4.42, 1.56, 0);
  sharmaHouse.add(snMainDoor);
  const snDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.68, 2.15), snTerraMat);
  snDoorFrame.position.set(4.38, 1.62, 0);
  sharmaHouse.add(snDoorFrame);
  [-3.4, 3.4].forEach((wz) => {
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.65, 1.85), snTerraMat);
    wFrame.position.set(4.38, 2.15, wz);
    sharmaHouse.add(wFrame);
    const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.38, 1.58), snLitWinMat);
    wPane.position.set(4.42, 2.15, wz);
    sharmaHouse.add(wPane);
    const wHood = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 2.05), concreteMat);
    wHood.position.set(4.72, 3.04, wz);
    sharmaHouse.add(wHood);
  });

  // Balcony slab projecting East (+X) at 2nd floor level
  const snBalcSlab = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.28, 12.0), concreteMat);
  snBalcSlab.position.set(0.45, 3.92, 0);
  snBalcSlab.castShadow = true;
  sharmaHouse.add(snBalcSlab);
  const snBalcFascia = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.22, 12.1), snTerraMat);
  snBalcFascia.position.set(0.45, 3.74, 0);
  sharmaHouse.add(snBalcFascia);

  // Second floor body recessed to leave a spacious front East balcony (x = 3.6 .. 5.45)
  const snSecond = new THREE.Mesh(new THREE.BoxGeometry(8.0, 3.4, 11.2), snCreamMat);
  snSecond.position.set(-0.4, 5.75, 0);
  snSecond.castShadow = true;
  sharmaHouse.add(snSecond);
  // Corner pilasters on 2nd floor
  [-5.45, 5.45].forEach((pz) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.55, 0.48), snTerraMat);
    pil.position.set(3.55, 5.75, pz);
    sharmaHouse.add(pil);
  });
  // Upper floor balcony door + flanking glass windows
  const snUpDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 2.25, 1.45),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.65 })
  );
  snUpDoor.position.set(3.62, 5.2, 0);
  sharmaHouse.add(snUpDoor);
  [-3.2, 3.2].forEach((wz) => {
    const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.38, 1.65), snLitWinMat);
    wPane.position.set(3.62, 5.65, wz);
    sharmaHouse.add(wPane);
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.62, 1.9), snTerraMat);
    wFrame.position.set(3.58, 5.65, wz);
    sharmaHouse.add(wFrame);
  });

  // Continuous BLACK IRON BALCONY RAILING along entire 2nd-floor East front & side returns
  const railFrontTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 11.8), darkMetalMat);
  railFrontTop.position.set(5.3, 5.12, 0);
  sharmaHouse.add(railFrontTop);
  const railFrontMid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 11.8), darkMetalMat);
  railFrontMid.position.set(5.3, 4.58, 0);
  sharmaHouse.add(railFrontMid);
  const railPicketGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.08, 6);
  for (let rz = -5.7; rz <= 5.75; rz += 0.48) {
    const picket = new THREE.Mesh(railPicketGeo, darkMetalMat);
    picket.position.set(5.3, 4.58, rz);
    sharmaHouse.add(picket);
  }
  [-5.85, 5.85].forEach((rz) => {
    const sideTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.1), darkMetalMat);
    sideTop.position.set(4.45, 5.12, rz);
    sharmaHouse.add(sideTop);
    [3.8, 4.3, 4.8].forEach((rx) => {
      const sp = new THREE.Mesh(railPicketGeo, darkMetalMat);
      sp.position.set(rx, 4.58, rz);
      sharmaHouse.add(sp);
    });
  });

  // Roof slab, parapet, small stair room & black water tank
  const snRoof = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.3, 11.8), concreteMat);
  snRoof.position.set(-0.3, 7.55, 0);
  sharmaHouse.add(snRoof);
  const snParapet = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.72, 11.8), snTerraMat);
  snParapet.position.set(-0.3, 7.9, 0);
  sharmaHouse.add(snParapet);
  const snMumty = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 3.0), snCreamMat);
  snMumty.position.set(-2.0, 9.0, 2.2);
  sharmaHouse.add(snMumty);
  const snTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 1.35, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
  );
  snTank.position.set(-1.8, 8.9, -2.5);
  sharmaHouse.add(snTank);

  // Prominent bold "शर्मा निवास" roof crown signboard facing East (+X) onto the South Alley
  const snTopSpec = trackSign(
    createSignTexture(
      {
        width: 1024,
        height: 220,
        bg: '#7f1d1d',
        border: '#facc15',
        accentStripe: '#ea580c',
        title: 'शर्मा निवास',
        subtitle: 'SHARMA NIWAS · 2 FLOOR',
        titleColor: '#fef08a',
        subtitleColor: '#fde68a',
        fontSize: 94,
        subFontSize: 28,
      },
      maxAnisotropy
    )
  );
  const snTopSign = makeSignMesh(snTopSpec, 8.6, 1.85);
  snTopSign.position.set(4.15, 8.95, 0);
  snTopSign.rotation.y = Math.PI / 2;
  sharmaHouse.add(snTopSign);

  const snLight = new THREE.PointLight(0xffd27f, 0, 24, 1.5);
  snLight.position.set(7.2, 4.2, 0);
  sharmaHouse.add(snLight);
  eveningLights.push(snLight);
  root.add(sharmaHouse);

  // Lower Front Iron Gate & Small Arched Foyer ("नीचे गेट और थोड़ा सा द्वार") facing West (-X) across the alley
  const gateGroup = new THREE.Group();
  gateGroup.position.set(75.8, 0, -668.0);
  gateGroup.rotation.y = -Math.PI / 2;
  [-2.35, 2.35].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.05, 0.65), snCreamMat);
    pil.position.set(px, 1.52, 0);
    pil.castShadow = true;
    gateGroup.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.84), snTerraMat);
    cap.position.set(px, 3.16, 0);
    gateGroup.add(cap);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), makeBulbMat());
    lamp.position.set(px, 3.44, 0);
    gateGroup.add(lamp);
  });
  // Small overhead foyer canopy beam ("द्वार") + plaque
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 1.15), snTerraMat);
  archBeam.position.set(0, 3.02, -0.35);
  gateGroup.add(archBeam);
  const snGateSignSpec = trackSign(
    createSignTexture(
      {
        bg: '#7f1d1d',
        border: '#facc15',
        title: 'शर्मा निवास द्वार',
        subtitle: 'SHARMA NIWAS GATE',
        titleColor: '#fef08a',
        subtitleColor: '#fde68a',
        fontSize: 48,
        subFontSize: 22,
      },
      maxAnisotropy
    )
  );
  const snGateSignMesh = makeSignMesh(snGateSignSpec, 3.8, 0.8);
  snGateSignMesh.position.set(0, 3.55, 0.24);
  gateGroup.add(snGateSignMesh);

  // Double black iron gate bars (slightly ajar inviting center entryway)
  const barGeo = new THREE.CylinderGeometry(0.03, 0.03, 2.15, 6);
  for (let gx = -1.95; gx <= 1.95; gx += 0.32) {
    if (Math.abs(gx) < 0.62) continue;
    const bar = new THREE.Mesh(barGeo, darkMetalMat);
    bar.position.set(gx, 1.18, 0);
    gateGroup.add(bar);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.08, 0.08), darkMetalMat);
  topRail.position.set(0, 2.26, 0);
  gateGroup.add(topRail);
  // Flanking low compound wall + iron railings on both sides of the gate
  [-4.35, 4.35].forEach((fx) => {
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.3), snCreamMat);
    lowWall.position.set(fx, 0.45, 0);
    gateGroup.add(lowWall);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.07, 0.07), darkMetalMat);
    railTop.position.set(fx, 1.85, 0);
    gateGroup.add(railTop);
    for (let rx = fx - 1.45; rx <= fx + 1.45; rx += 0.48) {
      const rBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.95, 6), darkMetalMat);
      rBar.position.set(rx, 1.38, 0);
      gateGroup.add(rBar);
    }
  });
  root.add(gateGroup);

  // 2 small 2-floor houses beside Sharma Niwas on the East side along the South Alley
  addMohallaHouse(81.2, -656.0, 'west', 3, true);
  addMohallaHouse(81.2, -647.0, 'west', 8, true);

  // --- 3 SMALL 2-FLOOR WINDOW-ONLY HOUSES (NO DOORS!) DIRECTLY ACROSS FROM SHARMA NIWAS (West side x=63.2) ---
  const snFrontPalette = [0xefe3c8, 0xdce7df, 0xedd9cb];
  [-674.8, -668.0, -661.2].forEach((fz, idx) => {
    const fg = new THREE.Group();
    fg.position.set(63.2, 0, fz);
    const wallMat = makePlasterMat(snFrontPalette[idx], tex.plasterBump, 0.85);
    const trimMat = makePlasterMat(idx === 1 ? 0x3b6e5c : 0x9a462a, tex.plasterBump, 0.8);
    // Plinth & main compact 2-floor block (6.0 deep X × 5.6 wide Z × 6.4 tall — matches colliders sharma-front-1..3)
    const fPlinth = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.34, 5.7), trimMat);
    fPlinth.position.y = 0.17;
    fg.add(fPlinth);
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(6.0, 6.2, 5.6), wallMat);
    fBody.position.y = 3.44;
    fBody.castShadow = true;
    fBody.receiveShadow = true;
    fg.add(fBody);
    const fBelt = new THREE.Mesh(new THREE.BoxGeometry(6.28, 0.24, 5.88), trimMat);
    fBelt.position.y = 3.42;
    fg.add(fBelt);
    const fParapet = new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.62, 5.84), trimMat);
    fParapet.position.y = 6.72;
    fg.add(fParapet);
    // Roof water tank
    const fTank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.82, 10),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
    );
    fTank.position.set(-1.4, 7.15, 1.0);
    fg.add(fTank);
    // ONLY barred glowing windows on BOTH floors facing East (+X) — NO FRONT DOOR anywhere!
    [1.92, 5.0].forEach((wy) => {
      [-1.42, 1.42].forEach((wz) => {
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.38, 1.48), trimMat);
        wFrame.position.set(3.02, wy, wz);
        fg.add(wFrame);
        const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.12, 1.24), snLitWinMat);
        wPane.position.set(3.05, wy, wz);
        fg.add(wPane);
        // Sun-hood chhajja
        const wHood = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 1.62), concreteMat);
        wHood.position.set(3.2, wy + 0.72, wz);
        fg.add(wHood);
        // Dark iron security grill bars across each window
        [-0.36, 0, 0.36].forEach((bz) => {
          const gBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.14, 0.05), darkMetalMat);
          gBar.position.set(3.15, wy, wz + bz);
          fg.add(gBar);
        });
        [-0.25, 0.25].forEach((by) => {
          const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.26), darkMetalMat);
          hBar.position.set(3.15, wy + by, wz);
          fg.add(hBar);
        });
      });
    });
    root.add(fg);
  });

  // =========================================================================
  // 9. SUBDIVIDED AGRICULTURAL FIELDS (15-15, 10-10, 15-15, 40-40 plots!)
  // =========================================================================
  const bundMat = new THREE.MeshStandardMaterial({ color: 0x7c6244, roughness: 0.98 });
  const fieldGeo = new THREE.BoxGeometry(1, 0.2, 1);
  const fMats = [
    new THREE.MeshStandardMaterial({ map: tex.mustardFieldMap, color: 0xffffff, roughness: 0.96 }),
    new THREE.MeshStandardMaterial({ map: tex.wheatFieldMap, color: 0xffffff, roughness: 0.96 }),
    new THREE.MeshStandardMaterial({ color: 0x5c8532, roughness: 0.96 }),
  ];

  const addFieldGrid = (
    side: 'west' | 'east',
    zStart: number,
    zEnd: number,
    cols: number,
    rows: number,
    plotWidth = 7.2
  ) => {
    const dir = side === 'west' ? -1 : 1;
    const totalDepth = Math.abs(zEnd - zStart);
    const cellD = totalDepth / rows;
    const gap = 0.45;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const x = dir * (6.2 + c * plotWidth + plotWidth / 2);
        const z = zStart - r * cellD - cellD / 2;
        const mIdx = (c + r + (side === 'east' ? 1 : 0)) % fMats.length;
        const patch = new THREE.Mesh(fieldGeo, fMats[mIdx]);
        patch.scale.set(plotWidth - gap, 1, cellD - gap);
        patch.position.set(x, 0.1, z);
        patch.receiveShadow = true;
        root.add(patch);
      }
    }
    const edgeBund = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, totalDepth), bundMat);
    edgeBund.position.set(dir * 5.95, 0.14, (zStart + zEnd) / 2);
    root.add(edgeBund);
  };

  // Stretch 1: 40–40 fields (5 cols × 8 rows = 40 plots each side; East stops at -53.5 leaving open field before 2-fl Gym house!)
  addFieldGrid('west', -38, -62, 5, 8, 6.4);
  addFieldGrid('east', -38, -53.5, 5, 8, 6.4);

  // Stretch 2: 50–50 fields (5 cols × 10 rows = 50 plots each side — clear of Tower wall at x=-32!)
  addFieldGrid('west', -91, -112, 5, 10, 5.0);
  addFieldGrid('east', -91, -112, 5, 10, 6.2);

  // Stretch 3: 25–25 fields (5 cols × 5 rows = 25 plots each side!)
  addFieldGrid('west', -129, -152, 5, 5, 6.0);
  addFieldGrid('east', -129, -152, 5, 5, 6.8);

  // Stretch 4: 60–60 fields (West Kacha Rd now aligns opposite East Kacha Rd at z=-194, so 60–60 is unbroken!)
  addFieldGrid('west', -218, -266, 6, 10, 6.0);
  addFieldGrid('east', -218, -266, 6, 10, 6.0);

  // Stretch 5: 80–80 far fields beyond the 70–70 pond-side village houses ("घरो के बाद दूर दूर तक 80-80 खेत, पेड़")
  // STRICTLY cleared off the Kali Mata -> Pipraich cement-brick link road & its 15–15 houses ("खेत भी नहीं हो")!
  for (let c = 0; c < 8; c++) {
    for (let r = 0; r < 10; r++) {
      const mIdx = (c + r) % fMats.length;
      const wx = -40.0 - c * 8.8;
      const wz = -726.0 - r * 10.2;
      if (isClearOfLinkAndPipRoads(wx, wz, 14.5)) {
        const pW = new THREE.Mesh(fieldGeo, fMats[mIdx]);
        pW.scale.set(8.2, 1, 9.6);
        pW.position.set(wx, 0.1, wz);
        pW.receiveShadow = true;
        root.add(pW);
      }
      const pE = new THREE.Mesh(fieldGeo, fMats[(mIdx + 1) % fMats.length]);
      pE.scale.set(8.2, 1, 9.6);
      pE.position.set(72.0 + c * 8.8, 0.1, -726.0 - r * 10.2);
      pE.receiveShadow = true;
      root.add(pE);
    }
  }

  const tractor = createTractorProp();
  tractor.position.set(-12.5, 0.04, -234);
  tractor.rotation.y = 0.65;
  root.add(tractor);

  // =========================================================================
  // 10. ELECTRIC POLES, STREETLAMPS & POWER LINES
  // =========================================================================
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x6b6762, roughness: 0.92 });
  const wireMat = new THREE.LineBasicMaterial({ color: 0x262626, transparent: true, opacity: 0.65 });
  const bulbMat = makeBulbMat();
  const poleRuns: { px: number; zs: number[] }[] = [
    { px: 5.4, zs: [-36, -60.5, -90, -116, -154, -188, -214, -268, -310, -352, -396, -440, -482, -518] },
    { px: 21.4, zs: [-552, -586, -620, -650, -682, -714] },
  ];
  poleRuns.forEach(({ px, zs }) => {
    let prevTop: THREE.Vector3 | null = null;
    zs.forEach((pz) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 6.2, 7), poleMat);
      pole.position.set(px, 3.1, pz);
      pole.castShadow = true;
      root.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), darkMetalMat);
      arm.position.set(px - 0.65, 5.85, pz);
      root.add(arm);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), bulbMat);
      bulb.position.set(px - 1.25, 5.72, pz);
      root.add(bulb);
      const curTop = new THREE.Vector3(px, 6.1, pz);
      if (prevTop) {
        const mid = prevTop.clone().lerp(curTop, 0.5);
        mid.y -= 0.72;
        const curve = new THREE.QuadraticBezierCurve3(prevTop, mid, curTop);
        root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(10)), wireMat));
      }
      prevTop = curTop;
    });
  });

  // =========================================================================
  // 11. INSTANCED TREES (Clear of orchard, 5 towers, kacha rd, school, fork & Sharma Niwas)
  // =========================================================================
  const treeCoords: [number, number, number][] = [];
  const addTree = (x: number, z: number, s = 1) => treeCoords.push([x, z, s]);

  addTree(-23, 19, 1.24);
  addTree(28, 28, 1.22);
  addTree(46, 20, 1.28);
  addTree(-46, 20, 1.28);
  // 3 dedicated lush trees right beside the IndianOil Petrol Pump ("बगल में 3 पेड़")
  addTree(36.5, -18.5, 1.15);
  addTree(37.5, -27.0, 1.05);
  addTree(69.0, -21.5, 1.18);
  // 2 dedicated lush trees right beside the 2-floor Aman Mobile house ("बगल में 2 पेड़")
  addTree(73.6, -16.2, 1.10);
  addTree(90.6, -17.5, 1.14);
  // Framing shade trees bordering the Bholenath river bank & Shamshan field
  addTree(-119.5, 42.5, 1.18);
  addTree(-143.0, 22.0, 1.22);
  addTree(-143.0, 40.5, 1.15);
  // Extra far-horizon trees bordering the outer fields (strictly clear of Pipraich, brick link & 4-lane ring/connector roads!)
  for (let fz = -730; fz >= -826; fz -= 24) {
    if (isClearOfLinkAndPipRoads(-98, fz, 6.0)) addTree(-98, fz, 1.15);
    if (fz > -826) addTree(130, fz, 1.15);
  }
  // Roadside shade trees framing the Northern East-West 4-lane ring highway (skipping bus stop, x=148 junction & x=-176.1 underpass!)
  for (let rx = -170; rx <= 170; rx += 28) {
    if (Math.abs(rx - 148) < 18) continue;
    if (Math.abs(rx + 176.1) < 30) continue;
    if (!(rx >= -36 && rx <= 2)) addTree(rx, -829.5, 1.12);
    addTree(rx, -854.5, 1.14);
  }
  // Extra trees flanking the Pipraich Road 80–80 homes (strictly clear of brick link road)
  for (let s = 48; s <= 268; s += 26) {
    const lx = pDirX * s + pRightX * -21.0;
    const lz = PIPRAICH_FORK_Z + pDirZ * s + pRightZ * -21.0;
    if (isClearOfLinkAndPipRoads(lx, lz, 4.5)) addTree(lx, lz, 1.08);
    const rx = pDirX * s + pRightX * 21.0;
    const rz = PIPRAICH_FORK_Z + pDirZ * s + pRightZ * 21.0;
    if (isClearOfLinkAndPipRoads(rx, rz, 4.5)) addTree(rx, rz, 1.08);
  }
  for (let hx = -126; hx <= 202; hx += 18) {
    if (Math.abs(hx) < 38) continue;
    // Keep Gorakhpur bridge river channel, Hanuman Ji kuti, Bholenath field & Kasia overpass clear
    if (hx >= -146 && hx <= -64) continue;
    if (Math.abs(hx - 148) < 16) continue;
    // North side kept clear of IndianOil Petrol Pump field & Aman Mobile frontage & 6-lane flare
    if (!(hx >= 34 && hx <= 108)) {
      addTree(hx, hx > 106 ? -18.2 : -9.8, 0.95 + (Math.abs(hx * 7) % 10) * 0.04);
    }
    if (!(hx >= -64 && hx <= -40)) {
      addTree(hx, hx > 106 ? 18.2 : 9.8, 0.92 + (Math.abs(hx * 5) % 10) * 0.04);
    }
  }
  for (let tz = -34; tz >= -824; tz -= 24) {
    const jitter = Math.sin(tz * 0.37) * 3.5;
    if (tz > -522) {
      if (!(tz < -95 && tz > -146) && !(tz < -174 && tz > -216) && !(tz < -486 && tz > -518)) {
        addTree(-44 - Math.abs(jitter) * 2.0, tz, 0.92 + Math.abs(Math.cos(tz)) * 0.42);
      }
    } else if (tz < -630 && tz > -718) {
      addTree(-14 - Math.abs(jitter) * 2.0, tz, 0.95 + Math.abs(Math.cos(tz)) * 0.38);
    } else if (tz <= -720) {
      // Far horizon trees outside the pond fields (strictly clear of brick link & Pipraich roads)
      const wx = -84 - Math.abs(jitter) * 2.2;
      if (isClearOfLinkAndPipRoads(wx, tz, 6.0)) addTree(wx, tz, 1.15);
      addTree(116 + Math.abs(jitter) * 2.2, tz, 1.15);
    }
    // Keep east side clear of Kacha Rd & Sharma Niwas branch/alley (-636..-714) & Pond area
    if (tz > -632 && !(tz < -184 && tz > -206)) {
      addTree(44 + Math.abs(Math.sin(tz * 0.5)) * 6.0, tz, 0.92 + Math.abs(Math.sin(tz)) * 0.38);
    }
  }
  for (let gx = -24; gx <= 56; gx += 8.0) {
    addTree(gx, -818 - (Math.abs(gx) % 8), 1.2);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.26, 0.42, 3.6, 7);
  trunkGeo.translate(0, 1.8, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.95 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  trunks.castShadow = true;

  const crownGeo = new THREE.IcosahedronGeometry(2.15, 1);
  crownGeo.translate(0, 4.55, 0);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, flatShading: true });
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length * 2);
  crowns.castShadow = true;

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const foliagePalette = [0x355e28, 0x3f6b2c, 0x2a4f22, 0x4b7530];
  treeCoords.forEach(([tx, tz, ts], i) => {
    dummy.position.set(tx, 0, tz);
    dummy.rotation.set(0, i * 1.1, 0);
    dummy.scale.set(ts, ts * (0.9 + (i % 3) * 0.1), ts);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 0, tz);
    dummy.scale.set(ts * 1.05, ts * 0.9, ts * 1.05);
    dummy.updateMatrix();
    crowns.setMatrixAt(i * 2, dummy.matrix);
    cTmp.setHex(foliagePalette[i % foliagePalette.length]);
    crowns.setColorAt(i * 2, cTmp);

    dummy.position.set(tx + Math.sin(i) * 0.85 * ts, 1.15 * ts, tz + Math.cos(i) * 0.85 * ts);
    dummy.scale.set(ts * 0.72, ts * 0.68, ts * 0.72);
    dummy.updateMatrix();
    crowns.setMatrixAt(i * 2 + 1, dummy.matrix);
    cTmp.setHex(foliagePalette[(i + 1) % foliagePalette.length]);
    crowns.setColorAt(i * 2 + 1, cTmp);
  });
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  root.add(trunks, crowns);

  // =========================================================================
  // 12. SOARING BIRDS
  // =========================================================================
  const birds: THREE.Group[] = [];
  const birdMat = new THREE.MeshBasicMaterial({ color: 0x2a2420, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const bird = new THREE.Group();
    const lw = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.28), birdMat);
    lw.position.x = -0.45;
    lw.rotation.x = -Math.PI / 2;
    const rw = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.28), birdMat);
    rw.position.x = 0.45;
    rw.rotation.x = -Math.PI / 2;
    bird.add(lw, rw);
    bird.position.set(Math.sin(i * 1.4) * 38, 22 + (i % 4) * 5.0, -25 - i * 64);
    root.add(bird);
    birds.push(bird);
  }

  // =========================================================================
  // 12b. VILLAGE LIFE: CYCLISTS, SEATED VILLAGERS ON CHAIRS & PLAYING CHILDREN
  // =========================================================================
  const cyclists: CyclistRig[] = [
    createCyclistActor({ axis: 'z', laneCoord: 2.35, startPos: -42, minPos: -185, maxPos: -10, direction: -1, speed: 4.8, shirtColor: 0x2563eb, bikeColor: 0x1e293b }),
    createCyclistActor({ axis: 'z', laneCoord: -2.35, startPos: -140, minPos: -185, maxPos: -10, direction: 1, speed: 4.4, shirtColor: 0xf59e0b, bikeColor: 0x334155 }),
    createCyclistActor({ axis: 'z', laneCoord: 2.3, startPos: -245, minPos: -505, maxPos: -190, direction: -1, speed: 5.0, shirtColor: 0x15803d, bikeColor: 0x0f172a }),
    createCyclistActor({ axis: 'z', laneCoord: -2.3, startPos: -380, minPos: -505, maxPos: -190, direction: 1, speed: 4.6, shirtColor: 0xdc2626, bikeColor: 0x1e293b }),
    createCyclistActor({ axis: 'z', laneCoord: 2.25, startPos: -475, minPos: -505, maxPos: -190, direction: -1, speed: 4.2, shirtColor: 0xf4ead2, bikeColor: 0x334155 }),
    createCyclistActor({ axis: 'z', laneCoord: INNER_VILLAGE_X + 2.1, startPos: -615, minPos: -738, maxPos: -555, direction: -1, speed: 4.7, shirtColor: 0x0284c7, bikeColor: 0x1e293b }),
    createCyclistActor({ axis: 'z', laneCoord: INNER_VILLAGE_X - 2.1, startPos: -708, minPos: -738, maxPos: -555, direction: 1, speed: 4.5, shirtColor: 0xb91c1c, bikeColor: 0x0f172a }),
    createCyclistActor({ axis: 'x', laneCoord: SHARMA_ROAD_Z + 1.4, startPos: 34, minPos: 22, maxPos: 68, direction: 1, speed: 3.9, shirtColor: 0x7c3aed, bikeColor: 0x1e293b }),
  ];
  cyclists.forEach((c) => root.add(c.group));

  const seatedHeads: THREE.Mesh[] = [];
  const seatedSpecs = [
    // Outside tin-roof chai–samosa & Neeraj Mobile
    { x: 5.1, z: -11.4, rotY: -Math.PI / 2, shirtColor: 0xf4ead2, chairColor: 0x9a3412 },
    { x: 5.1, z: -16.8, rotY: -Math.PI / 2, shirtColor: 0x2563eb, chairColor: 0xe7e5e4 },
    // Outside Sunny Kirana & Hardware Store
    { x: -5.3, z: -82.0, rotY: Math.PI / 2, shirtColor: 0x16a34a, chairColor: 0x9a3412 },
    { x: 5.3, z: -85.4, rotY: -Math.PI / 2, shirtColor: 0xd97706, chairColor: 0x1d4ed8 },
    // Outside Gym / Carpenter 2-fl house (shifted east into tin-roof porch behind front field)
    { x: 10.3, z: -68.2, rotY: -Math.PI / 2, shirtColor: 0xe11d48, chairColor: 0x78350f },
    // Outside 3-bay Sharma Shringar / Salon / RO (elevated onto widened porch floor)
    { x: 7.5, z: -172.0, rotY: -Math.PI / 2, shirtColor: 0xf4ead2, chairColor: 0x9a3412 },
    // Under the center Neem tree in the big open field North of neemGateHouse
    { x: 0.4, z: -670.5, rotY: 1.2, shirtColor: 0xf59e0b, chairColor: 0x78350f },
    // Outside 30–30 houses
    { x: -9.8, z: -334.0, rotY: Math.PI / 2, shirtColor: 0x0f766e, chairColor: 0x78350f },
    { x: 9.8, z: -358.0, rotY: -Math.PI / 2, shirtColor: 0xc2410c, chairColor: 0xe7e5e4 },
    { x: 9.8, z: -392.0, rotY: -Math.PI / 2, shirtColor: 0x4338ca, chairColor: 0x9a3412 },
    // Under sacred tree near Dih Baba
    { x: -8.2, z: -368.5, rotY: 0.7, shirtColor: 0xfef3c7, chairColor: 0x78350f },
    { x: -6.8, z: -369.2, rotY: -0.9, shirtColor: 0xea580c, chairColor: 0x78350f },
    // Outside Panchayat Bhawan & Sharma Niwas
    { x: 9.9, z: -686.0, rotY: Math.PI / 2, shirtColor: 0xf4ead2, chairColor: 0x15803d },
    { x: 66.8, z: -672.2, rotY: Math.PI / 2, shirtColor: 0x1d4ed8, chairColor: 0x9a3412 },
    // Overlooking the big village pond
    { x: 22.8, z: -745.4, rotY: Math.PI, shirtColor: 0xdc2626, chairColor: 0x1d4ed8 },
  ];
  seatedSpecs.forEach((s) => {
    const v = createSeatedVillager(s);
    if (s.z === -172.0) v.group.position.y = 0.42;
    root.add(v.group);
    seatedHeads.push(v.head);
  });

  const playingChildren: PlayingChildRig[] = [
    // 3 kids playing happily inside Primary School Koni compound yard
    createPlayingChildActor({ centerX: -14.8, centerZ: -498.5, radius: 2.3, speed: 1.9, phase: 0.0, shirtColor: 0xfacc15, shortsColor: 0x1e3a8a }),
    createPlayingChildActor({ centerX: -14.8, centerZ: -498.5, radius: 2.3, speed: 1.9, phase: 2.1, shirtColor: 0xef4444, shortsColor: 0x334155 }),
    createPlayingChildActor({ centerX: -14.8, centerZ: -498.5, radius: 2.3, speed: 1.9, phase: 4.2, shirtColor: 0x38bdf8, shortsColor: 0x1e293b }),
    // 2 kids playing in the big open Neem-tree field North of the big house
    createPlayingChildActor({ centerX: 2.0, centerZ: -670.5, radius: 4.2, speed: 1.65, phase: 0.8, shirtColor: 0xfbbf24, shortsColor: 0x1e3a8a }),
    createPlayingChildActor({ centerX: 2.0, centerZ: -670.5, radius: 4.2, speed: 1.65, phase: 3.9, shirtColor: 0x10b981, shortsColor: 0x334155 }),
    // 2 kids playing in the wide Dih Baba clearing
    createPlayingChildActor({ centerX: -9.8, centerZ: -378.2, radius: 1.85, speed: 2.2, phase: 0.6, shirtColor: 0x22c55e, shortsColor: 0x1e3a8a }),
    createPlayingChildActor({ centerX: -9.8, centerZ: -378.2, radius: 1.85, speed: 2.2, phase: 3.7, shirtColor: 0xf97316, shortsColor: 0x334155 }),
    // 2 kids playing near the big village pond bank
    createPlayingChildActor({ centerX: 22.8, centerZ: -743.5, radius: 1.6, speed: 2.1, phase: 1.2, shirtColor: 0xe879f9, shortsColor: 0x312e81 }),
    createPlayingChildActor({ centerX: 22.8, centerZ: -743.5, radius: 1.6, speed: 2.1, phase: 4.3, shirtColor: 0x06b6d4, shortsColor: 0x1e3a8a }),
    // 2 kids playing along the 10-house East branch road edge
    createPlayingChildActor({ centerX: 34.0, centerZ: -687.4, radius: 1.5, speed: 2.0, phase: 0.4, shirtColor: 0xfde047, shortsColor: 0x7c2d12 }),
    createPlayingChildActor({ centerX: 34.0, centerZ: -687.4, radius: 1.5, speed: 2.0, phase: 3.5, shirtColor: 0xfb7185, shortsColor: 0x1e293b }),
  ];
  playingChildren.forEach((ch) => root.add(ch.group));

  // =========================================================================
  // 13. INTERACTIVE LANDMARK BEACONS (20) & BRASS DIYAS (8)
  // =========================================================================
  LANDMARKS.forEach((lm) => {
    const g = new THREE.Group();
    g.position.set(lm.x * 0.5, 0, lm.z);
    if (lm.id === 'koni-tiraha') g.position.set(0, 0, -2.5);
    if (lm.id === 'gorakhpur-bridge') g.position.set(BRIDGE_X, 0.08, 0);
    if (lm.id === 'indianoil-pump') g.position.set(INDIANOIL_X, 0.05, -10.0);
    if (lm.id === 'aman-mobile') g.position.set(AMAN_MOBILE_X, 0.05, -9.2);
    if (lm.id === 'temple-complex') g.position.set(0, 0.46, 15.2);
    if (lm.id === 'neeraj-mobile') g.position.set(4.6, 0, -17.4);
    if (lm.id === 'pipraich-gate') g.position.set(0, 0, -28.0);
    if (lm.id === 'gym-class-carpenter') g.position.set(7.4, 0.1, -70);
    if (lm.id === 'sunny-kirana') g.position.set(-4.6, 0, -84);
    if (lm.id === 'hardware-store') g.position.set(4.6, 0, -84);
    if (lm.id === 'five-towers-construction') g.position.set(-34, 0, -120);
    if (lm.id === 'csc-medical-iron') g.position.set(-4.6, 0, -164);
    if (lm.id === 'sharma-salon-ro') g.position.set(4.6, 0, -174);
    if (lm.id === 'kacha-transformer') g.position.set(9.5, 0, -194);
    if (lm.id === 'dih-baba-temple') g.position.set(-6.6, 0, -373.0);
    if (lm.id === 'primary-school-koni') g.position.set(-6.8, 0, -488.5);
    if (lm.id === 'community-toilet-fork') g.position.set(4.0, 0, -541.5);
    if (lm.id === 'panchayat-bhawan') g.position.set(10.8, 0, -690.0);
    if (lm.id === 'sharma-niwas') g.position.set(73.8, 0, -668.0);
    if (lm.id === 'village-pond-drain') g.position.set(POND_CENTER_X, 0, -746.0);
    if (lm.id === 'bholenath-shamshan') g.position.set(-114.5, 0.05, 20.5);
    if (lm.id === 'kasia-4lane-gantry') g.position.set(104.0, 0.05, 0);
    if (lm.id === 'west-kacha-buildings') g.position.set(-46.0, 0.05, WEST_KACHA_Z);
    if (lm.id === 'hanuman-sadhu-kuti') g.position.set(HANUMAN_X + 5.6, 0.05, HANUMAN_Z - 3.8);
    if (lm.id === 'kali-mata-mandir') g.position.set(22.0, 0.05, KALI_MATA_Z - 3.0);
    if (lm.id === 'gupta-janseva') g.position.set(-51.6, 0.05, -583.4);
    if (lm.id === 'ring-highway-overpass') g.position.set(-24.0, 0.05, -836.0);
    if (lm.id === 'pipraich-underpass') g.position.set(-176.1, 0.05, -826.0);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.25, 24),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(lm.accentColor),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    g.add(ring);

    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.4, 0),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(lm.accentColor),
        emissive: new THREE.Color(lm.accentColor),
        emissiveIntensity: 0.65,
        roughness: 0.25,
        metalness: 0.4,
      })
    );
    diamond.position.y = 1.9;
    g.add(diamond);
    root.add(g);
    markers.push({ id: lm.id, group: g, diamond, ring, discovered: false });
  });

  DIYA_PICKUPS.forEach((p) => {
    const g = new THREE.Group();
    const baseY = p.z > 10 ? 0.55 : 0.65;
    g.position.set(p.x, baseY, p.z);
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.28, 0.16, 12), goldMat);
    g.add(saucer);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.42, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    flame.position.y = 0.3;
    g.add(flame);
    const aura = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.78, 20),
      new THREE.MeshBasicMaterial({ color: 0xffc857, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
    );
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = -0.52;
    g.add(aura);
    root.add(g);
    pickups.push({ id: p.id, group: g, flame, collected: false, baseY });
  });

  const dispose = () => {
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => mat?.dispose());
      }
    });
    signSpecs.forEach((s) => s.texture.dispose());
  };

  return {
    root,
    markers,
    pickups,
    signSpecs,
    lampBulbs,
    windowMaterials,
    diyaFlames,
    flags,
    barberPole,
    craneJib,
    birds,
    cyclists,
    playingChildren,
    seatedHeads,
    vehicles,
    wavingArms,
    eveningLights,
    dispose,
  };
}
