import * as THREE from 'three';
import { AQUACULTURE_PIER, FISH_BOAT_MOOR, SEAFOOD_PLANT_HARBOR } from './EastTownLayout';
import { NavigationGrid } from './Pathfinder';
import {
  FishBoatState,
  FishBoatSummary,
  FISH_BOAT_CAPACITY,
  FishSpecies,
  FloatingTextTone,
  SavedFishBoatData,
} from './types';

export interface FishBoatWorldBridge {
  navGrid: NavigationGrid;
  getMaturePondFishTotals(): { pangasius: number; carp: number };
  hasActivePondHarvesters(needed: { pangasius: number; carp: number }): boolean;
  onFishBoatArrivedAtPlant(boat: FishBoat): void;
  spawnFloatingText(worldPos: THREE.Vector3, text: string, tone?: FloatingTextTone): void;
}

/**
 * FishBoat - Waterway live-fish transport vessel (Sức chứa 80 con).
 * Travels along river A* channel (waterAllowed) between:
 *   MOORED -> SAILING_TO_PIER (Bến Xuất Cá Vùng Nuôi) -> LOADING_FISH
 *   -> SAILING_TO_PLANT (Nhà Máy Chế Biến Thủy Sản) -> UNLOADING -> RETURNING_TO_MOOR
 */
export class FishBoat {
  public readonly id = 'fish-boat-1';
  public readonly name = 'Tàu Chở Cá Sông Đông';
  public readonly capacity = FISH_BOAT_CAPACITY;
  public readonly speed = 3.8;
  public readonly group: THREE.Group;
  public readonly hitMesh: THREE.Mesh;

  public state: FishBoatState = 'MOORED';
  public cargoPangasius = 0;
  public cargoCarp = 0;
  public targetNeededPangasius = 0;
  public targetNeededCarp = 0;
  public assignedContractId: string | null = null;
  public unloadTimer = 0;
  public loadingIdleTimer = 0;

  private path: THREE.Vector3[] = [];
  private pathIndex = 0;
  private animTime = 0;
  private isSelected = false;
  private isHovered = false;
  private highlightRing: THREE.Mesh;
  private wakeRing: THREE.Mesh;
  private cargoHoldFish: { mesh: THREE.Mesh; species: FishSpecies }[] = [];

  private hudCanvas: HTMLCanvasElement;
  private hudCtx: CanvasRenderingContext2D;
  private hudTexture: THREE.CanvasTexture;
  private hudSprite: THREE.Sprite;
  private lastHudKey = '';

