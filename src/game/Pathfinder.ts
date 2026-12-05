import * as THREE from 'three';

interface HeapNode {
  idx: number;
  f: number;
}

/**
 * NavigationGrid - Hidden 1x1 world coordinate grid supporting A* (A-Star) pathfinding.
 * Marks static obstacles (Barn, Market, Water Pond, Trees, Rocks) as unwalkable
 * and computes smooth obstacle-avoiding paths for Units and Vehicles.
 */
export class NavigationGrid {
  public readonly cellSize = 1;
  public readonly minX = -70;
  public readonly maxX = 132;
  public readonly minZ = -48;
  public readonly maxZ = 62;
  public readonly cols: number;
  public readonly rows: number;

  private blocked: Uint8Array;
  private truckAllowed: Uint8Array;
  private waterAllowed: Uint8Array;

  constructor() {
    this.cols = Math.ceil((this.maxX - this.minX) / this.cellSize);
    this.rows = Math.ceil((this.maxZ - this.minZ) / this.cellSize);
    this.blocked = new Uint8Array(this.cols * this.rows);
    this.truckAllowed = new Uint8Array(this.cols * this.rows);
    this.waterAllowed = new Uint8Array(this.cols * this.rows);
  }

  public clear(): void {
    this.blocked.fill(0);
    this.truckAllowed.fill(0);
    this.waterAllowed.fill(0);
  }

  public worldToGrid(x: number, z: number): { gx: number; gz: number } {
    const gx = THREE.MathUtils.clamp(Math.floor((x - this.minX) / this.cellSize), 0, this.cols - 1);
    const gz = THREE.MathUtils.clamp(Math.floor((z - this.minZ) / this.cellSize), 0, this.rows - 1);
    return { gx, gz };
  }

  public gridToWorld(gx: number, gz: number): THREE.Vector3 {
    return new THREE.Vector3(
      this.minX + (gx + 0.5) * this.cellSize,
      0,
      this.minZ + (gz + 0.5) * this.cellSize,
    );
  }

  public isCellBlocked(gx: number, gz: number): boolean {
    if (gx < 0 || gx >= this.cols || gz < 0 || gz >= this.rows) return true;
    return this.blocked[gz * this.cols + gx] === 1;
  }

  public markRectObstacle(centerX: number, centerZ: number, width: number, depth: number): void {
    const x0 = centerX - width / 2;
    const x1 = centerX + width / 2;
    const z0 = centerZ - depth / 2;
    const z1 = centerZ + depth / 2;

    const minG = this.worldToGrid(x0, z0);
    const maxG = this.worldToGrid(x1, z1);

    for (let gz = minG.gz; gz <= maxG.gz; gz++) {
      for (let gx = minG.gx; gx <= maxG.gx; gx++) {
        const idx = gz * this.cols + gx;
        if (this.truckAllowed[idx] === 1) continue;
        this.blocked[idx] = 1;
      }
    }
  }

  public markCircleObstacle(centerX: number, centerZ: number, radius: number): void {
    const rSq = radius * radius;
    const minG = this.worldToGrid(centerX - radius, centerZ - radius);
    const maxG = this.worldToGrid(centerX + radius, centerZ + radius);

    for (let gz = minG.gz; gz <= maxG.gz; gz++) {
      for (let gx = minG.gx; gx <= maxG.gx; gx++) {
        const wc = this.gridToWorld(gx, gz);
        const dx = wc.x - centerX;
        const dz = wc.z - centerZ;
        if (dx * dx + dz * dz <= rSq) {
          const idx = gz * this.cols + gx;
          if (this.truckAllowed[idx] === 1) continue;
          this.blocked[idx] = 1;
        }
      }
    }
  }

  public markWalkableRect(centerX: number, centerZ: number, width: number, depth: number): void {
    const minG = this.worldToGrid(centerX - width / 2, centerZ - depth / 2);
    const maxG = this.worldToGrid(centerX + width / 2, centerZ + depth / 2);
    for (let gz = minG.gz; gz <= maxG.gz; gz++) {
      for (let gx = minG.gx; gx <= maxG.gx; gx++) {
        this.blocked[gz * this.cols + gx] = 0;
      }
    }
  }

