import * as THREE from 'three';
import { NavigationGrid } from './Pathfinder';
import { AgriSupplyOrder, SavedServiceTruckData, ServiceTruckState } from './types';

function mergeSupplyOrders(target: AgriSupplyOrder, add: AgriSupplyOrder): void {
  if (add.wheatSeeds) target.wheatSeeds = (target.wheatSeeds ?? 0) + add.wheatSeeds;
  if (add.cornSeeds) target.cornSeeds = (target.cornSeeds ?? 0) + add.cornSeeds;
  if (add.carrotSeeds) target.carrotSeeds = (target.carrotSeeds ?? 0) + add.carrotSeeds;
  if (add.tomatoSeeds) target.tomatoSeeds = (target.tomatoSeeds ?? 0) + add.tomatoSeeds;
  if (add.potatoSeeds) target.potatoSeeds = (target.potatoSeeds ?? 0) + add.potatoSeeds;
  if (add.fertilizerBags) target.fertilizerBags = (target.fertilizerBags ?? 0) + add.fertilizerBags;
  if (add.wateringCans) target.wateringCans = (target.wateringCans ?? 0) + add.wateringCans;
  if (add.pondCleanTools) target.pondCleanTools = (target.pondCleanTools ?? 0) + add.pondCleanTools;
  if (add.chickenFeedBags) target.chickenFeedBags = (target.chickenFeedBags ?? 0) + add.chickenFeedBags;
  if (add.fishFeedBags) target.fishFeedBags = (target.fishFeedBags ?? 0) + add.fishFeedBags;
  if (add.specialFishFeedBags) {
    target.specialFishFeedBags = (target.specialFishFeedBags ?? 0) + add.specialFishFeedBags;
  }
  if (add.fishMedicineBottles) {
    target.fishMedicineBottles = (target.fishMedicineBottles ?? 0) + add.fishMedicineBottles;
  }
  if (add.strawStored) target.strawStored = (target.strawStored ?? 0) + add.strawStored;
  if (add.pangasiusFry) target.pangasiusFry = (target.pangasiusFry ?? 0) + add.pangasiusFry;
  if (add.carpFry) target.carpFry = (target.carpFry ?? 0) + add.carpFry;
}

export function countSupplyOrderItems(order: AgriSupplyOrder | null | undefined): number {
  if (!order) return 0;
  return (
    (order.wheatSeeds ?? 0) +
    (order.cornSeeds ?? 0) +
    (order.carrotSeeds ?? 0) +
    (order.tomatoSeeds ?? 0) +
    (order.potatoSeeds ?? 0) +
    (order.fertilizerBags ?? 0) +
    (order.wateringCans ?? 0) +
    (order.pondCleanTools ?? 0) +
    (order.chickenFeedBags ?? 0) +
    (order.fishFeedBags ?? 0) +
    (order.specialFishFeedBags ?? 0) +
    (order.fishMedicineBottles ?? 0) +
    (order.strawStored ?? 0) +
    (order.pangasiusFry ?? 0) +
    (order.carpFry ?? 0)
  );
}

/**
 * ServiceDeliveryTruck (Xe Tải Dịch Vụ - Màu Xanh Lá)
 * Parked at the Agri-Center green apron (49.5, -4.6), automatically dispatches
 * along the asphalt highway via A* truck road cells to Barn Loading Bay (12.5, -0.5)
 * whenever wholesale orders >= 10 units are purchased.
 */
export class ServiceDeliveryTruck {
  public readonly group: THREE.Group;
  public readonly parkPos = new THREE.Vector3(49.5, 0, -4.6);
  public readonly parkRotationY = 0; // Faces +Z directly onto the main asphalt highway
  public readonly barnBayPos = new THREE.Vector3(9.2, 0, 1.4);

  public state: ServiceTruckState = 'parked';
  public activeCargo: AgriSupplyOrder | null = null;
  public queuedCargo: AgriSupplyOrder[] = [];

  private path: THREE.Vector3[] = [];
  private pathIndex = 0;
  private waitTimer = 0;
  private driveSpeed = 5.5;
  private cornerSpeed = 3.2;
  private wheelMeshes: THREE.Object3D[] = [];
  private cargoVisuals: THREE.Group;

