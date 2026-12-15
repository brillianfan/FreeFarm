import * as THREE from 'three';
import {
  BARN_LOADING_BAY,
  EAST_TOWN_BAYS,
  EastTownDeliveryArea,
  getEastTownDeliveryBay,
} from './EastTownLayout';
import { NavigationGrid } from './Pathfinder';
import {
  CropType,
  SavedVehicleData,
  TRUCK_CARGO_ITEMS,
  TRUCK_TIER_CONFIG,
  TruckCargoKey,
  TruckLogisticsState,
  TruckTargetDestination,
  TruckTier,
  VehicleType,
} from './types';

export interface VehicleConfig {
  id: string;
  type: VehicleType;
  name: string;
  capacity: number;
  position: THREE.Vector3;
  rotationY?: number;
  isRented?: boolean;
  dailyRent?: number;
  paintColor?: string;
}

function createImpoundBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 180;
  canvas.height = 76;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(127, 29, 29, 0.96)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 168, 64, 18);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  ctx.fillStyle = '#fef2f2';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🔒 TẠM GIỮ', 90, 40);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Vehicle - Extensible base class for farm vehicles (Wheelbarrow, MiniTractor, and Truck ready).
 * Supports A* path calculation via NavigationGrid, purchase vs rental tracking,
 * designated parking spot tracking, cargo meshes, and driver sync.
 */
export class Vehicle {
  public readonly id: string;
  public readonly type: VehicleType;
  public readonly name: string;
  public readonly capacity: number;
  public readonly group: THREE.Group;
  public readonly hitMesh: THREE.Mesh;

  public isRented: boolean;
  public dailyRent: number;
  public rentedAtDay = 1;
  public impounded = false;
  public parkPosition: THREE.Vector3;
  public parkRotationY: number;
  public driverId: string | null = null;
  public assignedDriverId: string | null = null;
  public parkSlotIndex: number | null = null;
  public paintColor: string;
  public cargo: Record<CropType, number> = {
    wheat: 0,
    corn: 0,
    carrot: 0,
    tomato: 0,
    potato: 0,
  };
  public truckCargo: Record<TruckCargoKey, number> = {
    wheat: 0,
    corn: 0,
    carrot: 0,
    tomato: 0,
    potato: 0,
    eggs: 0,
    milk: 0,
    flour: 0,
    bread: 0,
    cheese: 0,
    pangasius: 0,
    carp: 0,
  };
  public pendingLoadOrder: Record<TruckCargoKey, number> = {
    wheat: 0,
    corn: 0,
    carrot: 0,
    tomato: 0,
    potato: 0,
    eggs: 0,
    milk: 0,
    flour: 0,
    bread: 0,
    cheese: 0,
    pangasius: 0,
    carp: 0,
  };

  protected wheelMeshes: THREE.Object3D[] = [];
  protected cargoVisuals: THREE.Group;
  protected highlightRing: THREE.Mesh;
  protected impoundSprite: THREE.Sprite;

