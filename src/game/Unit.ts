import * as THREE from 'three';
import { Building } from './Building';
import { FarmPlot } from './FarmPlot';
import { FishPond } from './FishPond';
import { LivestockPen } from './LivestockPen';
import { NavigationGrid } from './Pathfinder';
import { ProcessingPlant } from './ProcessingPlant';
import { RestArea } from './RestArea';
import {
  AgriSupplyOrder,
  CropType,
  FishFryProposal,
  FishManagerTask,
  FishSpecies,
  FloatingTextTone,
  ManagerZone,
  MarketSellItemKey,
  PenType,
  ProcessingRecipeId,
  ProfessionType,
  ReserveLimits,
  ServiceModalType,
  TechId,
  TruckCargoKey,
} from './types';
import { WaterPond } from './WaterPond';

export type UnitRole = 'boss' | 'farmer' | 'vet';
export type UnitActivity = 'idle' | 'moving' | 'working' | 'carrying' | 'pushing' | 'resting';

export interface UnitConfig {
  id: string;
  role: UnitRole;
  profession?: ProfessionType;
  name: string;
  color: number;
  position: THREE.Vector3;
  speed?: number;
  dailyWage?: number;
}

const _deltaVec = new THREE.Vector3();
const _nextSegVec = new THREE.Vector3();

export type OverheadIconKind = 'none' | 'alert' | 'water' | 'shovel' | 'zzz' | 'vip' | 'food';
export type OverheadLabelTone = 'normal' | 'warn' | 'strike' | 'rest' | 'water';

const _compactIconCache = new Map<Exclude<OverheadIconKind, 'none'>, THREE.CanvasTexture>();

