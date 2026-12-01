import * as THREE from 'three';
import { Building } from './Building';
import { LivestockPen } from './LivestockPen';
import { Unit, WorldBridge } from './Unit';

export type VetTaskState = 'idle' | 'movingToPen' | 'examiningPen' | 'returningToClinic';

/**
 * Veterinarian - White-coat Stickman from Trung tâm Thú y.
 * Walks via Grid A* from Vet Center to Chicken Coop / Cow Barn when called,
 * performs periodic vaccination & health checkup, then returns to clinic.
 */
export class Veterinarian extends Unit {
  public taskState: VetTaskState = 'idle';
  private queue: string[] = [];
  private activePenId: string | null = null;
  private workTimer = 0;
  private clinicPoint: THREE.Vector3;

  constructor(id: string, clinicPoint: THREE.Vector3) {
    super({
      id,
      role: 'vet',
      name: 'Bác Sĩ Thú Y',
      color: 0xf8fafc,
      position: clinicPoint.clone(),
      speed: 6.0,
      dailyWage: 0,
    });
    this.clinicPoint = clinicPoint.clone();
    this.attachVetGear();
  }

  private attachVetGear(): void {
    const tealMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.45 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });

    // Medical cap with red cross
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.14, 12), whiteMat);
    cap.position.y = 0.21;
    cap.castShadow = true;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.03), redMat);
    crossV.position.set(0, 0.22, 0.21);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.03), redMat);
    crossH.position.set(0, 0.22, 0.21);
    this.headGroup.add(cap, crossV, crossH);

    // Teal doctor coat & stethoscope collar
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.65, 10), whiteMat);
    coat.position.y = 0.36;
    coat.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 6, 12), tealMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.72;
    this.pelvisGroup.add(coat, collar);

    // Medical kit in right hand
    const kit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.14), whiteMat);
    kit.position.set(0, -0.58, 0.08);
    kit.castShadow = true;
    const kitCross = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.16), redMat);
    kitCross.position.set(0, -0.58, 0.08);
    const kitCross2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.16), redMat);
    kitCross2.position.set(0, -0.58, 0.08);
    this.rightArmPivot.add(kit, kitCross, kitCross2);
  }

  public isBusy(): boolean {
    return this.taskState !== 'idle' && this.taskState !== 'returningToClinic';
  }

  public isPenQueuedOrActive(penId: string): boolean {
    return this.activePenId === penId || this.queue.includes(penId);
  }

  public dispatchToPen(pen: LivestockPen, clinic: Building, world: WorldBridge): void {
    this.clinicPoint.copy(clinic.interactPoint);
    if (this.activePenId === pen.id || this.queue.includes(pen.id)) return;

    if (this.taskState === 'movingToPen' || this.taskState === 'examiningPen') {
      this.queue.push(pen.id);
      return;
    }

    this.startPenVisit(pen, world);
  }

  private startPenVisit(pen: LivestockPen, world: WorldBridge): void {
    this.cancelAction();
    this.activePenId = pen.id;
    this.taskState = 'movingToPen';
    this.activity = 'carrying';

    this.moveToAStar(pen.carePoint, 1.1, () => {
      const lookDir = new THREE.Vector3().subVectors(pen.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      this.taskState = 'examiningPen';
      this.activity = 'working';
      this.workTimer = 1.6;
      world.spawnFloatingText(
        pen.carePoint.clone().add(new THREE.Vector3(0, 2.4, 0)),
        'Bác sĩ đang khám & tiêm phòng...',
        'water',
      );
    });
  }

  private returnToClinic(): void {
    this.activePenId = null;
    this.taskState = 'returningToClinic';
    this.activity = 'moving';
    this.moveToAStar(this.clinicPoint, 0.6, () => {
      this.taskState = 'idle';
      this.activity = 'idle';
      this.group.rotation.y = 0;
    });
  }

  public resetToClinic(clinicPoint: THREE.Vector3): void {
    this.cancelAction();
    this.queue = [];
    this.activePenId = null;
    this.workTimer = 0;
    this.taskState = 'idle';
    this.activity = 'idle';
    this.clinicPoint.copy(clinicPoint);
    this.group.position.copy(clinicPoint);
    this.group.rotation.y = 0;
  }

  public updateWithWorld(delta: number, world: WorldBridge): void {
    if (this.taskState === 'examiningPen') {
      this.workTimer -= delta;
      if (this.workTimer <= 0) {
        const pen = world.findPenById(this.activePenId);
        if (pen) {
          pen.completeVetCheckup();
          world.playSound('plant');
          world.spawnFloatingText(
            pen.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
            `Đã tiêm phòng (${pen.label})!`,
            'seed',
          );
        }

        const nextId = this.queue.shift();
        const nextPen = nextId ? world.findPenById(nextId) : null;
        if (nextPen) {
          this.startPenVisit(nextPen, world);
        } else {
          this.returnToClinic();
        }
      }
    } else {
      this.updateMovement(delta);
    }

    this.updateLimbAnimation(delta, false, false);
  }
}
