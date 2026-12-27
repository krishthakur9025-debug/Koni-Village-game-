import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DIYA_PICKUPS,
  HIGHWAY_Z,
  LANDMARKS,
  SPAWN_POINT,
} from '../game/landmarks';
import type {
  CameraMode,
  GameMode,
  HudSnapshot,
  TimeOfDay,
} from '../game/types';
import {
  calculateScore,
  findCollectedPickups,
  findDiscoverableLandmarks,
  findNearestLandmark,
  getRoadLabelAt,
  isVillageComplete,
  pullCameraOutOfColliders,
  resolveMovement,
} from '../game/worldLogic';
import { createAutoRickshaw, createPlayerAvatar, type MovingVehicle } from './actors';
import { VillageAudio } from './audio';
import { buildVillageWorld, type BuiltVillageWorld } from './buildVillage';
import { createProceduralTextures, type ProceduralMaterialSet } from './textures';

interface TimePreset {
  sky: number;
  skyTop: number;
  skyHorizon: number;
  fog: number;
  fogNear: number;
  fogFar: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  exposure: number;
  lampEmissive: number;
  windowEmissive: number;
  pointLightIntensity: number;
}

const TIME_PRESETS: Record<TimeOfDay, TimePreset> = {
  morning: {
    sky: 0xcbe4f5,
    skyTop: 0x4b93cf,
    skyHorizon: 0xf4dfbd,
    fog: 0xd9e8ef,
    fogNear: 55,
    fogFar: 255,
    sunColor: 0xfff0cc,
    sunIntensity: 2.0,
    sunPos: [70, 58, -45],
    hemiSky: 0x99d1f2,
    hemiGround: 0x877455,
    hemiIntensity: 1.05,
    exposure: 1.05,
    lampEmissive: 0.05,
    windowEmissive: 0.02,
    pointLightIntensity: 0,
  },
  noon: {
    sky: 0x8bc5ea,
    skyTop: 0x2c78c5,
    skyHorizon: 0xd3e8f6,
    fog: 0xbcd8e8,
    fogNear: 65,
    fogFar: 270,
    sunColor: 0xffffff,
    sunIntensity: 2.45,
    sunPos: [30, 110, -40],
    hemiSky: 0x8cc9f0,
    hemiGround: 0x7c7058,
    hemiIntensity: 1.15,
    exposure: 1.0,
    lampEmissive: 0.0,
    windowEmissive: 0.0,
    pointLightIntensity: 0,
  },
  golden: {
    sky: 0xd99b66,
    skyTop: 0x4e6e9c,
    skyHorizon: 0xf5b878,
    fog: 0xd79f72,
    fogNear: 52,
    fogFar: 245,
    sunColor: 0xffb366,
    sunIntensity: 1.65,
    sunPos: [-95, 34, -60],
    hemiSky: 0x769ec4,
    hemiGround: 0x6b4c32,
    hemiIntensity: 0.62,
    exposure: 0.98,
    lampEmissive: 0.72,
    windowEmissive: 0.58,
    pointLightIntensity: 16,
  },
  evening: {
    sky: 0x1b243b,
    skyTop: 0x0b1224,
    skyHorizon: 0x2d3a5c,
    fog: 0x202944,
    fogNear: 38,
    fogFar: 215,
    sunColor: 0x8fb0de,
    sunIntensity: 0.55,
    sunPos: [-65, 55, 45],
    hemiSky: 0x3b5078,
    hemiGround: 0x241d17,
    hemiIntensity: 0.45,
    exposure: 1.05,
    lampEmissive: 2.0,
    windowEmissive: 1.65,
    pointLightIntensity: 32,
  },
};

const BEST_SCORE_STORAGE_KEY = 'koni-tiraha-best-score-v1';

interface BurstParticle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  color: THREE.Color;
}

const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _tmpMat = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export interface VillageEngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onMinimapTick?: (x: number, z: number, yaw: number, discovered: Set<string>, collected: Set<string>) => void;
}

export class VillageEngine {
  private container: HTMLElement;
  private callbacks: VillageEngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fog: THREE.Fog;
  private skyDome: THREE.Mesh;
  private skyUniforms: {
    uTopColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
    uTime: { value: number };
    uNight: { value: number };
  };
  private textures: ProceduralMaterialSet;
  private world: BuiltVillageWorld;
  private player: ReturnType<typeof createPlayerAvatar>;
  private vehicles: MovingVehicle[] = [];
  private audio = new VillageAudio();
  private isSoftwareGl: boolean;
  private disposed = false;
  private frameId = 0;
  private lastTimestamp = 0;
  private hudTimer = 0;
  private simTime = 0;

