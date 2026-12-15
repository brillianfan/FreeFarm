import * as THREE from 'three';
import { BuildingType } from './types';

export interface BuildingConfig {
  id: string;
  type: BuildingType;
  name: string;
  position: THREE.Vector3;
  rotationY?: number;
  interactRadius?: number;
}

/**
 * Building - Extensible structure class for Red Barn (with Accountant Desk),
 * Rural Market, Labor Supply Center, Agricultural Service Center, and Veterinary Clinic.
 */
export class Building {
  public readonly id: string;
  public readonly type: BuildingType;
  public readonly name: string;
  public readonly group: THREE.Group;
  public readonly interactPoint: THREE.Vector3;
  public readonly interactRadius: number;
  public readonly hitMesh: THREE.Mesh;

  // Special station attached to Red Barn
  public readonly accountantDeskPoint: THREE.Vector3;

  // Dining seats when type === 'canteen'
  private canteenSeats: Array<{
    index: number;
    approachPoint: THREE.Vector3;
    seatPos: THREE.Vector3;
    facingYaw: number;
    occupiedBy: string | null;
  }> = [];

  private highlightRing: THREE.Mesh;
  private bankCoinGroup: THREE.Group | null = null;
  private taxScaleGroup: THREE.Group | null = null;
  private coldFanGroups: THREE.Group[] = [];
  private researchLabBlueprintGroup: THREE.Group | null = null;
  private researchLabBuiltGroup: THREE.Group | null = null;
  private researchTelescopeGroup: THREE.Group | null = null;
  private researchProgressGroup: THREE.Group | null = null;
  private researchProgressBarFill: THREE.Mesh | null = null;
  private researchStatusSprite: THREE.Sprite | null = null;
  private lastResearchSpriteKey = '';
  private lockBadgeSprite: THREE.Sprite | null = null;
  private lockedRequiredLevel: number | null = null;
  private bouncePhase = 0;
  private pulseAmount = 0;

