import * as THREE from 'three';
import { LivestockPen } from './LivestockPen';
import { NavigationGrid } from './Pathfinder';
import {
  LandExpansionStatus,
  LIVESTOCK_LOT_BUY_PRICE,
  LIVESTOCK_LOT_RENT_DAILY,
  SavedLivestockLotData,
} from './types';

function createLivestockSignTexture(
  title: string,
  subtext: string,
  bgColor: string,
  accentColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 170;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 360, 170);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 344, 154);

  ctx.fillStyle = '#fefce8';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 180, 62);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(subtext, 180, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * LivestockLot - West-zone livestock planning parcel (8.4 x 7.2).
 * Must be Rented (80V/day) or Bought (4,000V) before constructing a Chicken Coop (Lv.2+)
 * or Cow Barn (Lv.3+) on it.
 */
export class LivestockLot {
  public readonly id: string;
  public readonly label: string;
  public readonly center: THREE.Vector3;
  public readonly gateSide: 'south' | 'north';
  public readonly interactPoint: THREE.Vector3;
  public readonly width = 8.4;
  public readonly depth = 7.2;
  public readonly group: THREE.Group;
  public readonly hitMesh: THREE.Mesh;

  public status: LandExpansionStatus = 'locked';
  public priceTier: number | null = null;
  public pen: LivestockPen | null = null;

  private lockedVisualGroup: THREE.Group;
  private emptyPadGroup: THREE.Group;
  private signMesh!: THREE.Mesh;
  private padSignMesh!: THREE.Mesh;
  private highlightMesh: THREE.Mesh;

  constructor(
    id: string,
    label: string,
    center: THREE.Vector3,
    gateSide: 'south' | 'north',
  ) {
    this.id = id;
    this.label = label;
    this.center = center.clone();
    this.gateSide = gateSide;
    this.interactPoint = new THREE.Vector3(
      center.x + 1.2,
      0,
      center.z + (gateSide === 'south' ? 4.4 : -4.4),
    );

    this.group = new THREE.Group();
    this.group.position.copy(center);

    this.lockedVisualGroup = new THREE.Group();
    this.emptyPadGroup = new THREE.Group();
    this.group.add(this.lockedVisualGroup, this.emptyPadGroup);

    this.buildLockedVisuals();
    this.buildEmptyPadVisuals();

    const ringGeo = new THREE.RingGeometry(4.5, 4.85, 4);
    ringGeo.rotateZ(Math.PI / 4);
    ringGeo.rotateX(-Math.PI / 2);
    this.highlightMesh = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0, depthWrite: false }),
    );
    this.highlightMesh.position.y = 0.08;
    this.group.add(this.highlightMesh);

    this.hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.width, 2.2, this.depth),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.hitMesh.position.y = 1.1;
    this.hitMesh.userData = { entityType: 'livestock_lot', entity: this };
    this.group.add(this.hitMesh);

    this.syncVisuals();
  }

  private buildLockedVisuals(): void {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.9 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 });
    const turfMat = new THREE.MeshStandardMaterial({ color: 0x5d8d43, roughness: 0.96 });

    const pad = new THREE.Mesh(new THREE.BoxGeometry(this.width - 0.2, 0.05, this.depth - 0.2), turfMat);
    pad.position.y = 0.025;
    pad.receiveShadow = true;
    this.lockedVisualGroup.add(pad);

    const hw = this.width / 2 - 0.25;
    const hd = this.depth / 2 - 0.25;
    const corners: [number, number][] = [
      [-hw, -hd],
      [0, -hd],
      [hw, -hd],
      [hw, 0],
      [hw, hd],
      [0, hd],
      [-hw, hd],
      [-hw, 0],
    ];
    corners.forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), woodMat);
      post.position.set(px, 0.45, pz);
      post.castShadow = true;
      this.lockedVisualGroup.add(post);
    });

    const addBar = (x: number, z: number, w: number, d: number) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), ropeMat);
      bar.position.set(x, 0.65, z);
      bar.castShadow = true;
      this.lockedVisualGroup.add(bar);
    };
    addBar(0, -hd, hw * 2, 0.08);
    addBar(0, hd, hw * 2, 0.08);
    addBar(-hw, 0, 0.08, hd * 2);
    addBar(hw, 0, 0.08, hd * 2);

    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.5, 6), woodMat);
    signPost.position.set(0, 0.75, 0);
    signPost.castShadow = true;
    this.signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.25, 0.12),
      new THREE.MeshStandardMaterial({
        map: createLivestockSignTexture(
          this.label.toUpperCase(),
          `THUÊ ${LIVESTOCK_LOT_RENT_DAILY}V/NG · MUA ${LIVESTOCK_LOT_BUY_PRICE.toLocaleString()}V`,
          '#1e293b',
          '#facc15',
        ),
        roughness: 0.48,
      }),
    );
    this.signMesh.position.set(0, 1.48, 0);
    if (this.gateSide === 'north') {
      this.signMesh.rotation.y = Math.PI;
    }
    this.lockedVisualGroup.add(signPost, this.signMesh);
  }

  private buildEmptyPadVisuals(): void {
    const padMat = new THREE.MeshStandardMaterial({ color: 0x7aa859, roughness: 0.92 });
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.6 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x7c5333, roughness: 0.88 });

    const pad = new THREE.Mesh(new THREE.BoxGeometry(this.width - 0.3, 0.06, this.depth - 0.3), padMat);
    pad.position.y = 0.03;
    pad.receiveShadow = true;
    this.emptyPadGroup.add(pad);

    const hw = this.width / 2 - 0.25;
    const hd = this.depth / 2 - 0.25;
    [
      [0, -hd, hw * 2, 0.1],
      [0, hd, hw * 2, 0.1],
      [-hw, 0, 0.1, hd * 2],
      [hw, 0, 0.1, hd * 2],
    ].forEach(([bx, bz, w, d]) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), borderMat);
      strip.position.set(bx, 0.06, bz);
      this.emptyPadGroup.add(strip);
    });

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.45, 6), postMat);
    post.position.set(0, 0.72, 0);
    post.castShadow = true;
    this.padSignMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.55, 1.2, 0.12),
      new THREE.MeshStandardMaterial({
        map: createLivestockSignTexture(
          'ĐẤT ĐÃ MỞ KHÓA',
          'CLICK ĐỂ XÂY CHUỒNG GÀ / BÒ',
          '#064e3b',
          '#4ade80',
        ),
        roughness: 0.48,
      }),
    );
    this.padSignMesh.position.set(0, 1.42, 0);
    if (this.gateSide === 'north') {
      this.padSignMesh.rotation.y = Math.PI;
    }
    this.emptyPadGroup.add(post, this.padSignMesh);
  }

  public setStatus(status: LandExpansionStatus, priceTier?: number): void {
    this.status = status;
    this.priceTier = status === 'locked' ? null : priceTier ?? this.priceTier;
    this.syncVisuals();
  }

  public attachPen(pen: LivestockPen): void {
    this.pen = pen;
    this.syncVisuals();
  }

  public detachPen(): void {
    this.pen = null;
    this.syncVisuals();
  }

  private syncVisuals(): void {
    const locked = this.status === 'locked';
    const hasPen = this.pen !== null;
    this.lockedVisualGroup.visible = locked;
    this.emptyPadGroup.visible = !locked && !hasPen;
    this.hitMesh.visible = !hasPen;
    if (hasPen) {
      this.setHovered(false);
    }
  }

  public setHovered(hovered: boolean): void {
    if (this.pen !== null) {
      (this.highlightMesh.material as THREE.MeshBasicMaterial).opacity = 0;
      return;
    }
    const mat = this.highlightMesh.material as THREE.MeshBasicMaterial;
    mat.color.setHex(this.status === 'locked' ? 0xfacc15 : 0x4ade80);
    mat.opacity = hovered ? 0.75 : 0;
  }

  public syncNavGrid(navGrid: NavigationGrid): void {
    if (this.pen) {
      this.pen.registerObstacles(navGrid);
      return;
    }
    if (this.status === 'locked') {
      navGrid.markRectObstacle(this.center.x, this.center.z, this.width - 0.3, this.depth - 0.3);
      navGrid.markWalkableRect(this.interactPoint.x, this.interactPoint.z, 2.6, 2.2);
    } else {
      navGrid.markWalkableRect(this.center.x, this.center.z, this.width, this.depth);
    }
  }

  public serialize(): SavedLivestockLotData {
    return {
      id: this.id,
      status: this.status,
      priceTier: this.priceTier ?? undefined,
    };
  }
}
