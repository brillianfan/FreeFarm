import * as THREE from 'three';
import { NavigationGrid } from './Pathfinder';

export interface RestSeatSlot {
  index: number;
  approachPoint: THREE.Vector3;
  seatPos: THREE.Vector3;
  facingYaw: number;
  occupiedBy: string | null;
}

export interface RestAreaOptions {
  id?: string;
  name?: string;
  style?: 'main' | 'fish';
}

/**
 * RestArea - Cozy shaded gazebo beside the Red Barn (and optional waterside Aquaculture Rest Area)
 * featuring a thatched roof, wooden benches, a small tea table with teapot & cups, and a shade tree.
 * Registers static obstacle cells on the 1x1 A* NavigationGrid while leaving clear walkways.
 */
export class RestArea {
  public readonly id: string;
  public readonly name: string;
  public readonly style: 'main' | 'fish';
  public readonly group: THREE.Group;
  public readonly position: THREE.Vector3;
  public readonly interactPoint: THREE.Vector3;

  private seats: RestSeatSlot[] = [];
  private lanternGlowMat: THREE.MeshStandardMaterial;
  private animTime = 0;

  constructor(position: THREE.Vector3, options?: RestAreaOptions) {
    this.id = options?.id ?? 'rest-area-main';
    this.name = options?.name ?? 'Khu Nghỉ Ngơi';
    this.style = options?.style ?? 'main';
    this.position = position.clone();
    this.group = new THREE.Group();
    this.group.position.copy(position);

    const earthMat = new THREE.MeshStandardMaterial({
      color: 0xa68158,
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x828890,
      roughness: 0.9,
      metalness: 0.04,
    });
    const timberMat = new THREE.MeshStandardMaterial({
      color: 0x734625,
      roughness: 0.88,
      metalness: 0.02,
    });
    const benchWoodMat = new THREE.MeshStandardMaterial({
      color: 0xa46b39,
      roughness: 0.78,
      metalness: 0.03,
    });
    const thatchMat1 = new THREE.MeshStandardMaterial({
      color: this.style === 'fish' ? 0x0284c7 : 0xc89e4b,
      roughness: this.style === 'fish' ? 0.52 : 0.94,
      metalness: this.style === 'fish' ? 0.16 : 0.0,
    });
    const thatchMat2 = new THREE.MeshStandardMaterial({
      color: this.style === 'fish' ? 0x0369a1 : 0xa67c33,
      roughness: this.style === 'fish' ? 0.56 : 0.95,
      metalness: this.style === 'fish' ? 0.18 : 0.0,
    });
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: this.style === 'fish' ? 0x0ea5e9 : 0x3b8c66,
      roughness: 0.25,
      metalness: 0.08,
    });
    const cupMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.3,
      metalness: 0.04,
    });
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x654123,
      roughness: 0.92,
    });
    const canopyMat1 = new THREE.MeshStandardMaterial({
      color: 0x2f7d36,
      roughness: 0.82,
    });
    const canopyMat2 = new THREE.MeshStandardMaterial({
      color: 0x3d9341,
      roughness: 0.8,
    });
    const canopyMat3 = new THREE.MeshStandardMaterial({
      color: 0x4eab4f,
      roughness: 0.78,
    });
    this.lanternGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.42,
      roughness: 0.4,
    });

    // 1. Compacted patio base + stepping stones at South entrance
    const patio = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.05, 4.4), earthMat);
    patio.position.set(0, 0.025, 0);
    patio.receiveShadow = true;
    this.group.add(patio);

    [
      [-0.5, 2.35],
      [0.45, 2.5],
      [-0.1, 2.85],
    ].forEach(([sx, sz]) => {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 7), stoneMat);
      stone.position.set(sx, 0.03, sz);
      stone.receiveShadow = true;
      this.group.add(stone);
    });

    // 2. Chòi lá / Mái che (4 Timber Corner Posts, Stone Plinths, Cross Beams, Tiered Thatched Roof)
    const postPositions: [number, number][] = [
      [-1.95, -1.75],
      [1.95, -1.75],
      [-1.95, 1.75],
      [1.95, 1.75],
    ];
    postPositions.forEach(([px, pz]) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.34), stoneMat);
      plinth.position.set(px, 0.08, pz);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      this.group.add(plinth);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 2.35, 8), timberMat);
      post.position.set(px, 1.25, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      this.group.add(post);
    });

    // Horizontal roof eaves beams
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.14, 0.14), timberMat);
    frontBeam.position.set(0, 2.38, 1.75);
    frontBeam.castShadow = true;
    const backBeam = frontBeam.clone();
    backBeam.position.z = -1.75;
    const leftBeam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.7), timberMat);
    leftBeam.position.set(-1.95, 2.38, 0);
    leftBeam.castShadow = true;
    const rightBeam = leftBeam.clone();
    rightBeam.position.x = 1.95;
    this.group.add(frontBeam, backBeam, leftBeam, rightBeam);

    // Tiered low-poly thatched palm-leaf hipped roof
    const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(3.25, 1.15, 4), thatchMat1);
    lowerRoof.rotation.y = Math.PI / 4;
    lowerRoof.scale.set(1.06, 1, 0.98);
    lowerRoof.position.set(0, 2.98, 0);
    lowerRoof.castShadow = true;
    lowerRoof.receiveShadow = true;
    this.group.add(lowerRoof);

    const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.85, 4), thatchMat2);
    upperRoof.rotation.y = Math.PI / 4;
    upperRoof.scale.set(1.04, 1, 0.96);
    upperRoof.position.set(0, 3.42, 0);
    upperRoof.castShadow = true;
    this.group.add(upperRoof);

    const roofCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.34, 6), timberMat);
    roofCap.position.set(0, 3.92, 0);
    roofCap.castShadow = true;
    this.group.add(roofCap);

    // Hanging warm bamboo lantern at front eaves
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 5), timberMat);
    cord.position.set(0, 2.22, 1.72);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.24, 8), this.lanternGlowMat);
    lantern.position.set(0, 1.98, 1.72);
    this.group.add(cord, lantern);

    // 3. Bàn trà nhỏ (Small Round Tea Table + Bamboo Tray + Teapot + Tea Cups)
    const tableBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.14), timberMat);
    tableBase.position.set(0, 0.06, 0);
    const tableBaseCross = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.66), timberMat);
    tableBaseCross.position.set(0, 0.06, 0);
    const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.46, 8), timberMat);
    tableLeg.position.set(0, 0.29, 0);
    tableLeg.castShadow = true;
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.07, 12), benchWoodMat);
    tableTop.position.set(0, 0.54, 0);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    this.group.add(tableBase, tableBaseCross, tableLeg, tableTop);

    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.03, 10), timberMat);
    tray.position.set(0, 0.59, 0);
    this.group.add(tray);

    // Teapot
    const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), ceramicMat);
    potBody.scale.set(1, 0.85, 1);
    potBody.position.set(-0.04, 0.69, -0.02);
    potBody.castShadow = true;
    const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.04, 8), ceramicMat);
    potLid.position.set(-0.04, 0.78, -0.02);
    const potSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.12, 6), ceramicMat);
    potSpout.position.set(0.07, 0.71, -0.02);
    potSpout.rotation.z = -Math.PI / 3;
    this.group.add(potBody, potLid, potSpout);

    // 3 Small tea cups
    [
      [0.16, 0.12],
      [-0.17, 0.14],
      [0.08, -0.18],
    ].forEach(([cx, cz]) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.03, 0.06, 8), cupMat);
      cup.position.set(cx, 0.635, cz);
      cup.castShadow = true;
      this.group.add(cup);
    });

    // 4. Ghế băng gỗ (3 Wooden Benches around the table)
    const buildBench = (bx: number, bz: number, rotY: number, length: number) => {
      const bench = new THREE.Group();
      bench.position.set(bx, 0, bz);
      bench.rotation.y = rotY;

      const plank = new THREE.Mesh(new THREE.BoxGeometry(length, 0.07, 0.48), benchWoodMat);
      plank.position.y = 0.44;
      plank.castShadow = true;
      plank.receiveShadow = true;
      bench.add(plank);

      const backRail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.16, 0.06), benchWoodMat);
      backRail.position.set(0, 0.72, -0.2);
      backRail.castShadow = true;
      bench.add(backRail);

      [-length * 0.4, length * 0.4].forEach((lx) => {
        const legFront = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), timberMat);
        legFront.position.set(lx, 0.22, 0.16);
        legFront.castShadow = true;
        const legBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), timberMat);
        legBack.position.set(lx, 0.39, -0.18);
        legBack.castShadow = true;
        bench.add(legFront, legBack);
      });

      this.group.add(bench);
    };

    // North bench (facing +Z), West bench (facing +X), East bench (facing -X)
    buildBench(0, -1.55, 0, 2.35);
    buildBench(-1.65, 0, Math.PI / 2, 2.1);
    buildBench(1.65, 0, -Math.PI / 2, 2.1);

    // 5. Bóng cây xanh (Lush Broad-Canopy Shade Tree at local +2.8, +2.2 -> world 11.3, -10.3)
    const treeGroup = new THREE.Group();
    treeGroup.position.set(2.8, 0, 2.2);

    const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.45, 0.55, 7), trunkMat);
    rootFlare.position.y = 0.275;
    rootFlare.castShadow = true;
    rootFlare.receiveShadow = true;
    const mainTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.3, 8), trunkMat);
    mainTrunk.position.y = 1.35;
    mainTrunk.rotation.z = 0.06;
    mainTrunk.castShadow = true;
    mainTrunk.receiveShadow = true;
    treeGroup.add(rootFlare, mainTrunk);

    const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.3, 6), trunkMat);
    branch1.position.set(-0.45, 2.45, -0.2);
    branch1.rotation.z = 0.65;
    branch1.castShadow = true;
    const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.2, 6), trunkMat);
    branch2.position.set(0.38, 2.5, 0.25);
    branch2.rotation.z = -0.55;
    branch2.rotation.x = 0.35;
    branch2.castShadow = true;
    treeGroup.add(branch1, branch2);

    const crownConfigs: [number, number, number, number, THREE.MeshStandardMaterial][] = [
      [0, 3.35, 0, 1.45, canopyMat1],
      [-0.95, 3.05, -0.45, 1.15, canopyMat2],
      [0.85, 3.1, 0.42, 1.08, canopyMat2],
      [-0.15, 4.05, 0.1, 1.05, canopyMat3],
    ];
    crownConfigs.forEach(([cx, cy, cz, r, mat]) => {
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
      crown.position.set(cx, cy, cz);
      crown.scale.set(1.12, 0.78, 1.08);
      crown.castShadow = true;
      crown.receiveShadow = true;
      treeGroup.add(crown);
    });

    this.group.add(treeGroup);

    // 6. Small ornamental shrubs by entrance corners
    [
      [-1.7, 2.15],
      [1.7, 2.15],
    ].forEach(([bx, bz]) => {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), canopyMat2);
      bush.position.set(bx, 0.22, bz);
      bush.scale.set(1.1, 0.75, 1.1);
      bush.castShadow = true;
      bush.receiveShadow = true;
      this.group.add(bush);
    });

    // Entrance point just outside the south opening
    this.interactPoint = position.clone().add(new THREE.Vector3(0, 0, 2.6));

    // Define 6 seats across the 3 wooden benches (approach points lie strictly on walkable grid cells)
    const seatSpecs: {
      ax: number;
      az: number;
      sx: number;
      sz: number;
      yaw: number;
    }[] = [
      // North bench (facing +Z)
      { ax: -0.7, az: -0.85, sx: -0.7, sz: -1.42, yaw: 0 },
      { ax: 0.7, az: -0.85, sx: 0.7, sz: -1.42, yaw: 0 },
      // West bench (facing +X)
      { ax: -0.9, az: -0.45, sx: -1.52, sz: -0.45, yaw: Math.PI / 2 },
      { ax: -0.9, az: 0.55, sx: -1.52, sz: 0.55, yaw: Math.PI / 2 },
      // East bench (facing -X)
      { ax: 0.9, az: -0.45, sx: 1.52, sz: -0.45, yaw: -Math.PI / 2 },
      { ax: 0.9, az: 0.55, sx: 1.52, sz: 0.55, yaw: -Math.PI / 2 },
    ];

    this.seats = seatSpecs.map((spec, index) => ({
      index,
      approachPoint: position.clone().add(new THREE.Vector3(spec.ax, 0, spec.az)),
      seatPos: position.clone().add(new THREE.Vector3(spec.sx, 0, spec.sz)),
      facingYaw: spec.yaw,
      occupiedBy: null,
    }));
  }

  public registerObstacles(navGrid: NavigationGrid): void {
    const cx = this.position.x;
    const cz = this.position.z;

    // Tea table in the center
    navGrid.markRectObstacle(cx, cz, 0.9, 0.9);
    // North, West, East wooden benches & shelter perimeter
    navGrid.markRectObstacle(cx, cz - 1.9, 3.6, 0.8);
    navGrid.markRectObstacle(cx - 2.0, cz, 0.8, 3.4);
    navGrid.markRectObstacle(cx + 2.0, cz, 0.8, 3.4);
    // Corner shelter posts (including front pillars)
    navGrid.markCircleObstacle(cx - 1.95, cz + 1.75, 0.5);
    navGrid.markCircleObstacle(cx + 1.95, cz + 1.75, 0.5);
    // Broad shade tree trunk
    navGrid.markCircleObstacle(cx + 2.8, cz + 2.2, 0.85);

    // Explicitly keep the interior walkway ring & South entrance open for A* seating
    navGrid.markWalkableRect(cx, cz - 1.0, 2.6, 0.9);
    navGrid.markWalkableRect(cx - 1.0, cz, 0.9, 2.6);
    navGrid.markWalkableRect(cx + 1.0, cz, 0.9, 2.6);
    navGrid.markWalkableRect(cx, cz + 1.5, 2.6, 1.8);
  }

  public reserveSeat(farmerId: string): {
    seatIndex: number;
    approachPoint: THREE.Vector3;
    seatPos: THREE.Vector3;
    facingYaw: number;
  } {
    const existing = this.seats.find((s) => s.occupiedBy === farmerId);
    if (existing) {
      return {
        seatIndex: existing.index,
        approachPoint: existing.approachPoint.clone(),
        seatPos: existing.seatPos.clone(),
        facingYaw: existing.facingYaw,
      };
    }

    const free = this.seats.find((s) => s.occupiedBy === null);
    if (free) {
      free.occupiedBy = farmerId;
      return {
        seatIndex: free.index,
        approachPoint: free.approachPoint.clone(),
        seatPos: free.seatPos.clone(),
        facingYaw: free.facingYaw,
      };
    }

    // Fallback if >6 farmers rest simultaneously
    const fallbackSpot = this.interactPoint.clone().add(new THREE.Vector3(0.6, 0, 0.2));
    return {
      seatIndex: -1,
      approachPoint: fallbackSpot.clone(),
      seatPos: fallbackSpot,
      facingYaw: Math.PI,
    };
  }

  public getSeatByFarmer(farmerId: string): RestSeatSlot | null {
    return this.seats.find((s) => s.occupiedBy === farmerId) ?? null;
  }

  public releaseSeat(farmerId: string): RestSeatSlot | null {
    const seat = this.seats.find((s) => s.occupiedBy === farmerId) ?? null;
    if (seat) {
      seat.occupiedBy = null;
    }
    return seat;
  }

  public releaseAllSeats(): void {
    for (const s of this.seats) {
      s.occupiedBy = null;
    }
  }

  public update(delta: number): void {
    this.animTime += delta;
    this.lanternGlowMat.emissiveIntensity = 0.38 + Math.sin(this.animTime * 2.2) * 0.08;
  }
}