  constructor(config: BuildingConfig) {
    this.id = config.id;
    this.type = config.type;
    this.name = config.name;
    this.interactRadius =
      config.interactRadius ??
      (config.type === 'supermarket'
        ? 6.4
        : config.type === 'seafood_plant'
          ? 5.8
          : config.type === 'market' || config.type === 'agri_center' || config.type === 'transport_company'
            ? 4.8
            : 4.0);

    this.group = new THREE.Group();
    this.group.position.copy(config.position);
    if (config.rotationY) {
      this.group.rotation.y = config.rotationY;
    }

    if (this.type === 'barn') {
      this.buildRedBarn();
    } else if (this.type === 'cold_storage') {
      this.buildColdStorage();
    } else if (this.type === 'office') {
      this.buildExecutiveOffice();
    } else if (this.type === 'canteen') {
      this.buildCanteen(config.position, config.rotationY ?? 0);
    } else if (this.type === 'fish_warehouse') {
      this.buildFishWarehouse();
    } else if (this.type === 'market') {
      this.buildRuralMarket();
    } else if (this.type === 'labor_center') {
      this.buildLaborCenter();
    } else if (this.type === 'agri_center') {
      this.buildAgriCenter();
    } else if (this.type === 'vet_center') {
      this.buildVetCenter();
    } else if (this.type === 'bank') {
      this.buildBank();
    } else if (this.type === 'tax_office') {
      this.buildTaxOffice();
    } else if (this.type === 'transport_company') {
      this.buildTransportCompany();
    } else if (this.type === 'supermarket') {
      this.buildSupermarket();
    } else if (this.type === 'residential_area') {
      this.buildResidentialArea();
    } else if (this.type === 'fine_dining') {
      this.buildFineDining();
    } else if (this.type === 'grand_hotel') {
      this.buildGrandHotel();
    } else if (this.type === 'seafood_plant') {
      this.buildSeafoodPlant();
    } else if (this.type === 'research_lab') {
      this.buildResearchLab();
    }

    const ringInner =
      this.type === 'supermarket'
        ? 6.6
        : this.type === 'grand_hotel' || this.type === 'seafood_plant'
          ? 5.8
          : this.type === 'fine_dining' || this.type === 'residential_area'
            ? 4.8
        : this.type === 'market' || this.type === 'agri_center' || this.type === 'transport_company'
          ? 4.6
          : this.type === 'labor_center' ||
              this.type === 'vet_center' ||
              this.type === 'bank' ||
              this.type === 'tax_office' ||
              this.type === 'office' ||
              this.type === 'research_lab' ||
              this.type === 'canteen'
            ? 4.1
            : 3.1;
    const ringGeo = new THREE.RingGeometry(ringInner, ringInner + 0.34, 36);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.highlightRing = new THREE.Mesh(ringGeo, ringMat);
    this.highlightRing.position.y = 0.06;
    this.group.add(this.highlightRing);

    const hitSize =
      this.type === 'barn'
        ? new THREE.BoxGeometry(6.8, 5.4, 6.4)
        : this.type === 'fish_warehouse'
          ? new THREE.BoxGeometry(6.2, 4.4, 5.6)
            : this.type === 'office'
              ? new THREE.BoxGeometry(7.0, 4.6, 5.2)
              : this.type === 'research_lab'
                ? new THREE.BoxGeometry(6.4, 5.2, 5.4)
                : this.type === 'canteen'
                  ? new THREE.BoxGeometry(7.2, 4.2, 6.2)
        : this.type === 'supermarket'
          ? new THREE.BoxGeometry(13.2, 6.6, 8.8)
          : this.type === 'seafood_plant'
            ? new THREE.BoxGeometry(13.0, 6.4, 8.4)
          : this.type === 'grand_hotel'
            ? new THREE.BoxGeometry(10.5, 12.0, 8.0)
            : this.type === 'fine_dining'
              ? new THREE.BoxGeometry(10.0, 5.8, 7.6)
              : this.type === 'residential_area'
                ? new THREE.BoxGeometry(9.6, 4.8, 7.2)
          : this.type === 'transport_company'
            ? new THREE.BoxGeometry(10.0, 4.8, 6.0)
            : this.type === 'market'
              ? new THREE.BoxGeometry(8.6, 4.6, 8.2)
              : this.type === 'agri_center'
                ? new THREE.BoxGeometry(8.8, 4.8, 8.0)
                : this.type === 'bank'
                  ? new THREE.BoxGeometry(8.6, 5.8, 7.6)
                  : this.type === 'tax_office'
                    ? new THREE.BoxGeometry(8.2, 5.8, 7.2)
                    : new THREE.BoxGeometry(7.6, 4.4, 6.8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    this.hitMesh = new THREE.Mesh(hitSize, hitMat);
    this.hitMesh.position.y =
      this.type === 'supermarket'
        ? 3.2
        : this.type === 'seafood_plant'
          ? 3.1
        : this.type === 'grand_hotel'
          ? 6.0
          : this.type === 'fine_dining'
            ? 2.9
            : this.type === 'residential_area'
              ? 2.4
        : this.type === 'barn' || this.type === 'bank' || this.type === 'tax_office' || this.type === 'research_lab'
          ? 2.6
          : 2.2;
    this.hitMesh.userData = { entityType: 'building', entity: this };
    this.group.add(this.hitMesh);

    // Approach point in front (+Z in building local coordinates)
    const forwardDist =
      this.type === 'supermarket'
        ? 7.2
        : this.type === 'grand_hotel' || this.type === 'seafood_plant'
          ? 5.6
          : this.type === 'fine_dining' || this.type === 'residential_area'
            ? 5.2
        : this.type === 'barn' || this.type === 'fish_warehouse' || this.type === 'cold_storage'
          ? 3.8
          : this.type === 'office'
            ? 4.0
            : this.type === 'research_lab'
              ? 4.1
              : this.type === 'canteen'
                ? 4.2
          : this.type === 'market' || this.type === 'agri_center' || this.type === 'transport_company'
            ? 5.0
            : 4.5;
    const localForward = new THREE.Vector3(0, 0, forwardDist);
    localForward.applyAxisAngle(new THREE.Vector3(0, 1, 0), config.rotationY ?? 0);
    this.interactPoint = config.position.clone().add(localForward);

    // Barn station (Accountant office alcove on +X porch)
    this.accountantDeskPoint = config.position.clone().add(new THREE.Vector3(3.45, 0, 1.3));
  }

  private buildRedBarn(): void {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7c8288, roughness: 0.9, metalness: 0.05 });
    const redWoodMat = new THREE.MeshStandardMaterial({ color: 0xb92b27, roughness: 0.72, metalness: 0.04 });
    const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xf3f0e6, roughness: 0.55, metalness: 0.05 });
    const darkRoofMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.45, metalness: 0.25 });
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xe2b84b, roughness: 0.92, metalness: 0.0 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.28, metalness: 0.78 });
    const deskWoodMat = new THREE.MeshStandardMaterial({ color: 0x854d27, roughness: 0.72 });

    // 1. Stone foundation plinth
    const foundation = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.36, 5.8), stoneMat);
    foundation.position.y = 0.18;
    foundation.castShadow = true;
    foundation.receiveShadow = true;
    this.group.add(foundation);

    // 2. Main red timber barn body
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.7, 5.4), redWoodMat);
    body.position.y = 1.71;
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    // 3. Gambrel-style pitched roof
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-2.75, 0);
    roofShape.lineTo(-1.95, 1.35);
    roofShape.lineTo(0, 2.05);
    roofShape.lineTo(1.95, 1.35);
    roofShape.lineTo(2.75, 0);
    roofShape.closePath();

    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 5.9,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 1,
    });
    roofGeo.translate(0, 0, -2.95);
    const roof = new THREE.Mesh(roofGeo, darkRoofMat);
    roof.position.y = 3.04;
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.group.add(roof);

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-2.38, 0);
    gableShape.lineTo(-1.75, 1.2);
    gableShape.lineTo(0, 1.82);
    gableShape.lineTo(1.75, 1.2);
    gableShape.lineTo(2.38, 0);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 5.42, bevelEnabled: false });
    gableGeo.translate(0, 0, -2.71);
    const gable = new THREE.Mesh(gableGeo, redWoodMat);
    gable.position.y = 3.02;
    gable.castShadow = true;
    this.group.add(gable);

    // 4. White front double barn doors + X-bracing
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.16), whiteTrimMat);
    doorFrame.position.set(0, 1.46, 2.72);
    this.group.add(doorFrame);

    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.98, 0.18), redWoodMat);
    doorPanel.position.set(0, 1.38, 2.74);
    this.group.add(doorPanel);

    const doorDivider = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.0, 0.22), whiteTrimMat);
    doorDivider.position.set(0, 1.38, 2.76);
    this.group.add(doorDivider);

    [-0.48, 0.48].forEach((dx) => {
      const diag1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.06), whiteTrimMat);
      diag1.position.set(dx, 1.38, 2.84);
      diag1.rotation.z = 0.42;
      this.group.add(diag1);
      const diag2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.06), whiteTrimMat);
      diag2.position.set(dx, 1.38, 2.84);
      diag2.rotation.z = -0.42;
      this.group.add(diag2);
    });

    // 5. Loft hay window
    const loftFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.14), whiteTrimMat);
    loftFrame.position.set(0, 3.65, 2.73);
    this.group.add(loftFrame);
    const loftDark = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.16), darkRoofMat);
    loftDark.position.set(0, 3.65, 2.74);
    this.group.add(loftDark);

    // 6. Roof cupola + weathervane
    const cupola = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.75, 0.85), whiteTrimMat);
    cupola.position.set(0, 5.05, 0);
    cupola.castShadow = true;
    this.group.add(cupola);

    const cupolaRoof = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.55, 4), darkRoofMat);
    cupolaRoof.rotation.y = Math.PI / 4;
    cupolaRoof.position.set(0, 5.68, 0);
    cupolaRoof.castShadow = true;
    this.group.add(cupolaRoof);

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), metalMat);
    spire.position.set(0, 6.1, 0);
    this.group.add(spire);

    // 7. Accountant Desk Nook (Bàn giấy Kế toán có mái che bên hông phải Nhà Kho)
    const officeFloor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 2.4), stoneMat);
    officeFloor.position.set(3.45, 0.08, 0.6);
    officeFloor.receiveShadow = true;
    this.group.add(officeFloor);

    const officeRoof = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 2.6), darkRoofMat);
    officeRoof.position.set(3.45, 2.45, 0.6);
    officeRoof.rotation.z = -0.18;
    officeRoof.castShadow = true;
    this.group.add(officeRoof);

    [
      [4.35, -0.45],
      [4.35, 1.65],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.3, 0.14), whiteTrimMat);
      post.position.set(px, 1.25, pz);
      post.castShadow = true;
      this.group.add(post);
    });

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.1, 0.82), deskWoodMat);
    deskTop.position.set(3.45, 0.88, 0.25);
    deskTop.castShadow = true;
    const deskLegs = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.7), darkRoofMat);
    deskLegs.position.set(3.45, 0.48, 0.25);
    const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.32), whiteTrimMat);
    ledger.position.set(3.35, 0.96, 0.28);
    const deskLampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.16, 8),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 }),
    );
    deskLampShade.position.set(3.85, 1.18, 0.1);
    const deskLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.25, 6), metalMat);
    deskLampStem.position.set(3.85, 1.02, 0.1);
    this.group.add(deskTop, deskLegs, ledger, deskLampShade, deskLampStem);

    // 8. Decorative Wooden Supply Table (Bàn gỗ phụ bên trái Nhà Kho)
    const benchTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 1.8), deskWoodMat);
    benchTop.position.set(-3.25, 0.86, -0.3);
    benchTop.castShadow = true;
    const benchLegs = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.78, 1.65), darkRoofMat);
    benchLegs.position.set(-3.25, 0.42, -0.3);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.45), hayMat);
    crate.position.set(-3.25, 1.12, -0.65);
    this.group.add(benchTop, benchLegs, crate);

    // 9. Hay bales outside corner
    const hay1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.65), hayMat);
    hay1.position.set(-2.95, 0.3, 1.8);
    hay1.rotation.y = 0.18;
    hay1.castShadow = true;
    hay1.receiveShadow = true;
    this.group.add(hay1);
  }

  private createBrickPlazaTexture(tint = '#cbd5e1'): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 512, 512);

    const tileW = 64;
    const tileH = 32;
    const shades = ['#d5dde6', '#c6d0db', '#cfd8e3', '#bdc8d5'];

    for (let row = 0; row < 512 / tileH; row++) {
      const offsetX = row % 2 === 0 ? 0 : tileW / 2;
      for (let col = -1; col <= 512 / tileW; col++) {
        ctx.fillStyle = shades[(row * 7 + col * 3 + 16) % shades.length];
        ctx.fillRect(col * tileW + offsetX + 2, row * tileH + 2, tileW - 4, tileH - 4);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 3);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  private createSignCanvasTexture(bg: string, border: string, title: string, accent: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = accent;
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 66);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildRuralMarket(): void {
    const brickTex = this.createBrickPlazaTexture();
    const plazaMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.86, metalness: 0.04 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, metalness: 0.05 });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.82, metalness: 0.04 });
    const counterMat = new THREE.MeshStandardMaterial({ color: 0xa16a3f, roughness: 0.68, metalness: 0.04 });
    const blueAwningMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.78, metalness: 0.04 });
    const lightBlueAwningMat = new THREE.MeshStandardMaterial({ color: 0xeff6ff, roughness: 0.82, metalness: 0.02 });
    const basketMat = new THREE.MeshStandardMaterial({ color: 0xb68649, roughness: 0.92 });
    const wheatMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.75 });
    const cornMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const greenLeafMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.8 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 10.8), plazaMat);
    plaza.position.y = 0.07;
    plaza.receiveShadow = true;
    this.group.add(plaza);

    const curb = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.1, 11.1), curbMat);
    curb.position.y = 0.05;
    curb.receiveShadow = true;
    this.group.add(curb);

    const postGeo = new THREE.CylinderGeometry(0.13, 0.15, 3.25, 8);
    [
      [-3.4, -2.3],
      [0, -2.3],
      [3.4, -2.3],
      [-3.4, 2.3],
      [0, 2.3],
      [3.4, 2.3],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, timberMat);
      post.position.set(px, 1.72, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      this.group.add(post);
    });

    const numStripes = 7;
    const stripeWidth = 1.12;
    for (let i = 0; i < numStripes; i++) {
      const mat = i % 2 === 0 ? blueAwningMat : lightBlueAwningMat;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(stripeWidth, 0.14, 5.8), mat);
      panel.position.set((i - 3) * stripeWidth, 3.55, 0.2);
      panel.rotation.x = 0.14;
      panel.castShadow = true;
      panel.receiveShadow = true;
      this.group.add(panel);
    }

    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.72, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#1d4ed8', '#93c5fd', 'CHỢ QUÊ', '#fef08a'),
        roughness: 0.5,
      }),
    );
    signBoard.position.set(0, 3.18, 2.95);
    signBoard.castShadow = true;
    this.group.add(signBoard);

    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.95, 1.05), timberMat);
    counterBase.position.set(0, 0.6, 1.45);
    counterBase.castShadow = true;
    counterBase.receiveShadow = true;
    this.group.add(counterBase);

    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.12, 1.25), counterMat);
    counterTop.position.set(0, 1.12, 1.45);
    counterTop.castShadow = true;
    this.group.add(counterTop);

    const backShelf = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.35, 0.8), timberMat);
    backShelf.position.set(0, 0.8, -1.7);
    backShelf.castShadow = true;
    this.group.add(backShelf);

    const createProduceBasket = (bx: number, by: number, bz: number, produce: 'wheat' | 'corn') => {
      const basketGroup = new THREE.Group();
      basketGroup.position.set(bx, by, bz);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.44, 0.56, 10), basketMat);
      rim.position.y = 0.28;
      rim.castShadow = true;
      basketGroup.add(rim);

      if (produce === 'wheat') {
        for (let k = 0; k < 4; k++) {
          const sheaf = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.48, 7), wheatMat);
          sheaf.position.set((k - 1.5) * 0.14, 0.58, (k % 2 === 0 ? 1 : -1) * 0.08);
          sheaf.rotation.z = (k - 1.5) * 0.18;
          sheaf.castShadow = true;
          basketGroup.add(sheaf);
        }
      } else {
        for (let k = 0; k < 5; k++) {
          const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.36, 7), cornMat);
          const ang = (k / 5) * Math.PI * 2;
          cob.position.set(Math.cos(ang) * 0.18, 0.56, Math.sin(ang) * 0.18);
          cob.rotation.set(Math.sin(ang) * 0.35, 0, Math.cos(ang) * 0.35);
          cob.castShadow = true;
          basketGroup.add(cob);
        }
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 5), greenLeafMat);
        leaf.position.y = 0.62;
        basketGroup.add(leaf);
      }
      this.group.add(basketGroup);
    };

    createProduceBasket(-2.45, 0.14, 2.7, 'wheat');
    createProduceBasket(-1.1, 0.14, 2.75, 'corn');
    createProduceBasket(1.2, 0.14, 2.75, 'corn');
    createProduceBasket(2.5, 0.14, 2.7, 'wheat');

    const scaleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.5, 8), brassMat);
    scaleStem.position.set(0, 1.42, 1.45);
    const scaleBeam = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.04), brassMat);
    scaleBeam.position.set(0, 1.64, 1.45);
    this.group.add(scaleStem, scaleBeam);
  }

  /**
   * Trung tâm Cung ứng Lao động (Labor Supply Center - North Zone)
   */
  private buildLaborCenter(): void {
    const plazaMat = new THREE.MeshStandardMaterial({ map: this.createBrickPlazaTexture(), roughness: 0.85 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5, metalness: 0.15 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.35 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.14, 8.2), plazaMat);
    plaza.position.y = 0.07;
    plaza.receiveShadow = true;
    this.group.add(plaza);

    const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 4.8), wallMat);
    body.position.set(0, 1.54, -0.3);
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.42, 5.4), roofMat);
    roof.position.set(0, 3.12, -0.3);
    roof.castShadow = true;
    this.group.add(roof);

    const roofTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.55, 3.2), trimMat);
    roofTop.position.set(0, 3.58, -0.3);
    roofTop.castShadow = true;
    this.group.add(roofTop);

    // Front glass doors & awning
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.4), orangeMat);
    awning.position.set(0, 2.38, 2.45);
    awning.rotation.x = 0.16;
    awning.castShadow = true;
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.0, 0.16), glassMat);
    doorGlass.position.set(0, 1.15, 2.12);
    this.group.add(awning, doorGlass);

    // Side windows
    [-2.2, 2.2].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.16), glassMat);
      win.position.set(wx, 1.75, 2.12);
      this.group.add(win);
    });

    // Signboard
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.78, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#0f172a', '#38bdf8', 'CUNG ỨNG LAO ĐỘNG', '#fde047'),
        roughness: 0.45,
      }),
    );
    sign.position.set(0, 3.65, 2.25);
    sign.castShadow = true;
    this.group.add(sign);

    // Outdoor hiring notice board & bench
    const boardPost = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 0.14), trimMat);
    boardPost.position.set(-3.0, 0.88, 2.8);
    boardPost.castShadow = true;
    const noticePaper = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.16), wallMat);
    noticePaper.position.set(-3.0, 1.05, 2.82);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 0.65), orangeMat);
    bench.position.set(2.8, 0.35, 2.8);
    bench.castShadow = true;
    this.group.add(boardPost, noticePaper, bench);
  }

  /**
   * Trung tâm Dịch vụ Nông nghiệp (Wholesale Seeds, Supplies & Tractors - East Zone)
   */
  private buildAgriCenter(): void {
    const plazaMat = new THREE.MeshStandardMaterial({ map: this.createBrickPlazaTexture(), roughness: 0.85 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xece7d6, roughness: 0.75 });
    const greenRoofMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55, metalness: 0.12 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x9a643b, roughness: 0.86 });
    const drumMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45, metalness: 0.3 });

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.14, 9.4), plazaMat);
    plaza.position.y = 0.07;
    plaza.receiveShadow = true;
    this.group.add(plaza);

    const hall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.9, 5.2), wallMat);
    hall.position.set(0, 1.59, -0.7);
    hall.castShadow = true;
    hall.receiveShadow = true;
    this.group.add(hall);

    // Pitched industrial warehouse roof
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-3.9, 0);
    roofShape.lineTo(0, 1.45);
    roofShape.lineTo(3.9, 0);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 5.8, bevelEnabled: false });
    roofGeo.translate(0, 0, -2.9);
    const roof = new THREE.Mesh(roofGeo, greenRoofMat);
    roof.position.set(0, 3.04, -0.7);
    roof.castShadow = true;
    this.group.add(roof);

    // Front canopy overhang
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 2.2), greenRoofMat);
    canopy.position.set(0, 2.65, 2.8);
    canopy.rotation.x = 0.12;
    canopy.castShadow = true;
    this.group.add(canopy);

    // Signboard
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.8, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#14532d', '#86efac', 'DỊCH VỤ NÔNG NGHIỆP', '#fde047'),
        roughness: 0.45,
      }),
    );
    sign.position.set(0, 3.65, 2.05);
    sign.castShadow = true;
    this.group.add(sign);

    // Wholesale seed bags, fertilizer drums & mini tractor display pad outside
    [-2.4, -1.5].forEach((cx) => {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.65), yellowMat);
      bag.position.set(cx, 0.42, 2.5);
      bag.castShadow = true;
      this.group.add(bag);
    });
    [1.8, 2.6].forEach((dx) => {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.85, 10), drumMat);
      drum.position.set(dx, 0.56, 2.5);
      drum.castShadow = true;
      this.group.add(drum);
    });
    const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.1), crateMat);
    pallet.position.set(0, 0.23, 2.75);
    this.group.add(pallet);
  }

  /**
   * Trung tâm Thú y (Veterinary Clinic with 3D Red Cross emblem - North-West Zone)
   */
  private buildVetCenter(): void {
    const plazaMat = new THREE.MeshStandardMaterial({ map: this.createBrickPlazaTexture(), roughness: 0.85 });
    const whiteWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const tealRoofMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.48, metalness: 0.12 });
    const redCrossMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.2, metalness: 0.3 });

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 7.8), plazaMat);
    plaza.position.y = 0.07;
    plaza.receiveShadow = true;
    this.group.add(plaza);

    const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.7, 4.6), whiteWallMat);
    body.position.set(0, 1.49, -0.3);
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.38, 5.2), tealRoofMat);
    roof.position.set(0, 3.02, -0.3);
    roof.castShadow = true;
    this.group.add(roof);

    // 3D Red Cross Emblem on rooftop pedestal
    const crossBoard = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 0.32), whiteWallMat);
    crossBoard.position.set(0, 3.92, 1.1);
    crossBoard.castShadow = true;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.38), redCrossMat);
    crossV.position.set(0, 3.92, 1.12);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 0.38), redCrossMat);
    crossH.position.set(0, 3.92, 1.12);
    this.group.add(crossBoard, crossV, crossH);

    // Front glass door & windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.95, 0.16), glassMat);
    door.position.set(0, 1.12, 2.02);
    this.group.add(door);

    [-2.0, 2.0].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.16), glassMat);
      win.position.set(wx, 1.68, 2.02);
      this.group.add(win);
    });

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.72, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#115e59', '#5eead4', 'TRUNG TÂM THÚ Y', '#ffffff'),
        roughness: 0.45,
      }),
    );
    sign.position.set(0, 2.75, 2.15);
    sign.castShadow = true;
    this.group.add(sign);

    // Medicine supply box outside
    const medBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.7), whiteWallMat);
    medBox.position.set(-2.3, 0.44, 2.55);
    medBox.castShadow = true;
    const medCross = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.12), redCrossMat);
    medCross.position.set(-2.3, 0.76, 2.55);
    this.group.add(medBox, medCross);
  }

  private createCoinDollarTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(104, 96, 16, 128, 128, 120);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.6, '#facc15');
    grad.addColorStop(1, '#ca8a04');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(128, 128, 102, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 148px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 128, 134);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * Ngân Hàng (Bank - White-gray neoclassical hall with columns & golden $ coin emblem on roof)
   */
  private buildBank(): void {
    const plazaMat = new THREE.MeshStandardMaterial({
      map: this.createBrickPlazaTexture('#cbd5e1'),
      roughness: 0.82,
    });
    const marbleLightMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.42,
      metalness: 0.08,
    });
    const marbleMidMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.5,
      metalness: 0.1,
    });
    const slateMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.48,
      metalness: 0.22,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.35,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.15,
      metalness: 0.4,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.22,
      metalness: 0.85,
    });

    // Paved stone plaza
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 8.4), plazaMat);
    plaza.position.y = 0.08;
    plaza.receiveShadow = true;
    this.group.add(plaza);

    // Raised marble podium & 3-step entrance staircase
    const podium = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.42, 5.6), marbleMidMat);
    podium.position.set(0, 0.37, -0.45);
    podium.castShadow = true;
    podium.receiveShadow = true;
    this.group.add(podium);

    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(4.4 + (2 - s) * 0.4, 0.14, 0.46),
        marbleMidMat,
      );
      step.position.set(0, 0.22 + s * 0.13, 2.95 - s * 0.34);
      step.castShadow = true;
      step.receiveShadow = true;
      this.group.add(step);
    }

    // Main white-gray classical vault building
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.0, 4.4), marbleLightMat);
    body.position.set(0, 2.08, -0.75);
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    // Corner stone pilasters
    [-3.25, 3.25].forEach((px) => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.04, 4.55), marbleMidMat);
      pilaster.position.set(px, 2.08, -0.75);
      pilaster.castShadow = true;
      this.group.add(pilaster);
    });

    // Four grand front columns supporting portico cornice
    const columnGeo = new THREE.CylinderGeometry(0.22, 0.26, 2.75, 14);
    const colPositions = [-2.55, -1.05, 1.05, 2.55];
    colPositions.forEach((cx) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.68), marbleMidMat);
      plinth.position.set(cx, 0.7, 1.92);
      plinth.castShadow = true;

      const shaft = new THREE.Mesh(columnGeo, marbleLightMat);
      shaft.position.set(cx, 2.18, 1.92);
      shaft.castShadow = true;

      const capital = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.7), marbleMidMat);
      capital.position.set(cx, 3.55, 1.92);
      capital.castShadow = true;

      this.group.add(plinth, shaft, capital);
    });

    // Entablature & flat stone cornice
    const entablature = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.42, 5.65), slateMat);
    entablature.position.set(0, 3.85, -0.45);
    entablature.castShadow = true;
    this.group.add(entablature);

    // Classical triangular pediment over front facade
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-3.95, 0);
    pedShape.lineTo(0, 1.15);
    pedShape.lineTo(3.95, 0);
    pedShape.closePath();
    const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 5.5, bevelEnabled: false });
    pedGeo.translate(0, 0, -2.75);
    const pediment = new THREE.Mesh(pedGeo, marbleMidMat);
    pediment.position.set(0, 4.06, -0.45);
    pediment.castShadow = true;
    this.group.add(pediment);

    // Roof parapet trim
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.32, 3.0), slateMat);
    parapet.position.set(0, 4.82, -0.5);
    parapet.castShadow = true;
    this.group.add(parapet);

    // Brass-framed glass double doors & security windows
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.25, 0.16), darkTrimMat);
    doorFrame.position.set(0, 1.7, 1.46);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.04, 0.18), glassMat);
    doorGlass.position.set(0, 1.68, 1.48);
    const doorDivider = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.04, 0.2), goldMat);
    doorDivider.position.set(0, 1.68, 1.49);
    this.group.add(doorFrame, doorGlass, doorDivider);

    [-2.05, 2.05].forEach((wx) => {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.3, 0.16), darkTrimMat);
      winFrame.position.set(wx, 1.98, 1.46);
      const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.08, 0.18), glassMat);
      winGlass.position.set(wx, 1.98, 1.48);
      this.group.add(winFrame, winGlass);
    });

    // Gold-bordered "NGÂN HÀNG" Signboard
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.7, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#1e293b', '#facc15', 'NGÂN HÀNG', '#fef08a'),
        roughness: 0.42,
      }),
    );
    sign.position.set(0, 3.88, 2.45);
    sign.castShadow = true;
    this.group.add(sign);

    // Rooftop Golden "$" Coin Emblem (spins slowly in update())
    const coinPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.35, 12), goldMat);
    coinPedestal.position.set(0, 5.12, 0.25);
    coinPedestal.castShadow = true;
    this.group.add(coinPedestal);

    this.bankCoinGroup = new THREE.Group();
    this.bankCoinGroup.position.set(0, 6.08, 0.25);

    const coinTex = this.createCoinDollarTexture();
    const coinFaceMat = new THREE.MeshStandardMaterial({
      map: coinTex,
      roughness: 0.25,
      metalness: 0.65,
    });
    const coinCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.2, 24), [
      goldMat,
      coinFaceMat,
      coinFaceMat,
    ]);
    coinCyl.rotation.x = Math.PI / 2;
    coinCyl.castShadow = true;

    const rimTorus = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.08, 10, 24), goldMat);
    rimTorus.castShadow = true;

    this.bankCoinGroup.add(coinCyl, rimTorus);
    this.group.add(this.bankCoinGroup);

    // Decorative gold bollards in front
    [-2.9, 2.9].forEach((bx) => {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.72, 8), darkTrimMat);
      bollard.position.set(bx, 0.52, 3.2);
      bollard.castShadow = true;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), goldMat);
      cap.position.set(bx, 0.9, 3.2);
      this.group.add(bollard, cap);
    });
  }

  /**
   * Chi Cục Thuế (Tax Office - Formal navy-blue government hall with scales & tax declaration emblem)
   */
  private buildTaxOffice(): void {
    const plazaMat = new THREE.MeshStandardMaterial({
      map: this.createBrickPlazaTexture('#cbd5e1'),
      roughness: 0.82,
    });
    const navyWallMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      roughness: 0.52,
      metalness: 0.12,
    });
    const deepNavyMat = new THREE.MeshStandardMaterial({
      color: 0x172554,
      roughness: 0.44,
      metalness: 0.25,
    });
    const whiteTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.42,
      metalness: 0.08,
    });
    const slateStoneMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.72,
      metalness: 0.1,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.18,
      metalness: 0.4,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.22,
      metalness: 0.85,
    });
    const ledgerPaperMat = new THREE.MeshStandardMaterial({
      color: 0xfefce8,
      roughness: 0.58,
    });

    // Paved stone plaza
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 7.8), plazaMat);
    plaza.position.y = 0.08;
    plaza.receiveShadow = true;
    this.group.add(plaza);

    // Granite foundation podium & entrance steps
    const podium = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.38, 5.2), slateStoneMat);
    podium.position.set(0, 0.35, -0.4);
    podium.castShadow = true;
    podium.receiveShadow = true;
    this.group.add(podium);

    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(3.8 + (2 - s) * 0.35, 0.13, 0.44),
        whiteTrimMat,
      );
      step.position.set(0, 0.2 + s * 0.12, 2.72 - s * 0.32);
      step.castShadow = true;
      step.receiveShadow = true;
      this.group.add(step);
    }

    // Main formal navy-blue civic building
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.95, 4.1), navyWallMat);
    body.position.set(0, 2.02, -0.7);
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    // Crisp white corner pilasters
    [-3.08, 3.08].forEach((px) => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.0, 4.24), whiteTrimMat);
      pilaster.position.set(px, 2.02, -0.7);
      pilaster.castShadow = true;
      this.group.add(pilaster);
    });

    // Four white neoclassical portico columns
    const colGeo = new THREE.CylinderGeometry(0.18, 0.22, 2.7, 12);
    [-2.25, -0.95, 0.95, 2.25].forEach((cx) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.58), whiteTrimMat);
      plinth.position.set(cx, 0.65, 1.8);
      plinth.castShadow = true;
      const shaft = new THREE.Mesh(colGeo, whiteTrimMat);
      shaft.position.set(cx, 2.1, 1.8);
      shaft.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), whiteTrimMat);
      cap.position.set(cx, 3.45, 1.8);
      cap.castShadow = true;
      this.group.add(plinth, shaft, cap);
    });

    // Deep navy entablature & stepped parapet roof
    const entablature = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.42, 5.25), deepNavyMat);
    entablature.position.set(0, 3.74, -0.4);
    entablature.castShadow = true;
    this.group.add(entablature);

    const goldCornice = new THREE.Mesh(new THREE.BoxGeometry(7.42, 0.1, 5.36), goldMat);
    goldCornice.position.set(0, 3.53, -0.4);
    this.group.add(goldCornice);

    const upperAttic = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.58, 3.4), deepNavyMat);
    upperAttic.position.set(0, 4.24, -0.5);
    upperAttic.castShadow = true;
    this.group.add(upperAttic);

    // Formal entrance door & tall windows
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.15, 0.16), whiteTrimMat);
    doorFrame.position.set(0, 1.62, 1.36);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.96, 0.18), deepNavyMat);
    doorLeaf.position.set(0, 1.6, 1.38);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.2), glassMat);
    doorGlass.position.set(0, 1.82, 1.39);
    this.group.add(doorFrame, doorLeaf, doorGlass);

    [-1.9, 1.9].forEach((wx) => {
      const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.28, 0.16), whiteTrimMat);
      wFrame.position.set(wx, 1.95, 1.36);
      const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.18), glassMat);
      wGlass.position.set(wx, 1.95, 1.38);
      this.group.add(wFrame, wGlass);
    });

    // Signboard: CHI CỤC THUẾ
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.72, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#0f172a', '#facc15', 'CHI CỤC THUẾ', '#ffffff'),
        roughness: 0.4,
      }),
    );
    sign.position.set(0, 3.78, 2.3);
    sign.castShadow = true;
    this.group.add(sign);

    // Rooftop Tax Declaration Plaque + Golden Balance Scale Emblem
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.7), whiteTrimMat);
    pedestal.position.set(0, 4.67, 0.15);
    pedestal.castShadow = true;
    this.group.add(pedestal);

    // Tax declaration ledger tablet behind scale
    const docBack = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.96, 0.1), ledgerPaperMat);
    docBack.position.set(-0.95, 5.05, 0.25);
    docBack.rotation.z = 0.08;
    docBack.castShadow = true;
    const docHeader = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.12), navyWallMat);
    docHeader.position.set(-0.98, 5.34, 0.26);
    docHeader.rotation.z = 0.08;
    const docLine1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.12), slateStoneMat);
    docLine1.position.set(-0.95, 5.12, 0.26);
    docLine1.rotation.z = 0.08;
    const docLine2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.12), slateStoneMat);
    docLine2.position.set(-0.94, 4.94, 0.26);
    docLine2.rotation.z = 0.08;
    this.group.add(docBack, docHeader, docLine1, docLine2);

    // Golden Scale of Justice / Tax Balance
    const scaleStand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.35, 10), goldMat);
    scaleStand.position.set(0.2, 5.45, 0.15);
    scaleStand.castShadow = true;
    const scaleFinial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), goldMat);
    scaleFinial.position.set(0.2, 6.18, 0.15);
    this.group.add(scaleStand, scaleFinial);

    const scaleGroup = new THREE.Group();
    scaleGroup.position.set(0.2, 6.02, 0.15);
    this.taxScaleGroup = scaleGroup;

    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.09), goldMat);
    beam.castShadow = true;
    scaleGroup.add(beam);

    [-0.78, 0.78].forEach((sx) => {
      const rodL = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 6), goldMat);
      rodL.position.set(sx - 0.14, -0.31, 0);
      rodL.rotation.z = -0.22;
      const rodR = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 6), goldMat);
      rodR.position.set(sx + 0.14, -0.31, 0);
      rodR.rotation.z = 0.22;
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.1, 14), goldMat);
      pan.position.set(sx, -0.62, 0);
      pan.castShadow = true;
      scaleGroup.add(rodL, rodR, pan);
    });
    this.group.add(scaleGroup);

    // Decorative front navy & gold bollards
    [-2.75, 2.75].forEach((bx) => {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.68, 8), deepNavyMat);
      bollard.position.set(bx, 0.5, 2.95);
      bollard.castShadow = true;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), goldMat);
      cap.position.set(bx, 0.86, 2.95);
      this.group.add(bollard, cap);
    });
  }

  /**
   * Công ty Vận Tải (Transport Company Office & Truck Yard along the Asphalt Highway)
   */
  private buildTransportCompany(): void {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85, metalness: 0.05 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.62, metalness: 0.08 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45, metalness: 0.3 });
    const orangeAccentMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5, metalness: 0.12 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.4 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.65 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });

    // Concrete foundation platform
    const pad = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 5.2), concreteMat);
    pad.position.set(0, 0.08, 0);
    pad.receiveShadow = true;
    this.group.add(pad);

    // Main dispatch office + garage service bay
    const office = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.9, 4.0), wallMat);
    office.position.set(-2.1, 1.61, -0.2);
    office.castShadow = true;
    office.receiveShadow = true;
    this.group.add(office);

    const garage = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.3, 4.2), steelMat);
    garage.position.set(2.2, 1.81, -0.2);
    garage.castShadow = true;
    garage.receiveShadow = true;
    this.group.add(garage);

    // Corrugated blue logistics roof + orange accent trim
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.34, 4.8), navyMat);
    roof.position.set(0, 3.6, -0.2);
    roof.castShadow = true;
    this.group.add(roof);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.16, 4.95), orangeAccentMat);
    trim.position.set(0, 3.38, -0.2);
    this.group.add(trim);

    // Front canopy over dispatch entrance
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.4), navyMat);
    canopy.position.set(-2.1, 2.48, 2.45);
    canopy.rotation.x = 0.12;
    canopy.castShadow = true;
    this.group.add(canopy);

    // Dispatch glass window & doorway
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, 0.16), glassMat);
    door.position.set(-2.8, 1.15, 1.82);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 0.16), glassMat);
    win.position.set(-1.1, 1.65, 1.82);
    this.group.add(door, win);

    // Garage rolling shutter bay door
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.6, 0.18), wallMat);
    shutter.position.set(2.2, 1.45, 1.92);
    this.group.add(shutter);

    // Rooftop signboard
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.84, 0.2),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#0f172a', '#f97316', 'CÔNG TY VẬN TẢI', '#fde047'),
        roughness: 0.42,
      }),
    );
    sign.position.set(0, 4.22, 2.15);
    sign.castShadow = true;
    this.group.add(sign);

    // Diesel fuel dispenser & stacked spare truck tires outside
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.45, 0.5), orangeAccentMat);
    pump.position.set(4.3, 0.88, 2.05);
    pump.castShadow = true;
    const pumpHead = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.46), wallMat);
    pumpHead.position.set(4.3, 1.45, 2.05);
    this.group.add(pump, pumpHead);

    for (let t = 0; t < 3; t++) {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.12, 8, 14), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(-4.35, 0.26 + t * 0.22, 1.95);
      tire.castShadow = true;
      this.group.add(tire);
    }
  }

  private buildResidentialArea(): void {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.82 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.76 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });

    [-2.8, 0.8, 3.4].forEach((x, i) => {
      const house = new THREE.Mesh(new THREE.BoxGeometry(i === 1 ? 2.8 : 2.4, 2.4, 3.2), wallMat);
      house.position.set(x, 1.2, -0.2);
      house.castShadow = true;
      house.receiveShadow = true;
      this.group.add(house);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(i === 1 ? 2.15 : 1.85, 1.45, 4), roofMat);
      roof.position.set(x, 3.1, -0.2);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      this.group.add(roof);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.55, 0.12), trimMat);
      door.position.set(x, 0.78, 1.43);
      this.group.add(door);
    });

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.25, 0.16),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#78350f', '#fde68a', 'KHU DÂN CƯ', '#ffffff'),
        roughness: 0.58,
      }),
    );
    board.position.set(-4.0, 2.15, 2.15);
    this.group.add(board);
  }

  private buildFineDining(): void {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.12 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.42 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.78,
      roughness: 0.1,
      metalness: 0.35,
    });
    const hall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.8, 6.2), wallMat);
    hall.position.set(0, 2.4, -0.2);
    hall.castShadow = true;
    hall.receiveShadow = true;
    this.group.add(hall);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.42, 6.8), goldMat);
    roof.position.set(0, 4.95, -0.2);
    roof.castShadow = true;
    this.group.add(roof);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.8, 0.12), glassMat);
    glass.position.set(0, 1.65, 2.95);
    this.group.add(glass);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 1.05, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#0f172a', '#fbbf24', 'FINE DINING · DAO - NĨA', '#ffffff'),
        roughness: 0.42,
      }),
    );
    sign.position.set(0, 3.95, 3.12);
    this.group.add(sign);
  }

  private buildGrandHotel(): void {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.12 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.38, metalness: 0.25 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      roughness: 0.12,
      metalness: 0.4,
    });
    const tower = new THREE.Mesh(new THREE.BoxGeometry(8.8, 10.8, 7.2), whiteMat);
    tower.position.set(0, 5.4, -0.4);
    tower.castShadow = true;
    tower.receiveShadow = true;
    this.group.add(tower);
    [-3.3, -1.1, 1.1, 3.3].forEach((x) => {
      [-2.9, -0.9, 1.1].forEach((z) => {
        const windowMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 0.12), glassMat);
        windowMesh.position.set(x, 4.7 + z * 0.55, 3.24);
        this.group.add(windowMesh);
      });
    });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.5, 7.8), blueMat);
    roof.position.set(0, 11.05, -0.4);
    roof.castShadow = true;
    this.group.add(roof);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 1.15, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#1e3a8a', '#60a5fa', 'GRAND HOTEL ★★★★★', '#ffffff'),
        roughness: 0.38,
      }),
    );
    sign.position.set(0, 9.55, 3.24);
    this.group.add(sign);
  }

  /**
   * Khu Siêu Thị Hiện Đại (Modern Supermarket at East end of the Asphalt Highway)
   */
  private buildSupermarket(): void {
    const plazaMat = new THREE.MeshStandardMaterial({
      map: this.createBrickPlazaTexture('#dbe4ee'),
      roughness: 0.78,
    });
    const wallWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48, metalness: 0.08 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.25 });
    const tealMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.42, metalness: 0.18 });
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.2 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.12,
      metalness: 0.42,
      transparent: true,
      opacity: 0.78,
    });
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.65 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.8 });

    // Wide paved shopping plaza
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.18, 9.2), plazaMat);
    plaza.position.set(0, 0.09, 0.2);
    plaza.receiveShadow = true;
    this.group.add(plaza);

    // Main modern retail hall
    const hall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.1, 6.2), wallWhiteMat);
    hall.position.set(0, 2.23, -0.7);
    hall.castShadow = true;
    hall.receiveShadow = true;
    this.group.add(hall);

    // Side architectural dark slate fins
    [-5.75, 5.75].forEach((fx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.45, 6.7), slateMat);
      fin.position.set(fx, 2.38, -0.6);
      fin.castShadow = true;
      this.group.add(fin);
    });

    // Emerald & Amber Modern Architectural Roof Canopy
    const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.48, 7.6), slateMat);
    mainRoof.position.set(0, 4.5, -0.2);
    mainRoof.castShadow = true;
    this.group.add(mainRoof);

    const frontCanopy = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.28, 2.4), tealMat);
    frontCanopy.position.set(0, 3.62, 3.25);
    frontCanopy.castShadow = true;
    this.group.add(frontCanopy);

    const fasciaStrip = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.18, 0.24), amberMat);
    fasciaStrip.position.set(0, 3.55, 4.45);
    this.group.add(fasciaStrip);

    // Front glass curtain wall + visible interior shelves
    const innerBack = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.7, 0.3), shelfMat);
    innerBack.position.set(0, 1.55, 1.85);
    this.group.add(innerBack);

    const curtainGlass = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.9, 0.14), glassMat);
    curtainGlass.position.set(0, 1.65, 2.42);
    this.group.add(curtainGlass);

    // Automatic double sliding entrance doors
    const doorPortal = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.55, 0.36), slateMat);
    doorPortal.position.set(0, 1.45, 2.52);
    const doorLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.25, 0.4), glassMat);
    doorLeft.position.set(-0.6, 1.38, 2.54);
    const doorRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.25, 0.4), glassMat);
    doorRight.position.set(0.6, 1.38, 2.54);
    this.group.add(doorPortal, doorLeft, doorRight);

    // Canopy support columns
    [-4.6, -2.0, 2.0, 4.6].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.45, 10), metalMat);
      col.position.set(cx, 1.88, 4.15);
      col.castShadow = true;
      this.group.add(col);
    });

    // Rooftop HVAC & solar array
    [-3.2, 3.2].forEach((hx) => {
      const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 1.4), metalMat);
      hvac.position.set(hx, 5.05, -1.2);
      hvac.castShadow = true;
      this.group.add(hvac);
    });

    // Large Rooftop Illuminated Billboard "SIÊU THỊ HIỆN ĐẠI"
    const billboard = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 1.35, 0.28),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#064e3b', '#facc15', 'SIÊU THỊ HIỆN ĐẠI', '#ffffff'),
        roughness: 0.38,
      }),
    );
    billboard.position.set(0, 5.45, 2.95);
    billboard.castShadow = true;
    this.group.add(billboard);

    // Shopping cart corral on right terrace
    const corralRail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 0.08), metalMat);
    corralRail.position.set(4.1, 0.6, 3.4);
    for (let c = 0; c < 3; c++) {
      const cart = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.56), metalMat);
      cart.position.set(3.55 + c * 0.48, 0.46, 3.7);
      cart.castShadow = true;
      this.group.add(cart);
    }
    this.group.add(corralRail);
  }

  /**
   * Nhà Máy Chế Biến Thủy Sản (Modern Blue/White Corrugated Waterfront Processing Plant)
   * Local +Z faces North toward asphalt truck bay; local -Z opens to a wooden/concrete river pier.
   */
  private buildSeafoodPlant(): void {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.84, metalness: 0.06 });
    const whiteWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52, metalness: 0.08 });
    const blueRoofMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.36, metalness: 0.35 });
    const navyTrimMat = new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.45, metalness: 0.25 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.14,
      metalness: 0.4,
      transparent: true,
      opacity: 0.78,
    });
    const pierWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const iceBoxMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.32 });

    // 1. Concrete industrial slab foundation
    const slab = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.22, 6.8), concreteMat);
    slab.position.set(0, 0.11, -0.2);
    slab.receiveShadow = true;
    this.group.add(slab);

    // 2. Main Processing Hall + Cold Storage Wing
    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.6, 5.2), whiteWallMat);
    mainHall.position.set(-1.4, 2.02, -0.2);
    mainHall.castShadow = true;
    mainHall.receiveShadow = true;
    this.group.add(mainHall);

    const coldWing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 4.6), whiteWallMat);
    coldWing.position.set(4.5, 1.62, -0.2);
    coldWing.castShadow = true;
    coldWing.receiveShadow = true;
    this.group.add(coldWing);

    // Corrugated blue pitched industrial roof + ridges
    const roofBase = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.36, 5.8), blueRoofMat);
    roofBase.position.set(-1.4, 3.98, -0.2);
    roofBase.castShadow = true;
    const roofPeak = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.52, 3.2), blueRoofMat);
    roofPeak.position.set(-1.4, 4.38, -0.2);
    roofPeak.castShadow = true;
    const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.32, 5.0), blueRoofMat);
    wingRoof.position.set(4.5, 3.16, -0.2);
    wingRoof.castShadow = true;
    this.group.add(roofBase, roofPeak, wingRoof);

    for (let rx = -5.2; rx <= 2.4; rx += 1.25) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 5.75), navyTrimMat);
      rib.position.set(rx, 4.18, -0.2);
      this.group.add(rib);
    }

    // Blue accent fascia stripe
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.24, 5.4), navyTrimMat);
    fascia.position.set(1.5, 3.72, -0.2);
    this.group.add(fascia);

    // 3. Industrial chimney stack & rooftop cold chillers
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 2.8, 12), steelMat);
    chimney.position.set(-4.3, 5.5, -1.5);
    chimney.castShadow = true;
    const chimneyRing = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 12), blueRoofMat);
    chimneyRing.position.set(-4.3, 6.72, -1.5);
    this.group.add(chimney, chimneyRing);

    [3.8, 5.1].forEach((cx) => {
      const chiller = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.72, 1.3), steelMat);
      chiller.position.set(cx, 3.68, -0.2);
      chiller.castShadow = true;
      this.group.add(chiller);
    });

    // 4. North Truck Loading Canopy & Doors (+Z local -> North facing bay)
    const loadingCanopy = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 1.8), blueRoofMat);
    loadingCanopy.position.set(-1.0, 2.95, 3.1);
    loadingCanopy.castShadow = true;
    this.group.add(loadingCanopy);

    const shutterDoor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.3, 0.18), steelMat);
    shutterDoor.position.set(-1.6, 1.35, 2.45);
    const officeWindow = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 0.16), glassMat);
    officeWindow.position.set(1.6, 1.8, 2.45);
    this.group.add(shutterDoor, officeWindow);

    // Signboard: NHÀ MÁY THỦY SẢN
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.0, 0.2),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#0c4a6e', '#38bdf8', 'NHÀ MÁY THỦY SẢN', '#ffffff'),
        roughness: 0.38,
      }),
    );
    sign.position.set(0.4, 4.75, 2.6);
    sign.castShadow = true;
    this.group.add(sign);

    // 5. Waterfront River Pier extending out on local -Z (World +Z directly onto river)
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.2, 3.8), pierWoodMat);
    pierDeck.position.set(-0.5, 0.28, -5.0);
    pierDeck.castShadow = true;
    pierDeck.receiveShadow = true;
    this.group.add(pierDeck);

    [-3.2, -0.5, 2.2].forEach((px) => {
      [-3.5, -6.5].forEach((pz) => {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.1, 8), navyTrimMat);
        piling.position.set(px, 0.35, pz);
        piling.castShadow = true;
        this.group.add(piling);
      });
    });

    // Insulated fish crates on pier & dockside
    [
      [-2.2, 0.62, -4.6],
      [-1.3, 0.62, -5.2],
      [1.2, 0.62, -4.8],
      [4.5, 0.45, 2.5],
    ].forEach(([ix, iy, iz]) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.56), iceBoxMat);
      box.position.set(ix, iy, iz);
      box.castShadow = true;
      this.group.add(box);
    });
  }

  /**
   * Văn Phòng Điều Hành (Executive Farm Office for Accountant, Managers, Buyer & Sales teams)
   */
  private buildExecutiveOffice(): void {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.86 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.56 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.44, metalness: 0.28 });
    const indigoMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.42, metalness: 0.24 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.12,
      metalness: 0.42,
      transparent: true,
      opacity: 0.78,
    });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.2, 5.2), concreteMat);
    plinth.position.set(0, 0.1, 0);
    plinth.receiveShadow = true;
    this.group.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.85, 3.8), wallMat);
    body.position.set(0, 1.62, -0.35);
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(6.14, 0.48, 3.94), slateMat);
    baseTrim.position.set(0, 0.44, -0.35);
    this.group.add(baseTrim);

    const roofLower = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.3, 4.4), slateMat);
    roofLower.position.set(0, 3.16, -0.35);
    roofLower.castShadow = true;
    const roofUpper = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.52, 2.8), indigoMat);
    roofUpper.position.set(0, 3.55, -0.35);
    roofUpper.castShadow = true;
    this.group.add(roofLower, roofUpper);

    // Front glass lobby & awning
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.3), indigoMat);
    awning.position.set(0, 2.42, 1.98);
    awning.rotation.x = 0.12;
    awning.castShadow = true;
    const portal = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.05, 0.16), glassMat);
    portal.position.set(0, 1.22, 1.56);
    this.group.add(awning, portal);

    [-1.95, 1.95].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.15, 0.16), glassMat);
      win.position.set(wx, 1.72, 1.56);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.24), timberMat);
      sill.position.set(wx, 1.12, 1.58);
      this.group.add(win, sill);
    });

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.78, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#1e1b4b', '#fbbf24', 'VĂN PHÒNG ĐIỀU HÀNH', '#ffffff'),
        roughness: 0.42,
      }),
    );
    sign.position.set(0, 3.65, 1.78);
    sign.castShadow = true;
    this.group.add(sign);
  }

  /**
   * Nhà Ăn Nhân Viên (Staff Canteen with open dining patio & 6 reserved seats)
   */
  private buildCanteen(worldPos: THREE.Vector3, rotationY: number): void {
    const plazaMat = new THREE.MeshStandardMaterial({
      map: this.createBrickPlazaTexture('#f1e4d1'),
      roughness: 0.86,
    });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
    const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.58 });
    const counterMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.68 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.75 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.18,
      transparent: true,
      opacity: 0.72,
    });

    // Paved floor covering kitchen & front open dining patio
    const floor = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 6.2), plazaMat);
    floor.position.set(0, 0.06, 0.6);
    floor.receiveShadow = true;
    this.group.add(floor);

    // Kitchen cabin on -Z back side
    const kitchen = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.65, 2.3), creamMat);
    kitchen.position.set(0, 1.44, -1.25);
    kitchen.castShadow = true;
    kitchen.receiveShadow = true;
    this.group.add(kitchen);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.34, 2.7), terracottaMat);
    roof.position.set(0, 2.92, -1.25);
    roof.castShadow = true;
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.1, 8), steelMat);
    chimney.position.set(-2.1, 3.55, -1.4);
    chimney.castShadow = true;
    this.group.add(roof, chimney);

    // Serving counter window facing patio
    const servingCounter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.98, 0.6), counterMat);
    servingCounter.position.set(0, 0.6, -0.02);
    servingCounter.castShadow = true;
    const serveWindow = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.95, 0.14), glassMat);
    serveWindow.position.set(0, 1.68, -0.1);
    this.group.add(servingCounter, serveWindow);

    // Striped dining patio canopy extending over local +Z tables
    for (let i = 0; i < 6; i++) {
      const panelMat = i % 2 === 0 ? terracottaMat : creamMat;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 3.1), panelMat);
      panel.position.set((i - 2.5) * 1.02, 2.68, 1.45);
      panel.rotation.x = 0.14;
      panel.castShadow = true;
      this.group.add(panel);
    }

    [-2.85, 2.85].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.45, 8), counterMat);
      post.position.set(px, 1.32, 2.85);
      post.castShadow = true;
      this.group.add(post);
    });

    // Two dining tables + 6 stools (3 seats around each table)
    const tableXs = [-1.45, 1.45];
    tableXs.forEach((tx) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 0.85), woodMat);
      top.position.set(tx, 0.72, 1.55);
      top.castShadow = true;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.68, 8), steelMat);
      leg.position.set(tx, 0.36, 1.55);
      this.group.add(top, leg);

      [
        [-0.38, 1.02],
        [0.38, 1.02],
        [0, 2.08],
      ].forEach(([ox, sz]) => {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.42, 8), terracottaMat);
        stool.position.set(tx + ox, 0.33, sz);
        stool.castShadow = true;
        this.group.add(stool);
      });
    });

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.76, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#7c2d12', '#fde047', 'NHÀ ĂN NHÂN VIÊN', '#ffffff'),
        roughness: 0.45,
      }),
    );
    sign.position.set(0, 3.45, 0.05);
    sign.castShadow = true;
    this.group.add(sign);

    const rotAxis = new THREE.Vector3(0, 1, 0);
    const localSeatSpecs: Array<{ ax: number; az: number; sx: number; sz: number; yaw: number }> = [
      { ax: -1.85, az: 0.55, sx: -1.83, sz: 1.02, yaw: 0 },
      { ax: -1.05, az: 0.55, sx: -1.07, sz: 1.02, yaw: 0 },
      { ax: -1.45, az: 2.55, sx: -1.45, sz: 2.08, yaw: Math.PI },
      { ax: 1.05, az: 0.55, sx: 1.07, sz: 1.02, yaw: 0 },
      { ax: 1.85, az: 0.55, sx: 1.83, sz: 1.02, yaw: 0 },
      { ax: 1.45, az: 2.55, sx: 1.45, sz: 2.08, yaw: Math.PI },
    ];
    this.canteenSeats = localSeatSpecs.map((spec, index) => ({
      index,
      approachPoint: worldPos
        .clone()
        .add(new THREE.Vector3(spec.ax, 0, spec.az).applyAxisAngle(rotAxis, rotationY)),
      seatPos: worldPos
        .clone()
        .add(new THREE.Vector3(spec.sx, 0, spec.sz).applyAxisAngle(rotAxis, rotationY)),
      facingYaw: spec.yaw + rotationY,
      occupiedBy: null,
    }));
  }

  public reserveCanteenSeat(farmerId: string): {
    seatIndex: number;
    approachPoint: THREE.Vector3;
    seatPos: THREE.Vector3;
    facingYaw: number;
  } {
    const existing = this.canteenSeats.find((s) => s.occupiedBy === farmerId);
    if (existing) {
      return {
        seatIndex: existing.index,
        approachPoint: existing.approachPoint.clone(),
        seatPos: existing.seatPos.clone(),
        facingYaw: existing.facingYaw,
      };
    }
    const free = this.canteenSeats.find((s) => s.occupiedBy === null);
    if (free) {
      free.occupiedBy = farmerId;
      return {
        seatIndex: free.index,
        approachPoint: free.approachPoint.clone(),
        seatPos: free.seatPos.clone(),
        facingYaw: free.facingYaw,
      };
    }
    const fallback = this.interactPoint.clone().add(new THREE.Vector3(0.5, 0, 0.2));
    return {
      seatIndex: -1,
      approachPoint: fallback.clone(),
      seatPos: fallback,
      facingYaw: this.group.rotation.y,
    };
  }

  public releaseCanteenSeat(farmerId: string): void {
    for (const s of this.canteenSeats) {
      if (s.occupiedBy === farmerId) s.occupiedBy = null;
    }
  }

  public releaseAllCanteenSeats(): void {
    for (const s of this.canteenSeats) {
      s.occupiedBy = null;
    }
  }

  /**
   * Nhà Kho Vùng Nuôi Cá (Aquaculture Warehouse adjacent to South Fish Ponds)
   */
  private buildFishWarehouse(): void {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62 });
    const tealRoofMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.26 });
    const blueDoorMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.5 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.36 });
    const drumMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.48 });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 5.2), concreteMat);
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    this.group.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.45, 4.6), whiteMat);
    body.position.set(0, 1.46, -0.1);
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.38, 5.1), tealRoofMat);
    roof.position.set(0, 2.86, -0.1);
    roof.castShadow = true;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.46, 2.2), tealRoofMat);
    ridge.position.set(0, 3.22, -0.1);
    ridge.castShadow = true;
    this.group.add(roof, ridge);

    // Front double warehouse door (+Z local -> facing North feeder road)
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.95, 0.16), blueDoorMat);
    door.position.set(0, 1.2, 2.22);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.1), tealRoofMat);
    canopy.position.set(0, 2.38, 2.55);
    canopy.rotation.x = 0.15;
    canopy.castShadow = true;
    this.group.add(door, canopy);

    // Feed drums & fish crates beside porch
    const drum1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.72, 10), drumMat);
    drum1.position.set(-1.85, 0.6, 2.15);
    drum1.castShadow = true;
    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.54), crateMat);
    crate1.position.set(1.75, 0.47, 2.18);
    crate1.castShadow = true;
    this.group.add(drum1, crate1);

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.72, 0.18),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#134e4a', '#5eead4', 'KHO VÙNG NUÔI CÁ', '#ffffff'),
        roughness: 0.45,
      }),
    );
    sign.position.set(0, 3.35, 2.45);
    sign.castShadow = true;
    this.group.add(sign);
  }

  private buildColdStorage(): void {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const whitePanelMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.08 });
    const frostBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.22 });
    const iceCyanMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.32,
      roughness: 0.25,
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.65 });
    const fanBladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.45 });

    // Insulated concrete slab foundation
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.34, 5.0), concreteMat);
    plinth.position.y = 0.17;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    this.group.add(plinth);

    // Main insulated white cold-room hall
    const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.85, 4.4), whitePanelMat);
    hall.position.y = 1.76;
    hall.castShadow = true;
    hall.receiveShadow = true;
    this.group.add(hall);

    // Blue thermal accent ribs & cornice roof fascia
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.38, 4.75), frostBlueMat);
    roofCap.position.y = 3.36;
    roofCap.castShadow = true;
    roofCap.receiveShadow = true;
    this.group.add(roofCap);

    [-2.5, 0, 2.5].forEach((rx) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.88, 4.48), frostBlueMat);
      rib.position.set(rx, 1.76, 0);
      this.group.add(rib);
    });

    // Heavy insulated sliding door facing front (+Z) + glowing icy status strip
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.25, 0.18), steelMat);
    doorFrame.position.set(0, 1.46, 2.18);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.02, 0.14), frostBlueMat);
    doorLeaf.position.set(0, 1.38, 2.24);
    const doorStripe = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.18), iceCyanMat);
    doorStripe.position.set(0, 2.1, 2.26);
    this.group.add(doorFrame, doorLeaf, doorStripe);

    // External cooling pipes & frosted refrigerant tank on side wall
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.9, 12), steelMat);
    tank.position.set(-2.95, 1.3, 0.4);
    tank.castShadow = true;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.3, 8), iceCyanMat);
    pipe.position.set(-2.95, 2.4, 0.4);
    this.group.add(tank, pipe);

    // Rooftop Industrial Chiller Condensers with 3D Spinning Ventilation Fans
    const condenserHousing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.56, 1.5), steelMat);
    condenserHousing.position.set(0, 3.82, -0.35);
    condenserHousing.castShadow = true;
    this.group.add(condenserHousing);

    [-1.05, 1.05].forEach((fx) => {
      const shroud = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.6, 0.32, 14, 1, true),
        frostBlueMat,
      );
      shroud.position.set(fx, 4.18, -0.35);
      this.group.add(shroud);

      const fanPivot = new THREE.Group();
      fanPivot.position.set(fx, 4.22, -0.35);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 10), steelMat);
      fanPivot.add(hub);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.13), fanBladeMat);
        const angle = (b / 4) * Math.PI * 2;
        blade.position.set(Math.cos(angle) * 0.24, 0, Math.sin(angle) * 0.24);
        blade.rotation.y = -angle;
        blade.rotation.x = 0.25;
        fanPivot.add(blade);
      }
      this.group.add(fanPivot);
      this.coldFanGroups.push(fanPivot);
    });

    // Illuminated Signboard
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.72, 0.16),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#0369a1', '#7dd3fc', 'KHO LẠNH BẢO QUẢN', '#ffffff'),
        roughness: 0.4,
      }),
    );
    sign.position.set(0, 3.25, 2.38);
    sign.castShadow = true;
    this.group.add(sign);
  }

  /**
   * Trung Tâm Nghiên Cứu Nông Nghiệp (Research Lab with scientific blue glass dome, botanical planter & rotating radar/telescope)
   */
  private buildResearchLab(): void {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.25 });
    const labWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const cyanTrimMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });
    const domeGlassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.18,
      roughness: 0.16,
      metalness: 0.12,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const domeRibMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 });

    // --- State A: Unbuilt Blueprint Foundation ---
    const blueprint = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 4.6), concreteMat);
    pad.position.set(0, 0.07, 0);
    pad.receiveShadow = true;
    blueprint.add(pad);

    const gridLineMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
    [
      [5.2, 0.03, 0.08, 0, -2.0],
      [5.2, 0.03, 0.08, 0, 2.0],
      [0.08, 0.03, 4.0, -2.56, 0],
      [0.08, 0.03, 4.0, 2.56, 0],
    ].forEach(([w, h, d, lx, lz]) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), gridLineMat);
      strip.position.set(lx, 0.15, lz);
      blueprint.add(strip);
    });

    const stakeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 });
    [
      [-2.55, -2.0],
      [2.55, -2.0],
      [-2.55, 2.0],
      [2.55, 2.0],
    ].forEach(([sx, sz]) => {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.72, 6), stakeMat);
      stake.position.set(sx, 0.42, sz);
      stake.castShadow = true;
      blueprint.add(stake);
    });

    const bpPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.85, 8), slateMat);
    bpPost.position.set(0, 0.96, 1.35);
    const bpBoard = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.76, 0.14),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#0f172a', '#38bdf8', 'ĐẤT NGHIÊN CỨU · 500V', '#e0f2fe'),
        roughness: 0.45,
      }),
    );
    bpBoard.position.set(0, 1.98, 1.35);
    blueprint.add(bpPost, bpBoard);

    this.researchLabBlueprintGroup = blueprint;
    this.group.add(blueprint);

    // --- State B: Built Scientific Research Center ---
    const built = new THREE.Group();
    built.visible = false;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.34, 4.6), concreteMat);
    plinth.position.set(0, 0.17, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    built.add(plinth);

    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.05, 3.6), labWallMat);
    mainWing.position.set(0, 1.36, -0.3);
    mainWing.castShadow = true;
    mainWing.receiveShadow = true;
    built.add(mainWing);

    const plinthRing = new THREE.Mesh(new THREE.BoxGeometry(5.12, 0.24, 3.72), slateMat);
    plinthRing.position.set(0, 0.44, -0.3);
    built.add(plinthRing);

    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(5.26, 0.22, 3.88), slateMat);
    roofDeck.position.set(0, 2.48, -0.3);
    roofDeck.castShadow = true;
    built.add(roofDeck);

    const cyanBand = new THREE.Mesh(new THREE.BoxGeometry(5.08, 0.14, 3.68), cyanTrimMat);
    cyanBand.position.set(0, 2.26, -0.3);
    built.add(cyanBand);

    // Geodesic blue scientific glass dome on roof
    const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.88, 0.22, 16), slateMat);
    domeBase.position.set(0, 2.68, -0.32);
    built.add(domeBase);

    const domeSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.66, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
      domeGlassMat,
    );
    domeSphere.position.set(0, 2.74, -0.32);
    const domeWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.68, 1),
      domeRibMat,
    );
    domeWire.position.set(0, 2.74, -0.32);
    domeWire.scale.set(1, 0.85, 1);
    built.add(domeSphere, domeWire);

    // Rooftop Rotating Telescope & Sensor Dish (side wing roof)
    const telescopeGroup = new THREE.Group();
    telescopeGroup.position.set(1.9, 2.75, -0.45);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.72, 8), steelMat);
    mast.position.y = 0.28;
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.86, 10), steelMat);
    scopeTube.position.set(0, 0.68, 0.08);
    scopeTube.rotation.x = -0.58;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 10), cyanTrimMat);
    lens.position.set(0, 0.9, 0.42);
    lens.rotation.x = Math.PI / 2 - 0.58;
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.06, 0.16, 10),
      steelMat,
    );
    dish.position.set(-0.34, 0.64, -0.05);
    dish.rotation.z = 0.55;
    telescopeGroup.add(mast, scopeTube, lens, dish);
    this.researchTelescopeGroup = telescopeGroup;
    built.add(telescopeGroup);

    // Front Glass Lobby + Botanical Sample Planter Beds
    const portal = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.75, 0.16), domeGlassMat);
    portal.position.set(0, 1.22, 1.54);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.85), slateMat);
    awning.position.set(0, 2.15, 1.82);
    awning.rotation.x = 0.1;
    built.add(portal, awning);

    [-1.68, 1.68].forEach((px) => {
      const planterBox = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.42, 0.72), slateMat);
      planterBox.position.set(px, 0.52, 1.88);
      planterBox.castShadow = true;
      const soil = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 0.58), soilMat);
      soil.position.set(px, 0.72, 1.88);
      built.add(planterBox, soil);

      for (let b = -1; b <= 1; b++) {
        const plantDome = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 6), leafMat);
        plantDome.position.set(px + b * 0.36, 0.94, 1.88);
        plantDome.castShadow = true;
        built.add(plantDome);
      }

      const labWin = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.92, 0.16), domeGlassMat);
      labWin.position.set(px, 1.52, 1.54);
      built.add(labWin);
    });

    // Illuminated Signboard
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 0.68, 0.16),
      new THREE.MeshStandardMaterial({
        map: this.createSignCanvasTexture('#0f172a', '#22d3ee', 'TRUNG TÂM NGHIÊN CỨU', '#f8fafc'),
        roughness: 0.38,
      }),
    );
    sign.position.set(0, 2.95, 1.66);
    sign.castShadow = true;
    built.add(sign);

    // 3D Floating Progress Bar + Status Sprite when active research is running
    const progGroup = new THREE.Group();
    progGroup.position.set(0, 4.7, 0);
    progGroup.visible = false;
    const barBg = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.22, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x0f172a }),
    );
    const barFill = new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 0.14, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    barFill.position.set(0, 0, 0.01);
    progGroup.add(barBg, barFill);
    this.researchProgressBarFill = barFill;
    this.researchProgressGroup = progGroup;
    built.add(progGroup);

    const statusMat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
    const statusSprite = new THREE.Sprite(statusMat);
    statusSprite.position.set(0, 5.25, 0);
    statusSprite.scale.set(3.8, 0.85, 1);
    statusSprite.visible = false;
    this.researchStatusSprite = statusSprite;
    built.add(statusSprite);

    this.researchLabBuiltGroup = built;
    this.group.add(built);
  }

  public setResearchLabState(
    built: boolean,
    activeTechLabel: string | null,
    progressPct: number,
  ): void {
    if (this.researchLabBlueprintGroup) {
      this.researchLabBlueprintGroup.visible = !built;
    }
    if (this.researchLabBuiltGroup) {
      this.researchLabBuiltGroup.visible = built;
    }
    const clampedPct = Math.max(0, Math.min(100, Math.round(progressPct)));
    const active = built && Boolean(activeTechLabel);
    if (this.researchProgressGroup && this.researchProgressBarFill) {
      this.researchProgressGroup.visible = active;
      if (active) {
        const ratio = Math.max(0.04, clampedPct / 100);
        this.researchProgressBarFill.scale.x = ratio;
        this.researchProgressBarFill.position.x = -1.22 * (1 - ratio);
      }
    }
    if (this.researchStatusSprite) {
      this.researchStatusSprite.visible = active;
      if (active && activeTechLabel) {
        const key = `${activeTechLabel}:${clampedPct}`;
        if (key !== this.lastResearchSpriteKey) {
          this.lastResearchSpriteKey = key;
          const canvas = document.createElement('canvas');
          canvas.width = 320;
          canvas.height = 72;
          const ctx = canvas.getContext('2d')!;
          ctx.fillStyle = 'rgba(13, 21, 28, 0.92)';
          ctx.beginPath();
          ctx.roundRect(4, 4, 312, 64, 10);
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#22d3ee';
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.font = 'bold 21px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`🔬 ${activeTechLabel} · ${clampedPct}%`, 160, 36);
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          const mat = this.researchStatusSprite.material as THREE.SpriteMaterial;
          mat.map?.dispose();
          mat.map = tex;
          mat.needsUpdate = true;
        }
      }
    }
  }

  public setLockedRequiredLevel(level: number | null): void {
    if (this.lockedRequiredLevel === level) return;
    this.lockedRequiredLevel = level;
    if (level === null) {
      if (this.lockBadgeSprite) {
        this.lockBadgeSprite.visible = false;
      }
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.beginPath();
    ctx.roundRect(4, 4, 232, 56, 12);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🔒 MỞ Ở CẤP ${level}`, 120, 33);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (!this.lockBadgeSprite) {
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      this.lockBadgeSprite = new THREE.Sprite(mat);
      const yPos =
        this.type === 'supermarket' || this.type === 'seafood_plant'
          ? 7.3
          : this.type === 'transport_company'
            ? 5.6
            : 5.2;
      this.lockBadgeSprite.position.set(0, yPos, 0);
      this.lockBadgeSprite.scale.set(3.4, 0.9, 1);
      this.group.add(this.lockBadgeSprite);
    } else {
      const mat = this.lockBadgeSprite.material as THREE.SpriteMaterial;
      mat.map?.dispose();
      mat.map = tex;
      mat.needsUpdate = true;
    }
    this.lockBadgeSprite.visible = true;
  }

  public setHovered(hovered: boolean): void {
    const mat = this.highlightRing.material as THREE.MeshBasicMaterial;
    mat.opacity = hovered ? 0.65 : 0;
  }

  public triggerPulse(): void {
    this.pulseAmount = 1;
  }

  public update(delta: number): void {
    if (this.bankCoinGroup) {
      this.bankCoinGroup.rotation.y += delta * 1.15;
    }
    if (this.taxScaleGroup) {
      this.taxScaleGroup.rotation.z = Math.sin(performance.now() * 0.0016) * 0.06;
    }
    if (this.coldFanGroups.length > 0 && this.lockedRequiredLevel === null) {
      for (let i = 0; i < this.coldFanGroups.length; i++) {
        this.coldFanGroups[i].rotation.y += delta * (i % 2 === 0 ? 5.2 : -5.2);
      }
    }
    if (this.researchTelescopeGroup && this.researchLabBuiltGroup?.visible) {
      this.researchTelescopeGroup.rotation.y += delta * 0.55;
    }

    if (this.pulseAmount > 0) {
      this.bouncePhase += delta * 14;
      this.pulseAmount = Math.max(0, this.pulseAmount - delta * 2.8);
      const s = 1 + Math.sin(this.bouncePhase) * 0.045 * this.pulseAmount;
      this.group.scale.set(s, 1 + (1 - s) * 0.6, s);
    } else if (this.group.scale.x !== 1) {
      this.group.scale.set(1, 1, 1);
    }
  }
}