  constructor(config: VehicleConfig) {
    this.id = config.id;
    this.type = config.type;
    this.name = config.name;
    this.capacity = config.capacity;
    this.isRented = Boolean(config.isRented);
    this.dailyRent = config.dailyRent ?? 0;
    this.paintColor = config.paintColor ?? '#2563eb';
    this.parkPosition = config.position.clone();
    this.parkRotationY = config.rotationY ?? 0;

    this.group = new THREE.Group();
    this.group.position.copy(config.position);
    if (config.rotationY) {
      this.group.rotation.y = config.rotationY;
    }

    const ringInner =
      config.type === 'truck'
        ? 2.15
        : config.type === 'tractor'
          ? 1.15
          : config.type === 'tiller'
            ? 0.88
            : 0.78;
    const ringGeo = new THREE.RingGeometry(ringInner, ringInner + 0.22, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.highlightRing = new THREE.Mesh(ringGeo, ringMat);
    this.highlightRing.position.y = 0.05;
    this.group.add(this.highlightRing);

    this.cargoVisuals = new THREE.Group();
    this.group.add(this.cargoVisuals);

    const hitGeo =
      config.type === 'truck'
        ? new THREE.BoxGeometry(2.35, 2.3, 4.7)
        : config.type === 'tractor'
          ? new THREE.BoxGeometry(2.1, 1.9, 2.7)
          : config.type === 'tiller'
            ? new THREE.BoxGeometry(1.55, 1.45, 2.05)
            : new THREE.BoxGeometry(1.4, 1.2, 1.8);
    this.hitMesh = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
    this.hitMesh.position.y =
      config.type === 'truck'
        ? 1.15
        : config.type === 'tractor'
          ? 0.95
          : config.type === 'tiller'
            ? 0.72
            : 0.6;
    this.hitMesh.userData = { entityType: 'vehicle', entity: this };
    this.group.add(this.hitMesh);

    this.impoundSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createImpoundBadgeTexture(),
        transparent: true,
        depthTest: false,
      }),
    );
    this.impoundSprite.scale.set(1.75, 0.74, 1);
    this.impoundSprite.position.set(
      0,
      config.type === 'truck'
        ? 2.85
        : config.type === 'tractor'
          ? 2.35
          : config.type === 'tiller'
            ? 2.05
            : 1.75,
      0,
    );
    this.impoundSprite.visible = false;
    this.group.add(this.impoundSprite);
  }

  public computeAStarPath(
    grid: NavigationGrid | null,
    from: THREE.Vector3,
    to: THREE.Vector3,
  ): THREE.Vector3[] {
    if (!grid) return [to.clone()];
    if (this.type === 'truck') {
      return grid.findTruckPath(from, to);
    }
    return grid.findPath(from, to);
  }

  public getTotalCargo(): number {
    if (this.type === 'truck') {
      let sum = 0;
      for (const item of TRUCK_CARGO_ITEMS) {
        sum += this.truckCargo[item.key] ?? 0;
      }
      return sum;
    }
    return Object.values(this.cargo).reduce((sum, amount) => sum + amount, 0);
  }

  public isFull(): boolean {
    return this.getTotalCargo() >= this.capacity;
  }

  public canLoad(): boolean {
    return this.getTotalCargo() < this.capacity;
  }

  public loadCrop(cropType: CropType, count = 1): number {
    let loaded = 0;
    for (let i = 0; i < count; i++) {
      if (!this.canLoad()) break;
      this.cargo[cropType] += 1;
      loaded += 1;
    }
    if (loaded > 0) this.rebuildCargoMeshes();
    return loaded;
  }

  public unloadAll(): Record<CropType, number> {
    const out = { ...this.cargo };
    for (const crop of Object.keys(this.cargo) as CropType[]) this.cargo[crop] = 0;
    this.rebuildCargoMeshes();
    return out;
  }

  public setHovered(hovered: boolean): void {
    const mat = this.highlightRing.material as THREE.MeshBasicMaterial;
    mat.opacity = hovered ? 0.78 : 0;
  }

  public spinWheels(distanceMoved: number): void {
    const angle =
      distanceMoved *
      (this.type === 'truck'
        ? 1.8
        : this.type === 'tractor'
          ? 2.1
          : this.type === 'tiller'
            ? 2.5
            : 2.8);
    for (const w of this.wheelMeshes) {
      w.rotation.x += angle;
    }
  }

  public syncToDriver(driverPos: THREE.Vector3, driverYaw: number, deltaDistance = 0): void {
    const forwardX = Math.sin(driverYaw);
    const forwardZ = Math.cos(driverYaw);
    const offset =
      this.type === 'truck'
        ? -0.95
        : this.type === 'tractor'
          ? 1.15
          : this.type === 'tiller'
            ? 0.98
            : 0.92;
    this.group.position.set(
      driverPos.x + forwardX * offset,
      0,
      driverPos.z + forwardZ * offset,
    );
    this.group.rotation.y = driverYaw;
    if (deltaDistance > 0) {
      this.spinWheels(deltaDistance);
    }
  }

  public parkAtDesignatedSpot(): void {
    this.group.position.copy(this.parkPosition);
    this.group.rotation.y = this.parkRotationY;
  }

  public setImpounded(impounded: boolean, impoundSpot?: THREE.Vector3): void {
    this.impounded = impounded;
    this.impoundSprite.visible = impounded;
    if (impounded && impoundSpot) {
      this.group.position.copy(impoundSpot);
      this.group.rotation.y = 0;
    } else if (!impounded && !this.driverId) {
      this.parkAtDesignatedSpot();
    }
  }

  protected rebuildCargoMeshes(): void {
    while (this.cargoVisuals.children.length > 0) {
      this.cargoVisuals.remove(this.cargoVisuals.children[0]);
    }

    if (this.getTotalCargo() === 0) return;

    const wheatMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.74 });
    const cornMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const huskMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.85 });

    let slot = 0;
    const baseY = this.type === 'tractor' ? 1.18 : this.type === 'tiller' ? 0.84 : 0.72;
    const baseZ = this.type === 'tractor' ? -0.9 : this.type === 'tiller' ? -0.22 : 0.25;
    const addSlotMesh = (type: CropType, idx: number) => {
      const cappedIdx = Math.min(idx, 11);
      const layer = Math.floor(cappedIdx / 4);
      const inLayer = cappedIdx % 4;
      const row = Math.floor(inLayer / 2);
      const col = inLayer % 2;
      const offsetX = (col - 0.5) * 0.24;
      const offsetZ = baseZ - row * 0.22;
      const offsetY = baseY + layer * 0.16;

      if (type === 'wheat') {
        const sheaf = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.42, 7), wheatMat);
        sheaf.rotation.z = Math.PI / 2;
        sheaf.position.set(offsetX, offsetY, offsetZ);
        sheaf.castShadow = true;
        this.cargoVisuals.add(sheaf);
      } else if (type === 'corn') {
        const cobGroup = new THREE.Group();
        cobGroup.position.set(offsetX, offsetY, offsetZ);
        cobGroup.rotation.x = 0.25;
        const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.34, 7), cornMat);
        cob.rotation.z = Math.PI / 2;
        cob.castShadow = true;
        const husk = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.14, 6), huskMat);
        husk.rotation.z = -Math.PI / 2;
        husk.position.x = -0.18;
        cobGroup.add(cob, husk);
        this.cargoVisuals.add(cobGroup);
      } else {
        const colors: Record<'carrot' | 'tomato' | 'potato', number> = {
          carrot: 0xf97316,
          tomato: 0xdc2626,
          potato: 0xa16207,
        };
        const produce = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 6, 5),
          new THREE.MeshStandardMaterial({ color: colors[type], roughness: 0.7 }),
        );
        produce.scale.set(type === 'carrot' ? 0.7 : 1, type === 'carrot' ? 1.5 : 0.8, 0.8);
        produce.position.set(offsetX, offsetY, offsetZ);
        produce.castShadow = true;
        this.cargoVisuals.add(produce);
      }
    };

    for (const crop of Object.keys(this.cargo) as CropType[]) {
      for (let i = 0; i < this.cargo[crop]; i++) addSlotMesh(crop, slot++);
    }
  }

  public serialize(): SavedVehicleData {
    return {
      id: this.id,
      type: this.type,
      isRented: this.isRented,
      dailyRent: this.dailyRent,
      paintColor: this.type === 'truck' || this.type === 'motorbike' ? this.paintColor : undefined,
      x: Number(this.group.position.x.toFixed(3)),
      z: Number(this.group.position.z.toFixed(3)),
      rotationY: Number(this.group.rotation.y.toFixed(3)),
      parkX: Number(this.parkPosition.x.toFixed(3)),
      parkZ: Number(this.parkPosition.z.toFixed(3)),
      parkRotationY: Number(this.parkRotationY.toFixed(3)),
      cargoWheat: this.cargo.wheat,
      cargoCorn: this.cargo.corn,
      cropCargo: { ...this.cargo },
      truckCargo: this.type === 'truck' ? { ...this.truckCargo } : undefined,
      pendingLoadOrder: this.type === 'truck' ? { ...this.pendingLoadOrder } : undefined,
      rentedAtDay: this.isRented ? this.rentedAtDay : undefined,
      impounded: this.impounded,
      assignedDriverId: this.type === 'truck' ? this.assignedDriverId : undefined,
      parkSlotIndex:
        this.type === 'truck' || this.type === 'motorbike' ? this.parkSlotIndex : undefined,
    };
  }

  public restoreCargo(
    wheat: number,
    corn: number,
    cargo?: Partial<Record<CropType, number>>,
  ): void {
    this.cargo.wheat = Math.max(0, wheat);
    this.cargo.corn = Math.max(0, corn);
    for (const crop of ['carrot', 'tomato', 'potato'] as const) {
      this.cargo[crop] = Math.max(0, Math.floor(cargo?.[crop] ?? 0));
    }
    this.rebuildCargoMeshes();
  }
}

