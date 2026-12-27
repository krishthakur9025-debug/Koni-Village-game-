import * as THREE from 'three';

export interface PlayerAvatar {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  body: THREE.Group;
  shadowDisc: THREE.Mesh;
  walkPhase: number;
  update: (dt: number, speed: number, moving: boolean) => void;
}

/**
 * Multi-part procedural Indian youth explorer character wearing a crisp cream kurta,
 * saffron/ochre vest accent, dark trousers, sandals, and neat hair.
 */
export function createPlayerAvatar(shadowMap: THREE.Texture): PlayerAvatar {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb97c56, roughness: 0.72, metalness: 0.0 });
  const kurtaMat = new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 0.88, metalness: 0.0 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0xc2541e, roughness: 0.82, metalness: 0.0 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2f3b4a, roughness: 0.86, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1815, roughness: 0.65, metalness: 0.05 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.6, metalness: 0.05 });

  const body = new THREE.Group();
  body.position.y = 0.82;
  group.add(body);

  // Torso (kurta + Nehru vest)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.24), kurtaMat);
  torso.position.y = 0.26;
  torso.castShadow = true;
  body.add(torso);

  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.26), vestMat);
  vest.position.y = 0.29;
  vest.castShadow = true;
  body.add(vest);

  // Lower kurta hem flap
  const hem = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.25), kurtaMat);
  hem.position.y = -0.04;
  hem.castShadow = true;
  body.add(hem);

  // Neck + Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 10), skinMat);
  neck.position.y = 0.59;
  body.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 12), skinMat);
  head.position.y = 0.77;
  head.castShadow = true;
  body.add(head);

  // Hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.172, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.position.set(0, 0.79, 0.01);
  hair.castShadow = true;
  body.add(hair);

  // Small backpack satchel
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.75 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.14), bagMat);
  bag.position.set(0, 0.28, 0.19);
  bag.castShadow = true;
  body.add(bag);

  // Arms
  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.31, 0.48, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.44, 10), kurtaMat);
    sleeve.position.y = -0.21;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
    hand.position.y = -0.45;
    arm.add(hand);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  body.add(leftArm, rightArm);

  // Legs
  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.125, 0.78, 0);
    const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.72, 10), pantsMat);
    pant.position.y = -0.36;
    pant.castShadow = true;
    leg.add(pant);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), shoeMat);
    shoe.position.set(0, -0.74, -0.04);
    shoe.castShadow = true;
    leg.add(shoe);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  group.add(leftLeg, rightLeg);

  // Grounded radial contact shadow
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 20),
    new THREE.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.04;
  group.add(shadowDisc);

  let walkPhase = 0;
  const update = (dt: number, speed: number, moving: boolean) => {
    if (moving) {
      walkPhase += dt * Math.max(4.5, speed * 1.45);
      const swing = Math.sin(walkPhase) * Math.min(0.62, speed * 0.075);
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.8;
      rightArm.rotation.x = swing * 0.8;
      body.position.y = 0.82 + Math.abs(Math.sin(walkPhase)) * 0.055;
      body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, -0.06, Math.min(1, dt * 8));
    } else {
      const idleBreath = Math.sin(performance.now() * 0.0024) * 0.012;
      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, Math.min(1, dt * 10));
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, Math.min(1, dt * 10));
      leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, Math.min(1, dt * 10));
      rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0, Math.min(1, dt * 10));
      body.position.y = THREE.MathUtils.lerp(body.position.y, 0.82 + idleBreath, Math.min(1, dt * 8));
      body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, 0, Math.min(1, dt * 8));
    }
  };

  return { group, leftLeg, rightLeg, leftArm, rightArm, body, shadowDisc, walkPhase, update };
}

export interface MovingVehicle {
  group: THREE.Group;
  direction: 1 | -1;
  speed: number;
  laneZ: number;
  minX: number;
  maxX: number;
  wheels: THREE.Object3D[];
}

/**
 * Iconic green-and-yellow Indian auto-rickshaw (tempo) cruising along the Gorakhpur–Kasia highway.
 */