  public markTruckRoadRect(centerX: number, centerZ: number, width: number, depth: number): void {
    const minX = centerX - width / 2;
    const maxX = centerX + width / 2;
    const minZ = centerZ - depth / 2;
    const maxZ = centerZ + depth / 2;
    const minG = this.worldToGrid(minX, minZ);
    const maxGx = THREE.MathUtils.clamp(
      Math.ceil((maxX - this.minX) / this.cellSize) - 1,
      0,
      this.cols - 1,
    );
    const maxGz = THREE.MathUtils.clamp(
      Math.ceil((maxZ - this.minZ) / this.cellSize) - 1,
      0,
      this.rows - 1,
    );
    for (let gz = minG.gz; gz <= maxGz; gz++) {
      for (let gx = minG.gx; gx <= maxGx; gx++) {
        const idx = gz * this.cols + gx;
        this.truckAllowed[idx] = 1;
        this.blocked[idx] = 0;
      }
    }
  }

  public isTruckCellAllowed(gx: number, gz: number): boolean {
    if (gx < 0 || gx >= this.cols || gz < 0 || gz >= this.rows) return false;
    const idx = gz * this.cols + gx;
    return this.truckAllowed[idx] === 1 && this.blocked[idx] === 0;
  }

  public markWaterWalkableRect(centerX: number, centerZ: number, width: number, depth: number): void {
    const minX = centerX - width / 2;
    const maxX = centerX + width / 2;
    const minZ = centerZ - depth / 2;
    const maxZ = centerZ + depth / 2;
    const minG = this.worldToGrid(minX, minZ);
    const maxGx = THREE.MathUtils.clamp(
      Math.ceil((maxX - this.minX) / this.cellSize) - 1,
      0,
      this.cols - 1,
    );
    const maxGz = THREE.MathUtils.clamp(
      Math.ceil((maxZ - this.minZ) / this.cellSize) - 1,
      0,
      this.rows - 1,
    );
    for (let gz = minG.gz; gz <= maxGz; gz++) {
      for (let gx = minG.gx; gx <= maxGx; gx++) {
        this.waterAllowed[gz * this.cols + gx] = 1;
      }
    }
  }

  public isWaterCellAllowed(gx: number, gz: number): boolean {
    if (gx < 0 || gx >= this.cols || gz < 0 || gz >= this.rows) return false;
    return this.waterAllowed[gz * this.cols + gx] === 1;
  }

  public snapToNearestTruckPoint(worldPos: THREE.Vector3): THREE.Vector3 {
    const raw = this.worldToGrid(worldPos.x, worldPos.z);
    const cell = this.findNearestTruckCell(raw.gx, raw.gz);
    if (!cell) return new THREE.Vector3(worldPos.x, 0, worldPos.z);
    if (this.isTruckCellAllowed(raw.gx, raw.gz)) {
      return new THREE.Vector3(worldPos.x, 0, worldPos.z);
    }
    return this.gridToWorld(cell.gx, cell.gz);
  }

  public getNearestWalkablePoint(worldPos: THREE.Vector3): THREE.Vector3 | null {
    const raw = this.worldToGrid(worldPos.x, worldPos.z);
    const cell = this.findNearestWalkableCell(raw.gx, raw.gz);
    return cell ? this.gridToWorld(cell.gx, cell.gz) : null;
  }

  /**
   * Finds the nearest valid asphalt cell center biased toward targetWorld to recover stuck trucks.
   */
  public findTruckRecoveryPoint(
    currentPos: THREE.Vector3,
    targetWorld?: THREE.Vector3 | null,
  ): THREE.Vector3 {
    const raw = this.worldToGrid(currentPos.x, currentPos.z);
    if (targetWorld) {
      let best: THREE.Vector3 | null = null;
      let bestScore = Infinity;
      for (let dz = -4; dz <= 4; dz++) {
        for (let dx = -4; dx <= 4; dx++) {
          const nx = raw.gx + dx;
          const nz = raw.gz + dz;
          if (!this.isTruckCellAllowed(nx, nz)) continue;
          const wc = this.gridToWorld(nx, nz);
          const distFromCur = Math.hypot(wc.x - currentPos.x, wc.z - currentPos.z);
          if (distFromCur < 0.45 && this.isTruckCellAllowed(raw.gx, raw.gz)) continue;
          const distToDest = Math.hypot(wc.x - targetWorld.x, wc.z - targetWorld.z);
          const score = distToDest + distFromCur * 0.65;
          if (score < bestScore) {
            bestScore = score;
            best = wc;
          }
        }
      }
      if (best) return best;
    }
    const nearest = this.findNearestTruckCell(raw.gx, raw.gz);
    return nearest ? this.gridToWorld(nearest.gx, nearest.gz) : new THREE.Vector3(currentPos.x, 0, currentPos.z);
  }