  constructor(maxAnisotropy = 4) {
    this.group = new THREE.Group();
    this.group.position.set(FISH_BOAT_MOOR.x, 0, FISH_BOAT_MOOR.z);
    this.group.rotation.y = FISH_BOAT_MOOR.rotationY;

    this.buildBoatMesh();

    const ringGeo = new THREE.RingGeometry(2.35, 2.7, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.highlightRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    this.highlightRing.position.y = 0.08;
    this.group.add(this.highlightRing);

    const wakeGeo = new THREE.RingGeometry(0.45, 0.72, 18);
    wakeGeo.rotateX(-Math.PI / 2);
    this.wakeRing = new THREE.Mesh(
      wakeGeo,
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.wakeRing.position.set(0, 0.09, -2.3);
    this.group.add(this.wakeRing);

    this.hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.4, 4.6),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.hitMesh.position.y = 1.1;
    this.hitMesh.userData = { entityType: 'fish_boat', entity: this };
    this.group.add(this.hitMesh);

    this.hudCanvas = document.createElement('canvas');
    this.hudCanvas.width = 320;
    this.hudCanvas.height = 96;
    this.hudCtx = this.hudCanvas.getContext('2d')!;
    this.hudTexture = new THREE.CanvasTexture(this.hudCanvas);
    this.hudTexture.colorSpace = THREE.SRGBColorSpace;
    this.hudTexture.anisotropy = Math.min(4, maxAnisotropy);
    this.hudSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.hudTexture,
        transparent: true,
        depthTest: false,
      }),
    );
    this.hudSprite.scale.set(3.8, 1.14, 1);
    this.hudSprite.position.set(0, 3.05, 0);
    this.group.add(this.hudSprite);

    this.redrawHud(true);
  }

  private buildBoatMesh(): void {
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.45, metalness: 0.15 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x855a36, roughness: 0.85 });
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.15, metalness: 0.35 });
    const wellWaterMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.88,
    });

    // Main river hull (+Z forward)
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 3.6), hullMat);
    hull.position.set(0, 0.38, -0.2);
    hull.castShadow = true;
    hull.receiveShadow = true;
    this.group.add(hull);

    // Tapered bow prow (+Z)
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.02, 1.25, 4), hullMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.scale.set(1.22, 1, 0.58);
    bow.position.set(0, 0.4, 2.2);
    bow.castShadow = true;
    this.group.add(bow);

    // White gunwale stripe
    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.12, 3.7), trimMat);
    gunwale.position.set(0, 0.74, -0.2);
    this.group.add(gunwale);

    // Timber aft deck & stern wheelhouse cabin
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 3.4), deckMat);
    deck.position.set(0, 0.75, -0.2);
    this.group.add(deck);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.05, 1.15), cabinMat);
    cabin.position.set(0, 1.32, -1.25);
    cabin.castShadow = true;
    this.group.add(cabin);

    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, 1.32), roofMat);
    cabinRoof.position.set(0, 1.9, -1.25);
    cabinRoof.castShadow = true;
    this.group.add(cabinRoof);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 0.1), glassMat);
    windshield.position.set(0, 1.46, -0.66);
    this.group.add(windshield);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.75, 6), trimMat);
    mast.position.set(0, 2.32, -1.25);
    this.group.add(mast);

    // Aerated live-well fish tank in mid-forward deck
    const tankWall = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 1.85), trimMat);
    tankWall.position.set(0, 0.92, 0.45);
    tankWall.castShadow = true;
    this.group.add(tankWall);

    const tankWater = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 1.66), wellWaterMat);
    tankWater.position.set(0, 1.08, 0.45);
    this.group.add(tankWater);

    // Pre-build 12 visual fish cargo indicators inside the live-well
    const fishGeo = new THREE.SphereGeometry(0.11, 7, 5);
    fishGeo.scale(0.68, 0.58, 1.75);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4 });
      const fm = new THREE.Mesh(fishGeo, mat);
      const col = i % 3;
      const row = Math.floor(i / 3);
      fm.position.set(-0.36 + col * 0.36, 1.12, -0.15 + row * 0.4);
      fm.rotation.y = (i % 2 === 0 ? 0.18 : -0.18);
      fm.visible = false;
      this.group.add(fm);
      this.cargoHoldFish.push({ mesh: fm, species: 'pangasius' });
    }
  }

  private syncCargoVisuals(): void {
    const total = this.getTotalCargo();
    const visibleSlots = total <= 0 ? 0 : Math.min(12, Math.max(1, Math.ceil((total / this.capacity) * 12)));
    const carpRatio = total > 0 ? this.cargoCarp / total : 0;
    const carpSlots = Math.round(visibleSlots * carpRatio);

    for (let i = 0; i < this.cargoHoldFish.length; i++) {
      const slot = this.cargoHoldFish[i];
      if (i < visibleSlots) {
        slot.mesh.visible = true;
        const mat = slot.mesh.material as THREE.MeshStandardMaterial;
        if (i < carpSlots) {
          slot.species = 'carp';
          mat.color.setHex(0xf97316);
        } else {
          slot.species = 'pangasius';
          mat.color.setHex(0x94a3b8);
        }
      } else {
        slot.mesh.visible = false;
      }
    }
  }

  public getTotalCargo(): number {
    return this.cargoPangasius + this.cargoCarp;
  }

  public getRemainingSpace(): number {
    return Math.max(0, this.capacity - this.getTotalCargo());
  }

  public getStillNeeded(): { pangasius: number; carp: number } {
    return {
      pangasius: Math.max(0, this.targetNeededPangasius - this.cargoPangasius),
      carp: Math.max(0, this.targetNeededCarp - this.cargoCarp),
    };
  }

  public isBusy(): boolean {
    return this.state !== 'MOORED';
  }

  public isWaitingAtPier(): boolean {
    return this.state === 'LOADING_FISH';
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

  public dispatchForHarvest(
    navGrid: NavigationGrid,
    contractId: string | null,
    needPangasius: number,
    needCarp: number,
    preloadedPangasius = 0,
    preloadedCarp = 0,
  ): boolean {
    if (this.state !== 'MOORED') return false;
    this.assignedContractId = contractId;
    this.targetNeededPangasius = Math.max(0, Math.min(this.capacity, Math.floor(needPangasius)));
    this.targetNeededCarp = Math.max(0, Math.min(this.capacity - this.targetNeededPangasius, Math.floor(needCarp)));
    this.cargoPangasius = Math.max(0, Math.min(this.capacity, Math.floor(preloadedPangasius)));
    this.cargoCarp = Math.max(0, Math.min(this.capacity - this.cargoPangasius, Math.floor(preloadedCarp)));
    this.unloadTimer = 0;
    this.loadingIdleTimer = 0;
    this.syncCargoVisuals();

    const stillNeed = this.getStillNeeded();
    if (
      this.getTotalCargo() >= this.capacity ||
      (this.getTotalCargo() > 0 && stillNeed.pangasius === 0 && stillNeed.carp === 0)
    ) {
      this.sailToPlant(navGrid);
    } else {
      this.sailToPier(navGrid);
    }
    this.redrawHud(true);
    return true;
  }

  public sailToPier(navGrid: NavigationGrid): void {
    const dest = new THREE.Vector3(AQUACULTURE_PIER.boatDockX, 0, AQUACULTURE_PIER.boatDockZ);
    this.path = navGrid.findWaterPath(this.group.position, dest);
    this.pathIndex = 0;
    this.state = 'SAILING_TO_PIER';
    this.loadingIdleTimer = 0;
    this.redrawHud(true);
  }

  public sailToPlant(navGrid: NavigationGrid): void {
    const dest = new THREE.Vector3(SEAFOOD_PLANT_HARBOR.x, 0, SEAFOOD_PLANT_HARBOR.z);
    this.path = navGrid.findWaterPath(this.group.position, dest);
    this.pathIndex = 0;
    this.state = 'SAILING_TO_PLANT';
    this.loadingIdleTimer = 0;
    this.redrawHud(true);
  }

  public returnToMoor(navGrid: NavigationGrid): void {
    const dest = new THREE.Vector3(FISH_BOAT_MOOR.x, 0, FISH_BOAT_MOOR.z);
    this.path = navGrid.findWaterPath(this.group.position, dest);
    this.pathIndex = 0;
    this.state = 'RETURNING_TO_MOOR';
    this.redrawHud(true);
  }

  public loadFish(species: FishSpecies, count: number): number {
    const room = this.getRemainingSpace();
    const added = Math.max(0, Math.min(room, Math.floor(count)));
    if (added <= 0) return 0;
    if (species === 'carp') {
      this.cargoCarp += added;
    } else {
      this.cargoPangasius += added;
    }
    this.loadingIdleTimer = 0;
    this.syncCargoVisuals();
    this.redrawHud(true);
    return added;
  }

  public getStatusText(): string {
    const total = this.getTotalCargo();
    switch (this.state) {
      case 'MOORED':
        return `Neo đậu tại Bến Sông · Sẵn sàng xuất cá (0/${this.capacity})`;
      case 'SAILING_TO_PIER':
        return `Đang cập Bến Xuất Cá Vùng Nuôi (${total}/${this.capacity})`;
      case 'LOADING_FISH': {
        const reqTotal = this.targetNeededPangasius + this.targetNeededCarp;
        return reqTotal > 0
          ? `Đang bốc cá lên tàu (${total}/${reqTotal} con · Tải ${this.capacity})`
          : `Đang bốc cá lên tàu (${total}/${this.capacity} con)`;
      }
      case 'SAILING_TO_PLANT':
        return `Đang chở ${total} con cá xuôi sông tới Nhà Máy Thủy Sản`;
      case 'UNLOADING':
        return `Đang dỡ ${total} con cá tại Bến Cảng Nhà Máy Thủy Sản`;
      case 'RETURNING_TO_MOOR':
        return 'Đang quay về bến neo đậu Vùng Nuôi';
    }
  }

  private redrawHud(force = false): void {
    const total = this.getTotalCargo();
    const key = `${this.state}|${this.cargoPangasius}|${this.cargoCarp}|${this.targetNeededPangasius}|${this.targetNeededCarp}`;
    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;

    const ctx = this.hudCtx;
    const W = this.hudCanvas.width;
    const H = this.hudCanvas.height;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(12, 24, 38, 0.92)';
    ctx.beginPath();
    ctx.roundRect(4, 4, W - 8, H - 8, 18);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle =
      this.state === 'LOADING_FISH'
        ? '#facc15'
        : this.state === 'SAILING_TO_PLANT' || this.state === 'UNLOADING'
          ? '#4ade80'
          : '#38bdf8';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 21px sans-serif';
    const title =
      this.state === 'MOORED'
        ? '⛵ TÀU CHỞ CÁ · NEO BẾN'
        : this.state === 'SAILING_TO_PIER'
          ? '⛵ ĐANG TỚI BẾN AO'
          : this.state === 'LOADING_FISH'
            ? `⛵ BỐC CÁ (${total}/${this.capacity})`
            : this.state === 'SAILING_TO_PLANT'
              ? `⛵ CHỞ CÁ -> NHÀ MÁY (${total})`
              : this.state === 'UNLOADING'
                ? '⛵ ĐANG DỠ CÁ TẠI CẢNG'
                : '⛵ ĐANG QUAY VỀ BẾN';
    ctx.fillText(title, W / 2, 34);

    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 17px sans-serif';
    ctx.fillText(
      `Cá Tra: ${this.cargoPangasius} · Cá Chép: ${this.cargoCarp}`,
      W / 2,
      68,
    );
    this.hudTexture.needsUpdate = true;
  }

  private moveAlongPath(simDelta: number): boolean {
    if (this.pathIndex >= this.path.length) return true;
    let remaining = simDelta;

    while (remaining > 1e-6 && this.pathIndex < this.path.length) {
      const target = this.path[this.pathIndex];
      const dx = target.x - this.group.position.x;
      const dz = target.z - this.group.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist <= 0.35) {
        this.group.position.x = target.x;
        this.group.position.z = target.z;
        this.pathIndex++;
        continue;
      }

      const dt = Math.min(remaining, 0.05);
      remaining -= dt;

      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - this.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.group.rotation.y += diff * (1 - Math.exp(-6.5 * dt));

      const isFinalSegment = this.pathIndex === this.path.length - 1;
      const remainingToStop = Math.max(0, dist - 0.35);
      const arrivalScale =
        isFinalSegment && remainingToStop <= 0.5
          ? THREE.MathUtils.lerp(0.6, 1.0, THREE.MathUtils.clamp(remainingToStop / 0.5, 0, 1))
          : 1;

      const step = Math.min(dist, this.speed * arrivalScale * dt);
      this.group.position.x += (dx / dist) * step;
      this.group.position.z += (dz / dist) * step;
    }

    return this.pathIndex >= this.path.length;
  }

  public update(
    simDelta: number,
    rawDelta: number,
    world: FishBoatWorldBridge,
    vehicleSpeedMultiplier = 1,
  ): void {
    this.animTime += rawDelta;

    // Gentle river bobbing
    const bob = Math.sin(this.animTime * 2.2) * 0.045;
    this.group.position.y = bob;
    this.hudSprite.position.y = 3.05 + Math.sin(this.animTime * 2.4) * 0.06;

    const moving =
      this.state === 'SAILING_TO_PIER' ||
      this.state === 'SAILING_TO_PLANT' ||
      this.state === 'RETURNING_TO_MOOR';
    const wakeMat = this.wakeRing.material as THREE.MeshBasicMaterial;
    if (moving) {
      const wp = (this.animTime * 1.6) % 1;
      this.wakeRing.scale.set(0.8 + wp * 1.4, 0.8 + wp * 1.4, 1);
      wakeMat.opacity = (1 - wp) * 0.55;
    } else {
      wakeMat.opacity = 0;
    }

    if (simDelta <= 0) return;
    const sailDelta = simDelta * Math.max(0.5, vehicleSpeedMultiplier);

    if (this.state === 'SAILING_TO_PIER') {
      const arrived = this.moveAlongPath(sailDelta);
      if (arrived) {
        this.state = 'LOADING_FISH';
        this.loadingIdleTimer = 0;
        this.group.rotation.y = Math.PI / 2;
        world.spawnFloatingText(this.group.position, 'Tàu cập Bến Xuất Cá', 'water');
        this.redrawHud(true);
      }
    } else if (this.state === 'LOADING_FISH') {
      const still = this.getStillNeeded();
      const targetTotal = this.targetNeededPangasius + this.targetNeededCarp;
      const reachedTarget =
        targetTotal > 0 && still.pangasius <= 0 && still.carp <= 0;
      const fullBoat = this.getTotalCargo() >= this.capacity;

      if (fullBoat || reachedTarget) {
        this.sailToPlant(world.navGrid);
        world.spawnFloatingText(
          this.group.position,
          `Tàu xuất bến (${this.getTotalCargo()} cá)`,
          'water',
        );
        return;
      }

      const mature = world.getMaturePondFishTotals();
      const matureCanHelp =
        (still.pangasius > 0 && mature.pangasius > 0) ||
        (still.carp > 0 && mature.carp > 0) ||
        (targetTotal === 0 && mature.pangasius + mature.carp > 0);
      const activeHarvesters = world.hasActivePondHarvesters(still);

      if (!matureCanHelp && !activeHarvesters) {
        this.loadingIdleTimer += simDelta * 1.8;
      } else {
        this.loadingIdleTimer += simDelta;
      }

      // Auto-depart once no more eligible fish or after idle timeout
      if (this.getTotalCargo() > 0 && this.loadingIdleTimer >= 9.0) {
        this.sailToPlant(world.navGrid);
        world.spawnFloatingText(
          this.group.position,
          `Tàu rời bến (${this.getTotalCargo()} cá)`,
          'water',
        );
      } else if (this.getTotalCargo() === 0 && this.loadingIdleTimer >= 24.0) {
        this.assignedContractId = null;
        this.targetNeededPangasius = 0;
        this.targetNeededCarp = 0;
        this.returnToMoor(world.navGrid);
      }
    } else if (this.state === 'SAILING_TO_PLANT') {
      const arrived = this.moveAlongPath(sailDelta);
      if (arrived) {
        this.state = 'UNLOADING';
        this.unloadTimer = 0;
        this.group.rotation.y = SEAFOOD_PLANT_HARBOR.rotationY;
        this.redrawHud(true);
      }
    } else if (this.state === 'UNLOADING') {
      this.unloadTimer += simDelta;
      if (this.unloadTimer >= 2.2) {
        world.onFishBoatArrivedAtPlant(this);
        this.cargoPangasius = 0;
        this.cargoCarp = 0;
        this.targetNeededPangasius = 0;
        this.targetNeededCarp = 0;
        this.assignedContractId = null;
        this.unloadTimer = 0;
        this.syncCargoVisuals();
        this.returnToMoor(world.navGrid);
      }
    } else if (this.state === 'RETURNING_TO_MOOR') {
      const arrived = this.moveAlongPath(sailDelta);
      if (arrived) {
        this.state = 'MOORED';
        this.group.position.set(FISH_BOAT_MOOR.x, 0, FISH_BOAT_MOOR.z);
        this.group.rotation.y = FISH_BOAT_MOOR.rotationY;
        this.redrawHud(true);
      }
    }
  }

  public getSummary(): Omit<FishBoatSummary, 'isAvailable' | 'isOwned' | 'isRented'> {
    return {
      id: this.id,
      name: this.name,
      state: this.state,
      statusText: this.getStatusText(),
      capacity: this.capacity,
      cargoPangasius: this.cargoPangasius,
      cargoCarp: this.cargoCarp,
      totalCargo: this.getTotalCargo(),
      assignedContractId: this.assignedContractId,
      targetNeededPangasius: this.targetNeededPangasius,
      targetNeededCarp: this.targetNeededCarp,
    };
  }

  public serialize(): SavedFishBoatData {
    return {
      state: this.state,
      x: Number(this.group.position.x.toFixed(2)),
      z: Number(this.group.position.z.toFixed(2)),
      rotationY: Number(this.group.rotation.y.toFixed(3)),
      cargoPangasius: this.cargoPangasius,
      cargoCarp: this.cargoCarp,
      targetNeededPangasius: this.targetNeededPangasius,
      targetNeededCarp: this.targetNeededCarp,
      assignedContractId: this.assignedContractId,
      unloadTimer: Number(this.unloadTimer.toFixed(2)),
      loadingIdleTimer: Number(this.loadingIdleTimer.toFixed(2)),
    };
  }

  public restore(data: SavedFishBoatData | undefined, navGrid: NavigationGrid): void {
    if (!data) {
      this.reset();
      return;
    }
    this.state = data.state ?? 'MOORED';
    this.group.position.set(data.x ?? FISH_BOAT_MOOR.x, 0, data.z ?? FISH_BOAT_MOOR.z);
    this.group.rotation.y = data.rotationY ?? FISH_BOAT_MOOR.rotationY;
    this.cargoPangasius = Math.max(0, data.cargoPangasius ?? 0);
    this.cargoCarp = Math.max(0, data.cargoCarp ?? 0);
    this.targetNeededPangasius = Math.max(0, data.targetNeededPangasius ?? 0);
    this.targetNeededCarp = Math.max(0, data.targetNeededCarp ?? 0);
    this.assignedContractId = data.assignedContractId ?? null;
    this.unloadTimer = Math.max(0, data.unloadTimer ?? 0);
    this.loadingIdleTimer = Math.max(0, data.loadingIdleTimer ?? 0);
    this.syncCargoVisuals();

    if (this.state === 'SAILING_TO_PIER') {
      this.sailToPier(navGrid);
    } else if (this.state === 'SAILING_TO_PLANT') {
      this.sailToPlant(navGrid);
    } else if (this.state === 'RETURNING_TO_MOOR') {
      this.returnToMoor(navGrid);
    }
    this.redrawHud(true);
  }

  public reset(): void {
    this.state = 'MOORED';
    this.group.position.set(FISH_BOAT_MOOR.x, 0, FISH_BOAT_MOOR.z);
    this.group.rotation.y = FISH_BOAT_MOOR.rotationY;
    this.cargoPangasius = 0;
    this.cargoCarp = 0;
    this.targetNeededPangasius = 0;
    this.targetNeededCarp = 0;
    this.assignedContractId = null;
    this.unloadTimer = 0;
    this.loadingIdleTimer = 0;
    this.path = [];
    this.pathIndex = 0;
    this.syncCargoVisuals();
    this.redrawHud(true);
  }
}
