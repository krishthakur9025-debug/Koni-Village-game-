import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COLLIDERS,
  DIYA_PICKUPS,
  LANDMARKS,
  SPAWN_POINT,
} from './landmarks';
import {
  calculateScore,
  checkCollision,
  findCollectedPickups,
  findDiscoverableLandmarks,
  formatElapsed,
  getRoadLabelAt,
  isVillageComplete,
  pullCameraOutOfColliders,
  resolveMovement,
} from './worldLogic';

test('all 28 requested landmarks are accurately ordered from Koni Tiraha to Jungle Kauria Underpass', () => {
  assert.equal(LANDMARKS.length, 28);
  const byId = new Map(LANDMARKS.map((lm) => [lm.id, lm]));

  const tiraha = byId.get('koni-tiraha')!;
  const bridge = byId.get('gorakhpur-bridge')!;
  const indianOil = byId.get('indianoil-pump')!;
  const amanMobile = byId.get('aman-mobile')!;
  const temples = byId.get('temple-complex')!;
  const mobile = byId.get('neeraj-mobile')!;
  const gate = byId.get('pipraich-gate')!;
  assert.ok(bridge.x < -60 && bridge.z === 0);
  assert.ok(indianOil.x > 40 && indianOil.z < 0);
  assert.ok(amanMobile.x > indianOil.x && amanMobile.z < 0);
  const multiShop = byId.get('gym-class-carpenter')!;
  const kirana = byId.get('sunny-kirana')!;
  const hardware = byId.get('hardware-store')!;
  const towers = byId.get('five-towers-construction')!;
  const csc = byId.get('csc-medical-iron')!;
  const shringar = byId.get('sharma-salon-ro')!;
  const transformer = byId.get('kacha-transformer')!;
  const dihBaba = byId.get('dih-baba-temple')!;
  const school = byId.get('primary-school-koni')!;
  const toilet = byId.get('community-toilet-fork')!;
  const panchayat = byId.get('panchayat-bhawan')!;
  const sharma = byId.get('sharma-niwas')!;
  const pond = byId.get('village-pond-drain')!;

  assert.ok(temples.z > tiraha.z);
  assert.ok(mobile.z < tiraha.z && mobile.x > 0);
  assert.ok(gate.z < mobile.z && gate.x > 0);
  assert.ok(multiShop.z < gate.z && multiShop.x > 0);
  assert.ok(kirana.z < multiShop.z && kirana.x < 0);
  assert.equal(kirana.z, hardware.z);
  assert.ok(hardware.x > 0);
  assert.ok(towers.x < -30 && towers.z < kirana.z);
  assert.ok(csc.z < towers.z && csc.x < 0);
  assert.ok(shringar.z < csc.z && shringar.x > 0);
  assert.ok(transformer.z < shringar.z && transformer.x > 0);
  assert.ok(dihBaba.z < transformer.z && dihBaba.x < 0);
  assert.ok(school.z < dihBaba.z && school.x < 0);
  assert.ok(toilet.z < school.z && toilet.x > 0);
  assert.ok(panchayat.z < toilet.z && panchayat.x < 16);
  assert.ok(sharma.x > 50 && sharma.z > panchayat.z);
  const bholenath = byId.get('bholenath-shamshan')!;
  const kasia6 = byId.get('kasia-4lane-gantry')!;
  const westKacha = byId.get('west-kacha-buildings')!;
  const hanuman = byId.get('hanuman-sadhu-kuti')!;
  const kali = byId.get('kali-mata-mandir')!;
  const gupta = byId.get('gupta-janseva')!;
  const ring4 = byId.get('ring-highway-overpass')!;
  const underpass = byId.get('pipraich-underpass')!;
  assert.ok(hanuman.x < tiraha.x && hanuman.x > bridge.x && hanuman.z > 0);
  assert.ok(bholenath.x < -100 && bholenath.z > 0);
  assert.ok(kasia6.x > amanMobile.x && kasia6.z === 0);
  assert.equal(westKacha.z, transformer.z);
  assert.ok(westKacha.x < -40);
  assert.ok(kali.z < pond.z);
  assert.ok(gupta.x < -40 && gupta.z < toilet.z);
  assert.ok(pond.z < panchayat.z && pond.x > 20);
  assert.ok(ring4.z < kali.z && ring4.z <= -840);
  assert.ok(underpass.x < -160 && underpass.z === ring4.z);
});