/**
 * Wheelbarrow (Xe cút kít) - Capacity 5 crops.
 */
export class Wheelbarrow extends Vehicle {
  constructor(
    id: string,
    position: THREE.Vector3,
    rotationY = 0,
    isRented = false,
    dailyRent = 0,
  ) {
    super({
      id,
      type: 'wheelbarrow',
      name: isRented ? 'Xe Cút Kít (Thuê)' : 'Xe Cút Kít',
      capacity: 5,
      position,
      rotationY,
      isRented,
      dailyRent,
    });
    this.buildWheelbarrowMesh();
  }

  private buildWheelbarrowMesh(): void {
    const trayMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.42, metalness: 0.55 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.8, metalness: 0.05 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9, metalness: 0.05 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.3, metalness: 0.85 });

    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0, 0.24, 0.56);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 10), rimMat);
    hub.rotation.z = Math.PI / 2;
    wheelGroup.add(tire, hub);
    this.wheelMeshes.push(wheelGroup);
    this.group.add(wheelGroup);

    [-0.24, 0.24].forEach((sideX) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.45, 8), frameMat);
      rail.rotation.x = Math.PI / 2 - 0.16;
      rail.position.set(sideX, 0.46, -0.05);
      rail.castShadow = true;
      this.group.add(rail);

      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.24, 8), gripMat);
      grip.rotation.x = Math.PI / 2 - 0.16;
      grip.position.set(sideX, 0.58, -0.68);
      this.group.add(grip);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.42, 6), frameMat);
      leg.position.set(sideX, 0.21, -0.32);
      leg.rotation.x = -0.18;
      leg.castShadow = true;
      this.group.add(leg);
    });

    const trayBottom = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.72), trayMat);
    trayBottom.position.set(0, 0.46, 0.12);
    trayBottom.castShadow = true;
    trayBottom.receiveShadow = true;
    this.group.add(trayBottom);

    const wallFront = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.06), trayMat);
    wallFront.position.set(0, 0.61, 0.49);
    wallFront.rotation.x = 0.26;
    wallFront.castShadow = true;
    this.group.add(wallFront);

    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.28, 0.06), trayMat);
    wallBack.position.set(0, 0.58, -0.23);
    wallBack.rotation.x = -0.15;
    wallBack.castShadow = true;
    this.group.add(wallBack);

    [-0.33, 0.33].forEach((wx, idx) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.78), trayMat);
      sideWall.position.set(wx, 0.6, 0.13);
      sideWall.rotation.z = idx === 0 ? 0.2 : -0.2;
      sideWall.castShadow = true;
      this.group.add(sideWall);
    });
  }
}

/**
 * MiniTractor (Máy cày mini) - Capacity 12 crops & plows/plants 3 FarmPlots simultaneously in one pass.
 */
export class MiniTractor extends Vehicle {
  constructor(
    id: string,
    position: THREE.Vector3,
    rotationY = 0,
    isRented = false,
    dailyRent = 0,
  ) {
    super({
      id,
      type: 'tractor',
      name: isRented ? 'Máy Cày Mini (Thuê)' : 'Máy Cày Mini',
      capacity: 12,
      position,
      rotationY,
      isRented,
      dailyRent,
    });
    this.buildTractorMesh();
  }

  private buildTractorMesh(): void {
    const bodyRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.35 });
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.6 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9, metalness: 0.05 });
    const rimYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.45 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.8 });

    // Chassis spine
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.25, 1.85), chassisMat);
    chassis.position.set(0, 0.45, 0.05);
    chassis.castShadow = true;
    this.group.add(chassis);

    // Engine hood (+Z front)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.62, 1.05), bodyRedMat);
    hood.position.set(0, 0.86, 0.42);
    hood.castShadow = true;
    this.group.add(hood);

    // Front grille + headlights
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.06), chassisMat);
    grille.position.set(0, 0.84, 0.96);
    this.group.add(grille);

    [-0.28, 0.28].forEach((hx) => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 8), rimYellowMat);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(hx, 0.92, 0.97);
      this.group.add(lamp);
    });

    // Exhaust stack
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.65, 8), steelMat);
    exhaust.position.set(0.24, 1.38, 0.55);
    exhaust.castShadow = true;
    this.group.add(exhaust);

    // Driver seat & steering wheel
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.42), chassisMat);
    seat.position.set(0, 0.86, -0.35);
    const steeringCol = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.48, 6), chassisMat);
    steeringCol.position.set(0, 1.12, -0.02);
    steeringCol.rotation.x = -0.35;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 6, 12), chassisMat);
    wheel.position.set(0, 1.32, -0.1);
    wheel.rotation.x = Math.PI / 3;
    this.group.add(seat, steeringCol, wheel);

    // Rear 3-prong plow & seeder bar
    const plowBar = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 0.14), steelMat);
    plowBar.position.set(0, 0.34, -1.08);
    plowBar.castShadow = true;
    this.group.add(plowBar);
    [-0.55, 0, 0.55].forEach((px) => {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 4), bodyRedMat);
      blade.position.set(px, 0.18, -1.12);
      blade.rotation.x = Math.PI;
      blade.castShadow = true;
      this.group.add(blade);
    });

    // Big rear wheels + smaller front wheels
    const addWheel = (wx: number, wy: number, wz: number, radius: number, width: number) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 14), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, width + 0.02, 10), rimYellowMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim);
      this.wheelMeshes.push(wg);
      this.group.add(wg);
    };

    addWheel(-0.62, 0.44, -0.45, 0.44, 0.24);
    addWheel(0.62, 0.44, -0.45, 0.44, 0.24);
    addWheel(-0.52, 0.28, 0.65, 0.28, 0.16);
    addWheel(0.52, 0.28, 0.65, 0.28, 0.16);
  }
}

