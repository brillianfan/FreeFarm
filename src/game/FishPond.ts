import * as THREE from 'three';
import { NavigationGrid } from './Pathfinder';
import {
  FISH_CONFIG,
  FISH_FEED_INTERVAL,
  FISH_LOT_BUY_PRICE,
  FISH_LOT_RENT_DAILY,
  FISH_POND_DIG_COST,
  FISH_POND_MAX_LEVEL,
  FISH_POND_REQUIRED_LEVEL,
  FISH_POND_UPGRADE_CONFIG,
  FishPondLevel,
  FishSpecies,
  LandExpansionStatus,
  MAX_FISH_FEEDINGS,
  PondStage,
  SavedFishPondData,
  getMaxFishForPondLevel,
} from './types';

function createPondSignTexture(
  title: string,
  subtext: string,
  bgColor: string,
  borderColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 170;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 360, 170);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 344, 154);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 180, 62);
  ctx.fillStyle = borderColor;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(subtext, 180, 118);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPondIconTexture(
  kind: 'clean' | 'stock' | 'feed' | 'harvest' | 'disease' | 'lock',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.beginPath();
  ctx.arc(80, 80, 64, 0, Math.PI * 2);
  ctx.fillStyle =
    kind === 'clean'
      ? 'rgba(113, 63, 18, 0.95)'
      : kind === 'stock'
        ? 'rgba(13, 148, 136, 0.95)'
        : kind === 'feed'
          ? 'rgba(120, 53, 15, 0.94)'
          : kind === 'harvest'
            ? 'rgba(8, 47, 73, 0.95)'
            : kind === 'disease'
              ? 'rgba(127, 29, 29, 0.96)'
              : 'rgba(15, 23, 42, 0.94)';
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle =
    kind === 'clean'
      ? '#d97706'
      : kind === 'stock'
        ? '#5eead4'
        : kind === 'feed'
          ? '#facc15'
          : kind === 'harvest'
            ? '#38bdf8'
            : kind === 'disease'
              ? '#f87171'
              : '#f59e0b';
  ctx.stroke();

  if (kind === 'clean') {
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VỆ SINH', 80, 68);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('AO ĐỤC', 80, 98);
  } else if (kind === 'stock') {
    ctx.fillStyle = '#ccfbf1';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('THẢ CÁ', 80, 68);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#5eead4';
    ctx.fillText('GIỐNG', 80, 98);
  } else if (kind === 'feed') {
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(46, 56, 68, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CÁM', 80, 86);
  } else if (kind === 'harvest') {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(68, 92, 28, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(92, 92);
    ctx.lineTo(112, 78);
    ctx.lineTo(112, 106);
    ctx.closePath();
    ctx.fill();
    // Crisp green ready checkmark badge
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(114, 52, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(106, 52);
    ctx.lineTo(112, 59);
    ctx.lineTo(123, 44);
    ctx.stroke();
  } else if (kind === 'disease') {
    ctx.fillStyle = '#fee2e2';
    ctx.font = 'bold 25px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BỆNH', 80, 72);
    ctx.font = 'bold 19px sans-serif';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('CẦN THUỐC', 80, 101);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHỜ XUẤT', 68, 52);
  } else {
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LV.6', 80, 80);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface SwimmingFish {
  group: THREE.Group;
  angle: number;
  speed: number;
  radiusX: number;
  radiusZ: number;
}

const FEED_STAGE_SCALES = [0.48, 0.66, 0.82, 0.96, 1.12] as const;

/**
 * FishPond - South-zone aquaculture planning lot (9.6 x 7.4) near the canal.
 * Unlocks at Farm Level 6+. Implements realistic 4-stage pipeline:
 * 1. Clean Pond (6s) -> murky brownish water turns azure clear
 * 2. Stock Fish Fry -> small fry released into pond
 * 3. Feed 4 times (every 60s across 240s) -> fish cluster at North pier & grow in 3D scale
 * 4. Harvest Fish -> pond resets to dirty state for next cycle
 */
export class FishPond {
  public readonly id: string;
  public readonly label: string;
  public readonly center: THREE.Vector3;
  public readonly interactPoint: THREE.Vector3;
  public readonly width = 9.6;
  public readonly depth = 7.4;
  public readonly group: THREE.Group;
  public readonly hitMesh: THREE.Mesh;

  public status: LandExpansionStatus = 'locked';
  public priceTier: number | null = null;
  public level: FishPondLevel = 1;
  public isDug = false;
  public pondStage: PondStage = 'needs_clean';
  public waterDirty = true;
  public feedCount = 0;
  public progressionLocked = true;
  public species: FishSpecies = 'pangasius';
  public fishCount = 0;
  public stockedCount = 0;
  public specialFeedActive = false;
  public hasDisease = false;
  public diseaseTimer = 0;
  public diseaseHarvestPenalty = false;
  public needsFeed = false;
  public readyToHarvest = false;
  public growthTimer = 0;
  public assignedFarmerId: string | null = null;
  public selected = false;
  private feedingClusterTimer = 0;

  private plannedGroup: THREE.Group;
  private pondGroup: THREE.Group;
  private waterMesh!: THREE.Mesh;
  private waterMat!: THREE.MeshStandardMaterial;
  private aeratorPaddle!: THREE.Group;
  private extraAeratorFloat!: THREE.Mesh;
  private rippleRings: THREE.Mesh[] = [];
  private fishes: SwimmingFish[] = [];
  private highlightMesh: THREE.Mesh;
  private statusSprite: THREE.Sprite;
  private signMesh!: THREE.Mesh;
  private emptySignMesh!: THREE.Mesh;
  private emptyPadGroup: THREE.Group;
  private cleanTex: THREE.CanvasTexture;
  private stockTex: THREE.CanvasTexture;
  private feedTex: THREE.CanvasTexture;
  private harvestTex: THREE.CanvasTexture;
  private diseaseTex: THREE.CanvasTexture;
  private lockTex: THREE.CanvasTexture;
  private animTime = Math.random() * Math.PI * 2;

  constructor(id: string, label: string, center: THREE.Vector3) {
    this.id = id;
    this.label = label;
    this.center = center.clone();
    // Wooden feeding pier on North edge facing approach dirt road
    this.interactPoint = new THREE.Vector3(center.x, 0, center.z - 4.4);

    this.group = new THREE.Group();
    this.group.position.copy(center);

    this.plannedGroup = new THREE.Group();
    this.emptyPadGroup = new THREE.Group();
    this.pondGroup = new THREE.Group();
    this.group.add(this.plannedGroup, this.emptyPadGroup, this.pondGroup);

    this.cleanTex = createPondIconTexture('clean');
    this.stockTex = createPondIconTexture('stock');
    this.feedTex = createPondIconTexture('feed');
    this.harvestTex = createPondIconTexture('harvest');
    this.diseaseTex = createPondIconTexture('disease');
    this.lockTex = createPondIconTexture('lock');

    this.buildPlannedVisuals();
    this.buildEmptyPadVisuals();
    this.buildDugPondVisuals();

    const ringGeo = new THREE.RingGeometry(5.1, 5.45, 4);
    ringGeo.rotateZ(Math.PI / 4);
    ringGeo.rotateX(-Math.PI / 2);
    this.highlightMesh = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, depthWrite: false }),
    );
    this.highlightMesh.position.y = 0.1;
    this.group.add(this.highlightMesh);

    this.statusSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.lockTex, transparent: true, depthTest: false }),
    );
    this.statusSprite.scale.set(1.25, 1.25, 1);
    this.statusSprite.position.set(0, 2.7, 0);
    this.group.add(this.statusSprite);

    this.hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.width, 2.4, this.depth),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.hitMesh.position.y = 1.2;
    this.hitMesh.userData = { entityType: 'fish_pond', entity: this };
    this.group.add(this.hitMesh);

    this.syncVisuals();
  }

  private buildPlannedVisuals(): void {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.9 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.65 });
    const turfMat = new THREE.MeshStandardMaterial({ color: 0x56834b, roughness: 0.96 });

    const pad = new THREE.Mesh(new THREE.BoxGeometry(this.width - 0.3, 0.05, this.depth - 0.3), turfMat);
    pad.position.y = 0.025;
    pad.receiveShadow = true;
    this.plannedGroup.add(pad);

    const hw = this.width / 2 - 0.3;
    const hd = this.depth / 2 - 0.3;
    [
      [-hw, -hd],
      [0, -hd],
      [hw, -hd],
      [hw, hd],
      [0, hd],
      [-hw, hd],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), woodMat);
      post.position.set(px, 0.45, pz);
      post.castShadow = true;
      this.plannedGroup.add(post);
    });

    const barH = new THREE.BoxGeometry(hw * 2, 0.08, 0.08);
    const barV = new THREE.BoxGeometry(0.08, 0.08, hd * 2);
    [
      [0, -hd, barH],
      [0, hd, barH],
      [-hw, 0, barV],
      [hw, 0, barV],
    ].forEach(([bx, bz, geo]) => {
      const bar = new THREE.Mesh(geo as THREE.BoxGeometry, ropeMat);
      bar.position.set(bx as number, 0.65, bz as number);
      this.plannedGroup.add(bar);
    });

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.5, 6), woodMat);
    post.position.set(0, 0.75, 0);
    post.castShadow = true;
    this.signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.3, 0.12),
      new THREE.MeshStandardMaterial({
        map: createPondSignTexture(
          'QUY HOẠCH AO CÁ',
          `MỞ Ở LV.${FISH_POND_REQUIRED_LEVEL} · ${FISH_LOT_RENT_DAILY}V/NG`,
          '#0f172a',
          '#38bdf8',
        ),
        roughness: 0.45,
      }),
    );
    this.signMesh.position.set(0, 1.5, 0);
    this.signMesh.rotation.y = Math.PI;
    this.plannedGroup.add(post, this.signMesh);
  }

  private buildEmptyPadVisuals(): void {
    const padMat = new THREE.MeshStandardMaterial({ color: 0x6f9e52, roughness: 0.94 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.88 });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(this.width - 0.3, 0.06, this.depth - 0.3), padMat);
    pad.position.y = 0.03;
    pad.receiveShadow = true;
    this.emptyPadGroup.add(pad);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.45, 6), woodMat);
    post.position.set(0, 0.72, 0);
    this.emptySignMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.75, 1.25, 0.12),
      new THREE.MeshStandardMaterial({
        map: createPondSignTexture(
          'ĐẤT AO SẴN SÀNG',
          `CLICK ĐÀO AO (${FISH_POND_DIG_COST}V)`,
          '#0c4a6e',
          '#7dd3fc',
        ),
        roughness: 0.45,
      }),
    );
    this.emptySignMesh.position.set(0, 1.45, 0);
    this.emptySignMesh.rotation.y = Math.PI;
    this.emptyPadGroup.add(post, this.emptySignMesh);
  }

  private buildDugPondVisuals(): void {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x788291, roughness: 0.88 });
    const earthMat = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.94 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x855a36, roughness: 0.85 });
    this.waterMat = new THREE.MeshStandardMaterial({
      color: 0x6e6242,
      roughness: 0.18,
      metalness: 0.14,
      transparent: true,
      opacity: 0.88,
    });

    const waterW = this.width - 1.2;
    const waterD = this.depth - 1.2;

    // Stone & earth embankment walls
    const nBank = new THREE.Mesh(new THREE.BoxGeometry(this.width, 0.32, 0.65), stoneMat);
    nBank.position.set(0, 0.16, -this.depth / 2 + 0.32);
    const sBank = new THREE.Mesh(new THREE.BoxGeometry(this.width, 0.32, 0.65), stoneMat);
    sBank.position.set(0, 0.16, this.depth / 2 - 0.32);
    const wBank = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, this.depth), stoneMat);
    wBank.position.set(-this.width / 2 + 0.32, 0.16, 0);
    const eBank = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, this.depth), stoneMat);
    eBank.position.set(this.width / 2 - 0.32, 0.16, 0);
    [nBank, sBank, wBank, eBank].forEach((b) => {
      b.castShadow = true;
      b.receiveShadow = true;
      this.pondGroup.add(b);
    });

    const basinFloor = new THREE.Mesh(new THREE.BoxGeometry(waterW, 0.04, waterD), earthMat);
    basinFloor.position.y = 0.02;
    this.pondGroup.add(basinFloor);

    this.waterMesh = new THREE.Mesh(new THREE.BoxGeometry(waterW, 0.12, waterD), this.waterMat);
    this.waterMesh.position.y = 0.14;
    this.waterMesh.receiveShadow = true;
    this.pondGroup.add(this.waterMesh);

    // North wooden feeding pier jutting onto the North embankment
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.65), woodMat);
    pierDeck.position.set(0, 0.36, -this.depth / 2 + 0.6);
    pierDeck.castShadow = true;
    this.pondGroup.add(pierDeck);
    for (const px of [-0.85, 0.85]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.72, 6), woodMat);
      post.position.set(px, 0.36, -this.depth / 2 + 1.3);
      this.pondGroup.add(post);
    }

    // Small water aerator paddlewheel on the East side
    const aeratorFloat = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.16, 0.5),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }),
    );
    aeratorFloat.position.set(2.3, 0.22, 0.2);
    this.pondGroup.add(aeratorFloat);

    this.aeratorPaddle = new THREE.Group();
    this.aeratorPaddle.position.set(2.3, 0.32, 0.2);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.3 });
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.56), bladeMat);
      blade.rotation.z = (i * Math.PI) / 4;
      this.aeratorPaddle.add(blade);
    }
    this.pondGroup.add(this.aeratorPaddle);

    // Secondary west aerator unlocked visually when upgraded >= Lv.3
    this.extraAeratorFloat = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.16, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 }),
    );
    this.extraAeratorFloat.position.set(-2.3, 0.22, -0.2);
    this.extraAeratorFloat.visible = false;
    this.pondGroup.add(this.extraAeratorFloat);

    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 2; i++) {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 18), rippleMat.clone());
      r.rotation.x = -Math.PI / 2;
      r.position.set(-1.2 + i * 2.4, 0.22, 0.4 - i * 0.8);
      this.pondGroup.add(r);
      this.rippleRings.push(r);
    }
  }

  private createFishMesh(species: FishSpecies): THREE.Group {
    const g = new THREE.Group();
    const isCarp = species === 'carp';
    const bodyColor = isCarp ? 0xf97316 : 0x64748b;
    const bellyColor = isCarp ? 0xfed7aa : 0xcbd5e1;
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.42 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: bellyColor, roughness: 0.5 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), bodyMat);
    body.scale.set(0.75, 0.65, 1.85);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 4), bellyMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.32;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.16), bellyMat);
    fin.position.set(0, 0.12, 0);
    g.add(body, tail, fin);
    return g;
  }

  private syncFishScale(): void {
    const stageIdx = Math.max(0, Math.min(FEED_STAGE_SCALES.length - 1, this.feedCount));
    const scale = this.readyToHarvest
      ? FEED_STAGE_SCALES[FEED_STAGE_SCALES.length - 1]
      : FEED_STAGE_SCALES[stageIdx];
    for (const f of this.fishes) {
      f.group.scale.setScalar(scale);
    }
  }

  private syncFishMeshes(): void {
    const targetCount = this.isDug ? this.fishCount : 0;
    while (this.fishes.length > targetCount) {
      const f = this.fishes.pop()!;
      this.pondGroup.remove(f.group);
    }
    while (this.fishes.length < targetCount) {
      const fg = this.createFishMesh(this.species);
      fg.position.y = 0.15;
      this.pondGroup.add(fg);
      this.fishes.push({
        group: fg,
        angle: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 0.4,
        radiusX: 1.0 + Math.random() * 1.9,
        radiusZ: 0.8 + Math.random() * 1.3,
      });
    }
    this.syncFishScale();
  }

  public setProgressionLocked(locked: boolean): void {
    if (this.progressionLocked === locked) return;
    this.progressionLocked = locked;
    this.syncVisuals();
  }

  public getMaxFish(): number {
    return getMaxFishForPondLevel(this.level);
  }

  public getNextUpgradeCost(): number | null {
    if (this.level >= FISH_POND_MAX_LEVEL) return null;
    const nextLv = (this.level + 1) as FishPondLevel;
    return FISH_POND_UPGRADE_CONFIG[nextLv].upgradeCost;
  }

  public canUpgrade(): boolean {
    return !this.progressionLocked && this.status !== 'locked' && this.isDug && this.level < FISH_POND_MAX_LEVEL;
  }

  public upgradeLevel(): boolean {
    if (!this.canUpgrade()) return false;
    this.level = Math.min(FISH_POND_MAX_LEVEL, this.level + 1) as FishPondLevel;
    this.syncVisuals();
    return true;
  }

  public setStatus(status: LandExpansionStatus, priceTier?: number): void {
    this.status = status;
    this.priceTier = status === 'locked' ? null : priceTier ?? this.priceTier;
    if (status === 'locked') {
      this.level = 1;
      this.isDug = false;
      this.pondStage = 'needs_clean';
      this.waterDirty = true;
      this.feedCount = 0;
      this.fishCount = 0;
      this.stockedCount = 0;
      this.specialFeedActive = false;
      this.needsFeed = false;
      this.readyToHarvest = false;
      this.growthTimer = 0;
      this.feedingClusterTimer = 0;
      this.assignedFarmerId = null;
    }
    this.syncFishMeshes();
    this.syncVisuals();
  }

  public digPond(): boolean {
    if (this.progressionLocked || this.status === 'locked' || this.isDug) return false;
    this.isDug = true;
    this.pondStage = 'needs_clean';
    this.waterDirty = true;
    this.feedCount = 0;
    this.stockedCount = 0;
    this.specialFeedActive = false;
    this.needsFeed = false;
    this.readyToHarvest = false;
    this.growthTimer = 0;
    this.syncVisuals();
    return true;
  }

  public cleanPond(): boolean {
    if (this.progressionLocked || this.status === 'locked' || !this.isDug || !this.waterDirty) {
      return false;
    }
    this.waterDirty = false;
    this.pondStage =
      this.fishCount > 0
        ? this.readyToHarvest
          ? 'ready_to_harvest'
          : 'growing'
        : 'ready_to_stock';
    this.syncVisuals();
    return true;
  }

  public setSpecies(species: FishSpecies): boolean {
    if (this.species === species) return true;
    if (this.fishCount > 0 || this.pondStage === 'waiting_for_stock') return false;
    this.species = species;
    this.syncVisuals();
    return true;
  }

  public markWaitingForStock(species?: FishSpecies): boolean {
    if (
      this.progressionLocked ||
      this.status === 'locked' ||
      !this.isDug ||
      this.waterDirty ||
      this.fishCount > 0
    ) {
      return false;
    }
    if (species) {
      this.species = species;
    }
    this.pondStage = 'waiting_for_stock';
    this.syncVisuals();
    return true;
  }

  public releaseWaitingForStock(): void {
    if (this.pondStage !== 'waiting_for_stock') return;
    if (!this.isDug || this.waterDirty) {
      this.pondStage = 'needs_clean';
    } else if (this.fishCount > 0) {
      this.pondStage = this.readyToHarvest ? 'ready_to_harvest' : 'growing';
    } else {
      this.pondStage = 'ready_to_stock';
    }
    this.syncVisuals();
  }

  public addFish(qty = 1): number {
    if (this.progressionLocked || this.status === 'locked' || !this.isDug) return 0;
    if (this.waterDirty || this.pondStage === 'needs_clean') return 0;
    const room = this.getMaxFish() - this.fishCount;
    const added = Math.max(0, Math.min(room, qty));
    if (added <= 0) return 0;
    const wasEmpty = this.fishCount === 0;
    this.fishCount += added;
    if (wasEmpty) {
      this.stockedCount = added;
      this.specialFeedActive = false;
      this.pondStage = 'growing';
      this.feedCount = 0;
      this.needsFeed = false;
      this.readyToHarvest = false;
      this.growthTimer = 0;
    } else {
      this.stockedCount += added;
    }
    this.syncFishMeshes();
    this.syncVisuals();
    return added;
  }

  public stockFish(species: FishSpecies, qty: number): number {
    if (this.fishCount === 0) {
      this.species = species;
    }
    return this.addFish(qty);
  }

  public feedFish(feedKind: 'standard' | 'special' = 'standard'): void {
    if (!this.isDug || this.fishCount <= 0) return;
    this.needsFeed = false;
    if (feedKind === 'special') {
      this.specialFeedActive = true;
    }
    this.feedCount = Math.min(MAX_FISH_FEEDINGS, this.feedCount + 1);
    this.feedingClusterTimer = 5.0;
    const dur = FISH_CONFIG[this.species].growDuration;
    if (this.feedCount >= MAX_FISH_FEEDINGS && this.growthTimer >= dur - 0.05) {
      this.readyToHarvest = true;
      this.pondStage = 'ready_to_harvest';
    } else {
      this.pondStage = 'growing';
    }
    this.syncFishScale();
    this.syncVisuals();
  }

  public harvestFish(
    harvestYieldMultiplier = 1,
    superYieldUnlocked = false,
  ): {
    species: FishSpecies;
    count: number;
    stockedCount: number;
    survivalPct: number;
  } {
    if (!this.isDug || !this.readyToHarvest || this.fishCount <= 0) {
      return { species: this.species, count: 0, stockedCount: 0, survivalPct: 0 };
    }
    const stockedCount = Math.max(this.fishCount, this.stockedCount || this.fishCount);
    const minRate = this.specialFeedActive ? 0.85 : 0.80;
    const survivalRate = minRate + Math.random() * (0.90 - minRate);
    const baseCount = Math.max(
      1,
      Math.min(
        this.fishCount,
        Math.round(this.fishCount * (this.diseaseHarvestPenalty ? 0.5 : survivalRate)),
      ),
    );
    const seasonedCount = Math.max(1, Math.floor(baseCount * Math.max(1, harvestYieldMultiplier)));
    const count = superYieldUnlocked
      ? seasonedCount + Math.max(1, Math.floor(seasonedCount * 0.2))
      : seasonedCount;
    const survivalPct = Math.round((count / stockedCount) * 100);
    const species = this.species;
    this.fishCount = 0;
    this.stockedCount = 0;
    this.specialFeedActive = false;
    this.hasDisease = false;
    this.diseaseTimer = 0;
    this.diseaseHarvestPenalty = false;
    this.readyToHarvest = false;
    this.needsFeed = false;
    this.growthTimer = 0;
    this.feedCount = 0;
    this.feedingClusterTimer = 0;
    this.waterDirty = true;
    this.pondStage = 'needs_clean';
    this.syncFishMeshes();
    this.syncVisuals();
    return { species, count, stockedCount, survivalPct };
  }

  public syncVisuals(): void {
    this.plannedGroup.visible = this.status === 'locked';
    this.emptyPadGroup.visible = this.status !== 'locked' && !this.isDug;
    this.pondGroup.visible = this.status !== 'locked' && this.isDug;
    if (this.extraAeratorFloat) {
      this.extraAeratorFloat.visible = this.level >= 3;
    }

    if (this.waterMat) {
      if (this.waterDirty || this.pondStage === 'needs_clean') {
        this.waterMat.color.setHex(0x6e6242);
        this.waterMat.opacity = 0.92;
      } else {
        this.waterMat.color.setHex(0x0284c7);
        this.waterMat.opacity = 0.88;
      }
      this.waterMat.needsUpdate = true;
    }

    const mat = this.statusSprite.material as THREE.SpriteMaterial;
    if (this.progressionLocked) {
      mat.map = this.lockTex;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else if (this.isDug && (this.waterDirty || this.pondStage === 'needs_clean')) {
      mat.map = this.cleanTex;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else if (
      this.isDug &&
      this.fishCount <= 0 &&
      (this.pondStage === 'ready_to_stock' || this.pondStage === 'waiting_for_stock')
    ) {
      mat.map = this.stockTex;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else if (this.hasDisease) {
      mat.map = this.diseaseTex;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else if (this.isDug && this.fishCount > 0 && this.needsFeed) {
      mat.map = this.feedTex;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else if (this.isDug && this.fishCount > 0 && this.readyToHarvest) {
      mat.map = this.harvestTex;
      mat.needsUpdate = true;
      this.statusSprite.visible = true;
    } else {
      this.statusSprite.visible = false;
    }
  }

  public treatDisease(): boolean {
    if (!this.hasDisease) return false;
    this.hasDisease = false;
    this.diseaseTimer = 0;
    this.pondStage = this.readyToHarvest ? 'ready_to_harvest' : 'growing';
    this.syncVisuals();
    return true;
  }

  public getStatusText(): string {
    if (this.progressionLocked) {
      return `Mở khóa ở Trang trại Cấp ${FISH_POND_REQUIRED_LEVEL}+ (3.000 EXP)`;
    }
    if (this.status === 'locked') {
      return `Đất quy hoạch Ao cá — Thuê ${FISH_LOT_RENT_DAILY}V/ng hoặc Mua ${FISH_LOT_BUY_PRICE.toLocaleString()}V`;
    }
    if (!this.isDug) {
      return `Đã có mặt bằng — Cần Đào Ao Cá (${FISH_POND_DIG_COST}V)`;
    }
    const cfg = FISH_CONFIG[this.species];
    if (this.waterDirty || this.pondStage === 'needs_clean') {
      return `Cần vệ sinh ao (${cfg.label}) trước khi thả cá giống`;
    }
    if (this.hasDisease) {
      return `Ao mắc bệnh · Cần Thuốc chữa bệnh cá (${Math.ceil(this.diseaseTimer)}s)`;
    }
    if (this.fishCount <= 0) {
      if (this.pondStage === 'waiting_for_stock') {
        return `Đang chờ thả cá giống (${cfg.label}) — Quản lý Ao đã nhận lệnh`;
      }
      if (this.diseaseHarvestPenalty) {
        return `Cá đã khỏi dịch bệnh nhưng sản lượng thu hoạch tối đa còn 50%`;
      }
      return `Sẵn sàng thả giống (${cfg.label}) — Chờ thả cá vào ao`;
    }
    if (this.readyToHarvest || this.pondStage === 'ready_to_harvest') {
      return `Cá đã trưởng thành (${this.fishCount}/${this.getMaxFish()} ${cfg.label}) — Giữ dưới ao chờ Tàu Chở Cá`;
    }
    if (this.needsFeed) {
      return `Đang nuôi ${this.fishCount} ${cfg.label} — Cần cho ăn Cám (Đợt ${this.feedCount + 1}/${MAX_FISH_FEEDINGS})`;
    }
    const rem = Math.max(
      0,
      Math.ceil((cfg.growDuration - this.growthTimer) / (this.specialFeedActive ? 1.5 : 1)),
    );
    return `Đang nuôi (${this.fishCount} ${cfg.label}${this.specialFeedActive ? ' · Chuyên biệt 1.5x' : ''}) · Đã cho ăn ${this.feedCount}/${MAX_FISH_FEEDINGS} lần (còn ${rem}s)`;
  }

  public setSelected(selected: boolean): void {
    this.selected = selected;
    const mat = this.highlightMesh.material as THREE.MeshBasicMaterial;
    mat.color.setHex(0x38bdf8);
    mat.opacity = selected ? 0.85 : 0;
  }

  public setHovered(hovered: boolean): void {
    if (this.selected) return;
    const mat = this.highlightMesh.material as THREE.MeshBasicMaterial;
    mat.color.setHex(this.readyToHarvest ? 0xfacc15 : this.waterDirty ? 0xd97706 : 0x38bdf8);
    mat.opacity = hovered ? 0.65 : 0;
  }

  public syncNavGrid(navGrid: NavigationGrid): void {
    if (this.isDug || this.status === 'locked') {
      navGrid.markRectObstacle(this.center.x, this.center.z, this.width - 0.3, this.depth - 0.3);
      navGrid.markWalkableRect(this.center.x, this.center.z - 4.0, 3.6, 2.8);
    } else {
      navGrid.markWalkableRect(this.center.x, this.center.z, this.width, this.depth);
    }
  }

  public update(delta: number, diseaseRateMultiplier = 1): void {
    this.animTime += delta;
    if (this.statusSprite.visible) {
      this.statusSprite.position.y = 2.7 + Math.sin(this.animTime * 2.4) * 0.14;
    }

    if (!this.isDug) return;

    this.aeratorPaddle.rotation.z -= delta * (this.waterDirty ? 1.2 : 3.8);
    for (let i = 0; i < this.rippleRings.length; i++) {
      const r = this.rippleRings[i];
      const phase = (this.animTime * 0.75 + i * 0.5) % 1;
      const scale = 0.8 + phase * 1.4;
      r.scale.set(scale, scale, 1);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.45;
    }

    if (this.feedingClusterTimer > 0) {
      this.feedingClusterTimer = Math.max(0, this.feedingClusterTimer - delta);
    }
    const clustering = this.feedingClusterTimer > 0;

    for (let i = 0; i < this.fishes.length; i++) {
      const f = this.fishes[i];
      f.angle += delta * f.speed * (clustering ? 2.1 : 1.0);
      const rx = clustering ? 0.45 + (i % 3) * 0.35 : f.radiusX;
      const rz = clustering ? 0.35 + (i % 2) * 0.25 : f.radiusZ;
      const offsetZ = clustering ? -2.15 : 0;
      const nx = Math.cos(f.angle) * rx;
      const nz = offsetZ + Math.sin(f.angle) * rz;
      const dx = -Math.sin(f.angle) * rx;
      const dz = Math.cos(f.angle) * rz;
      f.group.position.set(nx, 0.15, nz);
      f.group.rotation.y = Math.atan2(dx, dz);
    }

    if (
      !this.progressionLocked &&
      this.status !== 'locked' &&
      !this.waterDirty &&
      this.fishCount > 0 &&
      !this.needsFeed &&
      !this.readyToHarvest
    ) {
      if (
        !this.hasDisease &&
        !this.diseaseHarvestPenalty &&
        Math.random() < delta * 0.00004 * Math.max(0.25, diseaseRateMultiplier)
      ) {
        this.hasDisease = true;
        this.diseaseTimer = 75;
        this.pondStage = 'diseased';
        this.syncVisuals();
      }
      if (this.hasDisease) {
        this.diseaseTimer = Math.max(0, this.diseaseTimer - delta);
        if (this.diseaseTimer <= 0) {
          this.hasDisease = false;
          this.diseaseHarvestPenalty = true;
          this.pondStage = this.readyToHarvest ? 'ready_to_harvest' : 'growing';
          this.syncVisuals();
        }
      }
      const dur = FISH_CONFIG[this.species].growDuration;
      const nextTrigger = Math.min(dur, (this.feedCount + 1) * FISH_FEED_INTERVAL);
      const growDelta = delta * (this.specialFeedActive ? 1.5 : 1.0);
      this.growthTimer = Math.min(nextTrigger, this.growthTimer + growDelta);
      if (this.growthTimer >= nextTrigger - 0.01) {
        if (this.feedCount < MAX_FISH_FEEDINGS) {
          this.needsFeed = true;
          this.syncVisuals();
        } else {
          this.readyToHarvest = true;
          this.pondStage = 'ready_to_harvest';
          this.syncFishScale();
          this.syncVisuals();
        }
      }
    }
  }

  public serialize(): SavedFishPondData {
    return {
      id: this.id,
      status: this.status,
      priceTier: this.priceTier ?? undefined,
      level: this.level,
      isDug: this.isDug,
      pondStage: this.pondStage,
      waterDirty: this.waterDirty,
      feedCount: this.feedCount,
      species: this.species,
      fishCount: this.fishCount,
      stockedCount: this.stockedCount,
      specialFeedActive: this.specialFeedActive,
      hasDisease: this.hasDisease,
      diseaseTimer: Number(this.diseaseTimer.toFixed(2)),
      diseaseHarvestPenalty: this.diseaseHarvestPenalty,
      needsFeed: this.needsFeed,
      readyToHarvest: this.readyToHarvest,
      growthTimer: Number(this.growthTimer.toFixed(2)),
      assignedFarmerId: this.assignedFarmerId,
    };
  }

  public restore(data: SavedFishPondData): void {
    this.status = data.status ?? 'locked';
    this.priceTier = this.status === 'locked' ? null : data.priceTier ?? null;
    const savedLv = Math.max(1, Math.min(FISH_POND_MAX_LEVEL, data.level ?? 1)) as FishPondLevel;
    this.level = this.status === 'locked' ? 1 : savedLv;
    this.isDug = this.status !== 'locked' && Boolean(data.isDug);
    this.species = data.species === 'carp' ? 'carp' : 'pangasius';
    this.fishCount = Math.max(0, Math.min(this.getMaxFish(), data.fishCount ?? 0));
    this.stockedCount =
      typeof data.stockedCount === 'number'
        ? Math.max(this.fishCount, data.stockedCount)
        : this.fishCount;
    this.specialFeedActive = Boolean(data.specialFeedActive);
    this.hasDisease = Boolean(data.hasDisease);
    this.diseaseTimer = Math.max(0, data.diseaseTimer ?? 0);
    this.diseaseHarvestPenalty = Boolean(data.diseaseHarvestPenalty);
    this.needsFeed = Boolean(data.needsFeed);
    this.readyToHarvest = Boolean(data.readyToHarvest);
    this.growthTimer = data.growthTimer ?? 0;
    this.assignedFarmerId = data.assignedFarmerId ?? null;

    if (data.pondStage) {
      this.pondStage = data.pondStage;
    } else if (!this.isDug) {
      this.pondStage = 'needs_clean';
    } else if (this.readyToHarvest) {
      this.pondStage = 'ready_to_harvest';
    } else if (this.fishCount > 0) {
      this.pondStage = 'growing';
    } else {
      this.pondStage = 'ready_to_stock';
    }
    this.waterDirty =
      typeof data.waterDirty === 'boolean' ? data.waterDirty : this.pondStage === 'needs_clean';
    this.feedCount =
      typeof data.feedCount === 'number'
        ? Math.max(0, Math.min(MAX_FISH_FEEDINGS, data.feedCount))
        : this.readyToHarvest
          ? MAX_FISH_FEEDINGS
          : Math.min(MAX_FISH_FEEDINGS - 1, Math.floor(this.growthTimer / FISH_FEED_INTERVAL));

    this.syncFishMeshes();
    this.syncVisuals();
  }

  public reset(): void {
    this.status = 'locked';
    this.priceTier = null;
    this.level = 1;
    this.isDug = false;
    this.pondStage = 'needs_clean';
    this.waterDirty = true;
    this.feedCount = 0;
    this.feedingClusterTimer = 0;
    this.species = 'pangasius';
    this.fishCount = 0;
    this.stockedCount = 0;
    this.specialFeedActive = false;
    this.hasDisease = false;
    this.diseaseTimer = 0;
    this.diseaseHarvestPenalty = false;
    this.needsFeed = false;
    this.readyToHarvest = false;
    this.growthTimer = 0;
    this.assignedFarmerId = null;
    this.selected = false;
    this.syncFishMeshes();
    this.syncVisuals();
    this.setHovered(false);
  }
}