  constructor() {
    this.group = new THREE.Group();
    this.group.position.copy(this.parkPos);
    this.group.rotation.y = this.parkRotationY;

    this.cargoVisuals = new THREE.Group();
    this.group.add(this.cargoVisuals);

    this.buildServiceTruckMesh();
  }

  private createServiceSignTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 80;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 256, 80);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DỊCH VỤ', 128, 42);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildServiceTruckMesh(): void {
    const greenCabMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.36,
      metalness: 0.28,
    });
    const darkGreenTrimMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.48,
      metalness: 0.2,
    });
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.65 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.15,
      metalness: 0.35,
      transparent: true,
      opacity: 0.52,
    });
    const bedWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
    const bedRailMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.55 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
    const headLightMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfde047,
      emissiveIntensity: 0.4,
      roughness: 0.25,
    });
    const tailLightMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });

    // Chassis & bumpers
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 4.15), chassisMat);
    chassis.position.set(0, 0.46, -0.05);
    chassis.castShadow = true;
    this.group.add(chassis);

    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.26, 0.22), chromeMat);
    frontBumper.position.set(0, 0.44, 2.02);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.22, 0.2), chassisMat);
    rearBumper.position.set(0, 0.44, -2.18);
    this.group.add(frontBumper, rearBumper);

    // Green Cab (+Z front)
    const cabLower = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.96, 1.34), greenCabMat);
    cabLower.position.set(0, 1.04, 1.22);
    cabLower.castShadow = true;
    cabLower.receiveShadow = true;
    this.group.add(cabLower);

    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.16, 1.18), greenCabMat);
    cabRoof.position.set(0, 2.18, 1.15);
    cabRoof.castShadow = true;
    this.group.add(cabRoof);

    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.16, 10), beaconMat);
    beacon.position.set(0, 2.33, 1.22);
    this.group.add(beacon);

    [
      [-0.76, 1.82, 1.72],
      [0.76, 1.82, 1.72],
      [-0.76, 1.82, 0.62],
      [0.76, 1.82, 0.62],
    ].forEach(([px, py, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.14), greenCabMat);
      pillar.position.set(px, py, pz);
      this.group.add(pillar);
    });

    const cabBackWall = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.68, 0.12), greenCabMat);
    cabBackWall.position.set(0, 1.82, 0.6);
    this.group.add(cabBackWall);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.62, 0.08), glassMat);
    windshield.position.set(0, 1.82, 1.8);
    this.group.add(windshield);

    // Driver silhouette inside service cab
    const driverHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.75 }),
    );
    driverHead.position.set(-0.32, 1.78, 1.22);
    const driverCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.22, 0.11, 10),
      darkGreenTrimMat,
    );
    driverCap.position.set(-0.32, 1.94, 1.22);
    this.group.add(driverHead, driverCap);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.54, 0.08), chromeMat);
    grille.position.set(0, 0.96, 1.91);
    this.group.add(grille);

    [-0.66, 0.66].forEach((lx) => {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.08), headLightMat);
      head.position.set(lx, 0.84, 1.91);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.16), chassisMat);
      mirror.position.set(lx > 0 ? 0.96 : -0.96, 1.66, 1.58);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), tailLightMat);
      tail.position.set(lx, 0.64, -2.14);
      this.group.add(head, mirror, tail);
    });

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.6, 8), chromeMat);
    exhaust.position.set(0.84, 1.56, 0.52);
    this.group.add(exhaust);

    // Flatbed with "DỊCH VỤ" side plates
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.16, 2.65), bedWoodMat);
    bedFloor.position.set(0, 0.78, -0.84);
    bedFloor.castShadow = true;
    bedFloor.receiveShadow = true;
    this.group.add(bedFloor);

    const bedFrontWall = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.72, 0.12), bedRailMat);
    bedFrontWall.position.set(0, 1.21, 0.42);
    const bedTailgate = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.5, 0.1), bedRailMat);
    bedTailgate.position.set(0, 1.1, -2.12);
    this.group.add(bedFrontWall, bedTailgate);

    const sideTex = this.createServiceSignTexture();
    const sideSignMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.45 });

    [-0.89, 0.89].forEach((sx) => {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 2.62), darkGreenTrimMat);
      sideRail.position.set(sx, 1.08, -0.84);
      sideRail.castShadow = true;
      this.group.add(sideRail);

      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 1.3), sideSignMat);
      plate.position.set(sx + (sx > 0 ? 0.045 : -0.045), 1.08, -0.84);
      this.group.add(plate);
    });

    // 6 Heavy Wheels
    const addWheel = (wx: number, wy: number, wz: number) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 14), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 10), chromeMat);
      hub.rotation.z = Math.PI / 2;
      wg.add(tire, hub);
      this.wheelMeshes.push(wg);
      this.group.add(wg);
    };

    addWheel(-0.82, 0.38, 1.22);
    addWheel(0.82, 0.38, 1.22);
    addWheel(-0.82, 0.38, -0.62);
    addWheel(0.82, 0.38, -0.62);
    addWheel(-0.82, 0.38, -1.6);
    addWheel(0.82, 0.38, -1.6);
  }

  private rebuildCargoVisuals(): void {
    while (this.cargoVisuals.children.length > 0) {
      this.cargoVisuals.remove(this.cargoVisuals.children[0]);
    }
    const cargo = this.activeCargo;
    if (!cargo) return;

    const palette: Array<{ key: keyof AgriSupplyOrder; color: number }> = [
      { key: 'wheatSeeds', color: 0x22c55e },
      { key: 'cornSeeds', color: 0xfacc15 },
      { key: 'carrotSeeds', color: 0xf97316 },
      { key: 'tomatoSeeds', color: 0xdc2626 },
      { key: 'potatoSeeds', color: 0xa16207 },
      { key: 'fertilizerBags', color: 0x92400e },
      { key: 'wateringCans', color: 0x38bdf8 },
      { key: 'pondCleanTools', color: 0x06b6d4 },
      { key: 'chickenFeedBags', color: 0xf59e0b },
      { key: 'fishFeedBags', color: 0x0284c7 },
      { key: 'specialFishFeedBags', color: 0x14b8a6 },
      { key: 'fishMedicineBottles', color: 0xef4444 },
      { key: 'strawStored', color: 0xeab308 },
    ];
    const crateEntries: number[] = [];
    for (const p of palette) {
      const qty = cargo[p.key] ?? 0;
      const visualBlocks = qty > 0 ? Math.max(1, Math.min(4, Math.ceil(qty / 5))) : 0;
      for (let i = 0; i < visualBlocks; i++) {
        crateEntries.push(p.color);
      }
    }

    const totalFry = (cargo.pangasiusFry ?? 0) + (cargo.carpFry ?? 0);
    let slotOffset = 0;

    if (totalFry > 0) {
      // Render 1..2 translucent cyan oxygenated live-fish tanks (Thùng chứa oxy) with aerator valves
      const tankCount = totalFry >= 15 ? 2 : 1;
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.6 });
      const tankWaterMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.12,
        metalness: 0.25,
        transparent: true,
        opacity: 0.68,
      });
      const oxygenBottleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.78 });
      const fishAccentMat = new THREE.MeshStandardMaterial({
        color: (cargo.carpFry ?? 0) > (cargo.pangasiusFry ?? 0) ? 0xf97316 : 0x0ea5e9,
        roughness: 0.35,
      });

      for (let t = 0; t < tankCount; t++) {
        const tz = -0.25 - t * 1.1;
        const tankGroup = new THREE.Group();
        tankGroup.position.set(0, 1.18, tz);

        const tankShell = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 0.88), tankWaterMat);
        tankShell.castShadow = true;
        const tankLid = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 0.94), frameMat);
        tankLid.position.y = 0.3;
        const oxyCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 10), oxygenBottleMat);
        oxyCyl.position.set(0.56, 0.45, 0.28);
        const hose = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.05), fishAccentMat);
        hose.position.set(0.32, 0.42, 0.22);

        tankGroup.add(tankShell, tankLid, oxyCyl, hose);
        this.cargoVisuals.add(tankGroup);
        slotOffset += 2;
      }
    }

    if (crateEntries.length === 0) return;

    crateEntries.slice(0, Math.max(0, 12 - slotOffset)).forEach((hex, i) => {
      const idx = i + slotOffset;
      const layer = Math.floor(idx / 6);
      const inLayer = idx % 6;
      const row = Math.floor(inLayer / 2);
      const col = inLayer % 2;

      const mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.6 });
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.56), mat);
      crate.position.set((col - 0.5) * 0.72, 1.06 + layer * 0.42, -0.1 - row * 0.68);
      crate.castShadow = true;
      this.cargoVisuals.add(crate);
    });
  }

  public isBusy(): boolean {
    return this.state !== 'parked' || this.queuedCargo.length > 0;
  }

  public getStatusText(): string {
    switch (this.state) {
      case 'delivering_to_barn':
        return 'Đang giao vật tư đến Bãi bốc hàng Nhà Kho';
      case 'unloading_at_barn':
        return 'Đang dỡ vật tư vào Nhà Kho';
      case 'returning_to_agri':
        return 'Đang quay về Trung tâm Dịch vụ';
      default:
        return 'Đang đỗ sẵn sàng tại Trung tâm Dịch vụ';
    }
  }

  public getPendingTotals(): Required<AgriSupplyOrder> {
    const totals: Required<AgriSupplyOrder> = {
      wheatSeeds: 0,
      cornSeeds: 0,
      carrotSeeds: 0,
      tomatoSeeds: 0,
      potatoSeeds: 0,
      fertilizerBags: 0,
      wateringCans: 0,
      pondCleanTools: 0,
      chickenFeedBags: 0,
      fishFeedBags: 0,
      specialFishFeedBags: 0,
      fishMedicineBottles: 0,
      strawStored: 0,
      pangasiusFry: 0,
      carpFry: 0,
    };
    const addFrom = (o: AgriSupplyOrder | null) => {
      if (!o) return;
      totals.wheatSeeds += o.wheatSeeds ?? 0;
      totals.cornSeeds += o.cornSeeds ?? 0;
      totals.carrotSeeds += o.carrotSeeds ?? 0;
      totals.tomatoSeeds += o.tomatoSeeds ?? 0;
      totals.potatoSeeds += o.potatoSeeds ?? 0;
      totals.fertilizerBags += o.fertilizerBags ?? 0;
      totals.wateringCans += o.wateringCans ?? 0;
      totals.pondCleanTools += o.pondCleanTools ?? 0;
      totals.chickenFeedBags += o.chickenFeedBags ?? 0;
      totals.fishFeedBags += o.fishFeedBags ?? 0;
      totals.specialFishFeedBags += o.specialFishFeedBags ?? 0;
      totals.fishMedicineBottles += o.fishMedicineBottles ?? 0;
      totals.strawStored += o.strawStored ?? 0;
      totals.pangasiusFry += o.pangasiusFry ?? 0;
      totals.carpFry += o.carpFry ?? 0;
    };
    addFrom(this.activeCargo);
    for (const q of this.queuedCargo) addFrom(q);
    return totals;
  }

  public dispatchOrder(order: AgriSupplyOrder, navGrid: NavigationGrid): void {
    const clean: AgriSupplyOrder = {};
    if (order.wheatSeeds && order.wheatSeeds > 0) clean.wheatSeeds = Math.floor(order.wheatSeeds);
    if (order.cornSeeds && order.cornSeeds > 0) clean.cornSeeds = Math.floor(order.cornSeeds);
    if (order.carrotSeeds && order.carrotSeeds > 0) clean.carrotSeeds = Math.floor(order.carrotSeeds);
    if (order.tomatoSeeds && order.tomatoSeeds > 0) clean.tomatoSeeds = Math.floor(order.tomatoSeeds);
    if (order.potatoSeeds && order.potatoSeeds > 0) clean.potatoSeeds = Math.floor(order.potatoSeeds);
    if (order.fertilizerBags && order.fertilizerBags > 0) clean.fertilizerBags = Math.floor(order.fertilizerBags);
    if (order.wateringCans && order.wateringCans > 0) clean.wateringCans = Math.floor(order.wateringCans);
    if (order.pondCleanTools && order.pondCleanTools > 0) clean.pondCleanTools = Math.floor(order.pondCleanTools);
    if (order.chickenFeedBags && order.chickenFeedBags > 0) clean.chickenFeedBags = Math.floor(order.chickenFeedBags);
    if (order.fishFeedBags && order.fishFeedBags > 0) clean.fishFeedBags = Math.floor(order.fishFeedBags);
    if (order.specialFishFeedBags && order.specialFishFeedBags > 0) {
      clean.specialFishFeedBags = Math.floor(order.specialFishFeedBags);
    }
    if (order.fishMedicineBottles && order.fishMedicineBottles > 0) {
      clean.fishMedicineBottles = Math.floor(order.fishMedicineBottles);
    }
    if (order.strawStored && order.strawStored > 0) clean.strawStored = Math.floor(order.strawStored);
    if (order.pangasiusFry && order.pangasiusFry > 0) clean.pangasiusFry = Math.floor(order.pangasiusFry);
    if (order.carpFry && order.carpFry > 0) clean.carpFry = Math.floor(order.carpFry);

    if (countSupplyOrderItems(clean) <= 0) return;

    if (this.state === 'parked' && !this.activeCargo) {
      this.activeCargo = clean;
      this.state = 'delivering_to_barn';
      this.path = navGrid.findTruckPath(this.group.position, this.barnBayPos);
      this.pathIndex = 0;
      this.rebuildCargoVisuals();
    } else if (this.state === 'delivering_to_barn' && this.activeCargo) {
      mergeSupplyOrders(this.activeCargo, clean);
      this.rebuildCargoVisuals();
    } else {
      this.queuedCargo.push(clean);
    }
  }

  private moveAlongPath(simDelta: number): boolean {
    if (this.pathIndex >= this.path.length) return true;
    let remaining = simDelta;

    while (remaining > 1e-6 && this.pathIndex < this.path.length) {
      const target = this.path[this.pathIndex];
      const dx = target.x - this.group.position.x;
      const dz = target.z - this.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.14) {
        this.group.position.x = target.x;
        this.group.position.z = target.z;
        this.pathIndex++;
        continue;
      }

      const dt = Math.min(remaining, 0.05);
      remaining -= dt;

      const targetRot = Math.atan2(dx, dz);
      let diff = targetRot - this.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.group.rotation.y += diff * (1 - Math.exp(-8.5 * dt));

      const yawTurnFactor = Math.min(1, Math.abs(diff) / 0.55);
      let upcomingTurnFactor = 0;
      if (this.pathIndex + 1 < this.path.length && dist <= 2.4) {
        const nextPt = this.path[this.pathIndex + 1];
        const ndx = nextPt.x - target.x;
        const ndz = nextPt.z - target.z;
        const nextLen = Math.hypot(ndx, ndz);
        if (nextLen > 0.01) {
          const dot = THREE.MathUtils.clamp((dx / dist) * (ndx / nextLen) + (dz / dist) * (ndz / nextLen), -1, 1);
          const cornerAngle = Math.acos(dot);
          if (cornerAngle > 0.25) {
            upcomingTurnFactor =
              (1 - Math.min(1, dist / 2.4)) * Math.min(1, cornerAngle / (Math.PI * 0.5));
          }
        }
      }
      const cornerBlend = Math.max(yawTurnFactor, upcomingTurnFactor);
      const speed = THREE.MathUtils.lerp(this.driveSpeed, this.cornerSpeed, cornerBlend);

      const isFinalSegment = this.pathIndex === this.path.length - 1;
      const remainingToStop = Math.max(0, dist - 0.14);
      const arrivalScale =
        isFinalSegment && remainingToStop <= 0.5
          ? THREE.MathUtils.lerp(0.6, 1.0, THREE.MathUtils.clamp(remainingToStop / 0.5, 0, 1))
          : 1;

      const step = Math.min(dist, speed * arrivalScale * dt);
      this.group.position.x += (dx / dist) * step;
      this.group.position.z += (dz / dist) * step;

      for (const w of this.wheelMeshes) {
        w.rotation.x += step * 2.2;
      }
    }
    return this.pathIndex >= this.path.length;
  }

  public update(
    simDelta: number,
    navGrid: NavigationGrid,
    onDeliverToBarn: (order: AgriSupplyOrder) => void,
    vehicleSpeedMultiplier = 1,
  ): void {
    const driveDelta = simDelta * Math.max(0.5, vehicleSpeedMultiplier);
    if (this.state === 'parked') {
      if (this.queuedCargo.length > 0) {
        this.activeCargo = this.queuedCargo.shift()!;
        this.state = 'delivering_to_barn';
        this.path = navGrid.findTruckPath(this.group.position, this.barnBayPos);
        this.pathIndex = 0;
        this.rebuildCargoVisuals();
      }
      return;
    }

    if (this.state === 'delivering_to_barn') {
      if (this.path.length === 0) {
        this.path = navGrid.findTruckPath(this.group.position, this.barnBayPos);
        this.pathIndex = 0;
      }
      const arrived = this.moveAlongPath(driveDelta);
      if (arrived) {
        this.state = 'unloading_at_barn';
        this.waitTimer = 3.2;
      }
      return;
    }

    if (this.state === 'unloading_at_barn') {
      this.waitTimer -= simDelta;
      if (this.waitTimer <= 0) {
        if (this.activeCargo) {
          onDeliverToBarn(this.activeCargo);
          this.activeCargo = null;
          this.rebuildCargoVisuals();
        }
        this.state = 'returning_to_agri';
        this.path = navGrid.findTruckPath(this.group.position, this.parkPos);
        this.pathIndex = 0;
      }
      return;
    }

    if (this.state === 'returning_to_agri') {
      if (this.path.length === 0) {
        this.path = navGrid.findTruckPath(this.group.position, this.parkPos);
        this.pathIndex = 0;
      }
      const arrived = this.moveAlongPath(driveDelta);
      if (arrived) {
        this.group.position.copy(this.parkPos);
        this.group.rotation.y = this.parkRotationY;
        this.path = [];
        this.pathIndex = 0;
        this.state = 'parked';
      }
    }
  }

  public assistUnload(speedSeconds = 1.35): void {
    if (this.state !== 'unloading_at_barn') return;
    this.waitTimer = Math.max(0, this.waitTimer - speedSeconds);
  }

  public serialize(): SavedServiceTruckData {
    return {
      state: this.state,
      x: Number(this.group.position.x.toFixed(2)),
      z: Number(this.group.position.z.toFixed(2)),
      rotationY: Number(this.group.rotation.y.toFixed(3)),
      waitTimer: Number(this.waitTimer.toFixed(2)),
      activeCargo: this.activeCargo ? { ...this.activeCargo } : null,
      queuedCargo: this.queuedCargo.map((o) => ({ ...o })),
    };
  }

  public restore(data: SavedServiceTruckData | undefined, navGrid: NavigationGrid): void {
    if (!data) {
      this.reset();
      return;
    }
    this.state = data.state ?? 'parked';
    this.group.position.set(
      data.x ?? this.parkPos.x,
      0,
      data.z ?? this.parkPos.z,
    );
    this.group.rotation.y = data.rotationY ?? this.parkRotationY;
    this.waitTimer = Math.max(0, data.waitTimer ?? 0);
    this.activeCargo = data.activeCargo ? { ...data.activeCargo } : null;
    this.queuedCargo = Array.isArray(data.queuedCargo)
      ? data.queuedCargo.map((o) => ({ ...o }))
      : [];
    this.path = [];
    this.pathIndex = 0;

    if (this.state === 'delivering_to_barn') {
      this.path = navGrid.findTruckPath(this.group.position, this.barnBayPos);
    } else if (this.state === 'returning_to_agri') {
      this.path = navGrid.findTruckPath(this.group.position, this.parkPos);
    }
    this.rebuildCargoVisuals();
  }

  public reset(): void {
    this.state = 'parked';
    this.group.position.copy(this.parkPos);
    this.group.rotation.y = this.parkRotationY;
    this.waitTimer = 0;
    this.activeCargo = null;
    this.queuedCargo = [];
    this.path = [];
    this.pathIndex = 0;
    this.rebuildCargoVisuals();
  }
}
