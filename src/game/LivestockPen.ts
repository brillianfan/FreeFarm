import * as THREE from 'three';
import { NavigationGrid } from './Pathfinder';
import {
  LIVESTOCK_CONFIG,
  MAX_PEN_LEVEL,
  PEN_REQUIRED_FARM_LEVEL,
  PEN_UPGRADE_CONFIG,
  PenLevel,
  PenType,
  SavedPenData,
  VET_CHECKUP_INTERVAL,
  VET_OVERDUE_LIMIT,
} from './types';

function disposeObjectTree(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshBasicMaterial | THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      }
    }
  });
}

type PenIconKind = 'feed_corn' | 'feed_straw' | 'water' | 'shovel' | 'egg' | 'milk' | 'vet_alert';

function createPenIconTexture(kind: PenIconKind): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const palette: Record<PenIconKind, { bg: string; border: string }> = {
    feed_corn: { bg: 'rgba(113, 63, 18, 0.94)', border: '#facc15' },
    feed_straw: { bg: 'rgba(113, 63, 18, 0.94)', border: '#eab308' },
    water: { bg: 'rgba(12, 74, 110, 0.94)', border: '#38bdf8' },
    shovel: { bg: 'rgba(68, 64, 60, 0.94)', border: '#fb923c' },
    egg: { bg: 'rgba(120, 53, 15, 0.94)', border: '#fde047' },
    milk: { bg: 'rgba(30, 58, 138, 0.94)', border: '#93c5fd' },
    vet_alert: { bg: 'rgba(255, 255, 255, 0.96)', border: '#ef4444' },
  };

  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fillStyle = palette[kind].bg;
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = palette[kind].border;
  ctx.stroke();

  if (kind === 'vet_alert') {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(54, 30, 20, 68);
    ctx.fillRect(30, 54, 68, 20);
  } else if (kind === 'feed_corn') {
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.ellipse(54, 78, 16, 22, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(66, 60, 15, 28, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'feed_straw') {
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.roundRect(30, 44, 68, 40, 10);
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(48, 44);
    ctx.lineTo(48, 84);
    ctx.moveTo(80, 44);
    ctx.lineTo(80, 84);
    ctx.stroke();
  } else if (kind === 'water') {
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.bezierCurveTo(86, 52, 92, 72, 86, 86);
    ctx.arc(64, 78, 23, 0.2, Math.PI - 0.2);
    ctx.bezierCurveTo(36, 72, 42, 52, 64, 24);
    ctx.closePath();
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(56, 76, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fill();
  } else if (kind === 'shovel') {
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(86, 36);
    ctx.lineTo(52, 70);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(40, 62);
    ctx.lineTo(62, 84);
    ctx.lineTo(36, 94);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'egg') {
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(52, 68, 15, 20, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(76, 64, 15, 20, 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(44, 46, 40, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(44, 62, 40, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(52, 34, 24, 14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBankLockBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 210;
  canvas.height = 84;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(127, 29, 29, 0.96)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 198, 72, 18);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  ctx.fillStyle = '#fef2f2';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🔒 NIÊM PHONG', 105, 44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProgressionLockBadgeTexture(requiredLevel: number, requiredXp: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 290;
  canvas.height = 92;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.93)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 278, 80, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#f59e0b';
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🔒 MỞ Ở CẤP ${requiredLevel}`, 145, 34);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 18px sans-serif';
  ctx.fillText(`Cần ${requiredXp} EXP`, 145, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface AnimalAgent {
  mesh: THREE.Group;
  headRef: THREE.Object3D;
  targetX: number;
  targetZ: number;
  waitTimer: number;
  phase: number;
}

/**
 * LivestockPen - Fenced 3D Chicken Coop & Cow Barn with A* gate-only entry,
 * wandering animals, 120s Egg/Milk cycles, and 2-day Veterinary Checkups.
 */
export class LivestockPen {
  public readonly id: string;
  public readonly lotId: string;
  public readonly type: PenType;
  public readonly label: string;
  public readonly group: THREE.Group;
  public readonly position: THREE.Vector3;
  public readonly carePoint: THREE.Vector3;
  public readonly gatePoint: THREE.Vector3;
  public readonly hitMesh: THREE.Mesh;

  public level: PenLevel = 1;
  public animalCount = 0;
  public needsFeed = false;
  public needsWater = false;
  public needsClean = false;
  public cleanDoneThisCycle = false;
  public readyToCollect = false;
  public productionTimer = 0;

  // Periodic Veterinary checkup (every 2 days; overdue > 1 day stops production)
  public needsVet = false;
  public healthBlocked = false;
  public bankLocked = false;
  public progressionLocked = false;
  public readonly requiredFarmLevel: number;
  public vetTimer = 0;
  public vetOverdueTimer = 0;

  public assignedFarmerId: string | null = null;
  public selected = false;

  private readonly width = 8.0;
  private readonly depth = 6.8;
  public readonly gateSide: 'south' | 'north';
  private readonly gateOffsetX = 1.2;
  private readonly gateWidth = 2.4;
  private readonly wanderBounds: { minX: number; maxX: number; minZ: number; maxZ: number };

  private animals: AnimalAgent[] = [];
  private houseGroup: THREE.Group;
  private levelBadgeSprite!: THREE.Sprite;
  private troughFeedVisual!: THREE.Mesh;
  private troughWaterVisual!: THREE.Mesh;
  private wasteGroup!: THREE.Group;
  private productVisualGroup!: THREE.Group;
  private highlightBorder!: THREE.Mesh;
  private statusSprite!: THREE.Sprite;
  private vetSprite!: THREE.Sprite;
  private bankLockSprite!: THREE.Sprite;
  private progressionLockSprite!: THREE.Sprite;
  private iconTextures: Record<PenIconKind, THREE.CanvasTexture>;
  private swayTime = Math.random() * Math.PI * 2;

  constructor(
    id: string,
    type: PenType,
    position: THREE.Vector3,
    options?: {
      lotId?: string;
      gateSide?: 'south' | 'north';
      level?: PenLevel;
      customLabel?: string;
    },
  ) {
    this.id = id;
    this.lotId = options?.lotId ?? 'lot-livestock-1';
    this.type = type;
    this.level = options?.level ?? 1;
    this.label = options?.customLabel ?? LIVESTOCK_CONFIG[type].label;
    this.requiredFarmLevel = PEN_REQUIRED_FARM_LEVEL[type];
    this.position = position.clone();
    this.gateSide = options?.gateSide ?? (type === 'chicken_coop' ? 'south' : 'north');

    this.wanderBounds =
      this.gateSide === 'south'
        ? { minX: -0.2, maxX: 3.1, minZ: -2.2, maxZ: 2.2 }
        : { minX: 0.0, maxX: 3.1, minZ: -2.2, maxZ: 2.2 };

    const gateZLocal = this.gateSide === 'south' ? this.depth / 2 : -this.depth / 2;
    this.gatePoint = new THREE.Vector3(position.x + this.gateOffsetX, 0, position.z + gateZLocal);
    this.carePoint = new THREE.Vector3(
      position.x + this.gateOffsetX,
      0,
      position.z + (this.gateSide === 'south' ? 1.45 : -1.45),
    );

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.houseGroup = new THREE.Group();

    this.iconTextures = {
      feed_corn: createPenIconTexture('feed_corn'),
      feed_straw: createPenIconTexture('feed_straw'),
      water: createPenIconTexture('water'),
      shovel: createPenIconTexture('shovel'),
      egg: createPenIconTexture('egg'),
      milk: createPenIconTexture('milk'),
      vet_alert: createPenIconTexture('vet_alert'),
    };

    this.buildStructure();
    this.buildSelectionHighlight();
    this.buildStatusSprites();

    this.hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.width, 3.2, this.depth),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.hitMesh.position.y = 1.6;
    this.hitMesh.userData = { entityType: 'pen', entity: this };
    this.group.add(this.hitMesh);
  }

  public getMaxAnimals(): number {
    return PEN_UPGRADE_CONFIG[this.level].maxAnimals;
  }

  public canUpgrade(): boolean {
    return this.level < MAX_PEN_LEVEL;
  }

  public getNextUpgradeCost(): number | null {
    if (this.level >= MAX_PEN_LEVEL) return null;
    const nextLevel = (this.level + 1) as PenLevel;
    return PEN_UPGRADE_CONFIG[nextLevel].upgradeCost;
  }

  public upgradeLevel(): boolean {
    if (this.level >= MAX_PEN_LEVEL) return false;
    this.level = (this.level + 1) as PenLevel;
    this.rebuildHouseForLevel();
    this.syncLevelBadge();
    this.syncVisuals();
    return true;
  }

  public setLevel(level: PenLevel): void {
    const clamped = Math.max(1, Math.min(MAX_PEN_LEVEL, Math.floor(level))) as PenLevel;
    if (clamped === this.level) return;
    this.level = clamped;
    this.rebuildHouseForLevel();
    this.syncLevelBadge();
  }

  private buildStructure(): void {
    const hw = this.width / 2;
    const hd = this.depth / 2;

    const soilMat = new THREE.MeshStandardMaterial({
      color: this.type === 'chicken_coop' ? 0x9c7b4e : 0x7c5a37,
      roughness: 0.96,
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(this.width - 0.3, 0.08, this.depth - 0.3), soilMat);
    floor.position.y = 0.04;
    floor.receiveShadow = true;
    this.group.add(floor);

    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x855a36, roughness: 0.88 });
    const addFenceWall = (x1: number, z1: number, x2: number, z2: number, posts: number) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.2) return;
      const angle = Math.atan2(dx, dz);
      for (let i = 0; i <= posts; i++) {
        const t = i / posts;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), fenceMat);
        post.position.set(x1 + dx * t, 0.475, z1 + dz * t);
        post.castShadow = true;
        this.group.add(post);
      }
      [0.36, 0.72].forEach((ry) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, len), fenceMat);
        rail.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2);
        rail.rotation.y = angle;
        rail.castShadow = true;
        this.group.add(rail);
      });
    };

    addFenceWall(-hw, -hd, -hw, hd, 4);
    addFenceWall(hw, -hd, hw, hd, 4);

    const gateLeft = this.gateOffsetX - this.gateWidth / 2;
    const gateRight = this.gateOffsetX + this.gateWidth / 2;

    if (this.gateSide === 'south') {
      addFenceWall(-hw, -hd, hw, -hd, 5);
      addFenceWall(-hw, hd, gateLeft, hd, 2);
      addFenceWall(gateRight, hd, hw, hd, 2);
    } else {
      addFenceWall(-hw, hd, hw, hd, 5);
      addFenceWall(-hw, -hd, gateLeft, -hd, 2);
      addFenceWall(gateRight, -hd, hw, -hd, 2);
    }

    const gateZ = this.gateSide === 'south' ? hd : -hd;
    const capMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.6 });
    [gateLeft, gateRight].forEach((gx) => {
      const gp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 0.24), fenceMat);
      gp.position.set(gx, 0.57, gateZ);
      gp.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), capMat);
      cap.position.set(gx, 1.16, gateZ);
      this.group.add(gp, cap);
    });

    this.group.add(this.houseGroup);
    this.rebuildHouseForLevel();
    this.buildTroughs();
    this.buildWasteAndProductVisuals();
  }

  private createLevelBadgeTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 168;
    canvas.height = 56;
    const ctx = canvas.getContext('2d')!;
    const bg =
      this.level === 4
        ? '#78350f'
        : this.level === 3
          ? '#1e3a8a'
          : this.level === 2
            ? '#065f46'
            : '#1e293b';
    const border = this.level === 4 ? '#facc15' : this.level === 3 ? '#60a5fa' : '#34d399';
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(4, 4, 160, 48, 12);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = border;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`LV.${this.level} · ${this.getMaxAnimals()} CON`, 84, 29);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private syncLevelBadge(): void {
    if (!this.levelBadgeSprite) return;
    const mat = this.levelBadgeSprite.material as THREE.SpriteMaterial;
    if (mat.map) mat.map.dispose();
    mat.map = this.createLevelBadgeTexture();
    mat.needsUpdate = true;
    this.levelBadgeSprite.position.y = 2.6 + (this.level - 1) * 0.28;
  }

  private rebuildHouseForLevel(): void {
    while (this.houseGroup.children.length > 0) {
      const child = this.houseGroup.children[0];
      this.houseGroup.remove(child);
      disposeObjectTree(child);
    }
    if (this.type === 'chicken_coop') {
      this.buildChickenCoopHouse();
    } else {
      this.buildCowBarnHouse();
    }
  }

  private buildChickenCoopHouse(): void {
    const lv = this.level;
    const woodMat = new THREE.MeshStandardMaterial({
      color: lv >= 3 ? 0xc2854c : 0xb47b48,
      roughness: 0.82,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    const roofColor = lv === 4 ? 0xb91c1c : lv === 3 ? 0xe11d48 : 0xdc2626;
    const redRoofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.58 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.9 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.65 });

    const house = new THREE.Group();
    const houseZ = this.gateSide === 'south' ? -1.4 : 1.4;
    house.position.set(-1.75, 0, houseZ);

    const wScale = 1 + (lv - 1) * 0.14;
    const hScale = 1 + (lv - 1) * 0.16;

    [
      [-0.9 * wScale, -0.75 * wScale],
      [0.9 * wScale, -0.75 * wScale],
      [-0.9 * wScale, 0.75 * wScale],
      [0.9 * wScale, 0.75 * wScale],
    ].forEach(([sx, sz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 0.16), darkMat);
      leg.position.set(sx, 0.22, sz);
      leg.castShadow = true;
      house.add(leg);
    });

    const bodyH = 1.2 * hScale;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.15 * wScale, bodyH, 1.75 * wScale), woodMat);
    body.position.y = 0.44 + bodyH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    house.add(body);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(1.72 * wScale, 0.92 + (lv - 1) * 0.12, 4),
      redRoofMat,
    );
    roof.position.y = 0.44 + bodyH + 0.46;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    house.add(roof);

    const doorDir = this.gateSide === 'south' ? 1 : -1;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.65, 0.1), darkMat);
    door.position.set(0.32, 0.78, doorDir * (0.88 * wScale));
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.76, 0.08), trimMat);
    frame.position.set(0.32, 0.78, doorDir * (0.86 * wScale));
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.85), woodMat);
    ramp.position.set(0.32, 0.25, doorDir * (0.88 * wScale + 0.34));
    ramp.rotation.x = doorDir * 0.46;
    ramp.castShadow = true;
    house.add(frame, door, ramp);

    // Lv.2+ Side Nesting Wing
    if (lv >= 2) {
      const nest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 1.08), woodMat);
      nest.position.set(1.08 * wScale + 0.22, 0.76, 0);
      nest.castShadow = true;
      const nestRoof = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.09, 1.18), redRoofMat);
      nestRoof.position.set(1.08 * wScale + 0.24, 1.08, 0);
      nestRoof.rotation.z = -0.22;
      house.add(nest, nestRoof);
    }

    // Lv.3+ Upper Loft & Rooftop Vent Turret
    if (lv >= 3) {
      const loft = new THREE.Mesh(new THREE.BoxGeometry(1.1 * wScale, 0.52, 0.9 * wScale), trimMat);
      loft.position.set(-0.2, 0.44 + bodyH + 0.18, 0);
      loft.castShadow = true;
      const cupola = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.55), trimMat);
      cupola.position.set(0, 0.44 + bodyH + 0.98, 0);
      const cupolaRoof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.42, 4), redRoofMat);
      cupolaRoof.position.set(0, 0.44 + bodyH + 1.4, 0);
      cupolaRoof.rotation.y = Math.PI / 4;
      house.add(loft, cupola, cupolaRoof);
    }

    // Lv.4 Golden Rooster Weathervane & Side Feed Silo
    if (lv >= 4) {
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 1.65, 8), trimMat);
      silo.position.set(-1.08 * wScale - 0.28, 0.85, -0.3);
      silo.castShadow = true;
      const siloCap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.45, 8), goldMat);
      siloCap.position.set(-1.08 * wScale - 0.28, 1.88, -0.3);
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat);
      finial.position.set(0, 0.44 + bodyH + 1.72, 0);
      house.add(silo, siloCap, finial);
    }

    this.houseGroup.add(house);
  }

  private buildCowBarnHouse(): void {
    const lv = this.level;
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x6c4628, roughness: 0.88 });
    const plankColor = lv >= 4 ? 0xb45309 : lv >= 3 ? 0xa16207 : 0x9a643b;
    const plankMat = new THREE.MeshStandardMaterial({ color: plankColor, roughness: 0.84 });
    const roofColor = lv === 4 ? 0x991b1b : lv >= 2 ? 0x334155 : 0x475569;
    const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.52, metalness: 0.16 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.9 });
    const siloMetalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.55 });

    const house = new THREE.Group();
    const houseZ = this.gateSide === 'south' ? -1.45 : 1.45;
    house.position.set(-1.75, 0, houseZ);

    const wScale = 1 + (lv - 1) * 0.1;
    const hScale = 1 + (lv - 1) * 0.14;
    const wallH = 2.0 * hScale;
    const barnW = 3.0 * wScale;
    const barnD = 2.4 * wScale;
    const backSign = this.gateSide === 'south' ? -1 : 1;

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(barnW, wallH, 0.2), plankMat);
    backWall.position.set(0, wallH / 2, backSign * (barnD / 2));
    backWall.castShadow = true;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, wallH, barnD), plankMat);
    leftWall.position.set(-barnW / 2 + 0.1, wallH / 2, 0);
    leftWall.castShadow = true;
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, wallH, barnD), plankMat);
    rightWall.position.set(barnW / 2 - 0.1, wallH / 2, 0);
    rightWall.castShadow = true;

    [-barnW / 2 + 0.15, barnW / 2 - 0.15].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH + 0.05, 0.24), timberMat);
      pillar.position.set(px, wallH / 2, -backSign * (barnD / 2));
      pillar.castShadow = true;
      house.add(pillar);
    });

    const roofSpan = barnW * 0.64;
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(roofSpan, 0.14, barnD + 0.45), roofMat);
    roofL.position.set(-barnW * 0.28, wallH + 0.34, 0);
    roofL.rotation.z = 0.42;
    roofL.castShadow = true;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(roofSpan, 0.14, barnD + 0.45), roofMat);
    roofR.position.set(barnW * 0.28, wallH + 0.34, 0);
    roofR.rotation.z = -0.42;
    roofR.castShadow = true;

    const hay = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.75), hayMat);
    hay.position.set(-0.65, 0.35, backSign * 0.45);
    hay.castShadow = true;

    house.add(backWall, leftWall, rightWall, roofL, roofR, hay);

    // Lv.2+ White-trimmed gable fascia & extra hayloft
    if (lv >= 2) {
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(barnW + 0.12, 0.22, 0.16), trimMat);
      fascia.position.set(0, wallH - 0.1, -backSign * (barnD / 2));
      house.add(fascia);
    }

    // Lv.3+ Grain/Hay Tower Silo beside Barn
    if (lv >= 3) {
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, wallH + 0.9, 10), siloMetalMat);
      silo.position.set(barnW / 2 + 0.46, (wallH + 0.9) / 2, backSign * 0.4);
      silo.castShadow = true;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), roofMat);
      dome.position.set(barnW / 2 + 0.46, wallH + 0.9, backSign * 0.4);
      house.add(silo, dome);
    }

    // Lv.4 Grand Double-Tier Ridge Cupola & Golden Medallion
    if (lv >= 4) {
      const cupola = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.95), trimMat);
      cupola.position.set(0, wallH + 0.85, 0);
      cupola.castShadow = true;
      const cupolaRoof = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 4), roofMat);
      cupolaRoof.position.set(0, wallH + 1.44, 0);
      cupolaRoof.rotation.y = Math.PI / 4;
      const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), hayMat);
      badge.position.set(0, wallH + 1.82, 0);
      house.add(cupola, cupolaRoof, badge);
    }

    this.houseGroup.add(house);
  }

  private buildTroughs(): void {
    const troughWood = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 });
    const tx = this.type === 'chicken_coop' ? 1.8 : 2.1;
    const tz = this.type === 'chicken_coop' ? 0.5 : -0.6;
    const tLen = this.type === 'chicken_coop' ? 1.3 : 1.9;

    const feedBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, tLen), troughWood);
    feedBox.position.set(tx, 0.2, tz);
    feedBox.castShadow = true;
    feedBox.receiveShadow = true;
    this.group.add(feedBox);

    const feedColor = this.type === 'chicken_coop' ? 0xfacc15 : 0xeab308;
    this.troughFeedVisual = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.16, tLen - 0.18),
      new THREE.MeshStandardMaterial({ color: feedColor, roughness: 0.82 }),
    );
    this.troughFeedVisual.position.set(tx, 0.36, tz);
    this.troughFeedVisual.visible = false;
    this.group.add(this.troughFeedVisual);

    const waterBox = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, tLen * 0.85), troughWood);
    waterBox.position.set(tx - 0.85, 0.19, tz - (this.type === 'chicken_coop' ? 1.3 : -1.5));
    waterBox.castShadow = true;
    this.group.add(waterBox);

    this.troughWaterVisual = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.08, tLen * 0.85 - 0.16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.15 }),
    );
    this.troughWaterVisual.position.set(
      tx - 0.85,
      0.34,
      tz - (this.type === 'chicken_coop' ? 1.3 : -1.5),
    );
    this.troughWaterVisual.visible = false;
    this.group.add(this.troughWaterVisual);
  }

  private buildWasteAndProductVisuals(): void {
    this.wasteGroup = new THREE.Group();
    const wasteMat = new THREE.MeshStandardMaterial({ color: 0x452715, roughness: 0.98 });
    const offsets: [number, number][] =
      this.type === 'chicken_coop'
        ? [
            [0.3, 0.2],
            [1.1, -0.7],
          ]
        : [
            [0.5, -0.4],
            [1.4, 0.9],
          ];
    offsets.forEach(([wx, wz]) => {
      const mound = new THREE.Mesh(
        new THREE.DodecahedronGeometry(this.type === 'chicken_coop' ? 0.22 : 0.34, 0),
        wasteMat,
      );
      mound.scale.set(1.2, 0.6, 1.1);
      mound.position.set(wx, 0.14, wz);
      mound.castShadow = true;
      this.wasteGroup.add(mound);
    });
    this.wasteGroup.visible = false;
    this.group.add(this.wasteGroup);

    this.productVisualGroup = new THREE.Group();
    if (this.type === 'chicken_coop') {
      const basketMat = new THREE.MeshStandardMaterial({ color: 0xb68649, roughness: 0.9 });
      const eggMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.26, 10), basketMat);
      basket.position.set(-0.2, 0.17, -0.35);
      basket.castShadow = true;
      this.productVisualGroup.add(basket);
      [
        [-0.28, -0.35],
        [-0.14, -0.42],
        [-0.15, -0.28],
      ].forEach(([ex, ez]) => {
        const egg = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), eggMat);
        egg.scale.set(0.85, 1.2, 0.85);
        egg.position.set(ex, 0.32, ez);
        this.productVisualGroup.add(egg);
      });
    } else {
      const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.72 });
      const lidMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 });
      [
        [0.15, 0.7],
        [0.62, 0.85],
      ].forEach(([mx, mz]) => {
        const can = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.56, 10), metalMat);
        can.position.set(mx, 0.32, mz);
        can.castShadow = true;
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 10), lidMat);
        lid.position.set(mx, 0.62, mz);
        this.productVisualGroup.add(can, lid);
      });
    }
    this.productVisualGroup.visible = false;
    this.group.add(this.productVisualGroup);
  }

  private buildSelectionHighlight(): void {
    const geo = new THREE.RingGeometry(
      Math.max(this.width, this.depth) * 0.56,
      Math.max(this.width, this.depth) * 0.6,
      4,
    );
    geo.rotateZ(Math.PI / 4);
    geo.rotateX(-Math.PI / 2);
    this.highlightBorder = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, depthWrite: false }),
    );
    this.highlightBorder.position.y = 0.06;
    this.group.add(this.highlightBorder);
  }

  private buildStatusSprites(): void {
    this.statusSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.iconTextures.feed_corn,
        transparent: true,
        depthTest: false,
      }),
    );
    this.statusSprite.scale.set(1.05, 1.05, 1);
    this.statusSprite.position.set(-0.55, 3.3, 0);
    this.statusSprite.visible = false;
    this.group.add(this.statusSprite);

    this.vetSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.iconTextures.vet_alert,
        transparent: true,
        depthTest: false,
      }),
    );
    this.vetSprite.scale.set(1.12, 1.12, 1);
    this.vetSprite.position.set(0.65, 3.55, 0);
    this.vetSprite.visible = false;
    this.group.add(this.vetSprite);

    this.bankLockSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createBankLockBadgeTexture(),
        transparent: true,
        depthTest: false,
      }),
    );
    this.bankLockSprite.scale.set(2.2, 0.88, 1);
    this.bankLockSprite.position.set(0, 4.15, 0);
    this.bankLockSprite.visible = false;
    this.group.add(this.bankLockSprite);

    const reqXp = this.requiredFarmLevel === 2 ? 100 : 350;
    this.progressionLockSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createProgressionLockBadgeTexture(this.requiredFarmLevel, reqXp),
        transparent: true,
        depthTest: false,
      }),
    );
    this.progressionLockSprite.scale.set(2.9, 0.92, 1);
    this.progressionLockSprite.position.set(0, 3.6, 0);
    this.progressionLockSprite.visible = false;
    this.group.add(this.progressionLockSprite);

    this.levelBadgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.createLevelBadgeTexture(),
        transparent: true,
        depthTest: false,
      }),
    );
    this.levelBadgeSprite.scale.set(1.85, 0.62, 1);
    this.levelBadgeSprite.position.set(-1.75, 2.6 + (this.level - 1) * 0.28, this.gateSide === 'south' ? -1.4 : 1.4);
    this.group.add(this.levelBadgeSprite);
  }

  public registerObstacles(navGrid: NavigationGrid): void {
    const hw = this.width / 2;
    const hd = this.depth / 2;
    const cx = this.position.x;
    const cz = this.position.z;

    navGrid.markRectObstacle(cx - hw, cz, 0.8, this.depth);
    navGrid.markRectObstacle(cx + hw, cz, 0.8, this.depth);

    const gateLeft = cx + this.gateOffsetX - this.gateWidth / 2;
    const gateRight = cx + this.gateOffsetX + this.gateWidth / 2;
    const leftLen = gateLeft - (cx - hw);
    const rightLen = cx + hw - gateRight;
    const houseZ = this.gateSide === 'south' ? cz - 1.4 : cz + 1.4;

    if (this.gateSide === 'south') {
      navGrid.markRectObstacle(cx, cz - hd, this.width, 0.8);
      if (leftLen > 0.2) navGrid.markRectObstacle(cx - hw + leftLen / 2, cz + hd, leftLen, 0.8);
      if (rightLen > 0.2) navGrid.markRectObstacle(gateRight + rightLen / 2, cz + hd, rightLen, 0.8);
    } else {
      navGrid.markRectObstacle(cx, cz + hd, this.width, 0.8);
      if (leftLen > 0.2) navGrid.markRectObstacle(cx - hw + leftLen / 2, cz - hd, leftLen, 0.8);
      if (rightLen > 0.2) navGrid.markRectObstacle(gateRight + rightLen / 2, cz - hd, rightLen, 0.8);
    }

    navGrid.markRectObstacle(cx - 1.75, houseZ, 3.2, 2.6);
    navGrid.markWalkableRect(this.gatePoint.x, this.gatePoint.z, this.gateWidth - 0.1, 2.4);
    navGrid.markWalkableRect(this.carePoint.x, this.carePoint.z, 2.4, 2.6);
  }

  private createChickenMesh(): { mesh: THREE.Group; headRef: THREE.Object3D } {
    const g = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
    const combMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.42), whiteMat);
    body.position.y = 0.26;
    body.castShadow = true;
    g.add(body);

    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.26), whiteMat);
    wingL.position.set(0.18, 0.26, 0);
    const wingR = wingL.clone();
    wingR.position.x = -0.18;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.14), whiteMat);
    tail.position.set(0, 0.36, -0.22);
    tail.rotation.x = -0.4;
    g.add(wingL, wingR, tail);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.42, 0.18);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), whiteMat);
    head.castShadow = true;
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.12), combMat);
    comb.position.set(0, 0.14, 0);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 4), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.02, 0.14);
    headGroup.add(head, comb, beak);
    g.add(headGroup);

    [-0.08, 0.08].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 5), beakMat);
      leg.position.set(lx, 0.08, 0);
      g.add(leg);
    });

    return { mesh: g, headRef: headGroup };
  }

  private createCowMesh(): { mesh: THREE.Group; headRef: THREE.Object3D } {
    const g = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });
    const brownMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.75 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 1.12), whiteMat);
    body.position.y = 0.66;
    body.castShadow = true;
    g.add(body);

    const patch1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.42), brownMat);
    patch1.position.set(0, 0.72, 0.16);
    const patch2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.36), brownMat);
    patch2.position.set(0.16, 0.6, -0.32);
    const udder = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.26), pinkMat);
    udder.position.set(0, 0.32, -0.25);
    g.add(patch1, patch2, udder);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.86, 0.64);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.42), whiteMat);
    head.castShadow = true;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.14), pinkMat);
    snout.position.set(0, -0.08, 0.24);
    [-0.18, 0.18].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 5), hornMat);
      horn.position.set(hx, 0.24, -0.04);
      horn.rotation.z = hx < 0 ? 0.45 : -0.45;
      headGroup.add(horn);
    });
    headGroup.add(head, snout);
    g.add(headGroup);

    [
      [-0.22, -0.38],
      [0.22, -0.38],
      [-0.22, 0.38],
      [0.22, 0.38],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), brownMat);
      leg.position.set(lx, 0.21, lz);
      leg.castShadow = true;
      g.add(leg);
    });

    return { mesh: g, headRef: headGroup };
  }

  public addAnimal(): boolean {
    if (this.bankLocked || this.progressionLocked) return false;
    if (this.animalCount >= this.getMaxAnimals()) return false;
    const wasEmpty = this.animalCount === 0;
    this.animalCount += 1;
    this.spawnAnimalVisual();
    if (wasEmpty) {
      this.needsFeed = true;
      this.needsWater = true;
      this.needsClean = false;
      this.cleanDoneThisCycle = false;
      this.readyToCollect = false;
      this.productionTimer = 0;
      this.needsVet = false;
      this.healthBlocked = false;
      this.vetTimer = 0;
      this.vetOverdueTimer = 0;
    }
    this.syncVisuals();
    return true;
  }

  private spawnAnimalVisual(): void {
    const model =
      this.type === 'chicken_coop' ? this.createChickenMesh() : this.createCowMesh();
    const x = THREE.MathUtils.lerp(this.wanderBounds.minX, this.wanderBounds.maxX, Math.random());
    const z = THREE.MathUtils.lerp(this.wanderBounds.minZ, this.wanderBounds.maxZ, Math.random());
    model.mesh.position.set(x, 0, z);
    model.mesh.rotation.y = Math.random() * Math.PI * 2;
    this.group.add(model.mesh);
    this.animals.push({
      mesh: model.mesh,
      headRef: model.headRef,
      targetX: x,
      targetZ: z,
      waitTimer: Math.random() * 1.5,
      phase: Math.random() * 10,
    });
  }

  private syncAnimalMeshesToCount(): void {
    while (this.animals.length < this.animalCount) {
      this.spawnAnimalVisual();
    }
    while (this.animals.length > this.animalCount) {
      const a = this.animals.pop()!;
      this.group.remove(a.mesh);
    }
  }

  public feedAnimals(): void {
    if (this.animalCount <= 0) return;
    this.needsFeed = false;
    this.checkCycleTransitions();
    this.syncVisuals();
  }

  public waterAnimals(): void {
    if (this.animalCount <= 0) return;
    this.needsWater = false;
    this.checkCycleTransitions();
    this.syncVisuals();
  }

  public cleanPen(): void {
    if (this.animalCount <= 0) return;
    this.needsClean = false;
    this.cleanDoneThisCycle = true;
    this.syncVisuals();
  }

  public completeVetCheckup(): void {
    this.needsVet = false;
    this.healthBlocked = false;
    this.vetTimer = 0;
    this.vetOverdueTimer = 0;
    this.syncVisuals();
  }

  public collectProduct(): number {
    if (!this.readyToCollect || this.animalCount <= 0) return 0;
    const yieldCount = this.animalCount;
    this.readyToCollect = false;
    this.productionTimer = 0;
    this.needsFeed = true;
    this.needsWater = true;
    this.needsClean = false;
    this.cleanDoneThisCycle = false;
    this.syncVisuals();
    return yieldCount;
  }

  private checkCycleTransitions(): void {
    if (
      this.animalCount > 0 &&
      !this.needsFeed &&
      !this.needsWater &&
      !this.cleanDoneThisCycle &&
      !this.readyToCollect
    ) {
      this.needsClean = true;
    }
  }

  public setBankLocked(locked: boolean): void {
    this.bankLocked = locked;
    this.syncVisuals();
  }

  public setProgressionLocked(locked: boolean): void {
    if (this.progressionLocked === locked) return;
    this.progressionLocked = locked;
    this.syncVisuals();
  }

  public syncVisuals(): void {
    this.troughFeedVisual.visible = !this.progressionLocked && this.animalCount > 0 && !this.needsFeed;
    this.troughWaterVisual.visible = !this.progressionLocked && this.animalCount > 0 && !this.needsWater;
    this.wasteGroup.visible = !this.progressionLocked && this.animalCount > 0 && this.needsClean;
    this.productVisualGroup.visible = !this.progressionLocked && this.animalCount > 0 && this.readyToCollect;

    this.bankLockSprite.visible = this.bankLocked;
    this.progressionLockSprite.visible = this.progressionLocked && !this.bankLocked;
    this.vetSprite.visible =
      !this.progressionLocked && !this.bankLocked && this.animalCount > 0 && this.needsVet;
    if (!this.needsVet) {
      this.statusSprite.position.x = 0;
    } else {
      this.statusSprite.position.x = -0.58;
    }

    const mat = this.statusSprite.material as THREE.SpriteMaterial;
    if (this.progressionLocked || this.bankLocked || this.animalCount <= 0) {
      this.statusSprite.visible = false;
      if (this.animalCount <= 0) this.vetSprite.visible = false;
      return;
    }
    if (this.needsFeed) {
      mat.map =
        this.type === 'chicken_coop'
          ? this.iconTextures.feed_corn
          : this.iconTextures.feed_straw;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else if (this.needsWater) {
      mat.map = this.iconTextures.water;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else if (this.needsClean) {
      mat.map = this.iconTextures.shovel;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else if (this.readyToCollect) {
      mat.map =
        this.type === 'chicken_coop' ? this.iconTextures.egg : this.iconTextures.milk;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else {
      this.statusSprite.visible = false;
    }
  }

  public getStatusText(): string {
    const cfg = LIVESTOCK_CONFIG[this.type];
    if (this.progressionLocked) {
      const reqXp = this.requiredFarmLevel === 2 ? 100 : 350;
      return `Mở khóa ở Trang trại Lv.${this.requiredFarmLevel} (${reqXp} EXP)`;
    }
    if (this.bankLocked) return 'Bị Ngân Hàng niêm phong (Trả hết nợ để mở khóa!)';
    if (this.animalCount <= 0) return `Trống — Mua ${cfg.animalName} tại Chợ/Nông Nghiệp`;
    if (this.healthBlocked) return `Ngừng đẻ/cho sữa! Quá hạn tiêm phòng Thú y`;
    if (this.needsVet) {
      const remGrace = Math.max(0, Math.ceil(VET_OVERDUE_LIMIT - this.vetOverdueTimer));
      return `Cần khám Thú y (Còn ${remGrace}s trước khi ngừng sản xuất)`;
    }
    if (this.needsFeed) return `Đói — Cần cho ăn (${cfg.feedLabel})`;
    if (this.needsWater) return 'Khát — Cần đổ nước vào máng';
    if (this.needsClean) return 'Bẩn — Cần dọn phân (ủ thành Phân bón)';
    if (this.readyToCollect) return `Thu hoạch ${this.animalCount} ${cfg.productName}!`;
    const rem = Math.max(0, Math.ceil(cfg.produceDuration - this.productionTimer));
    return `Đang tạo ${cfg.productName}: ${rem}s`;
  }

  public setSelected(selected: boolean): void {
    this.selected = selected;
    const mat = this.highlightBorder.material as THREE.MeshBasicMaterial;
    mat.color.setHex(0x38bdf8);
    mat.opacity = selected ? 0.85 : 0;
  }

  public setHovered(hovered: boolean): void {
    if (this.selected) return;
    const mat = this.highlightBorder.material as THREE.MeshBasicMaterial;
    mat.color.setHex(
      this.bankLocked || this.needsVet
        ? 0xef4444
        : this.readyToCollect
          ? 0xfacc15
          : 0x4ade80,
    );
    mat.opacity = hovered ? 0.65 : 0;
  }

  public serialize(): SavedPenData {
    return {
      id: this.id,
      lotId: this.lotId,
      type: this.type,
      level: this.level,
      gateSide: this.gateSide,
      animalCount: this.animalCount,
      needsFeed: this.needsFeed,
      needsWater: this.needsWater,
      needsClean: this.needsClean,
      needsVet: this.needsVet,
      healthBlocked: this.healthBlocked,
      bankLocked: this.bankLocked,
      vetTimer: Number(this.vetTimer.toFixed(2)),
      vetOverdueTimer: Number(this.vetOverdueTimer.toFixed(2)),
      readyToCollect: this.readyToCollect,
      productionTimer: Number(this.productionTimer.toFixed(2)),
      assignedFarmerId: this.assignedFarmerId,
    };
  }

  public restore(data: SavedPenData): void {
    const savedLv = Math.max(1, Math.min(MAX_PEN_LEVEL, Math.floor(data.level ?? 1))) as PenLevel;
    this.setLevel(savedLv);
    this.animalCount = Math.max(0, Math.min(this.getMaxAnimals(), data.animalCount ?? 0));
    this.needsFeed = Boolean(data.needsFeed);
    this.needsWater = Boolean(data.needsWater);
    this.needsClean = Boolean(data.needsClean);
    this.needsVet = Boolean(data.needsVet);
    this.healthBlocked = Boolean(data.healthBlocked);
    this.bankLocked = Boolean(data.bankLocked);
    this.vetTimer = data.vetTimer ?? 0;
    this.vetOverdueTimer = data.vetOverdueTimer ?? 0;
    this.readyToCollect = Boolean(data.readyToCollect);
    this.productionTimer = data.productionTimer ?? 0;
    this.assignedFarmerId = data.assignedFarmerId ?? null;
    this.cleanDoneThisCycle =
      this.animalCount > 0 && !this.needsFeed && !this.needsWater && !this.needsClean;
    this.syncAnimalMeshesToCount();
    this.syncVisuals();
  }

  public reset(): void {
    this.animalCount = 0;
    this.needsFeed = false;
    this.needsWater = false;
    this.needsClean = false;
    this.cleanDoneThisCycle = false;
    this.needsVet = false;
    this.healthBlocked = false;
    this.bankLocked = false;
    this.vetTimer = 0;
    this.vetOverdueTimer = 0;
    this.readyToCollect = false;
    this.productionTimer = 0;
    this.assignedFarmerId = null;
    this.selected = false;
    this.syncAnimalMeshesToCount();
    this.syncVisuals();
    this.setHovered(false);
  }

  public dispose(): void {
    disposeObjectTree(this.group);
    Object.values(this.iconTextures).forEach((tex) => tex.dispose());
  }

  public update(delta: number, vetUnlocked = true, diseaseRateMultiplier = 1): void {
    this.swayTime += delta * 2.4;
    if (this.statusSprite.visible) {
      this.statusSprite.position.y = 3.35 + Math.sin(this.swayTime * 1.4) * 0.14;
    }
    if (this.vetSprite.visible) {
      this.vetSprite.position.y = 3.55 + Math.cos(this.swayTime * 1.8) * 0.16;
    }
    if (this.bankLockSprite.visible) {
      this.bankLockSprite.position.y = 4.15 + Math.sin(this.swayTime * 1.5) * 0.12;
    }
    if (this.progressionLockSprite.visible) {
      this.progressionLockSprite.position.y = 3.6 + Math.sin(this.swayTime * 1.4) * 0.08;
    }

    const moveSpeed = this.type === 'chicken_coop' ? 0.72 : 0.45;
    for (const a of this.animals) {
      a.phase += delta * 5;
      const dx = a.targetX - a.mesh.position.x;
      const dz = a.targetZ - a.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.12) {
        a.waitTimer -= delta;
        a.headRef.rotation.x = Math.max(0, Math.sin(a.phase * 0.8) * 0.35);
        if (a.waitTimer <= 0) {
          a.targetX = THREE.MathUtils.lerp(this.wanderBounds.minX, this.wanderBounds.maxX, Math.random());
          a.targetZ = THREE.MathUtils.lerp(this.wanderBounds.minZ, this.wanderBounds.maxZ, Math.random());
          a.waitTimer = 1.4 + Math.random() * 2.4;
        }
      } else {
        const step = Math.min(dist, moveSpeed * delta);
        a.mesh.position.x += (dx / dist) * step;
        a.mesh.position.z += (dz / dist) * step;
        a.mesh.rotation.y = Math.atan2(dx, dz);
        a.headRef.rotation.x = Math.sin(a.phase * 1.5) * 0.12;
        if (this.type === 'chicken_coop') {
          a.mesh.position.y = Math.abs(Math.sin(a.phase * 2)) * 0.04;
        }
      }
    }

    if (this.animalCount <= 0 || this.bankLocked || this.progressionLocked) return;

    // 2-Day Periodic Health Checkup Timer (only runs once Vet Center is unlocked at Farm Lv.3)
    if (vetUnlocked) {
      if (!this.needsVet) {
        this.vetTimer += delta * diseaseRateMultiplier;
        if (this.vetTimer >= VET_CHECKUP_INTERVAL) {
          this.needsVet = true;
          this.vetOverdueTimer = 0;
          this.syncVisuals();
        }
      } else if (!this.healthBlocked) {
        this.vetOverdueTimer += delta;
        if (this.vetOverdueTimer >= VET_OVERDUE_LIMIT) {
          this.healthBlocked = true;
          this.syncVisuals();
        }
      }
    }

    // 120s Egg/Milk production pauses if animal health is blocked due to overdue vet checkup
    if (
      !this.healthBlocked &&
      !this.needsFeed &&
      !this.needsWater &&
      !this.needsClean &&
      !this.readyToCollect
    ) {
      const dur = LIVESTOCK_CONFIG[this.type].produceDuration;
      this.productionTimer = Math.min(dur, this.productionTimer + delta);
      if (this.productionTimer >= dur - 0.01) {
        this.readyToCollect = true;
        this.syncVisuals();
      }
    }
  }
}
