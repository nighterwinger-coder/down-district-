import * as THREE from 'three';
import { AreaTheme } from '../game/areas';
import { DioramaMood } from '../game/types';
import {
  createAsphaltStreetTexture,
  createBrickPaperTexture,
  createCanalWaterTexture,
  createCardstockTexture,
  createCorrugatedEdgeTexture,
  createFlagstoneTexture,
  createSidewalkTexture,
  createWoodPlankTexture,
} from './paperTextures';

export interface MoodAtmosphere {
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientColor: string;
  ambientIntensity: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensity: number;
  keyColor: string;
  keyIntensity: number;
  rimColor: string;
  rimIntensity: number;
  lampColor: string;
  lampIntensity: number;
  windowGlowMultiplier: number;
}

export const MOOD_ATMOSPHERE: Record<DioramaMood, MoodAtmosphere> = {
  DAY_ALLEY: {
    skyColor: '#58788f',
    fogColor: '#8d9aa3',
    fogNear: 15.5,
    fogFar: 32,
    ambientColor: '#fff1d9',
    ambientIntensity: 0.56,
    hemiSkyColor: '#a6c6d9',
    hemiGroundColor: '#75573c',
    hemiIntensity: 0.74,
    keyColor: '#ffe7be',
    keyIntensity: 1.85,
    rimColor: '#9bc4de',
    rimIntensity: 0.62,
    lampColor: '#ffd478',
    lampIntensity: 1.65,
    windowGlowMultiplier: 1.15,
  },
  DUSK_ELITE: {
    skyColor: '#4e3c54',
    fogColor: '#7a5252',
    fogNear: 14,
    fogFar: 29,
    ambientColor: '#f7d5ad',
    ambientIntensity: 0.44,
    hemiSkyColor: '#9b6f7e',
    hemiGroundColor: '#543928',
    hemiIntensity: 0.64,
    keyColor: '#ffc285',
    keyIntensity: 1.72,
    rimColor: '#ba89a8',
    rimIntensity: 0.68,
    lampColor: '#ffbf59',
    lampIntensity: 2.15,
    windowGlowMultiplier: 1.45,
  },
  MIDNIGHT_BOSS: {
    skyColor: '#1b2238',
    fogColor: '#272b42',
    fogNear: 12.5,
    fogFar: 26.5,
    ambientColor: '#95a7d4',
    ambientIntensity: 0.34,
    hemiSkyColor: '#4c5e8c',
    hemiGroundColor: '#2a1f18',
    hemiIntensity: 0.5,
    keyColor: '#ccd9f8',
    keyIntensity: 1.38,
    rimColor: '#7c94d4',
    rimIntensity: 0.85,
    lampColor: '#ffc45e',
    lampIntensity: 2.75,
    windowGlowMultiplier: 1.75,
  },
  WARM_SHOP: {
    skyColor: '#617780',
    fogColor: '#917c60',
    fogNear: 15,
    fogFar: 31,
    ambientColor: '#ffebc7',
    ambientIntensity: 0.58,
    hemiSkyColor: '#a7b6ad',
    hemiGroundColor: '#785a3a',
    hemiIntensity: 0.72,
    keyColor: '#ffe2a6',
    keyIntensity: 1.82,
    rimColor: '#d1a46b',
    rimIntensity: 0.62,
    lampColor: '#ffd982',
    lampIntensity: 2.25,
    windowGlowMultiplier: 1.5,
  },
};

export interface BuiltAreaStage {
  group: THREE.Group;
  lampLights: THREE.PointLight[];
  lampEmissiveMats: THREE.MeshStandardMaterial[];
  windowEmissiveMats: THREE.MeshStandardMaterial[];
  skyDiscMat: THREE.MeshBasicMaterial | null;
  update: (elapsed: number, delta: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

class StageResourceTracker {
  geometries: THREE.BufferGeometry[] = [];
  materials: THREE.Material[] = [];
  textures: THREE.Texture[] = [];
  lampLights: THREE.PointLight[] = [];
  lampEmissiveMats: THREE.MeshStandardMaterial[] = [];
  windowEmissiveMats: THREE.MeshStandardMaterial[] = [];

  trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  trackMat<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }

  trackTex<T extends THREE.Texture>(tex: T): T {
    this.textures.push(tex);
    return tex;
  }

  paperMat(
    color: string,
    opts: {
      map?: THREE.Texture;
      roughness?: number;
      metalness?: number;
      transparent?: boolean;
      opacity?: number;
      emissive?: string;
      emissiveIntensity?: number;
      side?: THREE.Side;
    } = {}
  ): THREE.MeshStandardMaterial {
    return this.trackMat(
      new THREE.MeshStandardMaterial({
        color,
        map: opts.map,
        roughness: opts.roughness ?? 0.84,
        metalness: opts.metalness ?? 0.03,
        transparent: opts.transparent ?? false,
        opacity: opts.opacity ?? 1,
        emissive: opts.emissive ? new THREE.Color(opts.emissive) : undefined,
        emissiveIntensity: opts.emissiveIntensity ?? 0,
        side: opts.side ?? THREE.FrontSide,
      })
    );
  }

  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
  }
}

