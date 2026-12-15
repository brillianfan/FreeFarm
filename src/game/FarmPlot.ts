import * as THREE from 'three';
import { CROP_CONFIG, CropType, LandExpansionStatus, PlotState, SavedPlotData } from './types';

function createCareIconTexture(kind: 'water' | 'fertilizer' | 'ripe'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Badge circle
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fillStyle =
    kind === 'water'
      ? 'rgba(12, 74, 110, 0.94)'
      : kind === 'fertilizer'
        ? 'rgba(54, 83, 20, 0.94)'
        : 'rgba(120, 53, 15, 0.94)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle =
    kind === 'water' ? '#38bdf8' : kind === 'fertilizer' ? '#a3e635' : '#facc15';
  ctx.stroke();

  if (kind === 'water') {
    // Water droplet silhouette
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
  } else if (kind === 'fertilizer') {
    // Fertilizer sack silhouette
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(38, 44, 52, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.fillRect(48, 32, 32, 14);
    // Sprout leaf on sack
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.ellipse(64, 69, 14, 9, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Golden sickle/wheat harvest star
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(64, 64, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', 64, 66);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * FarmPlot - Realistic 180s (3-minute) agricultural plot with 3 care cycles (every 60s).
 * Supports assigned Farmer & CropType, overhead 3D water/fertilizer/harvest icons,
 * and growth pauses at cycle boundaries until cared for.
 */
export class FarmPlot {
  public readonly id: string;
  public readonly index: number;
  public readonly label: string;
  public readonly group: THREE.Group;
  public readonly position: THREE.Vector3;
  public readonly hitMesh: THREE.Mesh;

  public cropType: CropType = 'wheat';
  public state: PlotState = 'UNPLOWED';
  public growthTimer = 0;
  public currentStage = 0; // 0: unplowed/plowed, 1: stage1, 2: stage2, 3: ripe
  public careCycle = 0; // 1, 2, 3
  public needsWater = false;
  public needsFertilizer = false;
  public isBeingTilled = false;

  public assignedFarmerId: string | null = null;
  public assignedCropType: CropType = 'wheat';
  public reservedBy: string | null = null;
  public selected = false;
  public locked = false;
  public ownershipStatus: LandExpansionStatus = 'owned';
  public readonly isStarter: boolean;

  private frameBase: THREE.Mesh;
  private plannedGroup: THREE.Group;
  private soilMesh: THREE.Mesh;
  private ridgesGroup: THREE.Group;
  private dustParticles: Array<{
    mesh: THREE.Mesh;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    maxLife: number;
  }> = [];
  private highlightBorder: THREE.Mesh;
  private cropStages: Record<CropType, [THREE.Group, THREE.Group, THREE.Group]>;
  private careSprite: THREE.Sprite;
  private waterIconTex: THREE.CanvasTexture;
  private fertIconTex: THREE.CanvasTexture;
  private ripeIconTex: THREE.CanvasTexture;
  private swayTime = Math.random() * Math.PI * 2;

  constructor(
    id: string,
    index: number,
    position: THREE.Vector3,
    ownershipStatus: LandExpansionStatus = 'owned',
    isStarter = false,
  ) {
    this.id = id;
    this.index = index;
    this.label = `Ô đất #${index + 1}`;
    this.position = position.clone();
    this.isStarter = isStarter;
    this.ownershipStatus = isStarter ? 'owned' : ownershipStatus;
    this.locked = this.ownershipStatus === 'locked';

    this.group = new THREE.Group();
    this.group.position.copy(position);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.88, metalness: 0.04 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x9e7952, roughness: 0.97, metalness: 0.0 });

    this.frameBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 3.2), woodMat);
    this.frameBase.position.y = 0.07;
    this.frameBase.receiveShadow = true;
    this.frameBase.castShadow = true;
    this.group.add(this.frameBase);

    // Corner planning stakes & soft dashed border shown when plot is unpurchased ('locked')
    this.plannedGroup = new THREE.Group();
    const stakeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55 });
    for (const sx of [-1.48, 1.48]) {
      for (const sz of [-1.48, 1.48]) {
        const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 6), stakeMat);
        stake.position.set(sx, 0.27, sz);
        stake.castShadow = true;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), tipMat);
        cap.position.set(sx, 0.55, sz);
        this.plannedGroup.add(stake, cap);
      }
    }
    const barH = new THREE.BoxGeometry(2.8, 0.03, 0.05);
    const barV = new THREE.BoxGeometry(0.05, 0.03, 2.8);
    [
      [0, -1.48, barH],
      [0, 1.48, barH],
      [-1.48, 0, barV],
      [1.48, 0, barV],
    ].forEach(([bx, bz, geo]) => {
      const m = new THREE.Mesh(geo as THREE.BoxGeometry, lineMat);
      m.position.set(bx as number, 0.16, bz as number);
      this.plannedGroup.add(m);
    });
    this.group.add(this.plannedGroup);

    this.soilMesh = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.16, 2.86), soilMat);
    this.soilMesh.position.y = 0.09;
    this.soilMesh.receiveShadow = true;
    this.group.add(this.soilMesh);

    // 3D Raised Plowed Soil Ridges (hidden while UNPLOWED, revealed upon PLOWED)
    this.ridgesGroup = new THREE.Group();
    const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x3e2412, roughness: 0.96 });
    const ridgeCrestMat = new THREE.MeshStandardMaterial({ color: 0x57341a, roughness: 0.94 });
    for (const rz of [-0.95, -0.32, 0.32, 0.95]) {
      const ridgeBase = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.09, 0.44), ridgeMat);
      ridgeBase.position.set(0, 0.2, rz);
      ridgeBase.castShadow = true;
      ridgeBase.receiveShadow = true;
      const ridgeCrest = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.07, 0.24), ridgeCrestMat);
      ridgeCrest.position.set(0, 0.27, rz);
      ridgeCrest.castShadow = true;
      ridgeCrest.receiveShadow = true;
      this.ridgesGroup.add(ridgeBase, ridgeCrest);
    }
    this.ridgesGroup.visible = false;
    this.group.add(this.ridgesGroup);

    // Low-poly dirt/dust burst particles for tilling visual feedback
    const dustGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const dustColors = [0x9e7952, 0x7c5333, 0xb8926a];
    for (let i = 0; i < 14; i++) {
      const dustMat = new THREE.MeshStandardMaterial({
        color: dustColors[i % dustColors.length],
        roughness: 0.95,
      });
      const mesh = new THREE.Mesh(dustGeo, dustMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.dustParticles.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.55 });
    }

    const hlGeo = new THREE.RingGeometry(1.75, 1.94, 4);
    hlGeo.rotateZ(Math.PI / 4);
    hlGeo.rotateX(-Math.PI / 2);
    this.highlightBorder = new THREE.Mesh(
      hlGeo,
      new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0, depthWrite: false }),
    );
    this.highlightBorder.position.y = 0.05;
    this.group.add(this.highlightBorder);

    this.cropStages = {
      wheat: [1, 2, 3].map((stage) => this.createWheatStageGroup(stage as 1 | 2 | 3)) as [
        THREE.Group,
        THREE.Group,
        THREE.Group,
      ],
      corn: [1, 2, 3].map((stage) => this.createCornStageGroup(stage as 1 | 2 | 3)) as [
        THREE.Group,
        THREE.Group,
        THREE.Group,
      ],
      carrot: [1, 2, 3].map((stage) => this.createVegetableStageGroup('carrot', stage)) as [
        THREE.Group,
        THREE.Group,
        THREE.Group,
      ],
      tomato: [1, 2, 3].map((stage) => this.createVegetableStageGroup('tomato', stage)) as [
        THREE.Group,
        THREE.Group,
        THREE.Group,
      ],
      potato: [1, 2, 3].map((stage) => this.createVegetableStageGroup('potato', stage)) as [
        THREE.Group,
        THREE.Group,
        THREE.Group,
      ],
    };
    Object.values(this.cropStages).flat().forEach((group) => {
      group.visible = false;
      this.group.add(group);
    });

    // Overhead 3D care/harvest indicator sprite
    this.waterIconTex = createCareIconTexture('water');
    this.fertIconTex = createCareIconTexture('fertilizer');
    this.ripeIconTex = createCareIconTexture('ripe');
    this.careSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.waterIconTex, transparent: true, depthTest: false }),
    );
    this.careSprite.scale.set(0.92, 0.92, 1);
    this.careSprite.position.set(0, 2.3, 0);
    this.careSprite.visible = false;
    this.group.add(this.careSprite);

    this.hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.6, 3.2),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.hitMesh.position.y = 0.8;
    this.hitMesh.userData = { entityType: 'plot', entity: this };
    this.group.add(this.hitMesh);

    this.setOwnershipStatus(this.ownershipStatus);
  }

  public setOwnershipStatus(status: LandExpansionStatus): void {
    this.ownershipStatus = this.isStarter ? 'owned' : status;
    this.locked = this.ownershipStatus === 'locked';
    this.frameBase.visible = !this.locked;
    this.plannedGroup.visible = this.locked;
    if (this.locked) {
      this.selected = false;
      this.isBeingTilled = false;
      this.assignedFarmerId = null;
      this.state = 'UNPLOWED';
      this.growthTimer = 0;
      this.currentStage = 0;
      this.careCycle = 0;
      this.needsWater = false;
      this.needsFertilizer = false;
      this.syncStageMeshes();
      this.syncCareSprite();
      this.setHovered(false);
    }
    this.syncSoilVisuals();
  }

  public setLocked(locked: boolean): void {
    this.setOwnershipStatus(locked ? 'locked' : 'owned');
  }

  private syncSoilVisuals(isWet = false): void {
    const soilMat = this.soilMesh.material as THREE.MeshStandardMaterial;
    if (this.locked) {
      soilMat.color.setHex(0x61874a);
      this.soilMesh.position.y = 0.02;
      this.ridgesGroup.visible = false;
      return;
    }
    this.soilMesh.position.y = 0.09;
    if (this.state === 'UNPLOWED') {
      soilMat.color.setHex(0x9e7952); // Dry flat light-brown unplowed earth
      this.ridgesGroup.visible = false;
      return;
    }
    // PLOWED, growing, or ripe: show raised 3D dark-brown furrows
    soilMat.color.setHex(isWet ? 0x361f0e : 0x4e2e16);
    this.ridgesGroup.visible = true;
  }

  public setTillingActive(active: boolean): void {
    this.isBeingTilled = active;
  }

  public emitTillDustBurst(isMachine = true): void {
    const spawnCount = isMachine ? 4 : 2;
    let spawned = 0;
    for (const p of this.dustParticles) {
      if (p.life > 0) continue;
      p.life = p.maxLife;
      p.mesh.position.set(
        (Math.random() - 0.5) * 1.4,
        0.24 + Math.random() * 0.14,
        (Math.random() - 0.5) * 1.4,
      );
      p.vx = (Math.random() - 0.5) * (isMachine ? 1.8 : 1.1);
      p.vy = (isMachine ? 2.1 : 1.4) + Math.random() * 1.1;
      p.vz = (Math.random() - 0.5) * (isMachine ? 1.8 : 1.1);
      p.mesh.scale.setScalar(isMachine ? 1.05 : 0.8);
      p.mesh.visible = true;
      spawned += 1;
      if (spawned >= spawnCount) break;
    }
  }

  public plow(): boolean {
    if (this.locked || this.state !== 'UNPLOWED') return false;
    this.state = 'PLOWED';
    this.isBeingTilled = false;
    this.syncSoilVisuals();
    return true;
  }

  private createWheatStageGroup(stage: 1 | 2 | 3): THREE.Group {
    const container = new THREE.Group();
    const color = stage === 1 ? 0x65a30d : stage === 2 ? 0x3f8f29 : 0xeab308;
    const tipColor = stage === 3 ? 0xfacc15 : 0x84cc16;
    const stalkMat = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.02 });
    const headMat = new THREE.MeshStandardMaterial({ color: tipColor, roughness: 0.65, metalness: 0.05 });

    const height = stage === 1 ? 0.34 : stage === 2 ? 0.74 : 1.08;
    const radius = stage === 1 ? 0.035 : stage === 2 ? 0.05 : 0.058;

    for (let gx = -1; gx <= 1; gx++) {
      for (let gz = -1; gz <= 1; gz++) {
        const cluster = new THREE.Group();
        cluster.position.set(gx * 0.8, 0.19, gz * 0.8);
        const blades = stage === 1 ? 2 : 3;
        for (let b = 0; b < blades; b++) {
          const angle = (b / blades) * Math.PI * 2 + (gx + gz) * 0.4;
          const stalk = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 5), stalkMat);
          stalk.position.set(Math.cos(angle) * 0.09, height * 0.5, Math.sin(angle) * 0.09);
          stalk.rotation.z = Math.cos(angle) * 0.14;
          stalk.rotation.x = Math.sin(angle) * 0.14;
          stalk.castShadow = true;
          cluster.add(stalk);

          if (stage === 3) {
            const grainEar = new THREE.Mesh(new THREE.SphereGeometry(0.085, 5, 5), headMat);
            grainEar.scale.set(0.75, 1.65, 0.75);
            grainEar.position.set(Math.cos(angle) * 0.14, height * 0.92, Math.sin(angle) * 0.14);
            grainEar.rotation.z = Math.cos(angle) * 0.45;
            grainEar.castShadow = true;
            cluster.add(grainEar);
          }
        }
        container.add(cluster);
      }
    }
    return container;
  }

  private createCornStageGroup(stage: 1 | 2 | 3): THREE.Group {
    const container = new THREE.Group();
    const stalkColor = stage === 1 ? 0x65a30d : stage === 2 ? 0x2f852a : 0x3b7a22;
    const stalkMat = new THREE.MeshStandardMaterial({ color: stalkColor, roughness: 0.78 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4d9c30, roughness: 0.75 });
    const cobMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5, metalness: 0.05 });
    const tasselMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });

    const height = stage === 1 ? 0.42 : stage === 2 ? 1.05 : 1.56;
    const radius = stage === 1 ? 0.045 : stage === 2 ? 0.065 : 0.075;

    for (const gx of [-0.62, 0.62]) {
      for (const gz of [-0.62, 0.62]) {
        const plant = new THREE.Group();
        plant.position.set(gx, 0.19, gz);
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.7, radius, height, 6), stalkMat);
        stalk.position.y = height * 0.5;
        stalk.castShadow = true;
        plant.add(stalk);

        const leafCount = stage === 1 ? 2 : stage === 2 ? 4 : 5;
        for (let l = 0; l < leafCount; l++) {
          const angle = l * 1.45 + gx + gz;
          const leaf = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.03, stage === 1 ? 0.24 : 0.44),
            leafMat,
          );
          const ly = height * (0.3 + (l / leafCount) * 0.5);
          leaf.position.set(Math.sin(angle) * 0.16, ly, Math.cos(angle) * 0.16);
          leaf.rotation.y = angle;
          leaf.rotation.x = 0.45;
          leaf.castShadow = true;
          plant.add(leaf);
        }

        if (stage === 3) {
          [0.72, 1.02].forEach((cy, idx) => {
            const side = idx === 0 ? 1 : -1;
            const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.34, 7), cobMat);
            cob.position.set(side * 0.14, cy, 0.04);
            cob.rotation.z = -side * 0.42;
            cob.castShadow = true;
            plant.add(cob);
          });
          const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 5), tasselMat);
          tassel.position.y = height + 0.1;
          plant.add(tassel);
        }
        container.add(plant);
      }
    }
    return container;
  }

  private createVegetableStageGroup(
    type: 'carrot' | 'tomato' | 'potato',
    stage: number,
  ): THREE.Group {
    const container = new THREE.Group();
    const leafMat = new THREE.MeshStandardMaterial({
      color: type === 'tomato' ? 0x31813a : 0x4d9c30,
      roughness: 0.78,
    });
    const fruitMat = new THREE.MeshStandardMaterial({
      color:
        type === 'carrot' ? 0xf97316 : type === 'tomato' ? 0xdc2626 : 0x9a6b3f,
      roughness: 0.62,
    });
    const plantScale = stage === 1 ? 0.55 : stage === 2 ? 0.8 : 1;
    for (const x of [-0.62, 0, 0.62]) {
      for (const z of [-0.62, 0, 0.62]) {
        const plant = new THREE.Group();
        plant.position.set(x, 0.18, z);
        plant.scale.setScalar(plantScale);
        const leaves = new THREE.Mesh(
          new THREE.SphereGeometry(type === 'tomato' ? 0.27 : 0.22, 6, 5),
          leafMat,
        );
        leaves.scale.set(1, 0.68, 1);
        leaves.position.y = type === 'tomato' ? 0.72 : 0.46;
        leaves.castShadow = true;
        plant.add(leaves);

        if (type === 'carrot') {
          const root = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62, 6), fruitMat);
          root.position.y = 0;
          root.rotation.z = Math.PI;
          root.castShadow = true;
          plant.add(root);
          for (let leaf = 0; leaf < 3; leaf++) {
            const frond = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.38, 5), leafMat);
            frond.position.set((leaf - 1) * 0.08, 0.73, 0);
            frond.rotation.z = (leaf - 1) * 0.3;
            plant.add(frond);
          }
        } else if (type === 'tomato') {
          const stake = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.04, 1.15, 5),
            new THREE.MeshStandardMaterial({ color: 0x8b5a2b }),
          );
          stake.position.y = 0.58;
          plant.add(stake);
          if (stage === 3) {
            for (const [fruitX, fruitZ] of [[-0.18, 0], [0.18, 0.1], [0, -0.18]]) {
              const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.13, 7, 6), fruitMat);
              fruit.position.set(fruitX, 0.55 + Math.abs(fruitZ), fruitZ);
              fruit.castShadow = true;
              plant.add(fruit);
            }
          }
        } else if (stage === 3) {
          for (const [tuberX, tuberZ] of [[-0.16, 0], [0.15, 0.08]]) {
            const tuber = new THREE.Mesh(
              new THREE.SphereGeometry(0.17, 6, 5),
              fruitMat,
            );
            tuber.scale.set(1.25, 0.8, 0.9);
            tuber.position.set(tuberX, 0.17, tuberZ);
            tuber.castShadow = true;
            plant.add(tuber);
          }
        }
        container.add(plant);
      }
    }
    return container;
  }

  public plant(cropType: CropType = 'wheat'): boolean {
    if (this.locked || this.state !== 'PLOWED') return false;
    this.cropType = cropType;
    this.assignedCropType = cropType;
    this.state = 'growing';
    this.growthTimer = 0;
    this.currentStage = 1;
    this.careCycle = 1;
    this.needsWater = true; // Step 2 immediately follows planting
    this.needsFertilizer = false;
    this.isBeingTilled = false;
    this.reservedBy = null;
    this.syncSoilVisuals();
    this.syncStageMeshes();
    this.syncCareSprite();
    return true;
  }

  public waterCrop(): void {
    if (this.state !== 'growing') return;
    this.needsWater = false;
    this.needsFertilizer = true; // Step 3 follows watering
    // Advance visual growth stage clearly when watered
    if (this.careCycle >= 2 && this.currentStage < 2) {
      this.currentStage = 2;
    }
    this.syncSoilVisuals(true);
    this.syncStageMeshes();
    this.syncCareSprite();
  }

  public applyWeatherRain(): boolean {
    if (this.locked || this.state !== 'growing' || !this.needsWater) return false;
    this.needsWater = false;
    // Also advance visual growth cleanly without blocking care pipeline
    if (this.careCycle >= 2 && this.currentStage < 2) {
      this.currentStage = 2;
    }
    this.syncSoilVisuals(true);
    this.syncStageMeshes();
    this.syncCareSprite();
    return true;
  }

  public fertilizeCrop(): void {
    if (this.state !== 'growing') return;
    this.needsFertilizer = false;
    if (this.careCycle >= 2 && this.currentStage < 2) {
      this.currentStage = 2;
    }
    this.syncStageMeshes();
    this.syncCareSprite();
  }

  public harvest(): CropType | null {
    if (this.state !== 'ripe') return null;
    const harvestedType = this.cropType;
    this.state = 'UNPLOWED';
    this.growthTimer = 0;
    this.currentStage = 0;
    this.careCycle = 0;
    this.needsWater = false;
    this.needsFertilizer = false;
    this.isBeingTilled = false;
    this.reservedBy = null;
    this.syncSoilVisuals();
    this.syncStageMeshes();
    this.syncCareSprite();
    return harvestedType;
  }

  public getStatusText(): string {
    if (this.locked) {
      return 'Ô đất quy hoạch — Click để Thuê (25V/ngày) hoặc Mua (1.250V)';
    }
    if (this.isBeingTilled) {
      return 'Đang xới đất tạo luống...';
    }
    if (this.state === 'UNPLOWED') {
      return this.assignedFarmerId
        ? `Đất cứng (Chưa xới) — Chờ xới đất trồng ${CROP_CONFIG[this.assignedCropType].label}`
        : 'Đất cứng (Chưa xới) — Cần xới trước khi gieo';
    }
    if (this.state === 'PLOWED') {
      return this.assignedFarmerId
        ? `Sẵn sàng gieo hạt — Chuẩn bị gieo ${CROP_CONFIG[this.assignedCropType].label}`
        : 'Đã xới luống — Sẵn sàng gieo hạt';
    }
    if (this.state === 'ripe') {
      return `${CROP_CONFIG[this.cropType].label} chín 100% — Chờ thu hoạch`;
    }
    if (this.needsWater) {
      return `Cần tưới nước (Đợt ${this.careCycle}/${CROP_CONFIG[this.cropType].careCycles})`;
    }
    if (this.needsFertilizer) {
      return `Cần bón phân (Đợt ${this.careCycle}/${CROP_CONFIG[this.cropType].careCycles})`;
    }
    const config = CROP_CONFIG[this.cropType];
    const growDur = config.growDuration;
    const remaining = Math.max(0, Math.ceil(growDur - this.growthTimer));
    const nextCareAt = this.careCycle * config.careInterval;
    if (this.careCycle < config.careCycles) {
      const toNextCare = Math.max(0, Math.ceil(nextCareAt - this.growthTimer));
      return `Chờ cây lớn: ${toNextCare}s (Còn ${remaining}s chín)`;
    }
    return `Chờ cây chín: ${remaining}s`;
  }

  public serialize(): SavedPlotData {
    return {
      id: this.id,
      ownershipStatus: this.ownershipStatus,
      cropType: this.cropType,
      state: this.state,
      growthTimer: this.growthTimer,
      currentStage: this.currentStage,
      careCycle: this.careCycle,
      needsWater: this.needsWater,
      needsFertilizer: this.needsFertilizer,
      assignedFarmerId: this.assignedFarmerId,
      assignedCropType: this.assignedCropType,
    };
  }

  public restore(data: SavedPlotData): void {
    this.reservedBy = null;
    this.isBeingTilled = false;
    if (data.ownershipStatus) {
      this.setOwnershipStatus(data.ownershipStatus);
    }
    this.cropType = data.cropType in CROP_CONFIG ? data.cropType : 'wheat';
    this.assignedCropType = data.assignedCropType in CROP_CONFIG ? data.assignedCropType : this.cropType;
    this.assignedFarmerId = this.locked ? null : (data.assignedFarmerId ?? null);
    const rawState = data.state as string;
    const normalizedState: PlotState =
      rawState === 'ripe'
        ? 'ripe'
        : rawState === 'growing'
          ? 'growing'
          : rawState === 'PLOWED'
            ? 'PLOWED'
            : 'UNPLOWED';
    this.state = this.locked ? 'UNPLOWED' : normalizedState;
    this.growthTimer = data.growthTimer ?? 0;
    this.careCycle = data.careCycle ?? (this.state === 'growing' ? 1 : 0);
    this.needsWater = Boolean(data.needsWater);
    this.needsFertilizer = Boolean(data.needsFertilizer);

    if (this.state === 'ripe') {
      this.currentStage = 3;
      this.needsWater = false;
      this.needsFertilizer = false;
    } else if (this.state === 'growing') {
      this.currentStage = data.currentStage >= 2 || this.careCycle >= 2 ? 2 : 1;
    } else {
      this.currentStage = 0;
      this.growthTimer = 0;
      this.careCycle = 0;
      this.needsWater = false;
      this.needsFertilizer = false;
    }
    this.syncSoilVisuals();
    this.syncStageMeshes();
    this.syncCareSprite();
  }

  public reset(): void {
    this.cropType = 'wheat';
    this.assignedCropType = 'wheat';
    this.assignedFarmerId = null;
    this.state = 'UNPLOWED';
    this.growthTimer = 0;
    this.currentStage = 0;
    this.careCycle = 0;
    this.needsWater = false;
    this.needsFertilizer = false;
    this.isBeingTilled = false;
    this.reservedBy = null;
    this.selected = false;
    this.syncSoilVisuals();
    this.syncStageMeshes();
    this.syncCareSprite();
    this.setHovered(false);
  }

  private syncStageMeshes(): void {
    Object.entries(this.cropStages).forEach(([cropType, stages]) => {
      stages.forEach((group, index) => {
        group.visible = cropType === this.cropType && this.currentStage === index + 1;
      });
    });
  }

  private syncCareSprite(): void {
    const mat = this.careSprite.material as THREE.SpriteMaterial;
    if (this.state === 'growing' && this.needsWater) {
      mat.map = this.waterIconTex;
      mat.needsUpdate = true;
      this.careSprite.visible = true;
    } else if (this.state === 'growing' && this.needsFertilizer) {
      mat.map = this.fertIconTex;
      mat.needsUpdate = true;
      this.careSprite.visible = true;
    } else if (this.state === 'ripe') {
      mat.map = this.ripeIconTex;
      mat.needsUpdate = true;
      this.careSprite.visible = true;
    } else {
      this.careSprite.visible = false;
    }
  }

  public setSelected(selected: boolean): void {
    this.selected = selected;
    const mat = this.highlightBorder.material as THREE.MeshBasicMaterial;
    if (selected) {
      mat.color.setHex(0x38bdf8);
      mat.opacity = 0.9;
    } else {
      mat.opacity = 0;
    }
  }

  public setHovered(hovered: boolean): void {
    if (this.selected) return;
    const mat = this.highlightBorder.material as THREE.MeshBasicMaterial;
    if (!hovered) {
      mat.opacity = 0;
      return;
    }
    if (this.locked) {
      mat.color.setHex(0xfacc15);
      mat.opacity = 0.65;
      return;
    }
    if (this.state === 'ripe') {
      mat.color.setHex(0xfacc15);
    } else if (this.state === 'PLOWED') {
      mat.color.setHex(0x4ade80);
    } else if (this.state === 'UNPLOWED') {
      mat.color.setHex(0xf59e0b);
    } else {
      mat.color.setHex(0x94a3b8);
    }
    mat.opacity = 0.75;
  }

  public update(
    delta: number,
    growthMult = 1,
    waterDemandMult = 1,
    autoSprinklerUnlocked = false,
  ): void {
    this.swayTime += delta * 2.2;

    if (this.careSprite.visible) {
      this.careSprite.position.y = 2.35 + Math.sin(this.swayTime * 1.4) * 0.12;
    }

    for (const p of this.dustParticles) {
      if (p.life <= 0) continue;
      p.life -= delta;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 5.8 * delta;
      p.mesh.position.x += p.vx * delta;
      p.mesh.position.y = Math.max(0.15, p.mesh.position.y + p.vy * delta);
      p.mesh.position.z += p.vz * delta;
      const ratio = p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.15, ratio * 1.05));
    }

    if (this.state === 'growing') {
      const cfg = CROP_CONFIG[this.cropType];
      const cycleCap = Math.min(cfg.growDuration, this.careCycle * cfg.careInterval);

      // Growth pauses at the end of a care cycle if water or fertilizer hasn't been applied yet
      // In Summer (waterDemandMult > 1), soil moisture evaporates faster so care milestones arrive sooner without slowing total maturity
      const effectiveGrowthDelta = delta * Math.max(0.5, growthMult) * (this.careCycle < cfg.careCycles ? Math.max(1, waterDemandMult) : 1);
      const waitingOnCare = this.needsWater || this.needsFertilizer;
      if (!waitingOnCare || this.growthTimer < cycleCap - 0.05) {
        this.growthTimer = Math.min(cycleCap, this.growthTimer + effectiveGrowthDelta);
      }

      // Trigger next care round once previous care is done and timer hits threshold
      if (!waitingOnCare && this.growthTimer >= cycleCap - 0.01) {
        if (this.careCycle < cfg.careCycles) {
          this.careCycle += 1;
          if (autoSprinklerUnlocked) {
            this.needsWater = false;
            this.needsFertilizer = true;
            this.syncSoilVisuals(true);
          } else {
            this.needsWater = true;
            this.needsFertilizer = false;
          }
          if (this.careCycle >= 2 && this.currentStage < 2) {
            this.currentStage = 2;
            this.syncStageMeshes();
          }
          this.syncCareSprite();
        } else if (this.growthTimer >= cfg.growDuration - 0.01) {
          this.state = 'ripe';
          this.currentStage = 3;
          this.needsWater = false;
          this.needsFertilizer = false;
          this.syncStageMeshes();
          this.syncCareSprite();
        }
      }
    }

    if (this.currentStage > 0) {
      const activeList = this.cropStages[this.cropType];
      const activeGroup = activeList[this.currentStage - 1];
      if (activeGroup) {
        activeGroup.rotation.z =
          Math.sin(this.swayTime) * (this.currentStage === 3 ? 0.04 : 0.022);
        activeGroup.rotation.x = Math.cos(this.swayTime * 0.8) * 0.018;
      }
    }
  }
}