export function createAutoRickshaw(
  direction: 1 | -1,
  laneZ: number,
  bodyColor = 0x1a7a42,
  speed = 9.5
): MovingVehicle {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.42, metalness: 0.15 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.68, metalness: 0.0 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1f2428, roughness: 0.5, metalness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xaad4e8,
    roughness: 0.15,
    metalness: 0.25,
    transparent: true,
    opacity: 0.72,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffd166,
    emissiveIntensity: 0.8,
  });

  // Base chassis facing +X locally
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.42, 1.32), bodyMat);
  chassis.position.set(0, 0.45, 0);
  chassis.castShadow = true;
  group.add(chassis);

  // Lower cab rear + side yellow belt
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 1.3), bodyMat);
  cabin.position.set(-0.28, 0.92, 0);
  cabin.castShadow = true;
  group.add(cabin);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.18, 1.35), roofMat);
  belt.position.set(0, 0.64, 0);
  group.add(belt);

  // Front nose shield
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 1.05), bodyMat);
  nose.position.set(0.95, 0.82, 0);
  nose.rotation.z = 0.15;
  nose.castShadow = true;
  group.add(nose);

  // Windshield
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 1.02), glassMat);
  shield.position.set(1.06, 1.34, 0);
  shield.rotation.z = 0.18;
  group.add(shield);

  // Yellow canvas canopy roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 1.36), roofMat);
  roof.position.set(-0.08, 1.66, 0);
  roof.castShadow = true;
  group.add(roof);

  // Roof support posts
  const postGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6);
  [
    [-1.08, -0.6],
    [-1.08, 0.6],
    [0.52, -0.6],
    [0.52, 0.6],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(postGeo, trimMat);
    p.position.set(px, 1.34, pz);
    group.add(p);
  });

  // Headlight
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), headMat);
  lamp.rotation.z = Math.PI / 2;
  lamp.position.set(1.32, 0.72, 0);
  group.add(lamp);

  // 3 Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelPositions: [number, number, number][] = [
    [0.98, 0.24, 0],
    [-0.86, 0.24, -0.66],
    [-0.86, 0.24, 0.66],
  ];
  const wheels: THREE.Object3D[] = [];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, trimMat);
    w.position.set(wx, wy, wz);
    group.add(w);
    wheels.push(w);
  });

  group.rotation.y = direction === 1 ? 0 : Math.PI;
  group.position.set(direction === 1 ? -75 : 75, 0.04, laneZ);

  return {
    group,
    direction,
    speed,
    laneZ,
    minX: -98,
    maxX: 98,
    wheels,
  };
}

/**
 * Classic Indian village red tractor with rear large tires, exhaust stack, and steering canopy.
 */
export function createTractorProp(): THREE.Group {
  const g = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb8201e, roughness: 0.42, metalness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.85, metalness: 0.15 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe6d6b8, roughness: 0.38, metalness: 0.35 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x5f6870, roughness: 0.35, metalness: 0.72 });

  // Engine hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 2.2), redMat);
  hood.position.set(0, 1.32, 0.6);
  hood.castShadow = true;
  g.add(hood);

  // Chassis base
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 2.9), darkMat);
  chassis.position.set(0, 0.82, 0.1);
  g.add(chassis);

  // Mudguards
  [-0.86, 0.86].forEach((sx) => {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 1.25), redMat);
    guard.position.set(sx, 1.56, -0.78);
    guard.castShadow = true;
    g.add(guard);
  });

  // Exhaust pipe
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.95, 8), metalMat);
  pipe.position.set(0.32, 2.15, 0.85);
  g.add(pipe);

  // Driver seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.52), darkMat);
  seat.position.set(0, 1.48, -0.72);
  g.add(seat);

  // Big rear wheels + smaller front wheels
  const bigGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.36, 16);
  bigGeo.rotateZ(Math.PI / 2);
  const bigRimGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.4, 12);
  bigRimGeo.rotateZ(Math.PI / 2);
  [-0.92, 0.92].forEach((sx) => {
    const tire = new THREE.Mesh(bigGeo, darkMat);
    tire.position.set(sx, 0.76, -0.78);
    tire.castShadow = true;
    g.add(tire);
    const rim = new THREE.Mesh(bigRimGeo, rimMat);
    rim.position.set(sx, 0.76, -0.78);
    g.add(rim);
  });

  const smGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.22, 14);
  smGeo.rotateZ(Math.PI / 2);
  [-0.7, 0.7].forEach((sx) => {
    const tire = new THREE.Mesh(smGeo, darkMat);
    tire.position.set(sx, 0.38, 1.38);
    tire.castShadow = true;
    g.add(tire);
  });

  return g;
}

