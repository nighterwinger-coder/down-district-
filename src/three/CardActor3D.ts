import * as THREE from 'three';
import { ProjectedCardAnchor } from './dioramaTypes';

export interface CardActorUpdateParams {
  targetX: number;
  targetZ: number;
  restingYaw: number;
  restingRoll?: number;
  baseScale: number;
  visible: boolean;
  texture: THREE.Texture | null;
  lungeDir: 1 | -1;
  lungeKey: number;
  hitKey: number;
  guardKey: number;
  downed: boolean;
  defeated: boolean;
  frozen: boolean;
  highlighted: boolean;
  highlightColor?: string;
  isEnemy: boolean;
  enemyUid?: string;
  hoverPhase: number;
}

const CARD_W = 1.42;
const CARD_H = 1.89; // 3:4 tarot aspect
const CARD_DEPTH = 0.044;
const CARD_BEVEL = 0.012;

function createRoundedCardShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export interface SharedCardResources {
  bodyGeo: THREE.ExtrudeGeometry;
  faceGeo: THREE.PlaneGeometry;
  rimGeo: THREE.PlaneGeometry;
  shadowGeo: THREE.PlaneGeometry;
  targetRingGeo: THREE.RingGeometry;
  starGeo: THREE.OctahedronGeometry;
  hitboxGeo: THREE.PlaneGeometry;
  backMat: THREE.MeshStandardMaterial;
  edgeMat: THREE.MeshStandardMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  hitboxMat: THREE.MeshBasicMaterial;
  starMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSharedCardResources(
  shadowTex: THREE.Texture,
  cardBackTex: THREE.Texture
): SharedCardResources {
  const shape = createRoundedCardShape(CARD_W, CARD_H, 0.075);
  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: CARD_DEPTH,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: CARD_BEVEL,
    bevelThickness: CARD_BEVEL,
  });
  bodyGeo.center();

  const faceGeo = new THREE.PlaneGeometry(CARD_W * 0.97, CARD_H * 0.97);
  const rimGeo = new THREE.PlaneGeometry(CARD_W + 0.11, CARD_H + 0.11);
  const shadowGeo = new THREE.PlaneGeometry(CARD_W * 1.18, 0.72);
  const targetRingGeo = new THREE.RingGeometry(0.68, 0.85, 32);
  const starGeo = new THREE.OctahedronGeometry(0.085, 0);
  const hitboxGeo = new THREE.PlaneGeometry(CARD_W * 1.14, CARD_H * 1.14);

  const backMat = new THREE.MeshStandardMaterial({
    map: cardBackTex,
    roughness: 0.76,
    metalness: 0.06,
    transparent: true,
  });

  const edgeMat = new THREE.MeshStandardMaterial({
    color: '#2b3b4e',
    roughness: 0.48,
    metalness: 0.35,
    transparent: true,
  });

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });

  const hitboxMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const starMat = new THREE.MeshStandardMaterial({
    color: '#f5c84c',
    emissive: '#e8a825',
    emissiveIntensity: 0.55,
    roughness: 0.32,
    metalness: 0.25,
  });

  return {
    bodyGeo,
    faceGeo,
    rimGeo,
    shadowGeo,
    targetRingGeo,
    starGeo,
    hitboxGeo,
    backMat,
    edgeMat,
    shadowMat,
    hitboxMat,
    starMat,
    dispose: () => {
      bodyGeo.dispose();
      faceGeo.dispose();
      rimGeo.dispose();
      shadowGeo.dispose();
      targetRingGeo.dispose();
      starGeo.dispose();
      hitboxGeo.dispose();
      backMat.dispose();
      edgeMat.dispose();
      shadowMat.dispose();
      hitboxMat.dispose();
      starMat.dispose();
    },
  };
}

