import * as THREE from 'three';
import {
  AQUACULTURE_PIER,
  BARN_LOADING_BAY,
  EAST_ROAD,
  EAST_TOWN_BAYS,
  FARM_ZONE_BUILDINGS,
  MACHINERY_YARD,
  MOTORBIKE_PARKING_LOT,
  SEAFOOD_ROAD_SPUR,
  TRUCK_PARKING_LOT,
} from './EastTownLayout';
import { NavigationGrid } from './Pathfinder';

export const PASTURE_ZONE = {
  x: -29.0,
  z: 15.8,
  width: 14.0,
  depth: 7.0,
} as const;

/**
 * EnvironmentBuilder - Builds the expanded grass terrain extending North & East
 * covering the Farmyard, Livestock Pens, Pasture Meadow, Water Pond, Dirt Roads, Rural Market,
 * and the Service Centers, while marking static obstacle cells on the 1x1 A* NavigationGrid.
 */
export class EnvironmentBuilder {
  public static build(
    scene: THREE.Scene,
    maxAnisotropy: number,
    navGrid?: NavigationGrid,
  ): THREE.Mesh {
    const grassTex = this.createGrassTexture(maxAnisotropy);
    const roadTex = this.createDirtRoadTexture(maxAnisotropy);

    // Wide grass ground covering West livestock zone, Farm, Market, Service Centers, Highway & Supermarket
    const groundGeo = new THREE.PlaneGeometry(290, 220, 46, 36);
    groundGeo.rotateX(-Math.PI / 2);
    groundGeo.translate(16, 0, -10);

    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const inPlayZone = vx > -65 && vx < 130 && vz > -45 && vz < 60;
      if (!inPlayZone) {
        const dx = Math.max(0, Math.max(-65 - vx, vx - 130));
        const dz = Math.max(0, Math.max(-45 - vz, vz - 60));
        const edgeFactor = Math.min(1, Math.hypot(dx, dz) / 30);
        const hill =
          (Math.sin(vx * 0.09) * Math.cos(vz * 0.09) * 1.45 +
            Math.sin(vx * 0.2 + vz * 0.14) * 0.45) *
          edgeFactor;
        pos.setY(i, Math.max(-0.15, hill));
      }
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.94,
      metalness: 0.0,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    groundMesh.name = 'Ground';
    scene.add(groundMesh);

    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.95,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const addRoadStrip = (cx: number, cz: number, width: number, depth: number, y = 0.03) => {
      const geo = new THREE.PlaneGeometry(width, depth);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, roadMat);
      mesh.position.set(cx, y, cz);
      mesh.receiveShadow = true;
      scene.add(mesh);
    };

    // Main Eastward dirt road from Farmyard (x=6) to Rural Market plaza (x=31) along z=5.5
    addRoadStrip(19, 5.5, 28, 3.8, 0.03);

    // Farmyard dirt apron around Barn & Farm plots entrance
    addRoadStrip(6.5, 1.5, 11.5, 11, 0.025);

    // Main West livestock boulevard from plots (-8) through west fence gate (-14.2) past all 6 livestock lots (-41.5)
    addRoadStrip(-24.5, -0.2, 34.0, 3.2, 0.026);

    // Northward Avenue branching from main road (x=14, z=5.5) up to Labor Center (z=-25)
    addRoadStrip(14.0, -9.8, 3.4, 30.8, 0.028);

    // North Service Boulevard (z=-23.5) connecting Vet Center (x=-8), Labor Center (x=14), and East Ave (x=44)
    addRoadStrip(17.5, -23.5, 55.0, 3.4, 0.029);

    // Eastward Boulevard (x=44) connecting North Service Blvd (z=-23.5) down past Agri-Center (x=50, z=-11) to Market Ave (z=5.5)
    addRoadStrip(44.0, -9.0, 3.4, 31.0, 0.028);
    addRoadStrip(37.5, 5.5, 13.5, 3.2, 0.027);

    // Short connecting path from Vet Center (-8, -23.5) south toward Livestock yard (-14.2, -5)
    addRoadStrip(-14.2, -16.0, 3.0, 17.0, 0.026);
    addRoadStrip(-11.0, -23.5, 8.5, 3.0, 0.027);

    // Processing Zone courtyards (Khu Chế Biến Nông Sản) spaced cleanly across 3 factories
    addRoadStrip(25.2, -7.0, 22.0, 9.2, 0.025);
    addRoadStrip(25.2, -16.8, 13.0, 9.2, 0.025);
    addRoadStrip(25.2, -12.0, 4.4, 18.0, 0.025);
    addRoadStrip(29.0, -20.5, 30.0, 3.0, 0.025);

    // Rest Area connecting walkway (from North Avenue west into the Gazebo entrance)
    addRoadStrip(11.1, -10.3, 5.8, 2.2, 0.025);

    // Bank & Tax Office entrance plaza aprons connecting to North Service Boulevard
    addRoadStrip(26.5, -25.0, 5.2, 2.4, 0.026);
    addRoadStrip(36.5, -25.0, 4.8, 2.4, 0.026);
    // Cold Storage North apron connecting directly into North Service Boulevard (z=-23.5)
    addRoadStrip(FARM_ZONE_BUILDINGS.coldStorage.x, -21.6, 3.8, 3.0, 0.026);
    navGrid?.markWalkableRect(FARM_ZONE_BUILDINGS.coldStorage.x, -21.6, 4.2, 3.4);

    // South Fish Pond access roads: bridges + continuous East-West feeder along z=26.8 + 5 spurs + West Aquaculture warehouse road
    addRoadStrip(14.5, 8.2, 3.2, 3.6, 0.026);
    addRoadStrip(28.0, 8.2, 3.2, 3.6, 0.026);
    addRoadStrip(37.0, 26.8, 70.0, 3.2, 0.026);
    [14.5, 28.0, 41.5, 55.0, 68.5].forEach((px) => {
      const topZ = px <= 28.0 ? 22.8 : 26.8;
      const botZ = 37.8;
      addRoadStrip(px, (topZ + botZ) / 2, 3.2, botZ - topZ, 0.026);
    });
    // Aquaculture Warehouse & Fish Rest Area south walkways
    addRoadStrip(8.4, 34.6, 2.2, 15.8, 0.026);
    addRoadStrip(6.4, FARM_ZONE_BUILDINGS.fishRestArea.z + 2.6, 4.8, 2.2, 0.026);
    // Walkways connecting Office, Research Lab & Canteen to main dirt roads
    addRoadStrip(FARM_ZONE_BUILDINGS.office.x, 7.6, 3.0, 2.8, 0.025);
    addRoadStrip(FARM_ZONE_BUILDINGS.researchLab.x, 9.4, 3.0, 6.2, 0.025);
    addRoadStrip(31.6, 10.6, 9.6, 2.4, 0.025);
    navGrid?.markWalkableRect(37.0, 26.8, 70.0, 3.2);
    navGrid?.markWalkableRect(8.4, 34.6, 2.4, 16.0);
    navGrid?.markWalkableRect(6.4, FARM_ZONE_BUILDINGS.fishRestArea.z + 2.6, 5.2, 2.4);
    navGrid?.markWalkableRect(FARM_ZONE_BUILDINGS.office.x, 7.6, 3.2, 3.2);
    navGrid?.markWalkableRect(FARM_ZONE_BUILDINGS.researchLab.x, 9.4, 3.4, 6.8);
    navGrid?.markWalkableRect(31.6, 10.6, 9.8, 2.6);
    // Paved dirt walkway connecting Canteen (x=35.2, z=15.2) directly East to Truck Parking Lot (x=55, z=15.2)
    addRoadStrip(46.0, 15.1, 18.4, 2.2, 0.025);
    navGrid?.markWalkableRect(46.0, 15.1, 19.2, 2.8);
    this.buildAsphaltHighwayAndBays(scene, maxAnisotropy, navGrid);
    this.buildMachineryYard(scene, maxAnisotropy, navGrid);
    this.buildMotorbikeParkingLot(scene, navGrid);
    this.buildTruckParkingLot(scene, navGrid);
    this.buildPastureZone(scene, maxAnisotropy, navGrid);
    this.buildSouthCanal(scene, navGrid);
    this.buildWoodenFences(scene, navGrid);
    this.buildRoadMarkers(scene, navGrid);