/**
 * HandTiller (Máy xới đất cầm tay) - Capacity 8 crops & 2x faster soil preparation/planting/harvesting.
 */
export class HandTiller extends Vehicle {
  constructor(
    id: string,
    position: THREE.Vector3,
    rotationY = 0,
    isRented = false,
    dailyRent = 0,
  ) {
    super({
      id,
      type: 'tiller',
      name: isRented ? 'Máy Xới Đất (Thuê)' : 'Máy Xới Đất',
      capacity: 8,
      position,
      rotationY,
      isRented,
      dailyRent,
    });
    this.buildTillerMesh();
  }

  private buildTillerMesh(): void {
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4, metalness: 0.3 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.65 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9, metalness: 0.05 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.8 });

    // Central engine housing
    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.62), orangeMat);
    engineBlock.position.set(0, 0.56, 0.12);
    engineBlock.castShadow = true;
    this.group.add(engineBlock);

    const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.32), frameMat);
    fuelTank.position.set(0, 0.8, 0.08);
    fuelTank.castShadow = true;
    this.group.add(fuelTank);

    // Front rotary tiller guard + spinning blades
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.38), orangeMat);
    guard.position.set(0, 0.38, 0.58);
    guard.castShadow = true;
    this.group.add(guard);

    const bladeDrum = new THREE.Group();
    bladeDrum.position.set(0, 0.22, 0.58);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.88, 8), steelMat);
    axle.rotation.z = Math.PI / 2;
    bladeDrum.add(axle);
    [-0.32, -0.11, 0.11, 0.32].forEach((bx) => {
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.06), steelMat);
        blade.position.x = bx;
        blade.rotation.x = (b * Math.PI) / 4;
        bladeDrum.add(blade);
      }
    });
    this.wheelMeshes.push(bladeDrum);
    this.group.add(bladeDrum);

    // Two side drive wheels
    [-0.36, 0.36].forEach((wx) => {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.26, 0.02);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 12), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 8), orangeMat);
      hub.rotation.z = Math.PI / 2;
      wg.add(tire, hub);
      this.wheelMeshes.push(wg);
      this.group.add(wg);
    });

    // Rear handlebar arms + crossgrip + small cargo basket rack
    [-0.24, 0.24].forEach((hx) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.02, 8), frameMat);
      arm.position.set(hx, 0.78, -0.45);
      arm.rotation.x = Math.PI / 2 - 0.42;
      arm.castShadow = true;
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.22, 8), gripMat);
      grip.position.set(hx, 0.98, -0.88);
      grip.rotation.x = Math.PI / 2 - 0.42;
      this.group.add(arm, grip);
    });

    const cargoRack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.46), frameMat);
    cargoRack.position.set(0, 0.72, -0.22);
    cargoRack.castShadow = true;
    this.group.add(cargoRack);
  }
}

export class Motorbike extends Vehicle {
  constructor(
    id: string,
    position: THREE.Vector3,
    rotationY = Math.PI,
    isRented = false,
    dailyRent = 0,
    paintColor = '#0d9488',
  ) {
    super({
      id,
      type: 'motorbike',
      name: isRented ? 'Xe máy (Thuê)' : 'Xe máy',
      capacity: 0,
      position,
      rotationY,
      isRented,
      dailyRent: isRented ? (dailyRent || 20) : 0,
      paintColor,
    });
    this.highlightRing.geometry.dispose();
    this.highlightRing.geometry = new THREE.RingGeometry(0.62, 0.78, 24);
    this.highlightRing.geometry.rotateX(-Math.PI / 2);

    this.hitMesh.geometry.dispose();
    this.hitMesh.geometry = new THREE.BoxGeometry(0.95, 1.35, 1.85);
    this.hitMesh.position.y = 0.68;

    this.buildMotorbikeMesh();
  }

