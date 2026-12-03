import * as THREE from 'three';
import { NavigationGrid } from './Pathfinder';
import {
  PLANT_RENT_DAILY,
  PROCESSING_RECIPES,
  ProcessingLineType,
  ProcessingRecipeId,
  ProcessorMachineState,
  SavedProcessorData,
} from './types';

export const MAX_WORKERS_PER_PLANT = 5;

/**
 * ProcessingPlant - Animated Low-Poly Agricultural Processing Buildings:
 * - Cối Xay Gió (Windmill): Rotating 4-sail blades & stone millwheel making Flour (30s).
 * - Xưởng Bánh Mì (Bakery): Brick hearth bakery oven, bread display rack & chimney smoke making Bread (45s).
 * - Xưởng Phô Mai (Cheese Factory): Creamery hall, copper aging vat, press piston & yellow cheese racks making Cheese (60s).
 * Supports daily factory rental & up to 5 simultaneous Công nhân xưởng with speed scaling:
 * 1=100%, 2=160%, 3=220%, 4=275%, 5=330%.
 */
export class ProcessingPlant {
  public readonly id: string;
  public readonly type: ProcessingLineType;
  public readonly label: string;
  public readonly position: THREE.Vector3;
  public readonly interactPoint: THREE.Vector3;
  public readonly workSlots: THREE.Vector3[] = [];
  public readonly group: THREE.Group;
  public readonly hitMesh: THREE.Mesh;

  public activeRecipe: ProcessingRecipeId;
  public pendingRecipe: ProcessingRecipeId | null = null;
  public machineState: ProcessorMachineState = 'idle';
  public progressTimer = 0;
  public assignedWorkerIds: string[] = [];
  public inputFetcherId: string | null = null;
  public readonly requiredFarmLevel = 4;
  public progressionLocked = false;
  public isRented = false;
  public readonly dailyRent: number;
  public rentedAtDay = 1;

  private highlightRing: THREE.Mesh;
  private isHovered = false;
  private isSelected = false;
  private pulseAmount = 0;

  // Animated sub-assemblies
  private sailHub: THREE.Group | null = null;
  private millWheel: THREE.Group | null = null;
  private ovenGlowMat: THREE.MeshStandardMaterial | null = null;
  private pressPiston: THREE.Mesh | null = null;
  private agitatorBlade: THREE.Group | null = null;
  private rollers: THREE.Mesh[] = [];
  private smokePuffs: { mesh: THREE.Mesh; phase: number; chimneyX: number; chimneyZ: number }[] = [];
  private animTime = 0;

  // Overhead rooftop status & progress bar Sprite
  private statusCanvas: HTMLCanvasElement;
  private statusCtx: CanvasRenderingContext2D;
  private statusTexture: THREE.CanvasTexture;
  private statusSprite: THREE.Sprite;
  private lastHudKey = '';
  private workerWaitingInputs = false;
  private lastActiveWorkers = 0;
  private lastLevelSpeedFactor = 1.0;