function addBox(
  parent: THREE.Object3D,
  tracker: StageResourceTracker,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(tracker.trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

function createWindowCluster(
  parent: THREE.Object3D,
  tracker: StageResourceTracker,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  lit: boolean,
  frameMat: THREE.Material,
  darkPaneMat: THREE.Material,
  litPaneMat: THREE.MeshStandardMaterial
) {
  // Raised cardstock frame
  addBox(parent, tracker, w + 0.14, h + 0.14, 0.08, frameMat, x, y, z, true, true);
  // Pane inset slightly forward
  addBox(
    parent,
    tracker,
    w,
    h,
    0.04,
    lit ? litPaneMat : darkPaneMat,
    x,
    y,
    z + 0.035,
    false,
    false
  );
  // Window mullion cross
  addBox(parent, tracker, 0.04, h, 0.05, frameMat, x, y, z + 0.05, false, false);
  addBox(parent, tracker, w, 0.04, 0.05, frameMat, x, y, z + 0.05, false, false);
}

function createPaperBush(
  parent: THREE.Object3D,
  tracker: StageResourceTracker,
  x: number,
  y: number,
  z: number,
  scale = 1,
  leafMat: THREE.Material,
  leafDarkMat: THREE.Material,
  potMat?: THREE.Material
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  if (potMat) {
    addBox(g, tracker, 0.78, 0.36, 0.56, potMat, 0, 0.18, 0, true, true);
    addBox(g, tracker, 0.88, 0.09, 0.64, potMat, 0, 0.38, 0, true, true);
  }

  const baseY = potMat ? 0.52 : 0.25;
  const puffGeo = tracker.trackGeo(new THREE.DodecahedronGeometry(0.32, 0));
  const offsets: Array<[number, number, number, number, boolean]> = [
    [0, baseY + 0.14, 0, 1.0, false],
    [-0.24, baseY + 0.02, 0.05, 0.82, true],
    [0.24, baseY + 0.04, 0.04, 0.84, false],
    [0, baseY + 0.05, 0.18, 0.72, true],
  ];
  for (const [px, py, pz, s, dark] of offsets) {
    const puff = new THREE.Mesh(puffGeo, dark ? leafDarkMat : leafMat);
    puff.position.set(px, py, pz);
    puff.scale.set(s * 1.1, s * 0.9, s * 0.85);
    puff.castShadow = true;
    puff.receiveShadow = true;
    g.add(puff);
  }

  parent.add(g);
  return g;
}

function createStreetLamp(
  parent: THREE.Object3D,
  tracker: StageResourceTracker,
  x: number,
  y: number,
  z: number,
  scale = 1,
  withPointLight = true,
  isSoftwareGl = false
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const ironMat = tracker.paperMat('#2d2724', { roughness: 0.45, metalness: 0.45 });
  const trimMat = tracker.paperMat('#443c37', { roughness: 0.5, metalness: 0.38 });
  const bulbMat = tracker.paperMat('#ffe499', {
    roughness: 0.25,
    metalness: 0.05,
    emissive: '#ffbe4f',
    emissiveIntensity: 1.5,
  });
  tracker.lampEmissiveMats.push(bulbMat);

  // Base plinth
  const base = new THREE.Mesh(
    tracker.trackGeo(new THREE.CylinderGeometry(0.14, 0.2, 0.34, 8)),
    ironMat
  );
  base.position.y = 0.17;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Post pole
  const pole = new THREE.Mesh(
    tracker.trackGeo(new THREE.CylinderGeometry(0.05, 0.075, 2.3, 8)),
    ironMat
  );
  pole.position.y = 1.45;
  pole.castShadow = true;
  g.add(pole);

  // Lantern housing collar
  const collar = new THREE.Mesh(
    tracker.trackGeo(new THREE.CylinderGeometry(0.18, 0.1, 0.1, 6)),
    trimMat
  );
  collar.position.y = 2.62;
  g.add(collar);

  // Glowing lantern core
  const glass = new THREE.Mesh(
    tracker.trackGeo(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 6)),
    bulbMat
  );
  glass.position.y = 2.83;
  g.add(glass);

  // Peaked cap
  const cap = new THREE.Mesh(
    tracker.trackGeo(new THREE.ConeGeometry(0.26, 0.22, 6)),
    ironMat
  );
  cap.position.y = 3.1;
  cap.castShadow = true;
  g.add(cap);

  if (withPointLight) {
    const pt = new THREE.PointLight('#ffcb6b', 1.4, isSoftwareGl ? 7.5 : 9.2, 1.7);
    pt.position.set(0, 2.72, 0.25);
    g.add(pt);
    tracker.lampLights.push(pt);
  }

  parent.add(g);
  return g;
}

function createPaperMotes(
  parent: THREE.Object3D,
  tracker: StageResourceTracker
): {
  mesh: THREE.InstancedMesh;
  baseData: Array<{ x: number; y: number; z: number; speed: number; phase: number; scale: number }>;
  dummy: THREE.Object3D;
} {
  const count = 52;
  const geo = tracker.trackGeo(new THREE.OctahedronGeometry(0.055, 0));
  geo.scale(1.3, 0.7, 0.35);
  const mat = tracker.paperMat('#fff8e0', {
    roughness: 0.35,
    emissive: '#ffdf96',
    emissiveIntensity: 1.35,
    transparent: true,
    opacity: 0.78,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const baseData: Array<{
    x: number;
    y: number;
    z: number;
    speed: number;
    phase: number;
    scale: number;
  }> = [];
  const dummy = new THREE.Object3D();

  let seed = 918273;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const x = -7.2 + rand() * 14.4;
    const y = 0.4 + rand() * 3.8;
    const z = -3.4 + rand() * 6.4;
    const speed = 0.22 + rand() * 0.35;
    const phase = rand() * Math.PI * 2;
    const scale = 0.65 + rand() * 0.9;
    baseData.push({ x, y, z, speed, phase, scale });

    dummy.position.set(x, y, z);
    dummy.rotation.set(phase, phase * 0.6, phase * 0.4);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();

  parent.add(mesh);
  return { mesh, baseData, dummy };
}

function addCardboardBaseApron(
  parent: THREE.Object3D,
  tracker: StageResourceTracker,
  maxAnisotropy: number
) {
  const edgeTex = tracker.trackTex(createCorrugatedEdgeTexture('#9b7b55', maxAnisotropy));
  const edgeMat = tracker.paperMat('#c8a77b', { map: edgeTex, roughness: 0.92 });
  // Front & side cardboard edge thickness under the floor slab
  addBox(parent, tracker, 28, 0.45, 0.25, edgeMat, 0, -0.24, 6.0, false, true);
}

export function buildAreaStage(
  theme: AreaTheme,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltAreaStage {
  const tracker = new StageResourceTracker();
  const root = new THREE.Group();
  root.name = `stage-${theme}`;

  let skyDiscMat: THREE.MeshBasicMaterial | null = null;
  let waterTex: THREE.CanvasTexture | null = null;
  const craneHooks: THREE.Group[] = [];

  const litPaneMat = tracker.paperMat('#f3ca72', {
    roughness: 0.45,
    emissive: '#e5a846',
    emissiveIntensity: 0.95,
  });
  tracker.windowEmissiveMats.push(litPaneMat);
  const darkPaneMat = tracker.paperMat('#2c3135', { roughness: 0.52, metalness: 0.1 });
  const frameCreamMat = tracker.paperMat('#cfc0a6', { roughness: 0.85 });
  const inkWoodMat = tracker.paperMat('#4f3422', { roughness: 0.86 });

  if (theme === 'CITY_STREET') {
    // 1. Perspective asphalt road & raised paper sidewalks
    const asphaltTex = tracker.trackTex(createAsphaltStreetTexture(maxAnisotropy));
    const sidewalkTex = tracker.trackTex(createSidewalkTexture(maxAnisotropy));
    const brickRedTex = tracker.trackTex(
      createBrickPaperTexture('#964b37', '#733728', maxAnisotropy, 2, 3)
    );
    const brickAltTex = tracker.trackTex(
      createBrickPaperTexture('#9c543f', '#753c2b', maxAnisotropy, 2, 3)
    );
    const paperOchreTex = tracker.trackTex(createCardstockTexture('#b48441', maxAnisotropy, 2, 2, 11));
    const paperGreenTex = tracker.trackTex(createCardstockTexture('#44644b', maxAnisotropy, 2, 2, 22));
    const paperSlateTex = tracker.trackTex(createCardstockTexture('#5b6870', maxAnisotropy, 2, 2, 33));

    const roadMat = tracker.paperMat('#ffffff', { map: asphaltTex, roughness: 0.9 });
    const sidewalkMat = tracker.paperMat('#ffffff', { map: sidewalkTex, roughness: 0.88 });
    const curbMat = tracker.paperMat('#6b645a', { roughness: 0.88 });
    const crosswalkMat = tracker.paperMat('#dfd7c6', { roughness: 0.86 });

    // Main street slab
    addBox(root, tracker, 28, 0.24, 13.5, roadMat, 0, -0.12, -0.5, false, true);

    // Raised left & right sidewalks + curb bevels
    addBox(root, tracker, 8.2, 0.28, 12.8, sidewalkMat, -8.5, 0.01, -0.2, false, true);
    addBox(root, tracker, 8.2, 0.28, 12.8, sidewalkMat, 8.5, 0.01, -0.2, false, true);
    addBox(root, tracker, 0.24, 0.3, 12.8, curbMat, -4.38, 0.01, -0.2, true, true);
    addBox(root, tracker, 0.24, 0.3, 12.8, curbMat, 4.38, 0.01, -0.2, true, true);

    // Back horizon sidewalk strip
    addBox(root, tracker, 28, 0.3, 2.2, sidewalkMat, 0, 0.01, -4.1, false, true);

    // Paper crosswalk bars across the alley street
    for (let i = -2; i <= 2; i++) {
      addBox(root, tracker, 0.48, 0.02, 1.35, crosswalkMat, i * 0.92, 0.01, -2.05, false, true);
    }

    // 2. Five composite papercraft brownstones & shops along the back row
    const b1Mat = tracker.paperMat('#ffffff', { map: brickRedTex, roughness: 0.88 });
    const b2Mat = tracker.paperMat('#ffffff', { map: paperOchreTex, roughness: 0.85 });
    const b3Mat = tracker.paperMat('#ffffff', { map: paperSlateTex, roughness: 0.86 });
    const b4Mat = tracker.paperMat('#ffffff', { map: paperGreenTex, roughness: 0.85 });
    const b5Mat = tracker.paperMat('#ffffff', { map: brickAltTex, roughness: 0.88 });
    const corniceMat = tracker.paperMat('#bfa98a', { roughness: 0.84 });

    // Left Brick Brownstone
    const b1 = new THREE.Group();
    b1.position.set(-5.9, 0.14, -4.1);
    addBox(b1, tracker, 3.2, 4.6, 1.4, b1Mat, 0, 2.3, 0);
    addBox(b1, tracker, 3.45, 0.28, 1.56, corniceMat, 0, 4.68, 0.04);
    for (let r = 0; r < 2; r++) {
      for (let c = -1; c <= 1; c++) {
        createWindowCluster(
          b1,
          tracker,
          c * 0.92,
          2.05 + r * 1.45,
          0.7,
          0.44,
          0.72,
          r === 0 && c === 1,
          frameCreamMat,
          darkPaneMat,
          litPaneMat
        );
      }
    }
    addBox(b1, tracker, 0.72, 1.25, 0.1, inkWoodMat, 0, 0.66, 0.7, true, true);
    addBox(b1, tracker, 1.05, 0.16, 0.38, corniceMat, 0, 0.08, 0.84);
    root.add(b1);

    // Ochre Corner Bakery/Shop with striped paper awning
    const b2 = new THREE.Group();
    b2.position.set(-2.95, 0.14, -4.45);
    addBox(b2, tracker, 2.65, 3.4, 1.35, b2Mat, 0, 1.7, 0);
    addBox(b2, tracker, 2.86, 0.24, 1.5, corniceMat, 0, 3.46, 0.04);
    for (let c = -1; c <= 1; c++) {
      createWindowCluster(
        b2,
        tracker,
        c * 0.78,
        2.45,
        0.68,
        0.42,
        0.62,
        c === 0,
        frameCreamMat,
        darkPaneMat,
        litPaneMat
      );
    }
    // Shopfront glowing display window & door
    addBox(b2, tracker, 1.18, 0.92, 0.08, inkWoodMat, -0.45, 0.78, 0.68);
    addBox(b2, tracker, 1.02, 0.76, 0.04, litPaneMat, -0.45, 0.78, 0.715, false, false);
    addBox(b2, tracker, 0.58, 1.24, 0.08, inkWoodMat, 0.7, 0.62, 0.68);
    // Striped paper awning slats
    const awnRedMat = tracker.paperMat('#9e4030', { roughness: 0.84 });
    const awnCreamMat = tracker.paperMat('#dfd2b8', { roughness: 0.84 });
    for (let s = 0; s < 8; s++) {
      const slat = new THREE.Mesh(
        tracker.trackGeo(new THREE.BoxGeometry(0.3, 0.06, 0.62)),
        s % 2 === 0 ? awnRedMat : awnCreamMat
      );
      slat.position.set(-1.05 + s * 0.3, 1.55, 0.95);
      slat.rotation.x = 0.42;
      slat.castShadow = true;
      b2.add(slat);
    }
    root.add(b2);

    // Center Alley Townhouse (slightly recessed behind crosswalk)
    const b3 = new THREE.Group();
    b3.position.set(0, 0.14, -5.2);
    addBox(b3, tracker, 3.0, 3.9, 1.3, b3Mat, 0, 1.95, 0);
    addBox(b3, tracker, 3.18, 0.22, 1.45, corniceMat, 0, 3.95, 0.03);
    createWindowCluster(b3, tracker, -0.75, 2.75, 0.66, 0.44, 0.64, false, frameCreamMat, darkPaneMat, litPaneMat);
    createWindowCluster(b3, tracker, 0.75, 2.75, 0.66, 0.44, 0.64, true, frameCreamMat, darkPaneMat, litPaneMat);
    createWindowCluster(b3, tracker, 0, 1.55, 0.66, 0.48, 0.64, true, frameCreamMat, darkPaneMat, litPaneMat);
    root.add(b3);

    // Right-Center Forest-Green Shopfront
    const b4 = new THREE.Group();
    b4.position.set(2.95, 0.14, -4.45);
    addBox(b4, tracker, 2.7, 4.3, 1.35, b4Mat, 0, 2.15, 0);
    addBox(b4, tracker, 2.92, 0.26, 1.5, corniceMat, 0, 4.36, 0.04);
    for (let r = 0; r < 2; r++) {
      for (let c = -1; c <= 1; c++) {
        createWindowCluster(
          b4,
          tracker,
          c * 0.78,
          2.05 + r * 1.28,
          0.68,
          0.4,
          0.65,
          r === 1 && c === -1,
          frameCreamMat,
          darkPaneMat,
          litPaneMat
        );
      }
    }
    addBox(b4, tracker, 0.65, 1.24, 0.09, inkWoodMat, -0.58, 0.62, 0.68);
    addBox(b4, tracker, 1.0, 0.85, 0.08, tracker.paperMat('#2d4232'), 0.52, 0.76, 0.68);
    root.add(b4);

    // Far-Right Brick Brownstone
    const b5 = new THREE.Group();
    b5.position.set(5.95, 0.14, -4.1);
    addBox(b5, tracker, 3.2, 4.45, 1.4, b5Mat, 0, 2.225, 0);
    addBox(b5, tracker, 3.45, 0.26, 1.56, corniceMat, 0, 4.52, 0.04);
    for (let r = 0; r < 2; r++) {
      for (let c = -1; c <= 1; c++) {
        createWindowCluster(
          b5,
          tracker,
          c * 0.92,
          2.0 + r * 1.38,
          0.7,
          0.44,
          0.68,
          r === 0 && c === 0,
          frameCreamMat,
          darkPaneMat,
          litPaneMat
        );
      }
    }
    addBox(b5, tracker, 0.72, 1.22, 0.1, inkWoodMat, 0, 0.62, 0.7);
    root.add(b5);

    // 3. Distant layered cardstock skyline silhouette & paper moon/sun
    const skySilhouetteMat = tracker.paperMat('#4c5964', { roughness: 0.95 });
    const skylineSpecs: Array<[number, number, number]> = [
      [-6.8, 4.4, 1.6],
      [-4.6, 5.2, 1.5],
      [-1.7, 5.7, 1.7],
      [1.8, 5.1, 1.6],
      [4.9, 4.7, 1.7],
      [7.1, 5.3, 1.6],
    ];
    for (const [sx, sh, sw] of skylineSpecs) {
      addBox(root, tracker, sw, sh, 0.35, skySilhouetteMat, sx, sh / 2, -6.9, false, false);
    }

    skyDiscMat = tracker.trackMat(
      new THREE.MeshBasicMaterial({ color: '#f0d8a3', transparent: true, opacity: 0.75 })
    );
    const moon = new THREE.Mesh(tracker.trackGeo(new THREE.CircleGeometry(0.62, 24)), skyDiscMat);
    moon.position.set(3.8, 4.65, -8.2);
    root.add(moon);

    // 4. Four Streetlamps + Sidewalk papercraft bushes & crates
    createStreetLamp(root, tracker, -4.65, 0.14, 1.5, 0.95, true, isSoftwareGl);
    createStreetLamp(root, tracker, 4.65, 0.14, 1.5, 0.95, true, isSoftwareGl);
    createStreetLamp(root, tracker, -1.75, 0.14, -2.85, 0.72, false, isSoftwareGl);
    createStreetLamp(root, tracker, 1.75, 0.14, -2.85, 0.72, false, isSoftwareGl);

    const leafMat = tracker.paperMat('#466c41', { roughness: 0.88 });
    const leafDarkMat = tracker.paperMat('#33512f', { roughness: 0.9 });
    const crateMat = tracker.paperMat('#8d653f', { roughness: 0.88 });
    createPaperBush(root, tracker, -5.3, 0.14, 2.25, 0.85, leafMat, leafDarkMat, inkWoodMat);
    createPaperBush(root, tracker, 5.4, 0.14, 2.15, 0.85, leafMat, leafDarkMat, inkWoodMat);
    addBox(root, tracker, 0.56, 0.48, 0.56, crateMat, -5.4, 0.38, -1.35);
    addBox(root, tracker, 0.42, 0.38, 0.42, crateMat, -5.1, 0.33, -0.82);

    const hydrantMat = tracker.paperMat('#a23c2c', { roughness: 0.5, metalness: 0.15 });
    const hydrant = new THREE.Mesh(
      tracker.trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.42, 8)),
      hydrantMat
    );
    hydrant.position.set(4.55, 0.35, -1.4);
    hydrant.castShadow = true;
    root.add(hydrant);
  } else if (theme === 'CANAL_DOCKS') {
    // 1. Wide wooden plank pier deck + timber bumper + iron bollards
    const pierTex = tracker.trackTex(createWoodPlankTexture('#846245', '#3e291b', maxAnisotropy, 4, 2));
    waterTex = tracker.trackTex(createCanalWaterTexture(maxAnisotropy));
    const warehouseTex1 = tracker.trackTex(
      createCardstockTexture('#394959', maxAnisotropy, 2, 2, 41)
    );
    const warehouseTex2 = tracker.trackTex(
      createCardstockTexture('#613d32', maxAnisotropy, 2, 2, 52)
    );

    const pierMat = tracker.paperMat('#ffffff', { map: pierTex, roughness: 0.86 });
    const timberBumperMat = tracker.paperMat('#9d7754', { roughness: 0.85 });
    const ironMat = tracker.paperMat('#272b30', { roughness: 0.42, metalness: 0.48 });
    const waterMat = tracker.paperMat('#ffffff', {
      map: waterTex,
      roughness: 0.34,
      metalness: 0.18,
    });

    // Main pier deck
    addBox(root, tracker, 26, 0.36, 8.6, pierMat, 0, -0.18, 1.9, false, true);
    // Heavy timber edge bumper along canal edge
    addBox(root, tracker, 26, 0.22, 0.34, timberBumperMat, 0, 0.09, -2.25, true, true);

    // Canal water surface behind the pier
    const waterPlane = new THREE.Mesh(
      tracker.trackGeo(new THREE.PlaneGeometry(30, 8.4)),
      waterMat
    );
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.set(0, -0.45, -6.2);
    waterPlane.receiveShadow = true;
    root.add(waterPlane);

    // Timber pilings rising from water along pier edge
    const pilingMat = tracker.paperMat('#463022', { roughness: 0.9 });
    for (const px of [-5.8, -2.8, 0, 2.8, 5.8]) {
      const piling = new THREE.Mesh(
        tracker.trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 1.15, 8)),
        pilingMat
      );
      piling.position.set(px, -0.18, -2.55);
      piling.castShadow = true;
      piling.receiveShadow = true;
      root.add(piling);
    }

    // Iron mooring bollards on pier edge
    for (const bx of [-4.6, 4.6]) {
      const bBody = new THREE.Mesh(
        tracker.trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 0.34, 8)),
        ironMat
      );
      bBody.position.set(bx, 0.35, -2.18);
      bBody.castShadow = true;
      root.add(bBody);

      const bCap = new THREE.Mesh(
        tracker.trackGeo(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 8)),
        ironMat
      );
      bCap.position.set(bx, 0.54, -2.18);
      bCap.castShadow = true;
      root.add(bCap);
    }

    // Opposite-bank seawall & warehouses
    const wallMat = tracker.paperMat('#272b30', { roughness: 0.88 });
    addBox(root, tracker, 28, 0.65, 0.6, wallMat, 0, -0.25, -7.2, false, true);

    const whMat1 = tracker.paperMat('#ffffff', { map: warehouseTex1, roughness: 0.82 });
    const whMat2 = tracker.paperMat('#ffffff', { map: warehouseTex2, roughness: 0.84 });
    const roofMat = tracker.paperMat('#26323e', { roughness: 0.86 });

    const warehouseSpecs: Array<{ x: number; w: number; h: number; alt: boolean }> = [
      { x: -6.4, w: 3.4, h: 2.3, alt: false },
      { x: -2.2, w: 3.8, h: 2.05, alt: true },
      { x: 2.2, w: 3.6, h: 2.25, alt: false },
      { x: 6.4, w: 3.8, h: 2.45, alt: true },
    ];
    for (const wh of warehouseSpecs) {
      const g = new THREE.Group();
      g.position.set(wh.x, 0.05, -8.1);
      addBox(g, tracker, wh.w, wh.h, 1.4, wh.alt ? whMat2 : whMat1, 0, wh.h / 2, 0);
      addBox(g, tracker, wh.w + 0.2, 0.18, 1.54, roofMat, 0, wh.h + 0.09, 0);
      createWindowCluster(g, tracker, -wh.w * 0.24, wh.h * 0.62, 0.71, 0.45, 0.34, true, ironMat, darkPaneMat, litPaneMat);
      createWindowCluster(g, tracker, wh.w * 0.24, wh.h * 0.62, 0.71, 0.45, 0.34, !wh.alt, ironMat, darkPaneMat, litPaneMat);
      root.add(g);
    }

    // Two composite harbor cranes with hanging cables & cargo
    const buildHarborCrane = (x: number, dir: 1 | -1) => {
      const crane = new THREE.Group();
      crane.position.set(x, 0.05, -6.9);

      const legL = new THREE.Mesh(tracker.trackGeo(new THREE.BoxGeometry(0.16, 3.8, 0.16)), ironMat);
      legL.position.set(-0.42, 1.85, 0);
      legL.rotation.z = -0.14;
      crane.add(legL);

      const legR = new THREE.Mesh(tracker.trackGeo(new THREE.BoxGeometry(0.16, 3.8, 0.16)), ironMat);
      legR.position.set(0.42, 1.85, 0);
      legR.rotation.z = 0.14;
      crane.add(legR);

      addBox(crane, tracker, 0.85, 0.12, 0.2, ironMat, 0, 1.4, 0);
      addBox(crane, tracker, 0.62, 0.12, 0.2, ironMat, 0, 2.55, 0);

      // Angled crane boom
      const boom = new THREE.Mesh(tracker.trackGeo(new THREE.BoxGeometry(3.8, 0.2, 0.22)), ironMat);
      boom.position.set(dir * 0.9, 3.85, 0);
      boom.rotation.z = dir * 0.22;
      boom.castShadow = true;
      crane.add(boom);

      // Hanging cable & suspended cargo crate
      const hookPivot = new THREE.Group();
      hookPivot.position.set(dir * 2.35, 4.18, 0);
      addBox(hookPivot, tracker, 0.035, 1.5, 0.035, ironMat, 0, -0.75, 0, false, false);
      const cargoCrate = new THREE.Mesh(
        tracker.trackGeo(new THREE.BoxGeometry(0.68, 0.48, 0.56)),
        tracker.paperMat('#914b34', { roughness: 0.85 })
      );
      cargoCrate.position.set(0, -1.65, 0);
      cargoCrate.castShadow = true;
      hookPivot.add(cargoCrate);
      crane.add(hookPivot);
      craneHooks.push(hookPivot);

      root.add(crane);
    };

    buildHarborCrane(-4.8, 1);
    buildHarborCrane(4.9, -1);

    // Dock lantern posts & wooden pier crates
    createStreetLamp(root, tracker, -5.2, 0, 1.3, 0.95, true, isSoftwareGl);
    createStreetLamp(root, tracker, 5.2, 0, 1.3, 0.95, true, isSoftwareGl);
    const crateMat = tracker.paperMat('#936c45', { roughness: 0.86 });
    addBox(root, tracker, 0.68, 0.52, 0.58, crateMat, -5.6, 0.26, -1.5);
    addBox(root, tracker, 0.46, 0.4, 0.46, crateMat, -5.3, 0.72, -1.52);
    addBox(root, tracker, 0.64, 0.5, 0.56, crateMat, 5.5, 0.25, -1.5);

    skyDiscMat = tracker.trackMat(
      new THREE.MeshBasicMaterial({ color: '#ecd5a8', transparent: true, opacity: 0.85 })
    );
    const moon = new THREE.Mesh(tracker.trackGeo(new THREE.CircleGeometry(0.58, 24)), skyDiscMat);
    moon.position.set(3.4, 4.75, -9.2);
    root.add(moon);
  } else {
    // 3. ROOFTOP_GARDENS: Stone flagstone promenade, cedar decks, greenhouse, pergolas, festoon lights
    const flagstoneTex = tracker.trackTex(createFlagstoneTexture(maxAnisotropy));
    const cedarTex = tracker.trackTex(createWoodPlankTexture('#8c6848', '#422c1a', maxAnisotropy, 3, 2));
    const flagMat = tracker.paperMat('#ffffff', { map: flagstoneTex, roughness: 0.88 });
    const cedarMat = tracker.paperMat('#ffffff', { map: cedarTex, roughness: 0.85 });
    const mossCurbMat = tracker.paperMat('#556e4d', { roughness: 0.9 });
    const terracottaMat = tracker.paperMat('#9a5035', { roughness: 0.84 });
    const parapetMat = tracker.paperMat('#9f957d', { roughness: 0.88 });
    const timberMat = tracker.paperMat('#764c2d', { roughness: 0.86 });
    const leafMat = tracker.paperMat('#436d37', { roughness: 0.88 });
    const leafDarkMat = tracker.paperMat('#2e4f27', { roughness: 0.9 });
    const glassMat = tracker.paperMat('#9ec2af', {
      roughness: 0.22,
      metalness: 0.08,
      transparent: true,
      opacity: 0.68,
    });
    const mullionMat = tracker.paperMat('#314538', { roughness: 0.72 });

    // Flanking cedar decks + central flagstone promenade
    addBox(root, tracker, 28, 0.24, 12.6, cedarMat, 0, -0.14, 0.1, false, true);
    addBox(root, tracker, 8.6, 0.26, 12.4, flagMat, 0, -0.12, 0.15, false, true);
    addBox(root, tracker, 0.26, 0.28, 12.4, mossCurbMat, -4.38, -0.11, 0.15, true, true);
    addBox(root, tracker, 0.26, 0.28, 12.4, mossCurbMat, 4.38, -0.11, 0.15, true, true);

    // Horizon stone parapet wall
    addBox(root, tracker, 28, 0.55, 0.45, parapetMat, 0, 0.26, -3.25, true, true);
    addBox(root, tracker, 28, 0.14, 0.56, frameCreamMat, 0, 0.56, -3.25, true, true);

    // Central pitched glass conservatory greenhouse
    const gh = new THREE.Group();
    gh.position.set(0, 0, -4.65);
    addBox(gh, tracker, 5.4, 0.72, 2.2, parapetMat, 0, 0.36, 0);
    addBox(gh, tracker, 5.2, 1.55, 2.0, glassMat, 0, 1.48, 0, false, true);

    // Timber mullions
    for (let mx = -2.4; mx <= 2.45; mx += 0.8) {
      addBox(gh, tracker, 0.08, 1.6, 2.06, mullionMat, mx, 1.48, 0, true, false);
    }
    addBox(gh, tracker, 5.26, 0.08, 2.08, mullionMat, 0, 1.5, 0, true, false);

    // Pitched glass roof (2 angled slabs + gable triangle)
    const roofSlopeL = new THREE.Mesh(
      tracker.trackGeo(new THREE.BoxGeometry(2.9, 0.08, 2.24)),
      glassMat
    );
    roofSlopeL.position.set(-1.35, 2.66, 0);
    roofSlopeL.rotation.z = 0.36;
    gh.add(roofSlopeL);

    const roofSlopeR = new THREE.Mesh(
      tracker.trackGeo(new THREE.BoxGeometry(2.9, 0.08, 2.24)),
      glassMat
    );
    roofSlopeR.position.set(1.35, 2.66, 0);
    roofSlopeR.rotation.z = -0.36;
    gh.add(roofSlopeR);

    addBox(gh, tracker, 0.12, 0.14, 2.3, mullionMat, 0, 3.16, 0);

    // Warm arched conservatory doorway & interior plants
    addBox(gh, tracker, 1.12, 1.55, 0.12, mullionMat, 0, 0.8, 1.02);
    addBox(gh, tracker, 0.92, 1.38, 0.08, litPaneMat, 0, 0.8, 1.07, false, false);
    createPaperBush(gh, tracker, -1.5, 0.72, 0.15, 0.85, leafMat, leafDarkMat);
    createPaperBush(gh, tracker, 1.5, 0.72, 0.15, 0.85, leafMat, leafDarkMat);
    root.add(gh);

    // Left & right cedar pergolas + hanging vines
    const buildPergola = (x: number) => {
      const pg = new THREE.Group();
      pg.position.set(x, 0, -2.55);
      addBox(pg, tracker, 0.24, 2.85, 0.24, timberMat, -1.25, 1.42, 0.55);
      addBox(pg, tracker, 0.24, 2.85, 0.24, timberMat, 1.25, 1.42, 0.55);
      addBox(pg, tracker, 0.24, 2.85, 0.24, timberMat, -1.25, 1.42, -0.55);
      addBox(pg, tracker, 0.24, 2.85, 0.24, timberMat, 1.25, 1.42, -0.55);

      addBox(pg, tracker, 2.95, 0.2, 1.38, timberMat, 0, 2.88, 0);
      for (let rx = -1.2; rx <= 1.21; rx += 0.48) {
        addBox(pg, tracker, 0.12, 0.16, 1.56, inkWoodMat, rx, 3.04, 0);
      }
      // Hanging paper ivy strands
      for (const vx of [-0.95, -0.3, 0.35, 0.95]) {
        addBox(pg, tracker, 0.16, 0.85, 0.08, leafMat, vx, 2.38, 0.62, true, false);
      }
      root.add(pg);
    };
    buildPergola(-5.25);
    buildPergola(5.25);

    // Planter boxes with flowers along the promenade edge
    const flowerRed = tracker.paperMat('#c95e38', { roughness: 0.72 });
    const flowerGold = tracker.paperMat('#e0b348', { roughness: 0.72 });
    const addFlowerPlanter = (x: number, z: number) => {
      createPaperBush(root, tracker, x, 0, z, 0.95, leafMat, leafDarkMat, terracottaMat);
      const petalGeo = tracker.trackGeo(new THREE.OctahedronGeometry(0.08, 0));
      const f1 = new THREE.Mesh(petalGeo, flowerRed);
      f1.position.set(x - 0.18, 0.82, z + 0.18);
      root.add(f1);
      const f2 = new THREE.Mesh(petalGeo, flowerGold);
      f2.position.set(x + 0.16, 0.88, z + 0.14);
      root.add(f2);
    };
    addFlowerPlanter(-4.95, 1.65);
    addFlowerPlanter(4.95, 1.65);

    // Warm festoon bulbs + subtle garden lamp pools
    const bulbMat = tracker.paperMat('#fff0b3', {
      roughness: 0.25,
      emissive: '#f0b64e',
      emissiveIntensity: 1.6,
    });
    tracker.lampEmissiveMats.push(bulbMat);
    const bulbGeo = tracker.trackGeo(new THREE.SphereGeometry(0.09, 10, 8));
    const festoonPts: Array<[number, number, number]> = [
      [-3.8, 2.55, -2.5],
      [-3.2, 2.42, -2.8],
      [-2.6, 2.46, -3.1],
      [2.6, 2.46, -3.1],
      [3.2, 2.42, -2.8],
      [3.8, 2.55, -2.5],
    ];
    for (const [bx, by, bz] of festoonPts) {
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(bx, by, bz);
      root.add(bulb);
    }

    const ptL = new THREE.PointLight('#ffd478', 1.5, isSoftwareGl ? 8 : 10, 1.6);
    ptL.position.set(-4.2, 2.4, -1.6);
    root.add(ptL);
    tracker.lampLights.push(ptL);

    const ptR = new THREE.PointLight('#ffd478', 1.5, isSoftwareGl ? 8 : 10, 1.6);
    ptR.position.set(4.2, 2.4, -1.6);
    root.add(ptR);
    tracker.lampLights.push(ptR);

    // Distant rooftop silhouettes & sky disc
    const distantMat = tracker.paperMat('#4c5e4e', { roughness: 0.94 });
    addBox(root, tracker, 3.2, 3.4, 0.5, distantMat, -6.2, 1.7, -7.2, false, false);
    addBox(root, tracker, 3.4, 3.8, 0.5, distantMat, 6.2, 1.9, -7.2, false, false);

    skyDiscMat = tracker.trackMat(
      new THREE.MeshBasicMaterial({ color: '#edd18b', transparent: true, opacity: 0.78 })
    );
    const sunDisc = new THREE.Mesh(tracker.trackGeo(new THREE.CircleGeometry(0.66, 24)), skyDiscMat);
    sunDisc.position.set(-3.9, 4.75, -8.6);
    root.add(sunDisc);
  }

  addCardboardBaseApron(root, tracker, maxAnisotropy);
  const motes = createPaperMotes(root, tracker);

  const update = (elapsed: number, _delta: number, reducedMotion: boolean) => {
    if (reducedMotion) return;

    // Gentle Paper Mario mote drift
    for (let i = 0; i < motes.baseData.length; i++) {
      const m = motes.baseData[i];
      const t = elapsed * m.speed + m.phase;
      motes.dummy.position.set(
        m.x + Math.sin(t * 0.9) * 0.35,
        m.y + Math.sin(t * 1.15) * 0.25,
        m.z + Math.cos(t * 0.7) * 0.18
      );
      motes.dummy.rotation.set(t * 0.6, t * 0.9, t * 0.5);
      motes.dummy.scale.setScalar(m.scale * (0.85 + 0.18 * Math.sin(t * 2)));
      motes.dummy.updateMatrix();
      motes.mesh.setMatrixAt(i, motes.dummy.matrix);
    }
    motes.mesh.instanceMatrix.needsUpdate = true;

    // Canal water subtle scroll & crane cargo gentle sway
    if (waterTex) {
      waterTex.offset.x = Math.sin(elapsed * 0.28) * 0.08;
      waterTex.offset.y = (elapsed * 0.015) % 1;
    }
    for (let i = 0; i < craneHooks.length; i++) {
      craneHooks[i].rotation.z = Math.sin(elapsed * 0.85 + i * 1.6) * 0.05;
    }
  };

  return {
    group: root,
    lampLights: tracker.lampLights,
    lampEmissiveMats: tracker.lampEmissiveMats,
    windowEmissiveMats: tracker.windowEmissiveMats,
    skyDiscMat,
    update,
    dispose: () => {
      tracker.dispose();
    },
  };
}