  private buildMotorbikeMesh(): void {
    const bodyPaintMat = new THREE.MeshStandardMaterial({
      color: this.paintColor,
      roughness: 0.34,
      metalness: 0.28,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.45,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.2,
      metalness: 0.85,
    });
    const seatMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.82,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.88,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfef08a,
      emissiveIntensity: 0.6,
      roughness: 0.25,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });

    const makeWheel = (zPos: number) => {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(0, 0.26, zPos);

      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.065, 10, 18), tireMat);
      tire.rotation.y = Math.PI / 2;
      tire.castShadow = true;

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), chromeMat);
      hub.rotation.z = Math.PI / 2;

      const spokeA = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.03), chromeMat);
      const spokeB = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.34), chromeMat);
      wheelGroup.add(tire, hub, spokeA, spokeB);

      this.group.add(wheelGroup);
      this.wheelMeshes.push(wheelGroup);
    };
    makeWheel(0.54);
    makeWheel(-0.54);

    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.38), frameMat);
    engineBlock.position.set(0, 0.32, -0.02);
    engineBlock.castShadow = true;

    const spineFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.96), frameMat);
    spineFrame.position.set(0, 0.44, 0.02);
    spineFrame.castShadow = true;

    const swingarm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.5), frameMat);
    swingarm.position.set(0, 0.3, -0.32);

    const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.62, 10), chromeMat);
    exhaustPipe.rotation.x = Math.PI / 2 - 0.12;
    exhaustPipe.position.set(0.16, 0.28, -0.34);
    exhaustPipe.castShadow = true;

    const rearFairing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.56), bodyPaintMat);
    rearFairing.position.set(0, 0.56, -0.32);
    rearFairing.castShadow = true;

    const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.32), bodyPaintMat);
    fuelTank.position.set(0, 0.63, 0.16);
    fuelTank.rotation.x = 0.14;
    fuelTank.castShadow = true;

    const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.16), bodyPaintMat);
    frontShield.position.set(0, 0.64, 0.42);
    frontShield.rotation.x = -0.22;
    frontShield.castShadow = true;

    const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.3), bodyPaintMat);
    frontFender.position.set(0, 0.47, 0.55);
    frontFender.rotation.x = 0.18;

    const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.26), frameMat);
    rearFender.position.set(0, 0.52, -0.62);
    rearFender.rotation.x = -0.25;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.58), seatMat);
    seat.position.set(0, 0.68, -0.16);
    seat.castShadow = true;

    [-0.09, 0.09].forEach((fx) => {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.58, 8), chromeMat);
      fork.position.set(fx, 0.52, 0.47);
      fork.rotation.x = -0.24;
      this.group.add(fork);
    });

    const steerNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.28, 8), frameMat);
    steerNeck.position.set(0, 0.84, 0.39);
    steerNeck.rotation.x = -0.22;

    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), chromeMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 0.94, 0.36);

    [-0.27, 0.27].forEach((gx) => {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.11, 8), seatMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(gx, 0.94, 0.36);

      const mirrorStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 6), frameMat);
      mirrorStem.position.set(gx * 0.82, 1.01, 0.36);
      const mirrorHead = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.03), chromeMat);
      mirrorHead.position.set(gx * 0.85, 1.08, 0.35);
      this.group.add(grip, mirrorStem, mirrorHead);
    });

    const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 12), headlightMat);
    headlight.rotation.x = Math.PI / 2;
    headlight.position.set(0, 0.82, 0.47);

    const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.05), taillightMat);
    taillight.position.set(0, 0.62, -0.62);

    this.group.add(
      engineBlock,
      spineFrame,
      swingarm,
      exhaustPipe,
      rearFairing,
      fuelTank,
      frontShield,
      frontFender,
      rearFender,
      seat,
      steerNeck,
      handlebar,
      headlight,
      taillight,
    );
  }

  public override syncToDriver(driverPos: THREE.Vector3, driverYaw: number, stepDist: number): void {
    const forwardX = Math.sin(driverYaw);
    const forwardZ = Math.cos(driverYaw);
    const offset = 0.14;
    this.group.position.set(
      driverPos.x + forwardX * offset,
      0,
      driverPos.z + forwardZ * offset,
    );
    this.group.rotation.y = driverYaw;

    for (const wheel of this.wheelMeshes) {
      wheel.rotation.x += stepDist * 3.8;
    }
  }
}

/**
 * Truck (Xe tải chở hàng) - Supports 3 payload tiers:
 * - light (20 hàng): standard cargo flatbed
 * - medium (30 hàng): stretched blue flatbed
 * - heavy (40 hàng): crimson 6-wheel heavy container truck
 * Asphalt-only A* navigation, customizable cab paint (when owned), and 3D stacked crate visuals.
 */
export class Truck extends Vehicle {
  public readonly truckTier: TruckTier;
  public assignedLane: 0 | 1 | 2 = 0;
  public assignedContractId: string | null = null;
  public truckState: TruckLogisticsState = 'IDLE';
  public targetDestination: TruckTargetDestination | null = null;
  public unloadTimer = 0;
  public loadingTimer = 0;
  public pendingReturnAfterTrip = false;
  public stuckTimer = 0;
  public stuckRecalcCount = 0;
  public stuckCheckPos: THREE.Vector3 | null = null;
  private cabPaintMat!: THREE.MeshStandardMaterial;

  constructor(
    id: string,
    position: THREE.Vector3,
    rotationY = 0,
    isRented = false,
    dailyRent?: number,
    paintColor?: string,
    truckTier: TruckTier = 'light',
  ) {
    const tierCfg = TRUCK_TIER_CONFIG[truckTier] ?? TRUCK_TIER_CONFIG.light;
    super({
      id,
      type: 'truck',
      name: isRented ? `${tierCfg.label} (Thuê)` : tierCfg.label,
      capacity: tierCfg.capacity,
      position,
      rotationY,
      isRented,
      dailyRent: dailyRent ?? (isRented ? tierCfg.rentDaily : 0),
      paintColor: paintColor ?? tierCfg.defaultPaint,
    });
    this.truckTier = truckTier;
    if (truckTier === 'medium') {
      this.hitMesh.geometry.dispose();
      this.hitMesh.geometry = new THREE.BoxGeometry(2.4, 2.4, 5.5);
    } else if (truckTier === 'heavy') {
      this.hitMesh.geometry.dispose();
      this.hitMesh.geometry = new THREE.BoxGeometry(2.55, 2.75, 6.2);
    } else if (truckTier === 'mega') {
      this.hitMesh.geometry.dispose();
      this.hitMesh.geometry = new THREE.BoxGeometry(2.65, 2.95, 6.9);
    }
    this.buildTruckMesh();
  }

  public override serialize(): SavedVehicleData {
    return {
      ...super.serialize(),
      truckTier: this.truckTier,
      assignedLane: this.assignedLane,
      assignedContractId: this.assignedContractId,
      truckState: this.truckState,
      targetDestination: this.targetDestination,
      unloadTimer: Number(this.unloadTimer.toFixed(2)),
      loadingTimer: Number(this.loadingTimer.toFixed(2)),
      pendingReturnAfterTrip: this.pendingReturnAfterTrip || undefined,
    };
  }