  constructor(
    id: string,
    type: ProcessingLineType,
    position: THREE.Vector3,
    maxAnisotropy = 4,
  ) {
    this.id = id;
    this.type = type;
    this.label =
      type === 'windmill'
        ? 'Cối Xay Gió (Làm Bột)'
        : type === 'bakery'
          ? 'Xưởng Làm Bánh Mì'
          : 'Xưởng Làm Phô Mai';
    this.position = position.clone();
    this.dailyRent = PLANT_RENT_DAILY[type];
    this.activeRecipe =
      type === 'windmill' ? 'flour' : type === 'bakery' ? 'bread' : 'cheese';

    this.group = new THREE.Group();
    this.group.position.copy(position);

    this.buildCourtyardAndWorkstations();

    if (type === 'windmill') {
      this.buildWindmill();
      this.interactPoint = position.clone().add(new THREE.Vector3(0, 0, 3.45));
    } else if (type === 'bakery') {
      this.buildBakery();
      this.interactPoint = position.clone().add(new THREE.Vector3(0, 0, 3.55));
    } else {
      this.buildCheeseFactory();
      this.interactPoint = position.clone().add(new THREE.Vector3(0, 0, 3.55));
    }

    const ringInner = type === 'windmill' ? 2.85 : 3.1;
    const ringGeo = new THREE.RingGeometry(ringInner, ringInner + 0.34, 36);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.highlightRing = new THREE.Mesh(ringGeo, ringMat);
    this.highlightRing.position.y = 0.06;
    this.group.add(this.highlightRing);

    const hitGeo =
      type === 'windmill'
        ? new THREE.BoxGeometry(5.6, 7.2, 6.2)
        : new THREE.BoxGeometry(6.2, 5.1, 6.2);
    this.hitMesh = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
    this.hitMesh.position.y = type === 'windmill' ? 3.5 : 2.45;
    this.hitMesh.userData = { entityType: 'processor', entity: this };
    this.group.add(this.hitMesh);

    // Overhead rooftop Sprite (Progress bar + Product Icon + Multi-worker count + Rental status)
    this.statusCanvas = document.createElement('canvas');
    this.statusCanvas.width = 360;
    this.statusCanvas.height = 140;
    this.statusCtx = this.statusCanvas.getContext('2d')!;
    this.statusTexture = new THREE.CanvasTexture(this.statusCanvas);
    this.statusTexture.colorSpace = THREE.SRGBColorSpace;
    this.statusTexture.anisotropy = Math.min(4, maxAnisotropy);

    this.statusSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.statusTexture,
        transparent: true,
        depthTest: false,
      }),
    );
    this.statusSprite.scale.set(4.2, 1.65, 1);
    this.statusSprite.position.set(0, type === 'windmill' ? 7.9 : 5.4, 0);
    this.group.add(this.statusSprite);

    this.redrawOverheadHud(true);
  }

  private buildCourtyardAndWorkstations(): void {
    const padMat = new THREE.MeshStandardMaterial({
      color: 0xa1998b,
      roughness: 0.92,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.04, 7.6), padMat);
    pad.position.set(0, 0.028, 0.65);
    pad.receiveShadow = true;
    this.group.add(pad);

    const bollardMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78 });
    [
      [-3.15, -2.9],
      [3.15, -2.9],
      [-3.15, 4.15],
      [3.15, 4.15],
    ].forEach(([bx, bz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.55, 8), bollardMat);
      post.position.set(bx, 0.275, bz);
      post.castShadow = true;
      this.group.add(post);
    });

    // 5 symmetric workstation discs neatly fanned in front courtyard facing the machine
    const localOffsets: [number, number][] = [
      [0, 3.35],
      [-1.15, 3.55],
      [1.15, 3.55],
      [-2.25, 3.15],
      [2.25, 3.15],
    ];
    const discMat = new THREE.MeshStandardMaterial({
      color: 0xe2d9c8,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.55,
    });

    localOffsets.forEach(([ox, oz]) => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.03, 16), discMat);
      disc.position.set(ox, 0.05, oz);
      disc.receiveShadow = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.03, 6, 18), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(ox, 0.065, oz);
      this.group.add(disc, rim);
      this.workSlots.push(this.position.clone().add(new THREE.Vector3(ox, 0, oz)));
    });
  }

  public getWorkSlotPosition(workerId: string): THREE.Vector3 {
    const idx = this.assignedWorkerIds.indexOf(workerId);
    if (idx >= 0 && idx < this.workSlots.length) {
      return this.workSlots[idx].clone();
    }
    return (this.workSlots[0] ?? this.interactPoint).clone();
  }

  public static getSpeedMultiplierForCount(activeCount: number): number {
    if (activeCount >= 5) return 3.3;
    if (activeCount === 4) return 2.75;
    if (activeCount === 3) return 2.2;
    if (activeCount === 2) return 1.6;
    return 1.0;
  }

  public getSpeedMultiplier(
    activeCount = this.lastActiveWorkers || this.assignedWorkerIds.length,
    workerLevelFactor = this.lastLevelSpeedFactor,
  ): number {
    return ProcessingPlant.getSpeedMultiplierForCount(activeCount) * workerLevelFactor;
  }

  public setProgressionLocked(locked: boolean): void {
    if (this.progressionLocked === locked) return;
    this.progressionLocked = locked;
    this.redrawOverheadHud(true);
  }

  public rentPlant(day: number): boolean {
    if (this.progressionLocked || this.isRented) return false;
    this.isRented = true;
    this.rentedAtDay = Math.max(1, day);
    this.triggerPulse();
    this.redrawOverheadHud(true);
    return true;
  }

  public returnPlant(): boolean {
    if (!this.isRented) return false;
    this.isRented = false;
    this.machineState = 'idle';
    this.progressTimer = 0;
    this.workerWaitingInputs = false;
    this.clearAllWorkers();
    this.triggerPulse();
    this.redrawOverheadHud(true);
    return true;
  }

  public isFull(): boolean {
    return this.assignedWorkerIds.length >= MAX_WORKERS_PER_PLANT;
  }

  public hasWorker(workerId: string): boolean {
    return this.assignedWorkerIds.includes(workerId);
  }

  public assignWorker(workerId: string): boolean {
    if (this.hasWorker(workerId)) return true;
    if (this.assignedWorkerIds.length >= MAX_WORKERS_PER_PLANT) return false;
    this.assignedWorkerIds.push(workerId);
    this.redrawOverheadHud(true);
    return true;
  }

  public removeWorker(workerId: string): void {
    const prevLen = this.assignedWorkerIds.length;
    this.assignedWorkerIds = this.assignedWorkerIds.filter((id) => id !== workerId);
    if (this.inputFetcherId === workerId) {
      this.inputFetcherId = null;
    }
    if (prevLen !== this.assignedWorkerIds.length) {
      this.redrawOverheadHud(true);
    }
  }

  public clearAllWorkers(): void {
    this.assignedWorkerIds = [];
    this.inputFetcherId = null;
    this.redrawOverheadHud(true);
  }

  public claimInputFetch(workerId: string): boolean {
    if (this.inputFetcherId && !this.assignedWorkerIds.includes(this.inputFetcherId)) {
      this.inputFetcherId = null;
    }
    if (this.inputFetcherId === null || this.inputFetcherId === workerId) {
      this.inputFetcherId = workerId;
      return true;
    }
    return false;
  }

  public clearInputFetch(workerId?: string): void {
    if (!workerId || this.inputFetcherId === workerId) {
      this.inputFetcherId = null;
    }
  }

  private createSignTexture(title: string, subtitle: string, bg: string, accent: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 140;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 140);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 128);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 52);

    ctx.fillStyle = accent;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(subtitle, 256, 102);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildWindmill(): void {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7c848e, roughness: 0.9, metalness: 0.05 });
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.72, metalness: 0.02 });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x7a4924, roughness: 0.85, metalness: 0.04 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x8f3729, roughness: 0.52, metalness: 0.12 });
    const sailClothMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.78, side: THREE.DoubleSide });
    const grainMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, roughness: 0.9 });

    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 1.35, 8), stoneMat);
    basePlinth.position.y = 0.675;
    basePlinth.castShadow = true;
    basePlinth.receiveShadow = true;
    this.group.add(basePlinth);

    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.88, 3.6, 8), plasterMat);
    tower.position.y = 3.15;
    tower.castShadow = true;
    tower.receiveShadow = true;
    this.group.add(tower);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.46, 0.22, 8), timberMat);
    collar.position.y = 4.92;
    this.group.add(collar);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.7, 8), roofMat);
    roof.position.y = 5.85;
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.group.add(roof);

    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.55, 8), timberMat);
    finial.position.y = 6.85;
    this.group.add(finial);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.55, 0.35), timberMat);
    doorFrame.position.set(0, 0.95, 1.9);
    doorFrame.castShadow = true;
    this.group.add(doorFrame);

    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.32, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.82 }),
    );
    doorPanel.position.set(0, 0.9, 1.94);
    this.group.add(doorPanel);

    const signTex = this.createSignTexture('CỐI XAY GIÓ', 'BỘT MÌ · 75V', '#5c361a', '#fde047');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.58, 0.1),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5 }),
    );
    signBoard.position.set(0, 2.28, 1.82);
    this.group.add(signBoard);

    [-1.35, -1.0].forEach((sx, idx) => {
      const sack = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.27, 0),
        idx === 0 ? grainMat : sailClothMat,
      );
      sack.scale.set(1.1, 1.25, 0.9);
      sack.position.set(sx, 0.32, 1.68);
      sack.castShadow = true;
      this.group.add(sack);
    });

    this.millWheel = new THREE.Group();
    this.millWheel.position.set(1.68, 1.45, 0.55);
    const stoneWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.24, 12), stoneMat);
    stoneWheel.rotation.z = Math.PI / 2;
    stoneWheel.castShadow = true;
    const axleBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.0, 0.12), timberMat);
    axleBar.position.x = 0.08;
    const axleBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 1.0), timberMat);
    axleBar2.position.x = 0.08;
    this.millWheel.add(stoneWheel, axleBar, axleBar2);
    this.group.add(this.millWheel);

    this.sailHub = new THREE.Group();
    this.sailHub.position.set(0, 4.55, 1.56);
    const hubAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.68, 10), timberMat);
    hubAxle.rotation.x = Math.PI / 2;
    hubAxle.castShadow = true;
    this.sailHub.add(hubAxle);

    for (let i = 0; i < 4; i++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (i * Math.PI) / 2;

      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.35, 0.11), timberMat);
      spar.position.y = 1.25;
      spar.castShadow = true;

      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.75, 0.03), sailClothMat);
      sail.position.set(0.34, 1.48, 0.03);
      sail.rotation.y = 0.16;
      sail.castShadow = true;

      [0.8, 1.45, 2.1].forEach((ly) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.06), timberMat);
        rib.position.set(0.34, ly, 0.04);
        bladePivot.add(rib);
      });

      bladePivot.add(spar, sail);
      this.sailHub.add(bladePivot);
    }
    this.group.add(this.sailHub);
  }

  private buildBakery(): void {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6f7780, roughness: 0.9, metalness: 0.05 });
    const brickMat = new THREE.MeshStandardMaterial({ color: 0xc2634b, roughness: 0.78, metalness: 0.04 });
    const warmCreamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.68, metalness: 0.02 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.5, metalness: 0.12 });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x6d4223, roughness: 0.85 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xaab4c0, roughness: 0.3, metalness: 0.72 });
    const breadCrustMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });

    // Stone plinth (4.8 x 4.4 footprint)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.34, 4.4), stoneMat);
    plinth.position.y = 0.17;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    this.group.add(plinth);

    // Main Bakery hall
    const hall = new THREE.Mesh(new THREE.BoxGeometry(4.35, 2.3, 3.8), warmCreamMat);
    hall.position.y = 1.49;
    hall.castShadow = true;
    hall.receiveShadow = true;
    this.group.add(hall);

    const brickLower = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.82, 3.88), brickMat);
    brickLower.position.y = 0.75;
    brickLower.receiveShadow = true;
    this.group.add(brickLower);

    // Pitched terracotta roof
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-2.45, 0);
    roofShape.lineTo(0, 1.35);
    roofShape.lineTo(2.45, 0);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 4.15,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 1,
    });
    roofGeo.translate(0, 0, -2.075);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 2.62;
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.group.add(roof);

    // Brick hearth oven chimneys + rising smoke puffs
    [-1.1, 1.1].forEach((cx, idx) => {
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.5, 0.52), brickMat);
      chimney.position.set(cx, 3.75, -0.65);
      chimney.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.64), stoneMat);
      cap.position.set(cx, 4.52, -0.65);
      this.group.add(chimney, cap);

      for (let p = 0; p < 3; p++) {
        const puffMat = new THREE.MeshStandardMaterial({
          color: 0xf1f5f9,
          roughness: 0.95,
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
        });
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), puffMat);
        puff.position.set(cx, 4.72, -0.65);
        this.group.add(puff);
        this.smokePuffs.push({
          mesh: puff,
          phase: (p / 3 + idx * 0.45) % 1,
          chimneyX: cx,
          chimneyZ: -0.65,
        });
      }
    });

    // Glowing brick bread oven door on front-left
    this.ovenGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xea580c,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });
    const ovenArch = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.32, 0.24), brickMat);
    ovenArch.position.set(-1.15, 1.02, 1.94);
    const ovenFire = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.74, 0.28), this.ovenGlowMat);
    ovenFire.position.set(-1.15, 0.98, 1.96);
    this.group.add(ovenArch, ovenFire);

    // Timber double door
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.5, 0.14), timberMat);
    door.position.set(0.18, 1.09, 1.92);
    this.group.add(door);

    // Front conveyor table + freshly baked loaves
    const beltBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 0.62), timberMat);
    beltBase.position.set(1.42, 0.65, 2.02);
    this.group.add(beltBase);
    [-0.45, 0, 0.45].forEach((rx) => {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.64, 8), steelMat);
      roller.rotation.x = Math.PI / 2;
      roller.position.set(1.42 + rx, 0.78, 2.02);
      this.group.add(roller);
      this.rollers.push(roller);
    });
    [-0.25, 0.32].forEach((lx) => {
      const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), breadCrustMat);
      loaf.scale.set(1.3, 0.75, 0.9);
      loaf.position.set(1.42 + lx, 0.89, 2.02);
      loaf.castShadow = true;
      this.group.add(loaf);
    });

    const signTex = this.createSignTexture('XƯỞNG BÁNH MÌ', '1 BỘT + 1 TRỨNG · 180V', '#7c2d12', '#fed7aa');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.95, 0.68, 0.12),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
    );
    signBoard.position.set(0, 2.86, 2.04);
    this.group.add(signBoard);
  }

  private buildCheeseFactory(): void {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, metalness: 0.06 });
    const creameryWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62, metalness: 0.04 });
    const blueTileMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.65, metalness: 0.08 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.25 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.76 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.75 });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.52 });

    // Stone plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.34, 4.4), stoneMat);
    plinth.position.y = 0.17;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    this.group.add(plinth);

    // Whitewashed creamery hall with slate-blue lower wainscot
    const hall = new THREE.Mesh(new THREE.BoxGeometry(4.35, 2.3, 3.8), creameryWallMat);
    hall.position.y = 1.49;
    hall.castShadow = true;
    hall.receiveShadow = true;
    this.group.add(hall);

    const tileLower = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.82, 3.88), blueTileMat);
    tileLower.position.y = 0.75;
    tileLower.receiveShadow = true;
    this.group.add(tileLower);

    // Pitched slate-blue roof
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-2.45, 0);
    roofShape.lineTo(0, 1.35);
    roofShape.lineTo(2.45, 0);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 4.15,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 1,
    });
    roofGeo.translate(0, 0, -2.075);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 2.62;
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.group.add(roof);

    // Single stainless vent stack + light steam puffs
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.45, 10), steelMat);
    vent.position.set(-1.1, 3.72, -0.65);
    vent.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 10), copperMat);
    cap.position.set(-1.1, 4.48, -0.65);
    this.group.add(vent, cap);

    for (let p = 0; p < 3; p++) {
      const puffMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.95,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), puffMat);
      puff.position.set(-1.1, 4.65, -0.65);
      this.group.add(puff);
      this.smokePuffs.push({
        mesh: puff,
        phase: p / 3,
        chimneyX: -1.1,
        chimneyZ: -0.65,
      });
    }

    // Copper Milk-Pasteurization Vat + spinning agitator on front-left
    const vat = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.92, 14), copperMat);
    vat.position.set(-1.35, 0.8, 1.85);
    vat.castShadow = true;
    this.group.add(vat);

    const vatMilk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.49, 0.49, 0.08, 14),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.35 }),
    );
    vatMilk.position.set(-1.35, 1.24, 1.85);
    this.group.add(vatMilk);

    this.agitatorBlade = new THREE.Group();
    this.agitatorBlade.position.set(-1.35, 1.32, 1.85);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.07, 0.1), steelMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.82), steelMat);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.38, 8), steelMat);
    shaft.position.y = 0.15;
    this.agitatorBlade.add(blade1, blade2, shaft);
    this.group.add(this.agitatorBlade);

    // Creamery double doors
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.5, 0.14), timberMat);
    door.position.set(0.08, 1.09, 1.92);
    this.group.add(door);

    // Animated Hydraulic Cheese Press + golden cheese wheels on front-right
    const pressFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.48, 0.95), steelMat);
    pressFrame.position.set(1.48, 1.08, 1.58);
    pressFrame.castShadow = true;
    this.group.add(pressFrame);

    const cheeseWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.22, 12), cheeseMat);
    cheeseWheel.position.set(1.48, 0.9, 1.58);
    this.group.add(cheeseWheel);

    this.pressPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.42, 10), timberMat);
    this.pressPiston.position.set(1.48, 1.42, 1.58);
    this.pressPiston.castShadow = true;
    this.group.add(this.pressPiston);

    // Side aging shelf with cheese wheels
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.56), timberMat);
    shelf.position.set(1.48, 0.66, 2.15);
    this.group.add(shelf);
    [-0.3, 0.3].forEach((cx) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.15, 12), cheeseMat);
      wheel.position.set(1.48 + cx, 0.8, 2.15);
      wheel.castShadow = true;
      this.group.add(wheel);
    });

    const signTex = this.createSignTexture('XƯỞNG PHÔ MAI', '2 SỮA BÒ · 320V', '#1e3a5f', '#fde047');
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.95, 0.68, 0.12),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
    );
    signBoard.position.set(0, 2.86, 2.04);
    this.group.add(signBoard);
  }

  public registerObstacles(navGrid: NavigationGrid): void {
    if (this.type === 'windmill') {
      navGrid.markRectObstacle(this.position.x, this.position.z, 4.2, 4.2);
      navGrid.markWalkableRect(this.position.x, this.position.z + 3.45, 5.8, 2.4);
    } else {
      navGrid.markRectObstacle(this.position.x, this.position.z, 4.8, 4.4);
      navGrid.markWalkableRect(this.position.x, this.position.z + 3.45, 5.8, 2.4);
    }
  }

  public setHovered(hovered: boolean): void {
    this.isHovered = hovered;
    this.syncHighlight();
  }

  public setSelected(selected: boolean): void {
    this.isSelected = selected;
    this.syncHighlight();
  }

  private syncHighlight(): void {
    const mat = this.highlightRing.material as THREE.MeshBasicMaterial;
    if (this.isSelected) {
      mat.color.setHex(0x38bdf8);
      mat.opacity = 0.88;
    } else if (this.isHovered) {
      mat.color.setHex(0xfacc15);
      mat.opacity = 0.65;
    } else {
      mat.opacity = 0;
    }
  }

  public triggerPulse(): void {
    this.pulseAmount = 1;
  }

  public setRecipe(recipeId: ProcessingRecipeId): void {
    const cfg = PROCESSING_RECIPES[recipeId];
    if (cfg.line !== this.type) return;
    if (this.machineState === 'idle') {
      this.activeRecipe = recipeId;
      this.pendingRecipe = null;
    } else {
      this.pendingRecipe = recipeId;
    }
    this.redrawOverheadHud(true);
  }

  public getEffectiveNextRecipe(): ProcessingRecipeId {
    return this.pendingRecipe ?? this.activeRecipe;
  }

  public startBatch(): void {
    if (this.pendingRecipe) {
      this.activeRecipe = this.pendingRecipe;
      this.pendingRecipe = null;
    }
    this.machineState = 'processing';
    this.progressTimer = 0;
    this.workerWaitingInputs = false;
    this.inputFetcherId = null;
    this.triggerPulse();
    this.redrawOverheadHud(true);
  }

  public collectOutput(): ProcessingRecipeId | null {
    if (this.machineState !== 'output_ready') return null;
    const produced = this.activeRecipe;
    this.machineState = 'idle';
    this.progressTimer = 0;
    if (this.pendingRecipe) {
      this.activeRecipe = this.pendingRecipe;
      this.pendingRecipe = null;
    }
    this.triggerPulse();
    this.redrawOverheadHud(true);
    return produced;
  }

  public setWorkerWaitingInputs(waiting: boolean): void {
    if (this.workerWaitingInputs !== waiting) {
      this.workerWaitingInputs = waiting;
      this.redrawOverheadHud(true);
    }
  }

  public getDuration(): number {
    return PROCESSING_RECIPES[this.activeRecipe].duration;
  }

  public getProgress(): number {
    if (this.machineState === 'output_ready') return 1;
    if (this.machineState === 'idle') return 0;
    const dur = this.getDuration();
    return dur > 0 ? THREE.MathUtils.clamp(this.progressTimer / dur, 0, 1) : 0;
  }

  public getStatusText(): string {
    if (this.progressionLocked) {
      return `Mở khóa ở Trang trại Lv.${this.requiredFarmLevel} (800 EXP)`;
    }
    if (!this.isRented) {
      return `Chưa thuê xưởng · Giá thuê ${this.dailyRent}V/ngày`;
    }
    const cfg = PROCESSING_RECIPES[this.activeRecipe];
    if (this.assignedWorkerIds.length === 0) {
      return `Đã thuê (${this.dailyRent}V/ng) · Chưa có Công nhân (${cfg.shortLabel})`;
    }
    const multPct = Math.round(this.getSpeedMultiplier() * 100);
    const crew = `(${this.assignedWorkerIds.length}/${MAX_WORKERS_PER_PLANT} · ${multPct}%)`;
    if (this.machineState === 'output_ready') {
      return `Xong ${cfg.label} — Đang chuyển về Kho`;
    }
    if (this.machineState === 'processing') {
      const rem = Math.max(
        0,
        Math.ceil((cfg.duration - this.progressTimer) / Math.max(0.1, this.getSpeedMultiplier())),
      );
      return `Đang làm ${cfg.shortLabel} ${crew}: còn ${rem}s`;
    }
    if (this.workerWaitingInputs) {
      return `Thiếu nguyên liệu (${cfg.inputSummary})`;
    }
    return `Chờ Công nhân nạp ${cfg.inputSummary} ${crew}`;
  }

  private drawProductIcon(ctx: CanvasRenderingContext2D, recipe: ProcessingRecipeId, cx: number, cy: number): void {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = recipe === 'flour' ? '#365314' : recipe === 'bread' ? '#7c2d12' : '#1e3a5f';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = recipe === 'flour' ? '#bef264' : recipe === 'bread' ? '#fdba74' : '#fde047';
    ctx.stroke();

    if (recipe === 'flour') {
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.roundRect(cx - 14, cy - 12, 28, 28, 7);
      ctx.fill();
      ctx.fillStyle = '#eab308';
      ctx.fillRect(cx - 10, cy - 16, 20, 6);
      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BỘT', cx, cy + 3);
    } else if (recipe === 'bread') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 21, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 17, 9, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.5;
      [-7, 0, 7].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(cx + sx - 2, cy - 5);
        ctx.lineTo(cx + sx + 2, cy + 4);
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(cx - 19, cy + 12);
      ctx.lineTo(cx + 19, cy + 12);
      ctx.lineTo(cx + 8, cy - 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.arc(cx - 3, cy + 4, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy + 6, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 3, cy - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private redrawOverheadHud(force = false): void {
    const cfg = PROCESSING_RECIPES[this.activeRecipe];
    const progress = this.getProgress();
    const pct = Math.round(progress * 100);
    const workerCount = this.assignedWorkerIds.length;
    const speedPct = Math.round(this.getSpeedMultiplier() * 100);
    const remSec =
      this.machineState === 'processing'
        ? Math.max(0, Math.ceil((cfg.duration - this.progressTimer) / Math.max(0.1, this.getSpeedMultiplier())))
        : 0;
    const hasWorker = workerCount > 0;
    const key = `${this.progressionLocked}|${this.isRented}|${this.activeRecipe}|${this.machineState}|${pct}|${remSec}|${workerCount}|${speedPct}|${this.workerWaitingInputs}`;
    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;

    const ctx = this.statusCtx;
    const W = this.statusCanvas.width;
    const H = this.statusCanvas.height;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = this.progressionLocked
      ? 'rgba(15, 23, 42, 0.94)'
      : !this.isRented
        ? 'rgba(30, 27, 22, 0.92)'
        : 'rgba(17, 25, 19, 0.92)';
    ctx.beginPath();
    ctx.roundRect(6, 6, W - 12, H - 12, 20);
    ctx.fill();

    if (this.progressionLocked) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 23px sans-serif';
      ctx.fillText(`🔒 MỞ Ở TRANG TRẠI LV.${this.requiredFarmLevel}`, W / 2, 50);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 18px sans-serif';
      ctx.fillText('Đạt 800 EXP để mở khóa chế biến', W / 2, 88);
      this.statusTexture.needsUpdate = true;
      return;
    }

    if (!this.isRented) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();

      this.drawProductIcon(ctx, this.activeRecipe, 56, 68);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(`CHƯA THUÊ XƯỞNG`, 104, 48);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '600 19px sans-serif';
      ctx.fillText(`Thuê: ${this.dailyRent}V/ngày · Tối đa 5 NV`, 104, 88);
      this.statusTexture.needsUpdate = true;
      return;
    }

    const borderColor =
      this.machineState === 'output_ready'
        ? '#4ade80'
        : this.machineState === 'processing'
          ? this.activeRecipe === 'flour'
            ? '#bef264'
            : this.activeRecipe === 'bread'
              ? '#fb923c'
              : '#fde047'
          : this.workerWaitingInputs
            ? '#f87171'
            : '#64748b';
    ctx.lineWidth = 4;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    this.drawProductIcon(ctx, this.activeRecipe, 56, 56);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(`${cfg.shortLabel} (${cfg.sellPrice}V)`, 104, 34);

    // Worker crew badge on top-right
    ctx.textAlign = 'right';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = hasWorker ? '#fdba74' : '#94a3b8';
    ctx.fillText(`NV:${workerCount}/${MAX_WORKERS_PER_PLANT} (${speedPct}%)`, W - 20, 34);

    ctx.textAlign = 'left';
    ctx.font = '600 18px sans-serif';
    let subText = '';
    if (!hasWorker) {
      ctx.fillStyle = '#94a3b8';
      subText = 'Chưa gán Công nhân';
    } else if (this.machineState === 'output_ready') {
      ctx.fillStyle = '#86efac';
      subText = 'Hoàn tất! Về Kho';
    } else if (this.machineState === 'processing') {
      ctx.fillStyle = '#fde68a';
      subText = `Chế biến: ${pct}% (~${remSec}s)`;
    } else if (this.workerWaitingInputs) {
      ctx.fillStyle = '#fca5a5';
      subText = `Thiếu: ${cfg.inputSummary}`;
    } else {
      ctx.fillStyle = '#bae6fd';
      subText = `Chuẩn bị: ${cfg.inputSummary}`;
    }
    ctx.fillText(subText, 104, 66);

    const barX = 24;
    const barY = 98;
    const barW = W - 48;
    const barH = 18;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 9);
    ctx.fill();

    if (progress > 0) {
      ctx.fillStyle =
        this.machineState === 'output_ready'
          ? '#22c55e'
          : this.activeRecipe === 'flour'
            ? '#a3e635'
            : this.activeRecipe === 'bread'
              ? '#fb923c'
              : '#facc15';
      ctx.beginPath();
      ctx.roundRect(barX, barY, Math.max(18, barW * progress), barH, 9);
      ctx.fill();
    }

    this.statusTexture.needsUpdate = true;
  }

  public update(
    simDelta: number,
    rawDelta: number,
    isOnStrike: boolean,
    activeOperatingWorkers = this.assignedWorkerIds.length,
    workerLevelSpeedFactor = 1.0,
  ): void {
    this.animTime += rawDelta;
    this.lastLevelSpeedFactor = Math.max(1, workerLevelSpeedFactor);
    const effectiveWorkers =
      isOnStrike || this.progressionLocked || !this.isRented ? 0 : activeOperatingWorkers;
    this.lastActiveWorkers = Math.max(effectiveWorkers, this.assignedWorkerIds.length > 0 ? 1 : 0);

    const isActivelyRunning =
      !this.progressionLocked &&
      this.isRented &&
      this.machineState === 'processing' &&
      effectiveWorkers > 0 &&
      !isOnStrike;

    if (isActivelyRunning) {
      const mult = this.getSpeedMultiplier(effectiveWorkers, this.lastLevelSpeedFactor);
      this.progressTimer += simDelta * mult;
      const dur = this.getDuration();
      if (this.progressTimer >= dur) {
        this.progressTimer = dur;
        this.machineState = 'output_ready';
      }
    }

    // Visual animations
    const animSpeed = isActivelyRunning
      ? this.getSpeedMultiplier(effectiveWorkers, this.lastLevelSpeedFactor)
      : 1;
    if (this.type === 'windmill') {
      const sailSpeed = isActivelyRunning ? 2.4 * animSpeed : 0.22;
      if (this.sailHub) {
        this.sailHub.rotation.z -= rawDelta * sailSpeed;
      }
      if (this.millWheel) {
        const wheelSpeed = isActivelyRunning ? 2.2 * animSpeed : 0;
        this.millWheel.rotation.x += rawDelta * wheelSpeed;
      }
    } else {
      if (this.ovenGlowMat) {
        const targetGlow = isActivelyRunning
          ? 1.15 + Math.sin(this.animTime * 8 * animSpeed) * 0.3
          : 0.2;
        this.ovenGlowMat.emissiveIntensity = THREE.MathUtils.damp(
          this.ovenGlowMat.emissiveIntensity,
          targetGlow,
          6,
          rawDelta,
        );
      }
      if (this.pressPiston) {
        const targetY = isActivelyRunning
          ? 1.3 + Math.sin(this.animTime * 4.5 * animSpeed) * 0.18
          : 1.44;
        this.pressPiston.position.y = THREE.MathUtils.damp(
          this.pressPiston.position.y,
          targetY,
          10,
          rawDelta,
        );
      }
      if (this.agitatorBlade) {
        if (isActivelyRunning) {
          this.agitatorBlade.rotation.y += rawDelta * 3.2 * animSpeed;
        }
      }
      for (const r of this.rollers) {
        if (isActivelyRunning) {
          r.rotation.y += rawDelta * 3.8 * animSpeed;
        }
      }
      for (const puff of this.smokePuffs) {
        const mat = puff.mesh.material as THREE.MeshStandardMaterial;
        if (isActivelyRunning) {
          puff.phase = (puff.phase + rawDelta * 0.45 * animSpeed) % 1;
          const t = puff.phase;
          puff.mesh.position.set(
            puff.chimneyX + Math.sin(this.animTime * 2 + t * 5) * 0.14,
            4.7 + t * 1.9,
            puff.chimneyZ + Math.cos(this.animTime * 1.6 + t * 4) * 0.08,
          );
          const s = 0.6 + t * 1.2;
          puff.mesh.scale.setScalar(s);
          mat.opacity = Math.sin(t * Math.PI) * 0.65;
        } else {
          mat.opacity = THREE.MathUtils.damp(mat.opacity, 0, 8, rawDelta);
        }
      }
    }

    if (this.pulseAmount > 0) {
      this.pulseAmount = Math.max(0, this.pulseAmount - rawDelta * 3.5);
      const s = 1 + Math.sin(this.pulseAmount * Math.PI) * 0.045;
      this.group.scale.set(s, 1 + Math.sin(this.pulseAmount * Math.PI) * 0.06, s);
    } else {
      this.group.scale.set(1, 1, 1);
    }

    this.statusSprite.position.y =
      (this.type === 'windmill' ? 7.9 : 5.4) + Math.sin(this.animTime * 2.2) * 0.06;

    this.redrawOverheadHud(false);
  }

  public serialize(): SavedProcessorData {
    return {
      id: this.id,
      type: this.type,
      activeRecipe: this.activeRecipe,
      pendingRecipe: this.pendingRecipe,
      machineState: this.machineState,
      progressTimer: Number(this.progressTimer.toFixed(2)),
      assignedWorkerIds: [...this.assignedWorkerIds],
      assignedWorkerId: this.assignedWorkerIds[0] ?? null,
      isRented: this.isRented,
      rentedAtDay: this.rentedAtDay,
    };
  }

  public restore(data: SavedProcessorData): void {
    const defaultRecipe: ProcessingRecipeId =
      this.type === 'windmill' ? 'flour' : this.type === 'bakery' ? 'bread' : 'cheese';
    const validRecipe =
      data.activeRecipe && PROCESSING_RECIPES[data.activeRecipe]?.line === this.type
        ? data.activeRecipe
        : defaultRecipe;
    this.activeRecipe = validRecipe;
    this.pendingRecipe =
      data.pendingRecipe && PROCESSING_RECIPES[data.pendingRecipe]?.line === this.type
        ? data.pendingRecipe
        : null;
    this.machineState = data.machineState ?? 'idle';
    this.progressTimer = Math.max(0, data.progressTimer ?? 0);
    if (Array.isArray(data.assignedWorkerIds)) {
      this.assignedWorkerIds = data.assignedWorkerIds.slice(0, MAX_WORKERS_PER_PLANT);
    } else if (data.assignedWorkerId) {
      this.assignedWorkerIds = [data.assignedWorkerId];
    } else {
      this.assignedWorkerIds = [];
    }
    if (typeof data.isRented === 'boolean') {
      this.isRented = data.isRented;
    } else {
      this.isRented =
        this.machineState !== 'idle' ||
        this.assignedWorkerIds.length > 0 ||
        Boolean(data.assignedWorkerId);
    }
    this.rentedAtDay = Math.max(1, data.rentedAtDay ?? 1);
    this.inputFetcherId = null;
    this.workerWaitingInputs = false;
    this.redrawOverheadHud(true);
  }

  public reset(): void {
    this.activeRecipe =
      this.type === 'windmill' ? 'flour' : this.type === 'bakery' ? 'bread' : 'cheese';
    this.pendingRecipe = null;
    this.machineState = 'idle';
    this.progressTimer = 0;
    this.assignedWorkerIds = [];
    this.inputFetcherId = null;
    this.workerWaitingInputs = false;
    this.isRented = false;
    this.rentedAtDay = 1;
    this.redrawOverheadHud(true);
  }
}