function getCompactIconTexture(kind: Exclude<OverheadIconKind, 'none'>): THREE.CanvasTexture {
  const existing = _compactIconCache.get(kind);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  if (kind === 'alert') {
    ctx.fillStyle = 'rgba(185, 28, 28, 0.96)';
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fecaca';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(43, 24, 10, 28, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(48, 64, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'water') {
    ctx.fillStyle = 'rgba(8, 51, 68, 0.92)';
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(48, 20);
    ctx.bezierCurveTo(64, 42, 68, 56, 48, 72);
    ctx.bezierCurveTo(28, 56, 32, 42, 48, 20);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(43, 52, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'shovel') {
    ctx.fillStyle = 'rgba(41, 37, 36, 0.92)';
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();

    ctx.save();
    ctx.translate(48, 48);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-3.5, -24, 7, 30);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(-9, -27, 18, 5);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(-11, 5);
    ctx.lineTo(11, 5);
    ctx.lineTo(8, 22);
    ctx.lineTo(0, 27);
    ctx.lineTo(-8, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (kind === 'vip') {
    ctx.fillStyle = 'rgba(88, 28, 135, 0.96)';
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#e9d5ff';
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(28, 36, 40, 30);
    ctx.strokeStyle = '#7e22ce';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 36, 40, 30);
    ctx.beginPath();
    ctx.moveTo(40, 36);
    ctx.lineTo(40, 30);
    ctx.lineTo(56, 30);
    ctx.lineTo(56, 36);
    ctx.stroke();
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(44, 46, 8, 5);
  } else if (kind === 'food') {
    ctx.fillStyle = 'rgba(120, 53, 15, 0.95)';
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();

    // Fluffy steamed rice dome
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(48, 48, 17, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Ceramic rice bowl
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(27, 48);
    ctx.lineTo(69, 48);
    ctx.quadraticCurveTo(64, 68, 48, 69);
    ctx.quadraticCurveTo(32, 68, 27, 48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(36, 67, 24, 4);

    // Pair of chopsticks
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(46, 33);
    ctx.lineTo(69, 21);
    ctx.moveTo(49, 38);
    ctx.lineTo(72, 29);
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.92)';
    ctx.beginPath();
    ctx.arc(48, 48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Zzz', 48, 50);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  _compactIconCache.set(kind, tex);
  return tex;
}

function createDetailLabelTexture(
  title: string,
  subtitle: string,
  tone: OverheadLabelTone,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  const palette: Record<OverheadLabelTone, { bg: string; border: string; title: string; sub: string }> = {
    normal: {
      bg: 'rgba(16, 25, 19, 0.93)',
      border: '#34d399',
      title: '#f8fafc',
      sub: '#a7f3d0',
    },
    water: {
      bg: 'rgba(8, 40, 56, 0.94)',
      border: '#38bdf8',
      title: '#f0f9ff',
      sub: '#7dd3fc',
    },
    rest: {
      bg: 'rgba(36, 29, 14, 0.94)',
      border: '#fbbf24',
      title: '#fef3c7',
      sub: '#fde68a',
    },
    warn: {
      bg: 'rgba(56, 30, 10, 0.95)',
      border: '#fb923c',
      title: '#ffedd5',
      sub: '#fed7aa',
    },
    strike: {
      bg: 'rgba(90, 16, 20, 0.96)',
      border: '#f87171',
      title: '#fef2f2',
      sub: '#fecaca',
    },
  };
  const colors = palette[tone];

  ctx.fillStyle = colors.bg;
  ctx.beginPath();
  ctx.roundRect(8, 8, 404, 96, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors.border;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = colors.title;
  ctx.font = 'bold 26px sans-serif';
  const safeTitle = title.length > 26 ? `${title.slice(0, 25)}…` : title;
  ctx.fillText(safeTitle, 210, 39);

  ctx.fillStyle = colors.sub;
  ctx.font = '600 22px sans-serif';
  const safeSub = subtitle.length > 34 ? `${subtitle.slice(0, 33)}…` : subtitle;
  ctx.fillText(safeSub, 210, 75);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCompactStatusTexture(text: string, tone: OverheadLabelTone): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 72;
  const ctx = canvas.getContext('2d')!;
  const colors =
    tone === 'rest'
      ? { bg: 'rgba(36, 29, 14, 0.94)', border: '#fbbf24', text: '#fef3c7' }
      : { bg: 'rgba(16, 25, 19, 0.93)', border: '#34d399', text: '#f8fafc' };

  ctx.fillStyle = colors.bg;
  ctx.beginPath();
  ctx.roundRect(5, 5, 246, 62, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors.border;
  ctx.stroke();
  ctx.fillStyle = colors.text;
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Unit - Base class for articulated 3D Stickman characters.
 * Supports Boss, Veterinarian, and 4 employable Professions (Farmer, Worker, Driver, Accountant)
 * with distinct colors/headgear, Grid A* pathfinding, selection ring, and strike badge.
 */
export class Unit {
  public readonly id: string;
  public readonly role: UnitRole;
  public readonly profession: ProfessionType | null;
  public readonly name: string;
  public dailyWage: number;
  public readonly group: THREE.Group;
  public readonly hitMesh: THREE.Mesh;

  public speed: number;
  public selected = false;
  public hovered = false;
  public isOnStrike = false;
  public activity: UnitActivity = 'idle';
  public navGrid: NavigationGrid | null = null;

  protected waypoints: THREE.Vector3[] = [];
  protected targetPos: THREE.Vector3 | null = null;
  protected onArrival: (() => void) | null = null;
  protected stopDistance = 0.25;
  protected lastStepDistance = 0;

  protected pelvisGroup: THREE.Group;
  protected headGroup: THREE.Group;
  protected leftArmPivot: THREE.Group;
  protected rightArmPivot: THREE.Group;
  protected leftLegPivot: THREE.Group;
  protected rightLegPivot: THREE.Group;
  protected bodyMaterial: THREE.MeshStandardMaterial;
  protected motorbikeHelmetGroup: THREE.Group;
  protected strikeSprite: THREE.Sprite;
  protected compactIconSprite: THREE.Sprite;
  protected detailLabelSprite: THREE.Sprite;
  private lastCompactIconKind: OverheadIconKind = 'none';
  private lastDetailLabelKey = '';

  private selectionRing: THREE.Mesh;
  private animTime = Math.random() * 10;
  private walkPhase = 0;

  constructor(config: UnitConfig) {
    this.id = config.id;
    this.role = config.role;
    this.profession = config.profession ?? null;
    this.name = config.name;
    this.speed = config.speed ?? 2.8;
    this.dailyWage = config.dailyWage ?? 0;

    this.group = new THREE.Group();
    this.group.position.copy(config.position);

    this.bodyMaterial = new THREE.MeshStandardMaterial({
      color: config.color,
      roughness: 0.58,
      metalness: 0.08,
    });

    const shadowGeo = new THREE.CircleGeometry(0.46, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0b160e,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.position.y = 0.025;
    this.group.add(contactShadow);

    const ringGeo = new THREE.RingGeometry(0.56, 0.72, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.selectionRing = new THREE.Mesh(ringGeo, ringMat);
    this.selectionRing.position.y = 0.04;
    this.selectionRing.visible = false;
    this.group.add(this.selectionRing);

    this.pelvisGroup = new THREE.Group();
    this.pelvisGroup.position.y = 0.85;
    this.group.add(this.pelvisGroup);

    const pelvisJoint = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), this.bodyMaterial);
    pelvisJoint.castShadow = true;
    this.pelvisGroup.add(pelvisJoint);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.72, 10), this.bodyMaterial);
    torso.position.y = 0.36;
    torso.castShadow = true;
    this.pelvisGroup.add(torso);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), this.bodyMaterial);
    chest.position.y = 0.72;
    chest.castShadow = true;
    this.pelvisGroup.add(chest);

    this.headGroup = new THREE.Group();
    this.headGroup.position.y = 0.96;
    this.pelvisGroup.add(this.headGroup);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), this.bodyMaterial);
    head.castShadow = true;
    this.headGroup.add(head);

    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    [-0.075, 0.075].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
      eye.position.set(ex, 0.03, 0.19);
      this.headGroup.add(eye);
    });

    this.leftArmPivot = this.createLimb(0.18, 0.7, 0.62, 0.052, true);
    this.rightArmPivot = this.createLimb(-0.18, 0.7, 0.62, 0.052, true);
    this.pelvisGroup.add(this.leftArmPivot, this.rightArmPivot);

    this.leftLegPivot = this.createLimb(0.12, 0.85, 0.8, 0.06, false);
    this.rightLegPivot = this.createLimb(-0.12, 0.85, 0.8, 0.06, false);
    this.group.add(this.leftLegPivot, this.rightLegPivot);

    this.strikeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getCompactIconTexture('alert'),
        transparent: true,
        depthTest: false,
      }),
    );
    this.strikeSprite.scale.set(0.62, 0.62, 1);
    this.strikeSprite.position.set(0, 2.55, 0);
    this.strikeSprite.visible = false;
    this.group.add(this.strikeSprite);

    this.compactIconSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getCompactIconTexture('water'),
        transparent: true,
        depthTest: false,
      }),
    );
    this.compactIconSprite.scale.set(0.62, 0.62, 1);
    this.compactIconSprite.position.set(0, 2.55, 0);
    this.compactIconSprite.visible = false;
    this.group.add(this.compactIconSprite);

    this.detailLabelSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        transparent: true,
        depthTest: false,
      }),
    );
    this.detailLabelSprite.scale.set(2.95, 0.78, 1);
    this.detailLabelSprite.position.set(0, 2.86, 0);
    this.detailLabelSprite.visible = false;
    this.group.add(this.detailLabelSprite);

    this.hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 2.3, 8),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    this.hitMesh.position.y = 1.15;
    this.hitMesh.userData = { entityType: 'unit', entity: this };
    this.group.add(this.hitMesh);

    if (this.profession) {
      this.attachProfessionAppearance(this.profession);
    }

    this.motorbikeHelmetGroup = this.createMotorbikeHelmet();
    this.motorbikeHelmetGroup.visible = false;
    this.headGroup.add(this.motorbikeHelmetGroup);
  }

  private createMotorbikeHelmet(): THREE.Group {
    const g = new THREE.Group();
    const shellMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.3,
      metalness: 0.25,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.75,
      transparent: true,
      opacity: 0.88,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.4,
    });

    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.255, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      shellMat,
    );
    shell.position.y = 0.04;
    shell.castShadow = true;

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.1), visorMat);
    visor.position.set(0, 0.05, 0.22);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.42), stripeMat);
    stripe.position.set(0, 0.28, -0.01);

    g.add(shell, visor, stripe);
    return g;
  }

  public setMotorbikeHelmet(visible: boolean): void {
    this.motorbikeHelmetGroup.visible = visible;
  }

  private attachProfessionAppearance(prof: ProfessionType): void {
    if (prof === 'farmer') {
      // Yellow conical straw hat (Nón lá vàng)
      const hatGroup = new THREE.Group();
      hatGroup.position.y = 0.16;
      const strawMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.82 });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.28, 16), strawMat);
      cone.position.y = 0.12;
      cone.castShadow = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.022, 6, 16), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.015;
      hatGroup.add(cone, rim);
      this.headGroup.add(hatGroup);
    } else if (prof === 'worker') {
      // Orange safety helmet (Mũ bảo hộ cam) + high-vis safety vest stripe
      const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4, metalness: 0.1 });
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
        helmetMat,
      );
      dome.position.y = 0.06;
      dome.castShadow = true;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.16), helmetMat);
      visor.position.set(0, 0.07, 0.22);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.36), helmetMat);
      ridge.position.set(0, 0.29, 0);
      this.headGroup.add(dome, visor, ridge);

      const vestMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 });
      const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.56, 10), vestMat);
      vest.position.y = 0.38;
      this.pelvisGroup.add(vest);
    } else if (prof === 'driver') {
      // Blue baseball cap (Mũ lưỡi trai xanh)
      const capMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 });
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
        capMat,
      );
      crown.position.y = 0.07;
      crown.castShadow = true;
      const bill = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.22), capMat);
      bill.position.set(0, 0.07, 0.24);
      bill.rotation.x = 0.12;
      this.headGroup.add(crown, bill);
    } else if (prof === 'accountant') {
      // Gray vest suit + necktie + spectacles (Đeo kính, áo vest xám)
      const vestMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
      const tieMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.6 });

      const suitJacket = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.64, 10), vestMat);
      suitJacket.position.y = 0.38;
      suitJacket.castShadow = true;
      const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.14), shirtMat);
      shirtFront.position.set(0, 0.52, 0.06);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.03), tieMat);
      tie.position.set(0, 0.48, 0.13);
      this.pelvisGroup.add(suitJacket, shirtFront, tie);

      [-0.08, 0.08].forEach((gx) => {
        const frame = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12), glassMat);
        frame.position.set(gx, 0.03, 0.22);
        this.headGroup.add(frame);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.015), glassMat);
      bridge.position.set(0, 0.035, 0.225);
      this.headGroup.add(bridge);
    } else if (prof === 'manager') {
      // Crisp white collared shirt, dark navy-charcoal trousers belt, royal tie & wooden clipboard
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
      const trousersMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
      const tieMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 });
      const boardMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
      const paperMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.65 });
      const clipMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.7 });

      const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.108, 0.58, 10), shirtMat);
      shirtTorso.position.y = 0.44;
      shirtTorso.castShadow = true;

      const beltBand = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.16, 10), trousersMat);
      beltBand.position.y = 0.12;

      const collarLeft = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.06), shirtMat);
      collarLeft.position.set(0.055, 0.74, 0.08);
      collarLeft.rotation.z = -0.35;
      const collarRight = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.06), shirtMat);
      collarRight.position.set(-0.055, 0.74, 0.08);
      collarRight.rotation.z = 0.35;

      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.32, 0.03), tieMat);
      tie.position.set(0, 0.52, 0.115);

      this.pelvisGroup.add(shirtTorso, beltBand, collarLeft, collarRight, tie);

      // Clipboard prop carried in left hand
      const clipboard = new THREE.Group();
      clipboard.position.set(0.04, -0.52, 0.14);
      clipboard.rotation.set(-0.45, 0, -0.18);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.03), boardMat);
      board.castShadow = true;
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.015), paperMat);
      sheet.position.z = 0.018;
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.03), clipMat);
      clip.position.set(0, 0.14, 0.02);
      clipboard.add(board, sheet, clip);
      this.leftArmPivot.add(clipboard);
    } else if (prof === 'porter') {
      // Sleeveless utility vest (áo gilê bảo hộ không tay) + cloth flat cap (mũ vải)
      const capMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
      const brimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
      const vestMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
      const pocketMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });

      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.24, 0.12, 12),
        capMat,
      );
      crown.position.set(0, 0.14, -0.02);
      crown.castShadow = true;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.032, 0.16), brimMat);
      visor.position.set(0, 0.08, 0.2);
      visor.rotation.x = 0.15;
      this.headGroup.add(crown, visor);

      const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.104, 0.6, 10), shirtMat);
      shirt.position.y = 0.4;
      const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.116, 0.48, 10), vestMat);
      vest.position.y = 0.38;
      vest.castShadow = true;
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.127, 0.12, 0.08, 10), pocketMat);
      stripe.position.y = 0.34;
      this.pelvisGroup.add(shirt, vest, stripe);
    } else if (prof === 'buyer') {
      // Purple/yellow baseball cap (mũ lưỡi trai tím/vàng) + purple polo shirt + procurement tablet
      const capMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.48 });
      const billMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.52 });
      const trousersMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
      const tabletMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 });
      const screenMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.35 });

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
        capMat,
      );
      crown.position.y = 0.07;
      crown.castShadow = true;
      const bill = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.036, 0.22), billMat);
      bill.position.set(0, 0.07, 0.24);
      bill.rotation.x = 0.12;
      this.headGroup.add(crown, bill);

      const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.108, 0.58, 10), shirtMat);
      shirt.position.y = 0.44;
      shirt.castShadow = true;
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.116, 0.16, 10), trousersMat);
      belt.position.y = 0.12;
      this.pelvisGroup.add(shirt, belt);

      const tablet = new THREE.Group();
      tablet.position.set(0.04, -0.52, 0.14);
      tablet.rotation.set(-0.45, 0, -0.18);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.028), tabletMat);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.015), screenMat);
      screen.position.z = 0.016;
      tablet.add(frame, screen);
      this.leftArmPivot.add(tablet);
    } else if (prof === 'retail_sales') {
      // Sky-blue shirt + cream retail apron + cyan lanyard & price clipboard
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.48 });
      const apronMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
      const lanyardMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.45 });
      const badgeMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.3 });
      const boardMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.65 });
      const paperMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });

      const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.108, 0.58, 10), shirtMat);
      shirtTorso.position.y = 0.44;
      shirtTorso.castShadow = true;
      const apron = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.06), apronMat);
      apron.position.set(0, 0.27, 0.105);
      const idCard = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.018), badgeMat);
      idCard.position.set(0, 0.5, 0.125);
      const lanyard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.015), lanyardMat);
      lanyard.position.set(0, 0.62, 0.115);
      this.pelvisGroup.add(shirtTorso, apron, idCard, lanyard);

      const clipboard = new THREE.Group();
      clipboard.position.set(0.04, -0.52, 0.14);
      clipboard.rotation.set(-0.45, 0, -0.18);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.028), boardMat);
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.015), paperMat);
      sheet.position.z = 0.016;
      clipboard.add(board, sheet);
      this.leftArmPivot.add(clipboard);
    } else if (prof === 'wholesale_sales') {
      // Dark navy suit blazer, crisp white shirt, crimson tie, ID badge & leather briefcase
      const blazerMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
      const tieMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 });
      const badgeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 });
      const caseMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.68 });
      const claspMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.7 });

      const blazer = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.114, 0.62, 10), blazerMat);
      blazer.position.y = 0.42;
      blazer.castShadow = true;
      const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.32, 0.135), shirtMat);
      shirtFront.position.set(0, 0.53, 0.06);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.28, 0.03), tieMat);
      tie.position.set(0, 0.5, 0.128);
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.09, 0.016), badgeMat);
      badge.position.set(-0.065, 0.56, 0.118);
      this.pelvisGroup.add(blazer, shirtFront, tie, badge);

      const briefcase = new THREE.Group();
      briefcase.position.set(0.02, -0.64, 0.04);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.36), caseMat);
      body.castShadow = true;
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.08), claspMat);
      clasp.position.y = 0.08;
      briefcase.add(body, clasp);
      this.leftArmPivot.add(briefcase);
    } else if (prof === 'fish_manager') {
      // Sky-blue bucket/safety hat (mũ tai bèo/bảo hộ xanh biển), teal vest & inspection clipboard
      const bucketMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
      const brimMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 });
      const vestMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65 });
      const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.55 });
      const boardMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.7 });
      const paperMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });

      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.24, 0.16, 14),
        bucketMat,
      );
      crown.position.y = 0.14;
      crown.castShadow = true;
      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.37, 0.41, 0.04, 16),
        brimMat,
      );
      brim.position.y = 0.06;
      brim.castShadow = true;
      this.headGroup.add(crown, brim);

      const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.104, 0.58, 10), shirtMat);
      shirt.position.y = 0.42;
      const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.114, 0.46, 10), vestMat);
      vest.position.y = 0.4;
      vest.castShadow = true;
      this.pelvisGroup.add(shirt, vest);

      const clipboard = new THREE.Group();
      clipboard.position.set(0.04, -0.52, 0.14);
      clipboard.rotation.set(-0.45, 0, -0.18);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.03), boardMat);
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.015), paperMat);
      sheet.position.z = 0.018;
      clipboard.add(board, sheet);
      this.leftArmPivot.add(clipboard);
    }
  }

  private createLimb(
    x: number,
    y: number,
    length: number,
    radius: number,
    isArm: boolean,
  ): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);

    const joint = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.35, 8, 8), this.bodyMaterial);
    joint.castShadow = true;
    pivot.add(joint);

    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 0.88, length, 8),
      this.bodyMaterial,
    );
    limb.position.y = -length * 0.5;
    limb.castShadow = true;
    pivot.add(limb);

    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(isArm ? radius * 1.45 : radius * 1.65, 8, 8),
      this.bodyMaterial,
    );
    tip.position.y = -length;
    if (!isArm) {
      tip.scale.set(1, 0.75, 1.45);
      tip.position.z = 0.04;
    }
    tip.castShadow = true;
    pivot.add(tip);

    return pivot;
  }

  public setSelected(selected: boolean): void {
    this.selected = selected;
    this.selectionRing.visible = selected;
  }

  public setHovered(hovered: boolean): void {
    this.hovered = hovered;
  }

  protected updateOverheadLabels(
    detailTitle: string,
    detailSubtitle: string,
    iconKind: OverheadIconKind,
    tone: OverheadLabelTone = 'normal',
    compactText?: string,
  ): void {
    this.strikeSprite.visible = false;

    if (compactText) {
      this.compactIconSprite.visible = false;
      const key = `compact|${compactText}|${tone}`;
      if (key !== this.lastDetailLabelKey) {
        this.lastDetailLabelKey = key;
        const mat = this.detailLabelSprite.material as THREE.SpriteMaterial;
        mat.map?.dispose();
        mat.map = createCompactStatusTexture(compactText, tone);
        mat.needsUpdate = true;
      }
      this.detailLabelSprite.scale.set(1.65, 0.47, 1);
      this.detailLabelSprite.position.set(0, 2.62, 0);
      this.detailLabelSprite.visible = true;
    } else if (this.selected || this.hovered) {
      this.compactIconSprite.visible = false;
      const key = `${detailTitle}|${detailSubtitle}|${tone}`;
      if (key !== this.lastDetailLabelKey) {
        this.lastDetailLabelKey = key;
        const mat = this.detailLabelSprite.material as THREE.SpriteMaterial;
        mat.map?.dispose();
        mat.map = createDetailLabelTexture(detailTitle, detailSubtitle, tone);
        mat.needsUpdate = true;
      }
      this.detailLabelSprite.scale.set(2.95, 0.78, 1);
      this.detailLabelSprite.position.set(0, 2.86, 0);
      this.detailLabelSprite.visible = true;
    } else {
      this.detailLabelSprite.visible = false;
      this.detailLabelSprite.scale.set(2.95, 0.78, 1);
      this.detailLabelSprite.position.set(0, 2.86, 0);
      if (iconKind === 'none') {
        this.compactIconSprite.visible = false;
      } else {
        if (iconKind !== this.lastCompactIconKind) {
          this.lastCompactIconKind = iconKind;
          const mat = this.compactIconSprite.material as THREE.SpriteMaterial;
          mat.map = getCompactIconTexture(iconKind);
          mat.needsUpdate = true;
        }
        this.compactIconSprite.visible = true;
      }
    }
  }

  public setOnStrike(onStrike: boolean): void {
    this.isOnStrike = onStrike;
    if (onStrike) {
      this.activity = 'idle';
    }
  }

  public moveToAStar(
    point: THREE.Vector3,
    stopDistance = 0.3,
    onArrival?: () => void,
    customPath?: THREE.Vector3[],
  ): void {
    const path =
      customPath ??
      (this.navGrid ? this.navGrid.findPath(this.group.position, point) : [point.clone()]);
    this.movePath(path, stopDistance, onArrival);
  }

  public moveTo(point: THREE.Vector3, stopDistance = 0.2, onArrival?: () => void): void {
    this.moveToAStar(point, stopDistance, onArrival);
  }

  public movePath(points: THREE.Vector3[], finalStopDistance = 0.5, onArrival?: () => void): void {
    if (points.length === 0) return;
    const cloned = points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    this.targetPos = cloned.shift()!;
    this.waypoints = cloned;
    this.stopDistance = finalStopDistance;
    this.onArrival = onArrival ?? null;
    this.activity = 'moving';
  }

  public cancelAction(): void {
    this.waypoints = [];
    this.targetPos = null;
    this.onArrival = null;
    this.activity = 'idle';
  }

  public getPosition(): THREE.Vector3 {
    return this.group.position;
  }

  public getHeadWorldPosition(out = new THREE.Vector3()): THREE.Vector3 {
    out.copy(this.group.position);
    out.y += 2.35;
    return out;
  }

  protected updateMovement(
    delta: number,
    speedMultiplier = 1,
    overrideBaseSpeed?: number,
    cornerBaseSpeed?: number,
    turnRate = 10,
  ): boolean {
    this.lastStepDistance = 0;
    if (!this.targetPos || delta <= 0) return false;

    const nominalSpeed = overrideBaseSpeed ?? this.speed;
    let remainingDelta = delta;

    while (remainingDelta > 1e-6 && this.targetPos) {
      _deltaVec.subVectors(this.targetPos, this.group.position);
      _deltaVec.y = 0;
      const dist = _deltaVec.length();
      const threshold = this.waypoints.length > 0 ? 0.35 : this.stopDistance;

      if (dist <= threshold) {
        if (this.waypoints.length > 0) {
          this.targetPos = this.waypoints.shift()!;
          continue;
        }
        this.targetPos = null;
        const cb = this.onArrival;
        this.onArrival = null;
        if (cb) {
          cb();
        } else {
          this.activity = 'idle';
        }
        return false;
      }

      const dt = Math.min(remainingDelta, 0.05);
      remainingDelta -= dt;

      _deltaVec.divideScalar(dist);

      const desiredYaw = Math.atan2(_deltaVec.x, _deltaVec.z);
      let diff = desiredYaw - this.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      const turnAlpha = 1 - Math.exp(-turnRate * dt);
      this.group.rotation.y += diff * turnAlpha;

      let currentBaseSpeed = nominalSpeed;
      if (cornerBaseSpeed !== undefined && cornerBaseSpeed < nominalSpeed) {
        const yawTurnFactor = Math.min(1, Math.abs(diff) / 0.55);
        let upcomingTurnFactor = 0;
        if (this.waypoints.length > 0 && dist <= 2.4) {
          _nextSegVec.subVectors(this.waypoints[0], this.targetPos);
          _nextSegVec.y = 0;
          const nextLen = _nextSegVec.length();
          if (nextLen > 0.01) {
            _nextSegVec.divideScalar(nextLen);
            const dot = THREE.MathUtils.clamp(_deltaVec.dot(_nextSegVec), -1, 1);
            const cornerAngle = Math.acos(dot);
            if (cornerAngle > 0.25) {
              upcomingTurnFactor =
                (1 - Math.min(1, dist / 2.4)) * Math.min(1, cornerAngle / (Math.PI * 0.5));
            }
          }
        }
        const cornerBlend = Math.max(yawTurnFactor, upcomingTurnFactor);
        currentBaseSpeed = THREE.MathUtils.lerp(nominalSpeed, cornerBaseSpeed, cornerBlend);
      }

      let arrivalScale = 1;
      if (this.waypoints.length === 0) {
        const remainingToStop = Math.max(0, dist - threshold);
        if (remainingToStop <= 0.5) {
          arrivalScale = THREE.MathUtils.lerp(
            0.6,
            1.0,
            THREE.MathUtils.clamp(remainingToStop / 0.5, 0, 1),
          );
        }
      }

      const step = Math.min(dist, currentBaseSpeed * speedMultiplier * arrivalScale * dt);
      this.lastStepDistance += step;
      this.group.position.addScaledVector(_deltaVec, step);
    }

    return this.targetPos !== null;
  }

  protected updateLimbAnimation(
    delta: number,
    isCarrying = false,
    isPushingVehicle = false,
    isDrivingTruck = false,
    isRidingMotorbike = false,
  ): void {
    const animDt = Math.min(Math.max(delta, 0), 0.05);
    this.animTime += animDt;

    if (this.selected) {
      const pulse = 1 + Math.sin(this.animTime * 4.5) * 0.05;
      this.selectionRing.scale.set(pulse, pulse, 1);
    }

    if (this.compactIconSprite.visible) {
      this.compactIconSprite.position.y = 2.55 + Math.sin(this.animTime * 3.2) * 0.05;
    }

    if (this.isOnStrike) {
      // Crossed/raised upset idle stance while on strike
      this.pelvisGroup.position.y = THREE.MathUtils.damp(this.pelvisGroup.position.y, 0.85, 12, animDt);
      this.pelvisGroup.rotation.x = THREE.MathUtils.damp(this.pelvisGroup.rotation.x, 0, 10, animDt);
      this.leftLegPivot.rotation.x = THREE.MathUtils.damp(this.leftLegPivot.rotation.x, 0, 10, animDt);
      this.rightLegPivot.rotation.x = THREE.MathUtils.damp(this.rightLegPivot.rotation.x, 0, 10, animDt);
      this.leftLegPivot.rotation.z = THREE.MathUtils.damp(this.leftLegPivot.rotation.z, 0, 10, animDt);
      this.rightLegPivot.rotation.z = THREE.MathUtils.damp(this.rightLegPivot.rotation.z, 0, 10, animDt);
      this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, -0.5, 10, animDt);
      this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -0.5, 10, animDt);
      this.leftArmPivot.rotation.z = THREE.MathUtils.damp(this.leftArmPivot.rotation.z, -0.35, 10, animDt);
      this.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.rightArmPivot.rotation.z, 0.35, 10, animDt);
      return;
    }

    if (isRidingMotorbike) {
      const engineVib = Math.sin(this.animTime * 28) * 0.008;
      this.pelvisGroup.position.y = THREE.MathUtils.damp(this.pelvisGroup.position.y, 0.74 + engineVib, 16, animDt);
      this.pelvisGroup.rotation.x = THREE.MathUtils.damp(this.pelvisGroup.rotation.x, 0.18, 14, animDt);
      this.leftLegPivot.position.y = THREE.MathUtils.damp(this.leftLegPivot.position.y, 0.7, 16, animDt);
      this.rightLegPivot.position.y = THREE.MathUtils.damp(this.rightLegPivot.position.y, 0.7, 16, animDt);
      this.leftLegPivot.rotation.x = THREE.MathUtils.damp(this.leftLegPivot.rotation.x, -0.92, 16, animDt);
      this.rightLegPivot.rotation.x = THREE.MathUtils.damp(this.rightLegPivot.rotation.x, -0.92, 16, animDt);
      this.leftLegPivot.rotation.z = THREE.MathUtils.damp(this.leftLegPivot.rotation.z, 0.24, 14, animDt);
      this.rightLegPivot.rotation.z = THREE.MathUtils.damp(this.rightLegPivot.rotation.z, -0.24, 14, animDt);
      this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, -0.96, 16, animDt);
      this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -0.96, 16, animDt);
      this.leftArmPivot.rotation.z = THREE.MathUtils.damp(this.leftArmPivot.rotation.z, 0.16, 14, animDt);
      this.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.rightArmPivot.rotation.z, -0.16, 14, animDt);
      return;
    }

    this.leftLegPivot.rotation.z = THREE.MathUtils.damp(this.leftLegPivot.rotation.z, 0, 14, animDt);
    this.rightLegPivot.rotation.z = THREE.MathUtils.damp(this.rightLegPivot.rotation.z, 0, 14, animDt);

    if (isDrivingTruck) {
      this.pelvisGroup.position.y = THREE.MathUtils.damp(this.pelvisGroup.position.y, 0.8, 14, animDt);
      this.pelvisGroup.rotation.x = THREE.MathUtils.damp(this.pelvisGroup.rotation.x, 0.04, 12, animDt);
      this.leftLegPivot.position.y = THREE.MathUtils.damp(this.leftLegPivot.position.y, 0.72, 14, animDt);
      this.rightLegPivot.position.y = THREE.MathUtils.damp(this.rightLegPivot.position.y, 0.72, 14, animDt);
      this.leftLegPivot.rotation.x = THREE.MathUtils.damp(this.leftLegPivot.rotation.x, -1.25, 14, animDt);
      this.rightLegPivot.rotation.x = THREE.MathUtils.damp(this.rightLegPivot.rotation.x, -1.25, 14, animDt);
      this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, -0.82, 14, animDt);
      this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -0.82, 14, animDt);
      this.leftArmPivot.rotation.z = THREE.MathUtils.damp(this.leftArmPivot.rotation.z, -0.1, 12, animDt);
      this.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.rightArmPivot.rotation.z, 0.1, 12, animDt);
      return;
    }

    const hasMoved = this.lastStepDistance > 0.0001;
    const moving =
      hasMoved &&
      (this.activity === 'moving' ||
        this.activity === 'carrying' ||
        (this.activity === 'pushing' && this.targetPos !== null));

    if (this.activity !== 'resting') {
      this.leftLegPivot.position.y = THREE.MathUtils.damp(this.leftLegPivot.position.y, 0.85, 14, animDt);
      this.rightLegPivot.position.y = THREE.MathUtils.damp(this.rightLegPivot.position.y, 0.85, 14, animDt);
    }

    if (moving) {
      // Footstep-to-speed sync: stride phase advances strictly with horizontal distance moved
      this.walkPhase += this.lastStepDistance * 3.2;
      const swing = Math.sin(this.walkPhase) * 0.72;
      const bounce = Math.abs(Math.cos(this.walkPhase)) * 0.055;

      this.pelvisGroup.position.y = THREE.MathUtils.damp(
        this.pelvisGroup.position.y,
        0.85 + bounce,
        22,
        animDt,
      );
      this.pelvisGroup.rotation.x = THREE.MathUtils.damp(
        this.pelvisGroup.rotation.x,
        isPushingVehicle ? 0.18 : 0.08,
        12,
        animDt,
      );

      this.leftLegPivot.rotation.x = THREE.MathUtils.damp(
        this.leftLegPivot.rotation.x,
        swing,
        24,
        animDt,
      );
      this.rightLegPivot.rotation.x = THREE.MathUtils.damp(
        this.rightLegPivot.rotation.x,
        -swing,
        24,
        animDt,
      );

      if (isPushingVehicle) {
        this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, -0.78, 14, animDt);
        this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -0.78, 14, animDt);
        this.leftArmPivot.rotation.z = THREE.MathUtils.damp(this.leftArmPivot.rotation.z, -0.08, 12, animDt);
        this.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.rightArmPivot.rotation.z, 0.08, 12, animDt);
      } else if (isCarrying) {
        this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, -1.05, 14, animDt);
        this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -1.05, 14, animDt);
        this.leftArmPivot.rotation.z = THREE.MathUtils.damp(this.leftArmPivot.rotation.z, -0.25, 12, animDt);
        this.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.rightArmPivot.rotation.z, 0.25, 12, animDt);
      } else {
        this.leftArmPivot.rotation.x = THREE.MathUtils.damp(
          this.leftArmPivot.rotation.x,
          -swing * 0.85,
          24,
          animDt,
        );
        this.rightArmPivot.rotation.x = THREE.MathUtils.damp(
          this.rightArmPivot.rotation.x,
          swing * 0.85,
          24,
          animDt,
        );
        this.leftArmPivot.rotation.z = THREE.MathUtils.damp(this.leftArmPivot.rotation.z, 0.08, 12, animDt);
        this.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.rightArmPivot.rotation.z, -0.08, 12, animDt);
      }
    } else if (this.activity === 'resting') {
      const relaxBreath = Math.sin(this.animTime * 1.8) * 0.025;
      this.pelvisGroup.position.y = THREE.MathUtils.damp(this.pelvisGroup.position.y, 0.48 + relaxBreath * 0.3, 12, animDt);
      this.pelvisGroup.rotation.x = THREE.MathUtils.damp(this.pelvisGroup.rotation.x, -0.08, 10, animDt);
      this.leftLegPivot.position.y = THREE.MathUtils.damp(this.leftLegPivot.position.y, 0.48, 12, animDt);
      this.rightLegPivot.position.y = THREE.MathUtils.damp(this.rightLegPivot.position.y, 0.48, 12, animDt);
      this.leftLegPivot.rotation.x = THREE.MathUtils.damp(this.leftLegPivot.rotation.x, -1.42, 12, animDt);
      this.rightLegPivot.rotation.x = THREE.MathUtils.damp(this.rightLegPivot.rotation.x, -1.42, 12, animDt);
      this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, -0.42 + relaxBreath, 10, animDt);
      this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -0.42 - relaxBreath, 10, animDt);
      this.leftArmPivot.rotation.z = THREE.MathUtils.damp(this.leftArmPivot.rotation.z, 0.14, 10, animDt);
      this.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.rightArmPivot.rotation.z, -0.14, 10, animDt);
    } else if (this.activity === 'working') {
      const workWave = Math.sin(this.animTime * 14);
      this.pelvisGroup.position.y = THREE.MathUtils.damp(this.pelvisGroup.position.y, 0.82, 14, animDt);
      this.pelvisGroup.rotation.x = THREE.MathUtils.damp(this.pelvisGroup.rotation.x, 0.58, 14, animDt);
      this.leftLegPivot.rotation.x = THREE.MathUtils.damp(this.leftLegPivot.rotation.x, -0.18, 12, animDt);
      this.rightLegPivot.rotation.x = THREE.MathUtils.damp(this.rightLegPivot.rotation.x, 0.18, 12, animDt);
      this.leftArmPivot.rotation.x = THREE.MathUtils.damp(
        this.leftArmPivot.rotation.x,
        -0.75 + workWave * 0.45,
        22,
        animDt,
      );
      this.rightArmPivot.rotation.x = THREE.MathUtils.damp(
        this.rightArmPivot.rotation.x,
        -0.75 - workWave * 0.45,
        22,
        animDt,
      );
    } else {
      const breath = Math.sin(this.animTime * 2.4) * 0.03;
      this.pelvisGroup.position.y = THREE.MathUtils.damp(
        this.pelvisGroup.position.y,
        0.85 + breath * 0.4,
        12,
        animDt,
      );
      this.pelvisGroup.rotation.x = THREE.MathUtils.damp(this.pelvisGroup.rotation.x, 0, 12, animDt);
      this.leftLegPivot.rotation.x = THREE.MathUtils.damp(this.leftLegPivot.rotation.x, 0, 12, animDt);
      this.rightLegPivot.rotation.x = THREE.MathUtils.damp(this.rightLegPivot.rotation.x, 0, 12, animDt);

      if (
        Math.abs(this.leftLegPivot.rotation.x) < 0.015 &&
        Math.abs(this.rightLegPivot.rotation.x) < 0.015
      ) {
        this.walkPhase = 0;
      }

      if (isPushingVehicle) {
        this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, -0.72, 12, animDt);
        this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -0.72, 12, animDt);
      } else if (isCarrying) {
        this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, -1.05, 12, animDt);
        this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -1.05, 12, animDt);
      } else {
        this.leftArmPivot.rotation.x = THREE.MathUtils.damp(this.leftArmPivot.rotation.x, breath, 12, animDt);
        this.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.rightArmPivot.rotation.x, -breath, 12, animDt);
        this.leftArmPivot.rotation.z = THREE.MathUtils.damp(this.leftArmPivot.rotation.z, 0.12, 12, animDt);
        this.rightArmPivot.rotation.z = THREE.MathUtils.damp(this.rightArmPivot.rotation.z, -0.12, 12, animDt);
      }
    }
  }

  public update(delta: number): void {
    if (!this.isOnStrike) {
      this.updateMovement(delta);
    }
    this.updateLimbAnimation(delta, false, false);
  }
}