    return groundMesh;
  }

  private static buildMachineryYard(
    scene: THREE.Scene,
    maxAnisotropy: number,
    navGrid?: NavigationGrid,
  ): void {
    const { x: cx, z: cz, width, depth } = MACHINERY_YARD;
    const roadTex = this.createDirtRoadTexture(maxAnisotropy);
    const walkwayMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.95,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    // Connecting dirt apron North into main East dirt road (z=5.5)
    const apronGeo = new THREE.PlaneGeometry(4.2, 2.6);
    apronGeo.rotateX(-Math.PI / 2);
    const apron = new THREE.Mesh(apronGeo, walkwayMat);
    apron.position.set(cx, 0.025, cz - depth / 2 - 0.9);
    apron.receiveShadow = true;
    scene.add(apron);

    // Concrete equipment pad
    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, depth), concreteMat);
    pad.position.set(cx, 0.03, cz);
    pad.receiveShadow = true;
    scene.add(pad);

    const yellowPaintMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
    const whitePaintMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });

    // Yellow border & painted stalls (2 rows x 3 columns)
    const borderW = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 0.02, 0.12), yellowPaintMat);
    borderW.position.set(cx, 0.064, cz + depth / 2 - 0.12);
    const borderL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, depth - 0.16), yellowPaintMat);
    borderL.position.set(cx - width / 2 + 0.12, 0.064, cz);
    const borderR = borderL.clone();
    borderR.position.x = cx + width / 2 - 0.12;
    scene.add(borderW, borderL, borderR);

    [-1.05, 1.05].forEach((offsetX) => {
      const divider = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, depth - 0.7), whitePaintMat);
      divider.position.set(cx + offsetX, 0.064, cz);
      scene.add(divider);
    });

    // Signpost at NW corner of Machinery Yard: "BÃI ĐỂ MÁY MÓC"
    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.85, 8), postMat);
    signPost.position.set(cx - width / 2 + 0.25, 0.92, cz - depth / 2 + 0.25);
    signPost.castShadow = true;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.56, 0.1),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('BÃI ĐỂ MÁY MÓC', '#1e293b', '#38bdf8'),
        roughness: 0.45,
      }),
    );
    signBoard.position.set(cx - width / 2 + 0.25, 1.92, cz - depth / 2 + 0.25);
    scene.add(signPost, signBoard);

    if (navGrid) {
      navGrid.markWalkableRect(cx, cz, width + 0.6, depth + 0.6);
      navGrid.markWalkableRect(cx, cz - depth / 2 - 0.9, 4.4, 2.8);
    }
  }

  private static buildPastureZone(
    scene: THREE.Scene,
    maxAnisotropy: number,
    navGrid?: NavigationGrid,
  ): void {
    const { x: cx, z: cz, width, depth } = PASTURE_ZONE;

    // Connecting dirt walkway from West Livestock Boulevard (z=-0.2) down gap (x=-15.3) to Pasture east gate
    const roadTex = this.createDirtRoadTexture(maxAnisotropy);
    const walkwayMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.95,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const addWalkStrip = (wx: number, wz: number, w: number, d: number) => {
      const geo = new THREE.PlaneGeometry(w, d);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, walkwayMat);
      mesh.position.set(wx, 0.025, wz);
      mesh.receiveShadow = true;
      scene.add(mesh);
    };
    addWalkStrip(-15.3, 7.8, 2.0, 16.8);
    addWalkStrip(-19.0, cz, 7.0, 2.6);

    // Rich lush pasture meadow texture
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#3f8f38';
    ctx.fillRect(0, 0, 256, 256);
    const greens = ['#4da844', '#2f7a2d', '#65c452', '#52b246', '#7bd65f'];
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = greens[i % greens.length];
      const gx = Math.abs((Math.sin(i * 19.31) * 28471.3) % 1) * 256;
      const gy = Math.abs((Math.sin(i * 63.17) * 41293.7) % 1) * 256;
      ctx.fillRect(gx, gy, 3 + (i % 5), 2 + (i % 4));
    }
    const pastureTex = new THREE.CanvasTexture(canvas);
    pastureTex.wrapS = THREE.RepeatWrapping;
    pastureTex.wrapT = THREE.RepeatWrapping;
    pastureTex.repeat.set(4, 2);
    pastureTex.colorSpace = THREE.SRGBColorSpace;
    pastureTex.anisotropy = maxAnisotropy;

    const meadowGeo = new THREE.PlaneGeometry(width, depth);
    meadowGeo.rotateX(-Math.PI / 2);
    const meadowMat = new THREE.MeshStandardMaterial({
      map: pastureTex,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const meadowMesh = new THREE.Mesh(meadowGeo, meadowMat);
    meadowMesh.position.set(cx, 0.032, cz);
    meadowMesh.receiveShadow = true;
    scene.add(meadowMesh);

    // Decorative low grass tufts & small clovers scattered across the pasture (non-blocking)
    const tuftMat1 = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85 });
    const tuftMat2 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });
    const tuftGeo = new THREE.ConeGeometry(0.11, 0.36, 5);
    for (let i = 0; i < 36; i++) {
      const fx = Math.abs((Math.sin(i * 31.7 + 1.1) * 9312.5) % 1) - 0.5;
      const fz = Math.abs((Math.sin(i * 57.3 + 2.4) * 7421.9) % 1) - 0.5;
      const tx = cx + fx * (width - 1.6);
      const tz = cz + fz * (depth - 1.4);
      const tuftGroup = new THREE.Group();
      tuftGroup.position.set(tx, 0.03, tz);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(tuftGeo, (i + b) % 2 === 0 ? tuftMat1 : tuftMat2);
        blade.position.set((b - 1) * 0.08, 0.16, ((b * 7) % 3 - 1) * 0.05);
        blade.rotation.z = (b - 1) * 0.2;
        tuftGroup.add(blade);
      }
      scene.add(tuftGroup);
    }

    // Perimeter wooden rails around North, West, South edges (leaving East entrance wide open)
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x855a36, roughness: 0.88 });
    const addBorderFence = (x1: number, z1: number, x2: number, z2: number, posts: number) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      for (let i = 0; i <= posts; i++) {
        const t = i / posts;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.82, 0.14), woodMat);
        post.position.set(x1 + dx * t, 0.41, z1 + dz * t);
        post.castShadow = true;
        scene.add(post);
      }
      [0.32, 0.64].forEach((ry) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, len), woodMat);
        rail.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2);
        rail.rotation.y = angle;
        rail.castShadow = true;
        scene.add(rail);
      });
    };

    const minX = cx - width / 2 - 0.25;
    const maxX = cx + width / 2 + 0.25;
    const minZ = cz - depth / 2 - 0.25;
    const maxZ = cz + depth / 2 + 0.25;
    addBorderFence(minX, minZ, maxX, minZ, 6);
    addBorderFence(minX, minZ, minX, maxZ, 3);
    addBorderFence(minX, maxZ, maxX, maxZ, 6);

    // Signpost outside grass boundary on south-east shoulder: "ĐỒNG CỎ TƯƠI"
    const signGroup = new THREE.Group();
    signGroup.position.set(cx + 3.2, 0, maxZ + 0.35);
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.85, 8), woodMat);
    signPost.position.y = 0.92;
    signPost.castShadow = true;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.68, 0.1),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('ĐỒNG CỎ TƯƠI', '#14532d', '#86efac'),
        roughness: 0.45,
      }),
    );
    signBoard.position.y = 1.95;
    signBoard.castShadow = true;
    signGroup.add(signPost, signBoard);
    scene.add(signGroup);

    // Guarantee all grass meadow cells & connecting dirt walkway are walkable in 1x1 A* NavGrid
    if (navGrid) {
      navGrid.markWalkableRect(cx, cz, width, depth);
      navGrid.markWalkableRect(-15.3, 7.8, 2.0, 16.8);
      navGrid.markWalkableRect(-19.0, cz, 7.0, 2.6);
    }
  }

  private static createAsphaltRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Dark charcoal asphalt base
    ctx.fillStyle = '#2b303a';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle aggregate grit
    const grit = ['#242932', '#333945', '#3c4352', '#1f242c'];
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = grit[i % grit.length];
      const gx = Math.abs((Math.sin(i * 31.71) * 29183.3) % 1) * 512;
      const gy = Math.abs((Math.sin(i * 67.19) * 41923.7) % 1) * 256;
      ctx.fillRect(gx, gy, 3, 2);
    }

    // Crisp white edge shoulder lines
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 12, 512, 8);
    ctx.fillRect(0, 236, 512, 8);

    // Dashed yellow center lane divider (two-way highway)
    ctx.fillStyle = '#facc15';
    for (let dx = 18; dx < 512; dx += 86) {
      ctx.fillRect(dx, 124, 48, 8);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(10, 1);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = maxAnisotropy;
    return texture;
  }

  private static createBaySignTexture(title: string, bg: string, border: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 96;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 384, 96);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 372, 84);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 192, 50);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private static buildAsphaltHighwayAndBays(
    scene: THREE.Scene,
    maxAnisotropy: number,
    navGrid?: NavigationGrid,
  ): void {
    const asphaltTex = this.createAsphaltRoadTexture(maxAnisotropy);
    const highwayMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.85,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const padAsphaltMat = new THREE.MeshStandardMaterial({
      color: 0x2c323d,
      roughness: 0.86,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const yellowPaintMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
    const whitePaintMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });
    const bollardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });

    // 1. Main 2-way Asphalt Highway ends before the Grand Hotel frontage.
    const roadLength = EAST_ROAD.endX - EAST_ROAD.startX;
    const roadCenterX = (EAST_ROAD.startX + EAST_ROAD.endX) / 2;
    const highwayGeo = new THREE.PlaneGeometry(roadLength, 3.15);
    highwayGeo.rotateX(-Math.PI / 2);
    const highwayMesh = new THREE.Mesh(highwayGeo, highwayMat);
    highwayMesh.position.set(roadCenterX, 0.042, EAST_ROAD.centerZ);
    highwayMesh.receiveShadow = true;
    scene.add(highwayMesh);

    // Asphalt spur road branching south from East Highway (x=100, z=-0.5) to Seafood Processing Plant bay (z=11.5)
    const spurLength = SEAFOOD_ROAD_SPUR.endZ - SEAFOOD_ROAD_SPUR.startZ;
    const spurCenterZ = (SEAFOOD_ROAD_SPUR.startZ + SEAFOOD_ROAD_SPUR.endZ) / 2;
    const spurMat = highwayMat.clone();
    spurMat.map = asphaltTex.clone();
    spurMat.map.repeat.set(2, 1);
    spurMat.map.needsUpdate = true;
    const spurPlaneGeo = new THREE.PlaneGeometry(spurLength, SEAFOOD_ROAD_SPUR.width);
    spurPlaneGeo.rotateX(-Math.PI / 2);
    const spurPlane = new THREE.Mesh(spurPlaneGeo, spurMat);
    spurPlane.rotation.y = -Math.PI / 2;
    spurPlane.position.set(SEAFOOD_ROAD_SPUR.x, 0.041, spurCenterZ);
    spurPlane.receiveShadow = true;
    scene.add(spurPlane);

    [-1.68, 1.68].forEach((offsetX) => {
      const spurCurb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, spurLength - 1.5), curbMat);
      spurCurb.position.set(SEAFOOD_ROAD_SPUR.x + offsetX, 0.04, spurCenterZ + 0.6);
      scene.add(spurCurb);
    });

    // Concrete road shoulders (split north curb at x=47.4..51.6 for Agri-Center Service Truck apron)
    [
      [31.075, 32.65],
      [60.925, 18.65],
    ].forEach(([cx, len]) => {
      const northCurb = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.22), curbMat);
      northCurb.position.set(cx, 0.04, -2.14);
      scene.add(northCurb);
    });

    // Open south curb around x=60.9..65.5 so the Truck Parking Lot feeder road connects cleanly into EAST_ROAD
    [
      [31.25, 29.5],
      [60.55, 0.7],
      [68.85, 6.2],
    ].forEach(([cx, len]) => {
      const southCurb = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.22), curbMat);
      southCurb.position.set(cx, 0.04, 1.14);
      scene.add(southCurb);
    });

    // Feeder Asphalt Avenue branching South from EAST_ROAD (z=-0.5) to Truck Parking Lot (z=12.6)
    const feeder = TRUCK_PARKING_LOT.feederRoad;
    const feederLen = feeder.endZ - feeder.startZ;
    const feederCenterZ = (feeder.startZ + feeder.endZ) / 2;
    const feederMat = highwayMat.clone();
    feederMat.map = asphaltTex.clone();
    feederMat.map.repeat.set(2, 1);
    feederMat.map.needsUpdate = true;
    const feederGeo = new THREE.PlaneGeometry(feederLen, feeder.width);
    feederGeo.rotateX(-Math.PI / 2);
    const feederMesh = new THREE.Mesh(feederGeo, feederMat);
    feederMesh.rotation.y = -Math.PI / 2;
    feederMesh.position.set(feeder.x, 0.041, feederCenterZ);
    feederMesh.receiveShadow = true;
    scene.add(feederMesh);

    [-feeder.width / 2 - 0.1, feeder.width / 2 + 0.1].forEach((offsetX) => {
      const fCurb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, feederLen - 3.6), curbMat);
      fCurb.position.set(feeder.x + offsetX, 0.04, feederCenterZ + 0.35);
      scene.add(fCurb);
    });

    // 2. Three-Lane Loading Bay beside Red Barn (x=12.0..19.6, z=-3.2..+3.7)
    const loadBay = new THREE.Mesh(
      new THREE.BoxGeometry(BARN_LOADING_BAY.width, 0.06, BARN_LOADING_BAY.depth),
      padAsphaltMat,
    );
    loadBay.position.set(BARN_LOADING_BAY.x, 0.03, BARN_LOADING_BAY.z);
    loadBay.receiveShadow = true;
    scene.add(loadBay);

    // Service Delivery Truck Unloading Apron in front of Red Barn (x=9.2, z=1.4)
    const svcUnloadPad = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.055, 2.8), padAsphaltMat);
    svcUnloadPad.position.set(9.2, 0.028, 1.4);
    svcUnloadPad.receiveShadow = true;
    scene.add(svcUnloadPad);

    // Yellow loading bay outline markings + 2 dashed white lane dividers (3 lanes: 0 | 1 | 2)
    const lbEdgeZ = BARN_LOADING_BAY.depth / 2 - 0.14;
    const bayStripeTop = new THREE.Mesh(
      new THREE.BoxGeometry(BARN_LOADING_BAY.width - 0.4, 0.02, 0.14),
      yellowPaintMat,
    );
    bayStripeTop.position.set(BARN_LOADING_BAY.x, 0.065, BARN_LOADING_BAY.z - lbEdgeZ);
    const bayStripeBot = new THREE.Mesh(
      new THREE.BoxGeometry(BARN_LOADING_BAY.width - 0.4, 0.02, 0.14),
      yellowPaintMat,
    );
    bayStripeBot.position.set(BARN_LOADING_BAY.x, 0.065, BARN_LOADING_BAY.z + lbEdgeZ);
    const bayStripeLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.02, BARN_LOADING_BAY.depth - 0.28),
      yellowPaintMat,
    );
    bayStripeLeft.position.set(
      BARN_LOADING_BAY.x - BARN_LOADING_BAY.width / 2 + 0.14,
      0.065,
      BARN_LOADING_BAY.z,
    );
    scene.add(bayStripeTop, bayStripeBot, bayStripeLeft);

    [-0.875, 1.375].forEach((dividerZ) => {
      for (let d = 0; d < 5; d++) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.02, 0.11), whitePaintMat);
        dash.position.set(BARN_LOADING_BAY.x - 2.6 + d * 1.3, 0.066, dividerZ);
        scene.add(dash);
      }
    });

    // Loading Bay Signpost (clear of road and Accountant nook)
    const loadPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.9, 8), postMat);
    loadPost.position.set(12.0, 0.95, -3.55);
    loadPost.castShadow = true;
    const loadBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.56, 0.1),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('BÃI BỐC 3 LÀN', '#1e293b', '#facc15'),
        roughness: 0.45,
      }),
    );
    loadBoard.position.set(12.0, 1.95, -3.55);
    scene.add(loadPost, loadBoard);

    // 3. Transport Company Driveway & 4-stall Truck Parking Apron (x=46.8..60.2, z=0.6..5.4)
    const transportYard = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.06, 4.8), padAsphaltMat);
    transportYard.position.set(53.5, 0.03, 3.0);
    transportYard.receiveShadow = true;
    scene.add(transportYard);

    [47.2, 50.4, 53.6, 56.8, 60.0].forEach((sx) => {
      const divider = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 3.6), whitePaintMat);
      divider.position.set(sx, 0.065, 3.15);
      scene.add(divider);
    });

    Object.entries(EAST_TOWN_BAYS).forEach(([bayKey, { x, z, width, depth }]) => {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, depth), padAsphaltMat);
      bay.position.set(x, 0.03, z);
      bay.receiveShadow = true;
      scene.add(bay);

      const edgeZ = depth / 2;
      const edgeX = width / 2;
      const stripes = [
        [width, 0.12, x, z - edgeZ],
        [width, 0.12, x, z + edgeZ],
        [0.12, depth, x - edgeX, z],
        [0.12, depth, x + edgeX, z],
      ];
      stripes.forEach(([stripeWidth, stripeDepth, stripeX, stripeZ]) => {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(stripeWidth, 0.02, stripeDepth),
          yellowPaintMat,
        );
        stripe.position.set(stripeX, 0.065, stripeZ);
        scene.add(stripe);
      });

      // Dashed 2-lane divider inside every East Town bay
      if (bayKey === 'seafoodPlant') {
        for (let d = 0; d < 4; d++) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.8), whitePaintMat);
          dash.position.set(x, 0.066, z - 1.55 + d * 1.05);
          scene.add(dash);
        }
      } else {
        const dashCount = 5;
        const startX = x - (width - 1.8) / 2;
        const stepX = (width - 1.8) / (dashCount - 1);
        for (let d = 0; d < dashCount; d++) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.02, 0.12), whitePaintMat);
          dash.position.set(startX + d * stepX, 0.066, z + 0.04);
          scene.add(dash);
        }
      }
    });

    [
      [
        EAST_TOWN_BAYS.supermarket.x - EAST_TOWN_BAYS.supermarket.width / 2,
        EAST_TOWN_BAYS.supermarket.z - EAST_TOWN_BAYS.supermarket.depth / 2,
      ],
      [
        EAST_TOWN_BAYS.supermarket.x - EAST_TOWN_BAYS.supermarket.width / 2,
        EAST_TOWN_BAYS.supermarket.z + EAST_TOWN_BAYS.supermarket.depth / 2,
      ],
    ].forEach(([bx, bz]) => {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.65, 8), bollardMat);
      bollard.position.set(bx, 0.34, bz);
      bollard.castShadow = true;
      scene.add(bollard);
    });

    const unloadPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.0, 8), postMat);
    unloadPost.position.set(71.3, 1.0, -7.1);
    unloadPost.castShadow = true;
    const unloadBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.58, 0.1),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('BẾN DỠ 2 LÀN', '#064e3b', '#34d399'),
        roughness: 0.45,
      }),
    );
    unloadBoard.position.set(71.3, 2.02, -7.1);
    scene.add(unloadPost, unloadBoard);

    // 5. Agri-Center Green Service Delivery Truck Apron (x=47.4..51.6, z=-6.2..-1.0)
    const greenPaintMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 });
    const serviceBay = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 5.2), padAsphaltMat);
    serviceBay.position.set(49.5, 0.03, -3.6);
    serviceBay.receiveShadow = true;
    scene.add(serviceBay);

    const svcLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 4.4), greenPaintMat);
    svcLeft.position.set(47.65, 0.065, -3.9);
    const svcRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 4.4), greenPaintMat);
    svcRight.position.set(51.35, 0.065, -3.9);
    const svcBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.02, 0.14), greenPaintMat);
    svcBack.position.set(49.5, 0.065, -6.05);
    scene.add(svcLeft, svcRight, svcBack);

    const svcPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.9, 8), postMat);
    svcPost.position.set(47.2, 0.95, -6.3);
    svcPost.castShadow = true;
    const svcBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.56, 0.1),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('XE GIAO VẬT TƯ', '#14532d', '#4ade80'),
        roughness: 0.45,
      }),
    );
    svcBoard.position.set(47.2, 1.95, -6.3);
    scene.add(svcPost, svcBoard);

    // Seafood Plant Dock Apron Signpost
    const seafoodBayPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.0, 8), postMat);
    seafoodBayPost.position.set(94.1, 1.0, 10.6);
    seafoodBayPost.castShadow = true;
    const seafoodBayBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.58, 0.1),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('BẾN THỦY SẢN', '#0c4a6e', '#38bdf8'),
        roughness: 0.45,
      }),
    );
    seafoodBayBoard.position.set(94.1, 2.02, 10.6);
    scene.add(seafoodBayPost, seafoodBayBoard);

    // Register Truck-allowed asphalt cells in A* NavigationGrid
    if (navGrid) {
      this.registerTruckRoads(navGrid);
    }
  }

  public static registerTruckRoads(navGrid: NavigationGrid): void {
    const roadLength = EAST_ROAD.endX - EAST_ROAD.startX;
    const roadCenterX = (EAST_ROAD.startX + EAST_ROAD.endX) / 2;
    const spurLength = SEAFOOD_ROAD_SPUR.endZ - SEAFOOD_ROAD_SPUR.startZ;
    const spurCenterZ = (SEAFOOD_ROAD_SPUR.startZ + SEAFOOD_ROAD_SPUR.endZ) / 2;

    navGrid.markTruckRoadRect(
      roadCenterX,
      EAST_ROAD.centerZ,
      roadLength,
      EAST_ROAD.width,
    );
    navGrid.markTruckRoadRect(
      SEAFOOD_ROAD_SPUR.x,
      spurCenterZ,
      Math.max(3.6, SEAFOOD_ROAD_SPUR.width),
      spurLength + 2.4,
    );
    navGrid.markTruckRoadRect(
      BARN_LOADING_BAY.x,
      BARN_LOADING_BAY.z,
      BARN_LOADING_BAY.width + 1.0,
      BARN_LOADING_BAY.depth + 0.6,
    );
    // Service Delivery Truck connector from EAST_ROAD (x=10) to Barn Unload Pad (9.2, 1.4)
    navGrid.markTruckRoadRect(10.6, 0.4, 5.2, 5.0);
    navGrid.markTruckRoadRect(53.5, 2.3, 14.2, 6.2);
    Object.entries(EAST_TOWN_BAYS).forEach(([bayKey, { x, z, width, depth }]) => {
      navGrid.markTruckRoadRect(x, z, width + 0.5, depth + 0.5);
      // Guarantee >= 3-cell wide apron connector into EAST_ROAD / SEAFOOD_ROAD_SPUR
      if (bayKey !== 'seafoodPlant') {
        const minZ = Math.min(z, EAST_ROAD.centerZ);
        const maxZ = Math.max(z, EAST_ROAD.centerZ);
        navGrid.markTruckRoadRect(x, (minZ + maxZ) / 2, width, maxZ - minZ + 2.2);
      } else {
        navGrid.markTruckRoadRect(x, 10.4, 4.4, 3.2);
      }
    });
    navGrid.markTruckRoadRect(49.5, -3.2, 4.2, 5.8);
    // Truck Parking Lot 5-slot pad + feeder avenue connecting to EAST_ROAD & Transport Company
    const feeder = TRUCK_PARKING_LOT.feederRoad;
    const feederCenterZ = (feeder.startZ + feeder.endZ) / 2;
    navGrid.markTruckRoadRect(
      feeder.x,
      feederCenterZ,
      feeder.width + 0.4,
      feeder.endZ - feeder.startZ + 2.0,
    );
    navGrid.markTruckRoadRect(
      TRUCK_PARKING_LOT.x,
      TRUCK_PARKING_LOT.z,
      TRUCK_PARKING_LOT.width + 0.4,
      TRUCK_PARKING_LOT.depth + 0.4,
    );
  }

  private static buildMotorbikeParkingLot(scene: THREE.Scene, navGrid?: NavigationGrid): void {
    const { x: cx, z: cz, width, depth, apronX, apronZ, apronWidth, apronDepth, slots } =
      MOTORBIKE_PARKING_LOT;

    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.86,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const apronMat = new THREE.MeshStandardMaterial({
      color: 0x78716c,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const borderMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const laneLineMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.38,
      metalness: 0.3,
      transparent: true,
      opacity: 0.9,
    });
    const roofTrimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.35 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

    // North pedestrian apron connecting directly to Canteen/Office walkways (walkable only, NOT truck road)
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(apronWidth, apronDepth), apronMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(apronX, 0.025, apronZ);
    apron.receiveShadow = true;
    scene.add(apron);

    // Concrete parking slab
    const pad = new THREE.Mesh(new THREE.BoxGeometry(width, 0.07, depth), concreteMat);
    pad.position.set(cx, 0.035, cz);
    pad.receiveShadow = true;
    scene.add(pad);

    // Yellow safety borders (South, West, East)
    const southEdge = new THREE.Mesh(new THREE.BoxGeometry(width - 0.16, 0.02, 0.1), borderMat);
    southEdge.position.set(cx, 0.075, cz + depth / 2 - 0.1);
    const westEdge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, depth - 0.16), borderMat);
    westEdge.position.set(cx - width / 2 + 0.1, 0.075, cz);
    const eastEdge = westEdge.clone();
    eastEdge.position.x = cx + width / 2 - 0.1;
    scene.add(southEdge, westEdge, eastEdge);

    // 5 stall divider stripes creating 6 compact motorbike bays
    [-2.0, -1.2, -0.4, 0.4, 1.2].forEach((offsetX) => {
      const divider = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 2.0), laneLineMat);
      divider.position.set(cx + offsetX, 0.076, cz + 0.25);
      scene.add(divider);
    });

    // Small wheel stops at the rear (South) of each stall
    const stopMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });
    slots.forEach((slot) => {
      const stop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.12), stopMat);
      stop.position.set(slot.x, 0.09, cz + depth / 2 - 0.28);
      stop.castShadow = true;
      scene.add(stop);
    });

    // Outer steel canopy posts (kept clear of stall entrances)
    const postPositions: Array<[number, number]> = [
      [cx - width / 2 + 0.18, cz - depth / 2 + 0.22],
      [cx - width / 2 + 0.18, cz + depth / 2 - 0.22],
      [cx + width / 2 - 0.18, cz - depth / 2 + 0.22],
      [cx + width / 2 - 0.18, cz + depth / 2 - 0.22],
      [cx, cz + depth / 2 - 0.18],
    ];
    postPositions.forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.14), steelMat);
      pillar.position.set(px, 1.18, pz);
      pillar.castShadow = true;
      scene.add(pillar);
    });

    // Canopy roof covering the 6 stalls
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.08, depth - 0.35), roofMat);
    roof.position.set(cx, 2.38, cz + 0.18);
    roof.rotation.x = 0.06;
    roof.castShadow = true;
    roof.receiveShadow = true;
    const trimFront = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.1, 0.08), roofTrimMat);
    trimFront.position.set(cx, 2.46, cz - depth / 2 + 0.36);
    const trimBack = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.1, 0.08), roofTrimMat);
    trimBack.position.set(cx, 2.28, cz + depth / 2);
    scene.add(roof, trimFront, trimBack);

    // Signpost: BÃI ĐẬU XE MÁY
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.85, 8), postMat);
    signPost.position.set(cx - width / 2 - 0.2, 0.92, cz - depth / 2 + 0.25);
    signPost.castShadow = true;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.44, 0.08),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('BÃI ĐẬU XE MÁY', '#134e4a', '#5eead4'),
        roughness: 0.45,
      }),
    );
    signBoard.position.set(cx - width / 2 - 0.2, 1.9, cz - depth / 2 + 0.25);
    scene.add(signPost, signBoard);

    // Pedestrian walkable only — explicitly do NOT register in markTruckRoadRect
    if (navGrid) {
      navGrid.markWalkableRect(cx, cz, width + 0.4, depth + 0.4);
      navGrid.markWalkableRect(apronX, apronZ, apronWidth + 0.4, apronDepth + 0.6);
    }
  }

  private static buildTruckParkingLot(scene: THREE.Scene, navGrid?: NavigationGrid): void {
    const { x: cx, z: cz, width, depth } = TRUCK_PARKING_LOT;
    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.88,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const borderMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const laneLineMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      roughness: 0.4,
      metalness: 0.35,
      transparent: true,
      opacity: 0.88,
    });
    const roofTrimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.38, metalness: 0.4 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

    // Concrete slab
    const pad = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, depth), concreteMat);
    pad.position.set(cx, 0.04, cz);
    pad.receiveShadow = true;
    scene.add(pad);

    // Yellow safety borders (South, West, East, plus North entry flanks)
    const southEdge = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.02, 0.14), borderMat);
    southEdge.position.set(cx, 0.085, cz + depth / 2 - 0.14);
    const westEdge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, depth - 0.2), borderMat);
    westEdge.position.set(cx - width / 2 + 0.14, 0.085, cz);
    const eastEdge = westEdge.clone();
    eastEdge.position.x = cx + width / 2 - 0.14;
    scene.add(southEdge, westEdge, eastEdge);

    // 5 parallel truck parking bay stripes
    [-4.8, -1.6, 1.6, 4.8].forEach((offsetX) => {
      const divider = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 6.2), laneLineMat);
      divider.position.set(cx + offsetX, 0.086, cz + 0.45);
      scene.add(divider);
    });

    // Wheel stops at rear (South) of each of the 5 slots
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });
    TRUCK_PARKING_LOT.slots.forEach((slot) => {
      const stop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 0.22), bumperMat);
      stop.position.set(slot.x, 0.11, cz + depth / 2 - 0.48);
      stop.castShadow = true;
      scene.add(stop);
    });

    // Steel canopy pillars on outer flanks only (clear of all 5 parking lanes)
    const postPositions: Array<[number, number]> = [
      [cx - width / 2 + 0.22, cz - depth / 2 + 0.25],
      [cx - width / 2 + 0.22, cz],
      [cx - width / 2 + 0.22, cz + depth / 2 - 0.25],
      [cx + width / 2 - 0.22, cz - depth / 2 + 0.25],
      [cx + width / 2 - 0.22, cz],
      [cx + width / 2 - 0.22, cz + depth / 2 - 0.25],
      [cx, cz + depth / 2 - 0.2],
    ];
    postPositions.forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.65, 0.24), steelMat);
      pillar.position.set(px, 1.82, pz);
      pillar.castShadow = true;
      scene.add(pillar);
      navGrid?.markCircleObstacle(px, pz, 0.28);
    });

    // Steel rafters + sloped corrugated canopy roof covering rear 6.8m of the 5 truck bays
    const roofZ = cz + 0.55;
    const beamLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 6.9), steelMat);
    beamLeft.position.set(cx - width / 2 + 0.22, 3.62, roofZ);
    const beamRight = beamLeft.clone();
    beamRight.position.x = cx + width / 2 - 0.22;
    scene.add(beamLeft, beamRight);

    [-7.6, -3.8, 0, 3.8, 7.6].forEach((bx) => {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 6.9), steelMat);
      rafter.position.set(cx + bx, 3.64, roofZ);
      scene.add(rafter);
    });

    const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.12, 6.95), roofMat);
    canopyRoof.position.set(cx, 3.78, roofZ);
    canopyRoof.rotation.x = 0.06;
    canopyRoof.castShadow = true;
    canopyRoof.receiveShadow = true;
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(width + 0.25, 0.26, 0.14), roofTrimMat);
    fascia.position.set(cx, 3.6, roofZ - 3.45);
    scene.add(canopyRoof, fascia);

    // Overhead parking lot signboard
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 8), postMat);
    signPost.position.set(cx - width / 2 - 0.35, 1.1, cz - depth / 2 + 0.5);
    signPost.castShadow = true;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.64, 0.12),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('BÃI ĐẬU XE TẢI 5 CHỖ', '#1e3a8a', '#facc15'),
        roughness: 0.42,
      }),
    );
    signBoard.position.set(cx - width / 2 - 0.35, 2.25, cz - depth / 2 + 0.5);
    scene.add(signPost, signBoard);

    if (navGrid) {
      navGrid.markWalkableRect(cx, cz, width + 0.8, depth + 0.6);
      navGrid.markWalkableRect(TRUCK_PARKING_LOT.feederRoad.x, 6.2, 5.2, 13.4);
    }
  }

  private static createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#5c9642';
    ctx.fillRect(0, 0, 512, 512);

    const shades = ['#548b3b', '#66a34a', '#4f8236', '#70ae52'];
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = shades[i % shades.length];
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
      ctx.fillRect(Math.abs(x) * 512, Math.abs(y) * 512, 4 + (i % 6), 3 + (i % 5));
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(24, 20);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = maxAnisotropy;
    return texture;
  }

  private static createDirtRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#b48a5a';
    ctx.fillRect(0, 0, 256, 256);

    const pebbles = ['#9c7448', '#c49b6c', '#8a643d', '#caa478'];
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = pebbles[i % pebbles.length];
      const px = Math.abs((Math.sin(i * 45.164) * 19283.4) % 1) * 256;
      const py = Math.abs((Math.sin(i * 91.732) * 38192.1) % 1) * 256;
      ctx.fillRect(px, py, 3 + (i % 4), 3 + (i % 3));
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 2);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = maxAnisotropy;
    return texture;
  }

  private static buildWoodenFences(scene: THREE.Scene, navGrid?: NavigationGrid): void {
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x855a36,
      roughness: 0.88,
      metalness: 0.03,
    });

    const addFenceSegment = (x1: number, z1: number, x2: number, z2: number, posts: number) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);

      for (let i = 0; i <= posts; i++) {
        const t = i / posts;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), woodMat);
        post.position.set(x1 + dx * t, 0.475, z1 + dz * t);
        post.castShadow = true;
        scene.add(post);
      }

      [0.36, 0.72].forEach((railY) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, len), woodMat);
        rail.position.set((x1 + x2) / 2, railY, (z1 + z2) / 2);
        rail.rotation.y = angle;
        rail.castShadow = true;
        scene.add(rail);
      });

      if (navGrid) {
        const cx = (x1 + x2) / 2;
        const cz = (z1 + z2) / 2;
        navGrid.markRectObstacle(cx, cz, Math.max(0.8, Math.abs(dx)), Math.max(0.8, Math.abs(dz)));
      }
    };

    // Farmyard back, left (with wide gateway at z=-2.6..2.2 to Livestock yard) & bottom fence outside all 30 plots
    addFenceSegment(-14.2, -12.8, 4.5, -12.8, 6);
    addFenceSegment(-14.2, -12.8, -14.2, -2.6, 4);
    addFenceSegment(-14.2, 2.2, -14.2, 23.8, 6);
    addFenceSegment(-14.2, 23.8, 5.2, 23.8, 6);
  }

  private static buildSouthCanal(scene: THREE.Scene, navGrid?: NavigationGrid): void {
    const canalGroup = new THREE.Group();
    canalGroup.position.set(24.0, 0, 22.8);

    const bankMat = new THREE.MeshStandardMaterial({ color: 0x7c8694, roughness: 0.88 });
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.18,
      metalness: 0.14,
      transparent: true,
      opacity: 0.9,
    });
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.8 });

    const water = new THREE.Mesh(new THREE.BoxGeometry(36.0, 0.08, 3.8), waterMat);
    water.position.y = 0.04;
    water.receiveShadow = true;
    canalGroup.add(water);

    const northBank = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.24, 0.45), bankMat);
    northBank.position.set(0, 0.12, -2.05);
    northBank.castShadow = true;
    northBank.receiveShadow = true;

    const southBank = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.24, 0.45), bankMat);
    southBank.position.set(0, 0.12, 2.05);
    southBank.castShadow = true;
    southBank.receiveShadow = true;
    canalGroup.add(northBank, southBank);

    for (let rx = -15; rx <= 15; rx += 5) {
      const reed = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.72, 5), reedMat);
      reed.position.set(rx, 0.36, -1.85);
      canalGroup.add(reed);
    }

    scene.add(canalGroup);
    navGrid?.markRectObstacle(24.0, 22.8, 36.4, 4.4);
    for (const x of [14.5, 28.0]) {
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.16, 5.2),
        new THREE.MeshStandardMaterial({ color: 0x8b6842, roughness: 0.86 }),
      );
      bridge.position.set(x, 0.16, 22.8);
      bridge.receiveShadow = true;
      bridge.castShadow = true;
      scene.add(bridge);
      navGrid?.markWalkableRect(x, 22.8, 3.4, 5.4);
    }

    // Extended Eastward & Southeast River segments reaching Seafood Processing Plant waterfront
    const buildCanalSegment = (cx: number, cz: number, length: number, waterWidth: number, angleY = 0) => {
      const seg = new THREE.Group();
      seg.position.set(cx, 0, cz);
      seg.rotation.y = angleY;

      const segWater = new THREE.Mesh(new THREE.BoxGeometry(length, 0.08, waterWidth), waterMat);
      segWater.position.y = 0.04;
      segWater.receiveShadow = true;
      seg.add(segWater);

      const nBank = new THREE.Mesh(new THREE.BoxGeometry(length + 0.6, 0.24, 0.48), bankMat);
      nBank.position.set(0, 0.12, -waterWidth / 2 - 0.2);
      nBank.castShadow = true;
      nBank.receiveShadow = true;

      const sBank = new THREE.Mesh(new THREE.BoxGeometry(length + 0.6, 0.24, 0.48), bankMat);
      sBank.position.set(0, 0.12, waterWidth / 2 + 0.2);
      sBank.castShadow = true;
      sBank.receiveShadow = true;
      seg.add(nBank, sBank);

      for (let rx = -length / 2 + 3; rx <= length / 2 - 3; rx += 6) {
        const reed = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.72, 5), reedMat);
        reed.position.set(rx, 0.36, -waterWidth / 2 + 0.15);
        seg.add(reed);
      }

      scene.add(seg);
    };

    // Segment B: x=42..85 at z=22.8
    buildCanalSegment(63.5, 22.8, 43.0, 3.8, 0);
    navGrid?.markRectObstacle(63.5, 22.8, 43.4, 4.6);

    // Segment C: Southeast diagonal bend from (84.2, 22.8) to (94.2, 26.2)
    const bendDx = 94.2 - 84.2;
    const bendDz = 26.2 - 22.8;
    const bendLen = Math.hypot(bendDx, bendDz) + 1.2;
    const bendAngle = -Math.atan2(bendDz, bendDx);
    buildCanalSegment(89.2, 24.5, bendLen, 4.0, bendAngle);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const bx = 84.2 + bendDx * t;
      const bz = 22.8 + bendDz * t;
      navGrid?.markRectObstacle(bx, bz, 2.2, 4.6);
    }

    // Segment D: Wide Southeast riverfront channel (x=93.5..126, z=26.2) directly behind Seafood Plant pier
    buildCanalSegment(109.75, 26.2, 32.5, 4.4, 0);
    navGrid?.markRectObstacle(109.75, 26.2, 32.8, 5.2);

    // Mark navigable river corridor for FishBoat A* (East of footbridges x=34..122)
    if (navGrid) {
      navGrid.markWaterWalkableRect(59.5, 22.8, 52.0, 3.0);
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const bx = 84.2 + bendDx * t;
        const bz = 22.8 + bendDz * t;
        navGrid.markWaterWalkableRect(bx, bz, 2.6, 3.0);
      }
      navGrid.markWaterWalkableRect(108.0, 26.2, 29.0, 3.2);
    }

    // Build Aquaculture Pier ("Bến Xuất Cá Vùng Nuôi") at East edge of pond feeder road
    const pierWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.86 });
    const postDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
    const iceCrateMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 });
    const pierGroup = new THREE.Group();
    pierGroup.position.set(AQUACULTURE_PIER.x, 0, AQUACULTURE_PIER.z);

    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 3.2), pierWoodMat);
    pierDeck.position.set(0, 0.26, -0.35);
    pierDeck.castShadow = true;
    pierDeck.receiveShadow = true;
    pierGroup.add(pierDeck);

    [-2.2, 0, 2.2].forEach((px) => {
      [-1.7, 0.9].forEach((pz) => {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.95, 8), postDarkMat);
        piling.position.set(px, 0.34, pz);
        piling.castShadow = true;
        pierGroup.add(piling);
      });
    });

    [
      [-1.7, 0.56, -0.5],
      [-0.95, 0.56, -0.9],
      [1.65, 0.56, -0.6],
    ].forEach(([cx, cy, cz]) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.5), iceCrateMat);
      crate.position.set(cx, cy, cz);
      crate.castShadow = true;
      pierGroup.add(crate);
    });

    const pierSignPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.0, 8), postDarkMat);
    pierSignPost.position.set(2.2, 1.0, 1.0);
    pierSignPost.castShadow = true;
    const pierSignBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.64, 0.1),
      new THREE.MeshStandardMaterial({
        map: this.createBaySignTexture('BẾN XUẤT CÁ', '#0c4a6e', '#38bdf8'),
        roughness: 0.45,
      }),
    );
    pierSignBoard.position.set(2.2, 2.05, 1.0);
    pierGroup.add(pierSignPost, pierSignBoard);

    scene.add(pierGroup);
    navGrid?.markWalkableRect(AQUACULTURE_PIER.farmerPointX, AQUACULTURE_PIER.farmerPointZ, 4.4, 2.8);
  }

  private static buildRoadMarkers(scene: THREE.Scene, navGrid?: NavigationGrid): void {
    const postMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 });
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35 });

    const signPositions: [number, number][] = [
      [16.2, 2.8],
      [11.5, -20.8],
      [41.5, -20.8],
    ];
    signPositions.forEach(([sx, sz]) => {
      const signGroup = new THREE.Group();
      signGroup.position.set(sx, 0, sz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.8, 7), postMat);
      pole.position.y = 0.9;
      pole.castShadow = true;
      const arrow = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 0.08), postMat);
      arrow.position.set(0.3, 1.55, 0);
      arrow.castShadow = true;
      signGroup.add(pole, arrow);
      scene.add(signGroup);
      navGrid?.markCircleObstacle(sx, sz, 0.6);
    });

    const lamps: [number, number][] = [
      [18.5, 2.9],
      [18.5, 8.1],
      [25.5, 2.9],
      [25.5, 8.1],
      [11.5, -7.5],
      [11.5, -15.5],
      [3.5, -21.2],
      [28.5, -21.2],
      [41.6, -5.5],
    ];
    lamps.forEach(([lx, lz]) => {
      const lamp = new THREE.Group();
      lamp.position.set(lx, 0, lz);
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.55, 6), postMat);
      stand.position.y = 0.77;
      stand.castShadow = true;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), lanternMat);
      head.position.y = 1.62;
      lamp.add(stand, head);
      scene.add(lamp);
      navGrid?.markCircleObstacle(lx, lz, 0.55);
    });
  }

  public static buildPerimeterTreesAndRocks(
    scene: THREE.Scene,
    navGrid: NavigationGrid,
    protectedAreas: Array<[number, number, number, number]> = [],
  ): void {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6c4628, roughness: 0.92 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2f6e33, roughness: 0.82 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x3e883e, roughness: 0.82 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8c939b, roughness: 0.88 });

    const treeSpots: [number, number, number][] = [
      [-47, -16, 1.15],
      [-48, -5, 1.05],
      [-47, 7, 1.1],
      [-46, 17, 1.25],
      [-12, 18, 1.0],
      [-2, 19, 1.2],
      [7, 27.8, 1.05],
      [17, 28.0, 1.15],
      [28, 28.0, 1.15],
      [39, 27.6, 1.25],
      [50, 14, 1.2],
      [66, 14, 1.2],
      [84, 10, 1.25],
      [85, -8, 1.3],
      [83, -22, 1.25],
      [70, -35, 1.3],
      [42, -39, 1.2],
      [28, -40, 1.15],
      [12, -41, 1.25],
      [-4, -40, 1.2],
      [-20, -37, 1.25],
      [-47, -28, 1.2],
      [-49, -18, 1.35],
      [-49, 13, 1.25],
      // Scenic perimeter spots outside farmyard & pond zones
      [38.5, -14.0, 1.05],
      [38.5, 13.5, 1.1],
      [21.0, -19.8, 1.05],
      [35.5, -14.0, 1.05],
    ];

    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 1.6, 7);
    const cone1Geo = new THREE.ConeGeometry(1.45, 2.2, 7);
    const cone2Geo = new THREE.ConeGeometry(1.08, 1.8, 7);

    const plotKeepOuts: Array<[number, number, number, number]> = [
      [-4.4, 12.5, 18.6, 22.8],
      [41.5, 35.8, 66.0, 18.0],
      [AQUACULTURE_PIER.x, AQUACULTURE_PIER.z, 7.0, 5.5],
    ];
    plotKeepOuts.push(...protectedAreas);

    treeSpots.forEach(([originalX, originalZ, scale], idx) => {
      const position = this.findClearPosition(
        originalX,
        originalZ,
        1.45 * scale,
        navGrid,
        plotKeepOuts,
      );
      if (!position) return;
      const [tx, tz] = position;
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      tree.scale.setScalar(scale);

      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 0.8;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      const lower = new THREE.Mesh(cone1Geo, idx % 2 === 0 ? leafMat1 : leafMat2);
      lower.position.y = 2.25;
      lower.castShadow = true;
      lower.receiveShadow = true;
      tree.add(lower);

      const upper = new THREE.Mesh(cone2Geo, idx % 2 === 0 ? leafMat2 : leafMat1);
      upper.position.y = 3.45;
      upper.castShadow = true;
      tree.add(upper);

      scene.add(tree);
      navGrid.markCircleObstacle(tx, tz, 1.05 * scale);
    });

    const rockGeo = new THREE.DodecahedronGeometry(0.65, 0);
    const rockSpots: [number, number, number][] = [
      [-46, -13.5, 1.1],
      [-46.8, -12.6, 0.7],
      [43.5, 17.5, 0.9],
      [81, 12, 1.15],
      [78, -28, 1.1],
      [2, -37, 1.1],
      [-46, 14, 1.0],
      [33.2, -3.8, 1.05],
      [27.0, -12.0, 1.0],
    ];

    rockSpots.forEach(([originalX, originalZ, rs], i) => {
      const position = this.findClearPosition(
        originalX,
        originalZ,
        0.9 * rs,
        navGrid,
        plotKeepOuts,
      );
      if (!position) return;
      const [rx, rz] = position;
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.position.set(rx, 0.3 * rs, rz);
      rock.scale.set(rs * 1.2, rs * 0.85, rs);
      rock.rotation.set(i * 0.4, i * 1.1, 0);
      rock.castShadow = true;
      rock.receiveShadow = true;
      scene.add(rock);
      navGrid.markCircleObstacle(rx, rz, 0.9 * rs);
    });
  }

  private static findClearPosition(
    x: number,
    z: number,
    radius: number,
    navGrid: NavigationGrid,
    plotKeepOuts: Array<[number, number, number, number]>,
  ): [number, number] | null {
    if (!this.checkOverlap(x, z, radius, navGrid, plotKeepOuts)) return [x, z];

    for (let distance = 0.75; distance <= 18; distance += 0.75) {
      for (let direction = 0; direction < 16; direction++) {
        const angle = (direction / 16) * Math.PI * 2;
        const candidateX = x + Math.cos(angle) * distance;
        const candidateZ = z + Math.sin(angle) * distance;
        if (
          candidateX - radius < navGrid.minX ||
          candidateX + radius > navGrid.maxX ||
          candidateZ - radius < navGrid.minZ ||
          candidateZ + radius > navGrid.maxZ
        ) {
          continue;
        }
        if (
          !this.checkOverlap(candidateX, candidateZ, radius, navGrid, plotKeepOuts)
        ) {
          return [candidateX, candidateZ];
        }
      }
    }

    return null;
  }

  private static checkOverlap(
    x: number,
    z: number,
    radius: number,
    navGrid: NavigationGrid,
    plotKeepOuts: Array<[number, number, number, number]>,
  ): boolean {
    const keepOutRadius = radius + 2;
    const min = navGrid.worldToGrid(x - keepOutRadius, z - keepOutRadius);
    const max = navGrid.worldToGrid(x + keepOutRadius, z + keepOutRadius);

    for (let gz = min.gz; gz <= max.gz; gz++) {
      for (let gx = min.gx; gx <= max.gx; gx++) {
        if (!navGrid.isCellBlocked(gx, gz) && !navGrid.isTruckCellAllowed(gx, gz)) continue;
        const cell = navGrid.gridToWorld(gx, gz);
        const dx = Math.max(0, Math.abs(cell.x - x) - navGrid.cellSize / 2);
        const dz = Math.max(0, Math.abs(cell.z - z) - navGrid.cellSize / 2);
        if (dx * dx + dz * dz < keepOutRadius * keepOutRadius) return true;
      }
    }

    return plotKeepOuts.some(([plotX, plotZ, width, depth]) => {
      const dx = Math.max(0, Math.abs(plotX - x) - width / 2);
      const dz = Math.max(0, Math.abs(plotZ - z) - depth / 2);
      return dx * dx + dz * dz < keepOutRadius * keepOutRadius;
    });
  }

  public static buildFarmSprinklers(scene: THREE.Scene): {
    group: THREE.Group;
    heads: THREE.Group[];
  } {
    const group = new THREE.Group();
    group.visible = false;
    const heads: THREE.Group[] = [];

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.65 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.75 });
    const waterMistMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });

    const aisleXs = [-13.6, -6.25, 1.15, 4.85];
    const aisleZs = [5.05, 12.45, 19.85];

    aisleXs.forEach((sx, xi) => {
      aisleZs.forEach((sz, zi) => {
        const unit = new THREE.Group();
        unit.position.set(sx, 0, sz);

        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 8), steelMat);
        base.position.y = 0.04;
        base.castShadow = true;

        const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.52, 8), steelMat);
        riser.position.y = 0.3;
        riser.castShadow = true;

        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8), brassMat);
        collar.position.y = 0.54;

        const head = new THREE.Group();
        head.position.y = 0.6;
        head.rotation.y = (xi * 0.7 + zi * 1.1) % (Math.PI * 2);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.035), brassMat);
        head.add(arm);

        [-0.19, 0.19].forEach((endX) => {
          const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.05, 6), brassMat);
          nozzle.position.set(endX, 0.02, 0);
          head.add(nozzle);

          const sprayTip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), waterMistMat);
          sprayTip.position.set(endX * 1.35, 0.07, 0);
          head.add(sprayTip);
        });

        unit.add(base, riser, collar, head);
        group.add(unit);
        heads.push(head);
      });
    });

    scene.add(group);
    return { group, heads };
  }
}