export class CardActor3D {
  public readonly root = new THREE.Group();
  private readonly cardPivot = new THREE.Group();
  private readonly frontMat: THREE.MeshStandardMaterial;
  private readonly rimMat: THREE.MeshBasicMaterial;
  private readonly targetRingMat: THREE.MeshBasicMaterial;
  private readonly shadowMesh: THREE.Mesh;
  private readonly targetRingMesh: THREE.Mesh;
  private readonly rimMesh: THREE.Mesh;
  private readonly hitboxMesh: THREE.Mesh;
  private readonly starGroup = new THREE.Group();
  private readonly starMeshes: THREE.Mesh[] = [];

  // Reusable projection scratch vectors (zero per-frame allocations)
  private readonly _vTop = new THREE.Vector3();
  private readonly _vBottom = new THREE.Vector3();
  private readonly _vLeft = new THREE.Vector3();
  private readonly _vRight = new THREE.Vector3();
  private readonly _vCenter = new THREE.Vector3();

  // State & animation timers
  private currentX = 0;
  private currentZ = 0;
  private currentScale = 1;
  private initializedPos = false;
  private lastLungeKey = 0;
  private lastHitKey = 0;
  private lastGuardKey = 0;
  private lungeTimer = 0;
  private hitTimer = 0;
  private guardTimer = 0;
  private defeatTimer = 0;
  private downBlend = 0;
  private defeatBlend = 0;

  private params: CardActorUpdateParams = {
    targetX: 0,
    targetZ: 0,
    restingYaw: 0,
    restingRoll: 0,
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
  };