export interface WorldBridge {
  getNavigationGrid(): NavigationGrid;
  getSeedCount(cropType: CropType): number;
  getPreferredSeedType(): CropType | null;
  consumeSeed(cropType: CropType): boolean;
  tryCheckoutWateringCan(): boolean;
  returnWateringCan(): void;
  consumeFertilizer(): boolean;
  depositCrops(wheat: number, corn: number): void;
  depositCrop(cropType: CropType, amount: number): void;
  grantCropHarvestExperience(cropType: CropType, position: THREE.Vector3): void;
  sellAllAvailableCrops(extraWheat?: number, extraCorn?: number): {
    totalGold: number;
    wheatSold: number;
    cornSold: number;
    eggsSold: number;
    milkSold: number;
  };
  sellCarriedCrops(wheat: number, corn: number): { totalGold: number };
  sellCashProduceExcludingFeed(extraWheat?: number, extraCorn?: number): { totalGold: number };
  findPlotById(id: string | null): FarmPlot | null;
  findRowPlotsForPlot(plot: FarmPlot): FarmPlot[];
  findPenById(id: string | null): LivestockPen | null;
  findFishPondById(id: string | null): FishPond | null;
  findProcessorById(id: string | null): ProcessingPlant | null;
  hasProcessingInputs(recipeId: ProcessingRecipeId): boolean;
  consumeProcessingInputs(recipeId: ProcessingRecipeId): boolean;
  depositProcessedProduct(recipeId: ProcessingRecipeId, amount: number): void;
  consumeLivestockFeed(penType: PenType): 'wheat' | 'corn' | 'straw' | 'freshGrass' | null;
  hasLivestockFeed(penType: PenType): boolean;
  refundLivestockFeedKind(
    kind: 'wheat' | 'corn' | 'straw' | 'freshGrass',
    amount?: number,
  ): void;
  getPastureGatherPoint(): THREE.Vector3;
  depositFreshGrass(amount: number): void;
  consumeFishFeed(): 'special' | 'standard' | null;
  hasFishFeed(): boolean;
  treatFishPond(pond: FishPond): boolean;
  refundFishFeed(amount?: number, feedKind?: 'special' | 'standard'): void;
  stockFishPondFromBarn(
    pond: FishPond,
    maxQty: number,
  ): { species: FishSpecies; count: number; fromBarn: number; bought: number };
  refundFishFry(species: FishSpecies, qty: number): void;
  depositFish(species: FishSpecies, amount: number): void;
  isFishBoatLoadingAtPier(): boolean;
  getFishBoatNeededSpecies(): { pangasius: number; carp: number };
  deliverFishToFishBoat(
    species: FishSpecies,
    count: number,
    pondId: string,
    stockedCount: number,
    survivalPct: number,
  ): void;
  getAquaculturePierPoint(): THREE.Vector3;
  depositOrganicFertilizer(amount: number): void;
  depositLivestockProduct(penType: PenType, amount: number): void;
  findNearestFreeVehicle(fromPos: THREE.Vector3): import('./Vehicle').Vehicle | null;
  findNearestFreeWheelbarrow(fromPos: THREE.Vector3): import('./Vehicle').Vehicle | null;
  findNearestFreeTillerOrTractor(fromPos: THREE.Vector3): import('./Vehicle').Vehicle | null;
  findFreeMotorbike?(fromPos: THREE.Vector3): import('./Vehicle').Motorbike | null;
  isMotorbikeReserved?(bikeId: string, excludeUnitId?: string): boolean;
  onBossMotorbikeStateChange?(): void;
  findNearestEmptyPlot(fromPos: THREE.Vector3, excludePlotId?: string): FarmPlot | null;
  findNearestRipePlot(fromPos: THREE.Vector3, excludePlotId?: string): FarmPlot | null;
  getBarn(): Building;
  getOffice(): Building;
  getCanteen(): Building;
  completeCanteenMeal(farmer: import('./Farmer').Farmer): void;
  getFishWarehouse(): Building;
  getMarket(): Building;
  getLaborCenter(): Building;
  getAgriCenter(): Building;
  getTaxOffice(): Building;
  getTransportCompany(): Building;
  getSupermarket(): Building;
  getSeafoodPlant(): Building;
  getWaterPond(): WaterPond;
  getRestArea(): RestArea;
  getFishRestArea(): RestArea;
  tryCheckoutPondCleanTool(): boolean;
  returnPondCleanTool(): void;
  hasServiceTruckUnloading(): boolean;
  getServiceTruckPosition(): THREE.Vector3 | null;
  assistServiceTruckUnload(speedSeconds?: number): boolean;
  grantFarmerKpiExp(farmer: import('./Farmer').Farmer, amount: number): void;
  recordDriverDeliveryKpi(driver: import('./Farmer').Farmer): void;
  getBuyerToolShortages(): {
    wateringCans: number;
    pondCleanTools: number;
    wheelbarrows: number;
    tillers: number;
    totalCost: number;
  };
  executeBuyerToolRestock(buyer: import('./Farmer').Farmer): {
    boughtItems: number;
    totalCost: number;
  };
  getActiveBuyerProposal(): import('./types').BuyerDailyProposal | null;
  completeBuyerDailyProcurement(
    buyer: import('./Farmer').Farmer,
    proposalId?: string | null,
  ): { orderedItems: number; totalCost: number };
  getGold(): number;
  hasPendingTaxToFile(): boolean;
  completeAccountantTaxFiling(): {
    paid: number;
    saved: number;
    insufficientGold?: boolean;
    required?: number;
  };
  getBlockedSupplyDemands(zone?: ManagerZone): {
    wheatSeeds: number;
    cornSeeds: number;
    carrotSeeds?: number;
    tomatoSeeds?: number;
    potatoSeeds?: number;
    fertilizerBags: number;
    wateringCans: number;
    wheelbarrows: number;
    chickenFeedBags: number;
    fishFeedBags: number;
    specialFishFeedBags?: number;
    strawStored: number;
  };
  getManagerInventorySnapshot(excludeManagerId?: string): {
    wheatSeeds: number;
    cornSeeds: number;
    carrotSeeds?: number;
    tomatoSeeds?: number;
    potatoSeeds?: number;
    fertilizerBags: number;
    wateringCansTotal: number;
    wheelbarrowsTotal: number;
    chickenFeedBags: number;
    fishFeedBags: number;
    specialFishFeedBags?: number;
    strawStored: number;
    pendingWheatSeeds: number;
    pendingCornSeeds: number;
    pendingCarrotSeeds?: number;
    pendingTomatoSeeds?: number;
    pendingPotatoSeeds?: number;
    pendingFertilizerBags: number;
    pendingWateringCans: number;
    pendingWheelbarrows: number;
    pendingChickenFeedBags: number;
    pendingFishFeedBags: number;
    pendingSpecialFishFeedBags?: number;
    pendingStrawStored: number;
  };
  getManagerPatrolPoints(zone?: ManagerZone): THREE.Vector3[];
  tryManagerAutoVet(zone?: ManagerZone): number;
  hasActiveFishManager(): boolean;
  getFishManagerPatrolPoints(): THREE.Vector3[];
  findFishFryProposalById(id: string | null): FishFryProposal | null;
  evaluateFishPondForManager(
    pond: FishPond,
    manager: import('./Farmer').Farmer,
  ): 'none' | 'barn_ready' | 'proposal_created' | 'proposal_pending';
  executeFishManagerProposalPickup(
    proposalId: string,
  ): { pond: FishPond; species: FishSpecies; count: number } | null;
  executeFishManagerTaskPickup(
    task: FishManagerTask,
  ): { pond: FishPond; species: FishSpecies; count: number } | null;
  releaseFishPondWaitingForStock(pondId: string): void;
  completeFishManagerPondStock(
    proposalId: string | null,
    pond: FishPond,
    species: FishSpecies,
    count: number,
  ): number;
  executeManagerMarketPurchase(
    order: AgriSupplyOrder,
    wheelbarrows: number,
  ): { boughtItems: number; totalCost: number };
  executeManagerAgriWholesale(
    order: AgriSupplyOrder,
    wheelbarrows: number,
  ): { orderedItems: number; totalCost: number };
  getReserveLimits(): ReserveLimits;
  claimSalesMarketSurplus(maxBatch?: number): Partial<Record<MarketSellItemKey, number>> | null;
  sellSalesBundleAtMarket(bundle: Partial<Record<MarketSellItemKey, number>>, salesUnit: import('./Farmer').Farmer): {
    totalGold: number;
    itemCount: number;
  };
  refundSalesBundleToBarn(bundle: Partial<Record<MarketSellItemKey, number>>): void;
  tryCoordinateSalesContract(salesUnit: import('./Farmer').Farmer): {
    status: 'none' | 'waiting' | 'coordinating' | 'dispatched';
    contractCode?: string;
  };
  runWholesaleProactiveMarketing?(salesUnit?: import('./Farmer').Farmer): boolean;
  getRetailAvailableTotal?(): number;
  completeSalesSeafoodNegotiation(salesUnit: import('./Farmer').Farmer): {
    status: 'signed' | 'failed';
    contractCode?: string;
  };
  getVipMarketingPoints(): THREE.Vector3[];
  generateVipContract(salesUnit: import('./Farmer').Farmer): void;
  isVipContractPrioritized(contractId: string | null): boolean;
  refundSeed(cropType: CropType): void;
  refundFertilizer(amount?: number): void;
  refundLivestockFeed(penType: PenType, amount?: number): void;
  refundProcessingInputs(recipeId: ProcessingRecipeId): void;
  onLeavingFarmerArrived(farmer: import('./Farmer').Farmer): void;
  getBarnStockForTruckItem(item: TruckCargoKey): number;
  consumeBarnStockForTruck(item: TruckCargoKey, qty: number): number;
  refundBarnStockFromTruck(item: TruckCargoKey, qty: number): void;
  findTruckById(id: string | null): import('./Vehicle').Truck | null;
  onTruckArrivedAtLoadingBay(truck: import('./Vehicle').Truck): void;
  onTruckArrivedAtSupermarket(truck: import('./Vehicle').Truck): void;
  onTruckArrivedAtVipDeliveryBay(truck: import('./Vehicle').Truck): void;
  resumeSavedTruckDrive(truck: import('./Vehicle').Truck): void;
  hasWaitingContractForTruck?(truck: import('./Vehicle').Truck): boolean;
  hasActiveAccountant(): boolean;
  getSeasonHarvestYieldMultiplier?(): number;
  getVehicleSpeedMultiplier?(): number;
  hasTech?(techId: TechId): boolean;
  isAutoSprinklerUnlocked?(): boolean;
  applySuperYieldBonus?(qty: number): number;
  openShop(shop: ServiceModalType): void;
  openPlannedPlotModal(plotId: string): void;
  openLivestockLotModal(lotId: string): void;
  openFishPondModal(pondId: string): void;
  spawnFloatingText(worldPos: THREE.Vector3, text: string, tone: FloatingTextTone): void;
  playSound(sound: 'plant' | 'harvest' | 'coin' | 'warn' | 'till' | 'hoe'): void;
}