  private findNearestTruckCell(gx: number, gz: number): { gx: number; gz: number } | null {
    if (this.isTruckCellAllowed(gx, gz)) return { gx, gz };
    for (let radius = 1; radius <= 32; radius++) {
      let best: { gx: number; gz: number } | null = null;
      let bestDist = Infinity;
      for (let dz = -radius; dz <= radius; dz++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.abs(dx) !== radius && Math.abs(dz) !== radius) continue;
          const nx = gx + dx;
          const nz = gz + dz;
          if (this.isTruckCellAllowed(nx, nz)) {
            const d = dx * dx + dz * dz;
            if (d < bestDist) {
              bestDist = d;
              best = { gx: nx, gz: nz };
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  private findNearestWaterCell(gx: number, gz: number): { gx: number; gz: number } | null {
    if (this.isWaterCellAllowed(gx, gz)) return { gx, gz };
    for (let radius = 1; radius <= 24; radius++) {
      let best: { gx: number; gz: number } | null = null;
      let bestDist = Infinity;
      for (let dz = -radius; dz <= radius; dz++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.abs(dx) !== radius && Math.abs(dz) !== radius) continue;
          const nx = gx + dx;
          const nz = gz + dz;
          if (this.isWaterCellAllowed(nx, nz)) {
            const d = dx * dx + dz * dz;
            if (d < bestDist) {
              bestDist = d;
              best = { gx: nx, gz: nz };
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  private findNearestWalkableCell(gx: number, gz: number): { gx: number; gz: number } | null {
    if (!this.isCellBlocked(gx, gz)) return { gx, gz };
    for (let radius = 1; radius <= 8; radius++) {
      let best: { gx: number; gz: number } | null = null;
      let bestDist = Infinity;
      for (let dz = -radius; dz <= radius; dz++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.abs(dx) !== radius && Math.abs(dz) !== radius) continue;
          const nx = gx + dx;
          const nz = gz + dz;
          if (!this.isCellBlocked(nx, nz)) {
            const d = dx * dx + dz * dz;
            if (d < bestDist) {
              bestDist = d;
              best = { gx: nx, gz: nz };
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  /**
   * Grid-based A* (A-Star) pathfinding with octile heuristic and line-of-sight smoothing.
   */
  public findPath(startWorld: THREE.Vector3, endWorld: THREE.Vector3): THREE.Vector3[] {
    const rawStart = this.worldToGrid(startWorld.x, startWorld.z);
    const rawEnd = this.worldToGrid(endWorld.x, endWorld.z);

    const startCell = this.findNearestWalkableCell(rawStart.gx, rawStart.gz);
    const endCell = this.findNearestWalkableCell(rawEnd.gx, rawEnd.gz);

    if (!startCell || !endCell) {
      return [new THREE.Vector3(endWorld.x, 0, endWorld.z)];
    }

    if (startCell.gx === endCell.gx && startCell.gz === endCell.gz) {
      return [new THREE.Vector3(endWorld.x, 0, endWorld.z)];
    }

    const total = this.cols * this.rows;
    const gScore = new Float32Array(total).fill(Infinity);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);

    const startIdx = startCell.gz * this.cols + startCell.gx;
    const endIdx = endCell.gz * this.cols + endCell.gx;
    gScore[startIdx] = 0;

    const openHeap: HeapNode[] = [{ idx: startIdx, f: this.heuristic(startCell.gx, startCell.gz, endCell.gx, endCell.gz) }];

    const dirs: [number, number, number][] = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, Math.SQRT2],
      [1, -1, Math.SQRT2],
      [-1, 1, Math.SQRT2],
      [-1, -1, Math.SQRT2],
    ];

    let found = false;
    while (openHeap.length > 0) {
      const current = this.heapPop(openHeap)!;
      if (current.idx === endIdx) {
        found = true;
        break;
      }
      if (closed[current.idx]) continue;
      closed[current.idx] = 1;

      const cx = current.idx % this.cols;
      const cz = Math.floor(current.idx / this.cols);

      for (const [dx, dz, stepCost] of dirs) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (this.isCellBlocked(nx, nz)) continue;

        // Prevent diagonal corner cutting across adjacent obstacles
        if (dx !== 0 && dz !== 0) {
          if (this.isCellBlocked(cx + dx, cz) || this.isCellBlocked(cx, cz + dz)) {
            continue;
          }
        }

        const nIdx = nz * this.cols + nx;
        if (closed[nIdx]) continue;

        const tentativeG = gScore[current.idx] + stepCost;
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = current.idx;
          gScore[nIdx] = tentativeG;
          const f = tentativeG + this.heuristic(nx, nz, endCell.gx, endCell.gz);
          this.heapPush(openHeap, { idx: nIdx, f });
        }
      }
    }

    if (!found) {
      return [new THREE.Vector3(endWorld.x, 0, endWorld.z)];
    }

    // Reconstruct raw grid waypoints
    const gridCells: { gx: number; gz: number }[] = [];
    let cur = endIdx;
    while (cur !== -1 && cur !== startIdx) {
      gridCells.push({ gx: cur % this.cols, gz: Math.floor(cur / this.cols) });
      cur = cameFrom[cur];
    }
    gridCells.reverse();

    if (gridCells.length === 0) {
      return [new THREE.Vector3(endWorld.x, 0, endWorld.z)];
    }

    // String-pull smoothing (line-of-sight check across 1x1 grid)
    const worldPts: THREE.Vector3[] = gridCells.map((c) => this.gridToWorld(c.gx, c.gz));
    if (!this.isCellBlocked(rawEnd.gx, rawEnd.gz)) {
      worldPts[worldPts.length - 1] = new THREE.Vector3(endWorld.x, 0, endWorld.z);
    }

    const smoothed: THREE.Vector3[] = [];
    let anchor = new THREE.Vector3(startWorld.x, 0, startWorld.z);
    let i = 0;
    while (i < worldPts.length) {
      let furthest = i;
      for (let j = worldPts.length - 1; j > i; j--) {
        if (this.hasLineOfSight(anchor, worldPts[j])) {
          furthest = j;
          break;
        }
      }
      smoothed.push(worldPts[furthest]);
      anchor = worldPts[furthest];
      i = furthest + 1;
    }

    return smoothed;
  }

  /**
   * Truck-only A* pathfinding restricted strictly to asphalt highway & truck parking/loading bays.
   */
  public findTruckPath(startWorld: THREE.Vector3, endWorld: THREE.Vector3): THREE.Vector3[] {
    const rawStart = this.worldToGrid(startWorld.x, startWorld.z);
    const rawEnd = this.worldToGrid(endWorld.x, endWorld.z);

    const startCell = this.findNearestTruckCell(rawStart.gx, rawStart.gz);
    const endCell = this.findNearestTruckCell(rawEnd.gx, rawEnd.gz);

    if (!startCell || !endCell) {
      return [new THREE.Vector3(startWorld.x, 0, startWorld.z)];
    }

    const endExact = this.isTruckCellAllowed(rawEnd.gx, rawEnd.gz)
      ? new THREE.Vector3(endWorld.x, 0, endWorld.z)
      : this.gridToWorld(endCell.gx, endCell.gz);

    if (startCell.gx === endCell.gx && startCell.gz === endCell.gz) {
      return [endExact];
    }

    const total = this.cols * this.rows;
    const gScore = new Float32Array(total).fill(Infinity);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);

    const startIdx = startCell.gz * this.cols + startCell.gx;
    const endIdx = endCell.gz * this.cols + endCell.gx;
    gScore[startIdx] = 0;

    const openHeap: HeapNode[] = [
      { idx: startIdx, f: this.heuristic(startCell.gx, startCell.gz, endCell.gx, endCell.gz) },
    ];

    const dirs: [number, number, number][] = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, Math.SQRT2],
      [1, -1, Math.SQRT2],
      [-1, 1, Math.SQRT2],
      [-1, -1, Math.SQRT2],
    ];

    let found = false;
    while (openHeap.length > 0) {
      const current = this.heapPop(openHeap)!;
      if (current.idx === endIdx) {
        found = true;
        break;
      }
      if (closed[current.idx]) continue;
      closed[current.idx] = 1;

      const cx = current.idx % this.cols;
      const cz = Math.floor(current.idx / this.cols);

      for (const [dx, dz, stepCost] of dirs) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (!this.isTruckCellAllowed(nx, nz)) continue;

        if (dx !== 0 && dz !== 0) {
          if (!this.isTruckCellAllowed(cx + dx, cz) || !this.isTruckCellAllowed(cx, cz + dz)) {
            continue;
          }
        }

        const nIdx = nz * this.cols + nx;
        if (closed[nIdx]) continue;

        const tentativeG = gScore[current.idx] + stepCost;
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = current.idx;
          gScore[nIdx] = tentativeG;
          const f = tentativeG + this.heuristic(nx, nz, endCell.gx, endCell.gz);
          this.heapPush(openHeap, { idx: nIdx, f });
        }
      }
    }

    if (!found) {
      return [endExact];
    }

    const gridCells: { gx: number; gz: number }[] = [];
    let cur = endIdx;
    while (cur !== -1 && cur !== startIdx) {
      gridCells.push({ gx: cur % this.cols, gz: Math.floor(cur / this.cols) });
      cur = cameFrom[cur];
    }
    gridCells.reverse();

    if (gridCells.length === 0) {
      return [endExact];
    }

    const worldPts: THREE.Vector3[] = gridCells.map((c) => this.gridToWorld(c.gx, c.gz));
    worldPts[worldPts.length - 1] = endExact;

    const smoothed: THREE.Vector3[] = [];
    let anchor = this.gridToWorld(startCell.gx, startCell.gz);
    if (this.isTruckCellAllowed(rawStart.gx, rawStart.gz)) {
      anchor = new THREE.Vector3(startWorld.x, 0, startWorld.z);
    }
    let i = 0;
    while (i < worldPts.length) {
      let furthest = i;
      for (let j = worldPts.length - 1; j > i; j--) {
        if (this.hasTruckLineOfSight(anchor, worldPts[j])) {
          furthest = j;
          break;
        }
      }
      smoothed.push(worldPts[furthest]);
      anchor = worldPts[furthest];
      i = furthest + 1;
    }

    return smoothed;
  }

  /**
   * Boat-only A* pathfinding restricted strictly to navigable river channel cells (waterAllowed).
   */
  public findWaterPath(startWorld: THREE.Vector3, endWorld: THREE.Vector3): THREE.Vector3[] {
    const rawStart = this.worldToGrid(startWorld.x, startWorld.z);
    const rawEnd = this.worldToGrid(endWorld.x, endWorld.z);

    const startCell = this.findNearestWaterCell(rawStart.gx, rawStart.gz);
    const endCell = this.findNearestWaterCell(rawEnd.gx, rawEnd.gz);

    if (!startCell || !endCell) {
      return [new THREE.Vector3(endWorld.x, 0, endWorld.z)];
    }

    const endExact = this.isWaterCellAllowed(rawEnd.gx, rawEnd.gz)
      ? new THREE.Vector3(endWorld.x, 0, endWorld.z)
      : this.gridToWorld(endCell.gx, endCell.gz);

    if (startCell.gx === endCell.gx && startCell.gz === endCell.gz) {
      return [endExact];
    }

    const total = this.cols * this.rows;
    const gScore = new Float32Array(total).fill(Infinity);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);

    const startIdx = startCell.gz * this.cols + startCell.gx;
    const endIdx = endCell.gz * this.cols + endCell.gx;
    gScore[startIdx] = 0;

    const openHeap: HeapNode[] = [
      { idx: startIdx, f: this.heuristic(startCell.gx, startCell.gz, endCell.gx, endCell.gz) },
    ];

    const dirs: [number, number, number][] = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, Math.SQRT2],
      [1, -1, Math.SQRT2],
      [-1, 1, Math.SQRT2],
      [-1, -1, Math.SQRT2],
    ];