test('spawn point and all 28 warp targets are free of colliders', () => {
  assert.equal(checkCollision(SPAWN_POINT.x, SPAWN_POINT.z, 0.65, COLLIDERS), false);
  for (const lm of LANDMARKS) {
    assert.equal(
      checkCollision(lm.warpX, lm.warpZ, 0.6, COLLIDERS),
      false,
      `Warp point for ${lm.id} should not overlap a collider`
    );
  }
});

test('collision resolution blocks walking into building and allows sliding along wall', () => {
  const kiranaBox = COLLIDERS.find((c) => c.id === 'sunny-kirana')!;
  const res = resolveMovement(-5.5, -84, -7.2, -82, 0.6, [kiranaBox]);
  assert.equal(res.collided, true);
  assert.equal(res.x, -5.5);
  assert.equal(res.z, -82);
});

test('discovery, pickup collection, scoring, and victory work cleanly', () => {
  const discovered = new Set<string>();
  const nearMobile = findDiscoverableLandmarks(2, -13.5, discovered, LANDMARKS);
  assert.ok(nearMobile.some((lm) => lm.id === 'neeraj-mobile'));

  const collected = new Set<string>();
  const pickup = DIYA_PICKUPS[0];
  const hit = findCollectedPickups(pickup.x, pickup.z, collected, DIYA_PICKUPS);
  assert.equal(hit.length, 1);
  assert.equal(hit[0].id, pickup.id);

  assert.equal(calculateScore(3, 2), 400);
  assert.equal(isVillageComplete(27, 28), false);
  assert.equal(isVillageComplete(28, 28), true);
  assert.equal(formatElapsed(125), '2:05');
});

test('road labels reflect Gorakhpur Bridge, Kasia, IndianOil, 5 Towers, Kacha, Pipraich NW fork, inner Koni, cement-brick Sharma Niwas Rd, and Village Pond', () => {
  assert.match(getRoadLabelAt(-30, 0), /Gorakhpur Rd/);
  assert.match(getRoadLabelAt(-51, 12), /Hanuman Ji/);
  assert.match(getRoadLabelAt(-80, 0), /Gorakhpur Bridge/);
  assert.match(getRoadLabelAt(-114.5, 20), /River Path/);
  assert.match(getRoadLabelAt(30, 0), /Kasia Rd/);
  assert.match(getRoadLabelAt(130, 4), /6-Lane NH/);
  assert.match(getRoadLabelAt(148, 4), /6-Lane NH/);
  assert.match(getRoadLabelAt(148, -120), /Jungle Kauria/);
  assert.match(getRoadLabelAt(-176.1, -842), /अंडरपास/);
  assert.match(getRoadLabelAt(-24, -842), /4-लेन रिंग रोड/);
  assert.match(getRoadLabelAt(54, -18), /IndianOil/);
  assert.match(getRoadLabelAt(0, 15), /Temple Complex/);
  assert.match(getRoadLabelAt(-20, -120), /5 Towers Rd/);
  assert.match(getRoadLabelAt(18, -194), /Kacha Road/);
  assert.match(getRoadLabelAt(-30, -194), /West Kacha Rd/);
  assert.match(getRoadLabelAt(-20, -554), /Pipraich Road/);
  assert.match(getRoadLabelAt(-60, -585), /Gupta Jan Seva Kendra/);
  assert.match(getRoadLabelAt(16, -610), /Village Road/);
  assert.match(getRoadLabelAt(44, -690), /Sharma Niwas Rd/);
  assert.match(getRoadLabelAt(72, -660), /Sharma Niwas Lane/);
  assert.match(getRoadLabelAt(26, -740), /Village Pond/);
  assert.match(getRoadLabelAt(16, -790), /Kali Mata/);
  assert.match(getRoadLabelAt(0, -150), /Village Road/);
});