export interface CyclistRig {
  group: THREE.Group;
  axis: 'z' | 'x';
  direction: 1 | -1;
  speed: number;
  minPos: number;
  maxPos: number;
  laneCoord: number;
  wheels: THREE.Object3D[];
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  phase: number;
}

/**
 * Classic Indian village bicycle with a rider wearing kurta/shirt & trousers.
 * Local forward direction is +Z.
 */
export function createCyclistActor(opts: {
  axis: 'z' | 'x';
  laneCoord: number;
  startPos: number;
  minPos: number;
  maxPos: number;
  direction: 1 | -1;
  speed: number;
  shirtColor: number;
  bikeColor?: number;
  pantsColor?: number;
}): CyclistRig {
  const group = new THREE.Group();
  const bikeMat = new THREE.MeshStandardMaterial({
    color: opts.bikeColor ?? 0x1e293b,
    roughness: 0.45,
    metalness: 0.65,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb97c56, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pantsColor ?? 0x334155, roughness: 0.86 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.68 });

  // Wheels oriented to roll along local +Z
  const wheels: THREE.Object3D[] = [];
  const makeWheel = (wz: number) => {
    const wg = new THREE.Group();
    wg.position.set(0, 0.36, wz);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.036, 7, 16), tireMat);
    tire.rotation.y = Math.PI / 2;
    wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.09, 6), chromeMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    const spokeA = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.64, 0.018), chromeMat);
    const spokeB = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.018, 0.64), chromeMat);
    wg.add(spokeA, spokeB);
    group.add(wg);
    wheels.push(wg);
  };
  makeWheel(0.56);
  makeWheel(-0.56);

  // Frame tubes
  const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 6), bikeMat);
  topTube.rotation.x = Math.PI / 2;
  topTube.position.set(0, 0.76, 0.02);
  group.add(topTube);
  const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 6), bikeMat);
  downTube.rotation.x = -0.78;
  downTube.position.set(0, 0.56, 0.14);
  group.add(downTube);
  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6), bikeMat);
  seatPost.position.set(0, 0.66, -0.22);
  group.add(seatPost);
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 6), bikeMat);
  fork.rotation.x = -0.22;
  fork.position.set(0, 0.64, 0.48);
  group.add(fork);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6), chromeMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.96, 0.4);
  group.add(handlebar);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.24), tireMat);
  saddle.position.set(0, 0.93, -0.22);
  group.add(saddle);
  // Rear luggage carrier
  const carrier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.38), chromeMat);
  carrier.position.set(0, 0.75, -0.58);
  group.add(carrier);

  // Rider
  const rider = new THREE.Group();
  rider.position.set(0, 0.95, -0.18);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.5, 0.22), shirtMat);
  torso.position.set(0, 0.26, 0.12);
  torso.rotation.x = 0.28;
  torso.castShadow = true;
  rider.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), skinMat);
  head.position.set(0, 0.65, 0.23);
  rider.add(head);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.set(0, 0.67, 0.22);
  rider.add(hair);

  // Arms reaching forward to handlebars
  [-0.22, 0.22].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.48, 8), shirtMat);
    arm.position.set(ax, 0.27, 0.35);
    arm.rotation.x = -0.95;
    rider.add(arm);
  });

  // Pedaling legs
  const makeRiderLeg = (sx: number) => {
    const leg = new THREE.Group();
    leg.position.set(sx, 0.0, 0.02);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.48, 8), pantsMat);
    thigh.position.set(0, -0.22, 0.04);
    thigh.rotation.x = 0.25;
    leg.add(thigh);
    return leg;
  };
  const leftLeg = makeRiderLeg(-0.13);
  const rightLeg = makeRiderLeg(0.13);
  rider.add(leftLeg, rightLeg);
  group.add(rider);

  // Initial placement & orientation
  if (opts.axis === 'z') {
    group.position.set(opts.laneCoord, 0.04, opts.startPos);
    group.rotation.y = opts.direction === 1 ? 0 : Math.PI;
  } else {
    group.position.set(opts.startPos, 0.04, opts.laneCoord);
    group.rotation.y = opts.direction === 1 ? Math.PI / 2 : -Math.PI / 2;
  }

  return {
    group,
    axis: opts.axis,
    direction: opts.direction,
    speed: opts.speed,
    minPos: opts.minPos,
    maxPos: opts.maxPos,
    laneCoord: opts.laneCoord,
    wheels,
    leftLeg,
    rightLeg,
    phase: Math.random() * Math.PI * 2,
  };
}