    let found = false;
    while (openHeap.length > 0) {
      const current = this.heapPop(openHeap)!;
      if (current.idx === endIdx) {
        found = true;
        break;
      }
      if (closed[current.idx]) continue;
      closed[current.idx] = 1;

      const cx = current.idx % this.cols;
      const cz = Math.floor(current.idx / this.cols);

      for (const [dx, dz, stepCost] of dirs) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (!this.isWaterCellAllowed(nx, nz)) continue;

        if (dx !== 0 && dz !== 0) {
          if (!this.isWaterCellAllowed(cx + dx, cz) || !this.isWaterCellAllowed(cx, cz + dz)) {
            continue;
          }
        }

        const nIdx = nz * this.cols + nx;
        if (closed[nIdx]) continue;

        const tentativeG = gScore[current.idx] + stepCost;
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = current.idx;
          gScore[nIdx] = tentativeG;
          const f = tentativeG + this.heuristic(nx, nz, endCell.gx, endCell.gz);
          this.heapPush(openHeap, { idx: nIdx, f });
        }
      }
    }

    if (!found) {
      return [endExact];
    }

    const gridCells: { gx: number; gz: number }[] = [];
    let cur = endIdx;
    while (cur !== -1 && cur !== startIdx) {
      gridCells.push({ gx: cur % this.cols, gz: Math.floor(cur / this.cols) });
      cur = cameFrom[cur];
    }
    gridCells.reverse();

    if (gridCells.length === 0) {
      return [endExact];
    }

    const worldPts: THREE.Vector3[] = gridCells.map((c) => this.gridToWorld(c.gx, c.gz));
    worldPts[worldPts.length - 1] = endExact;

    const smoothed: THREE.Vector3[] = [];
    let anchor = this.gridToWorld(startCell.gx, startCell.gz);
    if (this.isWaterCellAllowed(rawStart.gx, rawStart.gz)) {
      anchor = new THREE.Vector3(startWorld.x, 0, startWorld.z);
    }
    let i = 0;
    while (i < worldPts.length) {
      let furthest = i;
      for (let j = worldPts.length - 1; j > i; j--) {
        if (this.hasWaterLineOfSight(anchor, worldPts[j])) {
          furthest = j;
          break;
        }
      }
      smoothed.push(worldPts[furthest]);
      anchor = worldPts[furthest];
      i = furthest + 1;
    }

    return smoothed;
  }

  private hasWaterLineOfSight(a: THREE.Vector3, b: THREE.Vector3): boolean {
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(2, Math.ceil(dist * 3));
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const sx = a.x + (b.x - a.x) * t;
      const sz = a.z + (b.z - a.z) * t;
      const { gx, gz } = this.worldToGrid(sx, sz);
      if (!this.isWaterCellAllowed(gx, gz)) return false;
    }
    return true;
  }

  private hasTruckLineOfSight(a: THREE.Vector3, b: THREE.Vector3): boolean {
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(2, Math.ceil(dist * 3));
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const sx = a.x + (b.x - a.x) * t;
      const sz = a.z + (b.z - a.z) * t;
      const { gx, gz } = this.worldToGrid(sx, sz);
      if (!this.isTruckCellAllowed(gx, gz)) return false;
    }
    return true;
  }

  private hasLineOfSight(a: THREE.Vector3, b: THREE.Vector3): boolean {
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(2, Math.ceil(dist * 3));
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const sx = a.x + (b.x - a.x) * t;
      const sz = a.z + (b.z - a.z) * t;
      const { gx, gz } = this.worldToGrid(sx, sz);
      if (this.isCellBlocked(gx, gz)) return false;
    }
    return true;
  }

  private heuristic(ax: number, az: number, bx: number, bz: number): number {
    const dx = Math.abs(ax - bx);
    const dz = Math.abs(az - bz);
    return dx + dz + (Math.SQRT2 - 2) * Math.min(dx, dz);
  }

  private heapPush(heap: HeapNode[], node: HeapNode): void {
    heap.push(node);
    let idx = heap.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (heap[parent].f <= heap[idx].f) break;
      [heap[parent], heap[idx]] = [heap[idx], heap[parent]];
      idx = parent;
    }
  }

  private heapPop(heap: HeapNode[]): HeapNode | undefined {
    if (heap.length === 0) return undefined;
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let idx = 0;
      const n = heap.length;
      while (true) {
        let smallest = idx;
        const left = idx * 2 + 1;
        const right = idx * 2 + 2;
        if (left < n && heap[left].f < heap[smallest].f) smallest = left;
        if (right < n && heap[right].f < heap[smallest].f) smallest = right;
        if (smallest === idx) break;
        [heap[idx], heap[smallest]] = [heap[smallest], heap[idx]];
        idx = smallest;
      }
    }
    return top;
  }
}
