import * as THREE from 'three';
import {
  BARN_LOADING_BAY,
  EAST_TOWN_BAYS,
  getEastTownExitRotationY,
  getLoadingBayExitRotationY,
} from './EastTownLayout';
import { Building } from './Building';
import { FarmPlot } from './FarmPlot';
import { FishPond } from './FishPond';
import { LivestockPen } from './LivestockPen';
import { MAX_WORKERS_PER_PLANT, ProcessingPlant } from './ProcessingPlant';
import {
  AgriSupplyOrder,
  CROP_CONFIG,
  CropType,
  DRIVER_CANTEEN_EAT_DURATION,
  DRIVER_MAX_CONSECUTIVE_TRIPS,
  FISH_CONFIG,
  FISH_POND_REQUIRED_LEVEL,
  FishManagerTask,
  FishSpecies,
  getWholesalePrice,
  getProfessionEffectMultiplier,
  getUnitNextLevelXp,
  getUnitXpForLevel,
  getSalesLevel,
  getSalesNegotiationBonus,
  isLeveledProfession,
  isSalesProfession,
  LIVESTOCK_CONFIG,
  MANAGER_ZONE_LABELS,
  ManagerZone,
  MarketSellItemKey,
  MAX_UNIT_LEVEL,
  MOTORBIKE_AUTO_DISTANCE_THRESHOLD,
  MOTORBIKE_SPEED,
  PenType,
  PROCESSING_RECIPES,
  ProcessingRecipeId,
  PROFESSION_CONFIG,
  ProfessionType,
  REST_DURATION,
  SavedLeavingFarmerData,
  SUPPLY_PRICES,
  TOTAL_FISH_POND_LOTS,
  TRUCK_CARGO_ITEMS,
  TruckCargoKey,
  UNIT_LEVELUP_WAGE_STEP,
} from './types';
import { OverheadIconKind, OverheadLabelTone, Unit, WorldBridge } from './Unit';
import { Motorbike, Truck, Vehicle } from './Vehicle';

const PLOT_ARRIVAL_THRESHOLD = 0.6;

export type FarmerTaskState =
  | 'idle'
  | 'movingToGround'
  | 'movingToVehicle'
  | 'goingToMarket'
  | 'fetchingMarketCargo'
  | 'haulingToMarket'
  | 'movingToDesk'
  | 'workingAtDesk'
  | 'movingToTaxOffice'
  | 'filingTax'
  | 'movingToTractorPlow'
  | 'tractorPlowing'
  | 'fetchingTiller'
  | 'waitingTiller'
  | 'movingToTill'
  | 'tilling'
  | 'movingToHoe'
  | 'hoeing'
  | 'returningTiller'
  | 'fetchingSeed'
  | 'waitingSeed'
  | 'movingToPlant'
  | 'planting'
  | 'fetchingCan'
  | 'waitingCan'
  | 'movingToPond'
  | 'scoopingWater'
  | 'movingToWater'
  | 'watering'
  | 'fetchingFertilizer'
  | 'waitingFertilizer'
  | 'movingToFertilizer'
  | 'fertilizing'
  | 'waitingCare'
  | 'fetchingVehicle'
  | 'waitingVehicle'
  | 'movingToHarvest'
  | 'harvesting'
  | 'deliveringToBarn'
  | 'returningVehicle'
  | 'waitingAnimals'
  | 'fetchingPenFeed'
  | 'waitingPenFeed'
  | 'movingToPasture'
  | 'cuttingGrass'
  | 'returningWithGrass'
  | 'movingToFeedPen'
  | 'feedingPen'
  | 'fetchingPenCan'
  | 'waitingPenCan'
  | 'movingToPondForPen'
  | 'scoopingWaterForPen'
  | 'movingToWaterPen'
  | 'wateringPen'
  | 'fetchingShovel'
  | 'movingToCleanPen'
  | 'cleaningPen'
  | 'deliveringWasteToBarn'
  | 'movingToCollectPen'
  | 'collectingPen'
  | 'deliveringProductToBarn'
  | 'waitingFishPond'
  | 'waitingPondCleanTool'
  | 'fetchingPondCleanTool'
  | 'movingToCleanPond'
  | 'cleaningPond'
  | 'fetchingFishFry'
  | 'waitingFishFry'
  | 'movingToStockPond'
  | 'stockingPond'
  | 'fetchingFishFeed'
  | 'waitingFishFeed'
  | 'movingToFeedPond'
  | 'feedingPond'
  | 'fetchingFishWheelbarrow'
  | 'movingToHarvestPond'
  | 'harvestingPond'
  | 'deliveringFishToBarn'
  | 'deliveringFishToBoat'
  | 'returningFishWheelbarrow'
  | 'fetchingProcInputs'
  | 'waitingProcInputs'
  | 'movingToProcessor'
  | 'operatingProcessor'
  | 'deliveringProcOutput'
  | 'drivingTruck'
  | 'fetchingTruckCargo'
  | 'carryingTruckCargo'
  | 'porterWaiting'
  | 'porterUnloadingServiceTruck'
  | 'movingToCanteen'
  | 'eatingAtCanteen'
  | 'movingToRest'
  | 'resting'
  | 'managerPatrolling'
  | 'managerGoingToMarket'
  | 'managerReturningToBarn'
  | 'managerGoingToAgri'
  | 'buyerPatrolling'
  | 'buyerBuyingTools'
  | 'buyerBuyingProposal'
  | 'fishManagerPatrolling'
  | 'fishManagerBuyingFry'
  | 'fishManagerStockingPond'
  | 'salesMonitoring'
  | 'salesFetchingMarketGoods'
  | 'salesSellingAtMarket'
  | 'salesCoordinatingContract'
  | 'salesVipMarketing'
  | 'salesVipReturning'
  | 'salesNegotiatingSeafood'
  | 'driverBoardingTruck'
  | 'driverGoingToRest'
  | 'driverWaitingAtRest'
  | 'dismissingToBarn'
  | 'dismissingToLaborCenter';

function createIdleBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 72;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(20, 29, 23, 0.9)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 148, 60, 18);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#38bdf8';
  ctx.stroke();

  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('? Rảnh', 80, 38);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRestBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 176;
  canvas.height = 76;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(24, 34, 24, 0.94)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 164, 64, 18);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('☕ Zzz', 88, 39);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWaitTillerBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 196;
  canvas.height = 76;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(67, 20, 7, 0.94)';
  ctx.beginPath();
  ctx.roundRect(6, 6, 184, 64, 18);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fb923c';
  ctx.stroke();

  ctx.fillStyle = '#fed7aa';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⏳ Máy xới', 98, 39);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLevelBadgeTexture(level: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 216;
  canvas.height = 68;
  const ctx = canvas.getContext('2d')!;

  const palette: Record<number, { bg: string; border: string; text: string }> = {
    1: { bg: 'rgba(15, 23, 42, 0.9)', border: '#94a3b8', text: '#e2e8f0' },
    2: { bg: 'rgba(6, 78, 59, 0.94)', border: '#34d399', text: '#a7f3d0' },
    3: { bg: 'rgba(12, 74, 110, 0.95)', border: '#38bdf8', text: '#bae6fd' },
    4: { bg: 'rgba(88, 28, 135, 0.95)', border: '#c084fc', text: '#f3e8ff' },
    5: { bg: 'rgba(120, 53, 15, 0.97)', border: '#facc15', text: '#fef08a' },
  };
  const colors = palette[Math.max(1, Math.min(5, level))] ?? palette[1];

  ctx.fillStyle = colors.bg;
  ctx.beginPath();
  ctx.roundRect(6, 6, 204, 56, 14);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors.border;
  ctx.stroke();

  const stars = '★'.repeat(Math.max(1, Math.min(5, level)));
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${stars}`, 108, 24);

  ctx.fillStyle = colors.text;
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(`Lv.${level}`, 108, 46);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Farmer - Agricultural & Livestock worker with realistic State Machines:
 * - Crop Farming: Step 0 Till (5s Tiller or 15s Hoe) -> Step 1 Barn (seed) -> Plot -> Step 2 Water -> Step 3 Fertilizer -> Step 4 Harvest (Wheelbarrow) -> Park -> Rest (60s) -> Auto-resume
 * - Livestock Care: Barn (feed) -> Pen -> Pond -> Pen -> Barn (shovel) -> Clean Pen -> Barn (+1 Organic Fertilizer) -> Collect Eggs/Milk -> Barn
 */
export class Farmer extends Unit {
  public taskState: FarmerTaskState = 'idle';
  public assignedPlot: string | null = null;
  public assignedPlotId: string | null = null;
  public assignedPenId: string | null = null;
  public assignedProcessorId: string | null = null;
  public assignedFishPondId: string | null = null;
  public assignedCropType: CropType = 'wheat';

  public carryingCrop: CropType | null = null;
  public carryingCropAmount = 0;
  public attachedVehicle: Vehicle | null = null;
  public reservedMotorbike: Motorbike | null = null;

  public hasWateringCan = false;
  public canFilled = false;
  public carryingFertilizer = false;
  public carryingPenFeed = false;
  public carryingPenFeedType: PenType | null = null;
  public carryingPenFeedKind: 'wheat' | 'corn' | 'straw' | 'freshGrass' | null = null;
  public carryingFreshGrass = false;
  public carryingFishFeed = false;
  public carryingFishFeedKind: 'special' | 'standard' | null = null;
  public carryingFishSpecies: FishSpecies | null = null;
  public carryingFishCount = 0;
  public carryingFishStockedCount = 0;
  public carryingFishSurvivalPct = 0;
  public holdingPondCleanTool = false;
  public carryingFrySpecies: FishSpecies | null = null;
  public carryingFryCount = 0;
  public carryingSeedCrop: CropType | null = null;
  public holdingShovel = false;
  public holdingHoe = false;
  public carryingWaste = false;
  public carryingEggs = 0;
  public carryingMilk = 0;
  public carryingProcInput: ProcessingRecipeId | null = null;
  public carryingProcOutput: ProcessingRecipeId | null = null;
  public targetLoadingTruckId: string | null = null;
  public carryingTruckLoad: { item: TruckCargoKey; qty: number } | null = null;
  private claimedLoadBatch: { item: TruckCargoKey; qty: number } | null = null;

  private workTimer = 0;
  private tillPulseTimer = 0;
  private tillAnimTime = 0;
  private tillerWaitTimer = 0;
  private restTimer = 0;
  private restAnimTime = 0;
  private retryTimer = 0;
  private warnCooldown = 0;
  private idleStationTimer = 1.0;
  private tractorTargetPlotIds: string[] = [];
  private truckDriveDest: THREE.Vector3 | null = null;
  private truckDriveKind: 'loading_bay' | 'supermarket' | 'delivery_bay' | 'park' | 'road' | null =
    null;
  private truckDriveStopDist = 1.15;

  public managerZone: ManagerZone = 'crops';
  public managerPatrolIdx = 0;
  public managerPendingOrder: AgriSupplyOrder | null = null;
  public managerPendingWheelbarrows = 0;
  private managerPauseTimer = 0;
  private managerScanTimer = 1.6;
  private managerCarriedQty = 0;

  public fishManagerTaskQueue: FishManagerTask[] = [];
  public fishManagerPatrolIdx = 0;
  private fishManagerPauseTimer = 0.8;
  private fishManagerScanTimer = 1.0;

  public salesCarryBundle: Partial<Record<MarketSellItemKey, number>> | null = null;
  public salesActiveContractId: string | null = null;
  public totalSalesRevenue = 0;
  public salesCommissionAccrued = 0;
  public get salesLevel(): 1 | 2 | 3 | 4 | 5 {
    return getSalesLevel(this.totalSalesRevenue);
  }
  public get salesNegotiationBonusPct(): number {
    return getSalesNegotiationBonus(this.salesLevel);
  }
  private salesScanTimer = 1.4;
  private salesWaitTimer = 0;
  public salesVipMarketingRemaining = 0;
  private salesVipMarketingStops: THREE.Vector3[] = [];
  private salesVipMarketingStopIndex = 0;

  public level = 1;
  public unitXp = 0;
  public unitXpFraction = 0;
  public kpiExpProgress = 0;
  public driverDeliveredTrips = 0;
  public consecutiveTrips = 0;
  public assignedTruckId: string | null = null;
  public driverTaskPhase:
    | 'none'
    | 'boarding_new_truck'
    | 'boarding_for_dispatch'
    | 'parking_for_rest'
    | 'parking_for_eat'
    | 'canteen_after_trips' = 'none';
  private pendingTruckDispatch: {
    truckId: string;
    dest: THREE.Vector3;
    targetKind: 'loading_bay' | 'supermarket' | 'delivery_bay' | 'park' | 'road';
  } | null = null;
  public postHarvestPhase: 'none' | 'canteen' | 'rest' = 'none';
  public buyerPendingProposalId: string | null = null;
  private buyerPatrolIdx = 0;
  private buyerPauseTimer = 0.8;
  private buyerScanTimer = 1.5;
  private porterScanTimer = 0.8;
  public canteenTimer = 0;
  public canteenElapsedTimer = 0;
  private restZoneTarget: 'main' | 'fish' = 'main';
  private readonly baseMovementSpeed: number;

  private carriedWheatMesh: THREE.Group;
  private carriedCornMesh: THREE.Group;
  private wateringCanMesh: THREE.Group;
  private fertilizerBagMesh: THREE.Group;
  private shovelMesh: THREE.Group;
  private hoeMesh: THREE.Group;
  private feedBundleMesh: THREE.Group;
  private freshGrassBundleMesh: THREE.Group;
  private wasteSackMesh: THREE.Group;
  private eggBasketMesh: THREE.Group;
  private milkBucketMesh: THREE.Group;
  private flourBagMesh: THREE.Group;
  private breadTrayMesh: THREE.Group;
  private cheeseWheelMesh: THREE.Group;
  private carryingCrateMesh: THREE.Group;
  private fishBucketMesh: THREE.Group;
  private idleBadgeSprite: THREE.Sprite;
  private restBadgeSprite: THREE.Sprite;
  private waitTillerBadgeSprite: THREE.Sprite;
  private levelBadgeSprite: THREE.Sprite | null = null;

  constructor(
    id: string,
    position: THREE.Vector3,
    displayName?: string,
    profession: ProfessionType = 'farmer',
    initialLevel = 1,
    initialXp = 0,
    customDailyWage?: number,
  ) {
    const cfg = PROFESSION_CONFIG[profession];
    const baseSpeed =
      profession === 'driver'
        ? 2.6
        : profession === 'manager' || profession === 'fish_manager'
          ? 3.0
          : profession === 'buyer' ||
              profession === 'accountant' ||
              isSalesProfession(profession)
            ? 2.6
            : profession === 'porter'
              ? 2.9
              : 2.8;
    super({
      id,
      role: 'farmer',
      profession,
      name: displayName ?? cfg.label,
      color:
        profession === 'accountant'
          ? 0x334155
          : profession === 'manager'
            ? 0x1e293b
            : profession === 'buyer'
              ? 0x581c87
              : profession === 'wholesale_sales'
                ? 0x1e3a8a
                : profession === 'retail_sales'
                  ? 0x0f172a
                  : 0x1c1e22,
      position,
      speed: baseSpeed,
      dailyWage: customDailyWage ?? cfg.dailyWage,
    });
    this.baseMovementSpeed = baseSpeed;

    if (isLeveledProfession(profession)) {
      this.level = Math.max(1, Math.min(MAX_UNIT_LEVEL, Math.floor(initialLevel)));
      this.unitXp = Math.max(getUnitXpForLevel(this.level), Math.floor(initialXp));
    }
    this.refreshProfessionEffects();

    this.carriedWheatMesh = this.createCarriedWheatBundle();
    this.carriedCornMesh = this.createCarriedCornBundle();
    this.carriedWheatMesh.visible = false;
    this.carriedCornMesh.visible = false;
    this.pelvisGroup.add(this.carriedWheatMesh, this.carriedCornMesh);

    this.wateringCanMesh = this.createWateringCanMesh();
    this.wateringCanMesh.visible = false;
    this.rightArmPivot.add(this.wateringCanMesh);

    this.fertilizerBagMesh = this.createFertilizerBagMesh();
    this.fertilizerBagMesh.visible = false;
    this.pelvisGroup.add(this.fertilizerBagMesh);

    this.shovelMesh = this.createShovelMesh();
    this.shovelMesh.visible = false;
    this.rightArmPivot.add(this.shovelMesh);

    this.hoeMesh = this.createHoeMesh();
    this.hoeMesh.visible = false;
    this.rightArmPivot.add(this.hoeMesh);

    this.feedBundleMesh = this.createFeedBundleMesh();
    this.feedBundleMesh.visible = false;
    this.pelvisGroup.add(this.feedBundleMesh);

    this.freshGrassBundleMesh = this.createFreshGrassBundleMesh();
    this.freshGrassBundleMesh.visible = false;
    this.pelvisGroup.add(this.freshGrassBundleMesh);

    this.wasteSackMesh = this.createWasteSackMesh();
    this.wasteSackMesh.visible = false;
    this.pelvisGroup.add(this.wasteSackMesh);

    this.eggBasketMesh = this.createEggBasketMesh();
    this.eggBasketMesh.visible = false;
    this.pelvisGroup.add(this.eggBasketMesh);

    this.milkBucketMesh = this.createMilkBucketMesh();
    this.milkBucketMesh.visible = false;
    this.pelvisGroup.add(this.milkBucketMesh);

    this.flourBagMesh = this.createFlourBagMesh();
    this.flourBagMesh.visible = false;
    this.pelvisGroup.add(this.flourBagMesh);

    this.breadTrayMesh = this.createBreadTrayMesh();
    this.breadTrayMesh.visible = false;
    this.pelvisGroup.add(this.breadTrayMesh);

    this.cheeseWheelMesh = this.createCheeseWheelMesh();
    this.cheeseWheelMesh.visible = false;
    this.pelvisGroup.add(this.cheeseWheelMesh);

    this.carryingCrateMesh = this.createCarryingCrateMesh();
    this.carryingCrateMesh.visible = false;
    this.pelvisGroup.add(this.carryingCrateMesh);

    this.fishBucketMesh = this.createFishBucketMesh();
    this.fishBucketMesh.visible = false;
    this.pelvisGroup.add(this.fishBucketMesh);

    this.idleBadgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createIdleBadgeTexture(),
        transparent: true,
        depthTest: false,
      }),
    );
    this.idleBadgeSprite.scale.set(1.35, 0.62, 1);
    this.idleBadgeSprite.position.set(0, 2.7, 0);
    this.idleBadgeSprite.visible = false;
    this.group.add(this.idleBadgeSprite);

    this.restBadgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createRestBadgeTexture(),
        transparent: true,
        depthTest: false,
      }),
    );
    this.restBadgeSprite.scale.set(1.45, 0.64, 1);
    this.restBadgeSprite.position.set(0, 2.38, 0);
    this.restBadgeSprite.visible = false;
    this.group.add(this.restBadgeSprite);

    this.waitTillerBadgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createWaitTillerBadgeTexture(),
        transparent: true,
        depthTest: false,
      }),
    );
    this.waitTillerBadgeSprite.scale.set(1.6, 0.64, 1);
    this.waitTillerBadgeSprite.position.set(0, 2.72, 0);
    this.waitTillerBadgeSprite.visible = false;
    this.group.add(this.waitTillerBadgeSprite);

    if (isLeveledProfession(profession)) {
      this.levelBadgeSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createLevelBadgeTexture(this.level),
          transparent: true,
          depthTest: false,
        }),
      );
      this.levelBadgeSprite.scale.set(1.55, 0.52, 1);
      this.levelBadgeSprite.position.set(0, 3.28, 0);
      this.levelBadgeSprite.visible = false;
      this.group.add(this.levelBadgeSprite);
    }
  }

  public getWorkSpeedMultiplier(): number {
    return getProfessionEffectMultiplier(this.profession, this.level);
  }

  private refreshProfessionEffects(): void {
    this.speed = this.baseMovementSpeed * getProfessionEffectMultiplier(this.profession, this.level);
  }

  public refreshLevelBadge(): void {
    if (!this.levelBadgeSprite) return;
    const mat = this.levelBadgeSprite.material as THREE.SpriteMaterial;
    mat.map?.dispose();
    mat.map = createLevelBadgeTexture(this.level);
    mat.needsUpdate = true;
  }

  public grantWorkKpiExp(expAmount: number, world?: WorldBridge): void {
    if (this.profession !== 'farmer' || expAmount <= 0) return;
    if (world) {
      world.grantFarmerKpiExp(this, expAmount);
    } else {
      this.kpiExpProgress += expAmount;
    }
  }

  public gainWorkXp(amount: number, world?: WorldBridge): boolean {
    if (!this.profession || amount <= 0) return false;
    if (this.level >= MAX_UNIT_LEVEL) return false;

    const expMult = world?.hasTech?.('mech_exec_training') ? 1.15 : 1;
    this.unitXpFraction += amount * expMult;
    const wholeXp = Math.floor(this.unitXpFraction);
    if (wholeXp <= 0) return false;
    this.unitXpFraction -= wholeXp;

    this.unitXp += wholeXp;
    let leveledUp = false;
    while (this.level < MAX_UNIT_LEVEL) {
      const nextReq = getUnitNextLevelXp(this.level);
      if (nextReq === null || this.unitXp < nextReq) break;
      this.level += 1;
      this.dailyWage = Math.round(this.dailyWage * (1 + UNIT_LEVELUP_WAGE_STEP));
      leveledUp = true;
    }

    if (leveledUp) {
      this.refreshProfessionEffects();
      this.refreshLevelBadge();
      if (world) {
        const pct = Math.round(this.getWorkSpeedMultiplier() * 100);
        world.playSound('coin');
        world.spawnFloatingText(
          this.getHeadWorldPosition().add(new THREE.Vector3(0, 0.7, 0)),
          `★ ${this.name} thăng cấp Lv.${this.level}! (${pct}% hiệu suất · Lương ${this.dailyWage}V/ngày)`,
          'gold',
        );
      }
    }
    return leveledUp;
  }

  private createCarriedWheatBundle(): THREE.Group {
    const bundle = new THREE.Group();
    bundle.position.set(0, 0.56, 0.42);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.72 });
    const tieMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 });

    const sheaf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.62, 8), goldMat);
    sheaf.rotation.z = Math.PI / 2;
    sheaf.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.07, 8), tieMat);
    band.rotation.z = Math.PI / 2;
    bundle.add(sheaf, band);
    return bundle;
  }

  private createCarriedCornBundle(): THREE.Group {
    const bundle = new THREE.Group();
    bundle.position.set(0, 0.56, 0.42);
    const cobMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const huskMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.85 });

    [-0.1, 0.1].forEach((oz) => {
      const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.42, 7), cobMat);
      cob.rotation.z = Math.PI / 2;
      cob.position.z = oz;
      cob.castShadow = true;
      bundle.add(cob);
    });
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 6), huskMat);
    leaf.rotation.z = -Math.PI / 2;
    leaf.position.x = -0.22;
    bundle.add(leaf);
    return bundle;
  }

  private createWateringCanMesh(): THREE.Group {
    const can = new THREE.Group();
    can.position.set(0, -0.58, 0.16);
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.45 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.25, metalness: 0.6 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.28, 10), metalMat);
    body.castShadow = true;
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.26, 7), metalMat);
    spout.position.set(0, 0.06, 0.2);
    spout.rotation.x = Math.PI / 3;
    const rose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.06, 8), rimMat);
    rose.position.set(0, 0.14, 0.31);
    rose.rotation.x = Math.PI / 3;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 12, Math.PI), metalMat);
    handle.position.set(0, 0.12, -0.02);
    handle.rotation.y = Math.PI / 2;
    can.add(body, spout, rose, handle);
    return can;
  }

  private createFertilizerBagMesh(): THREE.Group {
    const bag = new THREE.Group();
    bag.position.set(0, 0.56, 0.36);
    const sackMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.92 });
    const labelMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.78 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.22), sackMat);
    body.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.14, 0.23), labelMat);
    bag.add(body, stripe);
    return bag;
  }

  private createShovelMesh(): THREE.Group {
    const shovel = new THREE.Group();
    shovel.position.set(0, -0.52, 0.18);
    shovel.rotation.x = Math.PI / 4;
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.7 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.9, 6), handleMat);
    shaft.castShadow = true;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.04), bladeMat);
    blade.position.y = -0.52;
    blade.castShadow = true;
    shovel.add(shaft, blade);
    return shovel;
  }

  private createHoeMesh(): THREE.Group {
    const hoe = new THREE.Group();
    hoe.position.set(0, -0.52, 0.18);
    hoe.rotation.x = Math.PI / 4;
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.72 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.96, 6), handleMat);
    shaft.castShadow = true;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.22), bladeMat);
    blade.position.set(0, -0.48, 0.1);
    blade.castShadow = true;
    hoe.add(shaft, blade);
    return hoe;
  }

  private createFeedBundleMesh(): THREE.Group {
    const feed = new THREE.Group();
    feed.position.set(0, 0.56, 0.38);
    const mat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.88 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.3), mat);
    box.castShadow = true;
    feed.add(box);
    return feed;
  }

  private createFreshGrassBundleMesh(): THREE.Group {
    const grass = new THREE.Group();
    grass.position.set(0, 0.56, 0.4);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.82 });
    const tieMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const sheaf = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.62, 8), grassMat);
    sheaf.rotation.z = Math.PI / 2;
    sheaf.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.06, 8), tieMat);
    band.rotation.z = Math.PI / 2;
    grass.add(sheaf, band);
    return grass;
  }

  private createWasteSackMesh(): THREE.Group {
    const sack = new THREE.Group();
    sack.position.set(0, 0.54, 0.36);
    const mat = new THREE.MeshStandardMaterial({ color: 0x573b24, roughness: 0.95 });
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mat);
    body.castShadow = true;
    sack.add(body);
    return sack;
  }

  private createEggBasketMesh(): THREE.Group {
    const g = new THREE.Group();
    g.position.set(0, 0.54, 0.38);
    const basketMat = new THREE.MeshStandardMaterial({ color: 0xb68649, roughness: 0.88 });
    const eggMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.2, 8), basketMat);
    basket.castShadow = true;
    g.add(basket);
    [-0.07, 0.07].forEach((ox) => {
      const egg = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 7), eggMat);
      egg.position.set(ox, 0.11, 0);
      g.add(egg);
    });
    return g;
  }

  private createMilkBucketMesh(): THREE.Group {
    const g = new THREE.Group();
    g.position.set(0, 0.54, 0.38);
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.72 });
    const lidMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 });
    const churn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.38, 10), metalMat);
    churn.castShadow = true;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 10), lidMat);
    lid.position.y = 0.21;
    g.add(churn, lid);
    return g;
  }

  private createFlourBagMesh(): THREE.Group {
    const g = new THREE.Group();
    g.position.set(0, 0.56, 0.38);
    const sackMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
    const tieMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.78 });
    const sack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.24), sackMat);
    sack.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.25), tieMat);
    g.add(sack, band);
    return g;
  }

  private createBreadTrayMesh(): THREE.Group {
    const g = new THREE.Group();
    g.position.set(0, 0.56, 0.42);
    const trayMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
    const breadMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), trayMat);
    tray.castShadow = true;
    g.add(tray);
    [-0.12, 0.12].forEach((ox) => {
      const loaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.14, 4, 6), breadMat);
      loaf.rotation.x = Math.PI / 2;
      loaf.position.set(ox, 0.09, 0);
      loaf.castShadow = true;
      g.add(loaf);
    });
    return g;
  }

  private createCheeseWheelMesh(): THREE.Group {
    const g = new THREE.Group();
    g.position.set(0, 0.56, 0.4);
    const waxMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12), waxMat);
    wheel.castShadow = true;
    g.add(wheel);
    return g;
  }

  private createFishBucketMesh(): THREE.Group {
    const g = new THREE.Group();
    g.position.set(0, 0.56, 0.42);
    const tubMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
    const fishMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.25 });
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.28, 10), tubMat);
    tub.castShadow = true;
    const fish = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), fishMat);
    fish.scale.set(0.7, 0.6, 1.8);
    fish.position.set(0, 0.14, 0.04);
    fish.rotation.x = -0.35;
    g.add(tub, fish);
    return g;
  }

  private createCarryingCrateMesh(): THREE.Group {
    const g = new THREE.Group();
    g.position.set(0, 0.56, 0.42);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.36), woodMat);
    crate.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.38), strapMat);
    g.add(crate, band);
    return g;
  }

  private syncPropsVisibility(): void {
    const freeHands = !this.attachedVehicle;
    const showCrop = freeHands && this.carryingCrop !== null;
    const showProcWheat = freeHands && this.carryingProcInput === 'flour';
    const showProcFlour =
      freeHands && (this.carryingProcInput === 'bread' || this.carryingProcOutput === 'flour');
    const showProcMilk = freeHands && this.carryingProcInput === 'cheese';
    const showProcBread = freeHands && this.carryingProcOutput === 'bread';
    const showProcCheese = freeHands && this.carryingProcOutput === 'cheese';

    this.carriedWheatMesh.visible = (showCrop && this.carryingCrop === 'wheat') || showProcWheat;
    this.carriedCornMesh.visible = showCrop && this.carryingCrop === 'corn';
    this.wateringCanMesh.visible =
      freeHands && this.hasWateringCan && !this.holdingShovel && !this.holdingHoe;
    this.fertilizerBagMesh.visible = freeHands && this.carryingFertilizer;
    this.shovelMesh.visible = freeHands && this.holdingShovel;
    this.hoeMesh.visible = freeHands && this.holdingHoe && !this.holdingShovel;
    this.feedBundleMesh.visible =
      freeHands && ((this.carryingPenFeed && !this.carryingFreshGrass) || this.carryingFishFeed);
    this.freshGrassBundleMesh.visible = freeHands && this.carryingFreshGrass;
    this.wasteSackMesh.visible = freeHands && this.carryingWaste;
    this.eggBasketMesh.visible = freeHands && this.carryingEggs > 0;
    this.milkBucketMesh.visible = (freeHands && this.carryingMilk > 0) || showProcMilk;
    this.flourBagMesh.visible = showProcFlour;
    this.breadTrayMesh.visible = showProcBread;
    this.cheeseWheelMesh.visible = showProcCheese;
    this.fishBucketMesh.visible =
      freeHands && (this.carryingFishCount > 0 || this.carryingFryCount > 0);
    this.carryingCrateMesh.visible =
      freeHands &&
      (this.carryingTruckLoad !== null ||
        this.taskState === 'managerReturningToBarn' ||
        (this.hasSalesCarryBundle() && this.taskState !== 'salesFetchingMarketGoods'));
    this.restBadgeSprite.visible = false;
    this.waitTillerBadgeSprite.visible = false;
    this.idleBadgeSprite.visible = false;
  }

  private hasSalesCarryBundle(): boolean {
    if (!this.salesCarryBundle) return false;
    return Object.values(this.salesCarryBundle).some((v) => (v ?? 0) > 0);
  }

  private getOverheadIconAndTone(): {
    iconKind: OverheadIconKind;
    tone: OverheadLabelTone;
  } {
    if (this.isOnStrike) {
      return { iconKind: 'alert', tone: 'strike' };
    }
    if (this.taskState === 'salesVipMarketing' || this.taskState === 'salesVipReturning') {
      return { iconKind: 'vip', tone: 'normal' };
    }
    if (this.taskState === 'eatingAtCanteen' || this.taskState === 'movingToCanteen') {
      return { iconKind: 'food', tone: 'rest' };
    }
    if (
      this.taskState === 'resting' ||
      this.taskState === 'movingToRest' ||
      this.taskState === 'driverGoingToRest' ||
      this.taskState === 'driverWaitingAtRest'
    ) {
      return { iconKind: 'zzz', tone: 'rest' };
    }
    if (
      this.taskState === 'waitingSeed' ||
      this.taskState === 'waitingFertilizer' ||
      this.taskState === 'waitingPenFeed' ||
      this.taskState === 'waitingFishFeed' ||
      this.taskState === 'waitingFishFry' ||
      this.taskState === 'waitingProcInputs' ||
      this.taskState === 'waitingCan' ||
      this.taskState === 'waitingPenCan' ||
      this.taskState === 'waitingVehicle'
    ) {
      return { iconKind: 'alert', tone: 'warn' };
    }
    if (
      this.taskState === 'movingToPond' ||
      this.taskState === 'scoopingWater' ||
      this.taskState === 'movingToWater' ||
      this.taskState === 'watering' ||
      this.taskState === 'movingToPondForPen' ||
      this.taskState === 'scoopingWaterForPen' ||
      this.taskState === 'movingToWaterPen' ||
      this.taskState === 'wateringPen' ||
      this.taskState === 'fetchingCan' ||
      this.taskState === 'fetchingPenCan' ||
      this.taskState === 'fetchingFishFry' ||
      this.taskState === 'movingToStockPond' ||
      this.taskState === 'stockingPond' ||
      this.taskState === 'fishManagerBuyingFry' ||
      this.taskState === 'fishManagerStockingPond'
    ) {
      return { iconKind: 'water', tone: 'water' };
    }
    if (
      this.taskState === 'tilling' ||
      this.taskState === 'movingToTill' ||
      this.taskState === 'hoeing' ||
      this.taskState === 'movingToHoe' ||
      this.taskState === 'fetchingTiller' ||
      this.taskState === 'waitingTiller' ||
      this.taskState === 'returningTiller' ||
      this.taskState === 'fetchingShovel' ||
      this.taskState === 'movingToCleanPen' ||
      this.taskState === 'cleaningPen' ||
      this.taskState === 'deliveringWasteToBarn' ||
      this.taskState === 'fetchingPondCleanTool' ||
      this.taskState === 'movingToCleanPond' ||
      this.taskState === 'cleaningPond' ||
      this.taskState === 'cuttingGrass' ||
      this.taskState === 'tractorPlowing' ||
      this.taskState === 'movingToTractorPlow'
    ) {
      return {
        iconKind: 'shovel',
        tone: this.taskState === 'waitingTiller' ? 'warn' : 'normal',
      };
    }
    return { iconKind: 'none', tone: 'normal' };
  }

  public get isBusyEating(): boolean {
    return this.taskState === 'eatingAtCanteen';
  }

  public get isUnavailableForDispatch(): boolean {
    return (
      this.isBusyEating ||
      (this.profession === 'driver' &&
        (this.taskState === 'movingToRest' || this.taskState === 'resting'))
    );
  }

  private rejectIfBusyEating(_world?: WorldBridge): boolean {
    return this.isUnavailableForDispatch;
  }

  public getRestTimer(): number {
    return Math.max(0, this.restTimer);
  }

  private exitRestState(world?: WorldBridge): void {
    if (world) {
      const seatMain = world.getRestArea().releaseSeat(this.id);
      const seatFish = world.getFishRestArea().releaseSeat(this.id);
      world.getCanteen().releaseCanteenSeat(this.id);
      const seat = seatFish ?? seatMain;
      if (seat && (this.taskState === 'resting' || this.taskState === 'driverWaitingAtRest')) {
        this.group.position.set(seat.approachPoint.x, 0, seat.approachPoint.z);
      } else if (this.taskState === 'eatingAtCanteen') {
        const canteenPt = world.getCanteen().interactPoint;
        this.group.position.set(canteenPt.x, 0, canteenPt.z);
      }
    }
    this.restTimer = 0;
    this.canteenTimer = 0;
    this.canteenElapsedTimer = 0;
    this.postHarvestPhase = 'none';
    if (this.activity === 'resting') {
      this.activity = 'idle';
    }
  }

  public getCapacity(): number {
    return this.attachedVehicle ? this.attachedVehicle.capacity : 1;
  }

  public getCurrentCarriedCount(): number {
    if (this.attachedVehicle) return this.attachedVehicle.getTotalCargo();
    return this.carryingCrop ? 1 : 0;
  }

  public hasAnyCargo(): boolean {
    return this.getCurrentCarriedCount() > 0;
  }

  public isMotorbikeEligible(): boolean {
    return (
      this.profession === 'manager' ||
      this.profession === 'fish_manager' ||
      this.profession === 'buyer' ||
      this.profession === 'retail_sales' ||
      this.profession === 'wholesale_sales'
    );
  }

  public clearMotorbikeReservation(): void {
    this.reservedMotorbike = null;
  }

  public override cancelAction(): void {
    this.clearMotorbikeReservation();
    super.cancelAction();
  }

  public override setOnStrike(onStrike: boolean): void {
    if (onStrike) {
      this.clearMotorbikeReservation();
    }
    super.setOnStrike(onStrike);
  }

  public attachVehicle(vehicle: Vehicle): void {
    if (this.attachedVehicle && this.attachedVehicle !== vehicle) {
      this.detachVehicle();
    }
    this.clearMotorbikeReservation();
    if (this.carryingCrop && vehicle.canLoad()) {
      vehicle.loadCrop(this.carryingCrop);
      this.carryingCrop = null;
    }
    this.attachedVehicle = vehicle;
    vehicle.driverId = this.id;
    this.setMotorbikeHelmet(vehicle.type === 'motorbike');
    this.syncPropsVisibility();
    vehicle.syncToDriver(this.group.position, this.group.rotation.y, 0);
  }

  public detachVehicle(): void {
    if (!this.attachedVehicle) return;
    this.attachedVehicle.driverId = null;
    this.attachedVehicle = null;
    this.setMotorbikeHelmet(false);
    this.syncPropsVisibility();
  }

  public clearAssignment(world?: WorldBridge): void {
    this.exitRestState(world);
    if (this.assignedPlotId && world) {
      const plot = world.findPlotById(this.assignedPlotId);
      if (plot) {
        plot.setTillingActive(false);
        if (plot.assignedFarmerId === this.id) {
          plot.assignedFarmerId = null;
        }
        if (plot.reservedBy === this.id) {
          plot.reservedBy = null;
        }
      }
    }
    if (this.assignedPenId && world) {
      const pen = world.findPenById(this.assignedPenId);
      if (pen && pen.assignedFarmerId === this.id) {
        pen.assignedFarmerId = null;
      }
    }
    if (this.assignedFishPondId && world) {
      const pond = world.findFishPondById(this.assignedFishPondId);
      if (pond && pond.assignedFarmerId === this.id) {
        pond.assignedFarmerId = null;
      }
    }
    if (this.assignedProcessorId && world) {
      const proc = world.findProcessorById(this.assignedProcessorId);
      if (proc) {
        proc.removeWorker(this.id);
        if (proc.assignedWorkerIds.length === 0) {
          proc.setWorkerWaitingInputs(false);
        }
      }
    }
    if (world) {
      if (this.carryingTruckLoad) {
        world.refundBarnStockFromTruck(this.carryingTruckLoad.item, this.carryingTruckLoad.qty);
        const truck = world.findTruckById(this.targetLoadingTruckId);
        truck?.refundPendingBatch(this.carryingTruckLoad.item, this.carryingTruckLoad.qty);
      } else if (this.claimedLoadBatch) {
        const truck = world.findTruckById(this.targetLoadingTruckId);
        truck?.refundPendingBatch(this.claimedLoadBatch.item, this.claimedLoadBatch.qty);
      }
      if (this.carryingProcInput) {
        world.refundProcessingInputs(this.carryingProcInput);
        this.carryingProcInput = null;
      }
      if (this.carryingPenFeed) {
        if (this.carryingPenFeedKind) {
          world.refundLivestockFeedKind(this.carryingPenFeedKind, 1);
        } else if (this.carryingPenFeedType) {
          world.refundLivestockFeed(this.carryingPenFeedType, 1);
        }
        this.carryingPenFeed = false;
        this.carryingPenFeedKind = null;
        this.carryingPenFeedType = null;
        this.carryingFreshGrass = false;
      }
      if (this.carryingFishFeed) {
        world.refundFishFeed(1, this.carryingFishFeedKind ?? 'standard');
        this.carryingFishFeed = false;
        this.carryingFishFeedKind = null;
      }
      if (this.carryingFryCount > 0 && this.carryingFrySpecies) {
        world.refundFishFry(this.carryingFrySpecies, this.carryingFryCount);
        this.carryingFryCount = 0;
        this.carryingFrySpecies = null;
      }
      if (this.hasSalesCarryBundle() && this.salesCarryBundle) {
        world.refundSalesBundleToBarn(this.salesCarryBundle);
      }
    }
    this.salesCarryBundle = null;
    this.salesActiveContractId = null;
    this.targetLoadingTruckId = null;
    this.carryingTruckLoad = null;
    this.claimedLoadBatch = null;
    this.managerPendingOrder = null;
    this.managerPendingWheelbarrows = 0;
    this.managerCarriedQty = 0;
    if (this.fishManagerTaskQueue.length > 0) {
      for (const task of this.fishManagerTaskQueue) {
        world?.releaseFishPondWaitingForStock(task.pondId);
      }
      this.fishManagerTaskQueue = [];
    }
    this.assignedPlot = null;
    this.assignedPlotId = null;
    this.assignedPenId = null;
    this.assignedFishPondId = null;
    this.assignedProcessorId = null;
    this.pendingTruckDispatch = null;
    this.driverTaskPhase = 'none';
    this.taskState = 'idle';
    if (this.hasWateringCan && world) {
      world.returnWateringCan();
      this.hasWateringCan = false;
      this.canFilled = false;
    }
    if (this.holdingPondCleanTool && world) {
      world.returnPondCleanTool();
      this.holdingPondCleanTool = false;
    }
    this.buyerPendingProposalId = null;
    this.carryingFertilizer = false;
    this.carryingPenFeed = false;
    this.carryingPenFeedType = null;
    this.carryingPenFeedKind = null;
    this.carryingFreshGrass = false;
    this.carryingFishFeed = false;
    this.carryingFishFeedKind = null;
    this.carryingFishSpecies = null;
    this.carryingFishCount = 0;
    this.carryingFishStockedCount = 0;
    this.carryingFishSurvivalPct = 0;
    this.holdingPondCleanTool = false;
    this.carryingFrySpecies = null;
    this.carryingFryCount = 0;
    this.carryingSeedCrop = null;
    this.holdingShovel = false;
    this.holdingHoe = false;
    this.carryingWaste = false;
    this.carryingEggs = 0;
    this.carryingMilk = 0;
    this.carryingProcInput = null;
    this.carryingProcOutput = null;
    this.syncPropsVisibility();
  }

  public isDismissing(): boolean {
    return this.taskState === 'dismissingToBarn' || this.taskState === 'dismissingToLaborCenter';
  }

  private hasHeldItemsForBarn(): boolean {
    return (
      this.hasWateringCan ||
      this.carryingFertilizer ||
      this.carryingCrop !== null ||
      this.carryingPenFeed ||
      this.carryingFreshGrass ||
      this.carryingFishFeed ||
      this.carryingFishCount > 0 ||
      this.carryingFryCount > 0 ||
      this.holdingPondCleanTool ||
      this.holdingShovel ||
      this.holdingHoe ||
      this.carryingWaste ||
      this.carryingEggs > 0 ||
      this.carryingMilk > 0 ||
      this.carryingProcInput !== null ||
      this.carryingProcOutput !== null ||
      this.carryingSeedCrop !== null ||
      this.carryingTruckLoad !== null ||
      this.hasSalesCarryBundle()
    );
  }

  private depositHeldItemsAtBarn(world: WorldBridge): void {
    const barn = world.getBarn();
    let storedAnything = false;

    if (this.hasWateringCan) {
      this.hasWateringCan = false;
      this.canFilled = false;
      world.returnWateringCan();
      storedAnything = true;
    }
    if (this.carryingFertilizer) {
      this.carryingFertilizer = false;
      world.refundFertilizer(1);
      storedAnything = true;
    }
    if (this.carryingCrop === 'wheat') {
      this.carryingCrop = null;
      world.depositCrops(1, 0);
      storedAnything = true;
    } else if (this.carryingCrop === 'corn') {
      this.carryingCrop = null;
      world.depositCrops(0, 1);
      storedAnything = true;
    } else if (this.carryingCrop) {
      world.depositCrop(this.carryingCrop, 1);
      this.carryingCrop = null;
      storedAnything = true;
    }
    if (this.carryingFreshGrass) {
      this.carryingFreshGrass = false;
      this.carryingPenFeed = false;
      this.carryingPenFeedKind = null;
      this.carryingPenFeedType = null;
      world.depositFreshGrass(1);
      storedAnything = true;
    } else if (this.carryingPenFeed) {
      this.carryingPenFeed = false;
      if (this.carryingPenFeedKind) {
        world.refundLivestockFeedKind(this.carryingPenFeedKind, 1);
      } else if (this.carryingPenFeedType) {
        world.refundLivestockFeed(this.carryingPenFeedType, 1);
      }
      this.carryingPenFeedKind = null;
      this.carryingPenFeedType = null;
      storedAnything = true;
    }
    if (this.carryingFishFeed) {
      this.carryingFishFeed = false;
      world.refundFishFeed(1, this.carryingFishFeedKind ?? 'standard');
      this.carryingFishFeedKind = null;
      storedAnything = true;
    }
    if (this.carryingFishCount > 0 && this.carryingFishSpecies) {
      world.depositFish(this.carryingFishSpecies, this.carryingFishCount);
      this.carryingFishCount = 0;
      this.carryingFishStockedCount = 0;
      this.carryingFishSurvivalPct = 0;
      this.carryingFishSpecies = null;
      storedAnything = true;
    }
    if (this.carryingFryCount > 0 && this.carryingFrySpecies) {
      world.refundFishFry(this.carryingFrySpecies, this.carryingFryCount);
      this.carryingFryCount = 0;
      this.carryingFrySpecies = null;
      storedAnything = true;
    }
    if (this.holdingPondCleanTool) {
      this.holdingPondCleanTool = false;
      world.returnPondCleanTool();
      storedAnything = true;
    }
    if (this.holdingShovel) {
      this.holdingShovel = false;
      storedAnything = true;
    }
    if (this.holdingHoe) {
      this.holdingHoe = false;
      storedAnything = true;
    }
    if (this.carryingWaste) {
      this.carryingWaste = false;
      world.depositOrganicFertilizer(1);
      storedAnything = true;
    }
    if (this.carryingEggs > 0) {
      world.depositLivestockProduct('chicken_coop', this.carryingEggs);
      this.carryingEggs = 0;
      storedAnything = true;
    }
    if (this.carryingMilk > 0) {
      world.depositLivestockProduct('cow_barn', this.carryingMilk);
      this.carryingMilk = 0;
      storedAnything = true;
    }
    if (this.carryingProcInput) {
      world.refundProcessingInputs(this.carryingProcInput);
      this.carryingProcInput = null;
      storedAnything = true;
    }
    if (this.carryingProcOutput) {
      world.depositProcessedProduct(this.carryingProcOutput, 1);
      this.carryingProcOutput = null;
      storedAnything = true;
    }
    if (this.carryingSeedCrop) {
      world.refundSeed(this.carryingSeedCrop);
      this.carryingSeedCrop = null;
      storedAnything = true;
    }
    if (this.carryingTruckLoad) {
      world.refundBarnStockFromTruck(this.carryingTruckLoad.item, this.carryingTruckLoad.qty);
      this.carryingTruckLoad = null;
      storedAnything = true;
    }
    if (this.hasSalesCarryBundle() && this.salesCarryBundle) {
      world.refundSalesBundleToBarn(this.salesCarryBundle);
      this.salesCarryBundle = null;
      storedAnything = true;
    }

    if (storedAnything) {
      barn.triggerPulse();
      world.playSound('harvest');
      world.spawnFloatingText(
        barn.group.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `${this.name} đã cất đồ vào Nhà Kho`,
        'farmer',
      );
    }
    this.syncPropsVisibility();
  }

  private walkToLaborCenterAndVanish(world: WorldBridge): void {
    const laborCenter = world.getLaborCenter();
    this.taskState = 'dismissingToLaborCenter';
    this.activity = 'moving';
    this.syncPropsVisibility();
    this.moveToAStar(laborCenter.interactPoint, 0.85, () => {
      world.onLeavingFarmerArrived(this);
    });
  }

  public beginDismissal(world: WorldBridge): void {
    this.setSelected(false);
    this.setOnStrike(false);
    this.cancelAction();
    this.exitRestState(world);
    this.tractorTargetPlotIds = [];

    if (this.assignedPlotId) {
      const plot = world.findPlotById(this.assignedPlotId);
      if (plot) {
        plot.setTillingActive(false);
        if (plot.assignedFarmerId === this.id) plot.assignedFarmerId = null;
        if (plot.reservedBy === this.id) plot.reservedBy = null;
      }
    }
    if (this.assignedPenId) {
      const pen = world.findPenById(this.assignedPenId);
      if (pen && pen.assignedFarmerId === this.id) pen.assignedFarmerId = null;
    }
    if (this.assignedFishPondId) {
      const pond = world.findFishPondById(this.assignedFishPondId);
      if (pond && pond.assignedFarmerId === this.id) pond.assignedFarmerId = null;
    }
    if (this.assignedProcessorId) {
      const proc = world.findProcessorById(this.assignedProcessorId);
      if (proc) {
        proc.removeWorker(this.id);
        if (proc.assignedWorkerIds.length === 0) {
          proc.setWorkerWaitingInputs(false);
        }
      }
    }
    if (this.claimedLoadBatch) {
      const truck = world.findTruckById(this.targetLoadingTruckId);
      truck?.refundPendingBatch(this.claimedLoadBatch.item, this.claimedLoadBatch.qty);
      this.claimedLoadBatch = null;
    }
    if (this.carryingTruckLoad && this.targetLoadingTruckId) {
      const truck = world.findTruckById(this.targetLoadingTruckId);
      truck?.refundPendingBatch(this.carryingTruckLoad.item, this.carryingTruckLoad.qty);
    }
    this.targetLoadingTruckId = null;
    this.assignedPlot = null;
    this.assignedPlotId = null;
    this.assignedPenId = null;
    this.assignedFishPondId = null;
    this.assignedProcessorId = null;

    if (this.attachedVehicle) {
      const vehicle = this.attachedVehicle;
      if (vehicle.type === 'truck') {
        this.detachVehicle();
      } else {
        const cargo = vehicle.unloadAll();
        if (cargo.wheat > 0 || cargo.corn > 0) {
          world.depositCrops(cargo.wheat, cargo.corn);
        }
        for (const crop of ['carrot', 'tomato', 'potato'] as const) {
          if (cargo[crop] > 0) world.depositCrop(crop, cargo[crop]);
        }
        vehicle.parkAtDesignatedSpot();
        this.detachVehicle();
      }
    }

    if (this.hasHeldItemsForBarn()) {
      const barn = world.getBarn();
      this.taskState = 'dismissingToBarn';
      this.activity = 'carrying';
      this.syncPropsVisibility();
      this.moveToAStar(barn.interactPoint, 1.05, () => {
        this.depositHeldItemsAtBarn(world);
        this.walkToLaborCenterAndVanish(world);
      });
    } else {
      this.walkToLaborCenterAndVanish(world);
    }
  }

  public serializeLeaving(): SavedLeavingFarmerData {
    return {
      id: this.id,
      profession: this.profession ?? 'farmer',
      name: this.name,
      x: Number(this.group.position.x.toFixed(3)),
      z: Number(this.group.position.z.toFixed(3)),
      rotationY: Number(this.group.rotation.y.toFixed(3)),
      taskState:
        this.taskState === 'dismissingToBarn' ? 'dismissingToBarn' : 'dismissingToLaborCenter',
      hasWateringCan: this.hasWateringCan,
      canFilled: this.canFilled,
      carryingFertilizer: this.carryingFertilizer,
      carryingCrop: this.carryingCrop,
      carryingPenFeed: this.carryingPenFeed,
      carryingPenFeedType: this.carryingPenFeedType,
      carryingPenFeedKind: this.carryingPenFeedKind,
      carryingFreshGrass: this.carryingFreshGrass,
      carryingFishFeedKind: this.carryingFishFeedKind,
      holdingShovel: this.holdingShovel,
      holdingHoe: this.holdingHoe,
      carryingWaste: this.carryingWaste,
      carryingEggs: this.carryingEggs,
      carryingMilk: this.carryingMilk,
      carryingFishSpecies: this.carryingFishSpecies,
      carryingFishCount: this.carryingFishCount,
      carryingProcInput: this.carryingProcInput,
      carryingProcOutput: this.carryingProcOutput,
      carryingSeedCrop: this.carryingSeedCrop,
      carryingTruckLoad: this.carryingTruckLoad ? { ...this.carryingTruckLoad } : null,
      salesCarryBundle: this.salesCarryBundle ? { ...this.salesCarryBundle } : null,
    };
  }

  public restoreLeavingState(data: SavedLeavingFarmerData, world: WorldBridge): void {
    this.setSelected(false);
    this.setOnStrike(false);
    this.hasWateringCan = Boolean(data.hasWateringCan);
    this.canFilled = Boolean(data.canFilled);
    this.carryingFertilizer = Boolean(data.carryingFertilizer);
    this.carryingCrop = data.carryingCrop ?? null;
    this.carryingPenFeed = Boolean(data.carryingPenFeed);
    this.carryingPenFeedType = data.carryingPenFeedType ?? null;
    this.carryingPenFeedKind = data.carryingPenFeedKind ?? null;
    this.carryingFreshGrass = Boolean(data.carryingFreshGrass);
    this.carryingFishFeedKind = data.carryingFishFeedKind ?? null;
    this.holdingShovel = Boolean(data.holdingShovel);
    this.holdingHoe = Boolean(data.holdingHoe);
    this.carryingWaste = Boolean(data.carryingWaste);
    this.carryingEggs = data.carryingEggs ?? 0;
    this.carryingMilk = data.carryingMilk ?? 0;
    this.carryingFishSpecies = data.carryingFishSpecies ?? null;
    this.carryingFishCount = data.carryingFishCount ?? 0;
    this.carryingProcInput = data.carryingProcInput ?? null;
    this.carryingProcOutput = data.carryingProcOutput ?? null;
    this.carryingSeedCrop = data.carryingSeedCrop ?? null;
    this.carryingTruckLoad = data.carryingTruckLoad ? { ...data.carryingTruckLoad } : null;
    this.salesCarryBundle = data.salesCarryBundle ? { ...data.salesCarryBundle } : null;
    this.syncPropsVisibility();

    if (data.taskState === 'dismissingToBarn' || this.hasHeldItemsForBarn()) {
      const barn = world.getBarn();
      this.taskState = 'dismissingToBarn';
      this.activity = 'carrying';
      this.moveToAStar(barn.interactPoint, 1.05, () => {
        this.depositHeldItemsAtBarn(world);
        this.walkToLaborCenterAndVanish(world);
      });
    } else {
      this.walkToLaborCenterAndVanish(world);
    }
  }

  /**
   * Assign Farmer to manage a specific FarmPlot and CropType
   */
  public assignToPlot(plot: FarmPlot, cropType: CropType, world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    if (plot.locked) {
      world.playSound('warn');
      world.spawnFloatingText(
        plot.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
        'Ô đất chưa thuê / mua!',
        'warn',
      );
      return;
    }
    this.exitRestState(world);
    if (this.assignedPenId) {
      const oldPen = world.findPenById(this.assignedPenId);
      if (oldPen && oldPen.assignedFarmerId === this.id) {
        oldPen.assignedFarmerId = null;
      }
      this.assignedPenId = null;
    }
    if (this.assignedProcessorId) {
      const oldProc = world.findProcessorById(this.assignedProcessorId);
      if (oldProc) {
        oldProc.removeWorker(this.id);
        if (oldProc.assignedWorkerIds.length === 0) {
          oldProc.setWorkerWaitingInputs(false);
        }
      }
      this.assignedProcessorId = null;
    }
    if (this.assignedFishPondId) {
      const oldPond = world.findFishPondById(this.assignedFishPondId);
      if (oldPond && oldPond.assignedFarmerId === this.id) {
        oldPond.assignedFarmerId = null;
      }
      this.assignedFishPondId = null;
    }
    if (this.assignedPlotId && this.assignedPlotId !== plot.id) {
      const oldPlot = world.findPlotById(this.assignedPlotId);
      if (oldPlot) {
        oldPlot.setTillingActive(false);
        if (oldPlot.assignedFarmerId === this.id) {
          oldPlot.assignedFarmerId = null;
        }
      }
    }

    this.cancelAction();
    this.carryingPenFeed = false;
    this.carryingFishFeed = false;
    this.carryingFishSpecies = null;
    this.carryingFishCount = 0;
    this.holdingShovel = false;
    this.holdingHoe = false;
    this.carryingWaste = false;
    this.carryingEggs = 0;
    this.carryingMilk = 0;
    this.carryingProcInput = null;
    this.carryingProcOutput = null;

    this.assignedPlot = plot.id;
    this.assignedPlotId = plot.id;
    this.assignedCropType = cropType;
    plot.assignedFarmerId = this.id;
    plot.assignedCropType = cropType;

    this.advanceAssignedPipeline(plot, world);
  }

  /**
   * Assign Farmer to manage a LivestockPen (Chuồng Gà / Chuồng Bò)
   */
  public assignToPen(pen: LivestockPen, world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    if (pen.progressionLocked) {
      world.playSound('warn');
      world.spawnFloatingText(
        pen.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `${pen.label} mở khóa ở Trang trại Lv.${pen.requiredFarmLevel}!`,
        'warn',
      );
      return;
    }
    if (pen.bankLocked) {
      world.playSound('warn');
      world.spawnFloatingText(
        pen.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `${pen.label} đang bị Ngân Hàng niêm phong!`,
        'warn',
      );
      return;
    }
    this.exitRestState(world);
    if (this.assignedPlotId) {
      const oldPlot = world.findPlotById(this.assignedPlotId);
      if (oldPlot && oldPlot.assignedFarmerId === this.id) {
        oldPlot.assignedFarmerId = null;
      }
      this.assignedPlotId = null;
    }
    if (this.assignedFishPondId) {
      const oldPond = world.findFishPondById(this.assignedFishPondId);
      if (oldPond && oldPond.assignedFarmerId === this.id) {
        oldPond.assignedFarmerId = null;
      }
      this.assignedFishPondId = null;
    }
    if (this.assignedProcessorId) {
      const oldProc = world.findProcessorById(this.assignedProcessorId);
      if (oldProc) {
        oldProc.removeWorker(this.id);
        if (oldProc.assignedWorkerIds.length === 0) {
          oldProc.setWorkerWaitingInputs(false);
        }
      }
      this.assignedProcessorId = null;
    }
    if (this.assignedPenId && this.assignedPenId !== pen.id) {
      const oldPen = world.findPenById(this.assignedPenId);
      if (oldPen && oldPen.assignedFarmerId === this.id) {
        oldPen.assignedFarmerId = null;
      }
    }

    this.cancelAction();
    if (this.attachedVehicle) {
      this.detachVehicle();
    }
    this.carryingFertilizer = false;
    this.carryingCrop = null;
    this.carryingFishFeed = false;
    this.carryingFishSpecies = null;
    this.carryingFishCount = 0;
    this.carryingProcInput = null;
    this.carryingProcOutput = null;

    this.assignedPlot = pen.id;
    this.assignedPenId = pen.id;
    pen.assignedFarmerId = this.id;

    this.advancePenPipeline(pen, world);
  }

  /**
   * Assign Farmer to manage a South FishPond (Ao Nuôi Cá Tra / Cá Chép)
   */
  public assignToFishPond(pond: FishPond, world: WorldBridge): boolean {
    if (this.rejectIfBusyEating(world)) return false;
    if (pond.progressionLocked) {
      world.playSound('warn');
      world.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `Ao Nuôi Cá mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    if (pond.status === 'locked' || !pond.isDug) {
      world.playSound('warn');
      world.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 3.0, 0)),
        pond.status === 'locked' ? 'Lô Ao cá chưa thuê / mua!' : 'Cần Đào Ao Cá trước khi thả cá!',
        'warn',
      );
      return false;
    }
    this.exitRestState(world);
    if (this.assignedPlotId) {
      const oldPlot = world.findPlotById(this.assignedPlotId);
      if (oldPlot && oldPlot.assignedFarmerId === this.id) oldPlot.assignedFarmerId = null;
      this.assignedPlotId = null;
    }
    if (this.assignedPenId) {
      const oldPen = world.findPenById(this.assignedPenId);
      if (oldPen && oldPen.assignedFarmerId === this.id) oldPen.assignedFarmerId = null;
      this.assignedPenId = null;
    }
    if (this.assignedProcessorId) {
      const oldProc = world.findProcessorById(this.assignedProcessorId);
      if (oldProc) oldProc.removeWorker(this.id);
      this.assignedProcessorId = null;
    }
    if (this.assignedFishPondId && this.assignedFishPondId !== pond.id) {
      const oldPond = world.findFishPondById(this.assignedFishPondId);
      if (oldPond && oldPond.assignedFarmerId === this.id) oldPond.assignedFarmerId = null;
    }

    this.cancelAction();
    if (this.attachedVehicle) {
      this.detachVehicle();
    }
    this.carryingFertilizer = false;
    this.carryingCrop = null;
    this.carryingPenFeed = false;
    this.carryingProcInput = null;
    this.carryingProcOutput = null;
    this.holdingShovel = false;
    this.holdingPondCleanTool = false;
    this.carryingFrySpecies = null;
    this.carryingFryCount = 0;

    this.assignedPlot = pond.id;
    this.assignedFishPondId = pond.id;
    pond.assignedFarmerId = this.id;
    this.advanceFishPondPipeline(pond, world);
    return true;
  }

  private advanceFishPondPipeline(pond: FishPond, world: WorldBridge): void {
    if (pond.progressionLocked || pond.status === 'locked' || !pond.isDug) {
      this.carryingFishFeed = false;
      this.holdingPondCleanTool = false;
      this.holdingShovel = false;
      this.taskState = 'waitingFishPond';
      this.activity = 'idle';
      this.syncPropsVisibility();
      return;
    }
    if (this.carryingFishCount > 0) {
      if (world.isFishBoatLoadingAtPier()) {
        this.deliverFishToFishBoat(pond, world);
      } else {
        this.deliverFishToBarn(pond, world);
      }
      return;
    }
    if (pond.waterDirty || pond.pondStage === 'needs_clean') {
      this.startPondCleanStep(pond, world);
      return;
    }
    if (pond.fishCount <= 0) {
      this.startPondStockStep(pond, world);
      return;
    }
    if (pond.needsFeed) {
      this.startFishFeedStep(pond, world);
    } else if (pond.readyToHarvest) {
      const boatNeeded = world.getFishBoatNeededSpecies();
      const canLoadBoat =
        world.isFishBoatLoadingAtPier() &&
        ((boatNeeded[pond.species] ?? 0) > 0 ||
          (boatNeeded.pangasius === 0 && boatNeeded.carp === 0));
      if (canLoadBoat) {
        this.startFishHarvestStep(pond, world);
      } else {
        this.carryingFishFeed = false;
        this.taskState = 'waitingFishPond';
        this.activity = 'idle';
      }
    } else {
      this.carryingFishFeed = false;
      this.taskState = 'waitingFishPond';
      this.activity = 'idle';
    }
    this.syncPropsVisibility();
  }

  private startPondCleanStep(pond: FishPond, world: WorldBridge): void {
    const goCleanPond = () => {
      this.taskState = 'movingToCleanPond';
      this.activity = 'moving';
      this.syncPropsVisibility();
      this.moveToAStar(pond.interactPoint, 1.0, () => {
        const lookDir = new THREE.Vector3().subVectors(pond.center, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (!pond.waterDirty && pond.pondStage !== 'needs_clean') {
          this.holdingShovel = false;
          this.holdingPondCleanTool = false;
          this.advanceFishPondPipeline(pond, world);
          return;
        }
        this.taskState = 'cleaningPond';
        this.activity = 'working';
        this.workTimer = 6.0;
        this.syncPropsVisibility();
      });
    };

    if (this.holdingPondCleanTool) {
      goCleanPond();
      return;
    }

    const fishWarehouse = world.getFishWarehouse();
    this.taskState = 'fetchingPondCleanTool';
    this.activity = 'moving';
    this.syncPropsVisibility();
    this.moveToAStar(fishWarehouse.interactPoint, 1.0, () => {
      if (!world.tryCheckoutPondCleanTool()) {
        this.taskState = 'waitingPondCleanTool';
        this.activity = 'idle';
        this.retryTimer = 1.5;
        if (this.warnCooldown <= 0) {
          this.warnCooldown = 6.0;
          world.playSound('warn');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            'Kho Vùng Nuôi Cá thiếu Dụng cụ vệ sinh ao!',
            'warn',
          );
        }
        return;
      }
      this.holdingShovel = true;
      this.holdingPondCleanTool = true;
      fishWarehouse.triggerPulse();
      this.syncPropsVisibility();
      goCleanPond();
    });
  }

  private startPondStockStep(pond: FishPond, world: WorldBridge): void {
    const goStockPond = () => {
      this.taskState = 'movingToStockPond';
      this.activity = 'carrying';
      this.syncPropsVisibility();
      this.moveToAStar(pond.interactPoint, 1.0, () => {
        const lookDir = new THREE.Vector3().subVectors(pond.center, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (pond.waterDirty || pond.fishCount > 0) {
          if (this.carryingFryCount > 0 && this.carryingFrySpecies) {
            world.refundFishFry(this.carryingFrySpecies, this.carryingFryCount);
            this.carryingFryCount = 0;
            this.carryingFrySpecies = null;
          }
          this.advanceFishPondPipeline(pond, world);
          return;
        }
        this.taskState = 'stockingPond';
        this.activity = 'working';
        this.workTimer = 0.85;
      });
    };

    if (this.carryingFryCount > 0 && this.carryingFrySpecies) {
      goStockPond();
      return;
    }

    if (world.hasActiveFishManager()) {
      this.taskState = 'waitingFishFry';
      this.activity = 'idle';
      this.retryTimer = 1.6;
      this.syncPropsVisibility();
      return;
    }

    const barn = world.getBarn();
    this.taskState = 'fetchingFishFry';
    this.activity = 'moving';
    this.syncPropsVisibility();
    this.moveToAStar(barn.interactPoint, 1.0, () => {
      if (pond.waterDirty || pond.fishCount > 0) {
        this.advanceFishPondPipeline(pond, world);
        return;
      }
      const stockRes = world.stockFishPondFromBarn(pond, pond.getMaxFish());
      if (stockRes.count <= 0) {
        this.taskState = 'waitingFishFry';
        this.activity = 'idle';
        this.retryTimer = 1.8;
        if (this.warnCooldown <= 0) {
          this.warnCooldown = 6.0;
          world.playSound('warn');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            `Thiếu Cá giống ${FISH_CONFIG[pond.species].label} hoặc Vàng!`,
            'warn',
          );
        }
        return;
      }
      this.carryingFrySpecies = stockRes.species;
      this.carryingFryCount = stockRes.count;
      barn.triggerPulse();
      this.syncPropsVisibility();
      goStockPond();
    });
  }

  private startFishFeedStep(pond: FishPond, world: WorldBridge): void {
    const goFeedPond = () => {
      this.taskState = 'movingToFeedPond';
      this.activity = 'carrying';
      this.syncPropsVisibility();
      this.moveToAStar(pond.interactPoint, 1.0, () => {
        const lookDir = new THREE.Vector3().subVectors(pond.center, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (!pond.needsFeed || pond.fishCount <= 0) {
          if (this.carryingFishFeed) {
            world.refundFishFeed(1, this.carryingFishFeedKind ?? 'standard');
            this.carryingFishFeed = false;
            this.carryingFishFeedKind = null;
          }
          this.advanceFishPondPipeline(pond, world);
          return;
        }
        this.taskState = 'feedingPond';
        this.activity = 'working';
        this.workTimer = 0.7;
      });
    };

    if (this.carryingFishFeed) {
      goFeedPond();
      return;
    }

    const fishWarehouse = world.getFishWarehouse();
    this.taskState = 'fetchingFishFeed';
    this.activity = 'moving';
    this.syncPropsVisibility();
    this.moveToAStar(fishWarehouse.interactPoint, 1.0, () => {
      const feedKind = world.consumeFishFeed();
      if (!feedKind) {
        this.taskState = 'waitingFishFeed';
        this.activity = 'idle';
        this.retryTimer = 1.2;
        if (this.warnCooldown <= 0) {
          this.warnCooldown = 5.0;
          world.playSound('warn');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            'Kho Vùng Nuôi Cá thiếu Thức ăn nuôi cá!',
            'warn',
          );
        }
        return;
      }
      this.carryingFishFeed = true;
      this.carryingFishFeedKind = feedKind;
      fishWarehouse.triggerPulse();
      this.syncPropsVisibility();
      goFeedPond();
    });
  }

  private startFishHarvestStep(pond: FishPond, world: WorldBridge): void {
    this.carryingFishFeed = false;
    const goHarvest = () => {
      this.taskState = 'movingToHarvestPond';
      this.activity = this.attachedVehicle ? 'pushing' : 'moving';
      this.syncPropsVisibility();
      const path = this.attachedVehicle
        ? this.attachedVehicle.computeAStarPath(
            world.getNavigationGrid(),
            this.group.position,
            pond.interactPoint,
          )
        : undefined;
      this.moveToAStar(
        pond.interactPoint,
        1.05,
        () => {
          const lookDir = new THREE.Vector3().subVectors(pond.center, this.group.position);
          this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
          if (!pond.readyToHarvest || pond.fishCount <= 0) {
            this.advanceFishPondPipeline(pond, world);
            return;
          }
          this.taskState = 'harvestingPond';
          this.activity = 'working';
          this.workTimer = 1.0;
        },
        path,
      );
    };

    if (!this.attachedVehicle) {
      const freeWheelbarrow = world.findNearestFreeWheelbarrow(this.group.position);
      if (freeWheelbarrow && !freeWheelbarrow.driverId && !freeWheelbarrow.impounded) {
        this.taskState = 'fetchingFishWheelbarrow';
        this.activity = 'moving';
        this.syncPropsVisibility();
        this.moveToAStar(freeWheelbarrow.group.position, 1.15, () => {
          if (!freeWheelbarrow.impounded && !freeWheelbarrow.driverId) {
            this.attachVehicle(freeWheelbarrow);
            world.playSound('plant');
          }
          goHarvest();
        });
        return;
      }
    }

    goHarvest();
  }

  private deliverFishToBarn(pond: FishPond | null, world: WorldBridge): void {
    const barn = world.getBarn();
    this.taskState = 'deliveringFishToBarn';
    this.activity = this.attachedVehicle ? 'pushing' : 'carrying';
    this.syncPropsVisibility();
    const path = this.attachedVehicle
      ? this.attachedVehicle.computeAStarPath(
          world.getNavigationGrid(),
          this.group.position,
          barn.interactPoint,
        )
      : undefined;
    this.moveToAStar(
      barn.interactPoint,
      1.1,
      () => {
        const count = this.carryingFishCount;
        const stocked = this.carryingFishStockedCount;
        const pct = this.carryingFishSurvivalPct;
        const species = this.carryingFishSpecies ?? 'pangasius';
        this.carryingFishCount = 0;
        this.carryingFishStockedCount = 0;
        this.carryingFishSurvivalPct = 0;
        this.carryingFishSpecies = null;
        if (count > 0) {
          world.depositFish(species, count);
          this.gainWorkXp(1, world);
          this.grantWorkKpiExp(count * FISH_CONFIG[species].expPerFish, world);
          barn.triggerPulse();
          world.playSound('harvest');
          const cfg = FISH_CONFIG[species];
          const summaryMsg =
            stocked > 0
              ? `+${count}/${stocked} ${cfg.label} (Sống ${pct}% · +${count * cfg.expPerFish} EXP)`
              : `+${count} ${cfg.label} (+${count * cfg.expPerFish} EXP)`;
          world.spawnFloatingText(
            barn.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
            summaryMsg,
            'water',
          );
        }
        this.syncPropsVisibility();

        if (this.attachedVehicle) {
          const vehicle = this.attachedVehicle;
          this.taskState = 'returningFishWheelbarrow';
          this.activity = 'pushing';
          const parkPath = vehicle.computeAStarPath(
            world.getNavigationGrid(),
            this.group.position,
            vehicle.parkPosition,
          );
          this.moveToAStar(
            vehicle.parkPosition,
            0.85,
            () => {
              vehicle.parkAtDesignatedSpot();
              this.detachVehicle();
              if (pond && this.assignedFishPondId === pond.id) {
                this.startResting(world, REST_DURATION, 'fish');
              } else {
                this.taskState = 'idle';
                this.activity = 'idle';
                this.syncPropsVisibility();
              }
            },
            parkPath,
          );
          return;
        }

        if (pond && this.assignedFishPondId === pond.id) {
          this.startResting(world, REST_DURATION, 'fish');
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      },
      path,
    );
  }

  private deliverFishToFishBoat(pond: FishPond | null, world: WorldBridge): void {
    const pierPoint = world.getAquaculturePierPoint();
    this.taskState = 'deliveringFishToBoat';
    this.activity = this.attachedVehicle ? 'pushing' : 'carrying';
    this.syncPropsVisibility();
    const path = this.attachedVehicle
      ? this.attachedVehicle.computeAStarPath(
          world.getNavigationGrid(),
          this.group.position,
          pierPoint,
        )
      : undefined;
    this.moveToAStar(
      pierPoint,
      1.15,
      () => {
        const count = this.carryingFishCount;
        const stocked = this.carryingFishStockedCount;
        const pct = this.carryingFishSurvivalPct;
        const species = this.carryingFishSpecies ?? 'pangasius';
        this.carryingFishCount = 0;
        this.carryingFishStockedCount = 0;
        this.carryingFishSurvivalPct = 0;
        this.carryingFishSpecies = null;
        if (count > 0) {
          world.deliverFishToFishBoat(species, count, pond?.id ?? '', stocked, pct);
          this.gainWorkXp(1, world);
          this.grantWorkKpiExp(count * FISH_CONFIG[species].expPerFish, world);
          world.playSound('harvest');
        }
        this.syncPropsVisibility();

        if (this.attachedVehicle) {
          const vehicle = this.attachedVehicle;
          this.taskState = 'returningFishWheelbarrow';
          this.activity = 'pushing';
          const parkPath = vehicle.computeAStarPath(
            world.getNavigationGrid(),
            this.group.position,
            vehicle.parkPosition,
          );
          this.moveToAStar(
            vehicle.parkPosition,
            0.85,
            () => {
              vehicle.parkAtDesignatedSpot();
              this.detachVehicle();
              if (pond && this.assignedFishPondId === pond.id) {
                this.startResting(world, REST_DURATION, 'fish');
              } else {
                this.taskState = 'idle';
                this.activity = 'idle';
                this.syncPropsVisibility();
              }
            },
            parkPath,
          );
          return;
        }

        if (pond && this.assignedFishPondId === pond.id) {
          this.startResting(world, REST_DURATION, 'fish');
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      },
      path,
    );
  }

  /**
   * Assign Factory Worker (Công nhân xưởng) to operate a ProcessingPlant (max 5 workers/plant)
   */
  public assignToProcessor(processor: ProcessingPlant, world: WorldBridge): boolean {
    if (this.rejectIfBusyEating(world)) return false;
    if (processor.progressionLocked) {
      world.playSound('warn');
      world.spawnFloatingText(
        processor.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `Khu Chế Biến mở khóa ở Trang trại Lv.${processor.requiredFarmLevel} (800 EXP)!`,
        'warn',
      );
      return false;
    }
    if (!processor.isRented) {
      world.playSound('warn');
      world.spawnFloatingText(
        processor.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `Xưởng chưa thuê (${processor.dailyRent}V/ng) — Bấm vào xưởng để Thuê!`,
        'warn',
      );
      return false;
    }
    if (this.profession !== 'worker') {
      world.playSound('warn');
      world.spawnFloatingText(
        this.getHeadWorldPosition(),
        'Chỉ Công nhân xưởng mới vận hành được máy!',
        'warn',
      );
      return false;
    }

    if (!processor.hasWorker(this.id) && processor.isFull()) {
      world.playSound('warn');
      world.spawnFloatingText(
        processor.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `Xưởng đã đủ tối đa ${MAX_WORKERS_PER_PLANT}/${MAX_WORKERS_PER_PLANT} Công nhân!`,
        'warn',
      );
      return false;
    }

    if (this.assignedProcessorId !== processor.id) {
      this.clearAssignment(world);
    } else {
      this.cancelAction();
    }
    if (this.attachedVehicle) {
      this.detachVehicle();
    }

    this.assignedProcessorId = processor.id;
    processor.assignWorker(this.id);
    this.advanceProcessorPipeline(processor, world);
    return true;
  }

  public advanceProcessorPipeline(processor: ProcessingPlant, world: WorldBridge): void {
    if (!processor.isRented) {
      this.taskState = 'idle';
      this.activity = 'idle';
      this.syncPropsVisibility();
      return;
    }
    const workSpot = processor.getWorkSlotPosition(this.id);

    if (this.carryingProcOutput) {
      this.deliverProcessedOutputToBarn(processor, world);
      return;
    }

    if (processor.machineState === 'output_ready') {
      this.taskState = 'movingToProcessor';
      this.activity = 'moving';
      this.syncPropsVisibility();
      this.moveToAStar(workSpot, 0.9, () => {
        const lookDir = new THREE.Vector3().subVectors(processor.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        const produced = processor.collectOutput();
        if (produced) {
          this.carryingProcOutput = produced;
          this.syncPropsVisibility();
          this.gainWorkXp(1, world);
          world.playSound('harvest');
          this.deliverProcessedOutputToBarn(processor, world);
        } else {
          this.advanceProcessorPipeline(processor, world);
        }
      });
      return;
    }

    if (processor.machineState === 'processing') {
      this.taskState = 'movingToProcessor';
      this.activity = 'moving';
      this.syncPropsVisibility();
      this.moveToAStar(workSpot, 0.85, () => {
        const lookDir = new THREE.Vector3().subVectors(processor.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (processor.machineState === 'processing') {
          this.taskState = 'operatingProcessor';
          this.activity = 'working';
        } else {
          this.advanceProcessorPipeline(processor, world);
        }
      });
      return;
    }

    // machineState === 'idle'
    const recipe = processor.getEffectiveNextRecipe();

    const walkAndStartMachine = () => {
      this.taskState = 'movingToProcessor';
      this.activity = 'carrying';
      this.syncPropsVisibility();
      this.moveToAStar(workSpot, 0.85, () => {
        const lookDir = new THREE.Vector3().subVectors(processor.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (processor.machineState === 'idle') {
          this.carryingProcInput = null;
          processor.startBatch();
          world.playSound('plant');
          world.spawnFloatingText(
            processor.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
            `Bắt đầu làm ${PROCESSING_RECIPES[processor.activeRecipe].shortLabel}`,
            'seed',
          );
          this.taskState = 'operatingProcessor';
          this.activity = 'working';
          this.syncPropsVisibility();
        } else {
          if (this.carryingProcInput) {
            world.refundProcessingInputs(this.carryingProcInput);
            this.carryingProcInput = null;
          }
          processor.clearInputFetch(this.id);
          this.advanceProcessorPipeline(processor, world);
        }
      });
    };

    if (this.carryingProcInput === recipe) {
      walkAndStartMachine();
      return;
    }
    if (this.carryingProcInput && this.carryingProcInput !== recipe) {
      world.refundProcessingInputs(this.carryingProcInput);
      this.carryingProcInput = null;
    }

    // Coordinate up to 5 workers symmetrically: only 1 worker fetches inputs per batch; teammates stand at workSlots
    if (!processor.claimInputFetch(this.id)) {
      this.taskState = 'movingToProcessor';
      this.activity = 'moving';
      this.syncPropsVisibility();
      this.moveToAStar(workSpot, 0.85, () => {
        const lookDir = new THREE.Vector3().subVectors(processor.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        this.taskState = 'operatingProcessor';
        this.activity = 'working';
      });
      return;
    }

    const barn = world.getBarn();
    this.taskState = 'fetchingProcInputs';
    this.activity = 'moving';
    this.syncPropsVisibility();
    this.moveToAStar(barn.interactPoint, 1.05, () => {
      if (processor.machineState !== 'idle' || !processor.hasWorker(this.id)) {
        processor.clearInputFetch(this.id);
        this.advanceProcessorPipeline(processor, world);
        return;
      }
      const targetRecipe = processor.getEffectiveNextRecipe();
      const targetCfg = PROCESSING_RECIPES[targetRecipe];
      if (!world.consumeProcessingInputs(targetRecipe)) {
        processor.clearInputFetch(this.id);
        processor.setWorkerWaitingInputs(true);
        this.taskState = 'waitingProcInputs';
        this.activity = 'idle';
        this.retryTimer = 1.2;
        if (this.warnCooldown <= 0) {
          this.warnCooldown = 6.0;
          world.playSound('warn');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            `Thiếu nguyên liệu: ${targetCfg.inputSummary}!`,
            'warn',
          );
        }
        return;
      }
      processor.setWorkerWaitingInputs(false);
      this.carryingProcInput = targetRecipe;
      barn.triggerPulse();
      this.syncPropsVisibility();
      walkAndStartMachine();
    });
  }

  private deliverProcessedOutputToBarn(processor: ProcessingPlant | null, world: WorldBridge): void {
    const barn = world.getBarn();
    this.taskState = 'deliveringProcOutput';
    this.activity = 'carrying';
    this.syncPropsVisibility();
    this.moveToAStar(barn.interactPoint, 1.05, () => {
      const out = this.carryingProcOutput;
      this.carryingProcOutput = null;
      if (out) {
        const cfg = PROCESSING_RECIPES[out];
        world.depositProcessedProduct(out, 1);
        barn.triggerPulse();
        world.playSound('harvest');
        world.spawnFloatingText(
          barn.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
          `+1 ${cfg.label} (${cfg.sellPrice}V)`,
          'gold',
        );
      }
      this.syncPropsVisibility();
      if (processor && this.assignedProcessorId === processor.id && processor.hasWorker(this.id)) {
        this.advanceProcessorPipeline(processor, world);
      } else {
        this.taskState = 'idle';
        this.activity = 'idle';
      }
    });
  }

  private advanceAssignedPipeline(plot: FarmPlot, world: WorldBridge): void {
    if (plot.state === 'UNPLOWED') {
      this.startTillingStep(plot, world);
    } else if (plot.state === 'PLOWED') {
      this.startPlantingStep(plot, world);
    } else if (plot.state === 'growing') {
      if (plot.needsWater && world.isAutoSprinklerUnlocked?.()) {
        plot.waterCrop();
      }
      if (plot.needsWater) {
        this.startWateringStep(plot, world);
      } else if (plot.needsFertilizer) {
        this.startFertilizingStep(plot, world);
      } else {
        this.taskState = 'waitingCare';
        this.activity = 'idle';
      }
    } else if (plot.state === 'ripe') {
      this.startHarvestStep(plot, world);
    }
    this.syncPropsVisibility();
  }

  private advancePenPipeline(pen: LivestockPen, world: WorldBridge): void {
    if (pen.bankLocked || pen.animalCount <= 0) {
      if (this.hasWateringCan) {
        world.returnWateringCan();
        this.hasWateringCan = false;
        this.canFilled = false;
      }
      this.holdingShovel = false;
      this.carryingPenFeed = false;
      this.taskState = 'waitingAnimals';
      this.activity = 'idle';
      this.syncPropsVisibility();
      return;
    }

    if (pen.needsFeed) {
      this.startPenFeedStep(pen, world);
    } else if (pen.needsWater) {
      this.startPenWaterStep(pen, world);
    } else if (pen.needsClean) {
      this.startPenCleanStep(pen, world);
    } else if (pen.readyToCollect) {
      this.startPenCollectStep(pen, world);
    } else {
      if (this.hasWateringCan) {
        world.returnWateringCan();
        this.hasWateringCan = false;
        this.canFilled = false;
      }
      this.holdingShovel = false;
      this.carryingPenFeed = false;
      this.taskState = 'waitingAnimals';
      this.activity = 'idle';
    }
    this.syncPropsVisibility();
  }

  // --- Livestock Step 1a: Barn (Feed) -> Pen CarePoint ---
  private startPenFeedStep(pen: LivestockPen, world: WorldBridge): void {
    if (this.hasWateringCan) {
      world.returnWateringCan();
      this.hasWateringCan = false;
      this.canFilled = false;
    }
    this.holdingShovel = false;
    this.carryingWaste = false;
    this.carryingEggs = 0;
    this.carryingMilk = 0;
    this.syncPropsVisibility();

    const goFeedPen = () => {
      this.taskState = 'movingToFeedPen';
      this.activity = 'carrying';
      this.moveToAStar(pen.carePoint, 1.0, () => {
        const lookDir = new THREE.Vector3().subVectors(pen.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (!pen.needsFeed || pen.animalCount <= 0) {
          if (this.carryingPenFeed && this.carryingPenFeedKind) {
            world.refundLivestockFeedKind(this.carryingPenFeedKind, 1);
          }
          this.carryingPenFeed = false;
          this.carryingPenFeedKind = null;
          this.carryingFreshGrass = false;
          this.carryingPenFeedType = null;
          this.advancePenPipeline(pen, world);
          return;
        }
        this.taskState = 'feedingPen';
        this.activity = 'working';
        this.workTimer = 0.7;
      });
    };

    if (this.carryingPenFeed) {
      goFeedPen();
      return;
    }

    const barn = world.getBarn();
    this.taskState = 'fetchingPenFeed';
    this.moveToAStar(barn.interactPoint, 1.0, () => {
      const feedKind = world.consumeLivestockFeed(pen.type);
      if (!feedKind) {
        if (pen.type === 'cow_barn') {
          const pasturePt = world.getPastureGatherPoint();
          this.taskState = 'movingToPasture';
          this.activity = 'moving';
          this.syncPropsVisibility();
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            'Hết Rơm/Cỏ — Chạy sang Đồng cỏ cắt Cỏ tươi!',
            'seed',
          );
          this.moveToAStar(pasturePt, 0.9, () => {
            const lookDir = new THREE.Vector3().subVectors(pasturePt, this.group.position);
            if (lookDir.lengthSq() > 0.01) {
              this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
            }
            this.taskState = 'cuttingGrass';
            this.activity = 'working';
            this.holdingHoe = true;
            this.workTimer = 4.0;
            this.syncPropsVisibility();
            world.spawnFloatingText(
              pasturePt.clone().add(new THREE.Vector3(0, 2.2, 0)),
              'Đang cắt Cỏ tươi (4s)...',
              'seed',
            );
          });
          return;
        }
        this.taskState = 'waitingPenFeed';
        this.activity = 'idle';
        this.retryTimer = 1.2;
        if (this.warnCooldown <= 0) {
          this.warnCooldown = 5.0;
          world.playSound('warn');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            'Thiếu Lúa mì hoặc Ngô cho gà!',
            'warn',
          );
        }
        return;
      }
      this.carryingPenFeed = true;
      this.carryingPenFeedType = pen.type;
      this.carryingPenFeedKind = feedKind;
      this.carryingFreshGrass = feedKind === 'freshGrass';
      this.syncPropsVisibility();
      goFeedPen();
    });
  }

  // --- Livestock Step 1b: Barn (Watering Can) -> Pond -> Pen CarePoint ---
  private startPenWaterStep(pen: LivestockPen, world: WorldBridge): void {
    this.holdingShovel = false;
    this.carryingPenFeed = false;
    this.carryingWaste = false;
    this.syncPropsVisibility();

    const goWaterPen = () => {
      this.taskState = 'movingToWaterPen';
      this.moveToAStar(pen.carePoint, 1.0, () => {
        const lookDir = new THREE.Vector3().subVectors(pen.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (!pen.needsWater || pen.animalCount <= 0) {
          this.advancePenPipeline(pen, world);
          return;
        }
        this.taskState = 'wateringPen';
        this.activity = 'working';
        this.workTimer = 0.7;
      });
    };

    const goScoopPond = () => {
      if (this.canFilled) {
        goWaterPen();
        return;
      }
      const pond = world.getWaterPond();
      this.taskState = 'movingToPondForPen';
      this.moveToAStar(pond.interactPoint, 0.9, () => {
        const lookDir = new THREE.Vector3().subVectors(pond.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        this.taskState = 'scoopingWaterForPen';
        this.activity = 'working';
        this.workTimer = 0.7;
      });
    };

    if (!this.hasWateringCan) {
      const barn = world.getBarn();
      this.taskState = 'fetchingPenCan';
      this.moveToAStar(barn.interactPoint, 1.0, () => {
        if (!world.tryCheckoutWateringCan()) {
          this.taskState = 'waitingPenCan';
          this.activity = 'idle';
          this.retryTimer = 1.2;
          if (this.warnCooldown <= 0) {
            this.warnCooldown = 5.0;
            world.playSound('warn');
            world.spawnFloatingText(this.getHeadWorldPosition(), 'Chờ bình tưới tại kho!', 'warn');
          }
          return;
        }
        this.hasWateringCan = true;
        this.canFilled = false;
        this.syncPropsVisibility();
        goScoopPond();
      });
    } else if (!this.canFilled) {
      goScoopPond();
    } else {
      goWaterPen();
    }
  }

  // --- Livestock Step 2: Barn (Shovel) -> Pen (Clean Waste) -> Barn (+1 Organic Fertilizer) ---
  private startPenCleanStep(pen: LivestockPen, world: WorldBridge): void {
    if (this.hasWateringCan) {
      world.returnWateringCan();
      this.hasWateringCan = false;
      this.canFilled = false;
    }
    this.carryingPenFeed = false;
    this.syncPropsVisibility();

    const goCleanPen = () => {
      this.taskState = 'movingToCleanPen';
      this.moveToAStar(pen.carePoint, 1.0, () => {
        const lookDir = new THREE.Vector3().subVectors(pen.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (!pen.needsClean || pen.animalCount <= 0) {
          this.holdingShovel = false;
          this.advancePenPipeline(pen, world);
          return;
        }
        this.taskState = 'cleaningPen';
        this.activity = 'working';
        this.workTimer = 0.85;
      });
    };

    if (this.carryingWaste) {
      this.deliverWasteToBarn(pen, world);
      return;
    }

    if (this.holdingShovel) {
      goCleanPen();
      return;
    }

    const barn = world.getBarn();
    this.taskState = 'fetchingShovel';
    this.moveToAStar(barn.interactPoint, 1.0, () => {
      this.holdingShovel = true;
      this.syncPropsVisibility();
      goCleanPen();
    });
  }

  private deliverWasteToBarn(pen: LivestockPen | null, world: WorldBridge): void {
    const barn = world.getBarn();
    this.taskState = 'deliveringWasteToBarn';
    this.activity = 'carrying';
    this.moveToAStar(barn.interactPoint, 1.05, () => {
      if (this.carryingWaste) {
        this.carryingWaste = false;
        world.depositOrganicFertilizer(1);
        barn.triggerPulse();
        world.playSound('harvest');
        world.spawnFloatingText(
          barn.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
          '+1 Phân bón hữu cơ',
          'seed',
        );
      }
      this.syncPropsVisibility();
      if (pen && this.assignedPenId === pen.id) {
        this.advancePenPipeline(pen, world);
      } else {
        this.taskState = 'idle';
        this.activity = 'idle';
      }
    });
  }

  // --- Livestock Step 3: Pen (Collect Eggs/Milk) -> Barn (Store) ---
  private startPenCollectStep(pen: LivestockPen, world: WorldBridge): void {
    if (this.hasWateringCan) {
      world.returnWateringCan();
      this.hasWateringCan = false;
      this.canFilled = false;
    }
    this.holdingShovel = false;
    this.carryingPenFeed = false;
    this.syncPropsVisibility();

    if (this.carryingEggs > 0 || this.carryingMilk > 0) {
      this.deliverLivestockProductToBarn(pen, world);
      return;
    }

    this.taskState = 'movingToCollectPen';
    this.moveToAStar(pen.carePoint, 1.0, () => {
      const lookDir = new THREE.Vector3().subVectors(pen.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      if (!pen.readyToCollect || pen.animalCount <= 0) {
        this.advancePenPipeline(pen, world);
        return;
      }
      this.taskState = 'collectingPen';
      this.activity = 'working';
      this.workTimer = 0.8;
    });
  }

  private deliverLivestockProductToBarn(pen: LivestockPen | null, world: WorldBridge): void {
    const barn = world.getBarn();
    this.taskState = 'deliveringProductToBarn';
    this.activity = 'carrying';
    this.moveToAStar(barn.interactPoint, 1.05, () => {
      const eggs = this.carryingEggs;
      const milk = this.carryingMilk;
      this.carryingEggs = 0;
      this.carryingMilk = 0;
      if (eggs > 0) {
        world.depositLivestockProduct('chicken_coop', eggs);
        world.spawnFloatingText(
          barn.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
          `+${eggs} Vỉ trứng`,
          'corn',
        );
      }
      if (milk > 0) {
        world.depositLivestockProduct('cow_barn', milk);
        world.spawnFloatingText(
          barn.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
          `+${milk} Thùng sữa`,
          'water',
        );
      }
      if (eggs > 0 || milk > 0) {
        this.gainWorkXp(1, world);
        this.grantWorkKpiExp(eggs * 4 + milk * 8, world);
        barn.triggerPulse();
        world.playSound('harvest');
      }
      this.syncPropsVisibility();
      if (pen && this.assignedPenId === pen.id) {
        this.startPostHarvestCanteenAndRest(world);
      } else {
        this.taskState = 'idle';
        this.activity = 'idle';
      }
    });
  }

  // --- Crop Step 0: Find Free Tiller (5s) or Wait / Manual Hoe (15s) -> Park Tiller -> Ready for Step 1 ---
  private startTillingStep(plot: FarmPlot, world: WorldBridge): void {
    if (this.hasWateringCan) {
      world.returnWateringCan();
      this.hasWateringCan = false;
      this.canFilled = false;
    }
    this.carryingFertilizer = false;
    this.holdingHoe = false;
    this.syncPropsVisibility();

    const pushTillerToPlot = (vehicle: Vehicle) => {
      this.taskState = 'movingToTill';
      this.activity = 'pushing';
      const path = vehicle.computeAStarPath(
        world.getNavigationGrid(),
        this.group.position,
        plot.position,
      );
      this.moveToAStar(
        plot.position,
        PLOT_ARRIVAL_THRESHOLD,
        () => {
          const lookDir = new THREE.Vector3().subVectors(plot.position, this.group.position);
          this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
          if (plot.state !== 'UNPLOWED') {
            this.returnTillerAndContinue(plot, world);
            return;
          }
          plot.setTillingActive(true);
          this.taskState = 'tilling';
          this.activity = 'working';
          this.workTimer = 5.0;
          this.tillPulseTimer = 0.05;
          this.tillAnimTime = 0;
          world.spawnFloatingText(
            plot.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
            'Đang xới đất (5s)...',
            'farmer',
          );
        },
        path,
      );
    };

    if (this.attachedVehicle) {
      if (this.attachedVehicle.type === 'tiller' || this.attachedVehicle.type === 'tractor') {
        pushTillerToPlot(this.attachedVehicle);
        return;
      }
      // Return wheelbarrow to its parking spot before fetching a tiller
      const oldVehicle = this.attachedVehicle;
      this.taskState = 'returningVehicle';
      this.activity = 'pushing';
      const parkPath = oldVehicle.computeAStarPath(
        world.getNavigationGrid(),
        this.group.position,
        oldVehicle.parkPosition,
      );
      this.moveToAStar(
        oldVehicle.parkPosition,
        0.85,
        () => {
          oldVehicle.parkAtDesignatedSpot();
          this.detachVehicle();
          const currentPlot = world.findPlotById(this.assignedPlotId);
          if (currentPlot) this.advanceAssignedPipeline(currentPlot, world);
        },
        parkPath,
      );
      return;
    }

    const freeTiller = world.findNearestFreeTillerOrTractor(this.group.position);
    if (!freeTiller) {
      this.taskState = 'waitingTiller';
      this.activity = 'idle';
      this.retryTimer = 0.5;
      this.tillerWaitTimer = 2.5;
      this.syncPropsVisibility();
      if (this.warnCooldown <= 0) {
        this.warnCooldown = 5.0;
        world.spawnFloatingText(
          this.getHeadWorldPosition(),
          'Chờ máy xới (hoặc dùng cuốc 15s)...',
          'warn',
        );
      }
      return;
    }

    this.taskState = 'fetchingTiller';
    this.activity = 'moving';
    this.syncPropsVisibility();
    this.moveToAStar(freeTiller.group.position, 1.15, () => {
      if (freeTiller.impounded || (freeTiller.driverId && freeTiller.driverId !== this.id)) {
        this.startTillingStep(plot, world);
        return;
      }
      this.attachVehicle(freeTiller);
      world.playSound('plant');
      pushTillerToPlot(freeTiller);
    });
  }

  private startManualHoeingStep(plot: FarmPlot, world: WorldBridge): void {
    if (plot.state !== 'UNPLOWED') {
      this.advanceAssignedPipeline(plot, world);
      return;
    }
    this.holdingHoe = true;
    this.taskState = 'movingToHoe';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToAStar(plot.position, PLOT_ARRIVAL_THRESHOLD, () => {
      const lookDir = new THREE.Vector3().subVectors(plot.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      if (plot.state !== 'UNPLOWED') {
        this.holdingHoe = false;
        this.advanceAssignedPipeline(plot, world);
        return;
      }
      plot.setTillingActive(true);
      this.taskState = 'hoeing';
      this.activity = 'working';
      this.workTimer = 15.0;
      this.tillPulseTimer = 0.1;
      world.spawnFloatingText(
        plot.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
        'Xới tay bằng cuốc (15s)...',
        'farmer',
      );
    });
  }

  private returnTillerAndContinue(plot: FarmPlot | null, world: WorldBridge): void {
    if (!this.attachedVehicle) {
      if (plot && this.assignedPlotId === plot.id) {
        this.advanceAssignedPipeline(plot, world);
      } else {
        this.taskState = 'idle';
        this.activity = 'idle';
      }
      return;
    }

    const vehicle = this.attachedVehicle;
    this.taskState = 'returningTiller';
    this.activity = 'pushing';
    const parkPath = vehicle.computeAStarPath(
      world.getNavigationGrid(),
      this.group.position,
      vehicle.parkPosition,
    );
    this.moveToAStar(
      vehicle.parkPosition,
      0.85,
      () => {
        vehicle.parkAtDesignatedSpot();
        this.detachVehicle();
        const latestPlot = world.findPlotById(this.assignedPlotId);
        if (latestPlot) {
          this.advanceAssignedPipeline(latestPlot, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
          this.syncPropsVisibility();
        }
      },
      parkPath,
    );
  }

  // --- Crop Step 1: Barn -> Seed -> Plot ---
  private startPlantingStep(plot: FarmPlot, world: WorldBridge): void {
    if (this.hasWateringCan) {
      world.returnWateringCan();
      this.hasWateringCan = false;
      this.canFilled = false;
    }
    this.carryingFertilizer = false;
    this.holdingHoe = false;
    this.syncPropsVisibility();

    const barn = world.getBarn();
    this.taskState = 'fetchingSeed';
    this.moveToAStar(barn.interactPoint, 1.0, () => {
      if (!world.consumeSeed(this.assignedCropType)) {
        this.taskState = 'waitingSeed';
        this.activity = 'idle';
        this.retryTimer = 1.2;
        if (this.warnCooldown <= 0) {
          this.warnCooldown = 5.0;
          world.playSound('warn');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            `Thiếu hạt ${CROP_CONFIG[this.assignedCropType].label}!`,
            'warn',
          );
        }
        return;
      }

      this.carryingSeedCrop = this.assignedCropType;
      this.taskState = 'movingToPlant';
      this.moveToAStar(plot.position, PLOT_ARRIVAL_THRESHOLD, () => {
        const lookDir = new THREE.Vector3().subVectors(plot.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (plot.state !== 'PLOWED') {
          this.advanceAssignedPipeline(plot, world);
          return;
        }
        this.taskState = 'planting';
        this.activity = 'working';
        this.workTimer = this.attachedVehicle?.type === 'tiller' ? 0.3 : 0.6;
      });
    });
  }

  // --- Crop Step 2: Barn (get Watering Can) -> Pond (fill water) -> Plot (water crop) ---
  private startWateringStep(plot: FarmPlot, world: WorldBridge): void {
    this.carryingFertilizer = false;
    this.syncPropsVisibility();

    const goFillAtPond = () => {
      if (this.canFilled) {
        goWaterPlot();
        return;
      }
      const pond = world.getWaterPond();
      this.taskState = 'movingToPond';
      this.moveToAStar(pond.interactPoint, 0.9, () => {
        const lookDir = new THREE.Vector3().subVectors(pond.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        this.taskState = 'scoopingWater';
        this.activity = 'working';
        this.workTimer = 0.7;
      });
    };

    const goWaterPlot = () => {
      this.taskState = 'movingToWater';
      this.moveToAStar(plot.position, PLOT_ARRIVAL_THRESHOLD, () => {
        if (!plot.needsWater) {
          this.advanceAssignedPipeline(plot, world);
          return;
        }
        const lookDir = new THREE.Vector3().subVectors(plot.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        this.taskState = 'watering';
        this.activity = 'working';
        this.workTimer = 0.7;
      });
    };

    if (!this.hasWateringCan) {
      const barn = world.getBarn();
      this.taskState = 'fetchingCan';
      this.moveToAStar(barn.interactPoint, 1.0, () => {
        if (!world.tryCheckoutWateringCan()) {
          this.taskState = 'waitingCan';
          this.activity = 'idle';
          this.retryTimer = 1.2;
          if (this.warnCooldown <= 0) {
            this.warnCooldown = 5.0;
            world.playSound('warn');
            world.spawnFloatingText(this.getHeadWorldPosition(), 'Chờ bình tưới tại kho!', 'warn');
          }
          return;
        }
        this.hasWateringCan = true;
        this.canFilled = false;
        this.syncPropsVisibility();
        goFillAtPond();
      });
    } else if (!this.canFilled) {
      goFillAtPond();
    } else {
      goWaterPlot();
    }
  }

  // --- Crop Step 3: Barn (get 1 Fertilizer bag) -> Plot (fertilize crop) ---
  private startFertilizingStep(plot: FarmPlot, world: WorldBridge): void {
    const goFertilizePlot = () => {
      this.taskState = 'movingToFertilizer';
      this.moveToAStar(plot.position, PLOT_ARRIVAL_THRESHOLD, () => {
        const lookDir = new THREE.Vector3().subVectors(plot.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        this.taskState = 'fertilizing';
        this.activity = 'working';
        this.workTimer = 0.65;
      });
    };

    if (!this.carryingFertilizer) {
      const barn = world.getBarn();
      this.taskState = 'fetchingFertilizer';
      this.moveToAStar(barn.interactPoint, 1.0, () => {
        if (!world.consumeFertilizer()) {
          this.taskState = 'waitingFertilizer';
          this.activity = 'idle';
          this.retryTimer = 1.2;
          if (this.warnCooldown <= 0) {
            this.warnCooldown = 5.0;
            world.playSound('warn');
            world.spawnFloatingText(this.getHeadWorldPosition(), 'Hết phân bón!', 'warn');
          }
          return;
        }
        this.carryingFertilizer = true;
        this.syncPropsVisibility();
        goFertilizePlot();
      });
    } else {
      goFertilizePlot();
    }
  }

  // --- Crop Step 4: Get free Wheelbarrow -> Harvest Plot -> Barn -> Park Wheelbarrow -> Idle ---
  private startHarvestStep(plot: FarmPlot, world: WorldBridge): void {
    if (this.hasWateringCan) {
      world.returnWateringCan();
      this.hasWateringCan = false;
      this.canFilled = false;
    }
    this.carryingFertilizer = false;
    this.syncPropsVisibility();

    const pushToHarvest = (vehicle: Vehicle) => {
      this.taskState = 'movingToHarvest';
      this.activity = 'pushing';
      const path = vehicle.computeAStarPath(world.getNavigationGrid(), this.group.position, plot.position);
      this.moveToAStar(plot.position, PLOT_ARRIVAL_THRESHOLD, () => {
        const lookDir = new THREE.Vector3().subVectors(plot.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        this.taskState = 'harvesting';
        this.activity = 'working';
        this.workTimer = this.attachedVehicle?.type === 'tiller' ? 0.4 : 0.8;
      }, path);
    };

    if (this.attachedVehicle) {
      pushToHarvest(this.attachedVehicle);
      return;
    }

    const freeVehicle = world.findNearestFreeVehicle(this.group.position);
    if (!freeVehicle) {
      this.taskState = 'waitingVehicle';
      this.activity = 'idle';
      this.retryTimer = 1.2;
      if (this.warnCooldown <= 0) {
        this.warnCooldown = 5.0;
        world.playSound('warn');
        world.spawnFloatingText(this.getHeadWorldPosition(), 'Chờ xe cút kít rảnh!', 'warn');
      }
      return;
    }

    this.taskState = 'fetchingVehicle';
    this.moveToAStar(freeVehicle.group.position, 1.15, () => {
      if (freeVehicle.impounded || (freeVehicle.driverId && freeVehicle.driverId !== this.id)) {
        this.startHarvestStep(plot, world);
        return;
      }
      this.attachVehicle(freeVehicle);
      world.playSound('plant');
      pushToHarvest(freeVehicle);
    });
  }

  public commandDeliverToBarn(world: WorldBridge, returnVehicleAfter = false): void {
    if (this.rejectIfBusyEating(world)) return;
    const barn = world.getBarn();
    this.taskState = 'deliveringToBarn';
    this.activity = this.attachedVehicle ? 'pushing' : 'carrying';

    const path = this.attachedVehicle
      ? this.attachedVehicle.computeAStarPath(world.getNavigationGrid(), this.group.position, barn.interactPoint)
      : undefined;

    this.moveToAStar(barn.interactPoint, 1.2, () => {
      const cropCargo: Record<CropType, number> = {
        wheat: 0,
        corn: 0,
        carrot: 0,
        tomato: 0,
        potato: 0,
      };

      if (this.attachedVehicle) {
        const unloaded = this.attachedVehicle.unloadAll();
        Object.assign(cropCargo, unloaded);
      } else if (this.carryingCrop) {
        cropCargo[this.carryingCrop] = this.carryingCropAmount > 0 ? this.carryingCropAmount : 1;
        this.carryingCrop = null;
        this.carryingCropAmount = 0;
      }
      this.syncPropsVisibility();

      if (Object.values(cropCargo).some((amount) => amount > 0)) {
        world.depositCrops(cropCargo.wheat, cropCargo.corn);
        for (const crop of ['carrot', 'tomato', 'potato'] as const) {
          if (cropCargo[crop] > 0) world.depositCrop(crop, cropCargo[crop]);
        }
        barn.triggerPulse();
        world.playSound('harvest');
        const parts = (Object.keys(cropCargo) as CropType[])
          .filter((crop) => cropCargo[crop] > 0)
          .map((crop) => `+${cropCargo[crop]} ${CROP_CONFIG[crop].label}`);
        world.spawnFloatingText(
          barn.group.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
          parts.join(', '),
          cropCargo.corn > 0 ? 'corn' : 'rice',
        );
      }

      if (returnVehicleAfter && this.attachedVehicle) {
        const vehicle = this.attachedVehicle;
        this.taskState = 'returningVehicle';
        this.activity = 'pushing';
        const parkPath = vehicle.computeAStarPath(
          world.getNavigationGrid(),
          this.group.position,
          vehicle.parkPosition,
        );
        this.moveToAStar(vehicle.parkPosition, 0.85, () => {
          vehicle.parkAtDesignatedSpot();
          this.detachVehicle();
          if (this.assignedPlot || this.assignedPlotId || this.assignedPenId) {
            this.startPostHarvestCanteenAndRest(world);
          } else {
            this.clearAssignment(world);
            this.taskState = 'idle';
            this.activity = 'idle';
            this.syncPropsVisibility();
            world.spawnFloatingText(this.getHeadWorldPosition(), 'Hoàn tất — Rảnh', 'farmer');
          }
        }, parkPath);
        return;
      }

      if (returnVehicleAfter && (this.assignedPlot || this.assignedPlotId || this.assignedPenId)) {
        this.startPostHarvestCanteenAndRest(world);
        return;
      }

      this.clearAssignment(world);
      this.taskState = 'idle';
      this.activity = this.attachedVehicle ? 'pushing' : 'idle';
      this.syncPropsVisibility();
    }, path);
  }

  // --- Post-Harvest Canteen (30s) -> Rest Area (30s) for Crop & Livestock Farmers ---
  public startPostHarvestCanteenAndRest(world: WorldBridge, duration = 30): void {
    if (this.rejectIfBusyEating(world)) return;
    this.clearMotorbikeReservation();
    if (this.attachedVehicle) {
      if (this.attachedVehicle.type === 'motorbike') {
        this.attachedVehicle.parkAtDesignatedSpot();
      }
      this.detachVehicle();
    }
    const canteen = world.getCanteen();
    const seat = canteen.reserveCanteenSeat(this.id);
    this.postHarvestPhase = 'canteen';
    this.canteenTimer = duration;
    this.canteenElapsedTimer = 0;
    this.taskState = 'movingToCanteen';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToAStar(seat.approachPoint, 0.35, () => {
      this.group.position.set(seat.seatPos.x, 0, seat.seatPos.z);
      this.group.rotation.y = seat.facingYaw;
      this.taskState = 'eatingAtCanteen';
      this.activity = 'resting';
      this.canteenTimer = duration;
      this.canteenElapsedTimer = 0;
      this.syncPropsVisibility();
    });
  }

  // --- Post-Harvest Rest Cycle (Khu Nghỉ Ngơi / Thủy Sản) -> Auto-resume ---
  public startResting(
    world: WorldBridge,
    duration = REST_DURATION,
    restZone: 'main' | 'fish' = 'main',
  ): void {
    if (this.rejectIfBusyEating(world)) return;
    this.clearMotorbikeReservation();
    if (this.attachedVehicle) {
      if (this.attachedVehicle.type === 'motorbike') {
        this.attachedVehicle.parkAtDesignatedSpot();
      }
      this.detachVehicle();
    }
    this.restZoneTarget = restZone;
    this.postHarvestPhase = 'rest';
    const restArea = restZone === 'fish' ? world.getFishRestArea() : world.getRestArea();
    const seat = restArea.reserveSeat(this.id);
    this.restTimer = duration;
    this.taskState = 'movingToRest';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToAStar(seat.approachPoint, 0.35, () => {
      this.group.position.set(seat.seatPos.x, 0, seat.seatPos.z);
      this.group.rotation.y = seat.facingYaw;
      this.taskState = 'resting';
      this.activity = 'resting';
      this.restTimer = duration;
      this.syncPropsVisibility();
      const label =
        restZone === 'fish'
          ? `Nghỉ ngơi Thủy sản ${Math.round(duration)}s ☕`
          : `Nghỉ ngơi ${Math.round(duration)}s ☕`;
      world.spawnFloatingText(this.getHeadWorldPosition(), label, 'farmer');
    });
  }

  private finishRestingAndResumeWork(world: WorldBridge): void {
    if (this.isBusyEating) return;
    const targetId =
      this.assignedPlot ?? this.assignedPlotId ?? this.assignedPenId ?? this.assignedFishPondId;
    this.exitRestState(world);

    const plot = world.findPlotById(targetId);
    if (plot && !plot.locked) {
      this.assignedPlot = plot.id;
      this.assignedPlotId = plot.id;
      plot.assignedFarmerId = this.id;
      plot.assignedCropType = this.assignedCropType;
      world.spawnFloatingText(this.getHeadWorldPosition(), 'Hết giờ nghỉ — Quay lại làm việc!', 'farmer');
      this.advanceAssignedPipeline(plot, world);
      return;
    }

    const pen = world.findPenById(targetId);
    if (pen) {
      this.assignedPlot = pen.id;
      this.assignedPenId = pen.id;
      pen.assignedFarmerId = this.id;
      world.spawnFloatingText(this.getHeadWorldPosition(), 'Hết giờ nghỉ — Chăm chuồng!', 'farmer');
      this.advancePenPipeline(pen, world);
      return;
    }

    const pond = world.findFishPondById(targetId);
    if (pond && pond.isDug) {
      this.assignedPlot = pond.id;
      this.assignedFishPondId = pond.id;
      pond.assignedFarmerId = this.id;
      world.spawnFloatingText(this.getHeadWorldPosition(), 'Hết giờ nghỉ — Chăm ao cá!', 'farmer');
      this.advanceFishPondPipeline(pond, world);
      return;
    }

    this.taskState = 'idle';
    this.activity = 'idle';
    this.syncPropsVisibility();
  }

  // --- Classic AOE & Specialized Staff Commands ---
  public commandGoToGround(point: THREE.Vector3, world?: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    if (this.attachedVehicle?.type === 'truck' && world) {
      this.commandDriveTruckTo(point, 'road', world);
      return;
    }
    this.clearAssignment(world);
    this.tractorTargetPlotIds = [];
    this.taskState = 'movingToGround';
    this.idleStationTimer = 4.0;
    this.syncPropsVisibility();
    this.moveToAStar(point, 0.25, () => {
      this.taskState = 'idle';
      this.activity = this.attachedVehicle ? 'pushing' : this.carryingCrop ? 'carrying' : 'idle';
      this.syncPropsVisibility();
    });
  }

  public commandBoardVehicle(vehicle: Vehicle, world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    if (vehicle.impounded) {
      world.playSound('warn');
      world.spawnFloatingText(
        vehicle.group.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
        'Xe đang bị Ngân Hàng tạm giữ!',
        'warn',
      );
      return;
    }
    if (vehicle.type === 'truck' && this.profession !== 'driver') {
      world.playSound('warn');
      world.spawnFloatingText(
        this.getHeadWorldPosition(),
        'Chỉ Tài xế xe tải mới lái được Xe tải!',
        'warn',
      );
      return;
    }
    if (vehicle.type === 'motorbike' && !this.isMotorbikeEligible()) {
      world.playSound('warn');
      world.spawnFloatingText(
        this.getHeadWorldPosition(),
        'Chỉ Quản lý, Thu mua & Sales mới đi Xe Máy!',
        'warn',
      );
      return;
    }
    if (vehicle.driverId && vehicle.driverId !== this.id) {
      world.playSound('warn');
      world.spawnFloatingText(
        vehicle.group.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
        'Xe đã có người điều khiển!',
        'warn',
      );
      return;
    }
    this.clearAssignment(world);
    this.tractorTargetPlotIds = [];
    this.taskState = 'movingToVehicle';
    this.syncPropsVisibility();
    this.moveToAStar(vehicle.group.position, vehicle.type === 'truck' ? 1.65 : 1.2, () => {
      if (vehicle.impounded || (vehicle.driverId && vehicle.driverId !== this.id)) {
        this.taskState = 'idle';
        this.activity = 'idle';
        this.syncPropsVisibility();
        return;
      }
      this.attachVehicle(vehicle);
      if (vehicle.type === 'truck') {
        this.assignedTruckId = vehicle.id;
        vehicle.assignedDriverId = this.id;
        const forwardX = Math.sin(vehicle.group.rotation.y);
        const forwardZ = Math.cos(vehicle.group.rotation.y);
        this.group.position.set(
          vehicle.group.position.x + forwardX * 0.95,
          0,
          vehicle.group.position.z + forwardZ * 0.95,
        );
        this.group.rotation.y = vehicle.group.rotation.y;
      }
      this.taskState = 'idle';
      this.activity = 'pushing';
      this.syncPropsVisibility();
      world.playSound('plant');
      world.spawnFloatingText(
        this.getHeadWorldPosition(),
        vehicle.type === 'truck'
          ? 'Đã lên cabin Xe Tải (Chỉ chạy trên đường nhựa)!'
          : vehicle.type === 'tractor'
            ? 'Lái Máy Cày Mini (Cày 3 ô · Chứa 12)!'
            : vehicle.type === 'tiller'
              ? 'Vận hành Máy Xới Đất (Tốc độ x2 · Chứa 8)!'
              : 'Đẩy Xe Cút Kít (Sức chứa 5)!',
        'farmer',
      );
    });
  }

  public commandDriveTruckTo(
    dest: THREE.Vector3,
    targetKind: 'loading_bay' | 'supermarket' | 'delivery_bay' | 'park' | 'road',
    world: WorldBridge,
    preserveDriverPhase = false,
  ): void {
    if (this.rejectIfBusyEating(world)) return;
    if (!this.attachedVehicle || this.attachedVehicle.type !== 'truck') return;
    const truck = this.attachedVehicle as Truck;
    const savedPhase = preserveDriverPhase ? this.driverTaskPhase : 'none';
    this.clearAssignment(world);
    this.driverTaskPhase = savedPhase;
    this.tractorTargetPlotIds = [];
    this.taskState = 'drivingTruck';
    this.activity = 'pushing';
    this.syncPropsVisibility();

    if (targetKind === 'supermarket' || targetKind === 'delivery_bay') {
      truck.truckState = 'DRIVING_TO_DESTINATION';
    } else if (targetKind === 'loading_bay') {
      truck.truckState = 'RETURNING_TO_BASE';
      truck.targetDestination = 'loading_bay';
    } else if (targetKind === 'park') {
      truck.truckState = 'RETURNING_TO_BASE';
      truck.targetDestination = 'park';
    }
    truck.resetWatchdog();

    this.truckDriveDest = dest.clone();
    this.truckDriveKind = targetKind;
    this.truckDriveStopDist = targetKind === 'park' ? 0.9 : 1.15;

    const grid = world.getNavigationGrid();
    const snappedStart = grid.snapToNearestTruckPoint(truck.group.position);
    const snappedDest = grid.snapToNearestTruckPoint(dest);
    const path = truck.computeAStarPath(grid, snappedStart, snappedDest);

    this.moveToAStar(
      snappedDest,
      this.truckDriveStopDist,
      () => this.onTruckDriveArrived(truck, targetKind, world),
      path,
    );
  }

  private onTruckDriveArrived(
    truck: Truck,
    targetKind: 'loading_bay' | 'supermarket' | 'delivery_bay' | 'park' | 'road',
    world: WorldBridge,
  ): void {
    this.taskState = 'idle';
    this.activity = 'pushing';
    this.truckDriveDest = null;
    this.truckDriveKind = null;
    truck.stuckTimer = 0;
    truck.stuckRecalcCount = 0;

    const alignDriverToTruckYaw = (yaw: number) => {
      truck.group.rotation.y = yaw;
      const forwardX = Math.sin(yaw);
      const forwardZ = Math.cos(yaw);
      this.group.position.set(
        truck.group.position.x + forwardX * 0.95,
        0,
        truck.group.position.z + forwardZ * 0.95,
      );
      this.group.rotation.y = yaw;
    };

    if (targetKind === 'park') {
      truck.parkAtDesignatedSpot();
      truck.truckState = 'IDLE';
      truck.targetDestination = null;
      alignDriverToTruckYaw(truck.parkRotationY);
      const phase = this.driverTaskPhase;
      this.driverTaskPhase = 'none';
      if (this.profession === 'driver') {
        const sideX = truck.group.position.x - 1.35;
        const sideZ = truck.group.position.z - 0.5;
        this.detachVehicle();
        this.group.position.set(sideX, 0, sideZ);
        if (phase === 'parking_for_eat' || this.consecutiveTrips >= DRIVER_MAX_CONSECUTIVE_TRIPS) {
          this.startDriverCanteenMeal(world, DRIVER_CANTEEN_EAT_DURATION);
        } else {
          this.startDriverWaitAtRestArea(world);
        }
        return;
      }
    } else if (targetKind === 'loading_bay') {
      alignDriverToTruckYaw(getLoadingBayExitRotationY());
      world.onTruckArrivedAtLoadingBay(truck);
    } else if (targetKind === 'supermarket') {
      alignDriverToTruckYaw(getEastTownExitRotationY('supermarket'));
      world.onTruckArrivedAtSupermarket(truck);
    } else if (targetKind === 'delivery_bay') {
      const detectedArea =
        truck.getDetectedDeliveryArea() ??
        (truck.targetDestination &&
        truck.targetDestination !== 'loading_bay' &&
        truck.targetDestination !== 'park'
          ? truck.targetDestination
          : 'supermarket');
      alignDriverToTruckYaw(getEastTownExitRotationY(detectedArea));
      world.onTruckArrivedAtVipDeliveryBay(truck);
    }
    this.syncPropsVisibility();
  }

  public startDriverWaitAtRestArea(world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    if (this.attachedVehicle) {
      this.detachVehicle();
    }
    this.exitRestState(world);
    this.driverTaskPhase = 'none';
    const restArea = world.getRestArea();
    const seat = restArea.reserveSeat(this.id);
    this.taskState = 'driverGoingToRest';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToAStar(seat.approachPoint, 0.35, () => {
      this.group.position.set(seat.seatPos.x, 0, seat.seatPos.z);
      this.group.rotation.y = seat.facingYaw;
      this.taskState = 'driverWaitingAtRest';
      this.activity = 'resting';
      this.syncPropsVisibility();
    });
  }

  public clearPendingTruckDispatch(): void {
    this.pendingTruckDispatch = null;
  }

  public startDriverCanteenMeal(
    world: WorldBridge,
    duration = DRIVER_CANTEEN_EAT_DURATION,
  ): void {
    if (this.rejectIfBusyEating(world)) return;
    if (this.attachedVehicle) {
      this.detachVehicle();
    }
    this.exitRestState(world);
    const canteen = world.getCanteen();
    const seat = canteen.reserveCanteenSeat(this.id);
    this.driverTaskPhase = 'canteen_after_trips';
    this.postHarvestPhase = 'canteen';
    this.canteenTimer = duration;
    this.canteenElapsedTimer = 0;
    this.taskState = 'movingToCanteen';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToAStar(seat.approachPoint, 0.35, () => {
      this.group.position.set(seat.seatPos.x, 0, seat.seatPos.z);
      this.group.rotation.y = seat.facingYaw;
      this.taskState = 'eatingAtCanteen';
      this.activity = 'resting';
      this.canteenTimer = duration;
      this.canteenElapsedTimer = 0;
      this.syncPropsVisibility();
    });
  }

  private finishCanteenMeal(world: WorldBridge): void {
    this.canteenTimer = 0;
    this.canteenElapsedTimer = 0;
    world.completeCanteenMeal(this);
    world.getCanteen().releaseCanteenSeat(this.id);

    const walkablePoint = this.navGrid?.getNearestWalkablePoint(this.group.position);
    if (walkablePoint) {
      this.group.position.copy(walkablePoint);
    }

    this.taskState = 'idle';
    this.activity = 'idle';
    if (this.profession === 'driver' || this.driverTaskPhase === 'canteen_after_trips') {
      this.consecutiveTrips = 0;
      this.driverTaskPhase = 'none';
      this.postHarvestPhase = 'none';
      this.startResting(world, 30, 'main');
    } else {
      this.startResting(world, 30, 'main');
    }
  }

  public commandDriverBringTruckToParking(truck: Truck, world: WorldBridge): boolean {
    if (this.rejectIfBusyEating(world)) return false;
    if (this.profession !== 'driver' || this.isOnStrike || this.isDismissing() || truck.impounded) {
      return false;
    }
    this.clearAssignment(world);
    this.assignedTruckId = truck.id;
    truck.assignedDriverId = this.id;
    this.driverTaskPhase = 'boarding_new_truck';
    this.taskState = 'driverBoardingTruck';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToAStar(truck.group.position, 1.65, () => {
      if (truck.impounded || (truck.driverId && truck.driverId !== this.id)) {
        this.driverTaskPhase = 'none';
        this.startDriverWaitAtRestArea(world);
        return;
      }
      this.attachVehicle(truck);
      this.driverTaskPhase = 'parking_for_rest';
      this.commandDriveTruckTo(truck.parkPosition, 'park', world, true);
    });
    return true;
  }

  public commandDriverBoardAndDrive(
    truck: Truck,
    dest: THREE.Vector3,
    targetKind: 'loading_bay' | 'supermarket' | 'delivery_bay' | 'park' | 'road',
    world: WorldBridge,
    phaseAfterPark: 'none' | 'parking_for_rest' | 'parking_for_eat' = 'none',
  ): boolean {
    if (this.rejectIfBusyEating(world)) return false;
    if (this.profession !== 'driver' || this.isOnStrike || this.isDismissing() || truck.impounded) {
      return false;
    }
    if (this.attachedVehicle === truck) {
      this.assignedTruckId = truck.id;
      truck.assignedDriverId = this.id;
      this.driverTaskPhase = phaseAfterPark;
      this.commandDriveTruckTo(dest, targetKind, world, phaseAfterPark !== 'none');
      return true;
    }
    if (truck.driverId && truck.driverId !== this.id) {
      return false;
    }
    this.clearAssignment(world);
    this.assignedTruckId = truck.id;
    truck.assignedDriverId = this.id;
    this.pendingTruckDispatch = {
      truckId: truck.id,
      dest: dest.clone(),
      targetKind,
    };
    this.driverTaskPhase = 'boarding_for_dispatch';
    this.taskState = 'driverBoardingTruck';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToAStar(truck.group.position, 1.65, () => {
      const dispatch = this.pendingTruckDispatch;
      this.pendingTruckDispatch = null;
      if (!dispatch || dispatch.truckId !== truck.id || truck.impounded || (truck.driverId && truck.driverId !== this.id)) {
        this.driverTaskPhase = 'none';
        this.startDriverWaitAtRestArea(world);
        return;
      }
      this.attachVehicle(truck);
      this.driverTaskPhase = phaseAfterPark;
      this.commandDriveTruckTo(
        dispatch.dest,
        dispatch.targetKind,
        world,
        phaseAfterPark !== 'none',
      );
    });
    return true;
  }

  public recalculateTruckPath(world: WorldBridge): boolean {
    if (
      !this.attachedVehicle ||
      this.attachedVehicle.type !== 'truck' ||
      !this.truckDriveDest ||
      !this.truckDriveKind
    ) {
      return false;
    }
    const truck = this.attachedVehicle as Truck;
    const grid = world.getNavigationGrid();
    const snappedStart = grid.snapToNearestTruckPoint(truck.group.position);
    const snappedDest = grid.snapToNearestTruckPoint(this.truckDriveDest);
    const path = truck.computeAStarPath(grid, snappedStart, snappedDest);
    const kind = this.truckDriveKind;
    this.moveToAStar(
      snappedDest,
      this.truckDriveStopDist,
      () => this.onTruckDriveArrived(truck, kind, world),
      path,
    );
    return true;
  }

  public snapTruckToNearestRoad(world: WorldBridge): void {
    if (!this.attachedVehicle || this.attachedVehicle.type !== 'truck') return;
    const truck = this.attachedVehicle as Truck;
    const grid = world.getNavigationGrid();
    const recoveryPos = grid.findTruckRecoveryPoint(truck.group.position, this.truckDriveDest);
    truck.group.position.set(recoveryPos.x, 0, recoveryPos.z);
    const forwardX = Math.sin(truck.group.rotation.y);
    const forwardZ = Math.cos(truck.group.rotation.y);
    this.group.position.set(
      recoveryPos.x + forwardX * 0.95,
      0,
      recoveryPos.z + forwardZ * 0.95,
    );
    this.group.rotation.y = truck.group.rotation.y;
    truck.stuckRecalcCount = 0;
    truck.stuckTimer = 0;
    truck.stuckCheckPos = recoveryPos.clone();
    this.recalculateTruckPath(world);
  }

  public commandPorterStartWork(world: WorldBridge): void {
    if (this.profession !== 'porter' || this.isOnStrike || this.isDismissing()) return;
    if (world.hasServiceTruckUnloading()) {
      const truckPos = world.getServiceTruckPosition();
      if (truckPos) {
        this.cancelAction();
        this.taskState = 'porterUnloadingServiceTruck';
        this.activity = 'moving';
        this.syncPropsVisibility();
        this.moveToAStar(truckPos, 2.2, () => {
          this.activity = 'working';
        });
        return;
      }
    }
    this.cancelAction();
    this.taskState = 'porterWaiting';
    this.activity = 'moving';
    this.porterScanTimer = 0.8;
    this.syncPropsVisibility();
    const bayWaitSpot = new THREE.Vector3(BARN_LOADING_BAY.x - 2.6, 0, BARN_LOADING_BAY.z + 3.8);
    if (this.group.position.distanceToSquared(bayWaitSpot) > 2.2) {
      this.moveToAStar(bayWaitSpot, 0.7, () => {
        this.activity = 'idle';
      });
    } else {
      this.activity = 'idle';
    }
  }

  public commandLoadTruckCrate(truck: Truck, world: WorldBridge): boolean {
    if (this.rejectIfBusyEating(world)) return false;
    // Strict role isolation: ONLY Công nhân khuân vác (porter) can load trucks; Công nhân xưởng (worker) stays in processing plants.
    if (this.profession !== 'porter' || this.attachedVehicle || this.isOnStrike) return false;
    if (!truck.isAtLoadingBay()) return false;
    const batch = truck.claimPendingBatch(2);
    if (!batch) return false;

    this.clearAssignment(world);
    this.targetLoadingTruckId = truck.id;
    this.claimedLoadBatch = batch;
    this.taskState = 'fetchingTruckCargo';
    this.activity = 'moving';
    this.syncPropsVisibility();

    const barn = world.getBarn();
    this.moveToAStar(barn.interactPoint, 1.05, () => {
      const liveTruck = world.findTruckById(this.targetLoadingTruckId);
      if (!liveTruck || !liveTruck.isAtLoadingBay()) {
        if (liveTruck && this.claimedLoadBatch) {
          liveTruck.refundPendingBatch(this.claimedLoadBatch.item, this.claimedLoadBatch.qty);
        }
        this.claimedLoadBatch = null;
        this.targetLoadingTruckId = null;
        this.commandPorterStartWork(world);
        return;
      }

      const activeBatch = this.claimedLoadBatch;
      this.claimedLoadBatch = null;
      if (!activeBatch) {
        this.targetLoadingTruckId = null;
        this.commandPorterStartWork(world);
        return;
      }

      const actual = world.consumeBarnStockForTruck(activeBatch.item, activeBatch.qty);
      if (actual <= 0) {
        liveTruck.clearPendingItem(activeBatch.item);
        world.playSound('warn');
        world.spawnFloatingText(this.getHeadWorldPosition(), 'Kho hết hàng để bốc lên xe!', 'warn');
        this.continueOrFinishTruckLoading(liveTruck, world);
        return;
      }
      if (actual < activeBatch.qty || world.getBarnStockForTruckItem(activeBatch.item) <= 0) {
        liveTruck.clearPendingItem(activeBatch.item);
      }

      barn.triggerPulse();
      this.carryingTruckLoad = { item: activeBatch.item, qty: actual };
      this.taskState = 'carryingTruckCargo';
      this.activity = 'carrying';
      this.syncPropsVisibility();

      this.moveToAStar(liveTruck.group.position, 2.15, () => {
        const truckAtEnd = world.findTruckById(this.targetLoadingTruckId);
        const load = this.carryingTruckLoad;
        this.carryingTruckLoad = null;

        if (!truckAtEnd || !load) {
          if (load) world.refundBarnStockFromTruck(load.item, load.qty);
          this.targetLoadingTruckId = null;
          this.commandPorterStartWork(world);
          return;
        }

        const lookDir = new THREE.Vector3().subVectors(truckAtEnd.group.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);

        const loaded = truckAtEnd.loadTruckItem(load.item, load.qty);
        if (loaded < load.qty) {
          world.refundBarnStockFromTruck(load.item, load.qty - loaded);
        }
        if (loaded > 0) {
          this.gainWorkXp(1, world);
          world.playSound('plant');
          const def = TRUCK_CARGO_ITEMS.find((d) => d.key === load.item);
          world.spawnFloatingText(
            truckAtEnd.group.position.clone().add(new THREE.Vector3(0, 2.4, 0)),
            `+${loaded} ${def?.label ?? load.item} (${truckAtEnd.getTotalCargo()}/${truckAtEnd.capacity})`,
            'seed',
          );
        }

        this.continueOrFinishTruckLoading(truckAtEnd, world);
      });
    });

    return true;
  }

  private continueOrFinishTruckLoading(truck: Truck, world: WorldBridge): void {
    if (truck.isAtLoadingBay() && truck.hasPendingLoadOrder() && truck.canLoad()) {
      this.targetLoadingTruckId = null;
      if (this.commandLoadTruckCrate(truck, world)) {
        return;
      }
    }
    this.targetLoadingTruckId = null;
    this.carryingTruckLoad = null;
    this.claimedLoadBatch = null;
    if (this.profession === 'porter') {
      this.commandPorterStartWork(world);
      return;
    }
    this.taskState = 'idle';
    this.activity = 'idle';
    this.syncPropsVisibility();
  }

  public cancelTruckCrateLoading(truckId: string, world: WorldBridge): void {
    if (this.targetLoadingTruckId !== truckId) return;
    this.cancelAction();
    if (this.carryingTruckLoad) {
      world.refundBarnStockFromTruck(this.carryingTruckLoad.item, this.carryingTruckLoad.qty);
    }
    this.carryingTruckLoad = null;
    this.claimedLoadBatch = null;
    this.targetLoadingTruckId = null;
    if (this.profession === 'porter') {
      this.commandPorterStartWork(world);
      return;
    }
    this.taskState = 'idle';
    this.activity = 'idle';
    this.syncPropsVisibility();
  }

  public commandGoToAccountantDesk(world: WorldBridge): void {
    const office = world.getOffice();
    this.clearAssignment(world);
    this.taskState = 'movingToDesk';
    this.syncPropsVisibility();
    const deskSpot = office.interactPoint.clone().add(new THREE.Vector3(-1.35, 0, 0.2));
    this.moveToAStar(deskSpot, 0.55, () => {
      const lookDir = new THREE.Vector3().subVectors(office.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      this.taskState = 'workingAtDesk';
      this.activity = 'working';
      this.retryTimer = 2.0;
      this.syncPropsVisibility();
    });
  }

  public commandAccountantFileTax(world: WorldBridge): boolean {
    if (this.profession !== 'accountant' || this.isOnStrike || this.isDismissing()) return false;
    if (this.taskState === 'movingToTaxOffice' || this.taskState === 'filingTax') return true;
    if (!world.hasPendingTaxToFile()) return false;

    const taxOffice = world.getTaxOffice();
    this.clearAssignment(world);
    this.taskState = 'movingToTaxOffice';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToAStar(taxOffice.interactPoint, 0.9, () => {
      const lookDir = new THREE.Vector3().subVectors(taxOffice.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      taxOffice.triggerPulse();
      this.taskState = 'filingTax';
      this.activity = 'working';
      this.workTimer = 2.4;
      this.syncPropsVisibility();
      world.spawnFloatingText(
        this.getHeadWorldPosition(),
        'Kế toán đang kê khai thuế...',
        'farmer',
      );
    });
    return true;
  }

  private moveToWithSmartMotorbike(
    dest: THREE.Vector3,
    stopDist: number,
    world: WorldBridge,
    onArrival: () => void,
  ): void {
    this.clearMotorbikeReservation();

    if (this.attachedVehicle instanceof Motorbike) {
      this.activity = 'pushing';
      this.moveToAStar(dest, stopDist, onArrival);
      return;
    }

    if (!this.isMotorbikeEligible() || this.attachedVehicle !== null) {
      this.moveToAStar(dest, stopDist, onArrival);
      return;
    }

    const directDist = Math.hypot(
      dest.x - this.group.position.x,
      dest.z - this.group.position.z,
    );
    if (directDist <= MOTORBIKE_AUTO_DISTANCE_THRESHOLD) {
      this.moveToAStar(dest, stopDist, onArrival);
      return;
    }

    const freeBike = world.findFreeMotorbike?.(this.group.position) ?? null;
    if (!freeBike || freeBike.impounded || freeBike.driverId) {
      this.moveToAStar(dest, stopDist, onArrival);
      return;
    }

    const distToBike = Math.hypot(
      freeBike.group.position.x - this.group.position.x,
      freeBike.group.position.z - this.group.position.z,
    );
    const bikeToDest = Math.hypot(
      dest.x - freeBike.group.position.x,
      dest.z - freeBike.group.position.z,
    );
    const walkSpeed = Math.max(2.2, this.speed);
    const walkDirectTime = directDist / walkSpeed;
    const bikeTotalTime = distToBike / walkSpeed + bikeToDest / MOTORBIKE_SPEED;
    if (bikeTotalTime >= walkDirectTime * 0.92) {
      this.moveToAStar(dest, stopDist, onArrival);
      return;
    }

    this.reservedMotorbike = freeBike;
    const expectedState = this.taskState;
    this.moveToAStar(freeBike.group.position, 0.9, () => {
      if (this.taskState !== expectedState) {
        if (this.reservedMotorbike === freeBike) {
          this.reservedMotorbike = null;
        }
        return;
      }
      this.reservedMotorbike = null;
      if (!freeBike.impounded && !freeBike.driverId) {
        this.attachVehicle(freeBike);
        world.playSound('plant');
      }
      this.moveToAStar(dest, stopDist, onArrival);
    });
  }

  private parkAttachedMotorbikeThen(world: WorldBridge, afterPark: () => void): void {
    this.clearMotorbikeReservation();
    if (!(this.attachedVehicle instanceof Motorbike)) {
      afterPark();
      return;
    }
    const bike = this.attachedVehicle;
    const parkSpot = bike.parkPosition.clone();
    const distToPark = Math.hypot(
      parkSpot.x - this.group.position.x,
      parkSpot.z - this.group.position.z,
    );
    if (distToPark <= 1.2) {
      bike.parkAtDesignatedSpot();
      this.detachVehicle();
      afterPark();
      return;
    }
    const expectedState = this.taskState;
    this.activity = 'pushing';
    this.moveToAStar(parkSpot, 0.75, () => {
      if (this.attachedVehicle === bike) {
        bike.parkAtDesignatedSpot();
        this.detachVehicle();
      }
      if (this.taskState !== expectedState) return;
      afterPark();
    });
  }

  public commandManagerStartPatrol(world: WorldBridge): void {
    if (this.profession !== 'manager' || this.isDismissing() || this.isBusyEating) return;
    if (this.attachedVehicle instanceof Motorbike) {
      this.parkAttachedMotorbikeThen(world, () => this.commandManagerStartPatrol(world));
      return;
    }
    this.cancelAction();
    this.taskState = 'managerPatrolling';
    this.activity = 'idle';
    this.managerPauseTimer = 0.8;
    this.managerScanTimer = 1.2;
    this.syncPropsVisibility();
  }

  private tryPlanManagerRestock(world: WorldBridge): boolean {
    if (
      this.profession !== 'manager' ||
      this.isOnStrike ||
      this.isDismissing() ||
      this.isBusyEating
    ) {
      return false;
    }
    const gold = world.getGold();
    const reserveFloor = 200;
    const availableBudget = gold - reserveFloor;
    if (availableBudget <= 0) return false;

    const demands = world.getBlockedSupplyDemands(this.managerZone);
    const snap = world.getManagerInventorySnapshot(this.id);

    // Calculate 200% target (2x current shortage) minus pending service truck & co-manager orders, clamped to storage caps
    let wantWheat =
      demands.wheatSeeds > 0
        ? Math.max(0, Math.min(50 - snap.wheatSeeds - snap.pendingWheatSeeds, demands.wheatSeeds * 2 - snap.pendingWheatSeeds))
        : 0;
    let wantCorn =
      demands.cornSeeds > 0
        ? Math.max(0, Math.min(50 - snap.cornSeeds - snap.pendingCornSeeds, demands.cornSeeds * 2 - snap.pendingCornSeeds))
        : 0;
    let wantFert =
      demands.fertilizerBags > 0
        ? Math.max(0, Math.min(50 - snap.fertilizerBags - snap.pendingFertilizerBags, demands.fertilizerBags * 2 - snap.pendingFertilizerBags))
        : 0;
    let wantCans =
      demands.wateringCans > 0
        ? Math.max(0, Math.min(5 - snap.wateringCansTotal - snap.pendingWateringCans, demands.wateringCans * 2 - snap.pendingWateringCans))
        : 0;
    let wantFishFeed =
      demands.fishFeedBags > 0
        ? Math.max(0, Math.min(50 - snap.fishFeedBags - snap.pendingFishFeedBags, demands.fishFeedBags * 2 - snap.pendingFishFeedBags))
        : 0;
    let wantStraw =
      demands.strawStored > 0
        ? Math.max(0, Math.min(50 - snap.strawStored - snap.pendingStrawStored, demands.strawStored * 2 - snap.pendingStrawStored))
        : 0;
    let wantWheelbarrows =
      demands.wheelbarrows > 0
        ? Math.max(
            0,
            Math.min(
              5 - snap.wheelbarrowsTotal - snap.pendingWheelbarrows,
              demands.wheelbarrows * 2 - snap.pendingWheelbarrows,
            ),
          )
        : 0;

    let totalItems =
      wantWheat + wantCorn + wantFert + wantCans + wantFishFeed + wantStraw + wantWheelbarrows;
    if (totalItems <= 0) return false;

    const calcTotalCost = (wholesale: boolean) => {
      const wPrice = wholesale ? getWholesalePrice(CROP_CONFIG.wheat.seedCost) : CROP_CONFIG.wheat.seedCost;
      const cPrice = wholesale ? getWholesalePrice(CROP_CONFIG.corn.seedCost) : CROP_CONFIG.corn.seedCost;
      const fPrice = wholesale ? getWholesalePrice(SUPPLY_PRICES.fertilizer) : SUPPLY_PRICES.fertilizer;
      const canPrice = wholesale ? getWholesalePrice(SUPPLY_PRICES.wateringCan) : SUPPLY_PRICES.wateringCan;
      const fishFeedCost =
        (wholesale ? getWholesalePrice(SUPPLY_PRICES.fishFeed) : SUPPLY_PRICES.fishFeed) *
        wantFishFeed;
      const strawCost =
        (wholesale ? getWholesalePrice(SUPPLY_PRICES.straw) : SUPPLY_PRICES.straw) * wantStraw;
      const wbCost = SUPPLY_PRICES.wheelbarrow * wantWheelbarrows;
      return (
        wantWheat * wPrice +
        wantCorn * cPrice +
        wantFert * fPrice +
        wantCans * canPrice +
        fishFeedCost +
        strawCost +
        wbCost
      );
    };

    const trimToBudget = (wholesale: boolean) => {
      while (calcTotalCost(wholesale) > availableBudget) {
        if (wantWheelbarrows > 0) wantWheelbarrows--;
        else if (wantCans > 0) wantCans--;
        else if (wantCorn > 0) wantCorn--;
        else if (wantFishFeed > 0) wantFishFeed--;
        else if (wantFert > 0) wantFert--;
        else if (wantStraw > 0) wantStraw--;
        else if (wantWheat > 0) wantWheat--;
        else break;
      }
    };

    let useWholesale = totalItems >= 10;
    trimToBudget(useWholesale);
    totalItems = wantWheat + wantCorn + wantFert + wantCans + wantFishFeed + wantStraw + wantWheelbarrows;
    if (useWholesale && totalItems < 10) {
      useWholesale = false;
      trimToBudget(false);
      totalItems = wantWheat + wantCorn + wantFert + wantCans + wantFishFeed + wantStraw + wantWheelbarrows;
    }

    if (totalItems <= 0 || calcTotalCost(useWholesale) > availableBudget) {
      return false;
    }

    const order: AgriSupplyOrder = {};
    if (wantWheat > 0) order.wheatSeeds = wantWheat;
    if (wantCorn > 0) order.cornSeeds = wantCorn;
    if (wantFert > 0) order.fertilizerBags = wantFert;
    if (wantCans > 0) order.wateringCans = wantCans;
    if (wantFishFeed > 0) order.fishFeedBags = wantFishFeed;
    if (wantStraw > 0) order.strawStored = wantStraw;

    this.managerPendingOrder = order;
    this.managerPendingWheelbarrows = wantWheelbarrows;

    if (totalItems >= 10) {
      this.dispatchManagerToAgri(world);
    } else {
      this.dispatchManagerToMarket(world);
    }
    return true;
  }

  private dispatchManagerToMarket(world: WorldBridge): void {
    const market = world.getMarket();
    const barn = world.getBarn();
    this.taskState = 'managerGoingToMarket';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToWithSmartMotorbike(market.interactPoint, 1.0, world, () => {
      const lookDir = new THREE.Vector3().subVectors(market.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);

      const order = this.managerPendingOrder ?? {};
      const wb = this.managerPendingWheelbarrows;
      this.managerPendingOrder = null;
      this.managerPendingWheelbarrows = 0;

      const res = world.executeManagerMarketPurchase(order, wb);
      if (res.boughtItems <= 0) {
        this.parkAttachedMotorbikeThen(world, () => this.commandManagerStartPatrol(world));
        return;
      }

      this.gainWorkXp(1, world);
      market.triggerPulse();
      this.managerCarriedQty = res.boughtItems;
      this.taskState = 'managerReturningToBarn';
      this.activity = 'carrying';
      this.syncPropsVisibility();

      this.moveToWithSmartMotorbike(barn.interactPoint, 1.05, world, () => {
        const qty = this.managerCarriedQty || res.boughtItems;
        this.managerCarriedQty = 0;
        barn.triggerPulse();
        world.playSound('harvest');
        world.spawnFloatingText(
          barn.group.position.clone().add(new THREE.Vector3(0, 4.1, 0)),
          `Quản lý (${MANAGER_ZONE_LABELS[this.managerZone]}) đã bổ sung ${qty} vật tư`,
          'farmer',
        );
        this.parkAttachedMotorbikeThen(world, () => this.commandManagerStartPatrol(world));
      });
    });
  }

  private dispatchManagerToAgri(world: WorldBridge): void {
    const agri = world.getAgriCenter();
    this.taskState = 'managerGoingToAgri';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToWithSmartMotorbike(agri.interactPoint, 1.1, world, () => {
      const lookDir = new THREE.Vector3().subVectors(agri.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);

      const order = this.managerPendingOrder ?? {};
      const wb = this.managerPendingWheelbarrows;
      this.managerPendingOrder = null;
      this.managerPendingWheelbarrows = 0;

      const res = world.executeManagerAgriWholesale(order, wb);
      if (res.orderedItems > 0) {
        this.gainWorkXp(1, world);
        agri.triggerPulse();
        world.spawnFloatingText(
          agri.group.position.clone().add(new THREE.Vector3(0, 4.3, 0)),
          `Quản lý (${MANAGER_ZONE_LABELS[this.managerZone]}) đặt sỉ ${res.orderedItems} vật tư`,
          'farmer',
        );
      }
      this.parkAttachedMotorbikeThen(world, () => this.commandManagerStartPatrol(world));
    });
  }

  public hasFishManagerTaskForPond(pondId: string): boolean {
    return this.fishManagerTaskQueue.some((t) => t.pondId === pondId);
  }

  public getPendingFishManagerPurchaseCost(): number {
    return this.fishManagerTaskQueue.reduce((sum, task) => {
      if (task.source !== 'barn' && task.status === 'APPROVED') {
        return sum + Math.max(0, task.totalCost);
      }
      return sum;
    }, 0);
  }

  public commandFishManagerStartPatrol(world: WorldBridge): void {
    if (this.profession !== 'fish_manager' || this.isDismissing() || this.isBusyEating) return;
    if (this.fishManagerTaskQueue.length > 0 && !this.isOnStrike) {
      this.processNextFishManagerTask(world);
      return;
    }
    if (this.attachedVehicle instanceof Motorbike) {
      this.parkAttachedMotorbikeThen(world, () => this.commandFishManagerStartPatrol(world));
      return;
    }
    this.cancelAction();
    this.taskState = 'fishManagerPatrolling';
    this.activity = 'idle';
    this.fishManagerPauseTimer = 0.6;
    this.fishManagerScanTimer = 0.8;
    this.syncPropsVisibility();
  }

  public enqueueFishManagerTask(task: FishManagerTask, world: WorldBridge): boolean {
    if (
      this.profession !== 'fish_manager' ||
      this.isDismissing() ||
      this.isBusyEating
    ) {
      return false;
    }
    if (this.hasFishManagerTaskForPond(task.pondId)) return false;

    this.fishManagerTaskQueue.push({ ...task });
    const isBusyWithQueue =
      this.taskState === 'fishManagerBuyingFry' || this.taskState === 'fishManagerStockingPond';
    if (!isBusyWithQueue && !this.isOnStrike) {
      this.processNextFishManagerTask(world);
    }
    return true;
  }

  private resumeFishManagerStockDropoff(
    task: FishManagerTask,
    pond: FishPond,
    world: WorldBridge,
  ): void {
    this.cancelAction();
    this.taskState = 'fishManagerStockingPond';
    this.activity = 'carrying';
    this.syncPropsVisibility();

    this.moveToWithSmartMotorbike(pond.interactPoint, 1.0, world, () => {
      const lookDir = new THREE.Vector3().subVectors(pond.center, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);

      const count = this.carryingFryCount;
      const species = this.carryingFrySpecies ?? task.fishType;
      this.carryingFryCount = 0;
      this.carryingFrySpecies = null;
      this.syncPropsVisibility();

      if (count > 0) {
        const stocked = world.completeFishManagerPondStock(task.proposalId, pond, species, count);
        if (stocked > 0) this.gainWorkXp(1, world);
      } else {
        world.releaseFishPondWaitingForStock(task.pondId);
      }

      this.fishManagerTaskQueue = this.fishManagerTaskQueue.filter(
        (t) => t.proposalId !== task.proposalId && t.pondId !== task.pondId,
      );
      this.processNextFishManagerTask(world);
    });
  }

  public processNextFishManagerTask(world: WorldBridge): void {
    if (
      this.profession !== 'fish_manager' ||
      this.isOnStrike ||
      this.isDismissing() ||
      this.isBusyEating
    ) {
      return;
    }
    this.cancelAction();

    while (this.fishManagerTaskQueue.length > 0) {
      const task = this.fishManagerTaskQueue[0];
      const livePond = world.findFishPondById(task.pondId);
      if (
        !livePond ||
        !livePond.isDug ||
        livePond.progressionLocked ||
        livePond.waterDirty ||
        livePond.fishCount > 0
      ) {
        world.releaseFishPondWaitingForStock(task.pondId);
        this.fishManagerTaskQueue.shift();
        continue;
      }

      if (task.source === 'barn') {
        task.status = 'BUYING';
        const barn = world.getBarn();
        this.taskState = 'fishManagerBuyingFry';
        this.activity = 'moving';
        this.syncPropsVisibility();

        this.moveToWithSmartMotorbike(barn.interactPoint, 1.0, world, () => {
          const checkPond = world.findFishPondById(task.pondId);
          if (
            !checkPond ||
            !checkPond.isDug ||
            checkPond.progressionLocked ||
            checkPond.waterDirty ||
            checkPond.fishCount > 0
          ) {
            world.releaseFishPondWaitingForStock(task.pondId);
            this.fishManagerTaskQueue.shift();
            this.processNextFishManagerTask(world);
            return;
          }
          const stockRes = world.stockFishPondFromBarn(checkPond, task.quantity);
          if (stockRes.count <= 0) {
            world.releaseFishPondWaitingForStock(task.pondId);
            this.fishManagerTaskQueue.shift();
            this.processNextFishManagerTask(world);
            return;
          }
          task.status = 'STOCKING';
          this.carryingFrySpecies = stockRes.species;
          this.carryingFryCount = stockRes.count;
          barn.triggerPulse();
          this.resumeFishManagerStockDropoff(task, checkPond, world);
        });
        return;
      }

      task.status = 'BUYING';
      const agri = world.getAgriCenter();
      this.taskState = 'fishManagerBuyingFry';
      this.activity = 'moving';
      this.syncPropsVisibility();

      this.moveToWithSmartMotorbike(agri.interactPoint, 1.1, world, () => {
        const lookDir = new THREE.Vector3().subVectors(agri.group.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);

        const pickup = world.executeFishManagerTaskPickup(task);
        if (!pickup || pickup.count <= 0) {
          world.releaseFishPondWaitingForStock(task.pondId);
          this.fishManagerTaskQueue = this.fishManagerTaskQueue.filter(
            (t) => t.proposalId !== task.proposalId && t.pondId !== task.pondId,
          );
          this.processNextFishManagerTask(world);
          return;
        }

        agri.triggerPulse();
        this.carryingFrySpecies = pickup.species;
        this.carryingFryCount = pickup.count;
        this.resumeFishManagerStockDropoff(task, pickup.pond, world);
      });
      return;
    }

    this.commandFishManagerStartPatrol(world);
  }

  public commandFishManagerStockFromBarn(pond: FishPond, world: WorldBridge): void {
    if (this.profession !== 'fish_manager' || this.isOnStrike || this.isDismissing()) return;
    if (this.hasFishManagerTaskForPond(pond.id)) return;
    pond.markWaitingForStock(pond.species);
    this.enqueueFishManagerTask(
      {
        proposalId: `barn-${pond.id}-${Date.now()}`,
        pondId: pond.id,
        fishType: pond.species,
        quantity: pond.getMaxFish(),
        totalCost: 0,
        source: 'barn',
        status: 'APPROVED',
      },
      world,
    );
  }

  private commandFishManagerTreatPond(pond: FishPond, world: WorldBridge): void {
    if (this.profession !== 'fish_manager' || this.isOnStrike || this.isDismissing()) return;
    this.cancelAction();
    this.taskState = 'fishManagerPatrolling';
    this.activity = 'moving';
    this.syncPropsVisibility();
    this.moveToWithSmartMotorbike(world.getFishWarehouse().interactPoint, 1.0, world, () => {
      if (world.treatFishPond(pond)) {
        this.gainWorkXp(1, world);
        world.spawnFloatingText(
          pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
          `Đã chữa bệnh cho ${pond.label}`,
          'water',
        );
      }
      this.commandFishManagerStartPatrol(world);
    });
  }

  public commandBuyerStartWork(world: WorldBridge): void {
    if (this.profession !== 'buyer' || this.isDismissing()) return;
    if (this.attachedVehicle instanceof Motorbike) {
      this.parkAttachedMotorbikeThen(world, () => this.commandBuyerStartWork(world));
      return;
    }
    this.cancelAction();
    this.taskState = 'buyerPatrolling';
    this.activity = 'idle';
    this.buyerPauseTimer = 0.7;
    this.buyerScanTimer = 1.2;
    this.syncPropsVisibility();
  }

  public dispatchBuyerExecuteProposal(proposalId: string, world: WorldBridge): void {
    if (this.profession !== 'buyer' || this.isOnStrike || this.isDismissing()) return;
    const agri = world.getAgriCenter();
    this.cancelAction();
    this.buyerPendingProposalId = proposalId;
    this.taskState = 'buyerBuyingProposal';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToWithSmartMotorbike(agri.interactPoint, 1.1, world, () => {
      const lookDir = new THREE.Vector3().subVectors(agri.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      const pid = this.buyerPendingProposalId;
      this.buyerPendingProposalId = null;
      const res = world.completeBuyerDailyProcurement(this, pid);
      if (res.orderedItems > 0) {
        this.gainWorkXp(1, world);
        agri.triggerPulse();
      }
      this.parkAttachedMotorbikeThen(world, () => this.commandBuyerStartWork(world));
    });
  }

  private dispatchBuyerBuyTools(world: WorldBridge): void {
    if (this.profession !== 'buyer' || this.isOnStrike || this.isDismissing()) return;
    const agri = world.getAgriCenter();
    this.cancelAction();
    this.taskState = 'buyerBuyingTools';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToWithSmartMotorbike(agri.interactPoint, 1.1, world, () => {
      const lookDir = new THREE.Vector3().subVectors(agri.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      const res = world.executeBuyerToolRestock(this);
      if (res.boughtItems > 0) {
        this.gainWorkXp(1, world);
        agri.triggerPulse();
      }
      this.parkAttachedMotorbikeThen(world, () => this.commandBuyerStartWork(world));
    });
  }

  public commandSalesStartWork(world: WorldBridge): void {
    if (!isSalesProfession(this.profession) || this.isDismissing() || this.isBusyEating) return;
    if (this.profession === 'retail_sales' && this.hasSalesCarryBundle() && this.salesCarryBundle) {
      this.dispatchSalesRetailToMarket(world);
      return;
    }
    if (this.attachedVehicle instanceof Motorbike) {
      this.parkAttachedMotorbikeThen(world, () => this.commandSalesStartWork(world));
      return;
    }
    this.cancelAction();
    this.taskState = 'salesMonitoring';
    this.activity = 'moving';
    this.salesScanTimer = 1.2;
    this.salesWaitTimer = 0;
    this.syncPropsVisibility();

    const office = world.getOffice();
    const xShift = this.profession === 'wholesale_sales' ? 1.5 : 0.4;
    const standPoint = office.interactPoint.clone().add(new THREE.Vector3(xShift, 0, 0.35));
    if (this.group.position.distanceToSquared(standPoint) > 4.0) {
      this.moveToAStar(standPoint, 0.75, () => {
        const lookDir = new THREE.Vector3().subVectors(office.group.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        this.activity = 'idle';
      });
    } else {
      this.activity = 'idle';
    }
  }

  public commandSalesVipMarketing(world: WorldBridge): void {
    if (
      !isSalesProfession(this.profession) ||
      this.isOnStrike ||
      this.isDismissing() ||
      this.isBusyEating
    ) {
      return;
    }
    if (this.profession !== 'wholesale_sales') {
      world.playSound('warn');
      world.spawnFloatingText(
        this.getHeadWorldPosition(),
        'Chỉ Nhân viên Bán Sỉ mới tiếp thị Hợp đồng VIP!',
        'warn',
      );
      return;
    }
    if (this.hasSalesCarryBundle() && this.salesCarryBundle) {
      world.refundSalesBundleToBarn(this.salesCarryBundle);
      this.salesCarryBundle = null;
    }
    this.cancelAction();
    this.salesVipMarketingRemaining = 45;
    this.salesVipMarketingStops = world.getVipMarketingPoints();
    this.salesVipMarketingStopIndex = 0;
    this.taskState = 'salesVipMarketing';
    this.activity = 'moving';
    this.syncPropsVisibility();
  }

  private completeSalesVipMarketing(world: WorldBridge): void {
    world.generateVipContract(this);
    this.salesVipMarketingRemaining = 0;
    this.salesVipMarketingStops = [];
    this.salesVipMarketingStopIndex = 0;
    this.taskState = 'salesVipReturning';
    this.activity = 'moving';
    if (this.attachedVehicle instanceof Motorbike) {
      this.parkAttachedMotorbikeThen(world, () => this.commandSalesStartWork(world));
      return;
    }
    this.moveToAStar(world.getOffice().interactPoint, 0.9, () => {
      this.commandSalesStartWork(world);
    });
  }

  private resumeSalesVipMarketing(world: WorldBridge, remaining: number): void {
    this.cancelAction();
    this.salesVipMarketingRemaining = Math.max(0, remaining);
    this.salesVipMarketingStops = world.getVipMarketingPoints();
    this.salesVipMarketingStopIndex = 0;
    this.taskState = 'salesVipMarketing';
    this.activity = 'moving';
    this.syncPropsVisibility();
  }

  public commandSalesNegotiateSeafood(world: WorldBridge): void {
    if (
      !isSalesProfession(this.profession) ||
      this.isOnStrike ||
      this.isDismissing() ||
      this.isBusyEating
    ) {
      return;
    }
    if (this.profession !== 'wholesale_sales') {
      world.playSound('warn');
      world.spawnFloatingText(
        this.getHeadWorldPosition(),
        'Chỉ Nhân viên Bán Sỉ mới đàm phán Hợp đồng Thủy sản!',
        'warn',
      );
      return;
    }
    if (this.hasSalesCarryBundle() && this.salesCarryBundle) {
      world.refundSalesBundleToBarn(this.salesCarryBundle);
      this.salesCarryBundle = null;
    }
    this.cancelAction();
    const plant = world.getSeafoodPlant();
    this.taskState = 'salesNegotiatingSeafood';
    this.activity = 'moving';
    this.syncPropsVisibility();

    this.moveToWithSmartMotorbike(plant.interactPoint, 1.0, world, () => {
      const lookDir = new THREE.Vector3().subVectors(plant.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
      plant.triggerPulse();
      world.completeSalesSeafoodNegotiation(this);
      this.parkAttachedMotorbikeThen(world, () => this.commandSalesStartWork(world));
    });
  }

  private dispatchSalesRetailToMarket(world: WorldBridge): void {
    const market = world.getMarket();
    this.taskState = 'salesSellingAtMarket';
    this.activity = 'carrying';
    this.syncPropsVisibility();

    this.moveToWithSmartMotorbike(market.interactPoint, 1.0, world, () => {
      const lookDir = new THREE.Vector3().subVectors(market.group.position, this.group.position);
      this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);

      const bundle = this.salesCarryBundle ?? {};
      this.salesCarryBundle = null;
      const res = world.sellSalesBundleAtMarket(bundle, this);
      market.triggerPulse();
      if (res.totalGold > 0) {
        world.playSound('coin');
        world.spawnFloatingText(
          market.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
          `NV Bán lẻ +${res.totalGold}V (${res.itemCount} món dư)`,
          'gold',
        );
      }
      this.parkAttachedMotorbikeThen(world, () => this.commandSalesStartWork(world));
    });
  }

  private runSalesMonitoringTick(world: WorldBridge): void {
    if (!isSalesProfession(this.profession) || this.isOnStrike || this.isDismissing()) return;

    let contractStatus = world.tryCoordinateSalesContract(this);
    if (contractStatus.status === 'none' && this.profession === 'wholesale_sales') {
      const created = world.runWholesaleProactiveMarketing?.(this);
      if (created) {
        contractStatus = world.tryCoordinateSalesContract(this);
      }
    }
    if (contractStatus.status !== 'none') {
      this.taskState = 'salesCoordinatingContract';
      const priorityVip = world.isVipContractPrioritized(this.salesActiveContractId);
      const prospectingMultiplier = this.salesLevel >= 4 ? 0.8 : 1;
      this.salesWaitTimer =
        (contractStatus.status === 'dispatched'
          ? 3.5
          : priorityVip
            ? 0.75
            : 2.2) * prospectingMultiplier;
      this.syncPropsVisibility();
      return;
    }

    if (this.profession !== 'retail_sales') {
      return;
    }

    const bundle = world.claimSalesMarketSurplus(10);
    if (bundle) {
      this.salesCarryBundle = bundle;
      this.taskState = 'salesFetchingMarketGoods';
      this.activity = 'moving';
      this.syncPropsVisibility();

      const barn = world.getBarn();
      this.moveToWithSmartMotorbike(barn.interactPoint, 1.05, world, () => {
        if (!this.hasSalesCarryBundle()) {
          this.parkAttachedMotorbikeThen(world, () => this.commandSalesStartWork(world));
          return;
        }
        barn.triggerPulse();
        world.playSound('harvest');
        this.dispatchSalesRetailToMarket(world);
      });
    }
  }

  public commandAutoHaulToMarket(world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    const barn = world.getBarn();
    const market = world.getMarket();
    this.clearAssignment(world);
    this.taskState = 'fetchingMarketCargo';
    this.syncPropsVisibility();

    const runMarketDelivery = () => {
      this.taskState = 'haulingToMarket';
      this.activity = this.attachedVehicle ? 'pushing' : 'carrying';
      const path = this.attachedVehicle
        ? this.attachedVehicle.computeAStarPath(world.getNavigationGrid(), this.group.position, market.interactPoint)
        : undefined;
      this.moveToAStar(market.interactPoint, 0.95, () => {
        const lookDir = new THREE.Vector3().subVectors(market.group.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);

        let extraWheat = 0;
        let extraCorn = 0;
        if (this.attachedVehicle) {
          const unloaded = this.attachedVehicle.unloadAll();
          extraWheat = unloaded.wheat;
          extraCorn = unloaded.corn;
        } else if (this.carryingCrop === 'wheat') {
          extraWheat = 1;
          this.carryingCrop = null;
        } else if (this.carryingCrop === 'corn') {
          extraCorn = 1;
          this.carryingCrop = null;
        }

        const result = world.sellCashProduceExcludingFeed(extraWheat, extraCorn);
        market.triggerPulse();
        if (result.totalGold > 0) {
          world.playSound('coin');
          world.spawnFloatingText(
            market.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
            `Tài xế bán +${result.totalGold} Vàng`,
            'gold',
          );
        } else {
          world.playSound('warn');
          world.spawnFloatingText(this.getHeadWorldPosition(), 'Kho chưa có hàng để bán!', 'warn');
        }
        this.taskState = 'idle';
        this.activity = this.attachedVehicle ? 'pushing' : 'idle';
        this.syncPropsVisibility();
      }, path);
    };

    const pickPath = this.attachedVehicle
      ? this.attachedVehicle.computeAStarPath(world.getNavigationGrid(), this.group.position, barn.interactPoint)
      : undefined;
    this.moveToAStar(barn.interactPoint, 1.0, () => {
      barn.triggerPulse();
      runMarketDelivery();
    }, pickPath);
  }

  public commandTractorPlowRow(plots: FarmPlot[], cropType: CropType, world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    if (!this.attachedVehicle || this.attachedVehicle.type !== 'tractor' || plots.length === 0) return;
    this.clearAssignment(world);
    this.assignedCropType = cropType;
    this.tractorTargetPlotIds = plots.map((p) => p.id);
    this.taskState = 'movingToTractorPlow';
    this.activity = 'pushing';
    this.syncPropsVisibility();

    const anchorPlot = plots[0];
    const path = this.attachedVehicle.computeAStarPath(
      world.getNavigationGrid(),
      this.group.position,
      anchorPlot.position,
    );
    this.moveToAStar(
      anchorPlot.position,
      PLOT_ARRIVAL_THRESHOLD,
      () => {
        const lookDir = new THREE.Vector3().subVectors(anchorPlot.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        this.taskState = 'tractorPlowing';
        this.activity = 'working';
        this.workTimer = 1.0;
      },
      path,
    );
  }

  public commandInteractBuilding(building: Building, world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    if (this.attachedVehicle?.type === 'truck') {
      if (building.type === 'barn') {
        this.commandDriveTruckTo(
          new THREE.Vector3(BARN_LOADING_BAY.x, 0, BARN_LOADING_BAY.z),
          'loading_bay',
          world,
        );
      } else if (
        building.type === 'supermarket' ||
        building.type === 'residential_area' ||
        building.type === 'fine_dining' ||
        building.type === 'grand_hotel' ||
        building.type === 'seafood_plant'
      ) {
        const bay =
          building.type === 'supermarket'
            ? EAST_TOWN_BAYS.supermarket
            : building.type === 'residential_area'
              ? EAST_TOWN_BAYS.residentialArea
              : building.type === 'fine_dining'
                ? EAST_TOWN_BAYS.fineDining
                : building.type === 'grand_hotel'
                  ? EAST_TOWN_BAYS.grandHotel
                  : EAST_TOWN_BAYS.seafoodPlant;
        this.commandDriveTruckTo(
          new THREE.Vector3(bay.x, 0, bay.z),
          building.type === 'supermarket' ? 'supermarket' : 'delivery_bay',
          world,
        );
      } else if (building.type === 'transport_company') {
        this.commandDriveTruckTo(this.attachedVehicle.parkPosition, 'park', world);
      } else {
        world.playSound('warn');
        world.spawnFloatingText(
          this.getHeadWorldPosition(),
          'Xe tải chỉ di chuyển tới Bãi bốc hàng, Công ty Vận Tải, Siêu Thị & Nhà Máy Thủy Sản!',
          'warn',
        );
      }
      return;
    }

    if (building.type === 'market') {
      if (this.profession === 'driver' && !this.hasAnyCargo()) {
        this.commandAutoHaulToMarket(world);
        return;
      }
      if (!this.attachedVehicle && !this.hasAnyCargo()) {
        this.commandGoToGround(building.interactPoint, world);
        return;
      }
      this.clearAssignment(world);
      this.taskState = 'goingToMarket';
      this.syncPropsVisibility();

      const path = this.attachedVehicle
        ? this.attachedVehicle.computeAStarPath(world.getNavigationGrid(), this.group.position, building.interactPoint)
        : undefined;

      this.moveToAStar(building.interactPoint, 0.9, () => {
        const lookDir = new THREE.Vector3().subVectors(building.group.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);

        let extraWheat = 0;
        let extraCorn = 0;
        if (this.attachedVehicle) {
          const unloaded = this.attachedVehicle.unloadAll();
          extraWheat = unloaded.wheat;
          extraCorn = unloaded.corn;
        } else if (this.carryingCrop === 'wheat') {
          extraWheat = 1;
          this.carryingCrop = null;
        } else if (this.carryingCrop === 'corn') {
          extraCorn = 1;
          this.carryingCrop = null;
        }

        const result = world.sellCarriedCrops(extraWheat, extraCorn);
        building.triggerPulse();
        if (result.totalGold > 0) {
          world.playSound('coin');
          world.spawnFloatingText(
            building.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
            `+${result.totalGold} Vàng`,
            'gold',
          );
        }
        world.openShop('market');
        this.taskState = 'idle';
        this.activity = this.attachedVehicle ? 'pushing' : 'idle';
        this.syncPropsVisibility();
      }, path);
      return;
    }

    if (building.type === 'barn') {
      if (this.hasAnyCargo()) {
        this.commandDeliverToBarn(world, false);
      } else if (this.profession === 'accountant') {
        this.commandGoToAccountantDesk(world);
      } else {
        this.commandGoToGround(building.interactPoint, world);
      }
      return;
    }

    this.commandGoToGround(building.interactPoint, world);
  }

  public commandPlot(plot: FarmPlot, world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    if (plot.locked) {
      world.playSound('warn');
      world.spawnFloatingText(
        plot.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
        'Ô đất chưa thuê / mua!',
        'warn',
      );
      return;
    }
    const preferred = world.getPreferredSeedType();
    const isBlankPlot = plot.state === 'UNPLOWED' || plot.state === 'PLOWED';
    const crop =
      isBlankPlot && !plot.assignedFarmerId
        ? (preferred ?? 'wheat')
        : !isBlankPlot
          ? plot.cropType
          : plot.assignedCropType || preferred || 'wheat';

    if (this.attachedVehicle?.type === 'tractor' && isBlankPlot) {
      const rowPlots = world
        .findRowPlotsForPlot(plot)
        .filter((p) => !p.locked && (p.state === 'UNPLOWED' || p.state === 'PLOWED'));
      if (rowPlots.length > 0) {
        this.commandTractorPlowRow(rowPlots, crop, world);
        return;
      }
    }

    this.assignToPlot(plot, crop, world);
  }

  public commandPen(pen: LivestockPen, world: WorldBridge): void {
    if (this.rejectIfBusyEating(world)) return;
    this.assignToPen(pen, world);
  }

  public commandProcessor(processor: ProcessingPlant, world: WorldBridge): boolean {
    if (this.rejectIfBusyEating(world)) return false;
    return this.assignToProcessor(processor, world);
  }

  public commandFishPond(pond: FishPond, world: WorldBridge): boolean {
    if (this.rejectIfBusyEating(world)) return false;
    return this.assignToFishPond(pond, world);
  }

  public getStatusText(world?: WorldBridge): string {
    if (this.isOnStrike) {
      return 'Đình công — Ngừng làm việc do nợ lương!';
    }
    const plot = this.assignedPlotId && world ? world.findPlotById(this.assignedPlotId) : null;
    const pen = this.assignedPenId && world ? world.findPenById(this.assignedPenId) : null;
    const pond =
      this.assignedFishPondId && world ? world.findFishPondById(this.assignedFishPondId) : null;
    const proc =
      this.assignedProcessorId && world ? world.findProcessorById(this.assignedProcessorId) : null;
    switch (this.taskState) {
      case 'idle':
        if (this.attachedVehicle) {
          return this.attachedVehicle.type === 'truck'
            ? `Đang ngồi cabin ${this.attachedVehicle.name} (${this.attachedVehicle.getTotalCargo()}/${this.attachedVehicle.capacity})`
            : this.attachedVehicle.type === 'motorbike'
              ? `Đang đi ${this.attachedVehicle.name} (${MOTORBIKE_SPEED} ô/s)`
              : this.attachedVehicle.type === 'tractor'
                ? 'Rảnh — Đang lái Máy Cày Mini'
                : this.attachedVehicle.type === 'tiller'
                  ? 'Rảnh — Đang giữ Máy Xới Đất'
                  : 'Rảnh — Đang giữ Xe cút kít';
        }
        if (this.profession === 'worker') {
          return 'Rảnh việc — Chờ phân công máy';
        }
        return 'Rảnh — Chờ phân công';
      case 'drivingTruck':
        return 'Đang lái Xe Tải trên đường nhựa';
      case 'fetchingTruckCargo':
        return 'Đang chạy vào Nhà Kho lấy kiện hàng';
      case 'carryingTruckCargo':
        return 'Đang bốc kiện hàng lên thùng Xe Tải';
      case 'movingToGround':
        return 'Đang di chuyển theo lệnh';
      case 'movingToVehicle':
        return 'Đang đi nhận phương tiện';
      case 'goingToMarket':
      case 'haulingToMarket':
        return 'Đang chở nông sản ra Khu Chợ Quê';
      case 'fetchingMarketCargo':
        return 'Đang về Nhà Kho bốc hàng ra Chợ Quê';
      case 'movingToDesk':
        return 'Đang đi tới bàn giấy Kế toán ở Nhà Kho';
      case 'workingAtDesk':
        return 'Đang quyết toán sổ sách (-15% chi phí)';
      case 'movingToTaxOffice':
        return 'Đang đi bộ tới Chi Cục Thuế nộp thuế (-20%)';
      case 'filingTax':
        return `Đang làm thủ tục kê khai & nộp thuế (${Math.max(1, Math.ceil(this.workTimer))}s)`;
      case 'movingToTractorPlow':
        return 'Đang lái Máy Cày Mini ra dãy ruộng';
      case 'tractorPlowing':
        return 'Đang cày & gieo hạt đồng thời 3 ô đất';
      case 'fetchingTiller':
        return 'Đang đi lấy máy xới đất';
      case 'waitingTiller':
        return `Đang chờ máy xới rảnh (${Math.max(1, Math.ceil(this.tillerWaitTimer))}s nữa sẽ cuốc tay)`;
      case 'movingToTill':
        return `Đang đẩy máy xới ra ${plot?.label ?? 'ruộng'}`;
      case 'tilling':
        return `Đang xới đất tạo luống (${Math.max(1, Math.ceil(this.workTimer))}s)`;
      case 'movingToHoe':
        return `Đang cầm cuốc ra ${plot?.label ?? 'ruộng'} xới đất`;
      case 'hoeing':
        return `Đang xới đất tạo luống bằng cuốc (${Math.max(1, Math.ceil(this.workTimer))}s)`;
      case 'returningTiller':
        return 'Đang mang máy xới trả về chỗ đậu';
      case 'fetchingSeed':
        return `Đang về Nhà Kho lấy hạt ${CROP_CONFIG[this.assignedCropType].label}`;
      case 'waitingSeed':
        return `Chờ mua thêm hạt ${CROP_CONFIG[this.assignedCropType].label}`;
      case 'movingToPlant':
        return `Đang ra ${plot?.label ?? 'ruộng'} để gieo hạt`;
      case 'planting':
        return `Đang gieo hạt ${CROP_CONFIG[this.assignedCropType].label}`;
      case 'fetchingCan':
      case 'fetchingPenCan':
        return 'Đang về Nhà Kho lấy bình tưới nước';
      case 'waitingCan':
      case 'waitingPenCan':
        return 'Chờ bình tưới nước rảnh tại kho';
      case 'movingToPond':
      case 'movingToPondForPen':
        return 'Đang đi lấy nước tại hồ';
      case 'scoopingWater':
      case 'scoopingWaterForPen':
        return 'Đang múc đầy nước tại hồ';
      case 'movingToWater':
        return `Đang mang nước ra ${plot?.label ?? 'ruộng'}`;
      case 'watering':
        return 'Đang tưới nước cho cây';
      case 'fetchingFertilizer':
        return 'Đang về Nhà Kho lấy phân bón';
      case 'waitingFertilizer':
        return 'Chờ mua thêm phân bón tại Chợ';
      case 'movingToFertilizer':
        return `Đang mang phân bón ra ${plot?.label ?? 'ruộng'}`;
      case 'fertilizing':
        return 'Đang bón phân cho cây';
      case 'waitingCare': {
        if (!plot) return 'Đang theo dõi ruộng';
        const cfg = CROP_CONFIG[plot.cropType];
        if (plot.careCycle < cfg.careCycles) {
          const sec = Math.max(0, Math.ceil(plot.careCycle * cfg.careInterval - plot.growthTimer));
          return `Chờ cây lớn: ${sec}s (Đợt ${plot.careCycle}/${cfg.careCycles})`;
        }
        const rem = Math.max(0, Math.ceil(cfg.growDuration - plot.growthTimer));
        return `Chờ cây chín: ${rem}s`;
      }
      case 'fetchingVehicle':
        return 'Đang đi lấy xe để thu hoạch';
      case 'waitingVehicle':
        return 'Đang chờ xe rảnh';
      case 'movingToHarvest':
        return `Đang đưa xe ra ${plot?.label ?? 'ruộng'} thu hoạch`;
      case 'harvesting':
        return 'Đang thu hoạch chất lên xe';
      case 'deliveringToBarn':
        return 'Đang đưa nông sản về Nhà Kho';
      case 'returningVehicle':
        return 'Đang trả xe về chỗ cũ';
      // Livestock states
      case 'waitingAnimals': {
        if (!pen) return 'Đang trông chuồng trại';
        if (pen.animalCount <= 0) return `Chờ thả giống vào ${pen.label}`;
        if (pen.healthBlocked) return `${pen.label} ngừng sản xuất (Chờ Bác sĩ Thú y!)`;
        const rem = Math.max(
          0,
          Math.ceil(LIVESTOCK_CONFIG[pen.type].produceDuration - pen.productionTimer),
        );
        return `Trông ${pen.label}: Thu hoạch sau ${rem}s`;
      }
      case 'fetchingPenFeed':
        return `Đang về Kho lấy ${pen?.type === 'chicken_coop' ? 'Lúa mì / Ngô' : 'Rơm / Cỏ tươi'}`;
      case 'waitingPenFeed':
        return `Thiếu thức ăn (${pen?.type === 'chicken_coop' ? 'Lúa mì / Ngô' : 'Rơm / Cỏ tươi'})`;
      case 'movingToPasture':
        return 'Đang chạy sang Đồng cỏ để cắt Cỏ tươi cho Bò';
      case 'cuttingGrass':
        return `Đang cắt Cỏ tươi tại Đồng cỏ (${Math.max(1, Math.ceil(this.workTimer))}s)`;
      case 'returningWithGrass':
        return `Đang mang Cỏ tươi về cho ${pen?.label ?? 'Chuồng Bò'} ăn`;
      case 'movingToFeedPen':
        return `Đang mang thức ăn vào ${pen?.label ?? 'chuồng'}`;
      case 'feedingPen':
        return `Đang cho vật nuôi ăn (${pen?.label ?? 'chuồng'})`;
      case 'movingToWaterPen':
        return `Đang mang nước vào ${pen?.label ?? 'chuồng'}`;
      case 'wateringPen':
        return `Đang đổ nước vào máng (${pen?.label ?? 'chuồng'})`;
      case 'fetchingShovel':
        return 'Đang về Nhà Kho lấy Xẻng dọn chuồng';
      case 'movingToCleanPen':
        return `Đang mang xẻng vào dọn ${pen?.label ?? 'chuồng'}`;
      case 'cleaningPen':
        return 'Đang xúc dọn chất thải chuồng';
      case 'deliveringWasteToBarn':
        return 'Đang mang chất thải về Kho ủ thành Phân bón';
      case 'movingToCollectPen':
        return `Đang vào ${pen?.label ?? 'chuồng'} thu hoạch`;
      case 'collectingPen':
        return `Đang thu ${pen?.type === 'chicken_coop' ? 'Trứng gà' : 'Sữa bò'}`;
      case 'deliveringProductToBarn':
        return 'Đang mang Trứng/Sữa cất vào Nhà Kho';
      case 'waitingFishPond':
        return pond ? pond.getStatusText() : 'Đang trông Ao Nuôi Cá';
      case 'fetchingPondCleanTool':
        return 'Đang về Nhà Kho lấy dụng cụ vệ sinh ao';
      case 'movingToCleanPond':
        return `Đang ra ${pond?.label ?? 'Ao cá'} dọn bùn & vệ sinh nước`;
      case 'cleaningPond':
        return `Đang vệ sinh ao cá (${Math.max(1, Math.ceil(this.workTimer))}s)`;
      case 'fetchingFishFry':
        return `Đang về Kho lấy cá giống ${pond ? FISH_CONFIG[pond.species].label : ''}`;
      case 'waitingFishFry':
        return world?.hasActiveFishManager()
          ? `Đang chờ Quản lý Ao Cá duyệt & thả giống ${pond ? FISH_CONFIG[pond.species].label : ''}`
          : `Thiếu Cá giống ${pond ? FISH_CONFIG[pond.species].label : ''} / Vàng để thả ao`;
      case 'movingToStockPond':
        return `Đang mang ${this.carryingFryCount} cá giống ra ${pond?.label ?? 'Ao cá'}`;
      case 'stockingPond':
        return `Đang thả ${this.carryingFryCount} cá giống xuống ao`;
      case 'fetchingFishFeed':
        return 'Đang về Kho lấy Thức ăn nuôi cá';
      case 'waitingFishFeed':
        return 'Thiếu Thức ăn nuôi cá';
      case 'movingToFeedPond':
        return `Đang mang ${this.carryingFishFeedKind === 'special' ? 'Thức ăn cá chuyên biệt' : 'Thức ăn cá'} ra ${pond?.label ?? 'Ao cá'}`;
      case 'feedingPond':
        return `Đang rải thức ăn cho ${pond ? FISH_CONFIG[pond.species].label : 'cá'}`;
      case 'fetchingFishWheelbarrow':
        return 'Đang lấy Xe cút kít để ra Ao thu hoạch cá';
      case 'movingToHarvestPond':
        return `Đang ra ${pond?.label ?? 'Ao cá'} vớt cá`;
      case 'harvestingPond':
        return `Đang thu hoạch ${pond ? FISH_CONFIG[pond.species].label : 'cá tươi'}`;
      case 'deliveringFishToBarn':
        return `Đang mang ${this.carryingFishCount} ${
          this.carryingFishSpecies ? FISH_CONFIG[this.carryingFishSpecies].label : 'Cá'
        } về Nhà Kho`;
      case 'deliveringFishToBoat':
        return `Đang mang ${this.carryingFishCount} ${
          this.carryingFishSpecies ? FISH_CONFIG[this.carryingFishSpecies].label : 'Cá'
        } ra Bến Tàu`;
      case 'returningFishWheelbarrow':
        return 'Đang đẩy Xe cút kít trả về chỗ cũ';
      case 'fetchingProcInputs':
        return `Đang về Kho lấy nguyên liệu cho ${proc?.label ?? 'Xưởng'}`;
      case 'waitingProcInputs': {
        const recipe = proc ? proc.getEffectiveNextRecipe() : 'flour';
        return `Chờ nguyên liệu (${PROCESSING_RECIPES[recipe].inputSummary})`;
      }
      case 'movingToProcessor':
        return `Đang mang nguyên liệu tới ${proc?.label ?? 'Xưởng'}`;
      case 'operatingProcessor':
        return proc ? proc.getStatusText() : 'Đang vận hành máy chế biến';
      case 'deliveringProcOutput':
        return `Đang mang ${
          this.carryingProcOutput ? PROCESSING_RECIPES[this.carryingProcOutput].label : 'thành phẩm'
        } về Nhà Kho`;
      case 'waitingPondCleanTool':
        return 'Chờ Kho Vùng Nuôi Cá bổ sung dụng cụ vệ sinh ao';
      case 'porterWaiting':
        return 'Đang trực tại Bến Bốc Hàng 3 Làn chờ Xe Tải';
      case 'porterUnloadingServiceTruck':
        return 'Đang hỗ trợ dỡ hàng từ Xe Dịch Vụ xuống Nhà Kho';
      case 'movingToCanteen':
        return 'Đang đi tới Nhà Ăn dùng bữa tiếp sức';
      case 'eatingAtCanteen':
        return this.canteenTimer > 0
          ? `Đang ăn cơm tiếp sức (còn ${Math.max(1, Math.ceil(this.canteenTimer))}s)`
          : 'Đang nghỉ ngơi...';
      case 'movingToRest':
        return this.restZoneTarget === 'fish'
          ? 'Đang đi tới Khu Nghỉ Ngơi Thủy Sản'
          : 'Đang đi tới Khu Nghỉ Ngơi lấy sức';
      case 'resting':
        return this.restZoneTarget === 'fish'
          ? `Đang nghỉ ngơi tại Vùng Nuôi Cá (còn ${Math.max(1, Math.ceil(this.restTimer))}s)`
          : `Đang nghỉ ngơi lấy sức (còn ${Math.max(1, Math.ceil(this.restTimer))}s)`;
      case 'driverBoardingTruck':
        return this.driverTaskPhase === 'boarding_new_truck'
          ? 'Đang tới Công Ty Vận Tải nhận Xe Tải'
          : 'Đang chạy ra Bãi Đậu Xe lên cabin';
      case 'driverGoingToRest':
        return 'Đã đỗ xe tại Bãi — Đang về Khu Nghỉ Ngơi';
      case 'driverWaitingAtRest':
        return `Đang trực lệnh tại Khu Nghỉ Ngơi (${this.consecutiveTrips}/${DRIVER_MAX_CONSECUTIVE_TRIPS} chuyến)`;
      case 'managerPatrolling':
        return `Đang tuần tra [${MANAGER_ZONE_LABELS[this.managerZone]}] kiểm tra vật tư & thú y`;
      case 'managerGoingToMarket':
        return 'Đang ra Chợ Quê mua bổ sung vật tư (< 10 món)';
      case 'managerReturningToBarn':
        return 'Đang mang vật tư về cất Nhà Kho';
      case 'managerGoingToAgri':
        return 'Đang tới Trung tâm Dịch vụ đặt xe giao sỉ (≥ 10 món)';
      case 'buyerPatrolling':
        return 'Đang quét công cụ thiếu & định mức vật tư trong ngày';
      case 'buyerBuyingTools':
        return 'Đang tới Trung tâm Dịch vụ mua bổ sung công cụ thiếu';
      case 'buyerBuyingProposal':
        return 'Đang thực hiện đơn thu mua sỉ đầu ngày (-20%)';
      case 'fishManagerPatrolling':
        return 'Đang đi tuần tra các Ao Nuôi Cá phía Nam kiểm tra ao sạch';
      case 'fishManagerBuyingFry': {
        const head = this.fishManagerTaskQueue[0];
        const targetPond = head && world ? world.findFishPondById(head.pondId) : null;
        const queueNote =
          this.fishManagerTaskQueue.length > 1
            ? ` (Hàng đợi: ${this.fishManagerTaskQueue.length} ao)`
            : '';
        return head?.source === 'barn'
          ? `Đang về Nhà Kho lấy Cá giống cho ${targetPond?.label ?? 'Ao Cá'}${queueNote}`
          : `Đang tới Trung tâm Dịch vụ mua Cá giống cho ${targetPond?.label ?? 'Ao Cá'}${queueNote}`;
      }
      case 'fishManagerStockingPond': {
        const head = this.fishManagerTaskQueue[0];
        const targetPond = head && world ? world.findFishPondById(head.pondId) : null;
        const queueNote =
          this.fishManagerTaskQueue.length > 1
            ? ` (Còn ${this.fishManagerTaskQueue.length - 1} ao kế tiếp)`
            : '';
        return `Đang mang ${this.carryingFryCount} cá giống thả xuống ${targetPond?.label ?? 'Ao Cá'}${queueNote}`;
      }
      case 'salesMonitoring':
        return this.profession === 'wholesale_sales'
          ? 'Đang trực Văn phòng theo dõi Hợp đồng B2B, VIP & Thủy sản'
          : 'Đang trực Văn phòng theo dõi hàng dư Chợ Quê & Khu Dân Cư';
      case 'salesFetchingMarketGoods':
        return 'Đang tới Nhà Kho lấy hàng dư vượt hạn mức an toàn';
      case 'salesSellingAtMarket':
        return 'Đang mang hàng dư ra Chợ Quê bán lấy vàng';
      case 'salesCoordinatingContract':
        return this.profession === 'wholesale_sales'
          ? 'Đang chốt Hợp đồng B2B/VIP & điều phối Đội Xe Tải'
          : 'Đang điều phối đơn hàng Khu Dân Cư';
      case 'salesVipMarketing':
        return `Đang tiếp thị tìm Hợp đồng VIP (${Math.ceil(this.salesVipMarketingRemaining)}s)`;
      case 'salesVipReturning':
        return 'Đang mang Hợp đồng VIP về Văn phòng';
      case 'salesNegotiatingSeafood':
        return 'Đang tới Nhà Máy Thủy Sản đàm phán hợp đồng cá';
      case 'dismissingToBarn':
        return 'Đang mang đồ về cất Nhà Kho trước khi nghỉ';
      case 'dismissingToLaborCenter':
        return 'Đang quay về Trung tâm Lao động';
      default:
        return 'Đang làm việc';
    }
  }

  public restoreState(
    carryingWheat: number,
    carryingCorn: number,
    vehicle: Vehicle | null,
    assignedPlotId: string | null,
    assignedPenId: string | null,
    assignedCropType: CropType,
    hasWateringCan: boolean,
    canFilled: boolean,
    carryingFertilizer: boolean,
    holdingShovel: boolean,
    carryingWaste: boolean,
    carryingEggs: number,
    carryingMilk: number,
    world: WorldBridge,
    assignedProcessorId: string | null = null,
    carryingProcInput: ProcessingRecipeId | null = null,
    carryingProcOutput: ProcessingRecipeId | null = null,
    assignedPlot: string | null = null,
    savedTaskState = 'idle',
    savedRestTimer = 0,
    savedManagerPatrolIdx = 0,
    savedManagerPendingOrder: AgriSupplyOrder | null = null,
    savedManagerPendingWheelbarrows = 0,
    savedLevel?: number,
    savedUnitXp?: number,
    savedDailyWage?: number,
    assignedFishPondId: string | null = null,
    carryingFishSpecies: FishSpecies | null = null,
    carryingFishCount = 0,
    savedManagerZone: ManagerZone = 'crops',
    savedSalesCarryBundle: Partial<Record<MarketSellItemKey, number>> | null = null,
    savedSalesActiveContractId: string | null = null,
    savedSalesVipMarketingRemaining = 0,
    savedTotalSalesRevenue = 0,
    savedSalesCommissionAccrued = 0,
    savedHoldingPondCleanTool = false,
    savedCarryingFrySpecies: FishSpecies | null = null,
    savedCarryingFryCount = 0,
    savedFishManagerPatrolIdx = 0,
    savedFishManagerTaskQueue: FishManagerTask[] = [],
    savedKpiExpProgress = 0,
    savedDriverDeliveredTrips = 0,
    savedPostHarvestPhase: 'none' | 'canteen' | 'rest' = 'none',
    savedBuyerPendingProposalId: string | null = null,
    savedConsecutiveTrips = 0,
    savedAssignedTruckId: string | null = null,
    savedDriverTaskPhase = 'none',
    savedCanteenTimer = 0,
    savedCanteenElapsedTimer?: number,
    savedUnitXpFraction = 0,
  ): void {
    if (isLeveledProfession(this.profession)) {
      if (typeof savedLevel === 'number') {
        this.level = Math.max(1, Math.min(MAX_UNIT_LEVEL, Math.floor(savedLevel)));
      }
      if (typeof savedUnitXp === 'number') {
        this.unitXp = Math.max(getUnitXpForLevel(this.level), Math.floor(savedUnitXp));
      }
      this.unitXpFraction = Math.max(0, Math.min(0.999, savedUnitXpFraction));
      if (typeof savedDailyWage === 'number' && savedDailyWage > 0) {
        this.dailyWage = Math.round(savedDailyWage);
      }
      this.refreshLevelBadge();
    }
    this.assignedPlot = assignedPlot ?? assignedPlotId ?? assignedPenId ?? assignedFishPondId ?? null;
    this.assignedPlotId = assignedPlotId;
    this.assignedPenId = assignedPenId;
    this.assignedFishPondId = assignedFishPondId;
    this.assignedProcessorId = assignedProcessorId;
    this.assignedCropType = assignedCropType;
    this.hasWateringCan = hasWateringCan;
    this.canFilled = canFilled;
    this.carryingFertilizer = carryingFertilizer;
    this.holdingShovel = holdingShovel;
    this.holdingPondCleanTool = Boolean(savedHoldingPondCleanTool);
    this.carryingFrySpecies = savedCarryingFrySpecies ?? null;
    this.carryingFryCount = Math.max(0, Math.floor(savedCarryingFryCount));
    this.carryingWaste = carryingWaste;
    this.carryingEggs = carryingEggs;
    this.carryingMilk = carryingMilk;
    this.carryingFishSpecies = carryingFishSpecies;
    this.carryingFishCount = carryingFishCount;
    this.carryingProcInput = carryingProcInput;
    this.carryingProcOutput = carryingProcOutput;
    this.managerZone = savedManagerZone ?? 'crops';
    this.managerPatrolIdx = savedManagerPatrolIdx ?? 0;
    this.managerPendingOrder = savedManagerPendingOrder ? { ...savedManagerPendingOrder } : null;
    this.managerPendingWheelbarrows = savedManagerPendingWheelbarrows ?? 0;
    this.fishManagerPatrolIdx = savedFishManagerPatrolIdx ?? 0;
    this.fishManagerTaskQueue = Array.isArray(savedFishManagerTaskQueue)
      ? savedFishManagerTaskQueue.map((t) => ({ ...t }))
      : [];
    this.salesCarryBundle = savedSalesCarryBundle ? { ...savedSalesCarryBundle } : null;
    this.salesActiveContractId = savedSalesActiveContractId ?? null;
    this.salesVipMarketingRemaining = Math.max(0, savedSalesVipMarketingRemaining);
    this.totalSalesRevenue = Math.max(0, Math.floor(savedTotalSalesRevenue));
    this.salesCommissionAccrued = Math.max(0, Math.floor(savedSalesCommissionAccrued));
    this.kpiExpProgress = Math.max(0, Math.floor(savedKpiExpProgress));
    this.driverDeliveredTrips = Math.max(0, Math.floor(savedDriverDeliveredTrips));
    this.consecutiveTrips = Math.max(0, Math.floor(savedConsecutiveTrips));
    this.assignedTruckId = savedAssignedTruckId ?? null;
    this.driverTaskPhase =
      savedDriverTaskPhase === 'boarding_new_truck' ||
      savedDriverTaskPhase === 'boarding_for_dispatch' ||
      savedDriverTaskPhase === 'parking_for_rest' ||
      savedDriverTaskPhase === 'parking_for_eat' ||
      savedDriverTaskPhase === 'canteen_after_trips'
        ? savedDriverTaskPhase
        : 'none';
    this.postHarvestPhase = savedPostHarvestPhase ?? 'none';
    this.buyerPendingProposalId = savedBuyerPendingProposalId ?? null;

    if (vehicle) {
      this.attachVehicle(vehicle);
      if (vehicle.type === 'truck') {
        const truck = vehicle as Truck;
        this.assignedTruckId = truck.id;
        truck.assignedDriverId = this.id;
        const forwardX = Math.sin(truck.group.rotation.y);
        const forwardZ = Math.cos(truck.group.rotation.y);
        this.group.position.set(
          truck.group.position.x + forwardX * 0.95,
          0,
          truck.group.position.z + forwardZ * 0.95,
        );
        this.group.rotation.y = truck.group.rotation.y;
        this.taskState = 'idle';
        this.activity = 'pushing';
        this.syncPropsVisibility();
        if (savedTaskState === 'drivingTruck' && truck.truckState === 'IDLE') {
          truck.truckState =
            truck.getTotalCargo() > 0 ? 'DRIVING_TO_DESTINATION' : 'RETURNING_TO_BASE';
        }
        return;
      }
      if (vehicle.getTotalCargo() > 0) {
        this.commandDeliverToBarn(world, Boolean(assignedPlotId || this.assignedPlot));
        return;
      }
    } else if (carryingWheat > 0) {
      this.carryingCrop = 'wheat';
      this.commandDeliverToBarn(world, false);
      return;
    } else if (carryingCorn > 0) {
      this.carryingCrop = 'corn';
      this.commandDeliverToBarn(world, false);
      return;
    }

    if (savedTaskState === 'movingToCanteen' || savedTaskState === 'eatingAtCanteen') {
      const rem =
        savedCanteenTimer > 0
          ? savedCanteenTimer
          : savedRestTimer > 0
            ? savedRestTimer
            : DRIVER_CANTEEN_EAT_DURATION;
      const plotRef = assignedPlotId ? world.findPlotById(assignedPlotId) : null;
      if (plotRef) plotRef.assignedFarmerId = this.id;
      const penRef = assignedPenId ? world.findPenById(assignedPenId) : null;
      if (penRef) penRef.assignedFarmerId = this.id;
      if (savedTaskState === 'eatingAtCanteen') {
        const savedElapsed =
          typeof savedCanteenElapsedTimer === 'number' && Number.isFinite(savedCanteenElapsedTimer)
            ? Math.max(0, savedCanteenElapsedTimer)
            : Math.max(0, 30 - savedCanteenTimer);
        if (savedCanteenTimer <= 0 || savedElapsed > 35) {
          this.canteenTimer = 0;
          this.canteenElapsedTimer = 0;
          this.taskState = 'idle';
          this.activity = 'idle';
          world.getCanteen().releaseCanteenSeat(this.id);
          const walkablePoint = this.navGrid?.getNearestWalkablePoint(this.group.position);
          if (walkablePoint) {
            this.group.position.copy(walkablePoint);
          }
          if (this.profession === 'driver' || this.driverTaskPhase === 'canteen_after_trips') {
            this.consecutiveTrips = 0;
            this.driverTaskPhase = 'none';
            this.startResting(world, 30, 'main');
          } else {
            this.startResting(world, 30, 'main');
          }
          return;
        }
        const seat = world.getCanteen().reserveCanteenSeat(this.id);
        this.group.position.set(seat.seatPos.x, 0, seat.seatPos.z);
        this.group.rotation.y = seat.facingYaw;
        this.taskState = 'eatingAtCanteen';
        this.activity = 'resting';
        this.postHarvestPhase = 'canteen';
        this.canteenTimer = rem;
        this.canteenElapsedTimer = savedElapsed;
        this.syncPropsVisibility();
      } else if (this.profession === 'driver') {
        this.startDriverCanteenMeal(world, rem);
      } else {
        this.startPostHarvestCanteenAndRest(world, rem);
      }
      return;
    }

    if (savedTaskState === 'driverWaitingAtRest') {
      const seat = world.getRestArea().reserveSeat(this.id);
      this.group.position.set(seat.seatPos.x, 0, seat.seatPos.z);
      this.group.rotation.y = seat.facingYaw;
      this.taskState = 'driverWaitingAtRest';
      this.activity = 'resting';
      this.syncPropsVisibility();
      return;
    }
    if (savedTaskState === 'driverGoingToRest') {
      this.startDriverWaitAtRestArea(world);
      return;
    }
    if (savedTaskState === 'driverBoardingTruck' && this.profession === 'driver') {
      const targetTruck = world.findTruckById(this.assignedTruckId);
      if (targetTruck && !targetTruck.impounded && !targetTruck.driverId) {
        if (this.driverTaskPhase === 'boarding_new_truck') {
          this.commandDriverBringTruckToParking(targetTruck, world);
        } else {
          this.startDriverWaitAtRestArea(world);
        }
      } else {
        this.startDriverWaitAtRestArea(world);
      }
      return;
    }

    if (savedTaskState === 'resting' || savedTaskState === 'movingToRest') {
      const rem = savedRestTimer > 0 ? savedRestTimer : REST_DURATION;
      const plotRef = assignedPlotId ? world.findPlotById(assignedPlotId) : null;
      if (plotRef) plotRef.assignedFarmerId = this.id;
      const penRef = assignedPenId ? world.findPenById(assignedPenId) : null;
      if (penRef) penRef.assignedFarmerId = this.id;
      const pondRef = assignedFishPondId ? world.findFishPondById(assignedFishPondId) : null;
      if (pondRef) pondRef.assignedFarmerId = this.id;
      const zone: 'main' | 'fish' = assignedFishPondId ? 'fish' : 'main';

      if (savedTaskState === 'resting') {
        this.restZoneTarget = zone;
        const restArea = zone === 'fish' ? world.getFishRestArea() : world.getRestArea();
        const seat = restArea.reserveSeat(this.id);
        this.group.position.set(seat.seatPos.x, 0, seat.seatPos.z);
        this.group.rotation.y = seat.facingYaw;
        this.taskState = 'resting';
        this.activity = 'resting';
        this.restTimer = rem;
        this.syncPropsVisibility();
      } else {
        this.startResting(world, rem, zone);
      }
      return;
    }

    const assignedProc = assignedProcessorId ? world.findProcessorById(assignedProcessorId) : null;
    if (carryingProcOutput) {
      this.deliverProcessedOutputToBarn(assignedProc, world);
      return;
    }
    if (assignedProc && this.profession === 'worker') {
      assignedProc.assignWorker(this.id);
      this.advanceProcessorPipeline(assignedProc, world);
      return;
    }

    const assignedPond = assignedFishPondId ? world.findFishPondById(assignedFishPondId) : null;
    if (carryingFishCount > 0 && carryingFishSpecies) {
      if (savedTaskState === 'deliveringFishToBoat' && world.isFishBoatLoadingAtPier()) {
        this.deliverFishToFishBoat(assignedPond, world);
      } else {
        this.deliverFishToBarn(assignedPond, world);
      }
      return;
    }
    if (assignedPond && assignedPond.isDug) {
      assignedPond.assignedFarmerId = this.id;
      this.advanceFishPondPipeline(assignedPond, world);
      return;
    }

    const assignedPen = assignedPenId ? world.findPenById(assignedPenId) : null;
    if (carryingWaste) {
      this.deliverWasteToBarn(assignedPen, world);
      return;
    }
    if (carryingEggs > 0 || carryingMilk > 0) {
      this.deliverLivestockProductToBarn(assignedPen, world);
      return;
    }

    if (assignedPen) {
      assignedPen.assignedFarmerId = this.id;
      this.advancePenPipeline(assignedPen, world);
      return;
    }

    const plotTarget = assignedPlotId ? world.findPlotById(assignedPlotId) : null;
    if (plotTarget && !plotTarget.locked) {
      plotTarget.assignedFarmerId = this.id;
      if (savedTaskState === 'returningTiller' && this.attachedVehicle) {
        this.returnTillerAndContinue(plotTarget, world);
        return;
      }
      this.advanceAssignedPipeline(plotTarget, world);
    } else if (this.profession === 'accountant' && !this.attachedVehicle) {
      if (
        (savedTaskState === 'movingToTaxOffice' || savedTaskState === 'filingTax') &&
        world.hasPendingTaxToFile()
      ) {
        this.commandAccountantFileTax(world);
      } else {
        this.commandGoToAccountantDesk(world);
      }
    } else if (
      this.profession === 'manager' &&
      (!this.attachedVehicle || this.attachedVehicle.type === 'motorbike')
    ) {
      if (savedTaskState === 'managerGoingToMarket' && this.managerPendingOrder) {
        this.dispatchManagerToMarket(world);
      } else if (savedTaskState === 'managerGoingToAgri' && this.managerPendingOrder) {
        this.dispatchManagerToAgri(world);
      } else {
        this.commandManagerStartPatrol(world);
      }
    } else if (
      this.profession === 'buyer' &&
      (!this.attachedVehicle || this.attachedVehicle.type === 'motorbike')
    ) {
      if (savedTaskState === 'buyerBuyingProposal' && this.buyerPendingProposalId) {
        this.dispatchBuyerExecuteProposal(this.buyerPendingProposalId, world);
      } else if (savedTaskState === 'buyerBuyingTools') {
        this.dispatchBuyerBuyTools(world);
      } else {
        this.commandBuyerStartWork(world);
      }
    } else if (this.profession === 'porter' && !this.attachedVehicle) {
      this.commandPorterStartWork(world);
    } else if (
      this.profession === 'fish_manager' &&
      (!this.attachedVehicle || this.attachedVehicle.type === 'motorbike')
    ) {
      if (this.carryingFryCount > 0 && this.carryingFrySpecies) {
        const headTask = this.fishManagerTaskQueue[0];
        const targetPond = headTask ? world.findFishPondById(headTask.pondId) : null;
        if (
          headTask &&
          targetPond &&
          targetPond.isDug &&
          !targetPond.progressionLocked &&
          !targetPond.waterDirty &&
          targetPond.fishCount === 0
        ) {
          this.resumeFishManagerStockDropoff(headTask, targetPond, world);
          return;
        }
        world.refundFishFry(this.carryingFrySpecies, this.carryingFryCount);
        this.carryingFryCount = 0;
        this.carryingFrySpecies = null;
        if (headTask && headTask.status === 'STOCKING') {
          world.releaseFishPondWaitingForStock(headTask.pondId);
          this.fishManagerTaskQueue.shift();
        }
      }
      if (this.fishManagerTaskQueue.length > 0) {
        this.processNextFishManagerTask(world);
      } else {
        this.commandFishManagerStartPatrol(world);
      }
    } else if (
      isSalesProfession(this.profession) &&
      (!this.attachedVehicle || this.attachedVehicle.type === 'motorbike')
    ) {
      if (savedTaskState === 'salesVipMarketing' && this.profession === 'wholesale_sales') {
        this.resumeSalesVipMarketing(world, this.salesVipMarketingRemaining);
      } else if (savedTaskState === 'salesNegotiatingSeafood' && this.profession === 'wholesale_sales') {
        this.commandSalesNegotiateSeafood(world);
      } else if (savedTaskState === 'salesVipReturning') {
        this.taskState = 'salesVipReturning';
        this.activity = 'moving';
        if (this.attachedVehicle instanceof Motorbike) {
          this.parkAttachedMotorbikeThen(world, () => this.commandSalesStartWork(world));
        } else {
          this.moveToAStar(world.getOffice().interactPoint, 0.9, () => {
            this.commandSalesStartWork(world);
          });
        }
      } else {
        this.commandSalesStartWork(world);
      }
    } else {
      this.assignedPlot = null;
      this.assignedPlotId = null;
      this.assignedPenId = null;
      this.assignedFishPondId = null;
      this.assignedProcessorId = null;
      this.taskState = 'idle';
      this.activity = this.attachedVehicle ? 'pushing' : 'idle';
      this.syncPropsVisibility();
    }
  }

  public updateWithWorld(delta: number, world: WorldBridge): void {
    if (this.warnCooldown > 0) this.warnCooldown -= delta;

    if (this.isOnStrike) {
      this.syncPropsVisibility();
      this.updateLimbAnimation(delta, false, false);
      return;
    }

    const isCarryingHeavy =
      this.carryingCrop !== null ||
      this.carryingFertilizer ||
      this.carryingPenFeed ||
      this.carryingFreshGrass ||
      this.carryingFishFeed ||
      this.carryingFishCount > 0 ||
      this.carryingFryCount > 0 ||
      this.carryingWaste ||
      this.carryingEggs > 0 ||
      this.carryingMilk > 0 ||
      this.carryingProcInput !== null ||
      this.carryingProcOutput !== null ||
      this.carryingTruckLoad !== null ||
      (this.attachedVehicle !== null &&
        this.attachedVehicle.type !== 'truck' &&
        this.attachedVehicle.type !== 'motorbike');

    const vehicleSeasonMult =
      this.attachedVehicle !== null ? (world.getVehicleSpeedMultiplier?.() ?? 1) : 1;

    const speedMult =
      this.profession === 'porter'
        ? this.carryingTruckLoad !== null ||
          this.taskState === 'carryingTruckCargo' ||
          isCarryingHeavy
          ? 2.2 / 2.9
          : 1.0
        : (this.profession === 'farmer' || this.profession === 'worker') && isCarryingHeavy
          ? (2.1 / 2.8) * vehicleSeasonMult
          : isCarryingHeavy &&
              this.attachedVehicle !== null &&
              this.attachedVehicle.type !== 'truck' &&
              this.attachedVehicle.type !== 'motorbike'
            ? 0.85 * vehicleSeasonMult
            : 1.0;

    const isRidingMotorbike = this.attachedVehicle?.type === 'motorbike';
    const moveSpeedMult = isRidingMotorbike ? vehicleSeasonMult : speedMult;
    const moveSpeedOverride = isRidingMotorbike ? MOTORBIKE_SPEED : undefined;

    const workDelta = delta * this.getWorkSpeedMultiplier();

    // Timed Crop States
    if (this.taskState === 'tilling') {
      this.activity = 'working';
      this.workTimer -= workDelta;
      this.tillAnimTime += workDelta;
      this.tillPulseTimer -= workDelta;
      const plot = world.findPlotById(this.assignedPlotId);
      if (this.attachedVehicle) {
        this.attachedVehicle.spinWheels(workDelta * 4.8);
      }
      if (this.tillPulseTimer <= 0) {
        this.tillPulseTimer = 0.36;
        world.playSound('till');
        plot?.emitTillDustBurst(true);
      }
      if (this.workTimer <= 0) {
        if (plot) {
          plot.plow();
          world.playSound('plant');
          world.spawnFloatingText(
            plot.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
            'Đã xới đất tạo luống!',
            'seed',
          );
          this.returnTillerAndContinue(plot, world);
        } else {
          this.returnTillerAndContinue(null, world);
        }
      }
    } else if (this.taskState === 'hoeing') {
      this.activity = 'working';
      this.workTimer -= workDelta;
      this.tillPulseTimer -= workDelta;
      const plot = world.findPlotById(this.assignedPlotId);
      if (this.tillPulseTimer <= 0) {
        this.tillPulseTimer = 0.85;
        world.playSound('hoe');
        plot?.emitTillDustBurst(false);
      }
      if (this.workTimer <= 0) {
        this.holdingHoe = false;
        this.syncPropsVisibility();
        if (plot) {
          plot.plow();
          world.playSound('plant');
          world.spawnFloatingText(
            plot.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
            'Đã cuốc đất tạo luống!',
            'seed',
          );
          this.advanceAssignedPipeline(plot, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'waitingTiller') {
      this.tillerWaitTimer -= delta;
      this.retryTimer -= delta;
      const plot = world.findPlotById(this.assignedPlotId);
      if (!plot || plot.state !== 'UNPLOWED') {
        if (plot) this.advanceAssignedPipeline(plot, world);
        else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      } else if (this.retryTimer <= 0) {
        this.retryTimer = 0.5;
        const freeTiller = world.findNearestFreeTillerOrTractor(this.group.position);
        if (freeTiller) {
          this.startTillingStep(plot, world);
        } else if (this.tillerWaitTimer <= 0) {
          this.startManualHoeingStep(plot, world);
        }
      }
    } else if (this.taskState === 'planting') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        this.carryingSeedCrop = null;
        const plot = world.findPlotById(this.assignedPlotId);
        if (plot && plot.state === 'PLOWED') {
          plot.plant(this.assignedCropType);
          if (world.isAutoSprinklerUnlocked?.()) {
            plot.waterCrop();
          }
          this.grantWorkKpiExp(2, world);
          world.playSound('plant');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            world.isAutoSprinklerUnlocked?.()
              ? `Gieo ${CROP_CONFIG[this.assignedCropType].label} (Tưới tự động)`
              : `Gieo ${CROP_CONFIG[this.assignedCropType].label}`,
            'seed',
          );
          this.advanceAssignedPipeline(plot, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'scoopingWater') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        this.canFilled = true;
        world.playSound('plant');
        world.spawnFloatingText(this.getHeadWorldPosition(), 'Đầy nước!', 'water');
        const plot = world.findPlotById(this.assignedPlotId);
        if (plot) this.startWateringStep(plot, world);
        else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'watering') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        const plot = world.findPlotById(this.assignedPlotId);
        if (plot) {
          if (plot.needsWater) {
            this.canFilled = false;
            plot.waterCrop();
            this.grantWorkKpiExp(2, world);
            world.playSound('plant');
            world.spawnFloatingText(plot.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 'Đã tưới nước', 'water');
          }
          this.advanceAssignedPipeline(plot, world);
        } else {
          this.canFilled = false;
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'fertilizing') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        const plot = world.findPlotById(this.assignedPlotId);
        this.carryingFertilizer = false;
        this.syncPropsVisibility();
        if (plot) {
          plot.fertilizeCrop();
          this.grantWorkKpiExp(2, world);
          world.playSound('plant');
          world.spawnFloatingText(plot.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 'Đã bón phân', 'seed');
          this.advanceAssignedPipeline(plot, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'harvesting') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        const plot = world.findPlotById(this.assignedPlotId);
        const harvested = plot ? plot.harvest() : null;
        if (harvested) {
          const baseYield = CROP_CONFIG[harvested].harvestYield;
          const yieldMult = world.getSeasonHarvestYieldMultiplier?.() ?? 1;
          const baseSeasonYield = Math.max(1, Math.floor(baseYield * yieldMult));
          const yieldAmount = world.applySuperYieldBonus
            ? world.applySuperYieldBonus(baseSeasonYield)
            : baseSeasonYield;
          world.grantCropHarvestExperience(
            harvested,
            plot?.position.clone().add(new THREE.Vector3(0, 1.4, 0)) ?? this.getHeadWorldPosition(),
          );
          world.playSound('harvest');
          if (this.attachedVehicle) {
            this.attachedVehicle.loadCrop(harvested, yieldAmount);
            world.spawnFloatingText(
              this.getHeadWorldPosition(),
              `Thu hoạch +${yieldAmount} ${CROP_CONFIG[harvested].label}`,
              harvested === 'corn' ? 'corn' : 'rice',
            );
          } else {
            this.carryingCrop = harvested;
            this.carryingCropAmount = yieldAmount;
            this.syncPropsVisibility();
            world.spawnFloatingText(
              this.getHeadWorldPosition(),
              `Thu hoạch +${yieldAmount} ${CROP_CONFIG[harvested].label}`,
              harvested === 'corn' ? 'corn' : 'rice',
            );
          }
          this.gainWorkXp(1, world);
          this.grantWorkKpiExp(yieldAmount * CROP_CONFIG[harvested].harvestExp + 5, world);
        }
        if (this.hasAnyCargo()) {
          this.commandDeliverToBarn(world, true);
        } else {
          this.clearAssignment(world);
          this.taskState = 'idle';
          this.activity = this.attachedVehicle ? 'pushing' : 'idle';
        }
      }
    } else if (this.taskState === 'waitingCare') {
      const plot = world.findPlotById(this.assignedPlotId);
      if (!plot) {
        this.clearAssignment(world);
        this.taskState = 'idle';
        this.activity = 'idle';
      } else if (
        plot.state === 'UNPLOWED' ||
        plot.state === 'PLOWED' ||
        plot.needsWater ||
        plot.needsFertilizer ||
        plot.state === 'ripe'
      ) {
        this.advanceAssignedPipeline(plot, world);
      }
    } else if (
      this.taskState === 'waitingSeed' ||
      this.taskState === 'waitingCan' ||
      this.taskState === 'waitingFertilizer' ||
      this.taskState === 'waitingVehicle'
    ) {
      this.retryTimer -= delta;
      if (this.retryTimer <= 0) {
        this.retryTimer = 1.2;
        const plot = world.findPlotById(this.assignedPlotId);
        if (plot) this.advanceAssignedPipeline(plot, world);
        else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    }
    // Timed Livestock States
    else if (this.taskState === 'cuttingGrass') {
      this.activity = 'working';
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        this.holdingHoe = false;
        this.carryingFreshGrass = true;
        this.carryingPenFeed = true;
        this.carryingPenFeedType = 'cow_barn';
        this.carryingPenFeedKind = 'freshGrass';
        world.depositFreshGrass(1);
        this.syncPropsVisibility();
        world.playSound('harvest');
        world.spawnFloatingText(
          this.getHeadWorldPosition(),
          'Cắt xong 2 bó Cỏ tươi (+1 vào Kho, mang 1 về cho Bò)!',
          'seed',
        );
        const pen = world.findPenById(this.assignedPenId);
        if (pen && pen.needsFeed && pen.animalCount > 0) {
          this.taskState = 'returningWithGrass';
          this.activity = 'carrying';
          this.moveToAStar(pen.carePoint, 1.0, () => {
            const lookDir = new THREE.Vector3().subVectors(pen.position, this.group.position);
            this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
            if (!pen.needsFeed || pen.animalCount <= 0) {
              world.depositFreshGrass(1);
              this.carryingFreshGrass = false;
              this.carryingPenFeed = false;
              this.carryingPenFeedKind = null;
              this.carryingPenFeedType = null;
              this.advancePenPipeline(pen, world);
              return;
            }
            this.taskState = 'feedingPen';
            this.activity = 'working';
            this.workTimer = 0.7;
          });
        } else {
          const barn = world.getBarn();
          this.taskState = 'returningWithGrass';
          this.activity = 'carrying';
          this.moveToAStar(barn.interactPoint, 1.0, () => {
            this.carryingFreshGrass = false;
            this.carryingPenFeed = false;
            this.carryingPenFeedKind = null;
            this.carryingPenFeedType = null;
            world.depositFreshGrass(1);
            barn.triggerPulse();
            if (pen) this.advancePenPipeline(pen, world);
            else {
              this.taskState = 'idle';
              this.activity = 'idle';
            }
          });
        }
      }
    } else if (this.taskState === 'feedingPen') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        this.carryingPenFeed = false;
        this.carryingPenFeedType = null;
        this.carryingPenFeedKind = null;
        this.carryingFreshGrass = false;
        this.syncPropsVisibility();
        const pen = world.findPenById(this.assignedPenId);
        if (pen) {
          pen.feedAnimals();
          world.playSound('plant');
          world.spawnFloatingText(
            pen.carePoint.clone().add(new THREE.Vector3(0, 2.0, 0)),
            'Đã cho vật nuôi ăn',
            'seed',
          );
          this.advancePenPipeline(pen, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'scoopingWaterForPen') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        this.canFilled = true;
        world.playSound('plant');
        world.spawnFloatingText(this.getHeadWorldPosition(), 'Đầy nước!', 'water');
        const pen = world.findPenById(this.assignedPenId);
        if (pen) this.startPenWaterStep(pen, world);
        else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'wateringPen') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        this.canFilled = false;
        if (this.hasWateringCan) {
          world.returnWateringCan();
          this.hasWateringCan = false;
        }
        this.syncPropsVisibility();
        const pen = world.findPenById(this.assignedPenId);
        if (pen) {
          pen.waterAnimals();
          world.playSound('plant');
          world.spawnFloatingText(
            pen.carePoint.clone().add(new THREE.Vector3(0, 2.0, 0)),
            'Đã đổ đầy máng nước',
            'water',
          );
          this.advancePenPipeline(pen, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'cleaningPen') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        const pen = world.findPenById(this.assignedPenId);
        this.holdingShovel = false;
        this.carryingWaste = true;
        this.syncPropsVisibility();
        if (pen) {
          pen.cleanPen();
          world.playSound('plant');
          world.spawnFloatingText(
            pen.carePoint.clone().add(new THREE.Vector3(0, 2.0, 0)),
            'Dọn sạch chuồng!',
            'seed',
          );
        }
        this.deliverWasteToBarn(pen, world);
      }
    } else if (this.taskState === 'collectingPen') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        const pen = world.findPenById(this.assignedPenId);
        if (pen && pen.readyToCollect) {
          const rawAmt = pen.collectProduct();
          const amt =
            rawAmt > 0 && world.applySuperYieldBonus
              ? world.applySuperYieldBonus(rawAmt)
              : rawAmt;
          if (amt > 0) {
            if (pen.type === 'chicken_coop') this.carryingEggs = amt;
            else this.carryingMilk = amt;
            this.syncPropsVisibility();
            world.playSound('harvest');
            world.spawnFloatingText(
              this.getHeadWorldPosition(),
              `Thu +${amt} ${LIVESTOCK_CONFIG[pen.type].productName}`,
              pen.type === 'chicken_coop' ? 'corn' : 'water',
            );
            this.deliverLivestockProductToBarn(pen, world);
            return;
          }
        }
        if (pen) this.advancePenPipeline(pen, world);
        else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'waitingAnimals') {
      const pen = world.findPenById(this.assignedPenId);
      if (!pen) {
        this.clearAssignment(world);
        this.taskState = 'idle';
        this.activity = 'idle';
      } else if (
        !pen.bankLocked &&
        !pen.progressionLocked &&
        pen.animalCount > 0 &&
        (pen.needsFeed || pen.needsWater || pen.needsClean || pen.readyToCollect)
      ) {
        this.advancePenPipeline(pen, world);
      }
    } else if (this.taskState === 'tractorPlowing') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        let plantedCount = 0;
        let plowedCount = 0;
        for (const pid of this.tractorTargetPlotIds) {
          const p = world.findPlotById(pid);
          if (!p) continue;
          if (p.state === 'UNPLOWED') {
            p.plow();
            plowedCount += 1;
          }
          if (p.state === 'PLOWED' && world.consumeSeed(this.assignedCropType)) {
            p.plant(this.assignedCropType);
            if (world.isAutoSprinklerUnlocked?.()) {
              p.waterCrop();
            }
            plantedCount += 1;
          }
        }
        this.tractorTargetPlotIds = [];
        if (plantedCount > 0) {
          world.playSound('plant');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            `Máy cày: Cày & gieo ${plantedCount} ô!`,
            'seed',
          );
        } else if (plowedCount > 0) {
          world.playSound('warn');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            `Đã cày ${plowedCount} ô (Thiếu hạt ${CROP_CONFIG[this.assignedCropType].label}!)`,
            'warn',
          );
        } else {
          world.playSound('warn');
          world.spawnFloatingText(
            this.getHeadWorldPosition(),
            `Thiếu hạt ${CROP_CONFIG[this.assignedCropType].label}!`,
            'warn',
          );
        }
        this.taskState = 'idle';
        this.activity = this.attachedVehicle ? 'pushing' : 'idle';
      }
    } else if (this.taskState === 'filingTax') {
      this.activity = 'working';
      this.workTimer -= delta;
      if (this.workTimer <= 0) {
        const result = world.completeAccountantTaxFiling();
        if (result.paid > 0) this.gainWorkXp(1, world);
        this.commandGoToAccountantDesk(world);
      }
    } else if (this.taskState === 'workingAtDesk') {
      this.activity = 'working';
      this.retryTimer -= delta;
      if (this.retryTimer <= 0) {
        this.retryTimer = 2.5;
        if (this.profession === 'accountant' && world.hasPendingTaxToFile()) {
          this.commandAccountantFileTax(world);
        }
      }
    } else if (this.taskState === 'managerPatrolling') {
      this.managerScanTimer -= delta;
      if (this.managerScanTimer <= 0) {
        this.managerScanTimer = 2.0;
        world.tryManagerAutoVet(this.managerZone);
        if (this.tryPlanManagerRestock(world)) {
          this.syncPropsVisibility();
          return;
        }
      }
      const moved = this.updateMovement(delta, moveSpeedMult, moveSpeedOverride);
      if (!moved && !this.targetPos) {
        this.managerPauseTimer -= delta;
        if (this.managerPauseTimer <= 0) {
          const patrolPts = world.getManagerPatrolPoints(this.managerZone);
          if (patrolPts.length > 0) {
            this.managerPatrolIdx = (this.managerPatrolIdx + 1) % patrolPts.length;
            const nextPt = patrolPts[this.managerPatrolIdx];
            this.moveToWithSmartMotorbike(nextPt, 0.75, world, () => {
              this.managerPauseTimer = 2.2;
              this.activity = 'idle';
            });
          } else {
            this.managerPauseTimer = 2.0;
          }
        }
      }
    } else if (this.taskState === 'fishManagerPatrolling') {
      if (this.fishManagerTaskQueue.length > 0) {
        this.processNextFishManagerTask(world);
        return;
      }
      this.fishManagerScanTimer -= delta;
      if (this.fishManagerScanTimer <= 0) {
        this.fishManagerScanTimer = 1.6;
        const pts = world.getFishManagerPatrolPoints();
        const diseasedPond = Array.from({ length: TOTAL_FISH_POND_LOTS }, (_, index) =>
          world.findFishPondById(`fish-lot-${index + 1}`),
        ).find(
          (pond) =>
            pond &&
            pond.status !== 'locked' &&
            pond.isDug &&
            !pond.progressionLocked &&
            pond.hasDisease,
        );
        if (diseasedPond) {
          this.commandFishManagerTreatPond(diseasedPond, world);
          return;
        }
        // Check all dug ponds that are clean and ready to stock
        for (let i = 1; i <= TOTAL_FISH_POND_LOTS; i++) {
          const pond = world.findFishPondById(`fish-lot-${i}`);
          if (
            !pond ||
            pond.status === 'locked' ||
            !pond.isDug ||
            pond.progressionLocked ||
            pond.pondStage !== 'ready_to_stock' ||
            this.hasFishManagerTaskForPond(pond.id)
          ) {
            continue;
          }
          const evalRes = world.evaluateFishPondForManager(pond, this);
          if (evalRes === 'barn_ready') {
            this.commandFishManagerStockFromBarn(pond, world);
            return;
          }
        }
        if (pts.length === 0) {
          this.activity = 'idle';
        }
      }
      const moved = this.updateMovement(delta, moveSpeedMult, moveSpeedOverride);
      if (!moved && !this.targetPos) {
        this.fishManagerPauseTimer -= delta;
        if (this.fishManagerPauseTimer <= 0) {
          const pts = world.getFishManagerPatrolPoints();
          if (pts.length > 0) {
            this.fishManagerPatrolIdx = (this.fishManagerPatrolIdx + 1) % pts.length;
            const nextPt = pts[this.fishManagerPatrolIdx];
            this.moveToWithSmartMotorbike(nextPt, 0.85, world, () => {
              this.fishManagerPauseTimer = 2.0;
              this.activity = 'idle';
            });
          } else {
            this.fishManagerPauseTimer = 2.0;
          }
        }
      }
    } else if (this.taskState === 'salesMonitoring') {
      const moved = this.updateMovement(delta, moveSpeedMult, moveSpeedOverride);
      if (!moved && !this.targetPos) {
        this.activity = 'idle';
        this.salesScanTimer -= delta;
        if (this.salesScanTimer <= 0) {
          const execSpeedFactor =
            this.profession === 'wholesale_sales' && world.hasTech?.('mech_exec_training')
              ? 0.5
              : 1;
          this.salesScanTimer = 2.4 * execSpeedFactor;
          this.runSalesMonitoringTick(world);
        }
      }
    } else if (this.taskState === 'salesCoordinatingContract') {
      this.activity = 'working';
      this.salesWaitTimer -= delta;
      if (this.salesWaitTimer <= 0) {
        const res = world.tryCoordinateSalesContract(this);
        if (res.status === 'none') {
          this.commandSalesStartWork(world);
        } else {
          const prospectingMultiplier = this.salesLevel >= 4 ? 0.8 : 1;
          const execSpeedFactor =
            this.profession === 'wholesale_sales' && world.hasTech?.('mech_exec_training')
              ? 0.5
              : 1;
          const priorityVip = world.isVipContractPrioritized(this.salesActiveContractId);
          this.salesWaitTimer =
            (res.status === 'dispatched'
              ? 3.5
              : priorityVip
                ? 0.75
                : 2.2) *
            prospectingMultiplier *
            execSpeedFactor;
        }
      }
    } else if (this.taskState === 'salesVipMarketing') {
      this.salesVipMarketingRemaining = Math.max(0, this.salesVipMarketingRemaining - delta);
      const moved = this.updateMovement(delta, moveSpeedMult, moveSpeedOverride);
      if (!moved && !this.targetPos) {
        const nextStop = this.salesVipMarketingStops[this.salesVipMarketingStopIndex];
        if (nextStop) {
          this.salesVipMarketingStopIndex++;
          this.activity = 'moving';
          this.moveToWithSmartMotorbike(nextStop, 0.9, world, () => {
            this.activity = 'working';
          });
        } else if (this.salesVipMarketingRemaining <= 0) {
          this.completeSalesVipMarketing(world);
        } else {
          this.activity = 'working';
        }
      }
    } else if (this.taskState === 'salesVipReturning' || this.taskState === 'salesNegotiatingSeafood') {
      this.updateMovement(delta, moveSpeedMult, moveSpeedOverride);
    } else if (this.taskState === 'operatingProcessor') {
      this.activity = 'working';
      const proc = world.findProcessorById(this.assignedProcessorId);
      if (!proc || !proc.hasWorker(this.id)) {
        this.taskState = 'idle';
        this.activity = 'idle';
      } else {
        const lookDir = new THREE.Vector3().subVectors(proc.position, this.group.position);
        this.group.rotation.y = Math.atan2(lookDir.x, lookDir.z);
        if (proc.machineState === 'output_ready') {
          const produced = proc.collectOutput();
          if (produced) {
            this.carryingProcOutput = produced;
            this.syncPropsVisibility();
            this.gainWorkXp(1, world);
            world.playSound('harvest');
            world.spawnFloatingText(
              this.getHeadWorldPosition(),
              `Xong ${PROCESSING_RECIPES[produced].label}!`,
              'seed',
            );
            this.deliverProcessedOutputToBarn(proc, world);
          }
        } else if (proc.machineState === 'idle') {
          this.advanceProcessorPipeline(proc, world);
        }
      }
    } else if (this.taskState === 'waitingProcInputs') {
      this.retryTimer -= delta;
      if (this.retryTimer <= 0) {
        this.retryTimer = 1.2;
        const proc = world.findProcessorById(this.assignedProcessorId);
        if (proc && proc.hasWorker(this.id)) {
          this.advanceProcessorPipeline(proc, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'porterWaiting') {
      const moved = this.updateMovement(delta, speedMult);
      if (!moved && !this.targetPos) {
        this.activity = 'idle';
        this.porterScanTimer -= delta;
        if (this.porterScanTimer <= 0) {
          this.porterScanTimer = 1.0;
          if (world.hasServiceTruckUnloading()) {
            this.commandPorterStartWork(world);
          }
        }
      }
    } else if (this.taskState === 'porterUnloadingServiceTruck') {
      const moved = this.updateMovement(delta, speedMult);
      if (!world.hasServiceTruckUnloading()) {
        if (this.activity === 'working') this.gainWorkXp(1, world);
        this.commandPorterStartWork(world);
      } else if (!moved && !this.targetPos) {
        this.activity = 'working';
        world.assistServiceTruckUnload(delta);
      }
    } else if (this.taskState === 'buyerPatrolling') {
      this.buyerScanTimer -= delta;
      if (this.buyerScanTimer <= 0) {
        this.buyerScanTimer = 1.8;
        const shortages = world.getBuyerToolShortages();
        const hasMissingTools =
          shortages.wateringCans > 0 ||
          shortages.pondCleanTools > 0 ||
          shortages.wheelbarrows > 0 ||
          shortages.tillers > 0;
        if (hasMissingTools && world.getGold() >= 40) {
          this.dispatchBuyerBuyTools(world);
          return;
        }
        const proposal = world.getActiveBuyerProposal();
        if (proposal && proposal.status === 'approved') {
          this.dispatchBuyerExecuteProposal(proposal.id, world);
          return;
        }
      }
      const moved = this.updateMovement(delta, moveSpeedMult, moveSpeedOverride);
      if (!moved && !this.targetPos) {
        this.buyerPauseTimer -= delta;
        if (this.buyerPauseTimer <= 0) {
          const pts = [
            world.getOffice().interactPoint,
            world.getBarn().interactPoint,
            world.getFishWarehouse().interactPoint,
            world.getOffice().interactPoint,
          ];
          this.buyerPatrolIdx = (this.buyerPatrolIdx + 1) % pts.length;
          const nextPt = pts[this.buyerPatrolIdx];
          this.moveToWithSmartMotorbike(nextPt, 0.85, world, () => {
            if (this.buyerPatrolIdx === 0 && this.attachedVehicle instanceof Motorbike) {
              this.parkAttachedMotorbikeThen(world, () => {
                this.buyerPauseTimer = 2.6;
                this.activity = 'idle';
              });
              return;
            }
            this.buyerPauseTimer = 2.6;
            this.activity = 'idle';
          });
        }
      }
    } else if (this.taskState === 'eatingAtCanteen') {
      this.activity = 'resting';
      this.restAnimTime += delta;
      this.restBadgeSprite.position.y = 2.38 + Math.sin(this.restAnimTime * 2.4) * 0.06;
      this.canteenTimer -= delta;
      this.canteenElapsedTimer += delta;
      if (this.canteenTimer <= 0) {
        this.finishCanteenMeal(world);
      }
    } else if (this.taskState === 'driverWaitingAtRest') {
      this.activity = 'resting';
      this.restAnimTime += delta;
      this.restBadgeSprite.position.y = 2.38 + Math.sin(this.restAnimTime * 2.4) * 0.06;
    } else if (this.taskState === 'resting') {
      this.activity = 'resting';
      this.restAnimTime += delta;
      this.restBadgeSprite.position.y = 2.38 + Math.sin(this.restAnimTime * 2.4) * 0.06;
      this.restTimer -= delta;
      if (this.restTimer <= 0) {
        this.finishRestingAndResumeWork(world);
      }
    } else if (this.taskState === 'cleaningPond') {
      this.activity = 'working';
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        this.holdingShovel = false;
        if (this.holdingPondCleanTool) {
          this.holdingPondCleanTool = false;
          world.returnPondCleanTool();
        }
        this.syncPropsVisibility();
        const pond = world.findFishPondById(this.assignedFishPondId);
        if (pond) {
          pond.cleanPond();
          this.grantWorkKpiExp(5, world);
          world.playSound('plant');
          world.spawnFloatingText(
            pond.interactPoint.clone().add(new THREE.Vector3(0, 2.0, 0)),
            'Ao sạch sẽ — Sẵn sàng thả giống!',
            'water',
          );
          this.advanceFishPondPipeline(pond, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'stockingPond') {
      this.activity = 'working';
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        const count = this.carryingFryCount;
        const species = this.carryingFrySpecies ?? 'pangasius';
        this.carryingFryCount = 0;
        this.carryingFrySpecies = null;
        this.syncPropsVisibility();
        const pond = world.findFishPondById(this.assignedFishPondId);
        if (pond && count > 0) {
          const added = pond.stockFish(species, count);
          if (added < count) {
            world.refundFishFry(species, count - added);
          }
          this.grantWorkKpiExp(5, world);
          world.playSound('plant');
          world.spawnFloatingText(
            pond.interactPoint.clone().add(new THREE.Vector3(0, 2.0, 0)),
            `Đã thả ${added} giống ${FISH_CONFIG[species].label}!`,
            'water',
          );
          this.advanceFishPondPipeline(pond, world);
        } else {
          if (count > 0) world.refundFishFry(species, count);
          if (pond) this.advanceFishPondPipeline(pond, world);
          else {
            this.taskState = 'idle';
            this.activity = 'idle';
          }
        }
      }
    } else if (this.taskState === 'feedingPond') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        const usedKind = this.carryingFishFeedKind ?? 'standard';
        this.carryingFishFeed = false;
        this.carryingFishFeedKind = null;
        this.syncPropsVisibility();
        const pond = world.findFishPondById(this.assignedFishPondId);
        if (pond) {
          pond.feedFish(usedKind);
          this.grantWorkKpiExp(4, world);
          world.playSound('plant');
          world.spawnFloatingText(
            pond.interactPoint.clone().add(new THREE.Vector3(0, 2.0, 0)),
            `Đã cho ${FISH_CONFIG[pond.species].label} ăn (${pond.feedCount}/4)${
              usedKind === 'special' ? ' · Cám chuyên biệt 1.5x!' : ''
            }`,
            'water',
          );
          this.advanceFishPondPipeline(pond, world);
        } else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'harvestingPond') {
      this.workTimer -= workDelta;
      if (this.workTimer <= 0) {
        const pond = world.findFishPondById(this.assignedFishPondId);
        if (pond && pond.readyToHarvest) {
          const res = pond.harvestFish(
            world.getSeasonHarvestYieldMultiplier?.() ?? 1,
            world.hasTech?.('bio_super_yield') ?? false,
          );
          if (res.count > 0) {
            this.carryingFishSpecies = res.species;
            this.carryingFishCount = res.count;
            this.carryingFishStockedCount = res.stockedCount;
            this.carryingFishSurvivalPct = res.survivalPct;
            this.syncPropsVisibility();
            world.playSound('harvest');
            world.spawnFloatingText(
              this.getHeadWorldPosition(),
              `Vớt ${res.count}/${res.stockedCount} ${FISH_CONFIG[res.species].label} (Sống ${res.survivalPct}%)`,
              'water',
            );
            if (world.isFishBoatLoadingAtPier()) {
              this.deliverFishToFishBoat(pond, world);
            } else {
              this.deliverFishToBarn(pond, world);
            }
            return;
          }
        }
        if (pond) this.advanceFishPondPipeline(pond, world);
        else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'waitingFishPond') {
      const pond = world.findFishPondById(this.assignedFishPondId);
      if (!pond || !pond.isDug) {
        this.clearAssignment(world);
        this.taskState = 'idle';
        this.activity = 'idle';
      } else {
        const boatNeeded = world.getFishBoatNeededSpecies();
        const readyForBoat =
          pond.readyToHarvest &&
          world.isFishBoatLoadingAtPier() &&
          ((boatNeeded[pond.species] ?? 0) > 0 ||
            (boatNeeded.pangasius === 0 && boatNeeded.carp === 0));
        if (
          !pond.progressionLocked &&
          (pond.waterDirty ||
            pond.pondStage === 'needs_clean' ||
            pond.fishCount <= 0 ||
            pond.needsFeed ||
            readyForBoat)
        ) {
          this.advanceFishPondPipeline(pond, world);
        }
      }
    } else if (
      this.taskState === 'waitingFishFeed' ||
      this.taskState === 'waitingFishFry' ||
      this.taskState === 'waitingPondCleanTool'
    ) {
      this.retryTimer -= delta;
      if (this.retryTimer <= 0) {
        this.retryTimer = 1.4;
        const pond = world.findFishPondById(this.assignedFishPondId);
        if (pond) this.advanceFishPondPipeline(pond, world);
        else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'waitingPenFeed' || this.taskState === 'waitingPenCan') {
      this.retryTimer -= delta;
      if (this.retryTimer <= 0) {
        this.retryTimer = 1.2;
        const pen = world.findPenById(this.assignedPenId);
        if (pen) this.advancePenPipeline(pen, world);
        else {
          this.taskState = 'idle';
          this.activity = 'idle';
        }
      }
    } else if (this.taskState === 'drivingTruck') {
      const truckSeasonMult = world.getVehicleSpeedMultiplier?.() ?? 1;
      const moved = this.updateMovement(delta, truckSeasonMult, 5.5, 3.2, 8.5);
      const truck = this.attachedVehicle instanceof Truck ? this.attachedVehicle : null;
      if (truck) {
        if (
          !moved &&
          !this.targetPos &&
          (truck.truckState === 'DRIVING_TO_DESTINATION' || truck.truckState === 'RETURNING_TO_BASE')
        ) {
          if (this.truckDriveKind) {
            this.onTruckDriveArrived(truck, this.truckDriveKind, world);
          } else {
            world.resumeSavedTruckDrive(truck);
          }
          return;
        }
        if (!truck.stuckCheckPos) {
          truck.stuckCheckPos = truck.group.position.clone();
        }
        truck.stuckTimer += delta;
        if (truck.stuckTimer >= 4.0) {
          const disp = Math.hypot(
            truck.group.position.x - truck.stuckCheckPos.x,
            truck.group.position.z - truck.stuckCheckPos.z,
          );
          truck.stuckTimer = 0;
          truck.stuckCheckPos.copy(truck.group.position);
          if (disp <= 0.2) {
            if (truck.stuckRecalcCount < 2) {
              truck.stuckRecalcCount += 1;
              this.recalculateTruckPath(world);
            } else {
              this.snapTruckToNearestRoad(world);
            }
          } else {
            truck.stuckRecalcCount = 0;
          }
        }
      }
    } else {
      const moved = this.updateMovement(delta, moveSpeedMult, moveSpeedOverride);
      if (
        !moved &&
        this.taskState === 'idle' &&
        !this.assignedPlot &&
        !this.assignedPlotId &&
        !this.assignedPenId &&
        !this.assignedFishPondId &&
        !this.assignedProcessorId &&
        !this.attachedVehicle &&
        this.targetLoadingTruckId === null
      ) {
        if (this.profession === 'accountant') {
          this.idleStationTimer -= delta;
          if (this.idleStationTimer <= 0) {
            this.idleStationTimer = 3.0;
            if (world.hasPendingTaxToFile()) {
              this.commandAccountantFileTax(world);
            } else {
              this.commandGoToAccountantDesk(world);
            }
          }
        } else if (this.profession === 'manager') {
          this.idleStationTimer -= delta;
          if (this.idleStationTimer <= 0) {
            this.idleStationTimer = 1.5;
            this.commandManagerStartPatrol(world);
          }
        } else if (this.profession === 'buyer') {
          this.idleStationTimer -= delta;
          if (this.idleStationTimer <= 0) {
            this.idleStationTimer = 1.2;
            this.commandBuyerStartWork(world);
          }
        } else if (this.profession === 'porter') {
          this.idleStationTimer -= delta;
          if (this.idleStationTimer <= 0) {
            this.idleStationTimer = 1.0;
            this.commandPorterStartWork(world);
          }
        } else if (this.profession === 'fish_manager') {
          this.idleStationTimer -= delta;
          if (this.idleStationTimer <= 0) {
            this.idleStationTimer = 1.2;
            this.commandFishManagerStartPatrol(world);
          }
        } else if (isSalesProfession(this.profession)) {
          this.idleStationTimer -= delta;
          if (this.idleStationTimer <= 0) {
            this.idleStationTimer = 1.5;
            this.commandSalesStartWork(world);
          }
        }
      }
    }

    if (this.attachedVehicle) {
      if (this.activity === 'moving') this.activity = 'pushing';
      this.attachedVehicle.syncToDriver(
        this.group.position,
        this.group.rotation.y,
        this.lastStepDistance,
      );
    } else if (
      (this.carryingCrop !== null ||
        this.carryingPenFeed ||
        this.carryingFreshGrass ||
        this.carryingFishFeed ||
        this.carryingFishCount > 0 ||
        this.carryingFryCount > 0 ||
        this.carryingWaste ||
        this.carryingEggs > 0 ||
        this.carryingMilk > 0 ||
        this.carryingProcInput !== null ||
        this.carryingProcOutput !== null ||
        this.carryingTruckLoad !== null ||
        this.taskState === 'managerReturningToBarn' ||
        this.taskState === 'salesSellingAtMarket') &&
      this.activity === 'moving'
    ) {
      this.activity = 'carrying';
    }

    this.syncPropsVisibility();
    const isCarryingAny =
      !this.attachedVehicle &&
      (this.carryingCrop !== null ||
        this.carryingFertilizer ||
        this.carryingPenFeed ||
        this.carryingFreshGrass ||
        this.carryingFishFeed ||
        this.carryingFishCount > 0 ||
        this.carryingFryCount > 0 ||
        this.carryingWaste ||
        this.carryingEggs > 0 ||
        this.carryingMilk > 0 ||
        this.carryingProcInput !== null ||
        this.carryingProcOutput !== null ||
        this.carryingTruckLoad !== null ||
        this.taskState === 'managerReturningToBarn' ||
        this.taskState === 'salesSellingAtMarket');

    const isDrivingTruck = this.attachedVehicle?.type === 'truck';
    this.updateLimbAnimation(
      delta,
      isCarryingAny,
      this.attachedVehicle !== null && !isDrivingTruck && !isRidingMotorbike,
      isDrivingTruck,
      isRidingMotorbike,
    );

    const { iconKind, tone } = this.getOverheadIconAndTone();
    const detailTitle = isLeveledProfession(this.profession)
      ? `${this.name} · ${'★'.repeat(this.level)} Lv.${this.level}`
      : this.name;
    const eatingTimer =
      this.taskState === 'eatingAtCanteen' && this.canteenTimer > 0
        ? `🍜 ${Math.max(1, Math.ceil(this.canteenTimer))}s`
        : undefined;
    this.updateOverheadLabels(detailTitle, this.getStatusText(world), iconKind, tone, eatingTimer);
  }
}