/**
 * Villager seated on a classic plastic/wooden chair outside a house or shop.
 * Returns both the group and the head mesh so conversations can animate softly.
 */
export function createSeatedVillager(opts: {
  x: number;
  z: number;
  rotY: number;
  shirtColor: number;
  chairColor?: number;
  pantsColor?: number;
}): { group: THREE.Group; head: THREE.Mesh } {
  const group = new THREE.Group();
  group.position.set(opts.x, 0, opts.z);
  group.rotation.y = opts.rotY;

  const chairMat = new THREE.MeshStandardMaterial({
    color: opts.chairColor ?? 0x9a3412,
    roughness: 0.58,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb57752, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pantsColor ?? 0xe7e5e4, roughness: 0.88 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.68 });

  // Chair
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.5), chairMat);
  seat.position.set(0, 0.45, 0);
  group.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.06), chairMat);
  back.position.set(0, 0.71, -0.22);
  group.add(back);
  const legGeo = new THREE.CylinderGeometry(0.025, 0.022, 0.45, 6);
  [
    [-0.22, -0.2],
    [0.22, -0.2],
    [-0.22, 0.2],
    [0.22, 0.2],
  ].forEach(([lx, lz]) => {
    const l = new THREE.Mesh(legGeo, chairMat);
    l.position.set(lx, 0.225, lz);
    group.add(l);
  });

  // Seated person facing +Z
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.22), shirtMat);
  torso.position.set(0, 0.72, -0.05);
  torso.castShadow = true;
  group.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), skinMat);
  head.position.set(0, 1.12, -0.02);
  group.add(head);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat
  );
  hair.position.set(0, 1.14, -0.03);
  group.add(hair);

  // Arms resting forward
  [-0.23, 0.23].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.4, 8), shirtMat);
    arm.position.set(ax, 0.72, 0.14);
    arm.rotation.x = 0.72;
    group.add(arm);
  });

  // Bent thighs + lower legs
  [-0.1, 0.1].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.36), pantsMat);
    thigh.position.set(lx, 0.53, 0.14);
    group.add(thigh);
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.11), pantsMat);
    shin.position.set(lx, 0.26, 0.29);
    group.add(shin);
  });

  return { group, head };
}

export interface PlayingChildRig {
  group: THREE.Group;
  centerX: number;
  centerZ: number;
  radius: number;
  speed: number;
  phase: number;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

/**
 * Animated small village child running/playing in a circle around an open clearing.
 */
export function createPlayingChildActor(opts: {
  centerX: number;
  centerZ: number;
  radius: number;
  speed: number;
  phase: number;
  shirtColor: number;
  shortsColor?: number;
}): PlayingChildRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc0825a, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirtColor, roughness: 0.8 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: opts.shortsColor ?? 0x1e3a8a, roughness: 0.84 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.68 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.16), shirtMat);
  torso.position.y = 0.58;
  torso.castShadow = true;
  group.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), skinMat);
  head.position.y = 0.88;
  group.add(head);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.136, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat
  );
  hair.position.set(0, 0.9, -0.01);
  group.add(hair);

  const makeLimb = (x: number, y: number, r: number, h: number, mat: THREE.Material) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.85, h, 8), mat);
    mesh.position.y = -h / 2;
    pivot.add(mesh);
    group.add(pivot);
    return pivot;
  };
  const leftArm = makeLimb(-0.19, 0.71, 0.04, 0.28, shirtMat);
  const rightArm = makeLimb(0.19, 0.71, 0.04, 0.28, shirtMat);
  const leftLeg = makeLimb(-0.08, 0.42, 0.048, 0.4, shortsMat);
  const rightLeg = makeLimb(0.08, 0.42, 0.048, 0.4, shortsMat);

  group.position.set(
    opts.centerX + Math.cos(opts.phase) * opts.radius,
    0,
    opts.centerZ + Math.sin(opts.phase) * opts.radius
  );

  return {
    group,
    centerX: opts.centerX,
    centerZ: opts.centerZ,
    radius: opts.radius,
    speed: opts.speed,
    phase: opts.phase,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
  };
}
