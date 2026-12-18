import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { AreaTheme } from '../game/areas';
import { DioramaMood } from '../game/types';
import { subscribeTextureInvalidation } from '../game/workshop';
import {
  buildAreaStage,
  BuiltAreaStage,
  MOOD_ATMOSPHERE,
} from './areaBuilders';
import {
  CardActor3D,
  createSharedCardResources,
  SharedCardResources,
} from './CardActor3D';
import {
  DioramaSceneConfig,
  ProjectedCardAnchor,
  StageAnchorsSnapshot,
} from './dioramaTypes';
import {
  CardTextureCache,
  createCardBackTexture,
  createSoftShadowTexture,
} from './paperTextures';

const MiniatureTiltShiftShader = {
  uniforms: {
    tDiffuse: { value: null },
    uAspect: { value: 16 / 9 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uAspect;
    varying vec2 vUv;

    void main() {
      // Keep central battle band crisp while softening horizon sky and lower apron like a miniature lens
      float distTop = smoothstep(0.68, 0.98, vUv.y);
      float distBot = smoothstep(0.16, 0.0, vUv.y);
      float blurAmt = max(distTop * 0.9, distBot * 0.75) * 0.0028;

      if (blurAmt < 0.00015) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
      }

      vec2 dx = vec2(blurAmt / max(0.5, uAspect), 0.0);
      vec2 dy = vec2(0.0, blurAmt);

      vec4 sum = texture2D(tDiffuse, vUv) * 0.28;
      sum += texture2D(tDiffuse, vUv + dx + dy) * 0.12;
      sum += texture2D(tDiffuse, vUv - dx + dy) * 0.12;
      sum += texture2D(tDiffuse, vUv + dx - dy) * 0.12;
      sum += texture2D(tDiffuse, vUv - dx - dy) * 0.12;
      sum += texture2D(tDiffuse, vUv + dy * 1.6) * 0.12;
      sum += texture2D(tDiffuse, vUv - dy * 1.6) * 0.12;
      gl_FragColor = sum;
    }
  `,
};

const MAX_ENEMY_SLOTS = 4;

interface EnemySlotCoord {
  x: number;
  z: number;
  scale: number;
  yaw: number;
}

function getDesktopEnemySlots(count: number, isBoss: boolean): EnemySlotCoord[] {
  if (count <= 1) {
    return [{ x: 2.65, z: -0.1, scale: isBoss ? 1.12 : 1.02, yaw: -0.12 }];
  }
  if (count === 2) {
    return [
      { x: 1.55, z: 0.48, scale: 1.0, yaw: -0.1 },
      { x: 3.65, z: -0.45, scale: 0.94, yaw: -0.15 },
    ];
  }
  if (count === 3) {
    return [
      { x: 1.05, z: 0.52, scale: 0.98, yaw: -0.08 },
      { x: 2.65, z: -0.58, scale: 0.9, yaw: -0.12 },
      { x: 4.15, z: 0.16, scale: 0.95, yaw: -0.16 },
    ];
  }
  return [
    { x: 0.85, z: 0.55, scale: 0.94, yaw: -0.07 },
    { x: 2.05, z: -0.64, scale: 0.86, yaw: -0.1 },
    { x: 3.25, z: 0.28, scale: 0.91, yaw: -0.14 },
    { x: 4.35, z: -0.5, scale: 0.85, yaw: -0.17 },
  ];
}

function getMobileEnemySlots(count: number, isBoss: boolean): EnemySlotCoord[] {
  if (count <= 1) {
    return [{ x: 1.55, z: -0.15, scale: isBoss ? 0.94 : 0.86, yaw: -0.1 }];
  }
  if (count === 2) {
    return [
      { x: 0.78, z: 0.42, scale: 0.8, yaw: -0.08 },
      { x: 2.35, z: -0.45, scale: 0.78, yaw: -0.14 },
    ];
  }
  if (count === 3) {
    return [
      { x: 0.42, z: 0.52, scale: 0.76, yaw: -0.06 },
      { x: 1.62, z: -0.58, scale: 0.72, yaw: -0.1 },
      { x: 2.75, z: 0.2, scale: 0.75, yaw: -0.14 },
    ];
  }
  return [
    { x: 0.28, z: 0.55, scale: 0.7, yaw: -0.05 },
    { x: 1.18, z: -0.64, scale: 0.66, yaw: -0.08 },
    { x: 2.08, z: 0.26, scale: 0.68, yaw: -0.12 },
    { x: 2.95, z: -0.54, scale: 0.65, yaw: -0.15 },
  ];
}

function detectSoftwareGl(canvas: HTMLCanvasElement): boolean {
  try {
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { powerPreference: 'high-performance' });
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const raw = dbg
      ? (gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) as string | null)
      : (gl.getParameter(gl.RENDERER) as string | null);
    if (!raw) return false;
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(raw);
  } catch {
    return false;
  }
}

export class DioramaEngine {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly isSoftwareGl: boolean;

  private readonly container: HTMLElement;
  private readonly resizeObserver: ResizeObserver;
  private readonly texCache: CardTextureCache;
  private readonly sharedCardRes: SharedCardResources;
  private readonly shadowTex: THREE.CanvasTexture;
  private readonly cardBackTex: THREE.CanvasTexture;
  private readonly heroActor: CardActor3D;
  private readonly enemyActors: CardActor3D[] = [];
  private readonly cardRoot = new THREE.Group();

  // Lighting rig
  private readonly ambientLight: THREE.AmbientLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly envTexture: THREE.Texture;

  // Hardware-only post-processing (Fantasian soft glow + miniature edge softness)
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private tiltShiftPass: ShaderPass | null = null;

  // Stage cache per areaTheme
  private readonly stageCache = new Map<AreaTheme, BuiltAreaStage>();
  private activeStage: BuiltAreaStage | null = null;
  private activeAreaTheme: AreaTheme;
  private currentMood: DioramaMood;

  // Interaction & animation state
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private reducedMotion = false;
  private width = 1280;
  private height = 720;
  private shakeImpulse = 0;
  private pointerNormX = 0;
  private pointerNormY = 0;
  private config: DioramaSceneConfig;
  private onAnchorsFrame?: (snapshot: StageAnchorsSnapshot) => void;
  private onContextLostCb?: () => void;

  // Loop management
  private disposed = false;
  private rafId: number | null = null;
  private timeoutId: number | null = null;
  private unsubscribeTextures: (() => void) | null = null;
  private lastTimestamp = 0;
  private elapsed = 0;

  // Scratch colors for zero-allocation mood interpolation
  private readonly _cSky = new THREE.Color();
  private readonly _cFog = new THREE.Color();
  private readonly _cAmb = new THREE.Color();
  private readonly _cHemiSky = new THREE.Color();
  private readonly _cHemiGnd = new THREE.Color();
  private readonly _cKey = new THREE.Color();
  private readonly _cRim = new THREE.Color();
  private readonly _cLamp = new THREE.Color();
  private readonly _baseCamPos = new THREE.Vector3(0, 4.15, 11.4);
  private readonly _baseLookAt = new THREE.Vector3(0, 1.15, -0.3);

  constructor(
    container: HTMLElement,
    initialConfig: DioramaSceneConfig,
    callbacks: {
      onAnchorsFrame?: (snapshot: StageAnchorsSnapshot) => void;
      onContextLost?: () => void;
    } = {}
  ) {
    this.container = container;
    this.config = initialConfig;
    this.activeAreaTheme = initialConfig.areaTheme;
    this.currentMood = initialConfig.mood;
    this.onAnchorsFrame = callbacks.onAnchorsFrame;
    this.onContextLostCb = callbacks.onContextLost;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    this.reducedMotion = Boolean(motionQuery?.matches);

    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    this.isSoftwareGl = detectSoftwareGl(canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );

    if (!this.isSoftwareGl) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    } else {
      this.renderer.shadowMap.enabled = false;
    }

    container.appendChild(canvas);

    this.scene = new THREE.Scene();
    const atm = MOOD_ATMOSPHERE[this.currentMood];
    this.scene.background = new THREE.Color(atm.skyColor);
    this.scene.fog = new THREE.Fog(atm.fogColor, atm.fogNear, atm.fogFar);

    this.camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.2, 60);
    this.camera.position.copy(this._baseCamPos);
    this.camera.lookAt(this._baseLookAt);

    // Subtle procedural IBL environment for metallic trim & glass conservatory
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    this.envTexture = envTarget.texture;
    this.scene.environment = this.envTexture;
    (this.scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 0.26;
    roomEnv.dispose();
    pmrem.dispose();

    // 3-point shadowbox theater lighting rig
    this.ambientLight = new THREE.AmbientLight(atm.ambientColor, atm.ambientIntensity);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(
      atm.hemiSkyColor,
      atm.hemiGroundColor,
      atm.hemiIntensity
    );
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(atm.keyColor, atm.keyIntensity);
    this.keyLight.position.set(5.5, 11.5, 7.5);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 30;
      this.keyLight.shadow.camera.left = -10;
      this.keyLight.shadow.camera.right = 10;
      this.keyLight.shadow.camera.top = 9;
      this.keyLight.shadow.camera.bottom = -8;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.025;
    }
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(atm.rimColor, atm.rimIntensity);
    this.rimLight.position.set(-7, 5.5, -5.5);
    this.scene.add(this.rimLight);

    // Card texture caches & shared card geometries
    const maxAniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    this.texCache = new CardTextureCache(maxAniso);
    this.shadowTex = createSoftShadowTexture(maxAniso);
    this.cardBackTex = createCardBackTexture(maxAniso);
    this.sharedCardRes = createSharedCardResources(this.shadowTex, this.cardBackTex);

    this.heroActor = new CardActor3D(this.sharedCardRes);
    this.cardRoot.add(this.heroActor.root);
    for (let i = 0; i < MAX_ENEMY_SLOTS; i++) {
      const actor = new CardActor3D(this.sharedCardRes);
      this.enemyActors.push(actor);
      this.cardRoot.add(actor.root);
    }
    this.scene.add(this.cardRoot);

    this.raycaster.layers.set(1);

    // Build initial stage & sync cards
    this.switchAreaTheme(this.activeAreaTheme);
    this.syncConfig(initialConfig);

    // Hardware-accelerated Fantasian bloom & miniature edge softness pipeline
    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));

      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(this.width, this.height),
        0.34, // gentle golden Fantasian glow without washing out cards
        0.55,
        0.82
      );
      this.composer.addPass(this.bloomPass);

      this.tiltShiftPass = new ShaderPass(MiniatureTiltShiftShader);
      this.composer.addPass(this.tiltShiftPass);

      this.composer.addPass(new OutputPass());
    }

    // Initial size & precompile shaders
    this.handleResize();
    this.renderer.compile(this.scene, this.camera);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerleave', this.onPointerLeave);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('webglcontextlost', this.onContextLost);

    this.unsubscribeTextures = subscribeTextureInvalidation(() => {
      if (this.disposed) return;
      this.texCache.clearCardTextures();
      this.configureCardActors();
    });

    this.lastTimestamp = performance.now();
    this.scheduleNextFrame();
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.onContextLostCb?.();
  };

  private switchAreaTheme(theme: AreaTheme) {
    if (this.activeStage) {
      this.scene.remove(this.activeStage.group);
    }

    let built = this.stageCache.get(theme);
    if (!built) {
      const maxAniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
      built = buildAreaStage(theme, maxAniso, this.isSoftwareGl);
      this.stageCache.set(theme, built);
    }

    this.activeStage = built;
    this.activeAreaTheme = theme;
    this.scene.add(built.group);
  }

  public setAnchorsListener(cb?: (snapshot: StageAnchorsSnapshot) => void) {
    this.onAnchorsFrame = cb;
  }

  public triggerShake() {
    if (this.reducedMotion) return;
    this.shakeImpulse = 1.0;
  }

  public syncConfig(next: DioramaSceneConfig) {
    const modeChanged = this.config.mode !== next.mode;
    this.config = next;
    this.currentMood = next.mood;

    if (next.areaTheme !== this.activeAreaTheme) {
      this.switchAreaTheme(next.areaTheme);
    }

    if (modeChanged) {
      this.heroActor.resetPlacement();
      this.enemyActors.forEach((a) => a.resetPlacement());
    }

    this.configureCardActors();
  }

  private configureCardActors() {
    const { mode, hero, enemies } = this.config;
    const isNarrow = this.width < 640;

    if (mode === 'IDLE') {
      this.heroActor.configure({
        targetX: -3.2,
        targetZ: 0.3,
        restingYaw: 0.1,
        baseScale: 1,
        visible: false,
        texture: null,
        lungeDir: 1,
        lungeKey: 0,
        hitKey: 0,
        guardKey: 0,
        downed: false,
        defeated: false,
        frozen: false,
        highlighted: false,
        isEnemy: false,
        hoverPhase: 0,
      });
      for (let i = 0; i < MAX_ENEMY_SLOTS; i++) {
        this.enemyActors[i].configure({
          targetX: 2.5,
          targetZ: 0,
          restingYaw: -0.1,
          baseScale: 1,
          visible: false,
          texture: null,
          lungeDir: -1,
          lungeKey: 0,
          hitKey: 0,
          guardKey: 0,
          downed: false,
          defeated: false,
          frozen: false,
          highlighted: false,
          isEnemy: true,
          hoverPhase: i * 1.1,
        });
      }
      return;
    }

    if (mode === 'TITLE') {
      const showTitleCards = !isNarrow;
      this.heroActor.configure({
        targetX: -3.85,
        targetZ: 0.55,
        restingYaw: 0.14,
        restingRoll: 0.08,
        baseScale: 0.96,
        visible: showTitleCards && Boolean(hero),
        texture: hero ? this.texCache.getHeroTexture(hero.hero) : null,
        lungeDir: 1,
        lungeKey: 0,
        hitKey: 0,
        guardKey: 0,
        downed: false,
        defeated: false,
        frozen: false,
        highlighted: false,
        isEnemy: false,
        hoverPhase: 0.2,
      });

      this.enemyActors[0].configure({
        targetX: 3.85,
        targetZ: 0.45,
        restingYaw: -0.14,
        restingRoll: -0.08,
        baseScale: 0.96,
        visible: showTitleCards,
        texture: this.texCache.getEnemyTexture('lampblack_sovereign', 'FIRE'),
        lungeDir: -1,
        lungeKey: 0,
        hitKey: 0,
        guardKey: 0,
        downed: false,
        defeated: false,
        frozen: false,
        highlighted: false,
        isEnemy: true,
        hoverPhase: 1.7,
      });

      for (let i = 1; i < MAX_ENEMY_SLOTS; i++) {
        this.enemyActors[i].configure({
          targetX: 0,
          targetZ: 0,
          restingYaw: 0,
          baseScale: 1,
          visible: false,
          texture: null,
          lungeDir: -1,
          lungeKey: 0,
          hitKey: 0,
          guardKey: 0,
          downed: false,
          defeated: false,
          frozen: false,
          highlighted: false,
          isEnemy: true,
          hoverPhase: i,
        });
      }
      return;
    }

    // BATTLE mode
    if (hero) {
      this.heroActor.configure({
        targetX: isNarrow ? -2.15 : -3.25,
        targetZ: isNarrow ? 0.92 : 0.35,
        restingYaw: 0.1,
        restingRoll: 0,
        baseScale: isNarrow ? 0.82 : 1.0,
        visible: true,
        texture: this.texCache.getHeroTexture(hero.hero),
        lungeDir: 1,
        lungeKey: hero.lungeKey ?? 0,
        hitKey: hero.hitKey ?? 0,
        guardKey: hero.guardKey ?? 0,
        downed: false,
        defeated: false,
        frozen: false,
        highlighted: Boolean(hero.oneMoreActive),
        highlightColor: '#f4cb58',
        isEnemy: false,
        hoverPhase: 0.35,
      });
    } else {
      this.heroActor.configure({
        targetX: -3.25,
        targetZ: 0.35,
        restingYaw: 0.1,
        baseScale: 1,
        visible: false,
        texture: null,
        lungeDir: 1,
        lungeKey: 0,
        hitKey: 0,
        guardKey: 0,
        downed: false,
        defeated: false,
        frozen: false,
        highlighted: false,
        isEnemy: false,
        hoverPhase: 0,
      });
    }

    const total = Math.min(MAX_ENEMY_SLOTS, enemies.length);
    const hasBoss = enemies.some((e) => e.enemy.tier === 'BOSS');
    const slots = isNarrow
      ? getMobileEnemySlots(total, hasBoss)
      : getDesktopEnemySlots(total, hasBoss);

    for (let i = 0; i < MAX_ENEMY_SLOTS; i++) {
      const entry = enemies[i];
      if (!entry) {
        this.enemyActors[i].configure({
          targetX: 2.5,
          targetZ: 0,
          restingYaw: -0.1,
          baseScale: 1,
          visible: false,
          texture: null,
          lungeDir: -1,
          lungeKey: 0,
          hitKey: 0,
          guardKey: 0,
          downed: false,
          defeated: false,
          frozen: false,
          highlighted: false,
          isEnemy: true,
          hoverPhase: i * 1.15,
        });
        continue;
      }

      const slot = slots[i];
      const { enemy, selected } = entry;
      const isBoss = enemy.tier === 'BOSS';
      this.enemyActors[i].configure({
        targetX: slot.x,
        targetZ: slot.z,
        restingYaw: slot.yaw,
        restingRoll: 0,
        baseScale: isBoss ? slot.scale * 1.06 : slot.scale,
        visible: true,
        texture: this.texCache.getEnemyTexture(enemy.artId, enemy.weakness),
        lungeDir: -1,
        lungeKey: enemy.lungeAnimKey,
        hitKey: enemy.hitAnimKey,
        guardKey: enemy.guardAnimKey,
        downed: enemy.downed,
        defeated: enemy.defeated,
        frozen: Boolean(enemy.frozen),
        highlighted: selected && !enemy.defeated,
        highlightColor: '#f4cb58',
        isEnemy: true,
        enemyUid: enemy.uid,
        hoverPhase: 1.1 + i * 1.25,
      });
    }
  }

  private handleResize() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(180, Math.round(rect.height));
    if (w === this.width && h === this.height) return;

    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);

    const aspect = w / h;
    this.camera.aspect = aspect;

    // Keep full Hero + up to 4 Enemy spread framed cleanly on both desktop and narrow portrait phones
    const narrowFactor = Math.max(0, 1.25 - aspect);
    this.camera.fov = aspect < 1.0 ? Math.min(54, 38 + (1.0 - aspect) * 26) : 38;
    this._baseCamPos.set(0, 4.15 + narrowFactor * 1.15, 11.4 + narrowFactor * 7.8);
    this._baseLookAt.set(0, aspect < 1.0 ? 0.92 : 1.16, -0.3);
    this.camera.updateProjectionMatrix();

    if (this.composer) {
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(w, h);
    }
    if (this.tiltShiftPass) {
      this.tiltShiftPass.uniforms.uAspect.value = aspect;
    }

    // Recompute responsive mobile vs desktop card slots on breakpoint crossing
    this.configureCardActors();
  }

  private updateRaycasterClient(clientX: number, clientY: number): boolean {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.pointerNormX = this.pointerNdc.x;
    this.pointerNormY = this.pointerNdc.y;
    return true;
  }

  private pickEnemyUidAtClient(clientX: number, clientY: number): string | null {
    if (this.config.mode !== 'BATTLE' || !this.config.canTarget) return null;
    if (!this.updateRaycasterClient(clientX, clientY)) return null;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const targets: THREE.Object3D[] = [];
    for (let i = 0; i < this.config.enemies.length && i < MAX_ENEMY_SLOTS; i++) {
      if (!this.config.enemies[i].enemy.defeated) {
        targets.push(this.enemyActors[i].getHitboxMesh());
      }
    }
    if (targets.length === 0) return null;
    const hits = this.raycaster.intersectObjects(targets, false);
    const uid = hits[0]?.object?.userData?.enemyUid;
    return typeof uid === 'string' ? uid : null;
  }

  public handleStagePointerMove(
    clientX: number,
    clientY: number,
    pointerType: string
  ): string | null {
    this.updateRaycasterClient(clientX, clientY);
    if (pointerType !== 'mouse' && pointerType !== 'pen') return null;
    const hoveredUid = this.pickEnemyUidAtClient(clientX, clientY);
    this.renderer.domElement.style.cursor = hoveredUid ? 'pointer' : 'default';
    return hoveredUid;
  }

  public handleStagePointerLeave() {
    this.pointerNormX = 0;
    this.pointerNormY = 0;
    this.renderer.domElement.style.cursor = 'default';
  }

  public handleStagePointerDown(clientX: number, clientY: number): boolean {
    const uid = this.pickEnemyUidAtClient(clientX, clientY);
    if (uid && this.config.onSelectEnemy) {
      this.config.onSelectEnemy(uid);
      return true;
    }
    return false;
  }

  private onPointerMove = (e: PointerEvent) => {
    this.handleStagePointerMove(e.clientX, e.clientY, e.pointerType);
  };

  private onPointerLeave = () => {
    this.handleStagePointerLeave();
  };

  private onPointerDown = (e: PointerEvent) => {
    this.handleStagePointerDown(e.clientX, e.clientY);
  };

  private updateAtmosphere(dt: number) {
    const target = MOOD_ATMOSPHERE[this.currentMood];
    const alpha = Math.min(1, dt * 4.5);

    this._cSky.set(target.skyColor);
    this._cFog.set(target.fogColor);
    this._cAmb.set(target.ambientColor);
    this._cHemiSky.set(target.hemiSkyColor);
    this._cHemiGnd.set(target.hemiGroundColor);
    this._cKey.set(target.keyColor);
    this._cRim.set(target.rimColor);
    this._cLamp.set(target.lampColor);

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(this._cSky, alpha);
    }
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.lerp(this._cFog, alpha);
      this.scene.fog.near = THREE.MathUtils.lerp(this.scene.fog.near, target.fogNear, alpha);
      this.scene.fog.far = THREE.MathUtils.lerp(this.scene.fog.far, target.fogFar, alpha);
    }

    this.ambientLight.color.lerp(this._cAmb, alpha);
    this.ambientLight.intensity = THREE.MathUtils.lerp(
      this.ambientLight.intensity,
      target.ambientIntensity,
      alpha
    );

    this.hemiLight.color.lerp(this._cHemiSky, alpha);
    this.hemiLight.groundColor.lerp(this._cHemiGnd, alpha);
    this.hemiLight.intensity = THREE.MathUtils.lerp(
      this.hemiLight.intensity,
      target.hemiIntensity,
      alpha
    );

    this.keyLight.color.lerp(this._cKey, alpha);
    this.keyLight.intensity = THREE.MathUtils.lerp(
      this.keyLight.intensity,
      target.keyIntensity,
      alpha
    );

    this.rimLight.color.lerp(this._cRim, alpha);
    this.rimLight.intensity = THREE.MathUtils.lerp(
      this.rimLight.intensity,
      target.rimIntensity,
      alpha
    );

    if (this.activeStage) {
      const flicker = this.reducedMotion
        ? 1
        : 0.94 + Math.sin(this.elapsed * 3.1) * 0.04 + Math.sin(this.elapsed * 7.3) * 0.02;
      for (const pt of this.activeStage.lampLights) {
        pt.color.lerp(this._cLamp, alpha);
        pt.intensity = THREE.MathUtils.lerp(
          pt.intensity,
          target.lampIntensity * flicker,
          alpha
        );
      }
      for (const mat of this.activeStage.lampEmissiveMats) {
        mat.emissiveIntensity = 1.15 * target.windowGlowMultiplier * flicker;
      }
      for (const mat of this.activeStage.windowEmissiveMats) {
        mat.emissiveIntensity = 0.85 * target.windowGlowMultiplier;
      }
      if (this.activeStage.skyDiscMat) {
        this.activeStage.skyDiscMat.opacity =
          this.currentMood === 'MIDNIGHT_BOSS' ? 0.88 : 0.62;
      }
    }
  }

  private scheduleNextFrame() {
    if (this.disposed) return;

    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) {
        gl.flush();
        const poll = () => {
          if (this.disposed) {
            gl.deleteSync(sync);
            return;
          }
          const status = gl.clientWaitSync(sync, 0, 0);
          if (status === gl.WAIT_FAILED || status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
            gl.deleteSync(sync);
            this.timeoutId = window.setTimeout(this.tick, 80);
          } else {
            this.rafId = window.requestAnimationFrame(poll);
          }
        };
        this.rafId = window.requestAnimationFrame(poll);
      } else {
        this.timeoutId = window.setTimeout(this.tick, 80);
      }
    } else {
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;
    this.elapsed += dt;

    // Update fixed side-angle camera with ultra-gentle shadowbox breathing/parallax & impact shake
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeImpulse > 0.005) {
      this.shakeImpulse = Math.max(0, this.shakeImpulse - dt * 3.1);
      const amp = this.shakeImpulse * 0.22;
      shakeX = Math.sin(this.elapsed * 58) * amp;
      shakeY = Math.cos(this.elapsed * 49) * amp * 0.7;
    } else {
      this.shakeImpulse = 0;
    }

    const parallaxAmpX = this.reducedMotion ? 0 : 0.16;
    const parallaxAmpY = this.reducedMotion ? 0 : 0.08;
    const targetCamX = this._baseCamPos.x + this.pointerNormX * parallaxAmpX + shakeX;
    const targetCamY = this._baseCamPos.y - this.pointerNormY * parallaxAmpY + shakeY;

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 8, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetCamY, 8, dt);
    this.camera.position.z = this._baseCamPos.z;
    this.camera.lookAt(this._baseLookAt);

    this.updateAtmosphere(dt);
    this.activeStage?.update(this.elapsed, dt, this.reducedMotion);

    this.heroActor.update(this.elapsed, dt, this.reducedMotion);
    for (let i = 0; i < MAX_ENEMY_SLOTS; i++) {
      this.enemyActors[i].update(this.elapsed, dt, this.reducedMotion);
    }

    if (this.isSoftwareGl || !this.composer) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }

    // Project 3D floating card anchors for HUD overlays
    if (this.onAnchorsFrame && this.config.mode === 'BATTLE') {
      const enemyAnchors: Record<string, ProjectedCardAnchor> = {};
      for (let i = 0; i < this.config.enemies.length && i < MAX_ENEMY_SLOTS; i++) {
        const uid = this.config.enemies[i].enemy.uid;
        enemyAnchors[uid] = this.enemyActors[i].computeScreenAnchor(
          this.camera,
          this.width,
          this.height
        );
      }
      this.onAnchorsFrame({
        stageWidth: this.width,
        stageHeight: this.height,
        hero: this.config.hero
          ? this.heroActor.computeScreenAnchor(this.camera, this.width, this.height)
          : null,
        enemies: enemyAnchors,
      });
    }

    this.scheduleNextFrame();
  };

  public dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId !== null) window.cancelAnimationFrame(this.rafId);
    if (this.timeoutId !== null) window.clearTimeout(this.timeoutId);
    this.unsubscribeTextures?.();
    this.unsubscribeTextures = null;
    this.resizeObserver.disconnect();

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointermove', this.onPointerMove);
    canvas.removeEventListener('pointerleave', this.onPointerLeave);
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('webglcontextlost', this.onContextLost);

    this.stageCache.forEach((stage) => stage.dispose());
    this.stageCache.clear();
    this.heroActor.dispose();
    this.enemyActors.forEach((a) => a.dispose());
    this.sharedCardRes.dispose();
    this.texCache.dispose();
    this.shadowTex.dispose();
    this.cardBackTex.dispose();
    this.envTexture.dispose();
    this.composer?.dispose();

    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