  public resetWatchdog(): void {
    this.stuckTimer = 0;
    this.stuckRecalcCount = 0;
    this.stuckCheckPos = this.group.position.clone();
  }

  public setPaintColor(hex: string): void {
    this.paintColor = hex;
    if (this.cabPaintMat) {
      this.cabPaintMat.color.set(hex);
    }
  }

  public isAtLoadingBay(): boolean {
    const dx = Math.abs(this.group.position.x - BARN_LOADING_BAY.x);
    const dz = Math.abs(this.group.position.z - BARN_LOADING_BAY.z);
    return dx <= BARN_LOADING_BAY.width * 0.5 + 1.8 && dz <= BARN_LOADING_BAY.depth * 0.5 + 1.8;
  }

  public isAtUnloadingZone(): boolean {
    return this.isAtDeliveryZone('supermarket');
  }

  public isAtDeliveryZone(targetArea: EastTownDeliveryArea): boolean {
    const bay = getEastTownDeliveryBay(targetArea);
    const dx = Math.abs(this.group.position.x - bay.x);
    const dz = Math.abs(this.group.position.z - bay.z);
    return dx <= bay.width * 0.5 + 1.8 && dz <= bay.depth * 0.5 + 1.8;
  }

  public getDetectedDeliveryArea(): EastTownDeliveryArea | null {
    const areas: EastTownDeliveryArea[] = [
      'supermarket',
      'residential_area',
      'fine_dining',
      'grand_hotel',
      'seafood_plant',
    ];
    for (const area of areas) {
      if (this.isAtDeliveryZone(area)) return area;
    }
    return null;
  }

  public getPendingLoadTotal(): number {
    let sum = 0;
    for (const item of TRUCK_CARGO_ITEMS) {
      sum += this.pendingLoadOrder[item.key] ?? 0;
    }
    return sum;
  }

  public getRemainingCapacity(): number {
    return Math.max(0, this.capacity - this.getTotalCargo() - this.getPendingLoadTotal());
  }

  public queueLoadOrder(order: Partial<Record<TruckCargoKey, number>>): number {
    let added = 0;
    for (const item of TRUCK_CARGO_ITEMS) {
      const req = Math.max(0, Math.floor(order[item.key] ?? 0));
      if (req <= 0) continue;
      const room = this.getRemainingCapacity();
      const allow = Math.min(req, room);
      if (allow > 0) {
        this.pendingLoadOrder[item.key] = (this.pendingLoadOrder[item.key] ?? 0) + allow;
        added += allow;
      }
    }
    return added;
  }

  public hasPendingLoadOrder(): boolean {
    return this.getPendingLoadTotal() > 0;
  }

  public clearPendingItem(item: TruckCargoKey): void {
    this.pendingLoadOrder[item] = 0;
  }

  public clearAllPendingLoadOrder(): void {
    for (const def of TRUCK_CARGO_ITEMS) {
      this.pendingLoadOrder[def.key] = 0;
    }
  }

  public claimPendingBatch(maxQty = 3): { item: TruckCargoKey; qty: number } | null {
    for (const def of TRUCK_CARGO_ITEMS) {
      const rem = this.pendingLoadOrder[def.key] ?? 0;
      if (rem > 0) {
        const take = Math.min(rem, maxQty);
        this.pendingLoadOrder[def.key] = rem - take;
        return { item: def.key, qty: take };
      }
    }
    return null;
  }

  public refundPendingBatch(item: TruckCargoKey, qty: number): void {
    this.pendingLoadOrder[item] = (this.pendingLoadOrder[item] ?? 0) + Math.max(0, qty);
  }

  public loadTruckItem(item: TruckCargoKey, qty: number): number {
    const room = Math.max(0, this.capacity - this.getTotalCargo());
    const actual = Math.min(room, Math.max(0, Math.floor(qty)));
    if (actual <= 0) return 0;
    this.truckCargo[item] = (this.truckCargo[item] ?? 0) + actual;
    this.rebuildCargoMeshes();
    return actual;
  }

  public unloadTruckItem(item: TruckCargoKey, qty: number): number {
    const cur = this.truckCargo[item] ?? 0;
    const actual = Math.min(cur, Math.max(0, Math.floor(qty)));
    if (actual <= 0) return 0;
    this.truckCargo[item] = cur - actual;
    this.rebuildCargoMeshes();
    return actual;
  }

  public unloadAllTruckCargo(): Record<TruckCargoKey, number> {
    const snapshot = { ...this.truckCargo };
    for (const def of TRUCK_CARGO_ITEMS) {
      this.truckCargo[def.key] = 0;
    }
    this.rebuildCargoMeshes();
    return snapshot;
  }

  public restoreTruckState(
    truckCargo?: Partial<Record<TruckCargoKey, number>>,
    pendingLoadOrder?: Partial<Record<TruckCargoKey, number>>,
    paintColor?: string,
    assignedLane?: 0 | 1 | 2,
    assignedContractId?: string | null,
    truckState?: TruckLogisticsState,
    targetDestination?: TruckTargetDestination | null,
    unloadTimer?: number,
    loadingTimer?: number,
    pendingReturnAfterTrip?: boolean,
    assignedDriverId?: string | null,
    parkSlotIndex?: number | null,
  ): void {
    if (paintColor) {
      this.setPaintColor(paintColor);
    }
    this.assignedLane = assignedLane === 2 ? 2 : assignedLane === 1 ? 1 : 0;
    this.assignedContractId = assignedContractId ?? null;
    this.assignedDriverId = assignedDriverId ?? null;
    this.parkSlotIndex =
      typeof parkSlotIndex === 'number' && Number.isFinite(parkSlotIndex) ? parkSlotIndex : null;
    for (const def of TRUCK_CARGO_ITEMS) {
      this.truckCargo[def.key] = Math.max(0, Math.floor(truckCargo?.[def.key] ?? 0));
      this.pendingLoadOrder[def.key] = Math.max(0, Math.floor(pendingLoadOrder?.[def.key] ?? 0));
    }
    this.truckState = truckState ?? (this.getPendingLoadTotal() > 0 ? 'LOADING' : 'IDLE');
    this.targetDestination = targetDestination ?? null;
    this.unloadTimer = Math.min(6.0, Math.max(0, unloadTimer ?? 0));
    this.loadingTimer = Math.max(0, loadingTimer ?? 0);
    this.pendingReturnAfterTrip = Boolean(pendingReturnAfterTrip && this.isRented);
    this.resetWatchdog();
    this.rebuildCargoMeshes();
  }