  // Game state
  private mode: GameMode = 'title';
  private timeOfDay: TimeOfDay = 'golden';
  private cameraMode: CameraMode = 'third';
  private playerX: number = SPAWN_POINT.x;
  private playerZ: number = SPAWN_POINT.z;
  private playerYaw: number = SPAWN_POINT.yaw;
  private cameraYawOffset = 0;
  private cameraPitch = 0.2;
  private snapCameraNextFrame = true;
  private discoveredIds = new Set<string>();
  private collectedIds = new Set<string>();
  private elapsedSeconds = 0;
  private bestScore = 0;
  private activeToast: HudSnapshot['activeToast'] = null;
  private toastTimeout: number | null = null;
  private victoryShown = false;

  // Input state
  private keys = new Set<string>();
  private dragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private virtualMoveX = 0;
  private virtualMoveY = 0;

  // Pooled particle system for discovery/diya bursts
  private particles: BurstParticle[] = [];
  private particleMesh: THREE.InstancedMesh;
  private particleCursor = 0;

  constructor(container: HTMLElement, callbacks: VillageEngineCallbacks, autoStart = false) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    try {
      const saved = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      if (saved) this.bestScore = Number.parseInt(saved, 10) || 0;
    } catch {
      this.bestScore = 0;
    }

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = TIME_PRESETS.golden.exposure;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.renderer.setSize(w, h);
    container.appendChild(this.renderer.domElement);

    // Scene & Environment
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(TIME_PRESETS.golden.sky);
    this.fog = new THREE.Fog(
      TIME_PRESETS.golden.fog,
      TIME_PRESETS.golden.fogNear,
      TIME_PRESETS.golden.fogFar
    );
    this.scene.fog = this.fog;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.28;
    pmrem.dispose();