  constructor(private readonly shared: SharedCardResources) {
    this.root.visible = false;

    this.frontMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.72,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    });

    this.rimMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    this.targetRingMat = new THREE.MeshBasicMaterial({
      color: '#f4b942',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // Grounded soft elliptical shadow beneath hovering card
    this.shadowMesh = new THREE.Mesh(shared.shadowGeo, shared.shadowMat.clone());
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.y = 0.016;
    this.root.add(this.shadowMesh);

    // Selected enemy target ring on floor
    this.targetRingMesh = new THREE.Mesh(shared.targetRingGeo, this.targetRingMat);
    this.targetRingMesh.rotation.x = -Math.PI / 2;
    this.targetRingMesh.position.y = 0.024;
    this.targetRingMesh.visible = false;
    this.root.add(this.targetRingMesh);

    // Card pivot sits at bottom-center of the card so backward tumble & guard pop feel anchored
    const halfBodyZ = CARD_DEPTH / 2 + CARD_BEVEL;

    const slabMesh = new THREE.Mesh(shared.bodyGeo, shared.edgeMat);
    slabMesh.position.y = CARD_H / 2;
    slabMesh.castShadow = true;
    slabMesh.receiveShadow = true;
    this.cardPivot.add(slabMesh);

    const frontMesh = new THREE.Mesh(shared.faceGeo, this.frontMat);
    frontMesh.position.set(0, CARD_H / 2, halfBodyZ + 0.002);
    frontMesh.castShadow = false;
    frontMesh.receiveShadow = true;
    this.cardPivot.add(frontMesh);

    const backMesh = new THREE.Mesh(shared.faceGeo, shared.backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.set(0, CARD_H / 2, -halfBodyZ - 0.002);
    this.cardPivot.add(backMesh);

    this.rimMesh = new THREE.Mesh(shared.rimGeo, this.rimMat);
    this.rimMesh.position.set(0, CARD_H / 2, -0.006);
    this.cardPivot.add(this.rimMesh);

    // Invisible picking plane on layer 1
    this.hitboxMesh = new THREE.Mesh(shared.hitboxGeo, shared.hitboxMat);
    this.hitboxMesh.position.set(0, CARD_H / 2, halfBodyZ + 0.03);
    this.hitboxMesh.layers.set(1);
    this.cardPivot.add(this.hitboxMesh);

    // Dizzy stars orbiting above card when Knocked Down
    this.starGroup.position.set(0, CARD_H + 0.28, 0.12);
    this.starGroup.visible = false;
    for (let i = 0; i < 3; i++) {
      const star = new THREE.Mesh(shared.starGeo, shared.starMat);
      const angle = (i * Math.PI * 2) / 3;
      star.position.set(Math.cos(angle) * 0.42, 0, Math.sin(angle) * 0.2);
      this.starGroup.add(star);
      this.starMeshes.push(star);
    }
    this.cardPivot.add(this.starGroup);

    this.root.add(this.cardPivot);
  }

  configure(next: CardActorUpdateParams) {
    if (!this.initializedPos && next.visible) {
      this.currentX = next.targetX;
      this.currentZ = next.targetZ;
      this.currentScale = next.baseScale;
      this.initializedPos = true;
    }

    if (next.lungeKey !== this.lastLungeKey) {
      if (this.lastLungeKey !== 0 || next.lungeKey > 0) {
        this.lungeTimer = 0.42;
      }
      this.lastLungeKey = next.lungeKey;
    }

    if (next.hitKey !== this.lastHitKey) {
      if (this.lastHitKey !== 0 || next.hitKey > 0) {
        this.hitTimer = 0.44;
      }
      this.lastHitKey = next.hitKey;
    }

    if (next.guardKey !== this.lastGuardKey) {
      if (this.lastGuardKey !== 0 || next.guardKey > 0) {
        this.guardTimer = 0.34;
      }
      this.lastGuardKey = next.guardKey;
    }

    if (!next.defeated && this.params.defeated) {
      this.defeatTimer = 0;
      this.defeatBlend = 0;
    }

    if (next.texture && this.frontMat.map !== next.texture) {
      this.frontMat.map = next.texture;
      this.frontMat.needsUpdate = true;
    }

    this.hitboxMesh.userData.enemyUid = next.isEnemy && !next.defeated ? next.enemyUid : null;
    this.params = next;
    this.root.visible = next.visible;
  }

  resetPlacement() {
    this.initializedPos = false;
    this.lungeTimer = 0;
    this.hitTimer = 0;
    this.guardTimer = 0;
    this.defeatTimer = 0;
    this.defeatBlend = 0;
    this.downBlend = 0;
  }

  update(elapsed: number, delta: number, reducedMotion: boolean) {
    if (!this.params.visible) return;

    const dt = Math.min(0.05, Math.max(0.001, delta));
    const dampSpeed = 12;

    if (!this.initializedPos) {
      this.currentX = this.params.targetX;
      this.currentZ = this.params.targetZ;
      this.currentScale = this.params.baseScale;
      this.initializedPos = true;
    } else {
      this.currentX = THREE.MathUtils.damp(this.currentX, this.params.targetX, dampSpeed, dt);
      this.currentZ = THREE.MathUtils.damp(this.currentZ, this.params.targetZ, dampSpeed, dt);
      this.currentScale = THREE.MathUtils.damp(
        this.currentScale,
        this.params.baseScale,
        dampSpeed,
        dt
      );
    }

    // Advance one-shot timers
    if (this.lungeTimer > 0) this.lungeTimer = Math.max(0, this.lungeTimer - dt);
    if (this.hitTimer > 0) this.hitTimer = Math.max(0, this.hitTimer - dt);
    if (this.guardTimer > 0) this.guardTimer = Math.max(0, this.guardTimer - dt);

    if (this.params.defeated) {
      this.defeatTimer = Math.min(0.55, this.defeatTimer + dt);
      this.defeatBlend = THREE.MathUtils.clamp(this.defeatTimer / 0.52, 0, 1);
    } else {
      this.defeatTimer = 0;
      this.defeatBlend = THREE.MathUtils.damp(this.defeatBlend, 0, 12, dt);
    }

    const targetDown = this.params.downed && !this.params.defeated ? 1 : 0;
    this.downBlend = THREE.MathUtils.damp(this.downBlend, targetDown, 10, dt);

    // Floating & hovering motion above the 3D floor
    const baseHoverY = 0.28;
    const hoverSine = reducedMotion
      ? 0
      : Math.sin(elapsed * 2.15 + this.params.hoverPhase) * 0.068;
    const yawSway = reducedMotion
      ? 0
      : Math.sin(elapsed * 1.15 + this.params.hoverPhase) * 0.032;
    const rollSway = reducedMotion
      ? 0
      : Math.sin(elapsed * 1.45 + this.params.hoverPhase + 0.7) * 0.016;

    // Lunge arc
    let lungeX = 0;
    let lungeY = 0;
    let lungeRoll = 0;
    let lungeScale = 1;
    if (this.lungeTimer > 0) {
      const p = 1 - this.lungeTimer / 0.42;
      const wave = Math.sin(p * Math.PI);
      lungeX = this.params.lungeDir * wave * 0.92;
      lungeY = wave * 0.24;
      lungeRoll = -this.params.lungeDir * wave * 0.14;
      lungeScale = 1 + wave * 0.07;
    }

    // Hit rattle & bright flash
    let hitX = 0;
    let hitRoll = 0;
    let hitFlash = 0;
    if (this.hitTimer > 0) {
      const t = this.hitTimer / 0.44;
      const shake = Math.sin((1 - t) * Math.PI * 6) * t;
      hitX = shake * 0.18;
      hitRoll = shake * 0.09;
      hitFlash = t * 0.65;
    }

    // Guard pop
    let guardY = 0;
    let guardScale = 1;
    if (this.guardTimer > 0) {
      const p = 1 - this.guardTimer / 0.34;
      const pop = Math.sin(p * Math.PI);
      guardY = pop * 0.22;
      guardScale = 1 + pop * 0.08;
    }

    // Defeat shrink + spin + drop
    const defeatY = -this.defeatBlend * 0.45;
    const defeatRoll = -this.defeatBlend * 0.48;
    const defeatScale = 1 - this.defeatBlend * 0.48;
    const opacity = Math.max(0, 1 - Math.pow(this.defeatBlend, 1.4));

    const effectiveHoverY =
      (baseHoverY + hoverSine) * (1 - this.downBlend * 0.48) +
      lungeY +
      guardY +
      defeatY;

    this.root.position.set(this.currentX + lungeX + hitX, 0, this.currentZ);

    this.cardPivot.position.set(0, Math.max(0.05, effectiveHoverY), 0);
    this.cardPivot.rotation.set(
      -this.downBlend * 0.78, // 45° backward Paper Mario knockdown tumble
      this.params.restingYaw + yawSway,
      (this.params.restingRoll ?? 0) +
        rollSway +
        lungeRoll +
        hitRoll +
        this.downBlend * 0.08 +
        defeatRoll
    );
    const totalScale = this.currentScale * lungeScale * guardScale * defeatScale;
    this.cardPivot.scale.setScalar(totalScale);

    // Shadow decal tracks hover height & fades on defeat
    const shadowScale = THREE.MathUtils.clamp(
      (1.06 - (effectiveHoverY - baseHoverY) * 0.38) *
        this.currentScale *
        (1 + this.downBlend * 0.14) *
        (1 - this.defeatBlend * 0.5),
      0.2,
      1.6
    );
    this.shadowMesh.scale.set(shadowScale, shadowScale, 1);
    (this.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
      0.74 * opacity * THREE.MathUtils.clamp(1 - (effectiveHoverY - baseHoverY) * 0.4, 0.45, 1);

    // Target floor ring
    const showRing = this.params.isEnemy && this.params.highlighted && !this.params.defeated;
    this.targetRingMesh.visible = showRing;
    if (showRing) {
      const pulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 5.2) * 0.06;
      this.targetRingMesh.scale.setScalar(pulse * this.currentScale);
      this.targetRingMat.opacity = 0.75 + (reducedMotion ? 0 : Math.sin(elapsed * 5.2) * 0.18);
    }

    // Card rim glow (amber target / One More, or icy cyan when Frozen)
    const rimActive = (this.params.highlighted || this.params.frozen) && !this.params.defeated;
    this.rimMesh.visible = rimActive;
    if (rimActive) {
      this.rimMat.color.set(
        this.params.highlightColor ?? (this.params.frozen ? '#38bdf8' : '#f4b942')
      );
      this.rimMat.opacity = (this.params.highlighted ? 0.88 : 0.72) * opacity;
    }

    // Card front tinting & opacity
    if (this.params.frozen && !this.params.defeated) {
      this.frontMat.color.set('#cceaff');
      this.frontMat.emissive.set('#2c76a8');
      this.frontMat.emissiveIntensity = 0.22 + hitFlash;
    } else if (this.downBlend > 0.2) {
      this.frontMat.color.set('#ddd4c6');
      this.frontMat.emissive.set('#ffffff');
      this.frontMat.emissiveIntensity = hitFlash;
    } else {
      this.frontMat.color.set('#ffffff');
      this.frontMat.emissive.set('#fff3d4');
      this.frontMat.emissiveIntensity = hitFlash;
    }

    this.frontMat.opacity = opacity;
    this.cardPivot.visible = opacity > 0.02;

    // Orbiting dizzy stars when Knocked Down
    const showStars = this.params.downed && !this.params.defeated && opacity > 0.2;
    this.starGroup.visible = showStars;
    if (showStars) {
      this.starGroup.rotation.y = reducedMotion ? 0 : elapsed * 2.8;
      for (let i = 0; i < this.starMeshes.length; i++) {
        this.starMeshes[i].rotation.z = reducedMotion ? 0 : elapsed * 3.5 + i;
      }
    }
  }

  computeScreenAnchor(
    camera: THREE.Camera,
    stageWidth: number,
    stageHeight: number
  ): ProjectedCardAnchor {
    if (!this.params.visible || !this.cardPivot.visible || stageWidth <= 0 || stageHeight <= 0) {
      return {
        x: 0,
        topY: 0,
        centerY: 0,
        bottomY: 0,
        widthPx: 0,
        heightPx: 0,
        visible: false,
      };
    }

    this.cardPivot.updateWorldMatrix(true, false);

    this._vTop.set(0, CARD_H, 0).applyMatrix4(this.cardPivot.matrixWorld).project(camera);
    this._vBottom.set(0, 0, 0).applyMatrix4(this.cardPivot.matrixWorld).project(camera);
    this._vCenter.set(0, CARD_H * 0.5, 0).applyMatrix4(this.cardPivot.matrixWorld).project(camera);
    this._vLeft.set(-CARD_W * 0.5, CARD_H * 0.5, 0).applyMatrix4(this.cardPivot.matrixWorld).project(camera);
    this._vRight.set(CARD_W * 0.5, CARD_H * 0.5, 0).applyMatrix4(this.cardPivot.matrixWorld).project(camera);

    const x = (this._vCenter.x * 0.5 + 0.5) * stageWidth;
    const topY = (-this._vTop.y * 0.5 + 0.5) * stageHeight;
    const centerY = (-this._vCenter.y * 0.5 + 0.5) * stageHeight;
    const bottomY = (-this._vBottom.y * 0.5 + 0.5) * stageHeight;
    const leftX = (this._vLeft.x * 0.5 + 0.5) * stageWidth;
    const rightX = (this._vRight.x * 0.5 + 0.5) * stageWidth;

    return {
      x,
      topY,
      centerY,
      bottomY,
      widthPx: Math.max(48, Math.abs(rightX - leftX)),
      heightPx: Math.max(64, Math.abs(bottomY - topY)),
      visible: this._vCenter.z > -1 && this._vCenter.z < 1,
    };
  }

  getHitboxMesh(): THREE.Mesh {
    return this.hitboxMesh;
  }

  dispose() {
    this.frontMat.dispose();
    this.rimMat.dispose();
    this.targetRingMat.dispose();
    (this.shadowMesh.material as THREE.Material).dispose();
  }
}
