import * as THREE from 'three';
import { Building } from './Building';
import { FarmPlot } from './FarmPlot';
import { FishPond } from './FishPond';
import { LivestockLot } from './LivestockLot';
import { Unit, WorldBridge } from './Unit';

/**
 * Boss - The Farm Owner (Dark navy blue Stickman wearing a brown cowboy hat).
 * Uses 1x1 Grid A* pathfinding to walk around obstacles, inspect the Barn/Market,
 * and assign Farmers to FarmPlots.
 */
export class Boss extends Unit {
  public statusText = 'Sẵn sàng quản lý trang trại';

  constructor(id: string, position: THREE.Vector3) {
    super({
      id,
      role: 'boss',
      name: 'Ông Chủ',
      color: 0x162d59,
      position,
      speed: 2.6,
    });

    this.attachCowboyHat();
  }

  private attachCowboyHat(): void {
    const cowboyHatGroup = new THREE.Group();
    cowboyHatGroup.position.y = 0.17;

    const hatBrownMat = new THREE.MeshStandardMaterial({
      color: 0x7c4a24,
      roughness: 0.78,
      metalness: 0.05,
    });
    const bandMat = new THREE.MeshStandardMaterial({
      color: 0x2b1b10,
      roughness: 0.55,
      metalness: 0.1,
    });
    const buckleMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.25,
      metalness: 0.85,
    });

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.045, 16), hatBrownMat);
    brim.scale.set(1.06, 1, 1.18);
    brim.castShadow = true;
    cowboyHatGroup.add(brim);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.28, 12), hatBrownMat);
    crown.position.y = 0.15;
    crown.castShadow = true;
    cowboyHatGroup.add(crown);

    const crownTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.3), hatBrownMat);
    crownTop.position.y = 0.27;
    cowboyHatGroup.add(crownTop);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.238, 0.244, 0.055, 12), bandMat);
    band.position.y = 0.05;
    cowboyHatGroup.add(band);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), buckleMat);
    buckle.position.set(0, 0.05, 0.235);
    cowboyHatGroup.add(buckle);

    this.headGroup.add(cowboyHatGroup);
  }

  public commandGoToGround(point: THREE.Vector3): void {
    this.statusText = 'Đang di chuyển quanh trang trại';
    this.moveToAStar(point, 0.25, () => {
      this.activity = 'idle';
      this.statusText = 'Sẵn sàng quản lý trang trại';
    });
  }

  public commandInteractBuilding(building: Building, world: WorldBridge): void {
    const targetLabels: Record<string, string> = {
      market: 'Đang đi ra Khu Chợ Quê',
      barn: 'Đang đi tới Nhà Kho Đỏ',
      canteen: 'Đang đi tới Nhà Ăn Nhân Viên',
      office: 'Đang đi tới Văn Phòng Điều Hành',
      labor_center: 'Đang đi tới Trung tâm Cung ứng Lao động',
      agri_center: 'Đang đi tới Trung tâm Dịch vụ Nông nghiệp',
      vet_center: 'Đang đi tới Trung tâm Thú y',
      bank: 'Đang đi tới Ngân Hàng',
      tax_office: 'Đang đi tới Chi Cục Thuế',
      transport_company: 'Đang đi tới Công ty Vận Tải',
      supermarket: 'Đang đi tới Siêu Thị Hiện Đại',
      seafood_plant: 'Đang đi tới Nhà Máy Chế Biến Thủy Sản',
    };
    this.statusText = targetLabels[building.type] ?? `Đang đi tới ${building.name}`;

    this.moveToAStar(building.interactPoint, 0.95, () => {
      const lookDir = new THREE.Vector3().subVectors(building.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      this.activity = 'idle';
      this.statusText = 'Sẵn sàng quản lý trang trại';

      building.triggerPulse();
      if (
        building.type === 'market' ||
        building.type === 'barn' ||
        building.type === 'canteen' ||
        building.type === 'office' ||
        building.type === 'labor_center' ||
        building.type === 'agri_center' ||
        building.type === 'vet_center' ||
        building.type === 'bank' ||
        building.type === 'tax_office' ||
        building.type === 'transport_company' ||
        building.type === 'supermarket' ||
        building.type === 'seafood_plant'
      ) {
        world.openShop(building.type);
      }
    });
  }

  public commandInteractPlannedPlot(plot: FarmPlot, world: WorldBridge): void {
    this.statusText = `Đang đi xem quy hoạch ${plot.label}`;
    this.moveToAStar(plot.position, 2.0, () => {
      const lookDir = new THREE.Vector3().subVectors(plot.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      this.activity = 'idle';
      this.statusText = 'Sẵn sàng quản lý trang trại';
      world.openPlannedPlotModal(plot.id);
    });
  }

  public commandInteractLivestockLot(lot: LivestockLot, world: WorldBridge): void {
    this.statusText = `Đang đi xem ${lot.label}`;
    this.moveToAStar(lot.interactPoint, 1.0, () => {
      const lookDir = new THREE.Vector3().subVectors(lot.center, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      this.activity = 'idle';
      this.statusText = 'Sẵn sàng quản lý trang trại';
      world.openLivestockLotModal(lot.id);
    });
  }

  public commandInteractFishPond(pond: FishPond, world: WorldBridge): void {
    this.statusText = `Đang đi xem ${pond.label}`;
    this.moveToAStar(pond.interactPoint, 1.0, () => {
      const lookDir = new THREE.Vector3().subVectors(pond.center, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      this.activity = 'idle';
      this.statusText = 'Sẵn sàng quản lý trang trại';
      world.openFishPondModal(pond.id);
    });
  }

  public override update(delta: number): void {
    super.update(delta);
    this.updateOverheadLabels('Ông Chủ', this.statusText, 'none', 'normal');
  }
}
