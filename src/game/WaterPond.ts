import * as THREE from 'three';

/**
 * WaterPond - Rectangular stone-bordered irrigation pond near the farm plots.
 * Farmers visit the wooden pier on the south edge to refill their watering cans.
 */
export class WaterPond {
  public readonly id = 'water-pond-main';
  public readonly name = 'Hồ Chứa Nước';
  public readonly group: THREE.Group;
  public readonly position: THREE.Vector3;
  public readonly interactPoint: THREE.Vector3;
  public readonly hitMesh: THREE.Mesh;

  private waterMesh: THREE.Mesh;
  private rippleRing: THREE.Mesh;
  private animTime = 0;

  // Pond inner basin dimensions (world space obstacle bounds)
  public readonly width = 7.4;
  public readonly depth = 4.6;

  constructor(position: THREE.Vector3) {
    this.position = position.clone();
    this.group = new THREE.Group();
    this.group.position.copy(position);

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x7d8590,
      roughness: 0.9,
      metalness: 0.05,
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
      color: 0x5c636c,
      roughness: 0.94,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x855836,
      roughness: 0.85,
    });
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x2b9ed8,
      roughness: 0.16,
      metalness: 0.18,
      transparent: true,
      opacity: 0.9,
    });
    const reedMat = new THREE.MeshStandardMaterial({
      color: 0x3f8f29,
      roughness: 0.82,
    });

    // 1. Dark stone basin bed
    const bed = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 4.0), darkStoneMat);
    bed.position.y = 0.04;
    bed.receiveShadow = true;
    this.group.add(bed);

    // 2. Shimmering water surface
    this.waterMesh = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 3.6), waterMat);
    this.waterMesh.position.y = 0.18;
    this.waterMesh.receiveShadow = true;
    this.group.add(this.waterMesh);

    // Subtle animated surface ripple ring
    const rippleGeo = new THREE.RingGeometry(0.45, 0.56, 20);
    rippleGeo.rotateX(-Math.PI / 2);
    this.rippleRing = new THREE.Mesh(
      rippleGeo,
      new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    this.rippleRing.position.set(0.6, 0.25, 0.1);
    this.group.add(this.rippleRing);

    // 3. Stone border curbing (individual low-poly stone blocks along 4 sides)
    const addStoneRow = (
      count: number,
      startX: number,
      startZ: number,
      stepX: number,
      stepZ: number,
    ) => {
      for (let i = 0; i < count; i++) {
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(0.86, 0.36 + (i % 2) * 0.06, 0.62),
          i % 3 === 0 ? darkStoneMat : stoneMat,
        );
        block.position.set(
          startX + stepX * i,
          0.18,
          startZ + stepZ * i,
        );
        if (stepX === 0) block.rotation.y = Math.PI / 2;
        block.castShadow = true;
        block.receiveShadow = true;
        this.group.add(block);
      }
    };

    // North & South curbs
    addStoneRow(9, -3.2, -2.05, 0.8, 0);
    addStoneRow(9, -3.2, 2.05, 0.8, 0);
    // West & East curbs
    addStoneRow(5, -3.55, -1.6, 0, 0.8);
    addStoneRow(5, 3.55, -1.6, 0, 0.8);

    // 4. Wooden scooping pier extending slightly on the south bank (+Z)
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.3), woodMat);
    pierDeck.position.set(0, 0.24, 2.2);
    pierDeck.castShadow = true;
    pierDeck.receiveShadow = true;
    this.group.add(pierDeck);

    [-0.62, 0.62].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.65, 6), woodMat);
      post.position.set(px, 0.35, 2.75);
      post.castShadow = true;
      this.group.add(post);
    });

    // 5. Decorative corner reeds
    [
      [-2.9, -1.4],
      [-2.6, -1.6],
      [2.8, 1.3],
      [3.0, -1.3],
    ].forEach(([rx, rz]) => {
      for (let b = 0; b < 3; b++) {
        const reed = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.72, 4), reedMat);
        reed.position.set(rx + (b - 1) * 0.12, 0.48, rz + (b % 2) * 0.08);
        reed.rotation.z = (b - 1) * 0.12;
        reed.castShadow = true;
        this.group.add(reed);
      }
    });

    // Raycast hit proxy
    this.hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 0.9, 4.8),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.hitMesh.position.y = 0.45;
    this.hitMesh.userData = { entityType: 'pond', entity: this };
    this.group.add(this.hitMesh);

    // Walkable shore/pier point directly in front (+Z) of the pond
    this.interactPoint = position.clone().add(new THREE.Vector3(0, 0, 3.15));
  }

  public update(delta: number): void {
    this.animTime += delta;
    this.waterMesh.position.y = 0.18 + Math.sin(this.animTime * 2.1) * 0.014;
    const s = 1 + ((this.animTime * 0.55) % 1) * 1.4;
    this.rippleRing.scale.set(s, s, 1);
    (this.rippleRing.material as THREE.MeshBasicMaterial).opacity =
      0.45 * (1 - ((this.animTime * 0.55) % 1));
  }
}