  protected override rebuildCargoMeshes(): void {
    while (this.cargoVisuals.children.length > 0) {
      this.cargoVisuals.remove(this.cargoVisuals.children[0]);
    }
    if (this.getTotalCargo() <= 0) return;

    const colorMap: Record<TruckCargoKey, number> = {
      wheat: 0xeab308,
      corn: 0xfacc15,
      carrot: 0xf97316,
      tomato: 0xdc2626,
      potato: 0xa16207,
      eggs: 0xf8fafc,
      milk: 0x38bdf8,
      flour: 0xe2e8f0,
      bread: 0xd97706,
      cheese: 0xf59e0b,
      pangasius: 0x0284c7,
      carp: 0xea580c,
    };
    const woodStrapMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });

    const rowsPerLayer =
      this.truckTier === 'mega'
        ? 8
        : this.truckTier === 'heavy'
          ? 7
          : this.truckTier === 'medium'
            ? 6
            : 5;
    const perLayer = rowsPerLayer * 2;
    const rowSpacing =
      this.truckTier === 'mega'
        ? 0.54
        : this.truckTier === 'heavy'
          ? 0.52
          : this.truckTier === 'medium'
            ? 0.53
            : 0.52;
    const startZ =
      this.truckTier === 'mega'
        ? 0.2
        : this.truckTier === 'heavy'
          ? 0.16
          : this.truckTier === 'medium'
            ? 0.1
            : 0.05;

    let idx = 0;
    for (const def of TRUCK_CARGO_ITEMS) {
      const count = this.truckCargo[def.key] ?? 0;
      const crateMat = new THREE.MeshStandardMaterial({
        color: colorMap[def.key],
        roughness: 0.62,
        metalness: def.key === 'milk' ? 0.35 : 0.06,
      });
      for (let i = 0; i < count && idx < this.capacity; i++) {
        const layer = Math.floor(idx / perLayer);
        const inLayer = idx % perLayer;
        const row = Math.floor(inLayer / 2);
        const col = inLayer % 2;

        const px = (col - 0.5) * 0.72;
        const py = 1.06 + layer * 0.42;
        const pz = startZ - row * rowSpacing;

        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.36, 0.43), crateMat);
        crate.position.set(px, py, pz);
        crate.castShadow = true;
        crate.receiveShadow = true;
        this.cargoVisuals.add(crate);

        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.055, 0.45), woodStrapMat);
        strap.position.set(px, py + 0.04, pz);
        this.cargoVisuals.add(strap);

        idx++;
      }
    }
  }

  private buildTruckMesh(): void {
    this.cabPaintMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.paintColor),
      roughness: 0.36,
      metalness: 0.32,
    });
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.65 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.15,
      metalness: 0.35,
      transparent: true,
      opacity: 0.48,
    });
    const bedWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
    const bedRailMat = new THREE.MeshStandardMaterial({
      color:
        this.truckTier === 'mega'
          ? 0x312e81
          : this.truckTier === 'heavy'
            ? 0x7f1d1d
            : this.truckTier === 'medium'
              ? 0x1d4ed8
              : 0x475569,
      roughness: 0.48,
      metalness: 0.48,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
    const headLightMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfde047,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const tailLightMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });

    const bedLen =
      this.truckTier === 'mega'
        ? 4.65
        : this.truckTier === 'heavy'
          ? 4.05
          : this.truckTier === 'medium'
            ? 3.7
            : 2.75;
    const bedCenterZ = 0.5 - bedLen / 2;
    const rearEdgeZ = 0.5 - bedLen;
    const chassisLen = bedLen + 1.58;
    const chassisCenterZ = 2.02 - chassisLen / 2;
    const bedWidth = this.truckTier === 'mega' ? 2.08 : this.truckTier === 'heavy' ? 1.98 : 1.88;

    // 1. Heavy steel chassis frame
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, chassisLen), chassisMat);
    chassis.position.set(0, 0.46, chassisCenterZ);
    chassis.castShadow = true;
    this.group.add(chassis);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.26, 0.22), chromeMat);
    frontBumper.position.set(0, 0.44, 2.08);
    frontBumper.castShadow = true;
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(bedWidth - 0.02, 0.22, 0.2), chassisMat);
    rearBumper.position.set(0, 0.44, rearEdgeZ - 0.04);
    this.group.add(frontBumper, rearBumper);

    // 2. Sculpted Cab (+Z front)
    const cabLower = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.96, 1.38), this.cabPaintMat);
    cabLower.position.set(0, 1.04, 1.25);
    cabLower.castShadow = true;
    cabLower.receiveShadow = true;
    this.group.add(cabLower);

    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.16, 1.22), this.cabPaintMat);
    cabRoof.position.set(0, 2.18, 1.18);
    cabRoof.castShadow = true;
    this.group.add(cabRoof);

    if (this.truckTier === 'heavy' || this.truckTier === 'mega') {
      const aeroFairing = new THREE.Mesh(
        new THREE.BoxGeometry(1.64, this.truckTier === 'mega' ? 0.44 : 0.34, 0.9),
        this.cabPaintMat,
      );
      aeroFairing.position.set(0, this.truckTier === 'mega' ? 2.45 : 2.4, 1.02);
      aeroFairing.castShadow = true;
      this.group.add(aeroFairing);
    }

    // Cab pillars & semi-transparent windshield so Driver is visible
    [
      [-0.78, 1.82, 1.76],
      [0.78, 1.82, 1.76],
      [-0.78, 1.82, 0.64],
      [0.78, 1.82, 0.64],
    ].forEach(([px, py, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.14), this.cabPaintMat);
      pillar.position.set(px, py, pz);
      this.group.add(pillar);
    });

    const cabBackWall = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.68, 0.12), this.cabPaintMat);
    cabBackWall.position.set(0, 1.82, 0.62);
    this.group.add(cabBackWall);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.62, 0.08), glassMat);
    windshield.position.set(0, 1.82, 1.84);
    this.group.add(windshield);

    // Front radiator grille, headlights & cab mirrors
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.56, 0.08), chromeMat);
    grille.position.set(0, 0.96, 1.96);
    this.group.add(grille);

    [-0.68, 0.68].forEach((lx) => {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.08), headLightMat);
      head.position.set(lx, 0.84, 1.96);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.16), chassisMat);
      mirror.position.set(lx > 0 ? 0.98 : -0.98, 1.66, 1.62);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), tailLightMat);
      tail.position.set(lx, 0.64, rearEdgeZ);
      this.group.add(head, mirror, tail);
    });

    // Vertical chrome exhaust pipes (twin stacks on heavy truck)
    const exhaustRight = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.65, 8), chromeMat);
    exhaustRight.position.set(0.86, 1.58, 0.54);
    exhaustRight.castShadow = true;
    this.group.add(exhaustRight);
    if (this.truckTier === 'heavy' || this.truckTier === 'mega') {
      const exhaustLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 1.65, 8), chromeMat);
      exhaustLeft.position.set(-0.86, 1.58, 0.54);
      exhaustLeft.castShadow = true;
      this.group.add(exhaustLeft);
    }

    // 3. Cargo Bed / Heavy Container (-Z rear)
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(bedWidth, 0.16, bedLen), bedWoodMat);
    bedFloor.position.set(0, 0.78, bedCenterZ);
    bedFloor.castShadow = true;
    bedFloor.receiveShadow = true;
    this.group.add(bedFloor);

    const isContainer = this.truckTier === 'heavy' || this.truckTier === 'mega';
    const wallHeight = this.truckTier === 'mega' ? 1.32 : this.truckTier === 'heavy' ? 1.18 : 0.48;
    const frontHeight = this.truckTier === 'mega' ? 1.42 : this.truckTier === 'heavy' ? 1.28 : 0.74;
    const bedFrontWall = new THREE.Mesh(
      new THREE.BoxGeometry(bedWidth - 0.02, frontHeight, 0.12),
      bedRailMat,
    );
    bedFrontWall.position.set(0, 0.86 + frontHeight / 2, 0.44);
    bedFrontWall.castShadow = true;
    const bedTailgate = new THREE.Mesh(new THREE.BoxGeometry(bedWidth - 0.02, 0.52, 0.1), bedRailMat);
    bedTailgate.position.set(0, 1.1, rearEdgeZ + 0.04);
    bedTailgate.castShadow = true;
    this.group.add(bedFrontWall, bedTailgate);

    const sideX = bedWidth / 2 - 0.04;
    [-sideX, sideX].forEach((sx) => {
      const sideRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, wallHeight, bedLen - 0.04),
        bedRailMat,
      );
      sideRail.position.set(sx, 0.86 + wallHeight / 2, bedCenterZ);
      sideRail.castShadow = true;
      this.group.add(sideRail);

      if (isContainer) {
        const ribCount = this.truckTier === 'mega' ? 6 : 5;
        for (let r = 0; r < ribCount; r++) {
          const rib = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, wallHeight + 0.06, 0.09),
            chromeMat,
          );
          rib.position.set(sx, 0.86 + wallHeight / 2, bedCenterZ - 1.55 + r * 0.76);
          this.group.add(rib);
        }
      }
    });

    if (isContainer) {
      // Top container crossbars leaving cargo crates clearly visible from above
      const barZs = this.truckTier === 'mega' ? [-0.3, -1.5, -2.7, -3.7] : [-0.4, -1.6, -2.8];
      barZs.forEach((rz) => {
        const crossbar = new THREE.Mesh(new THREE.BoxGeometry(bedWidth, 0.08, 0.12), chromeMat);
        crossbar.position.set(0, this.truckTier === 'mega' ? 2.22 : 2.08, rz);
        this.group.add(crossbar);
      });
    }

    // 4. Heavy Truck Wheels (Front 2 + Rear Axles)
    const addTruckWheel = (wx: number, wy: number, wz: number) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 14), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.26, 10), chromeMat);
      hub.rotation.z = Math.PI / 2;
      wg.add(tire, hub);
      this.wheelMeshes.push(wg);
      this.group.add(wg);
    };

    const wheelX = this.truckTier === 'mega' ? 0.88 : 0.84;
    addTruckWheel(-wheelX, 0.38, 1.25);
    addTruckWheel(wheelX, 0.38, 1.25);
    const rearAxle1Z =
      this.truckTier === 'mega'
        ? -1.25
        : this.truckTier === 'heavy'
          ? -1.4
          : this.truckTier === 'medium'
            ? -1.05
            : -0.65;
    const rearAxle2Z = rearEdgeZ + 0.62;
    addTruckWheel(-wheelX, 0.38, rearAxle1Z);
    addTruckWheel(wheelX, 0.38, rearAxle1Z);
    addTruckWheel(-wheelX, 0.38, rearAxle2Z);
    addTruckWheel(wheelX, 0.38, rearAxle2Z);
    if (this.truckTier === 'mega') {
      const midAxleZ = (rearAxle1Z + rearAxle2Z) * 0.5;
      addTruckWheel(-wheelX, 0.38, midAxleZ);
      addTruckWheel(wheelX, 0.38, midAxleZ);
    }
  }
}