test('new village structure colliders stay clear of walkways and main roads', () => {
  const ids = new Set(COLLIDERS.map((c) => c.id));
  assert.ok(ids.has('bust-shrine'));
  assert.ok(ids.has('temple-mud-hut'));
  assert.ok(ids.has('hardware-neighbor'));
  assert.ok(ids.has('alley-entry-house'));
  // 4-cornered mud hut sits center-front; Shiv (east/+X) and Shani Dev (west/-X) sit behind it
  const shivBox = COLLIDERS.find((c) => c.id === 'temple-shiv')!;
  const shaniBox = COLLIDERS.find((c) => c.id === 'temple-shani')!;
  const mudHutBox = COLLIDERS.find((c) => c.id === 'temple-mud-hut')!;
  assert.ok(shivBox.minX > 0);
  assert.ok(shaniBox.maxX < 0);
  assert.ok(mudHutBox.maxZ < shivBox.minZ);
  assert.ok(mudHutBox.minX < 0 && mudHutBox.maxX > 0);
  // Stone temple walkway centerline stays open
  assert.equal(checkCollision(0, 8.4, 0.65, COLLIDERS), false);
  // Village road & spacious front field before 2-floor Gym/Online Class/Carpenter house stay open
  assert.equal(checkCollision(7.0, -70, 0.65, COLLIDERS), false);
  // Village road in front of 3-step building & small front field stays open
  assert.equal(checkCollision(0, -174, 0.65, COLLIDERS), false);
  assert.equal(checkCollision(4.8, -174, 0.65, COLLIDERS), false);
  // South alley leading to Sharma Niwas stays open
  assert.equal(checkCollision(72, -682.6, 0.65, COLLIDERS), false);
  // New structures: tower boundary wall has open east gate, IndianOil driveway & bridge deck stay walkable
  assert.ok(ids.has('tower-wall-n') && ids.has('tower-wall-s') && ids.has('tower-wall-w'));
  assert.equal(checkCollision(-32, -120, 0.65, COLLIDERS), false);
  assert.equal(checkCollision(-82, 0, 0.65, COLLIDERS), false);
  assert.equal(checkCollision(54, -12, 0.65, COLLIDERS), false);
  assert.ok(ids.has('indianoil-office') && ids.has('aman-mobile-house') && ids.has('mini-hut-tiraha'));
  assert.ok(ids.has('bholenath-ghat') && ids.has('shamshan-pavilion'));
  assert.ok(ids.has('hanuman-shrine') && ids.has('sadhu-hut') && ids.has('kali-mata-temple') && ids.has('gupta-janseva-2fl'));
  assert.ok(ids.has('kasia-gantry-n') && ids.has('kasia-gantry-s') && ids.has('kasia-median'));
  assert.ok(ids.has('wk-bldg-1') && ids.has('wk-bldg-2') && ids.has('wk-bldg-3') && ids.has('wk-bldg-4'));
  assert.ok(ids.has('sharma-front-1') && ids.has('sharma-front-2') && ids.has('sharma-front-3'));
  const pondBox = COLLIDERS.find((c) => c.id === 'village-pond-water')!;
  assert.ok(pondBox.minX === 17 && pondBox.maxX === 35 && pondBox.minZ === -773 && pondBox.maxZ === -755);
  assert.equal(checkCollision(-114.5, 22, 0.65, COLLIDERS), false);
  assert.equal(checkCollision(110.5, 5.5, 0.65, COLLIDERS), false);
  assert.equal(checkCollision(-36, -194, 0.65, COLLIDERS), false);
  assert.equal(checkCollision(72, -668, 0.65, COLLIDERS), false);
});

test('third-person camera pulls out of walls and all 28 landmark warps have clear camera viewpoints', () => {
  const wall = COLLIDERS.find((c) => c.id === 'alley-entry-house')!;
  const pulled = pullCameraOutOfColliders(72, -682, 79, -682, 0.72, [wall]);
  assert.equal(pulled.pulledIn, true);
  assert.ok(pulled.x < wall.minX);

  for (const lm of LANDMARKS) {
    const camX = lm.warpX + Math.sin(lm.warpYaw) * 7.4;
    const camZ = lm.warpZ + Math.cos(lm.warpYaw) * 7.4;
    assert.equal(
      checkCollision(camX, camZ, 0.55, COLLIDERS),
      false,
      `Third-person camera behind warp for ${lm.id} should not clip inside a collider`
    );
  }
});