    // Lightweight Procedural Cinematic Sky Dome with Soft Clouds, Sun Halo & Evening Stars
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color(TIME_PRESETS.golden.skyTop) },
      uHorizonColor: { value: new THREE.Color(TIME_PRESETS.golden.skyHorizon) },
      uSunDir: { value: new THREE.Vector3(...TIME_PRESETS.golden.sunPos).normalize() },
      uSunColor: { value: new THREE.Color(TIME_PRESETS.golden.sunColor) },
      uTime: { value: 0 },
      uNight: { value: 0 },
    };
    const skyGeo = new THREE.SphereGeometry(360, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: this.skyUniforms,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uTime;
        uniform float uNight;
        varying vec3 vWorldDir;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.62));

          // Soft sunlit wispy clouds drifting overhead
          if (h > 0.03) {
            vec2 cuv = dir.xz / (h + 0.18) * 1.45 + vec2(uTime * 0.008, -uTime * 0.004);
            float n = vnoise(cuv) * 0.55 + vnoise(cuv * 2.15 + 7.3) * 0.30 + vnoise(cuv * 4.4 - 3.1) * 0.15;
            float cloudMask = smoothstep(0.54, 0.78, n) * smoothstep(0.03, 0.22, h) * (1.0 - smoothstep(0.75, 0.98, h));
            vec3 cloudCol = mix(uHorizonColor * 1.18, vec3(1.0, 0.97, 0.92), 0.55 - uNight * 0.42);
            col = mix(col, cloudCol, cloudMask * (0.42 - uNight * 0.22));
          }

          // Sun halo & crisp warm disc
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          col += uSunColor * (pow(sunDot, 8.0) * 0.18 + pow(sunDot, 220.0) * 0.78);

          // Delicate round twinkling stars during Evening preset
          if (uNight > 0.05 && h > 0.08) {
            vec2 sgrid = dir.xz / (h + 0.38) * 58.0;
            vec2 scell = floor(sgrid);
            vec2 sf = fract(sgrid) - 0.5;
            float rnd = hash21(scell);
            vec2 jitter = (vec2(hash21(scell + 3.17), hash21(scell + 9.43)) - 0.5) * 0.68;
            float d = length(sf - jitter);
            float core = smoothstep(0.12, 0.02, d) * step(0.962, rnd);
            float twinkle = 0.62 + 0.38 * sin(uTime * 2.4 + hash21(scell + 11.7) * 40.0);
            vec3 starCol = mix(vec3(0.84, 0.91, 1.0), vec3(1.0, 0.95, 0.85), hash21(scell + 21.3));
            col += starCol * core * twinkle * smoothstep(0.08, 0.36, h) * uNight;
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.skyDome.frustumCulled = false;
    this.scene.add(this.skyDome);

    // Camera
    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.2, 420);

    // Warm/Cool Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(
      TIME_PRESETS.golden.hemiSky,
      TIME_PRESETS.golden.hemiGround,
      TIME_PRESETS.golden.hemiIntensity
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(
      TIME_PRESETS.golden.sunColor,
      TIME_PRESETS.golden.sunIntensity
    );
    this.sunLight.position.set(...TIME_PRESETS.golden.sunPos);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 260;
    const d = 52;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Procedural Textures & World
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.world = buildVillageWorld(this.textures, maxAniso);
    this.scene.add(this.world.root);

    // Redraw Hindi signboards once web fonts settle so Devanagari renders crisply
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (this.disposed) return;
        this.world.signSpecs.forEach((s) => s.draw());
      });
    }

    // Player Avatar
    this.player = createPlayerAvatar(this.textures.contactShadowMap);
    this.player.group.position.set(this.playerX, 0, this.playerZ);
    this.scene.add(this.player.group);

    // Ambient Auto-Rickshaws cruising Gorakhpur–Kasia Highway
    const rickshawEast = createAutoRickshaw(1, HIGHWAY_Z + 2.5, 0x167940, 10.5);
    const rickshawWest = createAutoRickshaw(-1, HIGHWAY_Z - 2.5, 0x1e6091, 9.0);
    rickshawWest.group.position.x = 34;
    rickshawEast.group.position.x = -38;
    this.vehicles.push(rickshawEast, rickshawWest);
    this.scene.add(rickshawEast.group, rickshawWest.group);

    // Pooled Marigold/Gold Particles (delicate petals)
    const pCount = 80;
    const pGeo = new THREE.OctahedronGeometry(0.085, 0);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, pCount);
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < pCount; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(0, -100, 0),
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        color: new THREE.Color(0xffc857),
      });
      _tmpMat.makeTranslation(0, -100, 0);
      this.particleMesh.setMatrixAt(i, _tmpMat);
      this.particleMesh.setColorAt(i, new THREE.Color(0xffc857));
    }
    this.scene.add(this.particleMesh);

    this.applyTimeOfDay(this.timeOfDay);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind listeners
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibility);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('webglcontextlost', this.handleContextLost);

    if (autoStart) {
      this.startGame(false);
    } else {
      document.body.dataset.state = 'title';
      this.emitHud();
    }

    this.lastTimestamp = performance.now();
    // Draw frame 1 immediately so the scene is visible right at first paint
    this.updateAmbientWorld(0.016);
    this.updateCamera(0.016);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const started = performance.now();
        const poll = () => {
          if (this.disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED && performance.now() - started < 600) {
            this.frameId = window.setTimeout(poll, 12);
          } else {
            if (sync) gl.deleteSync(sync);
            this.frameId = window.setTimeout(this.tick, 80);
          }
        };
        this.frameId = window.setTimeout(poll, 12);
      } else {
        this.frameId = window.setTimeout(this.tick, 90);
      }
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.simTime += dt;

    if (this.mode === 'playing') {
      this.elapsedSeconds += dt;
      this.updatePlayer(dt);
      this.checkWorldEvents();
    } else {
      this.player.update(dt, 0, false);
    }

    this.updateAmbientWorld(dt);
    this.updateParticles(dt);
    this.updateCamera(dt);

    // Sync shadow camera around player so shadows stay crisp across entire village
    if (this.sunLight.castShadow) {
      const p = TIME_PRESETS[this.timeOfDay];
      this.sunLight.target.position.set(this.playerX, 0, this.playerZ - 12);
      this.sunLight.position.set(
        this.playerX + p.sunPos[0] * 0.45,
        p.sunPos[1],
        this.playerZ + p.sunPos[2] * 0.45
      );
      this.sunLight.target.updateMatrixWorld();
    }

    this.renderer.render(this.scene, this.camera);

    // Update minimap & throttled HUD snapshot (~4Hz)
    this.callbacks.onMinimapTick?.(
      this.playerX,
      this.playerZ,
      this.playerYaw,
      this.discoveredIds,
      this.collectedIds
    );
    this.hudTimer += dt;
    if (this.hudTimer >= 0.25) {
      this.hudTimer = 0;
      this.emitHud();
    }

    this.scheduleNextFrame();
  };

  private updatePlayer(dt: number) {
    let moveForward = this.virtualMoveY;
    let moveRight = this.virtualMoveX;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveForward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveForward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveRight -= 1;

    // Gentle turn keys Q/E? Keep E for inspect; Q/Shift sprint
    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const speed = sprinting ? 11.8 : 6.8;

    const len = Math.hypot(moveForward, moveRight);
    const moving = len > 0.05;

    if (moving) {
      const nf = moveForward / Math.max(1, len);
      const nr = moveRight / Math.max(1, len);

      const camYaw = this.playerYaw + this.cameraYawOffset;
      const forwardX = -Math.sin(camYaw);
      const forwardZ = -Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      const dx = (forwardX * nf + rightX * nr) * speed * dt;
      const dz = (forwardZ * nf + rightZ * nr) * speed * dt;

      const resolved = resolveMovement(this.playerX, this.playerZ, this.playerX + dx, this.playerZ + dz, 0.65);
      this.playerX = resolved.x;
      this.playerZ = resolved.z;

      const moveDirYaw = Math.atan2(-dx, -dz);
      if (this.cameraMode === 'third' && !this.dragging) {
        // Smoothly face movement direction while preserving camera readability
        const diff = Math.atan2(Math.sin(moveDirYaw - this.playerYaw), Math.cos(moveDirYaw - this.playerYaw));
        this.playerYaw += diff * Math.min(1, dt * 7.5);
        this.cameraYawOffset = THREE.MathUtils.lerp(this.cameraYawOffset, 0, Math.min(1, dt * 3.5));
      }

      const onRoad = Math.abs(this.playerX) < 4.5 || Math.abs(this.playerZ) < 6;
      this.audio.playFootstep(onRoad);
    }

    this.player.group.position.set(this.playerX, 0, this.playerZ);
    this.player.group.rotation.y = this.playerYaw;
    this.player.group.visible = this.cameraMode === 'third';
    this.player.update(dt, speed, moving);
  }

  private updateAmbientWorld(dt: number) {
    // Animate auto-rickshaws along Gorakhpur–Kasia highway
    for (const v of this.vehicles) {
      v.group.position.x += v.direction * v.speed * dt;
      if (v.direction === 1 && v.group.position.x > v.maxX) v.group.position.x = v.minX;
      if (v.direction === -1 && v.group.position.x < v.minX) v.group.position.x = v.maxX;
      for (const w of v.wheels) {
        w.rotation.z -= v.speed * dt * 2.2;
      }
    }

    // Drift sky clouds & twinkle stars smoothly
    this.skyUniforms.uTime.value = this.simTime;

    // Rotate salon barber pole & tower crane gently
    this.world.barberPole.rotation.y += dt * 2.4;
    this.world.craneJib.rotation.y = Math.sin(this.simTime * 0.22) * 0.65;

    // Gentle breeze sway on temple & school flags
    this.world.flags.forEach((f, idx) => {
      f.rotation.y = Math.sin(this.simTime * 3.2 + idx * 1.4) * 0.16;
    });

    // Flicker temple diyas subtly
    this.world.diyaFlames.forEach((fl, idx) => {
      const s = 0.88 + Math.sin(this.simTime * 11 + idx * 2.1) * 0.14;
      fl.scale.set(1, s, 1);
    });

    // Bob & spin landmark markers
    for (const m of this.world.markers) {
      m.diamond.rotation.y += dt * 1.6;
      m.diamond.position.y = (m.discovered ? 1.55 : 2.0) + Math.sin(this.simTime * 2.8 + m.group.position.z * 0.1) * 0.18;
    }

    // Spin collectible diyas
    for (const p of this.world.pickups) {
      if (p.collected) continue;
      p.group.rotation.y += dt * 1.9;
      p.group.position.y = p.baseY + Math.sin(this.simTime * 3.1 + p.group.position.x) * 0.12;
    }

    // Soaring village birds
    this.world.birds.forEach((b, i) => {
      b.position.x += Math.sin(this.simTime * 0.4 + i) * 1.8 * dt + 2.2 * dt;
      if (b.position.x > 65) b.position.x = -65;
      const flap = Math.sin(this.simTime * 6.5 + i * 1.7) * 0.35;
      b.children[0].rotation.y = flap;
      b.children[1].rotation.y = -flap;
    });

    // Animated village cyclists pedaling along the village roads
    for (const c of this.world.cyclists) {
      c.phase += dt * c.speed * 1.9;
      if (c.axis === 'z') {
        c.group.position.z += c.direction * c.speed * dt;
        const centerX = c.laneCoord < 10 ? 0 : 16;
        const laneOffset = Math.abs(c.laneCoord - centerX);
        if (c.direction === 1 && c.group.position.z > c.maxPos) {
          c.direction = -1;
          c.group.rotation.y = Math.PI;
          c.group.position.x = centerX + laneOffset;
        } else if (c.direction === -1 && c.group.position.z < c.minPos) {
          c.direction = 1;
          c.group.rotation.y = 0;
          c.group.position.x = centerX - laneOffset;
        }
      } else {
        c.group.position.x += c.direction * c.speed * dt;
        const centerZ = -690;
        const laneOffset = Math.abs(c.laneCoord - centerZ);
        if (c.direction === 1 && c.group.position.x > c.maxPos) {
          c.direction = -1;
          c.group.rotation.y = -Math.PI / 2;
          c.group.position.z = centerZ - laneOffset;
        } else if (c.direction === -1 && c.group.position.x < c.minPos) {
          c.direction = 1;
          c.group.rotation.y = Math.PI / 2;
          c.group.position.z = centerZ + laneOffset;
        }
      }
      for (const w of c.wheels) {
        w.rotation.x += dt * c.speed * 2.8;
      }
      const pedal = Math.sin(c.phase) * 0.55;
      c.leftLeg.rotation.x = pedal;
      c.rightLeg.rotation.x = -pedal;
    }

    // Gentle friendly head-turn chatting for villagers seated on chairs
    this.world.seatedHeads.forEach((h, idx) => {
      h.rotation.y = Math.sin(this.simTime * 1.4 + idx * 1.9) * 0.28;
    });

    // Small children running/playing in open village clearings
    for (const ch of this.world.playingChildren) {
      ch.phase += dt * ch.speed;
      const nx = ch.centerX + Math.cos(ch.phase) * ch.radius;
      const nz = ch.centerZ + Math.sin(ch.phase) * ch.radius;
      const tx = -Math.sin(ch.phase);
      const tz = Math.cos(ch.phase);
      ch.group.position.x = nx;
      ch.group.position.z = nz;
      ch.group.position.y = Math.abs(Math.sin(ch.phase * 3.5)) * 0.08;
      ch.group.rotation.y = Math.atan2(tx, tz);
      const swing = Math.sin(ch.phase * 4.5) * 0.62;
      ch.leftLeg.rotation.x = swing;
      ch.rightLeg.rotation.x = -swing;
      ch.leftArm.rotation.x = -swing * 0.9;
      ch.rightArm.rotation.x = swing * 0.9;
    }

    // Moving cars & Indian auto-rickshaws on the 6-lane Kasia NH, overpass & northern 4-lane ring highway
    for (const v of this.world.vehicles) {
      if (v.axis === 'x') {
        v.group.position.x += v.direction * v.speed * dt;
        if (v.direction === 1 && v.group.position.x > v.maxPos) v.group.position.x = v.minPos;
        if (v.direction === -1 && v.group.position.x < v.minPos) v.group.position.x = v.maxPos;
      } else {
        v.group.position.z += v.direction * v.speed * dt;
        if (v.direction === 1 && v.group.position.z > v.maxPos) v.group.position.z = v.minPos;
        if (v.direction === -1 && v.group.position.z < v.minPos) v.group.position.z = v.maxPos;
      }
      for (const w of v.wheels) {
        w.rotation.z -= dt * v.speed * 1.4;
      }
    }

    // Villagers standing at the bus stop waving their raised arms to flag down a passing bus
    this.world.wavingArms.forEach((arm, idx) => {
      arm.rotation.z = -2.45 + Math.sin(this.simTime * 5.2 + idx * 1.7) * 0.36;
    });
  }

  private updateCamera(dt: number) {
    if (this.mode === 'title') {
      // Cinematic Live World Camera Tour around Koni Tiraha, Temples & Pipraich 9km Gate
      const t = this.simTime * 0.16;
      const tx = Math.sin(t) * 11.5;
      const tz = 6.2 + Math.cos(t * 0.85) * 4.5;
      const ty = 4.4 + Math.sin(t * 0.6) * 0.8;
      this.camera.position.set(tx, ty, tz);
      const lookZ = -12.0 + Math.sin(t * 0.5) * 2.0;
      this.camera.lookAt(0, 3.3, lookZ);
      this.skyDome.position.copy(this.camera.position);
      return;
    }

    const totalYaw = this.playerYaw + this.cameraYawOffset;
    if (this.cameraMode === 'first') {
      _tmpVec.set(this.playerX, 1.72, this.playerZ);
      if (this.snapCameraNextFrame) {
        this.camera.position.copy(_tmpVec);
        this.snapCameraNextFrame = false;
      } else {
        this.camera.position.lerp(_tmpVec, Math.min(1, dt * 14));
      }
      _tmpTarget.set(
        this.playerX - Math.sin(totalYaw) * 10,
        1.72 - Math.sin(this.cameraPitch) * 6,
        this.playerZ - Math.cos(totalYaw) * 10
      );
      this.camera.lookAt(_tmpTarget);
    } else {
      const dist = 7.4;
      const camH = 3.2 + this.cameraPitch * 3.1;
      const desiredX = this.playerX + Math.sin(totalYaw) * dist;
      const desiredZ = this.playerZ + Math.cos(totalYaw) * dist;
      const safe = pullCameraOutOfColliders(this.playerX, this.playerZ, desiredX, desiredZ, 0.72);
      _tmpVec.set(safe.x, Math.max(1.5, camH), safe.z);
      if (this.snapCameraNextFrame) {
        this.camera.position.copy(_tmpVec);
        this.snapCameraNextFrame = false;
      } else {
        this.camera.position.lerp(_tmpVec, 1 - Math.exp(-9 * dt));
      }
      _tmpTarget.set(
        this.playerX - Math.sin(totalYaw) * 2.8,
        1.8,
        this.playerZ - Math.cos(totalYaw) * 2.8
      );
      this.camera.lookAt(_tmpTarget);
    }
    this.skyDome.position.copy(this.camera.position);
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: string, count = 20) {
    const col = new THREE.Color(colorHex);
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.particles.length;
      p.active = true;
      p.pos.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 4.5;
      p.vel.set(Math.cos(ang) * spd, 2.8 + Math.random() * 4.2, Math.sin(ang) * spd);
      p.life = 0;
      p.maxLife = 0.75 + Math.random() * 0.55;
      p.color.copy(col);
    }
  }

  private updateParticles(dt: number) {
    let dirty = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _tmpMat.makeTranslation(0, -100, 0);
        this.particleMesh.setMatrixAt(i, _tmpMat);
        dirty = true;
        continue;
      }
      p.vel.y -= 9.5 * dt;
      p.pos.addScaledVector(p.vel, dt);
      const s = 1 - p.life / p.maxLife;
      _tmpScale.set(s, s, s);
      _tmpMat.compose(p.pos, _tmpQuat, _tmpScale);
      this.particleMesh.setMatrixAt(i, _tmpMat);
      this.particleMesh.setColorAt(i, p.color);
      dirty = true;
    }
    if (dirty) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private checkWorldEvents() {
    // 1. Discover landmarks on proximity
    const newlyFound = findDiscoverableLandmarks(this.playerX, this.playerZ, this.discoveredIds, LANDMARKS);
    for (const lm of newlyFound) {
      this.discoveredIds.add(lm.id);
      this.markBeaconDiscovered(lm.id);
      this.spawnBurst(this.playerX, 1.8, this.playerZ, lm.accentColor, 22);
      this.audio.playTempleBell();
      this.showToast({
        titleHi: lm.titleHi,
        titleEn: lm.titleEn,
        descriptionHi: lm.descriptionHi,
        descriptionEn: lm.descriptionEn,
        accentColor: lm.accentColor,
        points: 100,
        kind: 'landmark',
        timestamp: Date.now(),
      });
      this.persistBestScore();
      this.emitHud();
    }

    // 2. Collect bonus brass diyas
    const gotDiyas = findCollectedPickups(this.playerX, this.playerZ, this.collectedIds, DIYA_PICKUPS);
    for (const d of gotDiyas) {
      this.collectedIds.add(d.id);
      const rig = this.world.pickups.find((r) => r.id === d.id);
      if (rig) {
        rig.collected = true;
        rig.group.visible = false;
      }
      this.spawnBurst(d.x, 1.1, d.z, '#facc15', 14);
      this.audio.playDiyaPickup();
      this.showToast({
        titleHi: 'शुभ दीप प्राप्त!',
        titleEn: d.label,
        descriptionHi: 'कोनी गांव की यात्रा में एक और पावन दीया प्रज्वलित हुआ।',
        descriptionEn: 'Bonus brass diya collected along your exploration of Koni village.',
        accentColor: '#f59e0b',
        points: 50,
        kind: 'diya',
        timestamp: Date.now(),
      });
      this.persistBestScore();
      this.emitHud();
    }

    // 3. Victory when all 17 landmarks discovered
    if (!this.victoryShown && isVillageComplete(this.discoveredIds.size, LANDMARKS.length)) {
      this.victoryShown = true;
      this.mode = 'victory';
      document.body.dataset.state = 'gameover';
      this.audio.playVictoryFanfare();
      this.persistBestScore();
      this.emitHud();
    }
  }

  private markBeaconDiscovered(id: string) {
    const marker = this.world.markers.find((m) => m.id === id);
    if (!marker) return;
    marker.discovered = true;
    const dMat = marker.diamond.material as THREE.MeshStandardMaterial;
    dMat.color.setHex(0x86efac);
    dMat.emissive.setHex(0x16a34a);
    dMat.emissiveIntensity = 0.25;
    const rMat = marker.ring.material as THREE.MeshBasicMaterial;
    rMat.color.setHex(0x4ade80);
    rMat.opacity = 0.3;
  }

  private showToast(toast: NonNullable<HudSnapshot['activeToast']>) {
    this.activeToast = toast;
    if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.activeToast = null;
      this.emitHud();
    }, 4600);
  }

  private persistBestScore() {
    const score = calculateScore(this.discoveredIds.size, this.collectedIds.size);
    if (score > this.bestScore) {
      this.bestScore = score;
      try {
        localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(score));
      } catch {
        // Ignore storage errors
      }
    }
  }

  // Public Controls called from UI
  startGame(fromUserGesture = true) {
    this.audio.unlock(fromUserGesture);
    this.keys.clear();
    this.dragging = false;
    this.mode = 'playing';
    document.body.dataset.state = 'playing';
    this.cameraYawOffset = 0;
    this.cameraPitch = 0.14;
    this.emitHud();
  }

  pauseGame() {
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    document.body.dataset.state = 'paused';
    this.keys.clear();
    this.emitHud();
  }

  resumeGame() {
    if (this.mode !== 'paused') return;
    this.mode = 'playing';
    document.body.dataset.state = 'playing';
    this.keys.clear();
    this.lastTimestamp = performance.now();
    this.emitHud();
  }

  keepExploringAfterVictory() {
    this.mode = 'playing';
    document.body.dataset.state = 'playing';
    this.emitHud();
  }

  restartGame() {
    this.keys.clear();
    this.playerX = SPAWN_POINT.x;
    this.playerZ = SPAWN_POINT.z;
    this.playerYaw = SPAWN_POINT.yaw;
    this.cameraYawOffset = 0;
    this.cameraPitch = 0.14;
    this.snapCameraNextFrame = true;
    this.elapsedSeconds = 0;
    this.discoveredIds.clear();
    this.collectedIds.clear();
    this.victoryShown = false;
    this.activeToast = null;

    this.world.markers.forEach((m) => {
      const def = LANDMARKS.find((l) => l.id === m.id)!;
      m.discovered = false;
      const dMat = m.diamond.material as THREE.MeshStandardMaterial;
      dMat.color.set(def.accentColor);
      dMat.emissive.set(def.accentColor);
      dMat.emissiveIntensity = 0.65;
      const rMat = m.ring.material as THREE.MeshBasicMaterial;
      rMat.color.set(def.accentColor);
      rMat.opacity = 0.72;
    });
    this.world.pickups.forEach((p) => {
      p.collected = false;
      p.group.visible = true;
    });

    this.player.group.position.set(this.playerX, 0, this.playerZ);
    this.player.group.rotation.y = this.playerYaw;
    this.mode = 'playing';
    document.body.dataset.state = 'playing';
    this.audio.unlock();
    this.emitHud();
  }

  returnToTitle() {
    this.keys.clear();
    this.mode = 'title';
    document.body.dataset.state = 'title';
    this.emitHud();
  }

  warpToLandmark(landmarkId: string) {
    const lm = LANDMARKS.find((l) => l.id === landmarkId);
    if (!lm) return;
    this.audio.unlock();
    this.playerX = lm.warpX;
    this.playerZ = lm.warpZ;
    this.playerYaw = lm.warpYaw;
    this.cameraYawOffset = 0;
    this.cameraPitch = 0.14;
    this.snapCameraNextFrame = true;
    this.player.group.position.set(this.playerX, 0, this.playerZ);
    this.player.group.rotation.y = this.playerYaw;
    if (this.mode !== 'playing') {
      this.mode = 'playing';
      document.body.dataset.state = 'playing';
    }
    this.checkWorldEvents();
    this.emitHud();
  }

  inspectNearest() {
    const nearest = findNearestLandmark(this.playerX, this.playerZ, this.discoveredIds, LANDMARKS);
    if (!nearest) return;
    const lm = nearest.landmark;
    if (nearest.distance <= 22) {
      if (!this.discoveredIds.has(lm.id)) {
        this.discoveredIds.add(lm.id);
        this.markBeaconDiscovered(lm.id);
        this.audio.playTempleBell();
        this.spawnBurst(this.playerX, 1.8, this.playerZ, lm.accentColor, 20);
        this.persistBestScore();
      }
      this.showToast({
        titleHi: lm.titleHi,
        titleEn: lm.titleEn,
        descriptionHi: lm.descriptionHi,
        descriptionEn: lm.descriptionEn,
        accentColor: lm.accentColor,
        points: 100,
        kind: 'landmark',
        timestamp: Date.now(),
      });
      this.emitHud();
    }
  }

  applyTimeOfDay(presetKey: TimeOfDay) {
    this.timeOfDay = presetKey;
    const p = TIME_PRESETS[presetKey];
    this.scene.background = new THREE.Color(p.sky);
    this.fog.color.setHex(p.fog);
    this.fog.near = p.fogNear;
    this.fog.far = p.fogFar;
    this.sunLight.color.setHex(p.sunColor);
    this.sunLight.intensity = p.sunIntensity;
    this.sunLight.position.set(...p.sunPos);
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;
    this.renderer.toneMappingExposure = p.exposure;
    this.skyUniforms.uTopColor.value.setHex(p.skyTop);
    this.skyUniforms.uHorizonColor.value.setHex(p.skyHorizon);
    this.skyUniforms.uSunDir.value.set(...p.sunPos).normalize();
    this.skyUniforms.uSunColor.value.setHex(p.sunColor);
    this.skyUniforms.uNight.value = presetKey === 'evening' ? 1.0 : 0.0;

    this.world.lampBulbs.forEach((m) => {
      m.emissiveIntensity = p.lampEmissive;
    });
    this.world.windowMaterials.forEach((m) => {
      m.emissiveIntensity = p.windowEmissive;
    });
    this.world.eveningLights.forEach((l) => {
      l.intensity = p.pointLightIntensity;
    });

    this.emitHud();
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'third' ? 'first' : 'third';
    this.emitHud();
  }

  rotateCamera(deltaRadians: number) {
    this.cameraYawOffset += deltaRadians;
  }

  toggleMute() {
    this.audio.unlock();
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  setVirtualMove(x: number, y: number) {
    this.virtualMoveX = x;
    this.virtualMoveY = y;
  }

  private emitHud() {
    const nearest = findNearestLandmark(this.playerX, this.playerZ, this.discoveredIds, LANDMARKS);
    this.callbacks.onHudUpdate({
      mode: this.mode,
      score: calculateScore(this.discoveredIds.size, this.collectedIds.size),
      bestScore: this.bestScore,
      elapsedSeconds: this.elapsedSeconds,
      discoveredIds: Array.from(this.discoveredIds),
      collectedIds: Array.from(this.collectedIds),
      nearestLandmark: nearest
        ? {
            id: nearest.landmark.id,
            titleHi: nearest.landmark.titleHi,
            titleEn: nearest.landmark.titleEn,
            distance: nearest.distance,
            discovered: nearest.discovered,
          }
        : null,
      activeToast: this.activeToast,
      timeOfDay: this.timeOfDay,
      cameraMode: this.cameraMode,
      muted: this.audio.isMuted(),
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      roadLabel: getRoadLabelAt(this.playerX, this.playerZ),
    });
  }

  // Event Handlers
  private handleResize = () => {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'Space'
    ) {
      e.preventDefault();
    }

    if (this.mode === 'title') {
      if (e.code === 'Enter' || e.code === 'Space') {
        this.startGame();
      }
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (this.mode === 'playing') this.pauseGame();
      else if (this.mode === 'paused') this.resumeGame();
      return;
    }

    if (e.code === 'KeyM' && !e.repeat) {
      this.toggleMute();
      return;
    }
    if (e.code === 'KeyV' && !e.repeat && this.mode === 'playing') {
      this.toggleCameraMode();
      return;
    }
    if (e.code === 'KeyE' && !e.repeat && this.mode === 'playing') {
      this.inspectNearest();
      return;
    }

    this.keys.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handleBlur = () => {
    this.keys.clear();
    this.dragging = false;
  };

  private handleVisibility = () => {
    if (document.hidden) {
      this.keys.clear();
      this.dragging = false;
    }
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (this.mode !== 'playing') return;
    this.dragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.dragging || this.mode !== 'playing') return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.cameraYawOffset -= dx * 0.0055;
    this.cameraPitch = Math.max(-0.18, Math.min(0.62, this.cameraPitch + dy * 0.0038));
  };

  private handlePointerUp = () => {
    this.dragging = false;
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);

    this.audio.dispose();
    this.world.dispose();
    this.textures.dispose();
    this.skyDome.geometry.dispose();
    (this.skyDome.material as THREE.Material).dispose();
    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as THREE.Material).dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
