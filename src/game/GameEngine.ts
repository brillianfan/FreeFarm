import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AudioManager } from './AudioManager';
import { Boss } from './Boss';
import { Building } from './Building';
import {
  AQUACULTURE_PIER,
  BARN_LOADING_BAY,
  EAST_TOWN_BAYS,
  EAST_TOWN_BUILDINGS,
  EastTownDeliveryArea,
  FARM_ZONE_BUILDINGS,
  getEastTownDeliveryBay,
  getEastTownDeliveryLane,
  getLoadingBayLanePosition,
  getMotorbikeParkingSlotPosition,
  getMotorbikeParkingSlotRotationY,
  getTruckParkingSlotPosition,
  getTruckParkingSlotRotationY,
  MACHINERY_YARD,
  MOTORBIKE_PARKING_LOT,
  TRUCK_PARKING_LOT,
} from './EastTownLayout';
import { EnvironmentBuilder, PASTURE_ZONE } from './EnvironmentBuilder';
import { Farmer } from './Farmer';
import { FarmPlot } from './FarmPlot';
import { FishBoat, FishBoatWorldBridge } from './FishBoat';
import { FishPond } from './FishPond';
import { LivestockLot } from './LivestockLot';
import { LivestockPen } from './LivestockPen';
import { NavigationGrid } from './Pathfinder';
import { MAX_WORKERS_PER_PLANT, ProcessingPlant } from './ProcessingPlant';
import { RestArea } from './RestArea';
import { SaveManager } from './SaveManager';
import { countSupplyOrderItems, ServiceDeliveryTruck } from './ServiceTruck';
import {
  AgriSupplyOrder,
  ACCOUNTANT_DISCOUNT_RATE,
  BANK_ACCOUNTANT_INTEREST_RATE,
  BANK_BASE_INTEREST_RATE,
  BANK_LOAN_TERM_DAYS,
  BANK_MAX_CREDIT,
  BankLoanRecord,
  BankSummary,
  BARN_EXP_VALUES,
  BUYER_MAX_COUNT,
  CANDIDATE_FREE_REFRESHES_PER_DAY,
  CANDIDATE_REFRESH_FEE,
  CANTEEN_MEAL_COST_ACCOUNTANT,
  CANTEEN_MEAL_COST_STANDARD,
  CANTEEN_SERVINGS_PER_FOOD_UNIT,
  CanteenFoodQueueItem,
  CanteenSupplyMode,
  COLD_STORAGE_AUTO_SELL_THRESHOLDS,
  COLD_STORAGE_BUY_PRICE,
  COLD_STORAGE_CAPACITY,
  COLD_STORAGE_RENT_DAILY,
  COLD_STORAGE_REQUIRED_LEVEL,
  ColdStorageSummary,
  getBuyerDiscountRate,
  getBuyerProcurementPrice,
  AQUACULTURE_LOT_PRICE_GROWTH,
  BuyerDailyProposal,
  BuyerProposalItem,
  BuyerSupplyKey,
  CROP_CONFIG,
  CropType,
  DailyLedgerRecord,
  DAY_DURATION,
  DEFAULT_INVENTORY_ALLOCATION_CONFIG,
  DEFAULT_RESERVE_LIMITS,
  DRIVER_CANTEEN_EAT_DURATION,
  DRIVER_KPI_BONUS_GOLD,
  DRIVER_KPI_TRIPS_STEP,
  DRIVER_MAX_CONSECUTIVE_TRIPS,
  FARMER_KPI_BONUS_GOLD,
  FARMER_KPI_EXP_STEP,
  FarmerSummary,
  FinanceCategoryBreakdown,
  FinanceCategoryKey,
  FinanceEntry,
  FinanceExpenseCategory,
  FinanceIncomeCategory,
  FinanceSummary,
  FISH_CONFIG,
  FISH_EXP_PER_FISH,
  FISH_BOAT_BUY_PRICE,
  FISH_BOAT_RENT_DAILY,
  FISH_LOT_BUY_PRICE,
  FISH_LOT_RENT_DAILY,
  FISH_MANAGER_MAX_COUNT,
  FISH_POND_DIG_COST,
  FISH_POND_REQUIRED_LEVEL,
  TOTAL_FISH_POND_LOTS,
  FishFryProposal,
  FishManagerTask,
  FishPondSummary,
  FishSpecies,
  FloatingTextTone,
  GameCallbacks,
  InventoryAllocationConfig,
  ItemAllocationBreakdown,
  getAccountantDiscountRate as getAccountantLevelDiscount,
  getFarmLevelInfo,
  getMaxFarmPlotsForLevel,
  getMaxUnlockedPensForLevel,
  getMaxUnlockedPondsForLevel,
  getWholesalePrice,
  getUnitNextLevelXp,
  getUnitXpForLevel,
  getVipLevelBonusRate,
  getSalesLevel,
  getSalesNegotiationBonus,
  SALES_COMMISSION_RATE,
  isLeveledProfession,
  isSalesProfession,
  LIVESTOCK_CONFIG,
  LIVESTOCK_LOT_BUY_PRICE,
  LIVESTOCK_LOT_PRICE_GROWTH,
  LIVESTOCK_LOT_RENT_DAILY,
  LandExpansionStatus,
  LivestockLotSummary,
  MANAGER_KPI_BONUS_GOLD,
  MANAGER_KPI_FARM_EXP_STEP,
  MANAGER_MAX_COUNT,
  MANAGER_ZONE_LABELS,
  MANAGER_ZONE_ORDER,
  ManagerZone,
  MarketSellItemKey,
  MAX_FARM_LEVEL,
  MAX_FISH_FEEDINGS,
  MAX_MOTORBIKES,
  MAX_PEN_LEVEL,
  MAX_TRUCKS,
  PEN_BUILD_COST,
  PEN_REQUIRED_FARM_LEVEL,
  PEN_UPGRADE_CONFIG,
  PenLevel,
  PenSummary,
  PenType,
  PLOT_BUY_PRICE,
  PLOT_RENT_GROWTH_PER_LEVEL,
  PLOT_RENT_DAILY,
  PlotSummary,
  PROCESSING_RECIPES,
  ProcessingRecipeId,
  ProcessorSummary,
  PROFESSION_CONFIG,
  ProfessionType,
  RESEARCH_LAB_BUILD_COST,
  RESEARCH_LAB_REQUIRED_LEVEL,
  RESERVE_LIMIT_ITEMS,
  ReserveLimits,
  RETAIL_SALES_MAX_COUNT,
  SavedGameState,
  SavedPenData,
  WHOLESALE_SALES_MAX_COUNT,
  SEAFOOD_LARGE_LOT_BONUS,
  SEAFOOD_LARGE_LOT_MIN_QTY,
  SeizedAssetInfo,
  ServiceModalType,
  SupermarketContract,
  SupermarketContractRequirement,
  SUPPLY_PRICES,
  TAX_ACCOUNTANT_DISCOUNT,
  TAX_CYCLE_DAYS,
  TAX_GRACE_DAYS,
  TAX_LATE_PENALTY_DAILY,
  TAX_RATE,
  TaxSummary,
  TECH_TREE_CONFIG,
  TechId,
  TRUCK_CARGO_ITEMS,
  TRUCK_TIER_CONFIG,
  TRUCK_TIER_ORDER,
  TruckCargoKey,
  TruckTier,
  UNIT_HIRE_BROKERAGE_STEP,
  UNIT_HIRE_WAGE_STEP,
  UnitCandidateOffer,
  VEHICLE_CONFIG,
  VehicleSummary,
  VehicleType,
  VET_BASE_FEE,
} from './types';
import {
  getSeasonForDay,
  MarketEconomy,
  rollWeatherForSeason,
  SEASON_META,
  SeasonType,
  WEATHER_META,
  WeatherType,
} from './MarketEconomy';
import { Unit, WorldBridge } from './Unit';
import { HandTiller, MiniTractor, Motorbike, Truck, Vehicle, Wheelbarrow } from './Vehicle';
import { Veterinarian } from './Veterinarian';
import { WaterPond } from './WaterPond';

export interface SelectionBoxRect {
  active: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface GroundMarker {
  mesh: THREE.Mesh;
  age: number;
}

const _projVec = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _panDelta = new THREE.Vector3();

/**
 * GameEngine - Realistic Low-Poly 3D Farm Simulation Controller.
 * Integrates expanded North/East map, 1x1 Grid A* pathfinding, 4 Stickman Professions,
 * 7-minute Day/Hour Clock & Periodic Payroll with Strike mechanics, MiniTractor 3-plot row plowing,
 * 3 Service Centers (Labor, Agri-Wholesale, Vet Clinic), Rest Area, and SaveManager persistence.
 */
export class GameEngine implements WorldBridge, FishBoatWorldBridge {
  private container: HTMLElement;
  private callbacks: GameCallbacks;
  private onMarqueeChange: (rect: SelectionBoxRect) => void;
  private onContextLost: (lost: boolean) => void;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private isSoftwareGl: boolean;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  public timeScale = 1;
  private audio = new AudioManager();
  public readonly navGrid = new NavigationGrid();
  private saveManager = new SaveManager();

  // Entities
  private plots: FarmPlot[] = [];
  private livestockLots: LivestockLot[] = [];
  private fishPonds: FishPond[] = [];
  private get pens(): LivestockPen[] {
    return this.livestockLots
      .map((lot) => lot.pen)
      .filter((pen): pen is LivestockPen => pen !== null);
  }
  private processors: ProcessingPlant[] = [];
  private barn!: Building;
  private coldStorage!: Building;
  private office!: Building;
  private researchLab!: Building;
  private canteen!: Building;
  private sprinklerGroup!: THREE.Group;
  private sprinklerHeads: THREE.Group[] = [];
  private fishWarehouse!: Building;
  private market!: Building;
  private laborCenter!: Building;
  private agriCenter!: Building;
  private vetCenter!: Building;
  private bank!: Building;
  private taxOffice!: Building;
  private transportCompany!: Building;
  private supermarket!: Building;
  private residentialArea!: Building;
  private fineDining!: Building;
  private grandHotel!: Building;
  private seafoodPlant!: Building;
  private waterPond!: WaterPond;
  private restArea!: RestArea;
  private fishRestArea!: RestArea;
  private buildings: Building[] = [];
  private vehicles: Vehicle[] = [];
  private serviceTruck!: ServiceDeliveryTruck;
  private fishBoat!: FishBoat;
  private fishBoatOwned = false;
  private fishBoatRented = false;
  private fishBoatFreeRentalThroughDay = 0;
  private fishBoatFreeRentalGiftGranted = false;
  private boss!: Boss;
  private veterinarian!: Veterinarian;
  private farmers: Farmer[] = [];
  private leavingFarmers: Farmer[] = [];
  private units: Unit[] = [];

  private selectedUnits: Unit[] = [];
  private selectedPlot: FarmPlot | null = null;
  private selectedPen: LivestockPen | null = null;
  private selectedProcessor: ProcessingPlant | null = null;
  private selectedFishPond: FishPond | null = null;
  private selectedFishBoat = false;

  // Economy, HR & Finance State
  private autoSaveTimer = 0;
  private inspectorSyncTimer = 0;
  private resourceSyncTimer = 0;
  private skipSaveOnUnload = false;

  private gold = 60;
  private wheatSeeds = 5;
  private cornSeeds = 0;
  private carrotSeeds = 0;
  private tomatoSeeds = 0;
  private potatoSeeds = 0;
  private wateringCansTotal = 2;
  private pondCleanToolsTotal = 1;
  private fertilizerBags = 10;
  private strawStored = 0;
  private freshGrassStored = 0;
  private chickenFeedBags = 0;
  private fishFeedBags = 0;
  private specialFishFeedBags = 0;
  private fishMedicineBottles = 0;
  private fishFryProposals: FishFryProposal[] = [];
  private nextFishProposalSeq = 1;
  private buyerProposal: BuyerDailyProposal | null = null;
  private nextBuyerProposalSeq = 1;
  private wheatStored = 0;
  private cornStored = 0;
  private carrotStored = 0;
  private tomatoStored = 0;
  private potatoStored = 0;
  private eggsStored = 0;
  private milkStored = 0;
  private flourStored = 0;
  private breadStored = 0;
  private cheeseStored = 0;
  private pangasiusStored = 0;
  private carpStored = 0;
  private pangasiusFryStored = 0;
  private carpFryStored = 0;
  private activeSeedType: CropType = 'wheat';
  private nextFarmerSeq = 2;
  private nextVehicleSeq = 3;
  private nextPenSeq = 1;

  private gameDay = 1;
  private dayElapsed = 0;
  private wageDebt = 0;
  private isOnStrike = false;

  private totalRevenue = 0;
  private totalExpenses = 0;
  private dailyLedgers = new Map<number, DailyLedgerRecord>();
  private transactions: FinanceEntry[] = [];
  private financeSeq = 1;

  // Business Tax Cycle State
  private taxableRevenuePeriod = 0;
  private pendingTaxPrincipal = 0;
  private pendingTaxPenalty = 0;
  private taxNoticeDay: number | null = null;
  private totalTaxPaid = 0;

  // Bank Credit & Default State
  private bankLoans: BankLoanRecord[] = [];
  private bankDefaulted = false;
  private seizedAsset: SeizedAssetInfo | null = null;
  private nextLoanSeq = 1;

  // Truck Logistics, Sales Reserves & Supermarket B2B Contracts
  private selectedTruckId: string | null = null;
  private supermarketContracts: SupermarketContract[] = [];
  private nextContractSeq = 1;
  private truckLoadDispatchTimer = 0;
  private wholesaleScanTimer = 0;
  private reserveLimits: ReserveLimits = { ...DEFAULT_RESERVE_LIMITS };
  private allocationConfig: InventoryAllocationConfig = {
    ...DEFAULT_INVENTORY_ALLOCATION_CONFIG,
  };
  private autoCloseB2BContracts = true;
  private silentTruckIds = new Set<string>();
  private pendingNegotiateSeafoodContractId: string | null = null;
  private salesLogisticsAlert: string | null = null;
  private eatingCommandToastAt = new Map<string, number>();

  // Season, Weather, Market Economy & Cold Storage State
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private groundMat!: THREE.MeshStandardMaterial;
  private weatherParticles: THREE.Points | null = null;
  private weatherParticlePositions: Float32Array | null = null;
  private weatherParticleSpeeds: Float32Array | null = null;
  private weatherAnimTime = 0;
  private currentSkyColor = new THREE.Color(SEASON_META.spring.skyHex);
  private currentFogColor = new THREE.Color(SEASON_META.spring.fogHex);
  private currentHemiSky = new THREE.Color(SEASON_META.spring.hemiSkyHex);
  private currentHemiGround = new THREE.Color(SEASON_META.spring.hemiGroundHex);
  private currentKeyLightColor = new THREE.Color(SEASON_META.spring.keyLightHex);
  private currentGroundTint = new THREE.Color(SEASON_META.spring.groundTintHex);
  private readonly weatherColorTarget = new THREE.Color();

  private marketEconomy = new MarketEconomy();
  private currentSeason: SeasonType = 'spring';
  private seasonDay = 1;
  private seasonYear = 1;
  private weatherType: WeatherType = 'spring_breeze';
  private tomorrowWeatherType: WeatherType = 'spring_breeze';
  private coldStorageOwned = false;
  private coldStorageRented = false;
  private coldStorageRentedAtDay = 1;
  private coldStorageInventory: Partial<Record<TruckCargoKey, number>> = {};
  private coldStorageStashTargets: Partial<Record<TruckCargoKey, number>> = {};
  private coldStorageAutoSellThreshold = 0;

  // Canteen Meal Cost & Self-Supply Kitchen State
  private canteenMode: CanteenSupplyMode = 'CASH';
  private canteenFoodBuffer = 0;
  private unpaidMealCost = 0;
  private totalMealsServed = 0;
  private canteenMealToastAt = -Infinity;
  private isSettlingUnpaidMeals = false;

  // Farm Level, Research Lab & Unit Candidate Offers
  private farmXp = 0;
  private lastFarmLevel = 1;
  private farmExpKpiMilestone = 0;
  private hireCandidates!: Record<'farmer' | 'worker', UnitCandidateOffer>;
  private candidateRefreshCountToday = 0;
  private hasResearchLab = false;
  private unlockedTechs = new Set<TechId>();
  private activeResearchId: TechId | null = null;
  private researchTimer = 0;

  // Camera Orbit/Pan State (Isometric feel)
  private camTarget = new THREE.Vector3(2.0, 0, -0.5);
  private camTargetDesired = new THREE.Vector3(2.0, 0, -0.5);
  private camYaw = Math.PI * 0.25;
  private camYawDesired = Math.PI * 0.25;
  private camPitch = 0.72;
  private camPitchDesired = 0.72;
  private camDist = 29;
  private camDistDesired = 29;

  // Input State
  private keys = new Set<string>();
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private isLeftDragging = false;
  private leftDownScreen = { x: 0, y: 0 };
  private isMiddleDragging = false;
  private middleLastScreen = { x: 0, y: 0 };

  // Touch Gesture State (1-finger pan, 2-finger pinch zoom, long-press / toggle marquee, context tap)
  private activeTouchPoints = new Map<number, { x: number; y: number }>();
  private touchMarqueeMode = false;
  private touchGesture: 'none' | 'pending_tap' | 'pan' | 'marquee' | 'pinch' = 'none';
  private touchStartScreen = { x: 0, y: 0 };
  private touchLastScreen = { x: 0, y: 0 };
  private touchLongPressTimer: number | null = null;
  private touchPinchLastDist = 0;

  private hoveredUnit: Unit | null = null;
  private hoveredPlot: FarmPlot | null = null;
  private hoveredLivestockLot: LivestockLot | null = null;
  private hoveredFishPond: FishPond | null = null;
  private hoveredPen: LivestockPen | null = null;
  private hoveredProcessor: ProcessingPlant | null = null;
  private hoveredBuilding: Building | null = null;
  private hoveredVehicle: Vehicle | null = null;
  private hoveredFishBoat: FishBoat | null = null;
  private lastHoverCheck = 0;

  private markers: GroundMarker[] = [];

  constructor(
    container: HTMLElement,
    callbacks: GameCallbacks,
    onMarqueeChange: (rect: SelectionBoxRect) => void,
    onContextLost: (lost: boolean) => void,
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.onMarqueeChange = onMarqueeChange;
    this.onContextLost = onContextLost;

    this.isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.style.userSelect = 'none';

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xcce4f6);
    this.scene.fog = new THREE.FogExp2(0xcce4f6, 0.0072);

    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.5, 250);
    this.applyCameraTransform();

    this.setupLighting();
    const groundMesh = EnvironmentBuilder.build(
      this.scene,
      this.renderer.capabilities.getMaxAnisotropy(),
      this.navGrid,
    );
    this.groundMat = groundMesh.material as THREE.MeshStandardMaterial;
    this.hireCandidates = {
      farmer: this.rollCandidate('farmer'),
      worker: this.rollCandidate('worker'),
    };
    this.setupFarmEntities();
    this.setupWeatherParticles();
    this.tomorrowWeatherType = rollWeatherForSeason(getSeasonForDay(this.gameDay + 1).season);
    this.loadGame();
    this.applySeasonVisualsInstant();
    this.applyFarmProgressionLocks();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitResources();
    this.emitCandidates();
    this.emitFinance();
    this.emitTax();
    this.emitBank();
    this.emitExpansion();
    this.emitContracts();
    this.emitFishBoat();
    this.emitSelection();
    this.emitInspector();
    this.startLoop();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xa5d8ff, 0x4f5d3a, 0.72);
    hemi.position.set(16, 42, -10);
    this.hemiLight = hemi;
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d0, 1.55);
    keyLight.position.set(36, 46, 26);
    keyLight.target.position.set(16, 0, -10);
    this.scene.add(keyLight.target);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.left = -48;
    keyLight.shadow.camera.right = 48;
    keyLight.shadow.camera.top = 42;
    keyLight.shadow.camera.bottom = -42;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 140;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.keyLight = keyLight;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbbe1ff, 0.42);
    rimLight.position.set(-18, 18, -28);
    this.scene.add(rimLight);
  }

  private setupWeatherParticles(): void {
    const count = 260;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 16 + (Math.random() - 0.5) * 96;
      positions[i * 3 + 1] = Math.random() * 24 + 1;
      positions[i * 3 + 2] = -4 + (Math.random() - 0.5) * 84;
      speeds[i] = 0.8 + Math.random() * 0.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.34,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.visible = false;
    this.weatherParticlePositions = positions;
    this.weatherParticleSpeeds = speeds;
    this.weatherParticles = points;
    this.scene.add(points);
  }

  private applySeasonVisualsInstant(): void {
    const meta = SEASON_META[this.currentSeason];
    this.currentSkyColor.setHex(meta.skyHex);
    this.currentFogColor.setHex(meta.fogHex);
    this.currentHemiSky.setHex(meta.hemiSkyHex);
    this.currentHemiGround.setHex(meta.hemiGroundHex);
    this.currentKeyLightColor.setHex(meta.keyLightHex);
    this.currentGroundTint.setHex(meta.groundTintHex);

    this.scene.background = this.currentSkyColor.clone();
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.currentFogColor);
    }
    if (this.hemiLight) {
      this.hemiLight.color.copy(this.currentHemiSky);
      this.hemiLight.groundColor.copy(this.currentHemiGround);
      this.hemiLight.intensity = meta.hemiIntensity;
    }
    if (this.keyLight) {
      this.keyLight.color.copy(this.currentKeyLightColor);
      this.keyLight.intensity = meta.keyLightIntensity;
    }
    if (this.groundMat) {
      this.groundMat.color.copy(this.currentGroundTint);
    }
  }

  private updateWeatherAndSeasonVisuals(rawDelta: number): void {
    const meta = SEASON_META[this.currentSeason];
    const t = Math.min(1, rawDelta * 1.6);

    this.weatherColorTarget.setHex(meta.skyHex);
    this.currentSkyColor.lerp(this.weatherColorTarget, t);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(this.currentSkyColor);
    }

    this.weatherColorTarget.setHex(meta.fogHex);
    this.currentFogColor.lerp(this.weatherColorTarget, t);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(this.currentFogColor);
    }

    if (this.hemiLight) {
      this.weatherColorTarget.setHex(meta.hemiSkyHex);
      this.currentHemiSky.lerp(this.weatherColorTarget, t);
      this.hemiLight.color.copy(this.currentHemiSky);

      this.weatherColorTarget.setHex(meta.hemiGroundHex);
      this.currentHemiGround.lerp(this.weatherColorTarget, t);
      this.hemiLight.groundColor.copy(this.currentHemiGround);

      this.hemiLight.intensity += (meta.hemiIntensity - this.hemiLight.intensity) * t;
    }

    if (this.keyLight) {
      this.weatherColorTarget.setHex(meta.keyLightHex);
      this.currentKeyLightColor.lerp(this.weatherColorTarget, t);
      this.keyLight.color.copy(this.currentKeyLightColor);
      this.keyLight.intensity += (meta.keyLightIntensity - this.keyLight.intensity) * t;
    }

    if (this.groundMat) {
      this.weatherColorTarget.setHex(meta.groundTintHex);
      this.currentGroundTint.lerp(this.weatherColorTarget, t);
      this.groundMat.color.copy(this.currentGroundTint);
    }

    if (!this.weatherParticles || !this.weatherParticlePositions || !this.weatherParticleSpeeds) {
      return;
    }

    const w = this.weatherType;
    const mat = this.weatherParticles.material as THREE.PointsMaterial;
    if (w === 'summer_sun' || w === 'autumn_clear') {
      this.weatherParticles.visible = false;
      return;
    }

    this.weatherParticles.visible = true;
    this.weatherAnimTime += rawDelta;

    let fallSpeed = 2.5;
    let driftX = 0;
    let driftZ = 0;
    let swayAmp = 0;
    if (w === 'summer_rain') {
      mat.color.setHex(0x9ad8ff);
      mat.size = 0.42;
      mat.opacity = 0.72;
      fallSpeed = 24;
      driftX = -2.2;
      driftZ = 1.2;
    } else if (w === 'spring_drizzle') {
      mat.color.setHex(0xc7ebff);
      mat.size = 0.28;
      mat.opacity = 0.56;
      fallSpeed = 12.5;
      driftX = -1.0;
      driftZ = 0.6;
    } else if (w === 'spring_breeze') {
      mat.color.setHex(0xfbcfe8);
      mat.size = 0.32;
      mat.opacity = 0.78;
      fallSpeed = 2.0;
      driftX = 1.6;
      driftZ = 0.8;
      swayAmp = 1.1;
    } else {
      // winter_frost
      mat.color.setHex(0xf1f5f9);
      mat.size = 0.36;
      mat.opacity = 0.82;
      fallSpeed = 3.1;
      driftX = -0.8;
      driftZ = 0.5;
      swayAmp = 0.75;
    }

    const pos = this.weatherParticlePositions;
    const speeds = this.weatherParticleSpeeds;
    const count = speeds.length;
    const centerX = this.camTarget.x;
    const centerZ = this.camTarget.z;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const spd = speeds[i];
      pos[idx + 1] -= fallSpeed * spd * rawDelta;
      pos[idx] += (driftX + (swayAmp > 0 ? Math.sin(this.weatherAnimTime * 1.4 + i) * swayAmp : 0)) * rawDelta;
      pos[idx + 2] += (driftZ + (swayAmp > 0 ? Math.cos(this.weatherAnimTime * 1.1 + i) * swayAmp * 0.6 : 0)) * rawDelta;

      if (pos[idx + 1] < 0.2 || Math.abs(pos[idx] - centerX) > 54 || Math.abs(pos[idx + 2] - centerZ) > 48) {
        pos[idx] = centerX + (Math.random() - 0.5) * 96;
        pos[idx + 1] = 20 + Math.random() * 8;
        pos[idx + 2] = centerZ + (Math.random() - 0.5) * 84;
      }
    }
    const attr = this.weatherParticles.geometry.attributes.position as THREE.BufferAttribute;
    attr.needsUpdate = true;
  }

  private setupFarmEntities(): void {
    // 1. 30 single FarmPlots (4 starter plots plus 26 level-gated expansion plots in 5x6 grid)
    const starterPlotSpecs: Array<{ x: number; z: number; starter: boolean }> = [
      { x: -8.1, z: 3.2, starter: true },
      { x: -4.4, z: 3.2, starter: true },
      { x: -8.1, z: 6.9, starter: true },
      { x: -4.4, z: 6.9, starter: true },
    ];
    const starterPositions = new Set(starterPlotSpecs.map(({ x, z }) => `${x},${z}`));
    const expansionPlotSpecs = [3.2, 6.9, 10.6, 14.3, 18.0, 21.7].flatMap((z) =>
      [-11.8, -8.1, -4.4, -0.7, 3.0]
        .filter((x) => !starterPositions.has(`${x},${z}`))
        .map((x) => ({ x, z, starter: false })),
    );
    const plotSpecs = [...starterPlotSpecs, ...expansionPlotSpecs];
    plotSpecs.forEach((spec, idx) => {
      const plot = new FarmPlot(
        `plot-${idx}`,
        idx,
        new THREE.Vector3(spec.x, 0, spec.z),
        spec.starter ? 'owned' : 'locked',
        spec.starter,
      );
      this.plots.push(plot);
      this.scene.add(plot.group);
      this.navGrid.markWalkableRect(spec.x, spec.z, 3.2, 3.2);
    });

    // 1b. Ten South Aquaculture Fish Pond Planning Lots (5 cols x 2 rows, Unlocked at Farm Level 6+)
    const fishPondCols = [14.5, 28.0, 41.5, 55.0, 68.5];
    const fishPondSpecs = Array.from({ length: TOTAL_FISH_POND_LOTS }, (_, idx) => ({
      id: `fish-lot-${idx + 1}`,
      label: `Ao Nuôi Cá #${idx + 1}`,
      x: fishPondCols[idx % 5],
      z: idx < 5 ? 31.0 : 40.5,
    }));
    for (const spec of fishPondSpecs) {
      const pond = new FishPond(spec.id, spec.label, new THREE.Vector3(spec.x, 0, spec.z));
      this.fishPonds.push(pond);
      this.scene.add(pond.group);
      pond.syncNavGrid(this.navGrid);
    }

    // 2. Rectangular Stone-Bordered Water Pond near plots
    this.waterPond = new WaterPond(new THREE.Vector3(-1.5, 0, -8.5));
    this.scene.add(this.waterPond.group);
    this.navGrid.markRectObstacle(-1.5, -8.5, 7.6, 4.6);
    this.navGrid.markWalkableRect(this.waterPond.interactPoint.x, this.waterPond.interactPoint.z, 2.2, 1.8);

    // 3. Red Barn (with Accountant Desk)
    this.barn = new Building({
      id: 'barn-main',
      type: 'barn',
      name: 'Nhà Kho Đỏ',
      position: new THREE.Vector3(7.2, 0, -4.6),
      rotationY: 0,
      interactRadius: 4.2,
    });
    this.buildings.push(this.barn);
    this.scene.add(this.barn.group);
    this.navGrid.markRectObstacle(7.2, -4.6, 5.2, 5.8);
    this.navGrid.markWalkableRect(this.barn.interactPoint.x, this.barn.interactPoint.z, 2.6, 2.2);
    this.navGrid.markWalkableRect(
      this.barn.accountantDeskPoint.x,
      this.barn.accountantDeskPoint.z,
      2.2,
      2.4,
    );

    // 3b. Cold Storage Hall (Kho Lạnh Bảo Quản — Lv.8+), Operations Office, Staff Canteen & Aquaculture Fish Warehouse
    this.coldStorage = new Building({
      id: 'cold-storage-main',
      type: 'cold_storage',
      name: 'Kho Lạnh Bảo Quản',
      position: new THREE.Vector3(
        FARM_ZONE_BUILDINGS.coldStorage.x,
        0,
        FARM_ZONE_BUILDINGS.coldStorage.z,
      ),
      rotationY: FARM_ZONE_BUILDINGS.coldStorage.rotationY,
      interactRadius: 4.5,
    });
    this.buildings.push(this.coldStorage);
    this.scene.add(this.coldStorage.group);
    this.navGrid.markRectObstacle(
      FARM_ZONE_BUILDINGS.coldStorage.x,
      FARM_ZONE_BUILDINGS.coldStorage.z,
      6.2,
      5.0,
    );
    this.navGrid.markWalkableRect(
      this.coldStorage.interactPoint.x,
      this.coldStorage.interactPoint.z,
      3.0,
      2.6,
    );

    this.office = new Building({
      id: 'office-main',
      type: 'office',
      name: 'Văn Phòng Điều Hành',
      position: new THREE.Vector3(
        FARM_ZONE_BUILDINGS.office.x,
        0,
        FARM_ZONE_BUILDINGS.office.z,
      ),
      rotationY: FARM_ZONE_BUILDINGS.office.rotationY,
      interactRadius: 4.2,
    });
    this.buildings.push(this.office);
    this.scene.add(this.office.group);
    this.navGrid.markRectObstacle(FARM_ZONE_BUILDINGS.office.x, FARM_ZONE_BUILDINGS.office.z + 0.35, 6.2, 4.0);
    this.navGrid.markWalkableRect(this.office.interactPoint.x, this.office.interactPoint.z, 2.8, 2.4);

    this.researchLab = new Building({
      id: 'research-lab',
      type: 'research_lab',
      name: 'Trung Tâm Nghiên Cứu Nông Nghiệp',
      position: new THREE.Vector3(
        FARM_ZONE_BUILDINGS.researchLab.x,
        0,
        FARM_ZONE_BUILDINGS.researchLab.z,
      ),
      rotationY: FARM_ZONE_BUILDINGS.researchLab.rotationY,
      interactRadius: 4.3,
    });
    this.buildings.push(this.researchLab);
    this.scene.add(this.researchLab.group);
    this.navGrid.markRectObstacle(
      FARM_ZONE_BUILDINGS.researchLab.x,
      FARM_ZONE_BUILDINGS.researchLab.z + 0.15,
      5.4,
      4.4,
    );
    this.navGrid.markWalkableRect(
      this.researchLab.interactPoint.x,
      this.researchLab.interactPoint.z,
      3.0,
      2.6,
    );

    this.canteen = new Building({
      id: 'canteen-main',
      type: 'canteen',
      name: 'Nhà Ăn Nhân Viên',
      position: new THREE.Vector3(
        FARM_ZONE_BUILDINGS.canteen.x,
        0,
        FARM_ZONE_BUILDINGS.canteen.z,
      ),
      rotationY: FARM_ZONE_BUILDINGS.canteen.rotationY,
      interactRadius: 4.5,
    });
    this.buildings.push(this.canteen);
    this.scene.add(this.canteen.group);
    this.navGrid.markRectObstacle(FARM_ZONE_BUILDINGS.canteen.x, FARM_ZONE_BUILDINGS.canteen.z + 1.25, 6.2, 2.5);
    this.navGrid.markWalkableRect(FARM_ZONE_BUILDINGS.canteen.x, FARM_ZONE_BUILDINGS.canteen.z - 2.8, 6.8, 4.2);
    this.navGrid.markWalkableRect(this.canteen.interactPoint.x, this.canteen.interactPoint.z, 3.0, 2.4);

    this.fishWarehouse = new Building({
      id: 'fish-warehouse',
      type: 'fish_warehouse',
      name: 'Nhà Kho Vùng Nuôi Cá',
      position: new THREE.Vector3(
        FARM_ZONE_BUILDINGS.fishWarehouse.x,
        0,
        FARM_ZONE_BUILDINGS.fishWarehouse.z,
      ),
      rotationY: FARM_ZONE_BUILDINGS.fishWarehouse.rotationY,
      interactRadius: 4.2,
    });
    this.buildings.push(this.fishWarehouse);
    this.scene.add(this.fishWarehouse.group);
    this.navGrid.markRectObstacle(FARM_ZONE_BUILDINGS.fishWarehouse.x, FARM_ZONE_BUILDINGS.fishWarehouse.z + 0.1, 5.4, 5.0);
    this.navGrid.markWalkableRect(
      this.fishWarehouse.interactPoint.x,
      this.fishWarehouse.interactPoint.z,
      2.8,
      2.4,
    );

    // 4. Rural Market (Khu Chợ Quê)
    this.market = new Building({
      id: 'market-main',
      type: 'market',
      name: 'Khu Chợ Quê',
      position: new THREE.Vector3(36.5, 0, 5.5),
      rotationY: -Math.PI / 2,
      interactRadius: 5.0,
    });
    this.buildings.push(this.market);
    this.scene.add(this.market.group);
    this.navGrid.markRectObstacle(37.4, 5.5, 5.2, 7.6);
    this.navGrid.markWalkableRect(this.market.interactPoint.x, this.market.interactPoint.z, 2.8, 2.6);

    // 5. Three Service Centers (North & East)
    this.laborCenter = new Building({
      id: 'labor-center',
      type: 'labor_center',
      name: 'Trung tâm Cung ứng Lao động',
      position: new THREE.Vector3(14.0, 0, -29.0),
      rotationY: 0,
      interactRadius: 4.5,
    });
    this.buildings.push(this.laborCenter);
    this.scene.add(this.laborCenter.group);
    this.navGrid.markRectObstacle(14.0, -29.3, 7.6, 5.8);
    this.navGrid.markWalkableRect(
      this.laborCenter.interactPoint.x,
      this.laborCenter.interactPoint.z,
      3.2,
      3.0,
    );

    this.vetCenter = new Building({
      id: 'vet-center',
      type: 'vet_center',
      name: 'Trung tâm Thú y',
      position: new THREE.Vector3(-8.0, 0, -29.0),
      rotationY: 0,
      interactRadius: 4.5,
    });
    this.buildings.push(this.vetCenter);
    this.scene.add(this.vetCenter.group);
    this.navGrid.markRectObstacle(-8.0, -29.3, 7.0, 5.4);
    this.navGrid.markWalkableRect(
      this.vetCenter.interactPoint.x,
      this.vetCenter.interactPoint.z,
      3.2,
      3.0,
    );

    this.agriCenter = new Building({
      id: 'agri-center',
      type: 'agri_center',
      name: 'Trung tâm Dịch vụ Nông nghiệp',
      position: new THREE.Vector3(50.5, 0, -11.0),
      rotationY: -Math.PI / 2,
      interactRadius: 5.0,
    });
    this.buildings.push(this.agriCenter);
    this.scene.add(this.agriCenter.group);
    this.navGrid.markRectObstacle(51.2, -11.0, 6.2, 8.2);
    this.navGrid.markWalkableRect(
      this.agriCenter.interactPoint.x,
      this.agriCenter.interactPoint.z,
      3.4,
      3.2,
    );

    this.bank = new Building({
      id: 'bank-main',
      type: 'bank',
      name: 'Ngân Hàng',
      position: new THREE.Vector3(26.5, 0, -29.0),
      rotationY: 0,
      interactRadius: 4.6,
    });
    this.buildings.push(this.bank);
    this.scene.add(this.bank.group);
    this.navGrid.markRectObstacle(26.5, -29.4, 8.2, 5.8);
    this.navGrid.markWalkableRect(
      this.bank.interactPoint.x,
      this.bank.interactPoint.z,
      3.4,
      3.0,
    );

    this.taxOffice = new Building({
      id: 'tax-office',
      type: 'tax_office',
      name: 'Chi Cục Thuế',
      position: new THREE.Vector3(36.5, 0, -29.0),
      rotationY: 0,
      interactRadius: 4.5,
    });
    this.buildings.push(this.taxOffice);
    this.scene.add(this.taxOffice.group);
    this.navGrid.markRectObstacle(36.5, -29.3, 7.6, 5.6);
    this.navGrid.markWalkableRect(
      this.taxOffice.interactPoint.x,
      this.taxOffice.interactPoint.z,
      3.2,
      3.0,
    );

    // 5b. Transport Company & Modern Supermarket (East Logistics Corridor)
    this.transportCompany = new Building({
      id: 'transport-company',
      type: 'transport_company',
      name: 'Công ty Vận Tải',
      position: new THREE.Vector3(52.0, 0, 7.6),
      rotationY: Math.PI,
      interactRadius: 5.2,
    });
    this.buildings.push(this.transportCompany);
    this.scene.add(this.transportCompany.group);
    this.navGrid.markRectObstacle(52.0, 7.6, 9.8, 5.4);
    this.navGrid.markWalkableRect(53.5, 3.2, 13.4, 4.8);
    this.navGrid.markTruckRoadRect(53.5, 2.3, 14.2, 6.2);

    this.supermarket = new Building({
      id: 'supermarket-main',
      type: 'supermarket',
      name: 'Khu Siêu Thị Hiện Đại',
      position: new THREE.Vector3(
        EAST_TOWN_BUILDINGS.supermarket.x,
        0,
        EAST_TOWN_BUILDINGS.supermarket.z,
      ),
      rotationY: EAST_TOWN_BUILDINGS.supermarket.rotationY,
      interactRadius: 6.8,
    });
    this.buildings.push(this.supermarket);
    this.scene.add(this.supermarket.group);
    this.navGrid.markRectObstacle(
      EAST_TOWN_BUILDINGS.supermarket.x,
      EAST_TOWN_BUILDINGS.supermarket.z,
      13.2,
      9.2,
    );
    this.navGrid.markWalkableRect(
      this.supermarket.interactPoint.x,
      this.supermarket.interactPoint.z,
      4.0,
      4.4,
    );

    this.residentialArea = new Building({
      id: 'residential-area',
      type: 'residential_area',
      name: 'Khu Dân Cư',
      position: new THREE.Vector3(
        EAST_TOWN_BUILDINGS.residentialArea.x,
        0,
        EAST_TOWN_BUILDINGS.residentialArea.z,
      ),
      rotationY: EAST_TOWN_BUILDINGS.residentialArea.rotationY,
      interactRadius: 5.2,
    });
    this.buildings.push(this.residentialArea);
    this.scene.add(this.residentialArea.group);
    this.navGrid.markRectObstacle(
      EAST_TOWN_BUILDINGS.residentialArea.x,
      EAST_TOWN_BUILDINGS.residentialArea.z,
      9.6,
      7.2,
    );
    this.navGrid.markWalkableRect(
      this.residentialArea.interactPoint.x,
      this.residentialArea.interactPoint.z,
      3.4,
      3.0,
    );

    this.fineDining = new Building({
      id: 'fine-dining',
      type: 'fine_dining',
      name: 'Nhà Hàng Cao Cấp',
      position: new THREE.Vector3(
        EAST_TOWN_BUILDINGS.fineDining.x,
        0,
        EAST_TOWN_BUILDINGS.fineDining.z,
      ),
      rotationY: EAST_TOWN_BUILDINGS.fineDining.rotationY,
      interactRadius: 5.6,
    });
    this.buildings.push(this.fineDining);
    this.scene.add(this.fineDining.group);
    this.navGrid.markRectObstacle(
      EAST_TOWN_BUILDINGS.fineDining.x,
      EAST_TOWN_BUILDINGS.fineDining.z,
      10.0,
      7.6,
    );
    this.navGrid.markWalkableRect(
      this.fineDining.interactPoint.x,
      this.fineDining.interactPoint.z,
      3.6,
      3.2,
    );

    this.grandHotel = new Building({
      id: 'grand-hotel',
      type: 'grand_hotel',
      name: 'Khách Sạn 5 Sao',
      position: new THREE.Vector3(
        EAST_TOWN_BUILDINGS.grandHotel.x,
        0,
        EAST_TOWN_BUILDINGS.grandHotel.z,
      ),
      rotationY: EAST_TOWN_BUILDINGS.grandHotel.rotationY,
      interactRadius: 6.4,
    });
    this.buildings.push(this.grandHotel);
    this.scene.add(this.grandHotel.group);
    this.navGrid.markRectObstacle(
      EAST_TOWN_BUILDINGS.grandHotel.x,
      EAST_TOWN_BUILDINGS.grandHotel.z,
      10.5,
      8.0,
    );
    this.navGrid.markWalkableRect(
      this.grandHotel.interactPoint.x,
      this.grandHotel.interactPoint.z,
      4.0,
      3.6,
    );

    // 5f. Seafood Processing Plant (Nhà Máy Chế Biến Thủy Sản bên bờ sông Đông Nam)
    this.seafoodPlant = new Building({
      id: 'seafood-plant',
      type: 'seafood_plant',
      name: 'Nhà Máy Chế Biến Thủy Sản',
      position: new THREE.Vector3(
        EAST_TOWN_BUILDINGS.seafoodPlant.x,
        0,
        EAST_TOWN_BUILDINGS.seafoodPlant.z,
      ),
      rotationY: EAST_TOWN_BUILDINGS.seafoodPlant.rotationY,
      interactRadius: 5.8,
    });
    this.buildings.push(this.seafoodPlant);
    this.scene.add(this.seafoodPlant.group);
    this.navGrid.markRectObstacle(
      EAST_TOWN_BUILDINGS.seafoodPlant.x,
      EAST_TOWN_BUILDINGS.seafoodPlant.z,
      13.0,
      6.8,
    );
    this.navGrid.markWalkableRect(
      this.seafoodPlant.interactPoint.x,
      this.seafoodPlant.interactPoint.z,
      5.0,
      3.6,
    );

    // 6. Starting Wheelbarrow & Starter Hand Tiller parked neatly inside Bãi Để Máy Móc
    const starterWheelbarrow = new Wheelbarrow(
      'vehicle-1',
      this.computeNextVehicleParkSpot('wheelbarrow'),
      0.2,
    );
    this.vehicles.push(starterWheelbarrow);
    this.scene.add(starterWheelbarrow.group);

    const starterTiller = new HandTiller(
      'vehicle-2',
      this.computeNextVehicleParkSpot('tiller'),
      0.2,
    );
    this.vehicles.push(starterTiller);
    this.scene.add(starterTiller.group);

    // 7. Boss (Ông chủ) & Veterinarian (Bác sĩ Thú y)
    this.boss = new Boss('boss-1', new THREE.Vector3(5.6, 0, 2.2));
    this.boss.navGrid = this.navGrid;
    this.units.push(this.boss);
    this.scene.add(this.boss.group);

    this.veterinarian = new Veterinarian('vet-1', this.vetCenter.interactPoint);
    this.veterinarian.navGrid = this.navGrid;
    this.units.push(this.veterinarian);
    this.scene.add(this.veterinarian.group);

    // 8. Starting Farmer (Nông dân #1)
    const starterFarmer = new Farmer(
      'farmer-1',
      new THREE.Vector3(0.8, 0, 3.8),
      'Nông Dân #1',
      'farmer',
    );
    starterFarmer.navGrid = this.navGrid;
    this.farmers.push(starterFarmer);
    this.units.push(starterFarmer);
    this.scene.add(starterFarmer.group);

    // 9. 10 West Livestock Planning Lots (Rent 80V/day or Buy 4,000V before building Coop/Barn)
    const livestockSpecs: Array<{
      id: string;
      label: string;
      x: number;
      z: number;
      gateSide: 'south' | 'north';
    }> = [
      { id: 'lot-livestock-1', label: 'Lô Chăn Nuôi #1', x: -20.5, z: -6.0, gateSide: 'south' },
      { id: 'lot-livestock-2', label: 'Lô Chăn Nuôi #2', x: -20.5, z: 5.6, gateSide: 'north' },
      { id: 'lot-livestock-3', label: 'Lô Chăn Nuôi #3', x: -30.0, z: -6.0, gateSide: 'south' },
      { id: 'lot-livestock-4', label: 'Lô Chăn Nuôi #4', x: -30.0, z: 5.6, gateSide: 'north' },
      { id: 'lot-livestock-5', label: 'Lô Chăn Nuôi #5', x: -39.5, z: -6.0, gateSide: 'south' },
      { id: 'lot-livestock-6', label: 'Lô Chăn Nuôi #6', x: -39.5, z: 5.6, gateSide: 'north' },
      { id: 'lot-livestock-7', label: 'Lô Chăn Nuôi #7', x: -49.0, z: -6.0, gateSide: 'south' },
      { id: 'lot-livestock-8', label: 'Lô Chăn Nuôi #8', x: -49.0, z: 5.6, gateSide: 'north' },
      { id: 'lot-livestock-9', label: 'Lô Chăn Nuôi #9', x: -58.5, z: -6.0, gateSide: 'south' },
      { id: 'lot-livestock-10', label: 'Lô Chăn Nuôi #10', x: -58.5, z: 5.6, gateSide: 'north' },
    ];
    for (const spec of livestockSpecs) {
      const lot = new LivestockLot(
        spec.id,
        spec.label,
        new THREE.Vector3(spec.x, 0, spec.z),
        spec.gateSide,
      );
      this.livestockLots.push(lot);
      this.scene.add(lot.group);
      lot.syncNavGrid(this.navGrid);
    }

    // 10. Agricultural Processing Zone (Khu Chế Biến Nông Sản — nới rộng khoảng cách ≥ 4-5 ô lưới, sân 5 vị trí đứng)
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const windmill = new ProcessingPlant(
      'proc-windmill',
      'windmill',
      new THREE.Vector3(19.8, 0, -7.2),
      maxAniso,
    );
    const bakery = new ProcessingPlant(
      'proc-bakery',
      'bakery',
      new THREE.Vector3(30.6, 0, -7.2),
      maxAniso,
    );
    const cheeseFactory = new ProcessingPlant(
      'proc-cheese-factory',
      'cheese_factory',
      new THREE.Vector3(25.2, 0, -17.0),
      maxAniso,
    );
    this.processors.push(windmill, bakery, cheeseFactory);
    this.scene.add(windmill.group, bakery.group, cheeseFactory.group);
    windmill.registerObstacles(this.navGrid);
    bakery.registerObstacles(this.navGrid);
    cheeseFactory.registerObstacles(this.navGrid);

    // 10b. Green Service Delivery Truck parked at Agri-Center apron
    this.serviceTruck = new ServiceDeliveryTruck();
    this.scene.add(this.serviceTruck.group);

    // 10c. East River Live-Fish Cargo Boat (Tàu Chở Cá Sông Đông)
    this.fishBoat = new FishBoat(maxAniso);
    this.fishBoat.group.visible = false;
    this.scene.add(this.fishBoat.group);

    // 11. Shaded Rest Area (Khu Nghỉ Ngơi) beside Red Barn & Fish Rest Area beside South Ponds
    this.restArea = new RestArea(new THREE.Vector3(8.5, 0, -12.5));
    this.scene.add(this.restArea.group);
    this.restArea.registerObstacles(this.navGrid);

    this.fishRestArea = new RestArea(
      new THREE.Vector3(FARM_ZONE_BUILDINGS.fishRestArea.x, 0, FARM_ZONE_BUILDINGS.fishRestArea.z),
      {
        id: 'rest-area-fish',
        name: 'Khu Nghỉ Ngơi Thủy Sản',
        style: 'fish',
      },
    );
    this.scene.add(this.fishRestArea.group);
    this.fishRestArea.registerObstacles(this.navGrid);
    this.navGrid.markWalkableRect(
      this.fishRestArea.interactPoint.x,
      this.fishRestArea.interactPoint.z,
      2.6,
      2.2,
    );

    const protectedAreas: Array<[number, number, number, number]> = [
      ...this.plots.map((plot): [number, number, number, number] => [
        plot.position.x,
        plot.position.z,
        3.2,
        3.2,
      ]),
      ...this.livestockLots.map((lot): [number, number, number, number] => [
        lot.center.x,
        lot.center.z,
        lot.width,
        lot.depth,
      ]),
      ...this.fishPonds.map((pond): [number, number, number, number] => [
        pond.center.x,
        pond.center.z,
        pond.width,
        pond.depth,
      ]),
      [19.8, -7.2, 8.2, 8.4],
      [30.6, -7.2, 8.6, 8.6],
      [25.2, -17.0, 8.6, 8.6],
      [FARM_ZONE_BUILDINGS.coldStorage.x, FARM_ZONE_BUILDINGS.coldStorage.z, 8.6, 8.2],
      [FARM_ZONE_BUILDINGS.office.x, FARM_ZONE_BUILDINGS.office.z, 8.6, 7.2],
      [FARM_ZONE_BUILDINGS.researchLab.x, FARM_ZONE_BUILDINGS.researchLab.z, 7.6, 7.2],
      [FARM_ZONE_BUILDINGS.canteen.x, FARM_ZONE_BUILDINGS.canteen.z - 0.4, 9.0, 8.2],
      [FARM_ZONE_BUILDINGS.fishWarehouse.x, FARM_ZONE_BUILDINGS.fishWarehouse.z, 7.6, 7.6],
      [FARM_ZONE_BUILDINGS.fishRestArea.x, FARM_ZONE_BUILDINGS.fishRestArea.z, 7.6, 7.6],
      [MACHINERY_YARD.x, MACHINERY_YARD.z, MACHINERY_YARD.width + 2.0, MACHINERY_YARD.depth + 2.0],
      [
        MOTORBIKE_PARKING_LOT.x,
        MOTORBIKE_PARKING_LOT.z,
        MOTORBIKE_PARKING_LOT.width + 1.4,
        MOTORBIKE_PARKING_LOT.depth + 1.4,
      ],
      [
        MOTORBIKE_PARKING_LOT.apronX,
        MOTORBIKE_PARKING_LOT.apronZ,
        MOTORBIKE_PARKING_LOT.apronWidth + 1.0,
        MOTORBIKE_PARKING_LOT.apronDepth + 1.0,
      ],
      [9.2, 1.4, 4.6, 3.6],
      [AQUACULTURE_PIER.x, AQUACULTURE_PIER.z, 7.0, 5.5],
      [41.5, 26.8, 66.0, 3.2],
      [14.5, 35.5, 3.2, 18.0],
      [28.0, 35.5, 3.2, 18.0],
      [41.5, 35.5, 3.2, 18.0],
      [55.0, 35.5, 3.2, 18.0],
      [68.5, 35.5, 3.2, 18.0],
      [63.5, 22.8, 45.0, 7.0],
      [89.2, 24.5, 14.0, 8.0],
      [109.75, 26.2, 34.0, 7.5],
      [BARN_LOADING_BAY.x, BARN_LOADING_BAY.z, BARN_LOADING_BAY.width + 2.0, BARN_LOADING_BAY.depth + 2.0],
      [53.5, 2.7, 14.2, 6.2],
      [TRUCK_PARKING_LOT.x, TRUCK_PARKING_LOT.z, 19.0, 10.6],
      [TRUCK_PARKING_LOT.feederRoad.x, 6.0, 6.8, 13.5],
      [46.0, 15.1, 19.5, 3.4],
      [
        EAST_TOWN_BAYS.supermarket.x,
        EAST_TOWN_BAYS.supermarket.z,
        EAST_TOWN_BAYS.supermarket.width + 1.4,
        EAST_TOWN_BAYS.supermarket.depth + 1.4,
      ],
      [
        EAST_TOWN_BAYS.residentialArea.x,
        EAST_TOWN_BAYS.residentialArea.z,
        EAST_TOWN_BAYS.residentialArea.width + 1.4,
        EAST_TOWN_BAYS.residentialArea.depth + 1.4,
      ],
      [
        EAST_TOWN_BAYS.fineDining.x,
        EAST_TOWN_BAYS.fineDining.z,
        EAST_TOWN_BAYS.fineDining.width + 1.4,
        EAST_TOWN_BAYS.fineDining.depth + 1.4,
      ],
      [
        EAST_TOWN_BAYS.grandHotel.x,
        EAST_TOWN_BAYS.grandHotel.z,
        EAST_TOWN_BAYS.grandHotel.width + 1.4,
        EAST_TOWN_BAYS.grandHotel.depth + 1.4,
      ],
      [EAST_TOWN_BUILDINGS.seafoodPlant.x, EAST_TOWN_BUILDINGS.seafoodPlant.z, 16.0, 12.0],
      [EAST_TOWN_BAYS.seafoodPlant.x, 5.5, 11.0, 15.6],
      [PASTURE_ZONE.x, PASTURE_ZONE.z, PASTURE_ZONE.width + 2.0, PASTURE_ZONE.depth + 2.0],
      [-15.3, 7.8, 2.4, 17.2],
      [-19.0, 15.8, 7.4, 3.0],
    ];
    EnvironmentBuilder.buildPerimeterTreesAndRocks(this.scene, this.navGrid, protectedAreas);
    EnvironmentBuilder.registerTruckRoads(this.navGrid);
    const sprinklers = EnvironmentBuilder.buildFarmSprinklers(this.scene);
    this.sprinklerGroup = sprinklers.group;
    this.sprinklerHeads = sprinklers.heads;

    // 12. Initial Supermarket B2B Supply Contracts
    this.initDayOneContracts();
  }

  private syncAllLotsNavGrid(): void {
    for (const lot of this.livestockLots) {
      lot.syncNavGrid(this.navGrid);
    }
    for (const pond of this.fishPonds) {
      pond.syncNavGrid(this.navGrid);
    }
  }

  // --- Clock, Payroll & Finance Helpers ---
  private formatClockText(elapsed = this.dayElapsed): string {
    const progress = THREE.MathUtils.clamp(elapsed / DAY_DURATION, 0, 0.9999);
    const totalMinutes = (6 * 60 + Math.floor(progress * 24 * 60)) % (24 * 60);
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const mm = String(totalMinutes % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  private getPlotRentPrice(): number {
    return Math.round(
      PLOT_RENT_DAILY * (1 + PLOT_RENT_GROWTH_PER_LEVEL * (this.getFarmLevel() - 1)),
    );
  }

  private getPlotBuyPrice(): number {
    return this.getPlotRentPrice() * 50;
  }

  private getLotPrices(
    index: number,
    lots: Array<{ status: LandExpansionStatus; priceTier?: number | null }>,
    baseRent: number,
    baseBuy: number,
    priceGrowth = LIVESTOCK_LOT_PRICE_GROWTH,
  ): { rentDaily: number; buyPrice: number; priceTier: number } {
    const target = lots[index];
    const priceTier =
      target.status === 'locked'
        ? lots.filter((lot, lotIndex) => lotIndex !== index && lot.status !== 'locked').length
        : target.priceTier ??
          lots
            .slice(0, index)
            .filter((lot) => lot.status !== 'locked').length;
    const multiplier = priceGrowth ** priceTier;
    return {
      rentDaily: Math.round(baseRent * multiplier),
      buyPrice: Math.round(baseBuy * multiplier),
      priceTier,
    };
  }

  private createEmptyDailyLedger(day: number): DailyLedgerRecord {
    return {
      day,
      totalRevenue: 0,
      totalExpenses: 0,
      netProfit: 0,
      mealsServed: 0,
      income: {
        market_retail: 0,
        supermarket_wholesale: 0,
        bank_loan: 0,
      },
      expense: {
        wages: 0,
        kpi_bonus: 0,
        canteen_meals: 0,
        vehicle_rent: 0,
        land_rent: 0,
        factory_rent: 0,
        cold_storage_rent: 0,
        tax: 0,
        supplies_livestock: 0,
        research: 0,
        bank_repay: 0,
      },
    };
  }

  private getOrCreateDailyLedger(day: number): DailyLedgerRecord {
    let rec = this.dailyLedgers.get(day);
    if (!rec) {
      rec = this.createEmptyDailyLedger(day);
      this.dailyLedgers.set(day, rec);
    }
    return rec;
  }

  private inferLegacyCategoryKey(
    type: 'income' | 'expense',
    category: string,
  ): FinanceCategoryKey {
    if (type === 'income') {
      if (category.includes('Vay') || category.includes('Ngân hàng')) return 'bank_loan';
      if (
        category.includes('Siêu Thị') ||
        category.includes('Thủy Sản') ||
        category.includes('Hợp đồng') ||
        category.includes('Hợp Đồng')
      ) {
        return 'supermarket_wholesale';
      }
      return 'market_retail';
    }
    if (
      category.includes('Nghiên cứu') ||
      category.includes('Nghiên Cứu') ||
      category.includes('Công nghệ')
    ) {
      return 'research';
    }
    if (category.includes('KPI') || category.includes('Thưởng')) return 'kpi_bonus';
    if (category.includes('tiền ăn') || category.includes('Nhà Ăn')) return 'canteen_meals';
    if (category.includes('Thuế')) return 'tax';
    if (category.includes('Trả nợ Ngân') || category.includes('Ngân hàng thu nợ')) {
      return 'bank_repay';
    }
    if (category.includes('Kho Lạnh')) return 'cold_storage_rent';
    if (category.includes('Thuê xưởng')) return 'factory_rent';
    if (category.includes('Thuê đất')) return 'land_rent';
    if (category.includes('Thuê máy')) return 'vehicle_rent';
    if (
      category.includes('Lương') ||
      category.includes('lương') ||
      category.includes('Tuyển') ||
      category.includes('Thanh lý')
    ) {
      return 'wages';
    }
    return 'supplies_livestock';
  }

  private recordFinance(
    type: 'income' | 'expense',
    categoryKey: FinanceCategoryKey,
    category: string,
    amount: number,
    note: string,
  ): void {
    if (amount <= 0) return;
    const ledger = this.getOrCreateDailyLedger(this.gameDay);
    if (type === 'income') {
      this.totalRevenue += amount;
      ledger.totalRevenue += amount;
      const incKey = categoryKey as FinanceIncomeCategory;
      ledger.income[incKey] = (ledger.income[incKey] ?? 0) + amount;
      if (incKey === 'market_retail' || incKey === 'supermarket_wholesale') {
        this.taxableRevenuePeriod += amount;
      }
    } else {
      this.totalExpenses += amount;
      ledger.totalExpenses += amount;
      const expKey = categoryKey as FinanceExpenseCategory;
      ledger.expense[expKey] = (ledger.expense[expKey] ?? 0) + amount;
    }
    ledger.netProfit = ledger.totalRevenue - ledger.totalExpenses;

    this.transactions.unshift({
      id: this.financeSeq++,
      day: this.gameDay,
      timeStr: this.formatClockText(),
      type,
      categoryKey,
      category,
      amount,
      note,
    });
    if (this.transactions.length > 100) {
      this.transactions.length = 100;
    }
    this.emitFinance();
    if (categoryKey === 'market_retail' || categoryKey === 'supermarket_wholesale' || categoryKey === 'tax') {
      this.emitTax();
    }
    if (
      type === 'income' &&
      (categoryKey === 'market_retail' || categoryKey === 'supermarket_wholesale') &&
      !this.isSettlingUnpaidMeals &&
      this.unpaidMealCost > 0 &&
      this.gold > 0
    ) {
      this.settleUnpaidMealCost();
    }
  }

  private computePayrollBreakdown(): {
    rawWages: number;
    vehicleRent: number;
    landRent: number;
    factoryRent: number;
    coldStorageRent: number;
    hasAccountant: boolean;
    netWages: number;
    netRent: number;
    netLandRent: number;
    netFactoryRent: number;
    netColdStorageRent: number;
    totalDueToday: number;
    salesCommission: number;
  } {
    const rawWages = this.farmers.reduce((sum, f) => sum + f.dailyWage, 0);
    const vehicleRent =
      this.vehicles.reduce(
        (sum, v) =>
          sum +
          (v.isRented
            ? Math.round(v.dailyRent * this.getMotorVehicleRentMultiplier(v.type))
            : 0),
        0,
      ) +
      (this.fishBoatRented && this.gameDay > this.fishBoatFreeRentalThroughDay
        ? Math.round(FISH_BOAT_RENT_DAILY * this.getMotorVehicleRentMultiplier('fish_boat'))
        : 0);
    const plotRent = this.plots.reduce(
      (sum, p) => sum + (!p.isStarter && p.ownershipStatus === 'rented' ? this.getPlotRentPrice() : 0),
      0,
    );
    const livestockRent = this.livestockLots.reduce(
      (sum, lot, index) =>
        sum +
        (lot.status === 'rented'
          ? this.getLotPrices(index, this.livestockLots, LIVESTOCK_LOT_RENT_DAILY, LIVESTOCK_LOT_BUY_PRICE)
              .rentDaily
          : 0),
      0,
    );
    const fishRent = this.fishPonds.reduce(
      (sum, pond, index) =>
        sum +
        (pond.status === 'rented'
          ? this.getLotPrices(
              index,
              this.fishPonds,
              FISH_LOT_RENT_DAILY,
              FISH_LOT_BUY_PRICE,
              AQUACULTURE_LOT_PRICE_GROWTH,
            )
              .rentDaily
          : 0),
      0,
    );
    const landRent = plotRent + livestockRent + fishRent;
    const factoryRent = this.processors.reduce(
      (sum, proc) => sum + (proc.isRented ? proc.dailyRent : 0),
      0,
    );
    const coldStorageRent =
      !this.coldStorageOwned && this.coldStorageRented ? COLD_STORAGE_RENT_DAILY : 0;
    const accountant = this.farmers.find(
      (f) => f.profession === 'accountant' && !f.isOnStrike && !f.isDismissing(),
    );
    const hasAccountant = Boolean(accountant);
    const wageFactor = accountant ? 1 - getAccountantLevelDiscount(accountant.level) : 1;
    const operatingCostFactor = accountant ? 1 - ACCOUNTANT_DISCOUNT_RATE : 1;
    const netWages = Math.round(rawWages * wageFactor);
    const netRent = Math.round(vehicleRent * operatingCostFactor);
    const netLandRent = Math.round(landRent * operatingCostFactor);
    const netFactoryRent = Math.round(factoryRent * operatingCostFactor);
    const netColdStorageRent = Math.round(coldStorageRent * operatingCostFactor);
    const salesCommission = this.farmers.reduce(
      (sum, f) => sum + (isSalesProfession(f.profession) ? f.salesCommissionAccrued : 0),
      0,
    );
    return {
      rawWages,
      vehicleRent,
      landRent,
      factoryRent,
      coldStorageRent,
      hasAccountant,
      netWages,
      netRent,
      netLandRent,
      netFactoryRent,
      netColdStorageRent,
      salesCommission,
      totalDueToday:
        netWages +
        netRent +
        netLandRent +
        netFactoryRent +
        netColdStorageRent +
        salesCommission,
    };
  }

  private setStrikeState(onStrike: boolean): void {
    this.isOnStrike = onStrike;
    for (const f of this.farmers) {
      f.setOnStrike(onStrike);
    }
    this.emitBank();
  }

  private applySummerRainIfWeatherActive(announce = true): void {
    if (this.weatherType !== 'summer_rain') return;
    let wateredCount = 0;
    for (const plot of this.plots) {
      if (plot.applyWeatherRain()) {
        wateredCount++;
      }
    }
    if (announce) {
      const targetPos = (this.plots.find((p) => !p.locked) ?? this.barn.group).position
        .clone()
        .add(new THREE.Vector3(0, 4.2, 0));
      this.spawnFloatingText(
        targetPos,
        wateredCount > 0
          ? `☔ Mưa rào mùa Hạ: Đã tưới tự động ${wateredCount} ô ruộng!`
          : '☔ Mưa rào mùa Hạ: Độ ẩm đất toàn trang trại dồi dào!',
        'water',
      );
      this.emitInspector();
    }
  }

  private processEndOfDayPayroll(): void {
    const payrollDiscountRate = this.getActiveAccountantPayrollDiscount();
    const {
      netWages,
      netRent,
      netLandRent,
      netFactoryRent,
      netColdStorageRent,
      totalDueToday,
      hasAccountant,
      salesCommission,
    } = this.computePayrollBreakdown();
    for (const accountant of this.farmers) {
      if (accountant.profession === 'accountant' && !accountant.isOnStrike && !accountant.isDismissing()) {
        accountant.gainWorkXp(1, this);
      }
    }
    const prevWageDebt = this.wageDebt;
    const totalOwed = prevWageDebt + totalDueToday;
    const accTag = hasAccountant
      ? ` (-${Math.round(payrollDiscountRate * 100)}% quỹ lương; -${Math.round(ACCOUNTANT_DISCOUNT_RATE * 100)}% vận hành)`
      : '';

    if (totalOwed > 0) {
      if (this.gold >= totalOwed) {
        this.gold -= totalOwed;
        this.wageDebt = 0;
        this.setStrikeState(false);

        const totalWageCharge = prevWageDebt + netWages;
        if (totalWageCharge > 0) {
          this.recordFinance(
            'expense',
            'wages',
            'Tiền lương nhân sự',
            totalWageCharge,
            `Trả lương Ngày ${this.gameDay}${prevWageDebt > 0 ? ` (gồm ${prevWageDebt}V nợ cũ)` : ''}${accTag}`,
          );
        }
        if (salesCommission > 0) {
          this.recordFinance(
            'expense',
            'wages',
            'Hoa hồng bán hàng',
            salesCommission,
            `KPI 2% doanh thu Sales cuối Ngày ${this.gameDay}`,
          );
          for (const f of this.farmers) {
            if (isSalesProfession(f.profession)) f.salesCommissionAccrued = 0;
          }
        }
        if (netRent > 0) {
          this.recordFinance(
            'expense',
            'vehicle_rent',
            'Chi phí thuê máy móc/xe cộ',
            netRent,
            `Phí thuê máy & xe Ngày ${this.gameDay}${accTag}`,
          );
        }
        if (netLandRent > 0) {
          this.recordFinance(
            'expense',
            'land_rent',
            'Tiền thuê đất',
            netLandRent,
            `Tiền thuê đất mở rộng Ngày ${this.gameDay}${accTag}`,
          );
        }
        if (netFactoryRent > 0) {
          this.recordFinance(
            'expense',
            'factory_rent',
            'Tiền thuê xưởng sản xuất',
            netFactoryRent,
            `Phí thuê xưởng chế biến Ngày ${this.gameDay}${accTag}`,
          );
        }
        if (netColdStorageRent > 0) {
          this.recordFinance(
            'expense',
            'cold_storage_rent',
            'Thuê Kho Lạnh Bảo Quản',
            netColdStorageRent,
            `Phí vận hành Kho Lạnh Ngày ${this.gameDay}${accTag}`,
          );
        }

        this.audio.playCoin();
        this.spawnFloatingText(
          this.barn.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
          `Quyết toán Ngày ${this.gameDay}: -${totalOwed}V`,
          'gold',
        );
      } else {
        let paid = this.gold;
        this.gold = 0;
        this.wageDebt = totalOwed - paid;

        const wageDue = prevWageDebt + netWages + salesCommission;
        const paidWages = Math.min(paid, wageDue);
        paid -= paidWages;
        const paidVehicles = Math.min(paid, netRent);
        paid -= paidVehicles;
        const paidLand = Math.min(paid, netLandRent);
        paid -= paidLand;
        const paidFactory = Math.min(paid, netFactoryRent);
        paid -= paidFactory;
        const paidColdStorage = Math.min(paid, netColdStorageRent);

        if (paidWages > 0) {
          this.recordFinance(
            'expense',
            'wages',
            'Tiền lương nhân sự (Trả một phần)',
            paidWages,
            `Còn nợ ${this.wageDebt}V cuối Ngày ${this.gameDay}`,
          );
        }
        if (salesCommission > 0) {
          const commissionPaid = Math.max(
            0,
            Math.min(salesCommission, paidWages - prevWageDebt - netWages),
          );
          if (commissionPaid > 0) {
            this.recordFinance(
              'expense',
              'wages',
              'Hoa hồng bán hàng',
              commissionPaid,
              `Trả một phần KPI 2% cuối Ngày ${this.gameDay}`,
            );
            let remainingPaidCommission = commissionPaid;
            for (const f of this.farmers) {
              if (!isSalesProfession(f.profession) || remainingPaidCommission <= 0) continue;
              const paidForSales = Math.min(f.salesCommissionAccrued, remainingPaidCommission);
              f.salesCommissionAccrued -= paidForSales;
              remainingPaidCommission -= paidForSales;
            }
          }
        }
        if (paidVehicles > 0) {
          this.recordFinance(
            'expense',
            'vehicle_rent',
            'Chi phí thuê máy móc/xe cộ',
            paidVehicles,
            `Thanh toán một phần cuối Ngày ${this.gameDay}`,
          );
        }
        if (paidLand > 0) {
          this.recordFinance(
            'expense',
            'land_rent',
            'Tiền thuê đất',
            paidLand,
            `Thanh toán một phần cuối Ngày ${this.gameDay}`,
          );
        }
        if (paidFactory > 0) {
          this.recordFinance(
            'expense',
            'factory_rent',
            'Tiền thuê xưởng sản xuất',
            paidFactory,
            `Thanh toán một phần cuối Ngày ${this.gameDay}`,
          );
        }
        if (paidColdStorage > 0) {
          this.recordFinance(
            'expense',
            'cold_storage_rent',
            'Thuê Kho Lạnh Bảo Quản',
            paidColdStorage,
            `Thanh toán một phần cuối Ngày ${this.gameDay}`,
          );
        }

        this.setStrikeState(true);
        this.audio.playWarn();
        this.spawnFloatingText(
          this.barn.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
          `Nợ lương ${this.wageDebt}V — Nhân viên ĐÌNH CÔNG!`,
          'warn',
        );
      }
    }

    this.processEndOfDayBankSettlement();
    this.processEndOfDayTaxes();

    this.gameDay += 1;
    this.candidateRefreshCountToday = 0;

    // 1. Advance 4-Season Cycle (3 days/season) & Tomorrow Weather Forecast
    const prevSeason = this.currentSeason;
    const seasonInfo = getSeasonForDay(this.gameDay);
    this.currentSeason = seasonInfo.season;
    this.seasonDay = seasonInfo.seasonDay;
    this.seasonYear = seasonInfo.year;
    this.weatherType = this.tomorrowWeatherType;
    const nextDaySeason = getSeasonForDay(this.gameDay + 1).season;
    this.tomorrowWeatherType = rollWeatherForSeason(nextDaySeason);

    // 2. Advance Supply-Demand Dynamic Market Prices
    const { peakItems } = this.marketEconomy.advanceDay(this.currentSeason);

    // 3. Cold Storage End-of-Day Auto-Stash & Auto-Sell Profit Taking
    this.applyColdStorageDailyAutoStash();
    this.applyColdStorageDailyAutoSell();

    // 4. Summer Rain Auto-Watering
    this.applySummerRainIfWeatherActive(true);

    if (this.currentSeason !== prevSeason) {
      const sMeta = SEASON_META[this.currentSeason];
      this.spawnFloatingText(
        this.barn.group.position.clone().add(new THREE.Vector3(0, 5.4, 0)),
        `Chuyển sang ${sMeta.label} (Năm ${this.seasonYear}): ${sMeta.effectSummary}`,
        'seed',
      );
    } else if (peakItems.length > 0) {
      const top = peakItems[0];
      this.spawnFloatingText(
        this.office.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
        `Thị trường hôm nay: ${top.label} lập đỉnh ${top.multiplier.toFixed(2)}x!`,
        'gold',
      );
    }

    this.advanceSupermarketContractsForNewDay(this.gameDay);
    this.generateDailyBuyerProposal();
    this.triggerAccountantTaxFilingIfReady();
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    this.emitTax();
    this.emitBank();
    this.emitContracts();
    this.emitInspector();
  }

  private processEndOfDayTaxes(): void {
    // 1. Apply +5%/day late penalty if unpaid past 1 full day grace window
    if (this.pendingTaxPrincipal > 0 && this.taxNoticeDay !== null) {
      const elapsedAfterNotice = this.gameDay - this.taxNoticeDay;
      if (elapsedAfterNotice >= TAX_GRACE_DAYS) {
        const penaltyAdded = Math.max(
          1,
          Math.round(this.pendingTaxPrincipal * TAX_LATE_PENALTY_DAILY),
        );
        this.pendingTaxPenalty += penaltyAdded;
        this.audio.playWarn();
        this.spawnFloatingText(
          this.taxOffice.group.position.clone().add(new THREE.Vector3(0, 5.2, 0)),
          `Nộp thuế quá hạn! Phạt +${penaltyAdded}V (+5%/ngày)`,
          'warn',
        );
      }
    }

    // 2. Every 3 game days, finalize 10% business tax on gross revenue from Market & Supermarket
    if (this.gameDay % TAX_CYCLE_DAYS === 0) {
      const assessed = Math.round(this.taxableRevenuePeriod * TAX_RATE);
      this.taxableRevenuePeriod = 0;
      if (assessed > 0) {
        this.pendingTaxPrincipal += assessed;
        if (this.taxNoticeDay === null) {
          this.taxNoticeDay = this.gameDay + 1;
        }
        const acc = this.hasActiveAccountant();
        this.spawnFloatingText(
          this.taxOffice.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
          acc
            ? `Kỳ thuế Ngày ${this.gameDay}: ${assessed}V (Kế toán đang đi nộp -20%)`
            : `Thông báo Thuế Ngày ${this.gameDay}: Phải nộp ${assessed}V!`,
          acc ? 'gold' : 'warn',
        );
        if (!acc) this.audio.playWarn();
      }
    }
  }

  private triggerAccountantTaxFilingIfReady(): void {
    if (!this.hasPendingTaxToFile()) return;
    const acc = this.farmers.find(
      (f) => f.profession === 'accountant' && !f.isOnStrike && !f.isDismissing(),
    );
    if (acc && acc.taskState !== 'movingToTaxOffice' && acc.taskState !== 'filingTax') {
      acc.commandAccountantFileTax(this);
    }
  }

  public getTaxOffice(): Building {
    return this.taxOffice;
  }

  public getTaxSummary(): TaxSummary {
    const totalTaxOwed = this.pendingTaxPrincipal + this.pendingTaxPenalty;
    const hasAcc = this.hasActiveAccountant();
    const accountantDiscountedPayable = Math.max(
      0,
      Math.round(totalTaxOwed * (1 - TAX_ACCOUNTANT_DISCOUNT)),
    );
    const daysSinceNotice =
      this.taxNoticeDay !== null && totalTaxOwed > 0
        ? Math.max(0, this.gameDay - this.taxNoticeDay)
        : 0;
    const isOverdue = totalTaxOwed > 0 && (daysSinceNotice > TAX_GRACE_DAYS || this.pendingTaxPenalty > 0);
    const cyclePos = ((this.gameDay - 1) % TAX_CYCLE_DAYS) + 1;
    const daysRemainingInCycle = TAX_CYCLE_DAYS - cyclePos;
    const accountantFilingNow = this.farmers.some(
      (f) =>
        f.profession === 'accountant' &&
        (f.taskState === 'movingToTaxOffice' || f.taskState === 'filingTax'),
    );

    return {
      taxRate: TAX_RATE,
      cycleDays: TAX_CYCLE_DAYS,
      accountantDiscountRate: TAX_ACCOUNTANT_DISCOUNT,
      latePenaltyDailyRate: TAX_LATE_PENALTY_DAILY,
      graceDays: TAX_GRACE_DAYS,
      taxableRevenuePeriod: this.taxableRevenuePeriod,
      estimatedNextTax: Math.round(this.taxableRevenuePeriod * TAX_RATE),
      daysRemainingInCycle,
      nextTaxDay: this.gameDay + daysRemainingInCycle,
      pendingTaxPrincipal: this.pendingTaxPrincipal,
      pendingTaxPenalty: this.pendingTaxPenalty,
      totalTaxOwed,
      accountantDiscountedPayable,
      totalTaxPaid: this.totalTaxPaid,
      taxNoticeDay: this.taxNoticeDay,
      daysSinceNotice,
      isOverdue,
      hasActiveAccountant: hasAcc,
      accountantFilingNow,
    };
  }

  private emitTax(): void {
    this.callbacks.onTaxChange?.(this.getTaxSummary());
  }

  public hasPendingTaxToFile(): boolean {
    const totalOwed = this.pendingTaxPrincipal + this.pendingTaxPenalty;
    if (totalOwed <= 0 || !this.hasActiveAccountant()) return false;
    const payable = Math.round(totalOwed * (1 - TAX_ACCOUNTANT_DISCOUNT));
    return this.gold >= payable;
  }

  public completeAccountantTaxFiling(): {
    paid: number;
    saved: number;
    insufficientGold?: boolean;
    required?: number;
  } {
    const rawOwed = this.pendingTaxPrincipal + this.pendingTaxPenalty;
    if (rawOwed <= 0) return { paid: 0, saved: 0 };

    const payable = Math.round(rawOwed * (1 - TAX_ACCOUNTANT_DISCOUNT));
    const saved = rawOwed - payable;
    if (this.gold < payable) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.taxOffice.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Kế toán cần ${payable}V để nộp thuế (-20%)!`,
        'warn',
      );
      return { paid: 0, saved: 0, insufficientGold: true, required: payable };
    }

    this.gold -= payable;
    this.totalTaxPaid += payable;
    const hadPenalty = this.pendingTaxPenalty > 0;
    this.pendingTaxPrincipal = 0;
    this.pendingTaxPenalty = 0;
    this.taxNoticeDay = null;

    this.recordFinance(
      'expense',
      'tax',
      'Tiền nộp Thuế',
      payable,
      `Kế toán kê khai & nộp thuế (-20%, tiết kiệm ${saved}V)${hadPenalty ? ' (gồm phạt chậm)' : ''}`,
    );

    this.taxOffice.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.taxOffice.group.position.clone().add(new THREE.Vector3(0, 5.0, 0)),
      `Kế toán nộp thuế -${payable}V (Giảm -${saved}V!)`,
      'seed',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    this.emitTax();
    this.emitInspector();
    return { paid: payable, saved };
  }

  public dispatchAccountantToPayTax(): boolean {
    const acc = this.farmers.find(
      (f) => f.profession === 'accountant' && !f.isOnStrike && !f.isDismissing(),
    );
    if (!acc) return false;
    const summary = this.getTaxSummary();
    if (summary.totalTaxOwed <= 0) return false;
    if (this.gold < summary.accountantDiscountedPayable) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.taxOffice.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Cần ${summary.accountantDiscountedPayable}V để Kế toán đi nộp thuế (-20%)!`,
        'warn',
      );
      return false;
    }
    const ok = acc.commandAccountantFileTax(this);
    if (ok) {
      this.emitTax();
      this.emitInspector();
    }
    return ok;
  }

  public payTaxesByBoss(): boolean {
    const totalOwed = this.pendingTaxPrincipal + this.pendingTaxPenalty;
    if (totalOwed <= 0) return false;

    if (this.hasActiveAccountant()) {
      return this.dispatchAccountantToPayTax();
    }

    if (this.gold < totalOwed) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.taxOffice.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Cần ${totalOwed} Vàng để nộp đủ Thuế!`,
        'warn',
      );
      return false;
    }

    const penaltyPart = this.pendingTaxPenalty;
    this.gold -= totalOwed;
    this.totalTaxPaid += totalOwed;
    this.pendingTaxPrincipal = 0;
    this.pendingTaxPenalty = 0;
    this.taxNoticeDay = null;

    this.recordFinance(
      'expense',
      'tax',
      'Tiền nộp Thuế',
      totalOwed,
      `Ông chủ nộp thuế kinh doanh 10%${penaltyPart > 0 ? ` (gồm ${penaltyPart}V phạt quá hạn)` : ''}`,
    );

    this.taxOffice.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.taxOffice.group.position.clone().add(new THREE.Vector3(0, 5.0, 0)),
      `Đã hoàn thành nghĩa vụ Thuế (-${totalOwed}V)!`,
      'gold',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    this.emitTax();
    this.emitInspector();
    return true;
  }

  public payWageDebt(): boolean {
    if (this.wageDebt <= 0) return false;
    if (this.gold < this.wageDebt) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.barn.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
        `Cần ${this.wageDebt} Vàng để trả nợ lương!`,
        'warn',
      );
      return false;
    }

    const paid = this.wageDebt;
    this.gold -= paid;
    this.wageDebt = 0;
    this.setStrikeState(false);
    this.recordFinance(
      'expense',
      'wages',
      'Trả nợ lương',
      paid,
      `Giải quyết đình công Ngày ${this.gameDay}`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    this.emitFinance();
    this.emitBank();
    this.emitInspector();
    this.spawnFloatingText(
      this.barn.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
      `Đã trả nợ lương (-${paid}V) — Làm việc lại!`,
      'seed',
    );
    return true;
  }

  // --- Bank Credit, Daily Interest, Strike Rescue & Asset Seizure ---
  public getBankInterestRate(): number {
    return this.hasActiveAccountant()
      ? BANK_ACCOUNTANT_INTEREST_RATE
      : BANK_BASE_INTEREST_RATE;
  }

  public getBankSummary(): BankSummary {
    const principalDebt = this.bankLoans.reduce((s, l) => s + l.principal, 0);
    const accruedInterest = this.bankLoans.reduce((s, l) => s + l.accruedInterest, 0);
    const totalDebt = principalDebt + accruedInterest;
    const availableCredit = this.bankDefaulted ? 0 : Math.max(0, BANK_MAX_CREDIT - totalDebt);
    const maxDaysOverdue = this.bankLoans.reduce((m, l) => Math.max(m, l.daysElapsed), 0);
    const hasAcc = this.hasActiveAccountant();

    return {
      creditLimit: BANK_MAX_CREDIT,
      principalDebt,
      accruedInterest,
      totalDebt,
      availableCredit,
      interestRate: hasAcc ? BANK_ACCOUNTANT_INTEREST_RATE : BANK_BASE_INTEREST_RATE,
      hasAccountant: hasAcc,
      isDefaulted: this.bankDefaulted,
      maxTermDays: BANK_LOAN_TERM_DAYS,
      maxDaysOverdue,
      loans: this.bankLoans.map((l) => ({ ...l })),
      seizedAsset: this.seizedAsset ? { ...this.seizedAsset } : null,
    };
  }

  private emitBank(): void {
    this.callbacks.onBankChange?.(this.getBankSummary());
  }

  public borrowFromBank(amount: number): boolean {
    if (amount <= 0) return false;
    if (this.bankDefaulted) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.bank.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        'Cấm vay thêm do nợ xấu! Hãy bán hàng trả hết nợ.',
        'warn',
      );
      return false;
    }

    const summary = this.getBankSummary();
    if (summary.totalDebt + amount > BANK_MAX_CREDIT) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.bank.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Vượt hạn mức tín dụng tối đa ${BANK_MAX_CREDIT} Vàng!`,
        'warn',
      );
      return false;
    }

    this.gold += amount;
    this.bankLoans.push({
      id: `loan-${this.nextLoanSeq++}`,
      principal: amount,
      accruedInterest: 0,
      daysElapsed: 0,
      createdDay: this.gameDay,
    });

    const ratePct = Math.round(this.getBankInterestRate() * 100);
    this.recordFinance(
      'income',
      'bank_loan',
      'Tiền vay Ngân Hàng',
      amount,
      `Hạn ${BANK_LOAN_TERM_DAYS} ngày · Lãi ${ratePct}%/ngày`,
    );

    this.bank.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.bank.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
      `Vay Ngân hàng +${amount}V`,
      'gold',
    );

    // Strike Rescue: automatically settle owed wages when borrowing
    if (this.wageDebt > 0 || this.isOnStrike) {
      const payWage = Math.min(this.gold, this.wageDebt);
      if (payWage > 0) {
        this.gold -= payWage;
        this.wageDebt -= payWage;
        this.recordFinance(
          'expense',
          'wages',
          'Trả nợ lương (Giải cứu)',
          payWage,
          `Tự động thanh toán từ vốn vay Ngân hàng`,
        );
      }
      if (this.wageDebt <= 0) {
        this.wageDebt = 0;
        this.setStrikeState(false);
        this.spawnFloatingText(
          this.barn.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
          `Giải cứu đình công (-${payWage}V) — Làm việc lại!`,
          'seed',
        );
      } else {
        this.spawnFloatingText(
          this.barn.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
          `Đã trả ${payWage}V lương (còn nợ ${this.wageDebt}V)`,
          'warn',
        );
      }
    }

    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    this.emitBank();
    this.emitInspector();
    return true;
  }

  public repayBankDebt(requestedAmount?: number): boolean {
    const summary = this.getBankSummary();
    if (summary.totalDebt <= 0) return false;
    if (this.gold <= 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.bank.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        'Không có Vàng để trả nợ!',
        'warn',
      );
      return false;
    }

    const payTarget =
      requestedAmount !== undefined
        ? Math.min(requestedAmount, summary.totalDebt, this.gold)
        : Math.min(summary.totalDebt, this.gold);
    if (payTarget <= 0) return false;

    let remaining = payTarget;
    for (const loan of this.bankLoans) {
      if (remaining <= 0) break;
      if (loan.accruedInterest > 0) {
        const payInt = Math.min(remaining, loan.accruedInterest);
        loan.accruedInterest -= payInt;
        remaining -= payInt;
      }
      if (remaining > 0 && loan.principal > 0) {
        const payPrin = Math.min(remaining, loan.principal);
        loan.principal -= payPrin;
        remaining -= payPrin;
      }
    }

    this.bankLoans = this.bankLoans.filter((l) => l.principal > 0 || l.accruedInterest > 0);
    this.gold -= payTarget;

    const paidAll = this.bankLoans.length === 0;
    this.recordFinance(
      'expense',
      'bank_repay',
      'Trả gốc & lãi Ngân Hàng',
      payTarget,
      paidAll ? 'Tất toán toàn bộ dư nợ' : 'Trả nợ trước hạn giảm lãi',
    );

    if (paidAll) {
      this.bankDefaulted = false;
      this.releaseSeizedAsset();
      this.spawnFloatingText(
        this.bank.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Đã tất toán ${payTarget}V — Sạch nợ!`,
        'seed',
      );
    } else {
      this.spawnFloatingText(
        this.bank.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Đã trả ${payTarget}V nợ Ngân hàng`,
        'gold',
      );
    }

    this.bank.triggerPulse();
    this.audio.playCoin();
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    this.emitBank();
    this.emitInspector();
    return true;
  }

  private processEndOfDayBankSettlement(): void {
    if (this.bankLoans.length === 0) return;

    const rate = this.getBankInterestRate();
    for (const loan of this.bankLoans) {
      loan.daysElapsed += 1;
      const dailyInterest = Math.round(loan.principal * rate);
      loan.accruedInterest += dailyInterest;
    }

    let collectedTotal = 0;
    // 1. Collect accrued interest first across all active loans
    for (const loan of this.bankLoans) {
      if (this.gold <= 0) break;
      if (loan.accruedInterest > 0) {
        const payInt = Math.min(this.gold, loan.accruedInterest);
        this.gold -= payInt;
        loan.accruedInterest -= payInt;
        collectedTotal += payInt;
      }
    }

    // 2. Collect principal for matured loans (daysElapsed >= 3)
    for (const loan of this.bankLoans) {
      if (this.gold <= 0) break;
      if (loan.daysElapsed >= BANK_LOAN_TERM_DAYS && loan.principal > 0) {
        const payPrin = Math.min(this.gold, loan.principal);
        this.gold -= payPrin;
        loan.principal -= payPrin;
        collectedTotal += payPrin;
      }
    }

    this.bankLoans = this.bankLoans.filter((l) => l.principal > 0 || l.accruedInterest > 0);

    if (collectedTotal > 0) {
      this.recordFinance(
        'expense',
        'bank_repay',
        'Trả gốc & lãi Ngân Hàng',
        collectedTotal,
        `Thu lãi/gốc cuối Ngày ${this.gameDay} (${Math.round(rate * 100)}%/ngày)`,
      );
    }

    const hasOverdueUnpaid = this.bankLoans.some(
      (l) => l.daysElapsed >= BANK_LOAN_TERM_DAYS && (l.principal > 0 || l.accruedInterest > 0),
    );

    if (hasOverdueUnpaid) {
      this.bankDefaulted = true;
      this.seizeValuableAsset();
      this.audio.playWarn();
      this.spawnFloatingText(
        this.bank.group.position.clone().add(new THREE.Vector3(0, 5.2, 0)),
        'QUÁ HẠN 3 NGÀY — NGÂN HÀNG TỊCH THU TÀI SẢN!',
        'warn',
      );
    } else if (this.bankLoans.length === 0) {
      this.bankDefaulted = false;
      this.releaseSeizedAsset();
      this.audio.playCoin();
      this.spawnFloatingText(
        this.bank.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Đã tự động tất toán nợ Ngân hàng (-${collectedTotal}V)`,
        'gold',
      );
    } else if (collectedTotal > 0) {
      this.audio.playCoin();
      this.spawnFloatingText(
        this.bank.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Thu lãi Ngân hàng: -${collectedTotal}V`,
        'gold',
      );
    }
  }

  private seizeValuableAsset(): void {
    if (this.seizedAsset) return;

    // Priority 1: Seal an active Livestock Pen with animals
    const stockedPen = this.pens.find((p) => p.animalCount > 0 && !p.bankLocked);
    if (stockedPen) {
      stockedPen.setBankLocked(true);
      if (stockedPen.assignedFarmerId) {
        const f = this.farmers.find((item) => item.id === stockedPen.assignedFarmerId);
        if (f) {
          f.clearAssignment(this);
          f.cancelAction();
        }
      }
      this.seizedAsset = {
        kind: 'pen',
        targetId: stockedPen.id,
        label: stockedPen.label,
      };
      this.spawnFloatingText(
        stockedPen.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `🔒 Ngân hàng niêm phong ${stockedPen.label}!`,
        'warn',
      );
      return;
    }

    // Priority 2: Impound a Tractor, Wheelbarrow, Tiller or Truck
    const targetVehicle =
      this.vehicles.find((v) => !v.impounded && v.type === 'tractor') ??
      this.vehicles.find((v) => !v.impounded && v.type !== 'truck') ??
      this.vehicles.find((v) => !v.impounded);
    if (targetVehicle) {
      if (this.boss.attachedMotorbike === targetVehicle) {
        this.boss.dismountMotorbike(false);
      }
      if (targetVehicle.driverId) {
        const driver = this.farmers.find((f) => f.id === targetVehicle.driverId);
        if (driver) {
          driver.detachVehicle();
          driver.cancelAction();
          driver.clearAssignment(this);
        }
      }
      targetVehicle.setImpounded(true, new THREE.Vector3(21.6, 0, -25.2));
      this.seizedAsset = {
        kind: 'vehicle',
        targetId: targetVehicle.id,
        label: targetVehicle.name,
      };
      this.spawnFloatingText(
        targetVehicle.group.position.clone().add(new THREE.Vector3(0, 2.5, 0)),
        `🔒 Ngân hàng tạm giữ ${targetVehicle.name}!`,
        'warn',
      );
      this.emitSelection();
      return;
    }

    // Fallback: Seal the first pen
    const fallbackPen = this.pens[0];
    if (fallbackPen) {
      fallbackPen.setBankLocked(true);
      this.seizedAsset = {
        kind: 'pen',
        targetId: fallbackPen.id,
        label: fallbackPen.label,
      };
    }
  }

  private releaseSeizedAsset(): void {
    if (!this.seizedAsset) return;
    if (this.seizedAsset.kind === 'pen') {
      const pen = this.findPenById(this.seizedAsset.targetId);
      if (pen) {
        pen.setBankLocked(false);
        this.spawnFloatingText(
          pen.position.clone().add(new THREE.Vector3(0, 3.4, 0)),
          `Mở niêm phong ${pen.label}!`,
          'seed',
        );
      }
    } else if (this.seizedAsset.kind === 'vehicle') {
      const vehicle = this.vehicles.find((v) => v.id === this.seizedAsset?.targetId);
      if (vehicle) {
        vehicle.setImpounded(false);
        this.spawnFloatingText(
          vehicle.group.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
          `Trả lại ${vehicle.name}!`,
          'seed',
        );
      }
    }
    this.seizedAsset = null;
  }

  // --- WorldBridge API ---
  public getNavigationGrid(): NavigationGrid {
    return this.navGrid;
  }

  public getSeedCount(cropType: CropType): number {
    switch (cropType) {
      case 'wheat':
        return this.wheatSeeds;
      case 'corn':
        return this.cornSeeds;
      case 'carrot':
        return this.carrotSeeds;
      case 'tomato':
        return this.tomatoSeeds;
      case 'potato':
        return this.potatoSeeds;
    }
  }

  public getPreferredSeedType(): CropType | null {
    if (this.getSeedCount(this.activeSeedType) > 0) return this.activeSeedType;
    return (Object.keys(CROP_CONFIG) as CropType[]).find(
      (crop) => this.getFarmLevel() >= CROP_CONFIG[crop].requiredLevel && this.getSeedCount(crop) > 0,
    ) ?? null;
  }

  public setActiveSeedType(type: CropType): void {
    if (this.getFarmLevel() < CROP_CONFIG[type].requiredLevel) return;
    this.activeSeedType = type;
    this.emitResources();
  }

  public consumeSeed(cropType: CropType): boolean {
    if (this.getFarmLevel() < CROP_CONFIG[cropType].requiredLevel) return false;
    if (this.getSeedCount(cropType) <= 0) return false;
    this.setSeedStock(cropType, this.getSeedCount(cropType) - 1);
    this.skipSaveOnUnload = false;
    this.emitResources();
    return true;
  }

  public getWateringCansInUseCount(): number {
    return this.farmers.filter((f) => f.hasWateringCan).length;
  }

  public tryCheckoutWateringCan(): boolean {
    const available = this.wateringCansTotal - this.getWateringCansInUseCount();
    if (available <= 0) return false;
    this.emitResources();
    return true;
  }

  public returnWateringCan(): void {
    this.emitResources();
  }

  public getPondCleanToolsInUseCount(): number {
    return this.farmers.filter((f) => f.holdingPondCleanTool).length;
  }

  public tryCheckoutPondCleanTool(): boolean {
    const available = this.pondCleanToolsTotal - this.getPondCleanToolsInUseCount();
    if (available <= 0) return false;
    this.emitResources();
    return true;
  }

  public returnPondCleanTool(): void {
    this.emitResources();
  }

  public hasServiceTruckUnloading(): boolean {
    return this.serviceTruck.state === 'unloading_at_barn';
  }

  public getServiceTruckPosition(): THREE.Vector3 | null {
    if (this.serviceTruck.state !== 'unloading_at_barn') return null;
    return this.serviceTruck.group.position.clone();
  }

  public assistServiceTruckUnload(speedSeconds = 1.6): boolean {
    if (this.serviceTruck.state !== 'unloading_at_barn') return false;
    this.serviceTruck.assistUnload(speedSeconds);
    return true;
  }

  public grantFarmerKpiExp(farmer: Farmer, amount: number): void {
    if (amount <= 0) return;
    farmer.kpiExpProgress += amount;
    let paidAny = false;
    while (farmer.kpiExpProgress >= FARMER_KPI_EXP_STEP) {
      farmer.kpiExpProgress -= FARMER_KPI_EXP_STEP;
      const pay = Math.min(this.gold, FARMER_KPI_BONUS_GOLD);
      if (pay > 0) {
        this.gold -= pay;
        this.recordFinance(
          'expense',
          'kpi_bonus',
          'Thưởng KPI nhân sự',
          pay,
          `Thưởng KPI ${farmer.name} (+${FARMER_KPI_EXP_STEP} EXP làm việc)`,
        );
        this.spawnFloatingText(
          farmer.getHeadWorldPosition().add(new THREE.Vector3(0, 0.7, 0)),
          `★ Thưởng KPI +${pay}V!`,
          'gold',
        );
        paidAny = true;
      }
    }
    if (paidAny) {
      this.audio.playCoin();
      this.skipSaveOnUnload = false;
      this.emitResources();
      this.emitInspector();
    }
  }

  public recordDriverDeliveryKpi(driver: Farmer): void {
    driver.gainWorkXp(1, this);
    driver.driverDeliveredTrips += 1;
    if (driver.driverDeliveredTrips % DRIVER_KPI_TRIPS_STEP === 0) {
      const pay = Math.min(this.gold, DRIVER_KPI_BONUS_GOLD);
      if (pay > 0) {
        this.gold -= pay;
        this.recordFinance(
          'expense',
          'kpi_bonus',
          'Thưởng KPI nhân sự',
          pay,
          `Thưởng KPI Tài xế ${driver.name} (${driver.driverDeliveredTrips} chuyến giao hàng)`,
        );
        this.audio.playCoin();
        this.spawnFloatingText(
          driver.getHeadWorldPosition().add(new THREE.Vector3(0, 0.9, 0)),
          `★ KPI Tài xế (${driver.driverDeliveredTrips} chuyến) +${pay}V!`,
          'gold',
        );
      }
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitInspector();
  }

  public consumeFertilizer(): boolean {
    if (this.fertilizerBags <= 0) return false;
    this.fertilizerBags -= 1;
    this.skipSaveOnUnload = false;
    this.emitResources();
    return true;
  }

  public getFarmLevel(): number {
    return getFarmLevelInfo(this.farmXp).level;
  }

  private buildCandidateOffer(profession: 'farmer' | 'worker', level: 1 | 2 | 3): UnitCandidateOffer {
    const cfg = PROFESSION_CONFIG[profession];
    const brokerageFee = Math.round(
      cfg.brokerageFee * (1 + (level - 1) * UNIT_HIRE_BROKERAGE_STEP),
    );
    const dailyWage = Math.round(cfg.dailyWage * (1 + (level - 1) * UNIT_HIRE_WAGE_STEP));
    return {
      profession,
      level,
      brokerageFee,
      dailyWage,
      workSpeedPct: Math.round((1 + (level - 1) * 0.15) * 100),
    };
  }

  private rollCandidate(profession: 'farmer' | 'worker', avoidLevel?: number): UnitCandidateOffer {
    const pool: (1 | 2 | 3)[] = [1, 2, 3];
    const filtered = avoidLevel && pool.length > 1 ? pool.filter((lv) => lv !== avoidLevel) : pool;
    const chosen = filtered[Math.floor(Math.random() * filtered.length)] ?? 1;
    return this.buildCandidateOffer(profession, chosen);
  }

  public rerollHireCandidates(): boolean {
    const needsFee = this.candidateRefreshCountToday >= CANDIDATE_FREE_REFRESHES_PER_DAY;
    if (needsFee) {
      if (this.gold < CANDIDATE_REFRESH_FEE) {
        this.audio.playWarn();
        this.spawnFloatingText(
          this.laborCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
          `Không đủ ${CANDIDATE_REFRESH_FEE}V để tìm ứng viên mới!`,
          'warn',
        );
        return false;
      }
      this.gold -= CANDIDATE_REFRESH_FEE;
      this.recordFinance(
        'expense',
        'wages',
        'Phí tìm ứng viên mới',
        CANDIDATE_REFRESH_FEE,
        `Làm mới danh sách ứng viên (Lượt ${this.candidateRefreshCountToday + 1} · Ngày ${this.gameDay})`,
      );
      this.audio.playCoin();
    } else {
      this.audio.playSelect();
    }

    this.candidateRefreshCountToday += 1;
    this.hireCandidates = {
      farmer: this.rollCandidate('farmer', this.hireCandidates?.farmer?.level),
      worker: this.rollCandidate('worker', this.hireCandidates?.worker?.level),
    };
    this.skipSaveOnUnload = false;
    this.emitCandidates();
    this.emitResources();
    if (needsFee) {
      this.emitFinance();
    }
    return true;
  }

  private emitCandidates(): void {
    this.callbacks.onCandidatesChange?.({
      farmer: { ...this.hireCandidates.farmer },
      worker: { ...this.hireCandidates.worker },
    });
  }

  public getSeasonHarvestYieldMultiplier(): number {
    return SEASON_META[this.currentSeason].harvestYieldMultiplier;
  }

  public getVehicleSpeedMultiplier(): number {
    return SEASON_META[this.currentSeason].vehicleSpeedMultiplier;
  }

  public hasTech(id: TechId): boolean {
    return this.unlockedTechs.has(id);
  }

  public isAutoSprinklerUnlocked(): boolean {
    return this.unlockedTechs.has('mech_sprinkler');
  }

  public applySuperYieldBonus(qty: number): number {
    if (qty <= 0) return 0;
    if (!this.unlockedTechs.has('bio_super_yield')) return qty;
    return qty + Math.max(1, Math.floor(qty * 0.2));
  }

  public getMotorVehicleRentMultiplier(type: VehicleType | 'fish_boat'): number {
    if (type === 'wheelbarrow') return 1;
    return this.unlockedTechs.has('mech_eco_engine') ? 0.8 : 1;
  }

  public getEffectiveCropGrowthMultiplier(): number {
    if (this.currentSeason === 'winter' && this.unlockedTechs.has('bio_frost_resistant')) {
      return 1.0;
    }
    return SEASON_META[this.currentSeason].cropGrowthMultiplier;
  }

  public getEffectiveDiseaseRateMultiplier(): number {
    const base = SEASON_META[this.currentSeason].diseaseRateMultiplier;
    return this.unlockedTechs.has('bio_immunity') ? base * 0.5 : base;
  }

  public getFishMedicineUnitCost(wholesale = false): number {
    const base = wholesale
      ? getWholesalePrice(SUPPLY_PRICES.fishMedicine)
      : SUPPLY_PRICES.fishMedicine;
    return this.unlockedTechs.has('bio_immunity') ? Math.round(base * 0.5) : base;
  }

  private syncResearchLabVisuals(): void {
    if (this.sprinklerGroup) {
      this.sprinklerGroup.visible = this.unlockedTechs.has('mech_sprinkler');
    }
    if (this.researchLab) {
      if (this.activeResearchId) {
        const cfg = TECH_TREE_CONFIG[this.activeResearchId];
        const pct = Math.max(
          0,
          Math.min(100, Math.round(((cfg.durationSec - this.researchTimer) / cfg.durationSec) * 100)),
        );
        this.researchLab.setResearchLabState(this.hasResearchLab, cfg.shortLabel, pct);
      } else {
        this.researchLab.setResearchLabState(this.hasResearchLab, null, 0);
      }
    }
  }

  public focusResearchLab(): void {
    this.camTargetDesired.set(
      FARM_ZONE_BUILDINGS.researchLab.x,
      0,
      FARM_ZONE_BUILDINGS.researchLab.z - 1.0,
    );
    this.clampCameraTarget();
    this.researchLab?.triggerPulse();
    this.audio.playSelect();
  }

  public buildResearchLab(): boolean {
    const lv = this.getFarmLevel();
    if (lv < RESEARCH_LAB_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Trung Tâm Nghiên Cứu mở khóa ở Farm Lv.${RESEARCH_LAB_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    if (this.hasResearchLab) return false;
    if (this.gold < RESEARCH_LAB_BUILD_COST) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${RESEARCH_LAB_BUILD_COST} Vàng để xây Trung Tâm Nghiên Cứu!`,
        'warn',
      );
      return false;
    }
    this.gold -= RESEARCH_LAB_BUILD_COST;
    this.hasResearchLab = true;
    this.recordFinance(
      'expense',
      'research',
      'Xây dựng Trung Tâm Nghiên Cứu',
      RESEARCH_LAB_BUILD_COST,
      'Khởi tạo Phòng Nghiên Cứu & Cây Công Nghệ Nông Nghiệp',
    );
    this.syncResearchLabVisuals();
    this.researchLab.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
      '🔬 Khánh thành Trung Tâm Nghiên Cứu Nông Nghiệp!',
      'seed',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    return true;
  }

  public startResearch(techId: TechId): boolean {
    const cfg = TECH_TREE_CONFIG[techId];
    if (!cfg) return false;
    if (!this.hasResearchLab) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Hãy xây Trung Tâm Nghiên Cứu (500V) trước!',
        'warn',
      );
      return false;
    }
    if (this.unlockedTechs.has(techId)) return false;
    if (this.activeResearchId !== null) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Đang nghiên cứu ${TECH_TREE_CONFIG[this.activeResearchId].name}!`,
        'warn',
      );
      return false;
    }
    if (this.getFarmLevel() < cfg.requiredLevel) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần Farm Lv.${cfg.requiredLevel} để nghiên cứu công nghệ này!`,
        'warn',
      );
      return false;
    }
    if (cfg.prerequisite && !this.unlockedTechs.has(cfg.prerequisite)) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần hoàn thành "${TECH_TREE_CONFIG[cfg.prerequisite].name}" trước!`,
        'warn',
      );
      return false;
    }
    if (this.gold < cfg.cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${cfg.cost.toLocaleString()} Vàng để nghiên cứu!`,
        'warn',
      );
      return false;
    }

    this.gold -= cfg.cost;
    this.activeResearchId = techId;
    this.researchTimer = cfg.durationSec;
    this.recordFinance(
      'expense',
      'research',
      `Nghiên cứu: ${cfg.name}`,
      cfg.cost,
      `Cấp ${cfg.tier} · Thời gian ${cfg.durationSec}s · ${cfg.effectSummary}`,
    );
    this.syncResearchLabVisuals();
    this.researchLab.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
      `🔬 Bắt đầu nghiên cứu ${cfg.name} (${cfg.durationSec}s)`,
      'water',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    return true;
  }

  private applyFarmProgressionLocks(): void {
    const lv = this.getFarmLevel();
    if (lv >= FISH_POND_REQUIRED_LEVEL && !this.fishBoatFreeRentalGiftGranted) {
      this.fishBoatFreeRentalGiftGranted = true;
      this.fishBoatRented = true;
      this.fishBoatFreeRentalThroughDay = this.gameDay;
      this.fishBoat.group.visible = true;
      this.spawnFloatingText(
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
        'Mở khóa Lv.6: tặng thuê Tàu Chở Cá miễn phí trong ngày đầu!',
        'water',
      );
      this.skipSaveOnUnload = false;
    }
    this.fishBoat.group.visible = this.isFishBoatAvailable();
    for (const pen of this.pens) {
      const lotUnlocked = this.livestockLots.some(
        (l) => l.id === pen.lotId && l.status !== 'locked',
      );
      pen.setProgressionLocked(lv < pen.requiredFarmLevel && !lotUnlocked);
    }
    for (const pond of this.fishPonds) {
      pond.setProgressionLocked(lv < FISH_POND_REQUIRED_LEVEL && pond.status === 'locked');
    }
    for (const proc of this.processors) {
      proc.setProgressionLocked(lv < proc.requiredFarmLevel);
    }
    this.vetCenter?.setLockedRequiredLevel(lv < 3 ? 3 : null);
    this.transportCompany?.setLockedRequiredLevel(lv < 4 ? 4 : null);
    this.supermarket?.setLockedRequiredLevel(lv < 4 ? 4 : null);
    this.researchLab?.setLockedRequiredLevel(
      lv < RESEARCH_LAB_REQUIRED_LEVEL ? RESEARCH_LAB_REQUIRED_LEVEL : null,
    );
    this.seafoodPlant?.setLockedRequiredLevel(
      lv < FISH_POND_REQUIRED_LEVEL ? FISH_POND_REQUIRED_LEVEL : null,
    );
    this.coldStorage?.setLockedRequiredLevel(
      lv < COLD_STORAGE_REQUIRED_LEVEL ? COLD_STORAGE_REQUIRED_LEVEL : null,
    );
    this.syncResearchLabVisuals();
  }

  private grantFarmXp(amount: number, worldPos?: THREE.Vector3): void {
    if (amount <= 0) return;
    const prevLevel = this.getFarmLevel();
    this.farmXp += amount;
    const nextInfo = getFarmLevelInfo(this.farmXp);
    this.lastFarmLevel = nextInfo.level;

    if (worldPos) {
      this.spawnFloatingText(worldPos, `+${amount} EXP`, 'seed');
    }

    const nextMilestone = Math.floor(this.farmXp / MANAGER_KPI_FARM_EXP_STEP);
    if (nextMilestone > this.farmExpKpiMilestone) {
      const crossed = nextMilestone - this.farmExpKpiMilestone;
      this.farmExpKpiMilestone = nextMilestone;
      const activeManagers = this.farmers.filter(
        (f) =>
          (f.profession === 'manager' || f.profession === 'fish_manager') &&
          !f.isOnStrike &&
          !f.isDismissing(),
      );
      for (let m = 0; m < crossed; m++) {
        for (const mgr of activeManagers) {
          const pay = Math.min(this.gold, MANAGER_KPI_BONUS_GOLD);
          if (pay <= 0) continue;
          this.gold -= pay;
          this.recordFinance(
            'expense',
            'kpi_bonus',
            'Thưởng KPI nhân sự',
            pay,
            `Thưởng KPI ${mgr.name} (Trang trại đạt ${(nextMilestone - crossed + m + 1) * MANAGER_KPI_FARM_EXP_STEP} EXP)`,
          );
          this.spawnFloatingText(
            mgr.getHeadWorldPosition().add(new THREE.Vector3(0, 0.9, 0)),
            `★ KPI Quản lý +${pay}V!`,
            'gold',
          );
        }
      }
    }

    if (nextInfo.level > prevLevel) {
      this.applyFarmProgressionLocks();
      this.audio.playCoin();
      this.spawnFloatingText(
        this.barn.group.position.clone().add(new THREE.Vector3(0, 6.2, 0)),
        `★ TRANG TRẠI LÊN CẤP ${nextInfo.level}: ${nextInfo.title}!`,
        'gold',
      );
      if (nextInfo.level >= 4 && this.supermarketContracts.length === 0) {
        this.initDayOneContracts();
        this.emitContracts();
      }
      if (nextInfo.level >= FISH_POND_REQUIRED_LEVEL) {
        this.ensureSeafoodContractsIfNeeded(this.gameDay);
      }
    }
  }

  public depositCrops(wheat: number, corn: number): void {
    this.wheatStored += wheat;
    this.cornStored += corn;
    let gainedXp =
      wheat * BARN_EXP_VALUES.wheat + corn * BARN_EXP_VALUES.corn;
    if (wheat > 0) {
      const strawGain = Math.ceil(
        (wheat / CROP_CONFIG.wheat.harvestYield) * CROP_CONFIG.wheat.strawYield,
      );
      this.strawStored += strawGain;
      gainedXp += strawGain * BARN_EXP_VALUES.straw;
      this.spawnFloatingText(
        this.barn.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
        `+${strawGain} Rơm rạ`,
        'rice',
      );
    }

    this.grantFarmXp(
      gainedXp,
      this.barn.group.position.clone().add(new THREE.Vector3(0, 5.8, 0)),
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  private setSeedStock(cropType: CropType, amount: number): void {
    const stock = Math.max(0, Math.floor(amount));
    switch (cropType) {
      case 'wheat':
        this.wheatSeeds = stock;
        break;
      case 'corn':
        this.cornSeeds = stock;
        break;
      case 'carrot':
        this.carrotSeeds = stock;
        break;
      case 'tomato':
        this.tomatoSeeds = stock;
        break;
      case 'potato':
        this.potatoSeeds = stock;
        break;
    }
  }

  private addCropToBarn(cropType: CropType, amount: number): void {
    const add = Math.max(0, Math.floor(amount));
    switch (cropType) {
      case 'wheat':
        this.wheatStored += add;
        break;
      case 'corn':
        this.cornStored += add;
        break;
      case 'carrot':
        this.carrotStored += add;
        break;
      case 'tomato':
        this.tomatoStored += add;
        break;
      case 'potato':
        this.potatoStored += add;
        break;
    }
  }

  private getStoredCropCount(cropType: CropType): number {
    switch (cropType) {
      case 'wheat':
        return this.wheatStored;
      case 'corn':
        return this.cornStored;
      case 'carrot':
        return this.carrotStored;
      case 'tomato':
        return this.tomatoStored;
      case 'potato':
        return this.potatoStored;
    }
  }

  private setStoredCropCount(cropType: CropType, amount: number): void {
    const stock = Math.max(0, Math.floor(amount));
    switch (cropType) {
      case 'wheat':
        this.wheatStored = stock;
        break;
      case 'corn':
        this.cornStored = stock;
        break;
      case 'carrot':
        this.carrotStored = stock;
        break;
      case 'tomato':
        this.tomatoStored = stock;
        break;
      case 'potato':
        this.potatoStored = stock;
        break;
    }
  }

  public depositCrop(cropType: CropType, amount: number): void {
    if (amount <= 0) return;
    this.addCropToBarn(cropType, amount);
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public grantCropHarvestExperience(cropType: CropType, position: THREE.Vector3): void {
    this.grantFarmXp(CROP_CONFIG[cropType].harvestExp, position);
    this.skipSaveOnUnload = false;
  }

  public getReservedSeafoodFish(): { pangasius: number; carp: number } {
    let pangasius = 0;
    let carp = 0;
    for (const c of this.supermarketContracts) {
      if (c.completed || !c.acceptedBySales || c.targetArea !== 'seafood_plant') continue;
      for (const req of c.requirements) {
        const rem = Math.max(0, req.required - req.delivered);
        if (req.item === 'pangasius') pangasius += rem;
        else if (req.item === 'carp') carp += rem;
      }
    }
    const trucks = this.vehicles.filter((v): v is Truck => v instanceof Truck && !v.impounded);
    for (const t of trucks) {
      pangasius = Math.max(
        0,
        pangasius - (t.truckCargo.pangasius ?? 0) - (t.pendingLoadOrder.pangasius ?? 0),
      );
      carp = Math.max(0, carp - (t.truckCargo.carp ?? 0) - (t.pendingLoadOrder.carp ?? 0));
    }
    return { pangasius, carp };
  }

  public sellAllAvailableCrops(
    extraWheat = 0,
    extraCorn = 0,
    extraCrops: Partial<Record<CropType, number>> = {},
  ): { totalGold: number; wheatSold: number; cornSold: number; eggsSold: number; milkSold: number } {
    const reservedFish = this.getReservedSeafoodFish();
    const wheatSold = this.wheatStored + extraWheat;
    const cornSold = this.cornStored + extraCorn;
    const eggsSold = this.eggsStored;
    const milkSold = this.milkStored;
    const flourSold = this.flourStored;
    const breadSold = this.breadStored;
    const cheeseSold = this.cheeseStored;
    const pangasiusSold = Math.max(0, this.pangasiusStored - reservedFish.pangasius);
    const carpSold = Math.max(0, this.carpStored - reservedFish.carp);
    const newCropCounts = {
      carrot: this.carrotStored + (extraCrops.carrot ?? 0),
      tomato: this.tomatoStored + (extraCrops.tomato ?? 0),
      potato: this.potatoStored + (extraCrops.potato ?? 0),
    };

    const totalGold =
      wheatSold * this.marketEconomy.getDynamicPrice(CROP_CONFIG.wheat.sellPrice, 'wheat') +
      cornSold * this.marketEconomy.getDynamicPrice(CROP_CONFIG.corn.sellPrice, 'corn') +
      newCropCounts.carrot * this.marketEconomy.getDynamicPrice(CROP_CONFIG.carrot.sellPrice, 'carrot') +
      newCropCounts.tomato * this.marketEconomy.getDynamicPrice(CROP_CONFIG.tomato.sellPrice, 'tomato') +
      newCropCounts.potato * this.marketEconomy.getDynamicPrice(CROP_CONFIG.potato.sellPrice, 'potato') +
      eggsSold * this.marketEconomy.getDynamicPrice(LIVESTOCK_CONFIG.chicken_coop.productPrice, 'eggs') +
      milkSold * this.marketEconomy.getDynamicPrice(LIVESTOCK_CONFIG.cow_barn.productPrice, 'milk') +
      flourSold * this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.flour.sellPrice, 'flour') +
      breadSold * this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.bread.sellPrice, 'bread') +
      cheeseSold * this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.cheese.sellPrice, 'cheese') +
      pangasiusSold * this.marketEconomy.getDynamicPrice(FISH_CONFIG.pangasius.marketPrice, 'pangasius') +
      carpSold * this.marketEconomy.getDynamicPrice(FISH_CONFIG.carp.marketPrice, 'carp');

    if (totalGold > 0) {
      this.marketEconomy.recordSale('wheat', wheatSold);
      this.marketEconomy.recordSale('corn', cornSold);
      this.marketEconomy.recordSale('carrot', newCropCounts.carrot);
      this.marketEconomy.recordSale('tomato', newCropCounts.tomato);
      this.marketEconomy.recordSale('potato', newCropCounts.potato);
      this.marketEconomy.recordSale('eggs', eggsSold);
      this.marketEconomy.recordSale('milk', milkSold);
      this.marketEconomy.recordSale('flour', flourSold);
      this.marketEconomy.recordSale('bread', breadSold);
      this.marketEconomy.recordSale('cheese', cheeseSold);
      this.marketEconomy.recordSale('pangasius', pangasiusSold);
      this.marketEconomy.recordSale('carp', carpSold);

      this.gold += totalGold;
      this.wheatStored = 0;
      this.cornStored = 0;
      this.carrotStored = 0;
      this.tomatoStored = 0;
      this.potatoStored = 0;
      this.eggsStored = 0;
      this.milkStored = 0;
      this.flourStored = 0;
      this.breadStored = 0;
      this.cheeseStored = 0;
      this.pangasiusStored = Math.max(0, this.pangasiusStored - pangasiusSold);
      this.carpStored = Math.max(0, this.carpStored - carpSold);
      const noteParts: string[] = [];
      if (wheatSold > 0) noteParts.push(`${wheatSold} Lúa`);
      if (cornSold > 0) noteParts.push(`${cornSold} Ngô`);
      for (const crop of ['carrot', 'tomato', 'potato'] as const) {
        if (newCropCounts[crop] > 0) {
          noteParts.push(`${newCropCounts[crop]} ${CROP_CONFIG[crop].label}`);
        }
      }
      if (eggsSold > 0) noteParts.push(`${eggsSold} Trứng`);
      if (milkSold > 0) noteParts.push(`${milkSold} Sữa`);
      if (flourSold > 0) noteParts.push(`${flourSold} Bột`);
      if (breadSold > 0) noteParts.push(`${breadSold} Bánh mì`);
      if (cheeseSold > 0) noteParts.push(`${cheeseSold} Phô mai`);
      if (pangasiusSold > 0) noteParts.push(`${pangasiusSold} Cá Tra`);
      if (carpSold > 0) noteParts.push(`${carpSold} Cá Chép`);

      this.recordFinance(
        'income',
        'market_retail',
        'Bán lẻ Chợ Quê',
        totalGold,
        noteParts.join(', '),
      );
      this.skipSaveOnUnload = false;
      this.emitResources();
    }
    return { totalGold, wheatSold, cornSold, eggsSold, milkSold };
  }

  public sellCarriedCrops(wheat: number, corn: number): { totalGold: number } {
    const totalGold =
      wheat * this.marketEconomy.getDynamicPrice(CROP_CONFIG.wheat.sellPrice, 'wheat') +
      corn * this.marketEconomy.getDynamicPrice(CROP_CONFIG.corn.sellPrice, 'corn');
    if (totalGold > 0) {
      this.marketEconomy.recordSale('wheat', wheat);
      this.marketEconomy.recordSale('corn', corn);
      this.gold += totalGold;
      const parts: string[] = [];
      if (wheat > 0) parts.push(`${wheat} Lúa`);
      if (corn > 0) parts.push(`${corn} Ngô`);
      this.recordFinance(
        'income',
        'market_retail',
        'Bán lẻ Chợ Quê',
        totalGold,
        parts.join(', '),
      );
      this.skipSaveOnUnload = false;
      this.emitResources();
    }
    return { totalGold };
  }

  public sellCashProduceExcludingFeed(
    extraWheat = 0,
    extraCorn = 0,
    extraCrops: Partial<Record<CropType, number>> = {},
  ): { totalGold: number } {
    const reservedFish = this.getReservedSeafoodFish();
    const wheatSold = this.wheatStored + extraWheat;
    const cornSold = extraCorn;
    const eggsSold = this.eggsStored;
    const milkSold = this.milkStored;
    const flourSold = this.flourStored;
    const breadSold = this.breadStored;
    const cheeseSold = this.cheeseStored;
    const pangasiusSold = Math.max(0, this.pangasiusStored - reservedFish.pangasius);
    const carpSold = Math.max(0, this.carpStored - reservedFish.carp);
    const newCropCounts = {
      carrot: this.carrotStored + (extraCrops.carrot ?? 0),
      tomato: this.tomatoStored + (extraCrops.tomato ?? 0),
      potato: this.potatoStored + (extraCrops.potato ?? 0),
    };

    const totalGold =
      wheatSold * this.marketEconomy.getDynamicPrice(CROP_CONFIG.wheat.sellPrice, 'wheat') +
      cornSold * this.marketEconomy.getDynamicPrice(CROP_CONFIG.corn.sellPrice, 'corn') +
      newCropCounts.carrot * this.marketEconomy.getDynamicPrice(CROP_CONFIG.carrot.sellPrice, 'carrot') +
      newCropCounts.tomato * this.marketEconomy.getDynamicPrice(CROP_CONFIG.tomato.sellPrice, 'tomato') +
      newCropCounts.potato * this.marketEconomy.getDynamicPrice(CROP_CONFIG.potato.sellPrice, 'potato') +
      eggsSold * this.marketEconomy.getDynamicPrice(LIVESTOCK_CONFIG.chicken_coop.productPrice, 'eggs') +
      milkSold * this.marketEconomy.getDynamicPrice(LIVESTOCK_CONFIG.cow_barn.productPrice, 'milk') +
      flourSold * this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.flour.sellPrice, 'flour') +
      breadSold * this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.bread.sellPrice, 'bread') +
      cheeseSold * this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.cheese.sellPrice, 'cheese') +
      pangasiusSold * this.marketEconomy.getDynamicPrice(FISH_CONFIG.pangasius.marketPrice, 'pangasius') +
      carpSold * this.marketEconomy.getDynamicPrice(FISH_CONFIG.carp.marketPrice, 'carp');

    if (totalGold > 0) {
      this.marketEconomy.recordSale('wheat', wheatSold);
      this.marketEconomy.recordSale('corn', cornSold);
      this.marketEconomy.recordSale('carrot', newCropCounts.carrot);
      this.marketEconomy.recordSale('tomato', newCropCounts.tomato);
      this.marketEconomy.recordSale('potato', newCropCounts.potato);
      this.marketEconomy.recordSale('eggs', eggsSold);
      this.marketEconomy.recordSale('milk', milkSold);
      this.marketEconomy.recordSale('flour', flourSold);
      this.marketEconomy.recordSale('bread', breadSold);
      this.marketEconomy.recordSale('cheese', cheeseSold);
      this.marketEconomy.recordSale('pangasius', pangasiusSold);
      this.marketEconomy.recordSale('carp', carpSold);

      this.gold += totalGold;
      this.wheatStored = 0;
      this.carrotStored = 0;
      this.tomatoStored = 0;
      this.potatoStored = 0;
      this.eggsStored = 0;
      this.milkStored = 0;
      this.flourStored = 0;
      this.breadStored = 0;
      this.cheeseStored = 0;
      this.pangasiusStored = Math.max(0, this.pangasiusStored - pangasiusSold);
      this.carpStored = Math.max(0, this.carpStored - carpSold);
      const noteParts: string[] = [];
      if (wheatSold > 0) noteParts.push(`${wheatSold} Lúa`);
      if (cornSold > 0) noteParts.push(`${cornSold} Ngô`);
      for (const crop of ['carrot', 'tomato', 'potato'] as const) {
        if (newCropCounts[crop] > 0) {
          noteParts.push(`${newCropCounts[crop]} ${CROP_CONFIG[crop].label}`);
        }
      }
      if (eggsSold > 0) noteParts.push(`${eggsSold} Trứng`);
      if (milkSold > 0) noteParts.push(`${milkSold} Sữa`);
      if (flourSold > 0) noteParts.push(`${flourSold} Bột`);
      if (breadSold > 0) noteParts.push(`${breadSold} Bánh mì`);
      if (cheeseSold > 0) noteParts.push(`${cheeseSold} Phô mai`);
      if (pangasiusSold > 0) noteParts.push(`${pangasiusSold} Cá Tra`);
      if (carpSold > 0) noteParts.push(`${carpSold} Cá Chép`);

      this.recordFinance(
        'income',
        'market_retail',
        'Bán lẻ Chợ Quê (Tài xế giao)',
        totalGold,
        noteParts.join(', '),
      );
      this.skipSaveOnUnload = false;
      this.emitResources();
    }
    return { totalGold };
  }

  public sellMarketItem(item: MarketSellItemKey, quantity: number): boolean {
    const req = Math.floor(quantity);
    if (req <= 0) return false;

    let stock = 0;
    const meta = this.getMarketItemMeta(item);
    const unitPrice = meta.unitPrice;
    const label = meta.label;

    switch (item) {
      case 'wheat':
        stock = this.wheatStored;
        break;
      case 'corn':
        stock = this.cornStored;
        break;
      case 'carrot':
      case 'tomato':
      case 'potato':
        stock = this.getStoredCropCount(item);
        break;
      case 'eggs':
        stock = this.eggsStored;
        break;
      case 'milk':
        stock = this.milkStored;
        break;
      case 'straw':
        stock = this.strawStored;
        break;
      case 'freshGrass':
        stock = this.freshGrassStored;
        break;
      case 'chickenFeed':
        stock = this.chickenFeedBags;
        break;
      case 'fishFeed':
        stock = this.fishFeedBags;
        break;
      case 'specialFishFeed':
        stock = this.specialFishFeedBags;
        break;
      case 'flour':
        stock = this.flourStored;
        break;
      case 'bread':
        stock = this.breadStored;
        break;
      case 'cheese':
        stock = this.cheeseStored;
        break;
      case 'pangasius': {
        const reserved = this.getReservedSeafoodFish().pangasius;
        stock = Math.max(0, this.pangasiusStored - reserved);
        if (stock === 0 && this.pangasiusStored > 0) {
          this.audio.playWarn();
          this.spawnFloatingText(
            this.market.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
            'Cá Tra đang được khóa cho Hợp đồng Thủy sản!',
            'warn',
          );
          return false;
        }
        break;
      }
      case 'carp': {
        const reserved = this.getReservedSeafoodFish().carp;
        stock = Math.max(0, this.carpStored - reserved);
        if (stock === 0 && this.carpStored > 0) {
          this.audio.playWarn();
          this.spawnFloatingText(
            this.market.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
            'Cá Chép đang được khóa cho Hợp đồng Thủy sản!',
            'warn',
          );
          return false;
        }
        break;
      }
    }

    const actualQty = Math.min(stock, req);
    if (actualQty <= 0) return false;

    switch (item) {
      case 'wheat':
        this.wheatStored -= actualQty;
        break;
      case 'corn':
        this.cornStored -= actualQty;
        break;
      case 'carrot':
      case 'tomato':
      case 'potato':
        this.setStoredCropCount(item, this.getStoredCropCount(item) - actualQty);
        break;
      case 'eggs':
        this.eggsStored -= actualQty;
        break;
      case 'milk':
        this.milkStored -= actualQty;
        break;
      case 'straw':
        this.strawStored -= actualQty;
        break;
      case 'freshGrass':
        this.freshGrassStored -= actualQty;
        break;
      case 'chickenFeed':
        this.chickenFeedBags -= actualQty;
        break;
      case 'fishFeed':
        this.fishFeedBags -= actualQty;
        break;
      case 'specialFishFeed':
        this.specialFishFeedBags -= actualQty;
        break;
      case 'flour':
        this.flourStored -= actualQty;
        break;
      case 'bread':
        this.breadStored -= actualQty;
        break;
      case 'cheese':
        this.cheeseStored -= actualQty;
        break;
      case 'pangasius':
        this.pangasiusStored -= actualQty;
        break;
      case 'carp':
        this.carpStored -= actualQty;
        break;
    }

    this.marketEconomy.recordSale(item, actualQty);
    const salesUnit = this.findActiveSalesUnit('retail_sales');
    const saleMultiplier = this.getSalesPriceMultiplier(salesUnit);
    const totalGold = Math.round(actualQty * unitPrice * saleMultiplier);
    this.recordSalesTransaction(salesUnit, totalGold);
    this.gold += totalGold;
    this.recordFinance(
      'income',
      'market_retail',
      'Bán lẻ Chợ Quê',
      totalGold,
      `Bán ${actualQty} ${label} (${unitPrice}V/đv)`,
    );
    this.market.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.market.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
      `+${totalGold}V (${actualQty} ${label})`,
      'gold',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    return true;
  }

  public findPlotById(id: string | null): FarmPlot | null {
    if (!id) return null;
    return this.plots.find((p) => p.id === id) ?? null;
  }

  public findRowPlotsForPlot(plot: FarmPlot): FarmPlot[] {
    return this.plots
      .filter((p) => !p.locked && Math.abs(p.position.z - plot.position.z) < 0.6)
      .sort(
        (a, b) =>
          Math.abs(a.position.x - plot.position.x) - Math.abs(b.position.x - plot.position.x),
      )
      .slice(0, 3);
  }

  public findPenById(id: string | null): LivestockPen | null {
    if (!id) return null;
    return this.pens.find((p) => p.id === id) ?? null;
  }

  public findFishPondById(id: string | null): FishPond | null {
    if (!id) return null;
    return this.fishPonds.find((p) => p.id === id) ?? null;
  }

  public findProcessorById(id: string | null): ProcessingPlant | null {
    if (!id) return null;
    return this.processors.find((p) => p.id === id) ?? null;
  }

  public hasProcessingInputs(recipeId: ProcessingRecipeId): boolean {
    const req = PROCESSING_RECIPES[recipeId].inputs;
    return (
      this.wheatStored >= req.wheat &&
      this.flourStored >= req.flour &&
      this.eggsStored >= req.eggs &&
      this.milkStored >= req.milk
    );
  }

  public consumeProcessingInputs(recipeId: ProcessingRecipeId): boolean {
    if (!this.hasProcessingInputs(recipeId)) return false;
    const req = PROCESSING_RECIPES[recipeId].inputs;
    this.wheatStored -= req.wheat;
    this.flourStored -= req.flour;
    this.eggsStored -= req.eggs;
    this.milkStored -= req.milk;
    this.skipSaveOnUnload = false;
    this.emitResources();
    return true;
  }

  public depositProcessedProduct(recipeId: ProcessingRecipeId, amount: number): void {
    let gainedXp = 0;
    if (recipeId === 'flour') {
      this.flourStored += amount;
      gainedXp = amount * BARN_EXP_VALUES.flour;
    } else if (recipeId === 'bread') {
      this.breadStored += amount;
      gainedXp = amount * BARN_EXP_VALUES.bread;
    } else if (recipeId === 'cheese') {
      this.cheeseStored += amount;
      gainedXp = amount * BARN_EXP_VALUES.cheese;
    }
    this.grantFarmXp(
      gainedXp,
      this.barn.group.position.clone().add(new THREE.Vector3(0, 5.4, 0)),
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public hasLivestockFeed(penType: PenType): boolean {
    if (penType === 'chicken_coop') {
      return this.wheatStored > 0 || this.cornStored > 0;
    }
    return this.strawStored > 0 || this.freshGrassStored > 0;
  }

  public consumeLivestockFeed(penType: PenType): 'wheat' | 'corn' | 'straw' | 'freshGrass' | null {
    let kind: 'wheat' | 'corn' | 'straw' | 'freshGrass' | null = null;
    if (penType === 'chicken_coop') {
      if (this.cornStored >= this.wheatStored && this.cornStored > 0) {
        this.cornStored -= 1;
        kind = 'corn';
      } else if (this.wheatStored > 0) {
        this.wheatStored -= 1;
        kind = 'wheat';
      } else if (this.cornStored > 0) {
        this.cornStored -= 1;
        kind = 'corn';
      } else {
        return null;
      }
    } else {
      if (this.strawStored > 0) {
        this.strawStored -= 1;
        kind = 'straw';
      } else if (this.freshGrassStored > 0) {
        this.freshGrassStored -= 1;
        kind = 'freshGrass';
      } else {
        return null;
      }
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    return kind;
  }

  public refundLivestockFeedKind(
    kind: 'wheat' | 'corn' | 'straw' | 'freshGrass',
    amount = 1,
  ): void {
    const qty = Math.max(1, Math.floor(amount));
    if (kind === 'wheat') this.wheatStored += qty;
    else if (kind === 'corn') this.cornStored += qty;
    else if (kind === 'straw') this.strawStored += qty;
    else this.freshGrassStored += qty;
    this.emitResources();
  }

  public getPastureGatherPoint(): THREE.Vector3 {
    const px = PASTURE_ZONE.x + (Math.random() - 0.5) * (PASTURE_ZONE.width - 4.0);
    const pz = PASTURE_ZONE.z + (Math.random() - 0.5) * (PASTURE_ZONE.depth - 2.6);
    return new THREE.Vector3(px, 0, pz);
  }

  public depositFreshGrass(amount: number): void {
    const add = Math.max(0, Math.floor(amount));
    if (add <= 0) return;
    this.freshGrassStored += add;
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public hasFishFeed(): boolean {
    return this.specialFishFeedBags > 0 || this.fishFeedBags > 0;
  }

  public consumeFishFeed(): 'special' | 'standard' | null {
    let feedKind: 'special' | 'standard' | null = null;
    if (this.specialFishFeedBags > 0) {
      this.specialFishFeedBags -= 1;
      feedKind = 'special';
    } else if (this.fishFeedBags > 0) {
      this.fishFeedBags -= 1;
      feedKind = 'standard';
    } else {
      return null;
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    return feedKind;
  }

  public refundFishFeed(amount = 1, feedKind: 'special' | 'standard' = 'standard'): void {
    const qty = Math.max(1, amount);
    if (feedKind === 'special') this.specialFishFeedBags += qty;
    else this.fishFeedBags += qty;
    this.emitResources();
  }

  public getAvailableFishFryCapacity(): { totalCapacity: number; cleanEmptyPonds: number } {
    let rawSum = 0;
    let cleanEmptyPonds = 0;
    for (const pond of this.fishPonds) {
      if (
        pond.status !== 'locked' &&
        pond.isDug &&
        !pond.progressionLocked &&
        !pond.waterDirty &&
        pond.pondStage === 'ready_to_stock' &&
        pond.fishCount === 0 &&
        !this.isPondQueuedForFishManager(pond.id)
      ) {
        rawSum += pond.getMaxFish();
        cleanEmptyPonds += 1;
      }
    }
    const pending = this.serviceTruck.getPendingTotals();
    const inTransit = (pending.pangasiusFry ?? 0) + (pending.carpFry ?? 0);
    return {
      totalCapacity: Math.max(0, rawSum - inTransit),
      cleanEmptyPonds,
    };
  }

  private stockFryIntoCleanEmptyPonds(
    species: FishSpecies,
    quantity: number,
  ): { stocked: number; unplaced: number; pondLabels: string[] } {
    let remaining = Math.max(0, Math.floor(quantity));
    let stocked = 0;
    const pondLabels: string[] = [];
    if (remaining <= 0) return { stocked: 0, unplaced: 0, pondLabels };

    const candidates = this.fishPonds
      .filter(
        (p) =>
          p.status !== 'locked' &&
          p.isDug &&
          !p.progressionLocked &&
          !p.waterDirty &&
          p.pondStage === 'ready_to_stock' &&
          p.fishCount === 0 &&
          !this.isPondQueuedForFishManager(p.id),
      )
      .sort((a, b) => (a.species === species ? 0 : 1) - (b.species === species ? 0 : 1));

    for (const pond of candidates) {
      if (remaining <= 0) break;
      const room = pond.getMaxFish() - pond.fishCount;
      if (room <= 0) continue;
      pond.setSpecies(species);
      const added = pond.stockFish(species, Math.min(remaining, room));
      if (added > 0) {
        stocked += added;
        remaining -= added;
        pondLabels.push(pond.label);
      }
    }
    return { stocked, unplaced: remaining, pondLabels };
  }

  public stockFishPondFromBarn(
    pond: FishPond,
    maxQty: number,
  ): { species: FishSpecies; count: number; fromBarn: number; bought: number } {
    const species = pond.species;
    const room = Math.max(0, Math.min(maxQty, pond.getMaxFish() - pond.fishCount));
    if (room <= 0 || pond.waterDirty || !pond.isDug || pond.progressionLocked) {
      return { species, count: 0, fromBarn: 0, bought: 0 };
    }
    const cfg = FISH_CONFIG[species];
    const affordable = Math.min(room, Math.floor(this.gold / cfg.fryCost));
    if (affordable <= 0) {
      return { species, count: 0, fromBarn: 0, bought: 0 };
    }
    const cost = affordable * cfg.fryCost;
    if (cost > 0) {
      this.gold -= cost;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua cá giống',
        cost,
        `+${affordable} ${cfg.label} giống (${pond.label})`,
      );
      this.emitFinance();
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    return { species, count: affordable, fromBarn: 0, bought: affordable };
  }

  public refundFishFry(species: FishSpecies, qty: number): void {
    const safeQty = Math.max(0, Math.floor(qty));
    if (safeQty <= 0) return;
    const refundGold = FISH_CONFIG[species].fryCost * safeQty;
    if (refundGold > 0) {
      this.gold += refundGold;
      this.recordFinance(
        'income',
        'market_retail',
        'Hoàn tiền cá giống',
        refundGold,
        `Hoàn ${safeQty} ${FISH_CONFIG[species].label} giống không thể thả ao`,
      );
      this.emitFinance();
    }
    this.emitResources();
  }

  public cleanFishPondManual(pondId: string): boolean {
    const pond = this.findFishPondById(pondId);
    if (!pond || !pond.cleanPond()) return false;
    this.skipSaveOnUnload = false;
    this.audio.playPlant();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `Đã vệ sinh ${pond.label} — Nước trong sạch!`,
      'water',
    );
    this.emitResources();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public depositFish(species: FishSpecies, amount: number): void {
    const qty = Math.max(0, Math.floor(amount));
    if (qty <= 0) return;
    if (species === 'pangasius') {
      this.pangasiusStored += qty;
    } else {
      this.carpStored += qty;
    }
    this.grantFarmXp(
      qty * FISH_EXP_PER_FISH,
      this.barn.group.position.clone().add(new THREE.Vector3(0, 5.4, 0)),
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public isFishBoatLoadingAtPier(): boolean {
    return this.isFishBoatAvailable() && this.fishBoat.state === 'LOADING_FISH';
  }

  public treatFishPond(pond: FishPond): boolean {
    if (!pond.hasDisease) return false;
    if (this.fishMedicineBottles <= 0) {
      const buyer = this.farmers.find(
        (f) => f.profession === 'buyer' && !f.isOnStrike && !f.isDismissing(),
      );
      if (!buyer) return false;
      const baseBuyerCost = getBuyerProcurementPrice(SUPPLY_PRICES.fishMedicine, buyer.level);
      const unitCost = this.unlockedTechs.has('bio_immunity')
        ? Math.round(baseBuyerCost * 0.5)
        : baseBuyerCost;
      if (this.gold < unitCost) return false;
      this.gold -= unitCost;
      this.fishMedicineBottles += 1;
      buyer.gainWorkXp(1, this);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Thu mua thuốc chữa bệnh cá',
        unitCost,
        `Nhân viên Thu mua đặt 1 lọ thuốc cá (${unitCost}V)`,
      );
    }
    this.fishMedicineBottles -= 1;
    pond.treatDisease();
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public getFishBoatNeededSpecies(): { pangasius: number; carp: number } {
    return this.fishBoat.getStillNeeded();
  }

  public getAquaculturePierPoint(): THREE.Vector3 {
    return new THREE.Vector3(AQUACULTURE_PIER.farmerPointX, 0, AQUACULTURE_PIER.farmerPointZ);
  }

  public getMaturePondFishTotals(): { pangasius: number; carp: number } {
    let pangasius = 0;
    let carp = 0;
    for (const pond of this.fishPonds) {
      if (pond.isDug && pond.readyToHarvest && pond.fishCount > 0) {
        if (pond.species === 'carp') carp += pond.fishCount;
        else pangasius += pond.fishCount;
      }
    }
    return { pangasius, carp };
  }

  public hasActivePondHarvesters(needed: { pangasius: number; carp: number }): boolean {
    const wantAll = needed.pangasius <= 0 && needed.carp <= 0;
    for (const f of this.farmers) {
      if (f.isOnStrike || f.isDismissing()) continue;
      if (
        f.taskState === 'harvestingPond' ||
        f.taskState === 'movingToHarvestPond' ||
        f.taskState === 'deliveringFishToBarn' ||
        f.taskState === 'deliveringFishToBoat'
      ) {
        return true;
      }
      if (f.assignedFishPondId && f.taskState !== 'resting' && f.taskState !== 'movingToRest') {
        const pond = this.findFishPondById(f.assignedFishPondId);
        if (
          pond &&
          pond.readyToHarvest &&
          pond.fishCount > 0 &&
          (wantAll || (pond.species === 'pangasius' ? needed.pangasius > 0 : needed.carp > 0))
        ) {
          return true;
        }
      }
    }
    return false;
  }

  private wakePondHarvestersForBoat(needPangasius: number, needCarp: number): number {
    const wantAll = needPangasius <= 0 && needCarp <= 0;
    let woken = 0;
    for (const pond of this.fishPonds) {
      if (!pond.isDug || !pond.readyToHarvest || pond.fishCount <= 0) continue;
      const matches = wantAll || (pond.species === 'pangasius' ? needPangasius > 0 : needCarp > 0);
      if (!matches || !pond.assignedFarmerId) continue;
      const worker = this.farmers.find((f) => f.id === pond.assignedFarmerId);
      if (
        worker &&
        !worker.isOnStrike &&
        !worker.isDismissing() &&
        (worker.taskState === 'waitingFishPond' || worker.taskState === 'idle')
      ) {
        worker.assignToFishPond(pond, this);
        woken++;
      }
    }
    return woken;
  }

  public deliverFishToFishBoat(
    species: FishSpecies,
    count: number,
    _pondId: string,
    _stockedCount: number,
    _survivalPct: number,
  ): void {
    const qty = Math.max(0, Math.floor(count));
    if (qty <= 0) return;
    const loaded =
      this.fishBoat.state === 'LOADING_FISH' ? this.fishBoat.loadFish(species, qty) : 0;
    const leftover = Math.max(0, qty - loaded);
    if (loaded > 0) {
      this.grantFarmXp(
        loaded * FISH_EXP_PER_FISH,
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
      );
      this.audio.playHarvest();
    }
    if (leftover > 0) {
      this.depositFish(species, leftover);
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFishBoat();
  }

  public onFishBoatArrivedAtPlant(boat: FishBoat): void {
    let totalGold = 0;
    let totalBonusGold = 0;
    let deliverySalesUnit: Farmer | null = null;
    const soldNotes: string[] = [];
    const totalBatchFish = boat.getTotalCargo();

    // Prioritize boat's assigned contract first, then other eligible seafood contracts
    const orderedContracts = [...this.supermarketContracts]
      .filter((c) => !c.completed && c.targetArea === 'seafood_plant')
      .sort((a, b) => {
        if (a.id === boat.assignedContractId) return -1;
        if (b.id === boat.assignedContractId) return 1;
        return (b.acceptedBySales ? 1 : 0) - (a.acceptedBySales ? 1 : 0);
      });

    for (const contract of orderedContracts) {
      const salesUnit = contract.acceptedBySalesId
        ? this.farmers.find((f) => f.id === contract.acceptedBySalesId) ?? null
        : this.farmers.find(
            (f) => f.profession === 'wholesale_sales' && !f.isOnStrike && !f.isDismissing(),
          ) ?? null;
      const levelBonus = 1 + Math.max(0, (salesUnit?.level ?? 1) - 1) * 0.05;
      const saleMultiplier = this.getSalesPriceMultiplier(salesUnit);

      for (const req of contract.requirements) {
        const needed = Math.max(0, req.required - req.delivered);
        if (needed <= 0) continue;
        const onBoat = req.item === 'carp' ? boat.cargoCarp : boat.cargoPangasius;
        const take = Math.min(needed, onBoat);
        if (take <= 0) continue;

        if (req.item === 'carp') boat.cargoCarp -= take;
        else boat.cargoPangasius -= take;

        deliverySalesUnit ??= salesUnit;
        req.delivered += take;
        const species = req.item as FishSpecies;
        this.marketEconomy.recordSale(species, take);
        const unitPrice = this.getSeafoodWholesalePrice(species);
        const techContractMult = this.unlockedTechs.has('mech_exec_training') ? 1.05 : 1;
        const itemGold = Math.round(take * unitPrice * saleMultiplier * techContractMult);
        totalGold += itemGold;
        contract.deliveredValueGold = (contract.deliveredValueGold ?? 0) + itemGold;
      }

      if (contract.requirements.every((r) => r.delivered >= r.required)) {
        contract.completed = true;
        contract.vipPriority = false;
        if (salesUnit && salesUnit.salesActiveContractId === contract.id) {
          salesUnit.salesActiveContractId = null;
        }
        const salesVipFactor = salesUnit?.salesLevel === 5 ? 1.1 : 1;
        const farmVipFactor = contract.isVip ? 1 + getVipLevelBonusRate(this.getFarmLevel()) : 1;
        const techContractMult = this.unlockedTechs.has('mech_exec_training') ? 1.05 : 1;
        const largeLotBonus =
          contract.largeLotBonusRate
            ? Math.round((contract.deliveredValueGold ?? 0) * contract.largeLotBonusRate)
            : 0;
        const contractBonus =
          Math.round(
            contract.bonusGold * salesVipFactor * farmVipFactor * levelBonus * techContractMult,
          ) + Math.round(largeLotBonus * levelBonus * techContractMult);
        totalBonusGold += contractBonus;
        this.recordFinance(
          'income',
          'supermarket_wholesale',
          'Bán sỉ Nhà Máy Thủy Sản (Đường thủy)',
          contractBonus,
          largeLotBonus > 0
            ? `Thưởng hoàn thành ${contract.code} (+15% lô lớn: +${largeLotBonus}V)`
            : `Thưởng hoàn thành ${contract.code} (${contract.title})`,
        );
      }
    }

    // Any remaining live fish aboard is sold at the configured plant price.
    let surplusGold = 0;
    for (const sp of ['pangasius', 'carp'] as FishSpecies[]) {
      const qty = sp === 'carp' ? boat.cargoCarp : boat.cargoPangasius;
      if (qty <= 0) continue;
      if (sp === 'carp') boat.cargoCarp = 0;
      else boat.cargoPangasius = 0;
      this.marketEconomy.recordSale(sp, qty);
      const salesUnit =
        deliverySalesUnit ?? this.findActiveSalesUnit('wholesale_sales');
      deliverySalesUnit ??= salesUnit;
      surplusGold += Math.round(
        qty * this.getSeafoodWholesalePrice(sp) * this.getSalesPriceMultiplier(salesUnit),
      );
      soldNotes.push(`${qty} ${FISH_CONFIG[sp].label}`);
    }
    if (surplusGold > 0 && totalBatchFish >= SEAFOOD_LARGE_LOT_MIN_QTY) {
      surplusGold = Math.round(surplusGold * (1 + SEAFOOD_LARGE_LOT_BONUS));
    }
    totalGold += surplusGold;

    if (totalGold + totalBonusGold > 0) {
      if (!deliverySalesUnit) {
        deliverySalesUnit =
          this.farmers.find(
            (f) => f.profession === 'wholesale_sales' && !f.isOnStrike && !f.isDismissing(),
          ) ?? null;
      }
      this.recordSalesTransaction(deliverySalesUnit, totalGold + totalBonusGold);
    }

    if (totalGold > 0) {
      this.gold += totalGold;
      this.recordFinance(
        'income',
        'supermarket_wholesale',
        'Bán sỉ Nhà Máy Thủy Sản (Đường thủy)',
        totalGold,
        soldNotes.length > 0
          ? `Tàu xuất bến giao ${soldNotes.join(', ')}`
          : 'Tàu Chở Cá giao hợp đồng Thủy Sản',
      );
    }
    if (totalBonusGold > 0) {
      this.gold += totalBonusGold;
      this.settleUnpaidMealCost();
    }

    if (totalGold + totalBonusGold > 0) {
      this.seafoodPlant.triggerPulse();
      this.audio.playCoin();
      this.spawnFloatingText(
        this.seafoodPlant.group.position.clone().add(new THREE.Vector3(0, 5.5, 0)),
        `⛵ Tàu cập cảng Thủy Sản +${totalGold + totalBonusGold}V!`,
        'water',
      );
      this.skipSaveOnUnload = false;
      this.emitResources();
      this.emitFinance();
      this.emitContracts();
      this.emitExpansion();
    }
    this.emitFishBoat();
  }

  public dispatchFishBoatManual(): boolean {
    if (this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `Tàu Chở Cá mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    if (!this.isFishBoatAvailable()) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        'Hãy thuê hoặc mua Tàu Chở Cá tại Bến Cảng Thủy Sản!',
        'warn',
      );
      return false;
    }
    if (this.fishBoat.state !== 'MOORED') {
      this.focusFishBoat();
      this.audio.playWarn();
      this.spawnFloatingText(
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        'Tàu Chở Cá đang thực hiện chuyến vận chuyển!',
        'water',
      );
      return false;
    }

    const activeContract =
      this.supermarketContracts
        .filter((c) => !c.completed && c.targetArea === 'seafood_plant')
        .sort((a, b) => (b.acceptedBySales ? 1 : 0) - (a.acceptedBySales ? 1 : 0))[0] ?? null;

    const mature = this.getMaturePondFishTotals();
    const totalAvail =
      mature.pangasius + mature.carp + this.pangasiusStored + this.carpStored;
    if (totalAvail <= 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        'Chưa có cá trưởng thành trong ao hoặc cá trong Nhà Kho để xuất tàu!',
        'warn',
      );
      return false;
    }

    let needP = 0;
    let needC = 0;
    if (activeContract) {
      for (const req of activeContract.requirements) {
        const rem = Math.max(0, req.required - req.delivered);
        if (req.item === 'pangasius') needP += rem;
        else if (req.item === 'carp') needC += rem;
      }
    } else {
      needP = mature.pangasius + this.pangasiusStored;
      needC = mature.carp + this.carpStored;
    }

    const cap = this.fishBoat.capacity;
    needP = Math.min(cap, Math.max(0, needP));
    needC = Math.min(cap - needP, Math.max(0, needC));

    const preloadP = Math.min(needP, this.pangasiusStored);
    if (preloadP > 0) this.pangasiusStored -= preloadP;
    const preloadC = Math.min(needC, this.carpStored);
    if (preloadC > 0) this.carpStored -= preloadC;

    this.fishBoat.dispatchForHarvest(
      this.navGrid,
      activeContract?.id ?? null,
      needP,
      needC,
      preloadP,
      preloadC,
    );
    this.wakePondHarvestersForBoat(Math.max(0, needP - preloadP), Math.max(0, needC - preloadC));
    this.skipSaveOnUnload = false;
    this.audio.playCommand();
    this.spawnFloatingText(
      this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
      activeContract
        ? `⛵ Xuất Tàu Chở Cá giao ${activeContract.code}!`
        : '⛵ Tàu Chở Cá đang cập Bến Xuất Cá Vùng Nuôi!',
      'water',
    );
    this.emitResources();
    this.emitFishBoat();
    return true;
  }

  public acquireFishBoat(mode: 'rent' | 'buy'): boolean {
    if (this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL || this.isFishBoatAvailable()) return false;
    const rawCost =
      mode === 'rent'
        ? Math.round(FISH_BOAT_RENT_DAILY * this.getMotorVehicleRentMultiplier('fish_boat'))
        : FISH_BOAT_BUY_PRICE;
    const cost = Math.round(rawCost * (mode === 'rent' ? 1 - this.getActiveAccountantDiscount() : 1));
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `Cần ${cost.toLocaleString()} Vàng để ${mode === 'rent' ? 'thuê' : 'mua'} tàu!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    this.fishBoatRented = mode === 'rent';
    this.fishBoatOwned = mode === 'buy';
    this.fishBoatFreeRentalThroughDay = 0;
    this.fishBoat.group.visible = true;
    this.recordFinance(
      'expense',
      mode === 'rent' ? 'vehicle_rent' : 'supplies_livestock',
      mode === 'rent' ? 'Thuê tàu chở cá' : 'Mua tàu chở cá',
      cost,
      `${mode === 'rent' ? 'Thuê' : 'Mua'} Tàu Chở Cá sức chứa ${this.fishBoat.capacity} con${mode === 'rent' ? ` (${FISH_BOAT_RENT_DAILY}V/ngày)` : ''}`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    this.emitFinance();
    this.emitFishBoat();
    return true;
  }

  public returnRentedFishBoat(): boolean {
    if (!this.fishBoatRented || this.fishBoat.state !== 'MOORED' || this.fishBoat.getTotalCargo() > 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        'Chỉ trả tàu thuê khi tàu neo bến và khoang đã trống.',
        'warn',
      );
      return false;
    }
    this.fishBoatRented = false;
    this.fishBoatFreeRentalThroughDay = 0;
    this.fishBoat.group.visible = this.fishBoatOwned;
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    this.emitFishBoat();
    return true;
  }

  public depositOrganicFertilizer(amount: number): void {
    this.fertilizerBags += amount;
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public depositLivestockProduct(penType: PenType, amount: number): void {
    if (penType === 'chicken_coop') {
      this.eggsStored += amount;
      this.grantFarmXp(
        amount * BARN_EXP_VALUES.eggs,
        this.barn.group.position.clone().add(new THREE.Vector3(0, 5.4, 0)),
      );
    } else {
      this.milkStored += amount;
      this.grantFarmXp(
        amount * BARN_EXP_VALUES.milk,
        this.barn.group.position.clone().add(new THREE.Vector3(0, 5.4, 0)),
      );
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public findNearestFreeVehicle(fromPos: THREE.Vector3): Vehicle | null {
    let bestWheelbarrow: Vehicle | null = null;
    let bestWheelbarrowDist = Infinity;
    let bestFallback: Vehicle | null = null;
    let bestFallbackDist = Infinity;
    for (const v of this.vehicles) {
      if (v.driverId === null && !v.impounded && v.type !== 'truck' && v.type !== 'motorbike') {
        const d = v.group.position.distanceToSquared(fromPos);
        if (v.type === 'wheelbarrow') {
          if (d < bestWheelbarrowDist) {
            bestWheelbarrowDist = d;
            bestWheelbarrow = v;
          }
        } else if (d < bestFallbackDist) {
          bestFallbackDist = d;
          bestFallback = v;
        }
      }
    }
    return bestWheelbarrow ?? bestFallback;
  }

  public isMotorbikeReserved(bikeId: string, excludeUnitId?: string): boolean {
    if (
      this.boss.id !== excludeUnitId &&
      (this.boss.attachedMotorbike?.id === bikeId || this.boss.reservedMotorbike?.id === bikeId)
    ) {
      return true;
    }
    for (const f of this.farmers) {
      if (f.id === excludeUnitId) continue;
      if (f.attachedVehicle?.id === bikeId || f.reservedMotorbike?.id === bikeId) {
        return true;
      }
    }
    return false;
  }

  public findFreeMotorbike(fromPos: THREE.Vector3): Motorbike | null {
    let best: Motorbike | null = null;
    let bestDist = Infinity;
    for (const v of this.vehicles) {
      if (
        v instanceof Motorbike &&
        !v.impounded &&
        v.driverId === null &&
        !this.isMotorbikeReserved(v.id)
      ) {
        const d = v.group.position.distanceToSquared(fromPos);
        if (d < bestDist) {
          bestDist = d;
          best = v;
        }
      }
    }
    return best;
  }

  public onBossMotorbikeStateChange(): void {
    this.emitSelection();
    this.emitResources();
    this.emitExpansion();
  }

  public findNearestFreeWheelbarrow(fromPos: THREE.Vector3): Vehicle | null {
    let best: Vehicle | null = null;
    let bestDist = Infinity;
    for (const v of this.vehicles) {
      if (v.type === 'wheelbarrow' && v.driverId === null && !v.impounded) {
        const d = v.group.position.distanceToSquared(fromPos);
        if (d < bestDist) {
          bestDist = d;
          best = v;
        }
      }
    }
    return best;
  }

  public findNearestFreeTillerOrTractor(fromPos: THREE.Vector3): Vehicle | null {
    let bestTiller: Vehicle | null = null;
    let bestTillerDist = Infinity;
    let bestTractor: Vehicle | null = null;
    let bestTractorDist = Infinity;
    for (const v of this.vehicles) {
      if (v.driverId !== null || v.impounded) continue;
      const d = v.group.position.distanceToSquared(fromPos);
      if (v.type === 'tiller' && d < bestTillerDist) {
        bestTillerDist = d;
        bestTiller = v;
      } else if (v.type === 'tractor' && d < bestTractorDist) {
        bestTractorDist = d;
        bestTractor = v;
      }
    }
    return bestTiller ?? bestTractor;
  }

  public findNearestEmptyPlot(fromPos: THREE.Vector3, excludePlotId?: string): FarmPlot | null {
    let best: FarmPlot | null = null;
    let bestDist = Infinity;
    for (const plot of this.plots) {
      if (plot.locked || plot.id === excludePlotId) continue;
      if (
        (plot.state === 'UNPLOWED' || plot.state === 'PLOWED') &&
        !plot.reservedBy &&
        !plot.assignedFarmerId
      ) {
        const d = plot.position.distanceToSquared(fromPos);
        if (d < bestDist) {
          bestDist = d;
          best = plot;
        }
      }
    }
    return best;
  }

  public findNearestRipePlot(fromPos: THREE.Vector3, excludePlotId?: string): FarmPlot | null {
    let best: FarmPlot | null = null;
    let bestDist = Infinity;
    for (const plot of this.plots) {
      if (plot.locked || plot.id === excludePlotId) continue;
      if (plot.state === 'ripe' && !plot.reservedBy) {
        const d = plot.position.distanceToSquared(fromPos);
        if (d < bestDist) {
          bestDist = d;
          best = plot;
        }
      }
    }
    return best;
  }

  public getBarn(): Building {
    return this.barn;
  }

  public getOffice(): Building {
    return this.office;
  }

  public getCanteen(): Building {
    return this.canteen;
  }

  public getFishWarehouse(): Building {
    return this.fishWarehouse;
  }

  public getFishRestArea(): RestArea {
    return this.fishRestArea;
  }

  public getMarket(): Building {
    return this.market;
  }

  public getLaborCenter(): Building {
    return this.laborCenter;
  }

  public getAgriCenter(): Building {
    return this.agriCenter;
  }

  public getTransportCompany(): Building {
    return this.transportCompany;
  }

  public getSupermarket(): Building {
    return this.supermarket;
  }

  public getSeafoodPlant(): Building {
    return this.seafoodPlant;
  }

  public getBuyerToolShortages(): {
    wateringCans: number;
    pondCleanTools: number;
    wheelbarrows: number;
    tillers: number;
    totalCost: number;
  } {
    const farmerCount = this.farmers.filter((f) => f.profession === 'farmer').length;
    const desiredCans = Math.min(5, Math.max(2, farmerCount));
    const pending = this.serviceTruck.getPendingTotals();
    const wateringCans = Math.max(0, desiredCans - this.wateringCansTotal - pending.wateringCans);

    const dugPonds = this.fishPonds.filter(
      (p) => p.status !== 'locked' && p.isDug && !p.progressionLocked,
    ).length;
    const desiredCleanTools =
      (this.getFarmLevel() >= FISH_POND_REQUIRED_LEVEL || dugPonds > 0) && dugPonds > 0
        ? Math.min(3, Math.max(1, dugPonds))
        : 0;
    const pondCleanTools = Math.max(
      0,
      desiredCleanTools - this.pondCleanToolsTotal - pending.pondCleanTools,
    );

    const desiredWb = Math.min(5, Math.max(1, Math.ceil(farmerCount / 2)));
    const currentWb = this.vehicles.filter((v) => v.type === 'wheelbarrow').length;
    const wheelbarrows = Math.max(0, desiredWb - currentWb);

    const unlockedPlots = this.plots.filter((p) => !p.locked).length;
    const currentTillers = this.vehicles.filter(
      (v) => v.type === 'tiller' || v.type === 'tractor',
    ).length;
    const tillers = unlockedPlots >= 6 && currentTillers < 1 ? 1 : 0;

    const buyerLevel =
      this.farmers.find(
        (farmer) => farmer.profession === 'buyer' && !farmer.isOnStrike && !farmer.isDismissing(),
      )?.level ?? 1;
    const totalCost =
      wateringCans * getBuyerProcurementPrice(SUPPLY_PRICES.wateringCan, buyerLevel) +
      pondCleanTools * getBuyerProcurementPrice(SUPPLY_PRICES.pondCleanTool, buyerLevel) +
      wheelbarrows * getBuyerProcurementPrice(SUPPLY_PRICES.wheelbarrow, buyerLevel) +
      tillers * getBuyerProcurementPrice(SUPPLY_PRICES.tiller, buyerLevel);

    return { wateringCans, pondCleanTools, wheelbarrows, tillers, totalCost };
  }

  public executeBuyerToolRestock(buyer: Farmer): { boughtItems: number; totalCost: number } {
    const budget = Math.max(0, this.gold - 150);
    if (budget <= 0) return { boughtItems: 0, totalCost: 0 };

    const shortages = this.getBuyerToolShortages();
    let cans = shortages.wateringCans;
    let cleanTools = shortages.pondCleanTools;
    let wbs = shortages.wheelbarrows;
    let tillers = shortages.tillers;
    const canP = getBuyerProcurementPrice(SUPPLY_PRICES.wateringCan, buyer.level);
    const cleanP = getBuyerProcurementPrice(SUPPLY_PRICES.pondCleanTool, buyer.level);
    const wbP = getBuyerProcurementPrice(SUPPLY_PRICES.wheelbarrow, buyer.level);
    const tillerP = getBuyerProcurementPrice(SUPPLY_PRICES.tiller, buyer.level);

    const calc = () => cans * canP + cleanTools * cleanP + wbs * wbP + tillers * tillerP;
    while (calc() > budget) {
      if (tillers > 0) tillers--;
      else if (wbs > 0) wbs--;
      else if (cleanTools > 0) cleanTools--;
      else if (cans > 0) cans--;
      else break;
    }

    const totalCost = calc();
    const boughtItems = cans + cleanTools + wbs + tillers;
    if (boughtItems <= 0 || totalCost <= 0 || this.gold < totalCost) {
      return { boughtItems: 0, totalCost: 0 };
    }

    this.gold -= totalCost;
    this.wateringCansTotal += cans;
    this.pondCleanToolsTotal += cleanTools;
    for (let i = 0; i < wbs; i++) {
      const parkPos = this.computeNextVehicleParkSpot('wheelbarrow');
      const v = new Wheelbarrow(`vehicle-${this.nextVehicleSeq++}`, parkPos, 0.2, false, 0);
      this.vehicles.push(v);
      this.scene.add(v.group);
    }
    for (let i = 0; i < tillers; i++) {
      const parkPos = this.computeNextVehicleParkSpot('tiller');
      const v = new HandTiller(`vehicle-${this.nextVehicleSeq++}`, parkPos, 0.2, false, 0);
      this.vehicles.push(v);
      this.scene.add(v.group);
    }

    const parts: string[] = [];
    if (cans > 0) parts.push(`${cans} Bình tưới`);
    if (cleanTools > 0) parts.push(`${cleanTools} Dụng cụ VS ao`);
    if (wbs > 0) parts.push(`${wbs} Xe cút kít`);
    if (tillers > 0) parts.push(`${tillers} Máy xới`);

    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Thu mua công cụ (NV Thu Mua)',
      totalCost,
      `${buyer.name} mua bổ sung ${parts.join(', ')} (-${Math.round(getBuyerDiscountRate(buyer.level) * 100)}%)`,
    );
    this.audio.playCoin();
    this.spawnFloatingText(
      this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
      `Thu mua bổ sung: ${parts.join(', ')} (-${totalCost}V)`,
      'seed',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitExpansion();
    return { boughtItems, totalCost };
  }

  public getActiveBuyerProposal(): BuyerDailyProposal | null {
    if (!this.buyerProposal) return null;
    return {
      ...this.buyerProposal,
      items: this.buyerProposal.items.map((i) => ({ ...i })),
    };
  }

  public inspectBuyerSupplies(): boolean {
    const buyer = this.farmers.find(
      (f) => f.profession === 'buyer' && !f.isOnStrike && !f.isDismissing(),
    );
    if (!buyer || this.getFarmLevel() < 4) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.office.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Cần Nhân viên Thu Mua đang hoạt động và Trang trại Lv.4 để kiểm tra vật tư!',
        'warn',
      );
      return false;
    }
    if (this.buyerProposal && this.buyerProposal.status !== 'pending') {
      this.audio.playWarn();
      return false;
    }
    this.generateDailyBuyerProposal();
    this.skipSaveOnUnload = false;
    this.emitResources();
    return this.buyerProposal !== null;
  }

  public updateBuyerProposalQuantity(
    proposalId: string,
    key: BuyerSupplyKey,
    quantity: number,
  ): boolean {
    const proposal = this.buyerProposal;
    if (!proposal || proposal.id !== proposalId || proposal.status !== 'pending') return false;
    const item = proposal.items.find((candidate) => candidate.key === key);
    if (!item || !Number.isFinite(quantity)) return false;
    const requestedQty = Math.max(0, Math.floor(quantity));
    item.buyQty =
      key === 'fishMedicineBottles'
        ? Math.min(
            requestedQty,
            Math.max(
              0,
              50 -
                this.fishMedicineBottles -
                this.serviceTruck.getPendingTotals().fishMedicineBottles,
            ),
          )
        : requestedQty;
    item.totalCost = item.buyQty * item.unitPriceWholesale;
    proposal.totalOriginalCost = proposal.items.reduce(
      (total, proposalItem) => total + proposalItem.buyQty * proposalItem.unitPriceOriginal,
      0,
    );
    proposal.totalWholesaleCost = proposal.items.reduce(
      (total, proposalItem) => total + proposalItem.totalCost,
      0,
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    return true;
  }

  private generateDailyBuyerProposal(): void {
    const buyer = this.farmers.find(
      (f) => f.profession === 'buyer' && !f.isOnStrike && !f.isDismissing(),
    );
    if (!buyer || this.getFarmLevel() < 4) return;

    const activePlots = this.plots.filter(
      (p) =>
        !p.locked &&
        (p.assignedFarmerId !== null || p.state === 'growing' || p.state === 'ripe'),
    );
    const unlockedLotIds = new Set(
      this.livestockLots.filter((l) => l.status !== 'locked').map((l) => l.id),
    );
    const activePens = this.pens.filter(
      (p) => unlockedLotIds.has(p.lotId) && !p.progressionLocked && !p.bankLocked && p.animalCount > 0,
    );
    const activeFishPonds = this.fishPonds.filter(
      (p) => p.status !== 'locked' && p.isDug && !p.progressionLocked && p.fishCount > 0,
    );
    const pending = this.serviceTruck.getPendingTotals();

    const reqSeedByCrop: Record<CropType, number> = {
      wheat: 0,
      corn: 0,
      carrot: 0,
      tomato: 0,
      potato: 0,
    };
    const cropCounts: Record<CropType, number> = {
      wheat: 0,
      corn: 0,
      carrot: 0,
      tomato: 0,
      potato: 0,
    };
    for (const plot of activePlots) {
      const targetCrop =
        plot.state === 'growing' || plot.state === 'ripe' ? plot.cropType : plot.assignedCropType;
      const crop =
        this.getFarmLevel() >= CROP_CONFIG[targetCrop].requiredLevel ? targetCrop : 'wheat';
      cropCounts[crop] += 1;
      reqSeedByCrop[crop] += 2;
    }

    const items: BuyerProposalItem[] = [];
    const pushItem = (
      key: BuyerSupplyKey,
      label: string,
      unit: string,
      requiredQty: number,
      inStockQty: number,
      pendingQty: number,
      unitPriceOriginal: number,
      reason: string,
    ) => {
      const buyQty = Math.max(0, requiredQty - inStockQty - pendingQty);
      const unitPriceWholesale = getBuyerProcurementPrice(unitPriceOriginal, buyer.level);
      items.push({
        key,
        label,
        unit,
        requiredQty,
        inStockQty,
        pendingQty,
        buyQty,
        unitPriceOriginal,
        unitPriceWholesale,
        totalCost: buyQty * unitPriceWholesale,
        reason,
      });
    };

    const seedSpecs: Array<{
      crop: CropType;
      key: BuyerSupplyKey;
      stock: number;
      pending: number;
    }> = [
      { crop: 'wheat', key: 'wheatSeeds', stock: this.wheatSeeds, pending: pending.wheatSeeds },
      { crop: 'corn', key: 'cornSeeds', stock: this.cornSeeds, pending: pending.cornSeeds },
      { crop: 'carrot', key: 'carrotSeeds', stock: this.carrotSeeds, pending: pending.carrotSeeds },
      { crop: 'tomato', key: 'tomatoSeeds', stock: this.tomatoSeeds, pending: pending.tomatoSeeds },
      { crop: 'potato', key: 'potatoSeeds', stock: this.potatoSeeds, pending: pending.potatoSeeds },
    ];
    for (const s of seedSpecs) {
      if (reqSeedByCrop[s.crop] <= 0) continue;
      const cfg = CROP_CONFIG[s.crop];
      pushItem(
        s.key,
        `Hạt ${cfg.label}`,
        'hạt',
        reqSeedByCrop[s.crop],
        s.stock,
        s.pending,
        cfg.seedCost,
        `${cropCounts[s.crop]} ô ${cfg.label} × 2 vụ = ${reqSeedByCrop[s.crop]} hạt`,
      );
    }

    if (activePlots.length > 0) {
      pushItem(
        'fertilizerBags',
        'Phân bón hữu cơ',
        'bao',
        activePlots.length * 6,
        this.fertilizerBags,
        pending.fertilizerBags,
        SUPPLY_PRICES.fertilizer,
        `${activePlots.length} ô đất × 3 bao × 2 vụ = ${activePlots.length * 6} bao`,
      );
    }

    const chickenPens = activePens.filter((p) => p.type === 'chicken_coop');
    const cowPens = activePens.filter((p) => p.type === 'cow_barn');
    const chickenFeedRequired = chickenPens.length * 4;
    if (chickenFeedRequired > 0) {
      pushItem(
        'chickenFeedBags',
        'Cám gà / Ngô / Lúa mì',
        'đơn vị',
        chickenFeedRequired,
        this.chickenFeedBags + this.wheatStored + this.cornStored,
        pending.chickenFeedBags,
        SUPPLY_PRICES.chickenFeed,
        `${chickenPens.length} chuồng gà / ${chickenPens.reduce((n, p) => n + p.animalCount, 0)} con × 4 chu kỳ = ${chickenFeedRequired}; tính cả ngũ cốc trong kho`,
      );
    }

    const cowFeedRequired = cowPens.length * 4;
    if (cowFeedRequired > 0) {
      pushItem(
        'strawStored',
        'Rơm khô / Cỏ tươi',
        'đơn vị',
        cowFeedRequired,
        this.strawStored + this.freshGrassStored,
        pending.strawStored,
        SUPPLY_PRICES.straw,
        `${cowPens.length} chuồng bò / ${cowPens.reduce((n, p) => n + p.animalCount, 0)} con × 4 chu kỳ = ${cowFeedRequired}; ưu tiên lượng rơm và cỏ đang có`,
      );
    }

    if (activeFishPonds.length > 0) {
      const pangasiusPonds = activeFishPonds.filter((p) => p.species === 'pangasius').length;
      const carpPonds = activeFishPonds.filter((p) => p.species === 'carp').length;
      pushItem(
        'fishFeedBags',
        'Cám nuôi cá / Thức ăn cá chuyên biệt',
        'bao',
        activeFishPonds.length * 6,
        this.fishFeedBags + this.specialFishFeedBags,
        pending.fishFeedBags + pending.specialFishFeedBags,
        SUPPLY_PRICES.fishFeed,
        `${activeFishPonds.length} ao × 6 lần cho ăn = ${activeFishPonds.length * 6} bao (${pangasiusPonds} ao Cá Tra, ${carpPonds} ao Cá Chép)`,
      );
      pushItem(
        'fishMedicineBottles',
        'Thuốc chữa bệnh cá',
        'lọ',
        1,
        this.fishMedicineBottles,
        pending.fishMedicineBottles,
        this.getFishMedicineUnitCost(false),
        'Dự phòng tối thiểu 1 lọ trong Nhà Kho Thủy Sản',
      );
    }

    const totalOriginalCost = items.reduce((s, it) => s + it.buyQty * it.unitPriceOriginal, 0);
    const totalWholesaleCost = items.reduce((s, it) => s + it.totalCost, 0);
    this.buyerProposal = {
      id: `buyer-prop-${this.nextBuyerProposalSeq++}`,
      day: this.gameDay,
      buyerId: buyer.id,
      buyerName: buyer.name,
      status: 'pending',
      items,
      totalOriginalCost,
      totalWholesaleCost,
      discountPct: Math.round(getBuyerDiscountRate(buyer.level) * 100),
      activePlotsCount: activePlots.length,
      activePensCount: activePens.length,
      activeFishPondsCount: activeFishPonds.length,
      cropCounts,
      chickenCount: chickenPens.reduce((n, p) => n + p.animalCount, 0),
      cowCount: cowPens.reduce((n, p) => n + p.animalCount, 0),
      pangasiusPondCount: activeFishPonds.filter((p) => p.species === 'pangasius').length,
      carpPondCount: activeFishPonds.filter((p) => p.species === 'carp').length,
    };

    this.audio.playSelect();
    this.spawnFloatingText(
      this.office.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
      `${buyer.name} lập Đề xuất Thu mua Ngày ${this.gameDay} (-${this.buyerProposal.discountPct}%)!`,
      'gold',
    );
  }

  public approveBuyerProposal(proposalId?: string): boolean {
    const prop = this.buyerProposal;
    if (!prop || (proposalId && prop.id !== proposalId)) return false;
    if (prop.status !== 'pending' || !prop.items.some((item) => item.buyQty > 0)) return false;
    if (this.gold < prop.totalWholesaleCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.office.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${prop.totalWholesaleCost.toLocaleString()}V để duyệt chi thu mua!`,
        'warn',
      );
      return false;
    }

    const buyer =
      this.farmers.find(
        (f) => f.id === prop.buyerId && f.profession === 'buyer' && !f.isOnStrike && !f.isDismissing(),
      ) ??
      this.farmers.find((f) => f.profession === 'buyer' && !f.isOnStrike && !f.isDismissing());

    if (!buyer) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.office.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Cần Nhân viên Thu Mua đang hoạt động để đi đặt hàng!',
        'warn',
      );
      return false;
    }

    prop.status = 'approved';
    buyer.dispatchBuyerExecuteProposal(prop.id, this);
    this.audio.playCommand();
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitInspector();
    return true;
  }

  public dismissBuyerProposal(proposalId?: string): boolean {
    if (!this.buyerProposal || (proposalId && this.buyerProposal.id !== proposalId)) {
      return false;
    }
    this.buyerProposal = null;
    this.skipSaveOnUnload = false;
    this.emitResources();
    return true;
  }

  public completeBuyerDailyProcurement(
    buyer: Farmer,
    proposalId?: string | null,
  ): { orderedItems: number; totalCost: number } {
    const prop = this.buyerProposal;
    if (!prop || (proposalId && prop.id !== proposalId)) {
      return { orderedItems: 0, totalCost: 0 };
    }
    if (this.gold < prop.totalWholesaleCost) {
      prop.status = 'pending';
      this.audio.playWarn();
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Không đủ ${prop.totalWholesaleCost.toLocaleString()}V thanh toán đơn thu mua!`,
        'warn',
      );
      this.emitResources();
      return { orderedItems: 0, totalCost: 0 };
    }

    const order: AgriSupplyOrder = {};
    let orderedItems = 0;
    for (const item of prop.items) {
      if (item.buyQty <= 0) continue;
      order[item.key] = (order[item.key] ?? 0) + item.buyQty;
      orderedItems += item.buyQty;
    }
    if (orderedItems <= 0) {
      this.buyerProposal = null;
      this.emitResources();
      return { orderedItems: 0, totalCost: 0 };
    }

    const totalCost = prop.totalWholesaleCost;
    this.gold -= totalCost;
    this.buyerProposal = null;

    this.recordFinance(
      'expense',
      'supplies_livestock',
      `Thu mua đầu ngày (-${prop.discountPct}% sỉ)`,
      totalCost,
      `${buyer.name} duyệt chi Ngày ${prop.day}: ${orderedItems} vật tư`,
    );

    this.serviceTruck.dispatchOrder(order, this.navGrid);
    this.spawnFloatingText(
      this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
      `Xe dịch vụ giao ${orderedItems} vật tư thu mua (-${totalCost}V)!`,
      'seed',
    );

    this.audio.playCoin();
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return { orderedItems, totalCost };
  }

  public getVipMarketingPoints(): THREE.Vector3[] {
    return [
      this.residentialArea.interactPoint.clone(),
      this.fineDining.interactPoint.clone(),
      this.grandHotel.interactPoint.clone(),
    ];
  }

  public isVipContractPrioritized(contractId: string | null): boolean {
    return this.supermarketContracts.some(
      (contract) =>
        contract.id === contractId &&
        contract.isVip &&
        contract.vipPriority &&
        !contract.completed,
    );
  }

  public generateVipContract(salesUnit: Farmer): void {
    const canSeafood = this.getFarmLevel() >= FISH_POND_REQUIRED_LEVEL;
    const offers: Array<{
      title: string;
      regularBonus: number;
      durationDays: 3 | 4;
      targetArea: 'residential_area' | 'fine_dining' | 'grand_hotel' | 'seafood_plant' | 'supermarket';
      requirements: Array<{ item: TruckCargoKey; required: number }>;
    }> = [
      {
        title: 'Nhà Hàng Hoàng Gia VIP',
        regularBonus: 650,
        durationDays: 3,
        targetArea: 'fine_dining',
        requirements: [
          { item: canSeafood ? 'pangasius' : 'corn', required: 16 },
          { item: 'bread', required: 14 },
          { item: 'eggs', required: 12 },
        ],
      },
      {
        title: 'Đại Tiệc Grand Hotel 5 Sao',
        regularBonus: 820,
        durationDays: 4,
        targetArea: 'grand_hotel',
        requirements: [
          { item: 'cheese', required: 12 },
          { item: 'bread', required: 16 },
          { item: 'milk', required: 14 },
        ],
      },
      {
        title: 'Đại Siêu Thị — Lô Tổng Hợp VIP',
        regularBonus: 720,
        durationDays: 3,
        targetArea: 'supermarket',
        requirements: [
          { item: 'flour', required: 12 },
          { item: 'bread', required: 12 },
          { item: 'milk', required: 10 },
          { item: 'eggs', required: 10 },
        ],
      },
      ...(canSeafood
        ? [
            {
              title: 'Lô Thủy Sản Xuất Khẩu VIP',
              regularBonus: 880,
              durationDays: 4 as const,
              targetArea: 'seafood_plant' as const,
              requirements: [
                { item: 'pangasius' as TruckCargoKey, required: 25 },
                { item: 'carp' as TruckCargoKey, required: 15 },
              ],
            },
          ]
        : [
            {
              title: 'Tiệc Cư Dân Khu Phố Mới VIP',
              regularBonus: 540,
              durationDays: 3 as const,
              targetArea: 'residential_area' as const,
              requirements: [
                { item: 'wheat' as TruckCargoKey, required: 12 },
                { item: 'eggs' as TruckCargoKey, required: 10 },
                { item: 'milk' as TruckCargoKey, required: 8 },
              ],
            },
          ]),
    ];
    const offer = offers[(this.nextContractSeq - 1) % offers.length];
    const seq = this.nextContractSeq++;
    const contract: SupermarketContract = {
      id: `contract-${seq}`,
      code: `VIP-${String(seq).padStart(2, '0')}`,
      title: offer.title,
      requirements: offer.requirements.map((requirement) => ({
        ...requirement,
        delivered: 0,
      })),
      bonusGold: offer.regularBonus * 2,
      durationDays: offer.durationDays,
      daysRemaining: offer.durationDays,
      issuedDay: this.gameDay,
      completed: false,
      isVip: true,
      vipPriority: false,
      targetArea: offer.targetArea,
    };
    this.supermarketContracts.push(contract);
    this.skipSaveOnUnload = false;
    this.emitContracts();
    this.emitInspector();
    this.spawnFloatingText(
      salesUnit.getHeadWorldPosition(),
      `Mang về ${contract.code}: ${contract.title}!`,
      'gold',
    );
  }

  public prioritizeVipContract(contractId: string): boolean {
    const contract = this.supermarketContracts.find(
      (candidate) => candidate.id === contractId && candidate.isVip && !candidate.completed,
    );
    if (!contract) return false;

    const salesUnit = this.farmers.find(
      (farmer) =>
        (contract.targetArea === 'residential_area'
          ? farmer.profession === 'retail_sales'
          : farmer.profession === 'wholesale_sales') &&
        !farmer.isOnStrike &&
        !farmer.isDismissing() &&
        !farmer.isBusyEating,
    ) ??
      this.farmers.find(
        (farmer) =>
          isSalesProfession(farmer.profession) &&
          !farmer.isOnStrike &&
          !farmer.isDismissing() &&
          !farmer.isBusyEating,
      );
    if (!salesUnit) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.barn.group.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        'Cần có Nhân viên Bán sỉ/Bán lẻ để ưu tiên Hợp đồng VIP!',
        'warn',
      );
      return false;
    }

    this.supermarketContracts.forEach((candidate) => {
      if (candidate.isVip) candidate.vipPriority = candidate.id === contract.id;
    });
    contract.acceptedBySales = true;
    contract.acceptedBySalesId = salesUnit.id;
    salesUnit.salesActiveContractId = contract.id;
    salesUnit.commandSalesStartWork(this);
    this.skipSaveOnUnload = false;
    this.audio.playCommand();
    this.emitContracts();
    this.emitResources();
    this.emitInspector();
    return true;
  }

  public getGold(): number {
    return this.gold;
  }

  public getReserveLimits(): ReserveLimits {
    return { ...this.reserveLimits };
  }

  public setReserveLimit(item: MarketSellItemKey, value: number): void {
    const clamped = Math.max(0, Math.min(999, Math.floor(Number.isFinite(value) ? value : 0)));
    this.reserveLimits[item] = clamped;
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public getAllocationConfig(): InventoryAllocationConfig {
    return { ...this.allocationConfig };
  }

  public setAllocationConfig(patch: Partial<InventoryAllocationConfig>): void {
    const next: InventoryAllocationConfig = { ...this.allocationConfig };
    if (typeof patch.processingMinWheat === 'number' && Number.isFinite(patch.processingMinWheat)) {
      next.processingMinWheat = Math.max(0, Math.min(200, Math.floor(patch.processingMinWheat)));
    }
    if (typeof patch.processingMinEggs === 'number' && Number.isFinite(patch.processingMinEggs)) {
      next.processingMinEggs = Math.max(0, Math.min(200, Math.floor(patch.processingMinEggs)));
    }
    if (typeof patch.processingMinMilk === 'number' && Number.isFinite(patch.processingMinMilk)) {
      next.processingMinMilk = Math.max(0, Math.min(200, Math.floor(patch.processingMinMilk)));
    }
    if (typeof patch.scaleByRentedPlants === 'boolean') {
      next.scaleByRentedPlants = patch.scaleByRentedPlants;
    }
    if (typeof patch.wholesaleSharePct === 'number' && Number.isFinite(patch.wholesaleSharePct)) {
      next.wholesaleSharePct = Math.max(0, Math.min(100, Math.round(patch.wholesaleSharePct)));
    }
    if (typeof patch.overstockThreshold === 'number' && Number.isFinite(patch.overstockThreshold)) {
      next.overstockThreshold = Math.max(20, Math.min(500, Math.floor(patch.overstockThreshold)));
    }
    if (
      typeof patch.warehouseItemCapacity === 'number' &&
      Number.isFinite(patch.warehouseItemCapacity)
    ) {
      next.warehouseItemCapacity = Math.max(
        25,
        Math.min(500, Math.floor(patch.warehouseItemCapacity)),
      );
    }
    this.allocationConfig = next;
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public resetAllocationConfig(): void {
    this.allocationConfig = { ...DEFAULT_INVENTORY_ALLOCATION_CONFIG };
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public setAutoCloseB2BContracts(enabled: boolean): void {
    this.autoCloseB2BContracts = Boolean(enabled);
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.emitResources();
    if (this.autoCloseB2BContracts) {
      const ws = this.findActiveSalesUnit('wholesale_sales');
      if (ws && !ws.isBusyEating) {
        this.runWholesaleProactiveMarketing(ws);
        this.tryCoordinateSalesContract(ws);
      }
    }
  }

  public approveB2BContract(contractId: string): boolean {
    const contract = this.supermarketContracts.find(
      (c) => c.id === contractId && !c.completed,
    );
    if (!contract) return false;
    const targetSales =
      this.farmers.find(
        (f) =>
          (contract.targetArea === 'residential_area'
            ? f.profession === 'retail_sales'
            : f.profession === 'wholesale_sales') &&
          !f.isOnStrike &&
          !f.isDismissing(),
      ) ??
      this.farmers.find(
        (f) => isSalesProfession(f.profession) && !f.isOnStrike && !f.isDismissing(),
      ) ??
      null;
    contract.acceptedBySales = true;
    contract.acceptedBySalesId = targetSales?.id ?? contract.acceptedBySalesId;
    if (targetSales) {
      targetSales.salesActiveContractId = contract.id;
      if (!targetSales.isBusyEating) {
        targetSales.commandSalesStartWork(this);
      }
    }
    this.skipSaveOnUnload = false;
    this.audio.playCommand();
    this.spawnFloatingText(
      this.office.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
      `Đã chốt ${contract.code} — Đang điều Xe Tải bốc hàng!`,
      'gold',
    );
    this.emitContracts();
    this.emitResources();
    this.emitInspector();
    if (targetSales && !targetSales.isBusyEating) {
      this.tryCoordinateSalesContract(targetSales);
    }
    return true;
  }

  public triggerManualWholesaleScan(): boolean {
    const ws = this.findActiveSalesUnit('wholesale_sales');
    if (!ws) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.office.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Cần tuyển Nhân viên Bán sỉ để quét kho & gom đơn B2B!',
        'warn',
      );
      return false;
    }
    this.wholesaleScanTimer = 10;
    const created = this.runWholesaleProactiveMarketing(ws);
    const coord = this.tryCoordinateSalesContract(ws);
    if (!created && coord.status === 'none') {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.office.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Luồng Bán sỉ hiện chưa đủ >= 15 hàng khả dụng để gom đơn B2B!',
        'warn',
      );
      return false;
    }
    this.audio.playCommand();
    return true;
  }

  public setManagerZone(farmerId: string, zone: ManagerZone): boolean {
    const mgr = this.farmers.find((f) => f.id === farmerId && f.profession === 'manager');
    if (!mgr) return false;
    mgr.managerZone = zone;
    mgr.managerPatrolIdx = 0;
    if (mgr.taskState === 'managerPatrolling') {
      mgr.commandManagerStartPatrol(this);
    }
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      mgr.getHeadWorldPosition(),
      `Quản lý -> ${MANAGER_ZONE_LABELS[zone]}`,
      'farmer',
    );
    this.emitInspector();
    return true;
  }

  public commandSalesVipMarketing(farmerId: string): boolean {
    const salesUnit = this.farmers.find(
      (farmer) => farmer.id === farmerId && farmer.profession === 'wholesale_sales',
    );
    if (!salesUnit || salesUnit.isOnStrike || salesUnit.isDismissing()) {
      this.audio.playWarn();
      return false;
    }
    salesUnit.commandSalesVipMarketing(this);
    this.skipSaveOnUnload = false;
    this.audio.playCommand();
    this.emitInspector();
    return true;
  }

  public getBlockedSupplyDemands(zone?: ManagerZone): {
    wheatSeeds: number;
    cornSeeds: number;
    fertilizerBags: number;
    wateringCans: number;
    wheelbarrows: number;
    chickenFeedBags: number;
    fishFeedBags: number;
    strawStored: number;
  } {
    const demands = {
      wheatSeeds: 0,
      cornSeeds: 0,
      fertilizerBags: 0,
      wateringCans: 0,
      wheelbarrows: 0,
      chickenFeedBags: 0,
      fishFeedBags: 0,
      strawStored: 0,
    };

    const activeManagerZones = new Set<ManagerZone>(
      this.farmers
        .filter(
          (m) =>
            m.profession === 'manager' &&
            !m.isOnStrike &&
            !m.isDismissing() &&
            !m.isBusyEating,
        )
        .map((m) => m.managerZone),
    );
    const shouldHandleZone = (targetZone: ManagerZone): boolean => {
      if (!zone) return true;
      if (zone === targetZone) return true;
      // If no active manager is assigned to targetZone, any active manager backs it up
      return !activeManagerZones.has(targetZone);
    };

    for (const f of this.farmers) {
      if (f.isOnStrike) continue;
      if (f.taskState === 'waitingSeed') {
        if (shouldHandleZone('crops')) {
          if (f.assignedCropType === 'corn') demands.cornSeeds += 1;
          else demands.wheatSeeds += 1;
        }
      } else if (f.taskState === 'waitingFertilizer') {
        if (shouldHandleZone('crops')) demands.fertilizerBags += 1;
      } else if (f.taskState === 'waitingCan') {
        if (shouldHandleZone('crops')) demands.wateringCans += 1;
      } else if (f.taskState === 'waitingPenCan') {
        if (shouldHandleZone('livestock') && this.getUnlockedLivestockLotCount() > 0) {
          demands.wateringCans += 1;
        }
      } else if (f.taskState === 'waitingVehicle') {
        if (shouldHandleZone('crops')) demands.wheelbarrows += 1;
      } else if (f.taskState === 'waitingPenFeed') {
        if (shouldHandleZone('livestock')) {
          const pen = f.assignedPenId ? this.findPenById(f.assignedPenId) : null;
          const lot = pen ? this.livestockLots.find((l) => l.id === pen.lotId) : null;
          if (pen?.type === 'cow_barn' && lot && lot.status !== 'locked' && !pen.progressionLocked) {
            demands.strawStored += 1;
          }
        }
      } else if (f.taskState === 'waitingFishFeed') {
        if (shouldHandleZone('aquaculture_factory')) {
          const pond = f.assignedFishPondId ? this.findFishPondById(f.assignedFishPondId) : null;
          if (!pond || (pond.status !== 'locked' && pond.isDug && !pond.progressionLocked)) {
            demands.fishFeedBags += 1;
          }
        }
      }
    }
    return demands;
  }

  public getManagerInventorySnapshot(excludeManagerId?: string): {
    wheatSeeds: number;
    cornSeeds: number;
    fertilizerBags: number;
    wateringCansTotal: number;
    wheelbarrowsTotal: number;
    chickenFeedBags: number;
    fishFeedBags: number;
    specialFishFeedBags: number;
    strawStored: number;
    pendingWheatSeeds: number;
    pendingCornSeeds: number;
    pendingFertilizerBags: number;
    pendingWateringCans: number;
    pendingWheelbarrows: number;
    pendingChickenFeedBags: number;
    pendingFishFeedBags: number;
    pendingSpecialFishFeedBags: number;
    pendingStrawStored: number;
  } {
    const pending = this.serviceTruck.getPendingTotals();
    let pendingWheatSeeds = pending.wheatSeeds;
    let pendingCornSeeds = pending.cornSeeds;
    let pendingFertilizerBags = pending.fertilizerBags;
    let pendingWateringCans = pending.wateringCans;
    let pendingWheelbarrows = 0;
    let pendingChickenFeedBags = pending.chickenFeedBags;
    let pendingFishFeedBags = pending.fishFeedBags;
    let pendingSpecialFishFeedBags = pending.specialFishFeedBags;
    let pendingStrawStored = pending.strawStored;

    for (const f of this.farmers) {
      if (f.profession !== 'manager' || f.id === excludeManagerId) continue;
      if (f.managerPendingOrder) {
        pendingWheatSeeds += f.managerPendingOrder.wheatSeeds ?? 0;
        pendingCornSeeds += f.managerPendingOrder.cornSeeds ?? 0;
        pendingFertilizerBags += f.managerPendingOrder.fertilizerBags ?? 0;
        pendingWateringCans += f.managerPendingOrder.wateringCans ?? 0;
        pendingChickenFeedBags += f.managerPendingOrder.chickenFeedBags ?? 0;
        pendingFishFeedBags += f.managerPendingOrder.fishFeedBags ?? 0;
        pendingSpecialFishFeedBags += f.managerPendingOrder.specialFishFeedBags ?? 0;
        pendingStrawStored += f.managerPendingOrder.strawStored ?? 0;
      }
      pendingWheelbarrows += f.managerPendingWheelbarrows ?? 0;
    }

    return {
      wheatSeeds: this.wheatSeeds,
      cornSeeds: this.cornSeeds,
      fertilizerBags: this.fertilizerBags,
      wateringCansTotal: this.wateringCansTotal,
      wheelbarrowsTotal: this.vehicles.filter((v) => v.type === 'wheelbarrow').length,
      chickenFeedBags: this.chickenFeedBags,
      fishFeedBags: this.fishFeedBags,
      specialFishFeedBags: this.specialFishFeedBags,
      strawStored: this.strawStored,
      pendingWheatSeeds,
      pendingCornSeeds,
      pendingFertilizerBags,
      pendingWateringCans,
      pendingWheelbarrows,
      pendingChickenFeedBags,
      pendingFishFeedBags,
      pendingSpecialFishFeedBags,
      pendingStrawStored,
    };
  }

  public tryManagerAutoVet(zone?: ManagerZone): number {
    if (this.getFarmLevel() < 3) return 0;
    if (zone && zone !== 'livestock') {
      const hasLivestockManager = this.farmers.some(
        (m) =>
          m.profession === 'manager' &&
          m.managerZone === 'livestock' &&
          !m.isOnStrike &&
          !m.isDismissing() &&
          !m.isBusyEating,
      );
      if (hasLivestockManager) return 0;
    }

    const fee = this.getVetFee();
    let dispatched = 0;
    for (const pen of this.pens) {
      if (
        pen.bankLocked ||
        pen.progressionLocked ||
        pen.animalCount <= 0 ||
        !pen.needsVet ||
        this.veterinarian.isPenQueuedOrActive(pen.id)
      ) {
        continue;
      }
      // Strictly preserve >= 200V payroll reserve
      if (this.gold - fee < 200) {
        break;
      }
      this.gold -= fee;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Thú y tự động (Quản lý)',
        fee,
        `Quản lý gọi Thú y khám ${pen.label} (giữ quỹ lương ≥ 200V)`,
      );
      this.veterinarian.dispatchToPen(pen, this.vetCenter, this);
      this.vetCenter.triggerPulse();
      this.spawnFloatingText(
        pen.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `Quản lý gọi Bác sĩ Thú y (${pen.label} · -${fee}V)`,
        'water',
      );
      dispatched += 1;
    }

    if (dispatched > 0) {
      this.skipSaveOnUnload = false;
      this.audio.playCoin();
      this.emitResources();
      this.emitFinance();
      this.emitInspector();
    }
    return dispatched;
  }

  public hasActiveFishManager(): boolean {
    return this.farmers.some(
      (f) =>
        f.profession === 'fish_manager' &&
        !f.isOnStrike &&
        !f.isDismissing() &&
        !f.isBusyEating,
    );
  }

  public getFishManagerPatrolPoints(): THREE.Vector3[] {
    const pts: THREE.Vector3[] = [];
    for (const pond of this.fishPonds) {
      if (pond.status !== 'locked' && pond.isDug && !pond.progressionLocked) {
        pts.push(pond.interactPoint.clone());
      }
    }
    if (pts.length === 0) {
      pts.push(new THREE.Vector3(21.0, 0, 12.5));
    }
    return pts;
  }

  public findFishFryProposalById(id: string | null): FishFryProposal | null {
    if (!id) return null;
    return this.fishFryProposals.find((p) => p.id === id) ?? null;
  }

  public isPondQueuedForFishManager(pondId: string): boolean {
    return this.farmers.some(
      (f) => f.profession === 'fish_manager' && !f.isDismissing() && f.hasFishManagerTaskForPond(pondId),
    );
  }

  public releaseFishPondWaitingForStock(pondId: string): void {
    const pond = this.findFishPondById(pondId);
    if (!pond) return;
    pond.releaseWaitingForStock();
    this.emitResources();
    this.emitExpansion();
    this.emitInspector();
  }

  private getReservedFishManagerPurchaseCost(): number {
    return this.farmers.reduce((sum, f) => {
      if (f.profession === 'fish_manager' && !f.isDismissing()) {
        return sum + f.getPendingFishManagerPurchaseCost();
      }
      return sum;
    }, 0);
  }

  private cleanupStaleFishFryProposals(): void {
    const before = this.fishFryProposals.length;
    this.fishFryProposals = this.fishFryProposals.filter((proposal) => {
      if (this.isPondQueuedForFishManager(proposal.pondId)) return false;
      const pond = this.findFishPondById(proposal.pondId);
      return Boolean(
        pond &&
          pond.status !== 'locked' &&
          pond.isDug &&
          !pond.progressionLocked &&
          !pond.waterDirty &&
          pond.pondStage === 'ready_to_stock' &&
          pond.fishCount === 0,
      );
    });
    if (this.fishFryProposals.length !== before) {
      this.emitResources();
    }
  }

  public evaluateFishPondForManager(
    pond: FishPond,
    manager: Farmer,
  ): 'none' | 'barn_ready' | 'proposal_created' | 'proposal_pending' {
    this.cleanupStaleFishFryProposals();
    if (
      manager.isBusyEating ||
      pond.status === 'locked' ||
      !pond.isDug ||
      pond.progressionLocked ||
      pond.waterDirty ||
      pond.pondStage !== 'ready_to_stock' ||
      pond.fishCount > 0 ||
      this.isPondQueuedForFishManager(pond.id)
    ) {
      return 'none';
    }
    const existing = this.fishFryProposals.find((p) => p.pondId === pond.id);
    if (existing) {
      return 'proposal_pending';
    }

    const maxFish = pond.getMaxFish();

    const cfg = FISH_CONFIG[pond.species];
    const unitCost = getWholesalePrice(cfg.fryCost);
    const totalCost = unitCost * maxFish;
    const proposal: FishFryProposal = {
      id: `fish-prop-${this.nextFishProposalSeq++}`,
      pondId: pond.id,
      pondLabel: pond.label,
      species: pond.species,
      quantity: maxFish,
      unitCost,
      totalCost,
      managerId: manager.id,
      managerName: manager.name,
      status: 'pending',
    };
    this.fishFryProposals.push(proposal);
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 3.0, 0)),
      `Đề xuất mua ${maxFish} ${cfg.label} giống (${totalCost}V)!`,
      'water',
    );
    this.emitResources();
    return 'proposal_created';
  }

  public setFishFryProposalSpecies(proposalId: string, species: FishSpecies): boolean {
    const proposal = this.fishFryProposals.find((p) => p.id === proposalId);
    if (!proposal || proposal.status !== 'pending') return false;
    const pond = this.findFishPondById(proposal.pondId);
    if (pond && pond.fishCount === 0 && pond.pondStage === 'ready_to_stock') {
      pond.setSpecies(species);
    }
    const unitCost = getWholesalePrice(FISH_CONFIG[species].fryCost);
    proposal.species = species;
    proposal.unitCost = unitCost;
    proposal.totalCost = unitCost * proposal.quantity;
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public approveFishFryProposal(proposalId: string): boolean {
    const idx = this.fishFryProposals.findIndex((p) => p.id === proposalId);
    if (idx === -1) return false;
    const proposal = this.fishFryProposals[idx];
    if (proposal.status !== 'pending') return false;

    const pond = this.findFishPondById(proposal.pondId);
    if (
      !pond ||
      pond.status === 'locked' ||
      !pond.isDug ||
      pond.progressionLocked ||
      pond.waterDirty ||
      pond.pondStage !== 'ready_to_stock' ||
      pond.fishCount > 0 ||
      this.isPondQueuedForFishManager(pond.id)
    ) {
      this.dismissFishFryProposal(proposalId);
      return false;
    }

    const fishMgr =
      this.farmers.find(
        (f) =>
          f.id === proposal.managerId &&
          f.profession === 'fish_manager' &&
          !f.isOnStrike &&
          !f.isDismissing() &&
          !f.isBusyEating,
      ) ??
      this.farmers.find(
        (f) =>
          f.profession === 'fish_manager' &&
          !f.isOnStrike &&
          !f.isDismissing() &&
          !f.isBusyEating,
      );
    if (!fishMgr) {
      this.audio.playWarn();
      return false;
    }

    const reservedCost = this.getReservedFishManagerPurchaseCost();
    const availableGold = this.gold - reservedCost;
    if (availableGold < proposal.totalCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
        reservedCost > 0
          ? `Cần ${proposal.totalCost}V (đã giữ ${reservedCost}V cho hàng đợi)!`
          : `Cần ${proposal.totalCost}V để duyệt mua cá giống!`,
        'warn',
      );
      return false;
    }

    // Hide/remove this pond's proposal immediately to avoid duplicate approvals,
    // lock the pond into WAITING_FOR_STOCK, and append to the Fish Manager's FIFO taskQueue.
    this.fishFryProposals.splice(idx, 1);
    pond.markWaitingForStock(proposal.species);
    const queued = fishMgr.enqueueFishManagerTask(
      {
        proposalId: proposal.id,
        pondId: pond.id,
        fishType: proposal.species,
        quantity: proposal.quantity,
        totalCost: proposal.totalCost,
        source: 'buy',
        status: 'APPROVED',
      },
      this,
    );
    if (!queued) {
      pond.releaseWaitingForStock();
      this.fishFryProposals.splice(idx, 0, proposal);
      this.audio.playWarn();
      return false;
    }

    const cfg = FISH_CONFIG[proposal.species];
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 3.0, 0)),
      `Đã duyệt ${cfg.label} · Hàng đợi #${fishMgr.fishManagerTaskQueue.length}`,
      'water',
    );
    this.emitResources();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public dismissFishFryProposal(proposalId: string): boolean {
    const idx = this.fishFryProposals.findIndex((p) => p.id === proposalId);
    if (idx === -1) return false;
    if (this.fishFryProposals[idx].status !== 'pending') return false;
    this.fishFryProposals.splice(idx, 1);
    this.skipSaveOnUnload = false;
    this.emitResources();
    return true;
  }

  public executeFishManagerTaskPickup(
    task: FishManagerTask,
  ): { pond: FishPond; species: FishSpecies; count: number } | null {
    const pond = this.findFishPondById(task.pondId);
    if (
      !pond ||
      pond.status === 'locked' ||
      !pond.isDug ||
      pond.progressionLocked ||
      pond.waterDirty ||
      pond.fishCount > 0
    ) {
      if (pond) pond.releaseWaitingForStock();
      this.emitResources();
      this.emitExpansion();
      this.emitInspector();
      return null;
    }

    if (this.gold < task.totalCost) {
      pond.releaseWaitingForStock();
      this.audio.playWarn();
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
        `Không đủ ${task.totalCost}V mua cá giống cho ${pond.label}!`,
        'warn',
      );
      this.emitResources();
      this.emitExpansion();
      this.emitInspector();
      return null;
    }

    this.gold -= task.totalCost;
    const cfg = FISH_CONFIG[task.fishType];
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Mua cá giống (Quản lý Ao)',
      task.totalCost,
      `Quản lý Ao mua ${task.quantity} ${cfg.label} giống cho ${pond.label}`,
    );
    task.status = 'STOCKING';
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 3.5, 0)),
      `-${task.totalCost}V · Nhận ${task.quantity} ${cfg.label} giống`,
      'water',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    return { pond, species: task.fishType, count: task.quantity };
  }

  public executeFishManagerProposalPickup(
    proposalId: string,
  ): { pond: FishPond; species: FishSpecies; count: number } | null {
    const idx = this.fishFryProposals.findIndex((p) => p.id === proposalId);
    if (idx === -1) return null;
    const proposal = this.fishFryProposals[idx];
    const pond = this.findFishPondById(proposal.pondId);
    if (
      !pond ||
      pond.status === 'locked' ||
      !pond.isDug ||
      pond.progressionLocked ||
      pond.waterDirty ||
      pond.fishCount > 0
    ) {
      this.fishFryProposals.splice(idx, 1);
      this.emitResources();
      return null;
    }
    proposal.status = 'stocking';
    this.emitResources();
    return { pond, species: proposal.species, count: proposal.quantity };
  }

  public completeFishManagerPondStock(
    proposalId: string | null,
    pond: FishPond,
    species: FishSpecies,
    count: number,
  ): number {
    const added = pond.stockFish(species, count);
    if (added < count) {
      this.refundFishFry(species, count - added);
    }
    if (proposalId) {
      const idx = this.fishFryProposals.findIndex((p) => p.id === proposalId);
      if (idx !== -1) this.fishFryProposals.splice(idx, 1);
    } else {
      this.fishFryProposals = this.fishFryProposals.filter((p) => p.pondId !== pond.id);
    }

    if (added > 0) {
      this.audio.playPlant();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `Quản lý Ao thả ${added} ${FISH_CONFIG[species].label} giống!`,
        'water',
      );
      if (pond.assignedFarmerId) {
        const assignedFarmer = this.farmers.find((f) => f.id === pond.assignedFarmerId);
        if (
          assignedFarmer &&
          !assignedFarmer.isOnStrike &&
          (assignedFarmer.taskState === 'waitingFishPond' ||
            assignedFarmer.taskState === 'waitingFishFry')
        ) {
          assignedFarmer.assignToFishPond(pond, this);
        }
      }
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitExpansion();
    this.emitInspector();
    return added;
  }

  public getManagerPatrolPoints(zone?: ManagerZone): THREE.Vector3[] {
    if (zone === 'crops') {
      return [
        new THREE.Vector3(-1.5, 0, 2.8),
        new THREE.Vector3(7.5, 0, 2.8),
        this.barn.interactPoint.clone(),
      ];
    }
    const unlockedLotIds = new Set(
      this.livestockLots.filter((l) => l.status !== 'locked').map((l) => l.id),
    );
    if (zone === 'livestock') {
      const pts: THREE.Vector3[] = [this.barn.interactPoint.clone()];
      for (const pen of this.pens) {
        if (unlockedLotIds.has(pen.lotId) && !pen.progressionLocked) {
          pts.push(pen.gatePoint.clone());
        }
      }
      if (pts.length === 1) {
        pts.push(new THREE.Vector3(-22.0, 0, -2.0));
      }
      return pts;
    }
    if (zone === 'aquaculture_factory') {
      const pts: THREE.Vector3[] = [
        this.barn.interactPoint.clone(),
        new THREE.Vector3(24.5, 0, -2.5),
      ];
      for (const pond of this.fishPonds) {
        if (pond.status !== 'locked' && pond.isDug && !pond.progressionLocked) {
          pts.push(pond.interactPoint.clone());
        }
      }
      if (this.getFarmLevel() >= FISH_POND_REQUIRED_LEVEL) {
        pts.push(this.seafoodPlant.interactPoint.clone());
      } else if (pts.length === 2) {
        pts.push(new THREE.Vector3(20.0, 0, 12.5));
      }
      return pts;
    }

    const pts: THREE.Vector3[] = [
      new THREE.Vector3(0.5, 0, 2.8),
      this.barn.interactPoint.clone(),
      new THREE.Vector3(24.5, 0, -2.5),
    ];
    for (const pen of this.pens) {
      if (unlockedLotIds.has(pen.lotId) && !pen.progressionLocked) {
        pts.push(pen.gatePoint.clone());
      }
    }
    for (const pond of this.fishPonds) {
      if (pond.status !== 'locked' && pond.isDug && !pond.progressionLocked) {
        pts.push(pond.interactPoint.clone());
      }
    }
    return pts;
  }

  public executeManagerMarketPurchase(
    order: AgriSupplyOrder,
    wheelbarrows: number,
  ): { boughtItems: number; totalCost: number } {
    const budget = Math.max(0, this.gold - 200);
    if (budget <= 0) return { boughtItems: 0, totalCost: 0 };

    let w = Math.max(0, Math.min(order.wheatSeeds ?? 0, 50 - this.wheatSeeds));
    let c = Math.max(0, Math.min(order.cornSeeds ?? 0, 50 - this.cornSeeds));
    let f = Math.max(0, Math.min(order.fertilizerBags ?? 0, 50 - this.fertilizerBags));
    let can = Math.max(0, Math.min(order.wateringCans ?? 0, 5 - this.wateringCansTotal));
    let fishFeed = Math.max(0, Math.min(order.fishFeedBags ?? 0, 50 - this.fishFeedBags));
    let specialFishFeed = Math.max(
      0,
      Math.min(order.specialFishFeedBags ?? 0, 50 - this.specialFishFeedBags),
    );
    let straw = Math.max(0, Math.min(order.strawStored ?? 0, 50 - this.strawStored));
    const currentWb = this.vehicles.filter((v) => v.type === 'wheelbarrow').length;
    let wb = Math.max(0, Math.min(wheelbarrows, 5 - currentWb));

    const calcCost = () =>
      w * CROP_CONFIG.wheat.seedCost +
      c * CROP_CONFIG.corn.seedCost +
      f * SUPPLY_PRICES.fertilizer +
      can * SUPPLY_PRICES.wateringCan +
      fishFeed * SUPPLY_PRICES.fishFeed +
      specialFishFeed * SUPPLY_PRICES.specialFishFeed +
      straw * SUPPLY_PRICES.straw +
      wb * SUPPLY_PRICES.wheelbarrow;

    while (calcCost() > budget) {
      if (wb > 0) wb--;
      else if (can > 0) can--;
      else if (specialFishFeed > 0) specialFishFeed--;
      else if (c > 0) c--;
      else if (fishFeed > 0) fishFeed--;
      else if (f > 0) f--;
      else if (straw > 0) straw--;
      else if (w > 0) w--;
      else break;
    }

    const totalCost = calcCost();
    const boughtItems = w + c + f + can + fishFeed + specialFishFeed + straw + wb;
    if (boughtItems <= 0 || this.gold - totalCost < 200) {
      return { boughtItems: 0, totalCost: 0 };
    }

    this.gold -= totalCost;
    this.wheatSeeds += w;
    this.cornSeeds += c;
    this.fertilizerBags += f;
    this.wateringCansTotal += can;
    this.fishFeedBags += fishFeed;
    this.specialFishFeedBags += specialFishFeed;
    this.strawStored += straw;
    for (let i = 0; i < wb; i++) {
      const parkPos = this.computeNextVehicleParkSpot('wheelbarrow');
      const v = new Wheelbarrow(`vehicle-${this.nextVehicleSeq++}`, parkPos, 0.2, false, 0);
      this.vehicles.push(v);
      this.scene.add(v.group);
    }

    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Quản lý bổ sung vật tư (Chợ)',
      totalCost,
      `Tự động mua ${boughtItems} vật tư (giữ quỹ lương ≥ 200V)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    this.emitExpansion();
    return { boughtItems, totalCost };
  }

  public executeManagerAgriWholesale(
    order: AgriSupplyOrder,
    wheelbarrows: number,
  ): { orderedItems: number; totalCost: number } {
    const budget = Math.max(0, this.gold - 200);
    if (budget <= 0) return { orderedItems: 0, totalCost: 0 };

    const pending = this.serviceTruck.getPendingTotals();
    let w = Math.max(0, Math.min(order.wheatSeeds ?? 0, 50 - this.wheatSeeds - pending.wheatSeeds));
    let c = Math.max(0, Math.min(order.cornSeeds ?? 0, 50 - this.cornSeeds - pending.cornSeeds));
    let f = Math.max(0, Math.min(order.fertilizerBags ?? 0, 50 - this.fertilizerBags - pending.fertilizerBags));
    let can = Math.max(0, Math.min(order.wateringCans ?? 0, 5 - this.wateringCansTotal - pending.wateringCans));
    let fishFeed = Math.max(0, Math.min(order.fishFeedBags ?? 0, 50 - this.fishFeedBags - pending.fishFeedBags));
    let specialFishFeed = Math.max(
      0,
      Math.min(
        order.specialFishFeedBags ?? 0,
        50 - this.specialFishFeedBags - pending.specialFishFeedBags,
      ),
    );
    let straw = Math.max(0, Math.min(order.strawStored ?? 0, 50 - this.strawStored - pending.strawStored));
    const currentWb = this.vehicles.filter((v) => v.type === 'wheelbarrow').length;
    let wb = Math.max(0, Math.min(wheelbarrows, 5 - currentWb));

    const wPrice = getWholesalePrice(CROP_CONFIG.wheat.seedCost);
    const cPrice = getWholesalePrice(CROP_CONFIG.corn.seedCost);
    const fPrice = getWholesalePrice(SUPPLY_PRICES.fertilizer);
    const canPrice = getWholesalePrice(SUPPLY_PRICES.wateringCan);
    const fishFeedPrice = getWholesalePrice(SUPPLY_PRICES.fishFeed);
    const specialFishFeedPrice = getWholesalePrice(SUPPLY_PRICES.specialFishFeed);

    const calcCost = () =>
      w * wPrice +
      c * cPrice +
      f * fPrice +
      can * canPrice +
      fishFeed * fishFeedPrice +
      specialFishFeed * specialFishFeedPrice +
      getWholesalePrice(SUPPLY_PRICES.straw) * straw +
      wb * SUPPLY_PRICES.wheelbarrow;

    while (calcCost() > budget) {
      if (wb > 0) wb--;
      else if (can > 0) can--;
      else if (specialFishFeed > 0) specialFishFeed--;
      else if (c > 0) c--;
      else if (fishFeed > 0) fishFeed--;
      else if (f > 0) f--;
      else if (straw > 0) straw--;
      else if (w > 0) w--;
      else break;
    }

    const totalCost = calcCost();
    const orderedItems = w + c + f + can + fishFeed + specialFishFeed + straw + wb;
    if (orderedItems <= 0 || this.gold - totalCost < 200) {
      return { orderedItems: 0, totalCost: 0 };
    }

    this.gold -= totalCost;
    const supplyOrder: AgriSupplyOrder = {
      wheatSeeds: w,
      cornSeeds: c,
      fertilizerBags: f,
      wateringCans: can,
      fishFeedBags: fishFeed,
      specialFishFeedBags: specialFishFeed,
      strawStored: straw,
    };
    const supplyCount = countSupplyOrderItems(supplyOrder);
    if (supplyCount > 0) {
      if (orderedItems >= 10) {
        this.serviceTruck.dispatchOrder(supplyOrder, this.navGrid);
      } else {
        this.deliverServiceTruckCargo(supplyOrder);
      }
    }
    for (let i = 0; i < wb; i++) {
      const parkPos = this.computeNextVehicleParkSpot('wheelbarrow');
      const v = new Wheelbarrow(`vehicle-${this.nextVehicleSeq++}`, parkPos, 0.2, false, 0);
      this.vehicles.push(v);
      this.scene.add(v.group);
    }

    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Quản lý đặt sỉ vật tư',
      totalCost,
      `Đặt ${orderedItems} vật tư tại Trung tâm Dịch vụ (-20%)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    this.emitExpansion();
    return { orderedItems, totalCost };
  }

  public refundSeed(cropType: CropType): void {
    if (cropType === 'wheat') this.wheatSeeds += 1;
    else if (cropType === 'corn') this.cornSeeds += 1;
    else if (cropType === 'carrot') this.carrotSeeds += 1;
    else if (cropType === 'tomato') this.tomatoSeeds += 1;
    else this.potatoSeeds += 1;
    this.emitResources();
  }

  public refundFertilizer(amount = 1): void {
    this.fertilizerBags += Math.max(1, amount);
    this.emitResources();
  }

  public refundLivestockFeed(penType: PenType, amount = 1): void {
    const qty = Math.max(1, amount);
    if (penType === 'chicken_coop') this.wheatStored += qty;
    else this.strawStored += qty;
    this.emitResources();
  }

  public refundProcessingInputs(recipeId: ProcessingRecipeId): void {
    const req = PROCESSING_RECIPES[recipeId].inputs;
    this.wheatStored += req.wheat;
    this.flourStored += req.flour;
    this.eggsStored += req.eggs;
    this.milkStored += req.milk;
    this.emitResources();
  }

  public onLeavingFarmerArrived(farmer: Farmer): void {
    const idx = this.leavingFarmers.findIndex((f) => f.id === farmer.id);
    if (idx !== -1) {
      this.leavingFarmers.splice(idx, 1);
    }
    this.scene.remove(farmer.group);
    this.laborCenter.triggerPulse();
    this.spawnFloatingText(
      this.laborCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
      `${farmer.name} đã rời trang trại`,
      'farmer',
    );
    this.skipSaveOnUnload = false;
  }

  public getWaterPond(): WaterPond {
    return this.waterPond;
  }

  public getRestArea(): RestArea {
    return this.restArea;
  }

  public findTruckById(id: string | null): Truck | null {
    if (!id) return null;
    const found = this.vehicles.find((v) => v.id === id && v.type === 'truck');
    return found instanceof Truck ? found : null;
  }

  public getBarnStockForTruckItem(item: TruckCargoKey): number {
    switch (item) {
      case 'wheat':
        return this.wheatStored;
      case 'corn':
        return this.cornStored;
      case 'carrot':
      case 'tomato':
      case 'potato':
        return this.getStoredCropCount(item);
      case 'eggs':
        return this.eggsStored;
      case 'milk':
        return this.milkStored;
      case 'flour':
        return this.flourStored;
      case 'bread':
        return this.breadStored;
      case 'cheese':
        return this.cheeseStored;
      case 'pangasius':
        return this.pangasiusStored;
      case 'carp':
        return this.carpStored;
    }
  }

  public consumeBarnStockForTruck(item: TruckCargoKey, qty: number): number {
    const req = Math.max(0, Math.floor(qty));
    if (req <= 0) return 0;
    const avail = this.getBarnStockForTruckItem(item);
    const actual = Math.min(avail, req);
    if (actual <= 0) return 0;

    switch (item) {
      case 'wheat':
        this.wheatStored -= actual;
        break;
      case 'corn':
        this.cornStored -= actual;
        break;
      case 'carrot':
      case 'tomato':
      case 'potato':
        this.setStoredCropCount(item, this.getStoredCropCount(item) - actual);
        break;
      case 'eggs':
        this.eggsStored -= actual;
        break;
      case 'milk':
        this.milkStored -= actual;
        break;
      case 'flour':
        this.flourStored -= actual;
        break;
      case 'bread':
        this.breadStored -= actual;
        break;
      case 'cheese':
        this.cheeseStored -= actual;
        break;
      case 'pangasius':
        this.pangasiusStored -= actual;
        break;
      case 'carp':
        this.carpStored -= actual;
        break;
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitExpansion();
    return actual;
  }

  public refundBarnStockFromTruck(item: TruckCargoKey, qty: number): void {
    const add = Math.max(0, Math.floor(qty));
    if (add <= 0) return;
    switch (item) {
      case 'wheat':
        this.wheatStored += add;
        break;
      case 'corn':
        this.cornStored += add;
        break;
      case 'carrot':
      case 'tomato':
      case 'potato':
        this.addCropToBarn(item, add);
        break;
      case 'eggs':
        this.eggsStored += add;
        break;
      case 'milk':
        this.milkStored += add;
        break;
      case 'flour':
        this.flourStored += add;
        break;
      case 'bread':
        this.breadStored += add;
        break;
      case 'cheese':
        this.cheeseStored += add;
        break;
      case 'pangasius':
        this.pangasiusStored += add;
        break;
      case 'carp':
        this.carpStored += add;
        break;
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitExpansion();
  }

  private getBarnStockForMarketItem(item: MarketSellItemKey): number {
    switch (item) {
      case 'wheat':
        return this.wheatStored;
      case 'corn':
        return this.cornStored;
      case 'carrot':
      case 'tomato':
      case 'potato':
        return this.getStoredCropCount(item);
      case 'straw':
        return this.strawStored;
      case 'freshGrass':
        return this.freshGrassStored;
      case 'chickenFeed':
        return this.chickenFeedBags;
      case 'fishFeed':
        return this.fishFeedBags;
      case 'specialFishFeed':
        return this.specialFishFeedBags;
      case 'eggs':
        return this.eggsStored;
      case 'milk':
        return this.milkStored;
      case 'flour':
        return this.flourStored;
      case 'bread':
        return this.breadStored;
      case 'cheese':
        return this.cheeseStored;
      case 'pangasius':
        return this.pangasiusStored;
      case 'carp':
        return this.carpStored;
    }
  }

  private deductBarnStockForMarketItem(item: MarketSellItemKey, qty: number): number {
    const avail = this.getBarnStockForMarketItem(item);
    const take = Math.min(avail, Math.max(0, Math.floor(qty)));
    if (take <= 0) return 0;
    switch (item) {
      case 'wheat':
        this.wheatStored -= take;
        break;
      case 'corn':
        this.cornStored -= take;
        break;
      case 'carrot':
      case 'tomato':
      case 'potato':
        this.setStoredCropCount(item, this.getStoredCropCount(item) - take);
        break;
      case 'straw':
        this.strawStored -= take;
        break;
      case 'freshGrass':
        this.freshGrassStored -= take;
        break;
      case 'chickenFeed':
        this.chickenFeedBags -= take;
        break;
      case 'fishFeed':
        this.fishFeedBags -= take;
        break;
      case 'specialFishFeed':
        this.specialFishFeedBags -= take;
        break;
      case 'eggs':
        this.eggsStored -= take;
        break;
      case 'milk':
        this.milkStored -= take;
        break;
      case 'flour':
        this.flourStored -= take;
        break;
      case 'bread':
        this.breadStored -= take;
        break;
      case 'cheese':
        this.cheeseStored -= take;
        break;
      case 'pangasius':
        this.pangasiusStored -= take;
        break;
      case 'carp':
        this.carpStored -= take;
        break;
    }
    return take;
  }

  private addBarnStockForMarketItem(item: MarketSellItemKey, qty: number): void {
    const add = Math.max(0, Math.floor(qty));
    if (add <= 0) return;
    switch (item) {
      case 'wheat':
        this.wheatStored += add;
        break;
      case 'corn':
        this.cornStored += add;
        break;
      case 'carrot':
      case 'tomato':
      case 'potato':
        this.addCropToBarn(item, add);
        break;
      case 'straw':
        this.strawStored += add;
        break;
      case 'freshGrass':
        this.freshGrassStored += add;
        break;
      case 'chickenFeed':
        this.chickenFeedBags += add;
        break;
      case 'fishFeed':
        this.fishFeedBags += add;
        break;
      case 'specialFishFeed':
        this.specialFishFeedBags += add;
        break;
      case 'eggs':
        this.eggsStored += add;
        break;
      case 'milk':
        this.milkStored += add;
        break;
      case 'flour':
        this.flourStored += add;
        break;
      case 'bread':
        this.breadStored += add;
        break;
      case 'cheese':
        this.cheeseStored += add;
        break;
      case 'pangasius':
        this.pangasiusStored += add;
        break;
      case 'carp':
        this.carpStored += add;
        break;
    }
  }

  private getMarketItemMeta(item: MarketSellItemKey): { label: string; unitPrice: number } {
    switch (item) {
      case 'wheat':
        return {
          label: 'Lúa mì',
          unitPrice: this.marketEconomy.getDynamicPrice(CROP_CONFIG.wheat.sellPrice, 'wheat'),
        };
      case 'corn':
        return {
          label: 'Ngô',
          unitPrice: this.marketEconomy.getDynamicPrice(CROP_CONFIG.corn.sellPrice, 'corn'),
        };
      case 'carrot':
      case 'tomato':
      case 'potato':
        return {
          label: CROP_CONFIG[item].label,
          unitPrice: this.marketEconomy.getDynamicPrice(CROP_CONFIG[item].sellPrice, item),
        };
      case 'straw':
        return {
          label: 'Rơm rạ',
          unitPrice: this.marketEconomy.getDynamicPrice(SUPPLY_PRICES.strawSell, 'straw'),
        };
      case 'freshGrass':
        return {
          label: 'Cỏ tươi',
          unitPrice: this.marketEconomy.getDynamicPrice(SUPPLY_PRICES.freshGrassSell, 'freshGrass'),
        };
      case 'chickenFeed':
        return { label: 'Cám gà', unitPrice: SUPPLY_PRICES.chickenFeedSell };
      case 'fishFeed':
        return { label: 'Thức ăn cá', unitPrice: SUPPLY_PRICES.fishFeedSell };
      case 'specialFishFeed':
        return { label: 'Thức ăn cá chuyên biệt', unitPrice: SUPPLY_PRICES.specialFishFeedSell };
      case 'eggs':
        return {
          label: 'Trứng gà',
          unitPrice: this.marketEconomy.getDynamicPrice(
            LIVESTOCK_CONFIG.chicken_coop.productPrice,
            'eggs',
          ),
        };
      case 'milk':
        return {
          label: 'Sữa bò',
          unitPrice: this.marketEconomy.getDynamicPrice(LIVESTOCK_CONFIG.cow_barn.productPrice, 'milk'),
        };
      case 'flour':
        return {
          label: 'Bột mì',
          unitPrice: this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.flour.sellPrice, 'flour'),
        };
      case 'bread':
        return {
          label: 'Bánh mì',
          unitPrice: this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.bread.sellPrice, 'bread'),
        };
      case 'cheese':
        return {
          label: 'Phô mai',
          unitPrice: this.marketEconomy.getDynamicPrice(PROCESSING_RECIPES.cheese.sellPrice, 'cheese'),
        };
      case 'pangasius':
        return {
          label: 'Cá Tra',
          unitPrice: this.marketEconomy.getDynamicPrice(FISH_CONFIG.pangasius.marketPrice, 'pangasius'),
        };
      case 'carp':
        return {
          label: 'Cá Chép',
          unitPrice: this.marketEconomy.getDynamicPrice(FISH_CONFIG.carp.marketPrice, 'carp'),
        };
    }
  }

  private getActiveProcessingReserveForItem(item: MarketSellItemKey): number {
    const activeWindmills = this.processors.filter((p) => p.type === 'windmill' && p.isRented).length;
    const activeBakeries = this.processors.filter((p) => p.type === 'bakery' && p.isRented).length;
    const activeCheesePlants = this.processors.filter(
      (p) => p.type === 'cheese_factory' && p.isRented,
    ).length;
    const scale = (cnt: number) => (this.allocationConfig.scaleByRentedPlants ? cnt : 1);

    if (item === 'wheat' && activeWindmills > 0) {
      return this.allocationConfig.processingMinWheat * scale(activeWindmills);
    }
    if (item === 'eggs' && activeBakeries > 0) {
      return this.allocationConfig.processingMinEggs * scale(activeBakeries);
    }
    if (item === 'milk' && activeCheesePlants > 0) {
      return this.allocationConfig.processingMinMilk * scale(activeCheesePlants);
    }
    return 0;
  }

  private getEffectiveStream1Reserve(item: MarketSellItemKey): number {
    return Math.max(this.reserveLimits[item] ?? 0, this.getActiveProcessingReserveForItem(item));
  }

  private getContractReservedAmounts(
    excludeContractId?: string,
  ): Partial<Record<TruckCargoKey, number>> {
    const reserved: Partial<Record<TruckCargoKey, number>> = {};
    const trucks = this.vehicles.filter((v): v is Truck => v instanceof Truck && !v.impounded);
    for (const c of this.supermarketContracts) {
      if (
        c.completed ||
        (excludeContractId && c.id === excludeContractId) ||
        !c.acceptedBySales ||
        (c.isVip && !c.vipPriority)
      ) {
        continue;
      }
      for (const req of c.requirements) {
        const rem = Math.max(0, req.required - req.delivered);
        if (rem > 0) {
          reserved[req.item] = (reserved[req.item] ?? 0) + rem;
        }
      }
    }
    for (const t of trucks) {
      if (excludeContractId && t.assignedContractId === excludeContractId) continue;
      for (const def of TRUCK_CARGO_ITEMS) {
        const prepared = (t.truckCargo[def.key] ?? 0) + (t.pendingLoadOrder[def.key] ?? 0);
        if (prepared > 0 && (reserved[def.key] ?? 0) > 0) {
          reserved[def.key] = Math.max(0, (reserved[def.key] ?? 0) - prepared);
        }
      }
    }
    if (this.fishBoat.state !== 'MOORED') {
      if (!excludeContractId || this.fishBoat.assignedContractId !== excludeContractId) {
        if (this.fishBoat.cargoPangasius > 0 && (reserved.pangasius ?? 0) > 0) {
          reserved.pangasius = Math.max(0, (reserved.pangasius ?? 0) - this.fishBoat.cargoPangasius);
        }
        if (this.fishBoat.cargoCarp > 0 && (reserved.carp ?? 0) > 0) {
          reserved.carp = Math.max(0, (reserved.carp ?? 0) - this.fishBoat.cargoCarp);
        }
      }
    }
    return reserved;
  }

  private getOverstockTriggerLimit(): number {
    const capPct = Math.floor(this.allocationConfig.warehouseItemCapacity * 0.8);
    return Math.max(
      20,
      Math.min(
        this.allocationConfig.overstockThreshold,
        capPct > 0 ? capPct : this.allocationConfig.overstockThreshold,
      ),
    );
  }

  private hasActiveWholesaleLogisticsChannel(): boolean {
    const activeTruckCount = this.vehicles.filter(
      (v) => v instanceof Truck && !v.impounded,
    ).length;
    const activeWholesaleCount = this.farmers.filter(
      (f) => f.profession === 'wholesale_sales' && !f.isOnStrike && !f.isDismissing(),
    ).length;
    return activeTruckCount > 0 && activeWholesaleCount > 0;
  }

  public getItemAllocationBreakdown(
    item: MarketSellItemKey,
    precomputedContractReserved?: Partial<Record<TruckCargoKey, number>>,
    wholesaleChannelFlag?: boolean,
  ): ItemAllocationBreakdown {
    const def = RESERVE_LIMIT_ITEMS.find((r) => r.key === item);
    const totalStock = this.getBarnStockForMarketItem(item);
    const rawStream1 = this.getEffectiveStream1Reserve(item);
    const processingReserve = Math.min(totalStock, rawStream1);
    const afterStream1 = Math.max(0, totalStock - processingReserve);

    const isFeedKey =
      item === 'straw' ||
      item === 'freshGrass' ||
      item === 'chickenFeed' ||
      item === 'fishFeed' ||
      item === 'specialFishFeed';
    const contractMap = precomputedContractReserved ?? this.getContractReservedAmounts();
    const rawContract = isFeedKey ? 0 : (contractMap[item as TruckCargoKey] ?? 0);
    const contractReserved = Math.min(afterStream1, rawContract);
    const netSurplus = Math.max(0, afterStream1 - contractReserved);

    const overstockTrigger = this.getOverstockTriggerLimit();
    const overstockUnlocked = Math.max(0, totalStock - overstockTrigger);
    const hasWholesale = wholesaleChannelFlag ?? this.hasActiveWholesaleLogisticsChannel();
    const isWholesalePriorityItem =
      item === 'flour' ||
      item === 'bread' ||
      item === 'cheese' ||
      item === 'pangasius' ||
      item === 'carp';

    let baseWholesale = 0;
    let baseRetail = 0;
    let streamNote = '';

    if (isFeedKey) {
      baseWholesale = 0;
      baseRetail = netSurplus;
      streamNote = 'Vật tư chăn nuôi / Bán lẻ phần dư';
    } else if (isWholesalePriorityItem) {
      if (hasWholesale) {
        baseWholesale = netSurplus;
        baseRetail = 0;
        streamNote = '100% Luồng Bán sỉ (Thành phẩm / Thủy sản)';
      } else {
        baseWholesale = 0;
        baseRetail = netSurplus;
        streamNote = 'Mở khóa Bán lẻ 100% (Chưa có Xe tải / NV Bán sỉ)';
      }
    } else if (!hasWholesale) {
      baseWholesale = 0;
      baseRetail = netSurplus;
      streamNote = 'Mở khóa Bán lẻ 100% (Chưa có Xe tải / NV Bán sỉ)';
    } else {
      const wPct = Math.max(0, Math.min(100, this.allocationConfig.wholesaleSharePct));
      baseWholesale = Math.round((netSurplus * wPct) / 100);
      baseRetail = Math.max(0, netSurplus - baseWholesale);
      streamNote = `Chia tỷ lệ ${wPct}% Sỉ / ${100 - wPct}% Lẻ`;
    }

    const safeSellable = Math.max(0, totalStock - contractReserved);
    let wholesaleAvailable = baseWholesale;
    let retailAvailable = baseRetail;
    if (overstockUnlocked > 0) {
      if (!isFeedKey) {
        wholesaleAvailable = Math.min(safeSellable, baseWholesale + overstockUnlocked);
      }
      retailAvailable = Math.min(safeSellable, baseRetail + overstockUnlocked);
      streamNote = `Xả kho >${overstockTrigger} (+${overstockUnlocked} mở cho Sỉ & Lẻ)`;
    }

    return {
      key: item,
      label: def?.label ?? item,
      unit: def?.unit ?? 'đv',
      streamNote,
      totalStock,
      processingReserve,
      contractReserved,
      wholesaleAvailable,
      retailAvailable,
      overstockUnlocked,
    };
  }

  public getAllInventoryAllocations(): ItemAllocationBreakdown[] {
    const reserved = this.getContractReservedAmounts();
    const hasWholesale = this.hasActiveWholesaleLogisticsChannel();
    return RESERVE_LIMIT_ITEMS.map((item) =>
      this.getItemAllocationBreakdown(item.key, reserved, hasWholesale),
    );
  }

  public getRetailAvailableTotal(): number {
    const reserved = this.getContractReservedAmounts();
    const hasWholesale = this.hasActiveWholesaleLogisticsChannel();
    let total = 0;
    for (const item of RESERVE_LIMIT_ITEMS) {
      total += this.getItemAllocationBreakdown(item.key, reserved, hasWholesale).retailAvailable;
    }
    return total;
  }

  public claimSalesMarketSurplus(maxBatch = 10): Partial<Record<MarketSellItemKey, number>> | null {
    const priorityOrder: MarketSellItemKey[] = [
      'cheese',
      'bread',
      'carp',
      'pangasius',
      'potato',
      'tomato',
      'carrot',
      'milk',
      'flour',
      'corn',
      'eggs',
      'wheat',
      'chickenFeed',
      'fishFeed',
      'specialFishFeed',
      'straw',
      'freshGrass',
    ];
    const contractReserved = this.getContractReservedAmounts();
    const hasWholesale = this.hasActiveWholesaleLogisticsChannel();
    const breakdowns = new Map<MarketSellItemKey, ItemAllocationBreakdown>();
    let totalRetailAvail = 0;
    for (const item of priorityOrder) {
      const b = this.getItemAllocationBreakdown(item, contractReserved, hasWholesale);
      breakdowns.set(item, b);
      totalRetailAvail += b.retailAvailable;
    }

    // Stream 3 rule: trigger continuous retail runs whenever retail stream has >= 5 units
    if (totalRetailAvail < 5) {
      return null;
    }

    // Prioritize anti-overstock items first so warehouse clears bottlenecks quickly
    const sortedOrder = [...priorityOrder].sort((a, b) => {
      const ba = breakdowns.get(a)!;
      const bb = breakdowns.get(b)!;
      if ((bb.overstockUnlocked > 0 ? 1 : 0) !== (ba.overstockUnlocked > 0 ? 1 : 0)) {
        return (bb.overstockUnlocked > 0 ? 1 : 0) - (ba.overstockUnlocked > 0 ? 1 : 0);
      }
      return 0;
    });

    const bundle: Partial<Record<MarketSellItemKey, number>> = {};
    let remainingBudget = Math.max(1, Math.floor(maxBatch));

    for (const item of sortedOrder) {
      if (remainingBudget <= 0) break;
      const b = breakdowns.get(item);
      if (!b || b.retailAvailable <= 0) continue;

      const take = this.deductBarnStockForMarketItem(
        item,
        Math.min(b.retailAvailable, remainingBudget),
      );
      if (take > 0) {
        bundle[item] = take;
        remainingBudget -= take;
      }
    }

    const totalCount = Object.values(bundle).reduce((sum, n) => sum + (n ?? 0), 0);
    if (totalCount <= 0) return null;
    this.skipSaveOnUnload = false;
    this.emitResources();
    return bundle;
  }

  public runWholesaleProactiveMarketing(salesUnit?: Farmer): boolean {
    if (this.getFarmLevel() < 4 || this.isOnStrike) return false;
    const wholesaleUnit =
      salesUnit ??
      this.farmers.find(
        (f) =>
          f.profession === 'wholesale_sales' &&
          !f.isOnStrike &&
          !f.isDismissing() &&
          !f.isBusyEating,
      ) ??
      null;
    if (!wholesaleUnit || wholesaleUnit.profession !== 'wholesale_sales') return false;

    const activeDrivers = this.farmers.filter(
      (f) => f.profession === 'driver' && !f.isOnStrike && !f.isDismissing(),
    );
    if (activeDrivers.length === 0) return false;

    // Do not create duplicate consolidated B2B offers while an uncompleted auto-generated B2B offer is active
    const existingAutoContract = this.supermarketContracts.find(
      (c) =>
        !c.completed &&
        c.id.startsWith('b2b-auto-') &&
        c.targetArea !== 'seafood_plant' &&
        c.targetArea !== 'residential_area',
    );
    if (existingAutoContract) {
      return false;
    }

    const landCargoKeys: TruckCargoKey[] = [
      'cheese',
      'bread',
      'flour',
      'potato',
      'tomato',
      'carrot',
      'milk',
      'corn',
      'eggs',
      'wheat',
    ];
    const contractReserved = this.getContractReservedAmounts();
    const hasWholesale = this.hasActiveWholesaleLogisticsChannel();

    const pool: Array<{
      key: TruckCargoKey;
      avail: number;
      overstock: number;
      price: number;
      mult: number;
    }> = [];
    let totalWholesaleLandAvail = 0;

    for (const key of landCargoKeys) {
      const b = this.getItemAllocationBreakdown(key, contractReserved, hasWholesale);
      // Even if 0 trucks currently exist (hasWholesale=false), allow wholesale scan to inspect Stream 2 potential if auto-rent can deploy!
      let avail = b.wholesaleAvailable;
      if (avail <= 0 && !hasWholesale) {
        const net = Math.max(0, b.totalStock - b.processingReserve - b.contractReserved);
        const isProcOrFish = key === 'flour' || key === 'bread' || key === 'cheese';
        avail = isProcOrFish
          ? net
          : Math.round((net * this.allocationConfig.wholesaleSharePct) / 100);
      }
      if (avail > 0) {
        const def = TRUCK_CARGO_ITEMS.find((d) => d.key === key);
        const mult = this.marketEconomy.getMultiplier(key);
        pool.push({
          key,
          avail,
          overstock: b.overstockUnlocked,
          price: this.marketEconomy.getDynamicPrice(def?.supermarketPrice ?? 25, key),
          mult,
        });
        totalWholesaleLandAvail += avail;
      }
    }

    if (totalWholesaleLandAvail < 15) return false;

    const activeTrucks = this.vehicles.filter(
      (v): v is Truck => v instanceof Truck && !v.impounded,
    );
    const idleTruckCapSum = activeTrucks
      .filter((t) => t.truckState === 'IDLE' && !t.assignedContractId && !t.pendingReturnAfterTrip)
      .reduce((sum, t) => sum + t.capacity, 0);

    // Consolidate mixed small items (15-45 units) or build a large split contract (60-80 units) when stock is abundant
    const targetCap =
      totalWholesaleLandAvail >= 60 && (idleTruckCapSum >= 45 || activeTrucks.length >= 2)
        ? Math.min(80, totalWholesaleLandAvail)
        : Math.min(45, totalWholesaleLandAvail);

    pool.sort((a, b) => {
      const aPeak = a.mult >= 1.2 ? 1 : 0;
      const bPeak = b.mult >= 1.2 ? 1 : 0;
      if (bPeak !== aPeak) return bPeak - aPeak;
      if ((b.overstock > 0 ? 1 : 0) !== (a.overstock > 0 ? 1 : 0)) {
        return (b.overstock > 0 ? 1 : 0) - (a.overstock > 0 ? 1 : 0);
      }
      if (Math.abs(b.mult - a.mult) > 0.04) return b.mult - a.mult;
      return b.price - a.price;
    });

    const requirements: SupermarketContractRequirement[] = [];
    let packedTotal = 0;
    let estCargoGold = 0;

    for (const item of pool) {
      if (packedTotal >= targetCap) break;
      const take = Math.min(item.avail, targetCap - packedTotal);
      if (take > 0) {
        requirements.push({
          item: item.key,
          required: take,
          delivered: 0,
        });
        packedTotal += take;
        estCargoGold += take * item.price;
      }
    }

    if (packedTotal < 15 || requirements.length === 0) return false;

    const salesLv = wholesaleUnit.salesLevel;
    const targetArea: 'supermarket' | 'fine_dining' | 'grand_hotel' =
      salesLv >= 3 && packedTotal >= 35
        ? 'grand_hotel'
        : salesLv >= 2 && packedTotal >= 25
          ? 'fine_dining'
          : 'supermarket';
    const destName =
      targetArea === 'grand_hotel'
        ? 'Grand Hotel 5★'
        : targetArea === 'fine_dining'
          ? 'Fine Dining'
          : 'Siêu Thị B2B';

    const seq = this.nextContractSeq++;
    const bonusGold = Math.max(180, Math.round(estCargoGold * 0.25));
    const title =
      packedTotal >= 55
        ? `Lô Đại Tách Chuyến (${packedTotal} kiện) — ${destName}`
        : requirements.length >= 2
          ? `Đơn Gom Hàng Hỗn Hợp (${packedTotal} kiện) — ${destName}`
          : `Đơn Sỉ Xuất Kho (${packedTotal} kiện) — ${destName}`;

    const contract: SupermarketContract = {
      id: `b2b-auto-${seq}`,
      code: `B2B-${String(seq).padStart(2, '0')}`,
      title,
      requirements,
      bonusGold,
      durationDays: 3,
      daysRemaining: 3,
      issuedDay: this.gameDay,
      completed: false,
      acceptedBySales: this.autoCloseB2BContracts,
      acceptedBySalesId: this.autoCloseB2BContracts ? wholesaleUnit.id : undefined,
      isVip: targetArea !== 'supermarket',
      vipPriority: this.autoCloseB2BContracts && targetArea !== 'supermarket',
      targetArea,
    };

    this.supermarketContracts.unshift(contract);
    if (this.autoCloseB2BContracts) {
      wholesaleUnit.salesActiveContractId = contract.id;
      this.spawnFloatingText(
        this.office.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
        `Bán sỉ tự chốt ${contract.code} (${packedTotal} kiện)!`,
        'gold',
      );
    } else {
      this.spawnFloatingText(
        this.office.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
        `Sales gom đơn ${contract.code} (${packedTotal} kiện) — Chờ duyệt!`,
        'seed',
      );
    }
    this.skipSaveOnUnload = false;
    this.emitContracts();
    this.emitResources();
    this.emitInspector();
    return true;
  }

  private recordSalesTransaction(salesUnit: Farmer | null, revenue: number): number {
    if (!salesUnit || revenue <= 0) return 0;
    salesUnit.gainWorkXp(Math.max(1, Math.floor(revenue / 250)), this);
    const previousLevel = salesUnit.salesLevel;
    salesUnit.totalSalesRevenue += revenue;
    const commission = Math.max(1, Math.round(revenue * SALES_COMMISSION_RATE));
    salesUnit.salesCommissionAccrued += commission;
    if (salesUnit.salesLevel !== previousLevel) {
      salesUnit.refreshLevelBadge();
      this.spawnFloatingText(
        salesUnit.getHeadWorldPosition().add(new THREE.Vector3(0, 0.8, 0)),
        `Đàm phán thăng cấp Sales Lv.${salesUnit.salesLevel}!`,
        'gold',
      );
    }
    return commission;
  }

  private findActiveSalesUnit(
    profession: 'retail_sales' | 'wholesale_sales',
  ): Farmer | null {
    return (
      this.farmers.find(
        (farmer) =>
          farmer.profession === profession && !farmer.isOnStrike && !farmer.isDismissing(),
      ) ?? null
    );
  }

  private getSalesPriceMultiplier(salesUnit: Farmer | null): number {
    if (!salesUnit) return 1;
    return (
      (1 + Math.max(0, salesUnit.level - 1) * 0.05) *
      (1 + salesUnit.salesNegotiationBonusPct)
    );
  }

  public sellSalesBundleAtMarket(
    bundle: Partial<Record<MarketSellItemKey, number>>,
    salesUnit: Farmer,
  ): { totalGold: number; itemCount: number } {
    let totalGold = 0;
    let itemCount = 0;
    const notes: string[] = [];
    const negotiationBonus = salesUnit.salesNegotiationBonusPct;
    const levelBonus = 1 + Math.max(0, salesUnit.level - 1) * 0.05;

    for (const [k, rawQty] of Object.entries(bundle) as Array<[MarketSellItemKey, number]>) {
      const qty = Math.max(0, Math.floor(rawQty ?? 0));
      if (qty <= 0) continue;
      const meta = this.getMarketItemMeta(k);
      this.marketEconomy.recordSale(k, qty);
      totalGold += Math.round(qty * meta.unitPrice * (1 + negotiationBonus) * levelBonus);
      itemCount += qty;
      notes.push(`${qty} ${meta.label}`);
    }

    if (totalGold > 0) {
      const previousLevel = salesUnit.salesLevel;
      salesUnit.totalSalesRevenue += totalGold;
      const commission = Math.max(1, Math.round(totalGold * SALES_COMMISSION_RATE));
      salesUnit.salesCommissionAccrued += commission;
      salesUnit.gainWorkXp(Math.max(1, Math.floor(totalGold / 250)), this);
      if (salesUnit.salesLevel !== previousLevel) {
        salesUnit.refreshLevelBadge();
        this.spawnFloatingText(
          salesUnit.getHeadWorldPosition().add(new THREE.Vector3(0, 0.8, 0)),
          `Đàm phán thăng cấp Sales Lv.${salesUnit.salesLevel}!`,
          'gold',
        );
      }
      this.gold += totalGold;
      this.recordFinance(
        'income',
        'market_retail',
        'Bán lẻ Chợ Quê (NV Bán hàng)',
        totalGold,
        notes.join(', '),
      );
      this.skipSaveOnUnload = false;
      this.emitResources();
    }
    return { totalGold, itemCount };
  }

  public refundSalesBundleToBarn(bundle: Partial<Record<MarketSellItemKey, number>>): void {
    let changed = false;
    for (const [k, rawQty] of Object.entries(bundle) as Array<[MarketSellItemKey, number]>) {
      const qty = Math.max(0, Math.floor(rawQty ?? 0));
      if (qty > 0) {
        this.addBarnStockForMarketItem(k, qty);
        changed = true;
      }
    }
    if (changed) {
      this.skipSaveOnUnload = false;
      this.emitResources();
    }
  }

  public getSeafoodWholesalePrice(species: FishSpecies): number {
    return this.marketEconomy.getDynamicPrice(FISH_CONFIG[species].seafoodPlantPrice, species);
  }

  private createSeafoodContractTemplates(day: number): SupermarketContract[] {
    const cycle = Math.floor((day - 1) / 2);
    const pool: Array<{
      title: string;
      bonusGold: number;
      durationDays: number;
      reqs: Array<{ item: FishSpecies; required: number }>;
    }> = [
      {
        title: 'Lô Phi Lê Cá Tra Xuất Khẩu',
        bonusGold: 520,
        durationDays: 3,
        reqs: [{ item: 'pangasius', required: 25 }],
      },
      {
        title: 'Lô Cá Chép & Tra Đóng Gói Lạnh',
        bonusGold: 780,
        durationDays: 4,
        reqs: [
          { item: 'pangasius', required: 20 },
          { item: 'carp', required: 12 },
        ],
      },
      {
        title: 'Hợp Đồng Chế Biến Lô Đại (Đông Nam)',
        bonusGold: 1180,
        durationDays: 4,
        reqs: [
          { item: 'pangasius', required: 28 },
          { item: 'carp', required: 16 },
        ],
      },
      {
        title: 'Lô Thủy Sản Xuất Khẩu Cỡ Đại',
        bonusGold: 1350,
        durationDays: 5,
        reqs: [
          { item: 'pangasius', required: 30 },
          { item: 'carp', required: 15 },
        ],
      },
    ];

    const picked = [pool[cycle % pool.length], pool[(cycle + 2) % pool.length]];
    return picked.map((tpl) => {
      const seq = this.nextContractSeq++;
      const totalQty = tpl.reqs.reduce((s, r) => s + r.required, 0);
      return {
        id: `contract-${seq}`,
        code: `TS-${String(seq).padStart(2, '0')}`,
        title: tpl.title,
        requirements: tpl.reqs.map((r) => ({
          item: r.item,
          required: r.required,
          delivered: 0,
        })),
        bonusGold: tpl.bonusGold,
        durationDays: tpl.durationDays,
        daysRemaining: tpl.durationDays,
        issuedDay: day,
        completed: false,
        targetArea: 'seafood_plant',
        isSeafood: true,
        largeLotBonusRate:
          totalQty >= SEAFOOD_LARGE_LOT_MIN_QTY ? SEAFOOD_LARGE_LOT_BONUS : 0,
        deliveredValueGold: 0,
      };
    });
  }

  public ensureSeafoodContractsIfNeeded(day = this.gameDay): void {
    if (this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL) return;
    const activeSeafood = this.supermarketContracts.filter(
      (c) => c.targetArea === 'seafood_plant' && !c.completed,
    );
    if (activeSeafood.length >= 2) return;
    const fresh = this.createSeafoodContractTemplates(day).slice(0, 2 - activeSeafood.length);
    this.supermarketContracts = [...this.supermarketContracts, ...fresh];
    this.emitContracts();
  }

  public signSeafoodContract(contractId: string): boolean {
    if (this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.seafoodPlant.group.position.clone().add(new THREE.Vector3(0, 5.2, 0)),
        `Nhà Máy Thủy Sản mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    const contract = this.supermarketContracts.find(
      (c) => c.id === contractId && c.targetArea === 'seafood_plant' && !c.completed,
    );
    if (!contract || contract.acceptedBySales) return false;

    const activeSales =
      this.farmers.find(
        (f) =>
          f.profession === 'wholesale_sales' &&
          !f.isOnStrike &&
          !f.isDismissing() &&
          !f.isBusyEating,
      ) ?? null;

    contract.acceptedBySales = true;
    contract.acceptedBySalesId = activeSales?.id;
    if (activeSales && !activeSales.salesActiveContractId) {
      activeSales.salesActiveContractId = contract.id;
    }

    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      this.seafoodPlant.group.position.clone().add(new THREE.Vector3(0, 5.4, 0)),
      `Đã ký ${contract.code} — Khóa cá trong Nhà Kho!`,
      'water',
    );
    this.emitContracts();
    this.emitResources();
    this.emitInspector();
    return true;
  }

  public negotiateSeafoodContractWithSales(salesId?: string, contractId?: string): boolean {
    if (this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.seafoodPlant.group.position.clone().add(new THREE.Vector3(0, 5.2, 0)),
        `Nhà Máy Thủy Sản mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    const salesUnit =
      (salesId
        ? this.farmers.find(
            (f) =>
              f.id === salesId &&
              f.profession === 'wholesale_sales' &&
              !f.isOnStrike &&
              !f.isDismissing() &&
              !f.isBusyEating,
          )
        : undefined) ??
      this.farmers.find(
        (f) =>
          f.profession === 'wholesale_sales' &&
          !f.isOnStrike &&
          !f.isDismissing() &&
          !f.isBusyEating,
      );
    if (!salesUnit) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.seafoodPlant.group.position.clone().add(new THREE.Vector3(0, 5.0, 0)),
        'Cần tuyển Nhân Viên Bán Sỉ (Wholesale Sales) để đàm phán!',
        'warn',
      );
      return false;
    }

    this.ensureSeafoodContractsIfNeeded(this.gameDay);
    this.pendingNegotiateSeafoodContractId = contractId ?? null;
    salesUnit.commandSalesNegotiateSeafood(this);
    this.skipSaveOnUnload = false;
    this.audio.playCommand();
    this.emitInspector();
    return true;
  }

  public completeSalesSeafoodNegotiation(salesUnit: Farmer): {
    status: 'signed' | 'failed';
    contractCode?: string;
  } {
    this.ensureSeafoodContractsIfNeeded(this.gameDay);
    let contract = this.pendingNegotiateSeafoodContractId
      ? this.supermarketContracts.find(
          (c) =>
            c.id === this.pendingNegotiateSeafoodContractId &&
            c.targetArea === 'seafood_plant' &&
            !c.completed &&
            !c.acceptedBySales,
        )
      : undefined;
    this.pendingNegotiateSeafoodContractId = null;

    if (!contract) {
      contract = this.supermarketContracts
        .filter((c) => c.targetArea === 'seafood_plant' && !c.completed && !c.acceptedBySales)
        .sort((a, b) => b.bonusGold - a.bonusGold)[0];
    }

    if (!contract) {
      const fresh = this.createSeafoodContractTemplates(this.gameDay)[0];
      if (!fresh) return { status: 'failed' };
      this.supermarketContracts.push(fresh);
      contract = fresh;
    }

    contract.acceptedBySales = true;
    contract.acceptedBySalesId = salesUnit.id;
    salesUnit.salesActiveContractId = contract.id;

    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.seafoodPlant.triggerPulse();
    this.spawnFloatingText(
      this.seafoodPlant.group.position.clone().add(new THREE.Vector3(0, 5.6, 0)),
      `Sales đã ký ${contract.code} — Khóa giữ cá trong Nhà Kho!`,
      'gold',
    );
    this.emitContracts();
    this.emitResources();
    this.tryCoordinateSalesContract(salesUnit);
    this.emitInspector();
    return { status: 'signed', contractCode: contract.code };
  }

  private computeSalesLogisticsAlert(): string | null {
    if (this.getFarmLevel() < 4) return null;
    const activeSales = this.farmers.filter(
      (f) =>
        isSalesProfession(f.profession) &&
        !f.isOnStrike &&
        !f.isDismissing() &&
        !f.isBusyEating,
    );
    if (activeSales.length === 0) return null;

    const maxSalesLevel = activeSales.reduce((m, s) => Math.max(m, s.salesLevel), 1);
    const activeTrucks = this.vehicles.filter(
      (v): v is Truck => v instanceof Truck && !v.impounded,
    );
    const activeDrivers = this.farmers.filter(
      (f) => f.profession === 'driver' && !f.isOnStrike && !f.isDismissing(),
    );

    const eligibleContracts = this.supermarketContracts.filter((c) => {
      if (c.completed) return false;
      if (c.targetArea === 'seafood_plant' && this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL) {
        return false;
      }
      if (!c.acceptedBySales) {
        if (c.isVip) return false;
        if (c.targetArea === 'fine_dining' && maxSalesLevel < 2) return false;
        if (c.targetArea === 'grand_hotel' && maxSalesLevel < 3) return false;
      }
      const remTotal = c.requirements.reduce(
        (sum, r) => sum + Math.max(0, r.required - r.delivered),
        0,
      );
      if (remTotal <= 0) return false;
      if (c.acceptedBySales) return true;
      if (c.targetArea === 'seafood_plant') {
        return c.requirements.some(
          (r) =>
            r.required - r.delivered > 0 &&
            this.getBarnStockForTruckItem(r.item) - this.getEffectiveStream1Reserve(r.item) >= 5,
        );
      }
      return c.requirements.every((r) => {
        const rem = Math.max(0, r.required - r.delivered);
        const surplus = Math.max(
          0,
          this.getBarnStockForTruckItem(r.item) - this.getEffectiveStream1Reserve(r.item),
        );
        return surplus >= rem;
      });
    });

    const nonSeafoodEligible = eligibleContracts.filter((c) => c.targetArea !== 'seafood_plant');
    if (nonSeafoodEligible.length === 0) return null;

    if (activeTrucks.length === 0) {
      const minRentCost = Math.round(
        TRUCK_TIER_CONFIG.light.rentDaily *
          this.getMotorVehicleRentMultiplier('truck') *
          (1 - this.getActiveAccountantDiscount()),
      );
      if (activeDrivers.length > 0 && this.gold >= minRentCost) {
        return null;
      }
      return 'Sales cần ít nhất 1 Xe Tải tại Công ty Vận Tải để giao Hợp đồng!';
    }
    if (activeDrivers.length === 0) {
      return 'Sales cần tuyển Tài xế xe tải (55V) để điều xe giao Hợp đồng!';
    }

    const maxSingleCap = activeTrucks.reduce((m, t) => Math.max(m, t.capacity), 0);
    const sortedCaps = [...activeTrucks].map((t) => t.capacity).sort((a, b) => b - a);
    const multiTruckCap = (sortedCaps[0] ?? 0) + (sortedCaps[1] ?? 0) + (sortedCaps[2] ?? 0);

    for (const c of nonSeafoodEligible) {
      const remTotal = c.requirements.reduce(
        (sum, r) => sum + Math.max(0, r.required - r.delivered),
        0,
      );
      if (remTotal > maxSingleCap) {
        if (activeTrucks.length < 2) {
          return `${c.code} (${remTotal} kiện) vượt tải xe ${maxSingleCap} hàng — Cần thêm Xe tải hoặc Xe Đầu Kéo (35–45 hàng)!`;
        }
        if (activeDrivers.length < 2) {
          return `${c.code} (${remTotal} kiện) cần chia 2–3 xe chạy làn song song — Tuyển thêm Tài xế xe tải!`;
        }
        if (remTotal > multiTruckCap) {
          return `${c.code} (${remTotal} kiện) vượt tổng tải 3 làn xe hiện có (${multiTruckCap} hàng) — Cần nâng cấp Xe Tải Trung/Nặng/Siêu Tải!`;
        }
      }
    }
    return null;
  }

  public tryCoordinateSalesContract(salesUnit: Farmer): {
    status: 'none' | 'waiting' | 'coordinating' | 'dispatched';
    contractCode?: string;
  } {
    if (salesUnit.isBusyEating) return { status: 'none' };
    this.salesLogisticsAlert = this.computeSalesLogisticsAlert();
    if (this.getFarmLevel() < 4) return { status: 'none' };

    let activeTrucks = this.vehicles.filter(
      (v): v is Truck => v instanceof Truck && !v.impounded,
    );
    const activeDrivers = this.farmers.filter(
      (f) =>
        f.profession === 'driver' &&
        !f.isOnStrike &&
        !f.isDismissing() &&
        !f.isUnavailableForDispatch,
    );

    // Release orphaned contract bindings if a contract completed or vanished
    for (const t of activeTrucks) {
      if (t.assignedContractId) {
        const bound = this.supermarketContracts.find((c) => c.id === t.assignedContractId);
        if (!bound || bound.completed) {
          t.assignedContractId = null;
        }
      }
    }
    if (salesUnit.salesActiveContractId) {
      const cur = this.supermarketContracts.find((c) => c.id === salesUnit.salesActiveContractId);
      if (!cur || cur.completed) {
        salesUnit.salesActiveContractId = null;
      }
    }

    const matureTotals = this.getMaturePondFishTotals();
    const evalContract = (c: SupermarketContract) => {
      const isSeafood = c.targetArea === 'seafood_plant';
      const otherReserved = this.getContractReservedAmounts(c.id);
      let totalRem = 0;
      let totalReady = 0;
      for (const req of c.requirements) {
        const rem = Math.max(0, req.required - req.delivered);
        if (rem <= 0) continue;
        totalRem += rem;
        const keepMin = isSeafood
          ? 0
          : this.getEffectiveStream1Reserve(req.item) + (otherReserved[req.item] ?? 0);
        const pondExtra = isSeafood
          ? req.item === 'pangasius'
            ? matureTotals.pangasius
            : req.item === 'carp'
              ? matureTotals.carp
              : 0
          : 0;
        const avail = Math.max(0, this.getBarnStockForTruckItem(req.item) + pondExtra - keepMin);
        totalReady += Math.min(rem, avail);
      }
      const ratio = totalRem > 0 ? totalReady / totalRem : 0;
      return {
        contract: c,
        totalRem,
        totalReady,
        ratio,
        isFullReady: totalRem > 0 && totalReady >= totalRem,
      };
    };

    const isContractEligible = (c: SupermarketContract): boolean => {
      if (c.completed) return false;
      if (salesUnit.profession === 'retail_sales' && c.targetArea !== 'residential_area') {
        return false;
      }
      if (salesUnit.profession === 'wholesale_sales' && c.targetArea === 'residential_area') {
        return false;
      }
      // Respect Auto-Close B2B toggle for wholesale_sales
      if (
        salesUnit.profession === 'wholesale_sales' &&
        !this.autoCloseB2BContracts &&
        !c.acceptedBySales &&
        !c.vipPriority
      ) {
        return false;
      }
      if (c.targetArea === 'seafood_plant' && this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL) {
        return false;
      }
      if (c.targetArea !== 'seafood_plant' && activeDrivers.length === 0) {
        return false;
      }
      if (!c.acceptedBySales) {
        if (c.targetArea === 'fine_dining' && salesUnit.salesLevel < 2) return false;
        if (c.targetArea === 'grand_hotel' && salesUnit.salesLevel < 3) return false;
      }
      return c.requirements.some((r) => r.required - r.delivered > 0);
    };

    // 0. Keep coordinating any contract with an active truck or FishBoat already loaded/en-route
    let contract: SupermarketContract | undefined = this.supermarketContracts.find(
      (c) =>
        !c.completed &&
        (salesUnit.profession === 'retail_sales'
          ? c.targetArea === 'residential_area'
          : c.targetArea !== 'residential_area') &&
        ((c.targetArea === 'seafood_plant' &&
          this.fishBoat.state !== 'MOORED' &&
          this.fishBoat.assignedContractId === c.id) ||
          activeTrucks.some(
            (t) =>
              t.assignedContractId === c.id &&
              (t.getTotalCargo() > 0 || t.hasPendingLoadOrder() || t.truckState !== 'IDLE'),
          )),
    );

    // 1. Priority 1: Regular or VIP contracts with 100% required stock available
    // 2. Priority 2: VIP contracts with highest availability ratio >= 60%
    if (!contract) {
      const evaluated = this.supermarketContracts
        .filter(isContractEligible)
        .map(evalContract)
        .filter((e) => e.totalRem > 0);

      const peakScoreForContract = (c: SupermarketContract) =>
        c.requirements.some(
          (r) => r.required > r.delivered && this.marketEconomy.getMultiplier(r.item) >= 1.2,
        )
          ? 4500
          : 0;

      const priority1 = evaluated
        .filter((e) => e.isFullReady)
        .sort((a, b) => {
          const aScore =
            (a.contract.vipPriority ? 10000 : 0) +
            peakScoreForContract(a.contract) +
            (a.contract.isVip ? 2000 : 0) +
            (a.contract.acceptedBySales ? 1000 : 0) +
            a.contract.bonusGold;
          const bScore =
            (b.contract.vipPriority ? 10000 : 0) +
            peakScoreForContract(b.contract) +
            (b.contract.isVip ? 2000 : 0) +
            (b.contract.acceptedBySales ? 1000 : 0) +
            b.contract.bonusGold;
          return bScore - aScore;
        });

      const priority2 = evaluated
        .filter((e) => e.contract.isVip && e.ratio >= 0.6)
        .sort((a, b) => {
          const bPeak = peakScoreForContract(b.contract);
          const aPeak = peakScoreForContract(a.contract);
          if (bPeak !== aPeak) return bPeak - aPeak;
          if (Math.abs(b.ratio - a.ratio) > 0.001) return b.ratio - a.ratio;
          return b.contract.bonusGold - a.contract.bonusGold;
        });

      const fallbackAccepted = evaluated
        .filter((e) => e.contract.acceptedBySales && e.totalReady > 0)
        .sort((a, b) => b.ratio - a.ratio);

      contract =
        priority1[0]?.contract ?? priority2[0]?.contract ?? fallbackAccepted[0]?.contract;
    }

    if (!contract) {
      salesUnit.salesActiveContractId = null;
      return { status: 'none' };
    }

    if (!contract.acceptedBySales || (contract.isVip && !contract.vipPriority)) {
      contract.acceptedBySales = true;
      contract.acceptedBySalesId = salesUnit.id;
      if (contract.isVip) {
        contract.vipPriority = true;
      }
      salesUnit.salesActiveContractId = contract.id;
      this.emitContracts();
      this.emitResources();
      const targetBuilding =
        contract.targetArea === 'seafood_plant' ? this.seafoodPlant : this.supermarket;
      this.spawnFloatingText(
        targetBuilding.group.position.clone().add(new THREE.Vector3(0, 5.2, 0)),
        `NV Bán hàng đã chốt ${contract.code}!`,
        'gold',
      );
    } else {
      salesUnit.salesActiveContractId = contract.id;
    }

    const isSeafood = contract.targetArea === 'seafood_plant';
    if (isSeafood) {
      if (!this.isFishBoatAvailable()) {
        return { status: 'coordinating', contractCode: contract.code };
      }
      let remP = 0;
      let remC = 0;
      for (const req of contract.requirements) {
        const rem = Math.max(0, req.required - req.delivered);
        if (req.item === 'pangasius') remP += rem;
        else if (req.item === 'carp') remC += rem;
      }
      if (this.fishBoat.state !== 'MOORED') {
        if (this.fishBoat.state === 'SAILING_TO_PIER' || this.fishBoat.state === 'LOADING_FISH') {
          this.wakePondHarvestersForBoat(
            this.fishBoat.getStillNeeded().pangasius,
            this.fishBoat.getStillNeeded().carp,
          );
        }
        return { status: 'dispatched', contractCode: contract.code };
      }

      const availP = this.pangasiusStored + matureTotals.pangasius;
      const availC = this.carpStored + matureTotals.carp;
      if (availP + availC <= 0) {
        return { status: 'coordinating', contractCode: contract.code };
      }

      const cap = this.fishBoat.capacity;
      const needP = Math.min(cap, remP);
      const needC = Math.min(cap - needP, remC);
      const preloadP = Math.min(needP, this.pangasiusStored);
      if (preloadP > 0) this.pangasiusStored -= preloadP;
      const preloadC = Math.min(needC, this.carpStored);
      if (preloadC > 0) this.carpStored -= preloadC;

      this.fishBoat.dispatchForHarvest(
        this.navGrid,
        contract.id,
        needP,
        needC,
        preloadP,
        preloadC,
      );
      this.wakePondHarvestersForBoat(Math.max(0, needP - preloadP), Math.max(0, needC - preloadC));
      this.spawnFloatingText(
        this.fishBoat.group.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
        `Sales điều Tàu Chở Cá giao ${contract.code}!`,
        'water',
      );
      this.emitResources();
      this.emitFishBoat();
      return { status: 'dispatched', contractCode: contract.code };
    }

    if (activeDrivers.length === 0) {
      return { status: 'waiting', contractCode: contract.code };
    }
    const destArea: EastTownDeliveryArea = contract.targetArea ?? 'supermarket';

    const getTruckDriver = (t: Truck): Farmer | null => {
      if (t.driverId) {
        return (
          this.farmers.find(
            (f) =>
              f.id === t.driverId &&
              !f.isOnStrike &&
              !f.isDismissing() &&
              !f.isUnavailableForDispatch,
          ) ?? null
        );
      }
      return (
        this.farmers.find(
          (f) =>
            f.profession === 'driver' &&
            f.assignedTruckId === t.id &&
            !f.isOnStrike &&
            !f.isDismissing() &&
            !f.isUnavailableForDispatch &&
            (!f.attachedVehicle || f.attachedVehicle === t),
        ) ?? null
      );
    };

    const ensureTruckDriver = (t: Truck): Farmer | null => {
      const existing = getTruckDriver(t);
      if (existing) return existing;
      const freeDriver = this.findAvailableDriverForTruck(t);
      if (!freeDriver) return null;
      freeDriver.assignedTruckId = t.id;
      t.assignedDriverId = freeDriver.id;
      this.emitExpansion();
      this.emitInspector();
      return freeDriver;
    };

    const assignedTrucks = activeTrucks.filter((t) => t.assignedContractId === contract!.id);

    // Compute contract requirements not yet on/pending across all trucks assigned to this contract
    const otherReserved = this.getContractReservedAmounts(contract.id);
    const stillNeeded: Partial<Record<TruckCargoKey, number>> = {};
    let totalStillNeeded = 0;
    let loadableInBarn = 0;
    let estUncoveredValue = contract.bonusGold;
    for (const req of contract.requirements) {
      const rem = Math.max(0, req.required - req.delivered);
      let coveredByAssigned = 0;
      for (const t of assignedTrucks) {
        coveredByAssigned += (t.truckCargo[req.item] ?? 0) + (t.pendingLoadOrder[req.item] ?? 0);
      }
      const need = Math.max(0, rem - coveredByAssigned);
      if (need > 0) {
        stillNeeded[req.item] = need;
        totalStillNeeded += need;
        const keepMin = isSeafood
          ? 0
          : this.getEffectiveStream1Reserve(req.item) + (otherReserved[req.item] ?? 0);
        const avail = Math.max(0, this.getBarnStockForTruckItem(req.item) - keepMin);
        loadableInBarn += Math.min(need, avail);
        const def = TRUCK_CARGO_ITEMS.find((d) => d.key === req.item);
        estUncoveredValue += need * this.marketEconomy.getDynamicPrice(def?.supermarketPrice ?? 20, req.item);
      }
    }

    if (
      loadableInBarn <= 0 &&
      assignedTrucks.every((t) => t.getTotalCargo() === 0 && !t.hasPendingLoadOrder())
    ) {
      return { status: 'coordinating', contractCode: contract.code };
    }

    // Tight-fit idle truck assignment + Parallel 3-Lane Splitting + Auto-Rent when no idle truck fits
    const remainingCapacityOnAssigned = assignedTrucks.reduce(
      (sum, t) => sum + t.getRemainingCapacity(),
      0,
    );
    let uncoveredNeed = totalStillNeeded - remainingCapacityOnAssigned;
    if (uncoveredNeed > 0 && assignedTrucks.length < 3) {
      const idleCandidates = activeTrucks.filter((t) => {
        if (t.assignedContractId !== null || t.pendingReturnAfterTrip) return false;
        if (t.getTotalCargo() > 0 || t.hasPendingLoadOrder()) return false;
        if (t.truckState !== 'IDLE') return false;
        const pairedUnavailable =
          t.assignedDriverId &&
          this.farmers.some(
            (f) => f.id === t.assignedDriverId && f.isUnavailableForDispatch,
          );
        const hasFreeUnassignedDriver = activeDrivers.some(
          (d) =>
            !d.attachedVehicle &&
            !d.assignedTruckId &&
            d.taskState !== 'driverBoardingTruck' &&
            !d.isUnavailableForDispatch,
        );
        if (pairedUnavailable && !hasFreeUnassignedDriver) return false;
        const drv = getTruckDriver(t);
        if (drv && (drv.taskState === 'drivingTruck' || drv.taskState === 'driverBoardingTruck')) {
          return false;
        }
        return drv !== null || hasFreeUnassignedDriver;
      });

      const unattachedDriverCount = activeDrivers.filter(
        (d) =>
          !d.attachedVehicle &&
          !d.assignedTruckId &&
          d.taskState !== 'driverBoardingTruck' &&
          !d.isUnavailableForDispatch,
      ).length;
      let boardableBudget = unattachedDriverCount;
      const usableIdle = idleCandidates.filter((t) => {
        if (getTruckDriver(t)) return true;
        if (boardableBudget > 0) {
          boardableBudget--;
          return true;
        }
        return false;
      });

      const tryAutoRentTightFitTruck = (needQty: number, lane: 0 | 1 | 2): Truck | null => {
        if (this.getTruckCount() >= MAX_TRUCKS) return null;
        const freeDriver = this.farmers.find(
          (f) =>
            f.profession === 'driver' &&
            !f.isOnStrike &&
            !f.isDismissing() &&
            !f.isUnavailableForDispatch &&
            !f.attachedVehicle &&
            !f.assignedTruckId &&
            f.taskState !== 'driverBoardingTruck',
        );
        if (!freeDriver) return null;
        const fitTier: TruckTier =
          TRUCK_TIER_ORDER.find((tier) => TRUCK_TIER_CONFIG[tier].capacity >= needQty) ?? 'mega';
        const discount = 1 - this.getActiveAccountantDiscount();
        const rentCost = Math.round(
          TRUCK_TIER_CONFIG[fitTier].rentDaily *
            this.getMotorVehicleRentMultiplier('truck') *
            discount,
        );
        // Auto-rent whenever estimated contract value > daily rent and farm has gold for rent
        if (this.gold < rentCost || estUncoveredValue <= rentCost) return null;

        if (!this.acquireVehicle('truck', 'rent', 'transport_company', fitTier, false)) {
          return null;
        }
        const rented = this.vehicles[this.vehicles.length - 1];
        if (!(rented instanceof Truck)) return null;
        activeTrucks = this.vehicles.filter((v): v is Truck => v instanceof Truck && !v.impounded);
        freeDriver.assignedTruckId = rented.id;
        rented.assignedDriverId = freeDriver.id;
        rented.assignedContractId = contract!.id;
        rented.assignedLane = lane;
        this.spawnFloatingText(
          this.transportCompany.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
          `Sales tự động thuê ${TRUCK_TIER_CONFIG[fitTier].label} (${rentCost}V) giao ${contract!.code}!`,
          'gold',
        );
        this.emitExpansion();
        this.emitInspector();
        return rented;
      };

      const pickFreeLoadingLane = (): 0 | 1 | 2 => {
        const used = new Set(assignedTrucks.map((t) => t.assignedLane));
        for (const candidate of [0, 1, 2] as const) {
          if (!used.has(candidate)) return candidate;
        }
        return (assignedTrucks.length % 3) as 0 | 1 | 2;
      };

      // Assign up to 3 idle trucks (or auto-rent 1 tight-fit if none available)
      const remainingPool = [...usableIdle];
      while (uncoveredNeed > 0 && assignedTrucks.length < 3) {
        const lane = pickFreeLoadingLane();
        const tightFitIdx = remainingPool
          .map((t, idx) => ({ t, idx }))
          .filter((item) => item.t.capacity >= uncoveredNeed)
          .sort((a, b) => {
            if (a.t.capacity !== b.t.capacity) return a.t.capacity - b.t.capacity;
            return (getTruckDriver(b.t) ? 1 : 0) - (getTruckDriver(a.t) ? 1 : 0);
          })[0]?.idx;

        if (tightFitIdx !== undefined) {
          const picked = remainingPool.splice(tightFitIdx, 1)[0];
          picked.assignedContractId = contract.id;
          picked.assignedLane = lane;
          assignedTrucks.push(picked);
          uncoveredNeed = Math.max(0, uncoveredNeed - picked.capacity);
          break;
        }

        if (remainingPool.length > 0) {
          remainingPool.sort((a, b) => {
            if (a.capacity !== b.capacity) return b.capacity - a.capacity;
            return (getTruckDriver(b) ? 1 : 0) - (getTruckDriver(a) ? 1 : 0);
          });
          const picked = remainingPool.shift()!;
          picked.assignedContractId = contract.id;
          picked.assignedLane = lane;
          assignedTrucks.push(picked);
          uncoveredNeed = Math.max(0, uncoveredNeed - picked.capacity);
          continue;
        }

        const autoRented = tryAutoRentTightFitTruck(uncoveredNeed, lane);
        if (autoRented) {
          assignedTrucks.push(autoRented);
          uncoveredNeed = Math.max(0, uncoveredNeed - autoRented.capacity);
        }
        break;
      }
    }

    if (assignedTrucks.length === 0) {
      return { status: 'waiting', contractCode: contract.code };
    }

    let anyDispatched = false;
    let anyWaitingDriver = false;

    for (const truck of assignedTrucks) {
      const driver = ensureTruckDriver(truck);
      if (!driver || driver.isUnavailableForDispatch) {
        anyWaitingDriver = true;
        continue;
      }
      if (
        driver.taskState === 'drivingTruck' ||
        driver.taskState === 'driverBoardingTruck' ||
        truck.truckState === 'DRIVING_TO_DESTINATION' ||
        truck.truckState === 'UNLOADING' ||
        truck.truckState === 'RETURNING_TO_BASE'
      ) {
        anyDispatched = true;
        continue;
      }

      const truckPending = truck.getPendingLoadTotal();
      const truckCargoTotal = truck.getTotalCargo();
      const workerLoadingThisTruck = this.farmers.some(
        (f) =>
          f.targetLoadingTruckId === truck.id &&
          (f.taskState === 'fetchingTruckCargo' || f.taskState === 'carryingTruckCargo'),
      );
      const readyToDeliver =
        truckPending === 0 &&
        truckCargoTotal > 0 &&
        !workerLoadingThisTruck &&
        (truck.getRemainingCapacity() <= 0 || totalStillNeeded <= 0 || loadableInBarn <= 0);

      if (readyToDeliver) {
        if (truck.isAtDeliveryZone(destArea)) {
          truck.truckState = 'UNLOADING';
          truck.unloadTimer = 3.5;
          truck.loadingTimer = 0;
          truck.targetDestination = destArea;
          anyDispatched = true;
          continue;
        }
        truck.truckState = 'DRIVING_TO_DESTINATION';
        truck.loadingTimer = 0;
        truck.targetDestination = destArea;
        this.driveTruckToTarget(
          truck.id,
          contract.isVip || isSeafood || destArea !== 'supermarket' ? 'vip_delivery' : 'supermarket',
          true,
          destArea,
          truck.assignedLane,
        );
        anyDispatched = true;
        continue;
      }

      if (truckCargoTotal === 0 && truckPending === 0 && totalStillNeeded === 0) {
        truck.assignedContractId = null;
        if (truck.group.position.distanceTo(truck.parkPosition) > 1.2) {
          this.driveTruckToTarget(truck.id, 'park', true, 'supermarket', truck.assignedLane, 'parking_for_rest');
        }
        continue;
      }

      if (truckCargoTotal === 0 && truckPending === 0 && loadableInBarn === 0) {
        continue;
      }

      if (!truck.isAtLoadingBay()) {
        this.driveTruckToTarget(truck.id, 'loading_bay', true, 'supermarket', truck.assignedLane);
        continue;
      }

      // Queue slice of stillNeeded onto this truck up to its remaining capacity
      if (totalStillNeeded > 0 && truck.getRemainingCapacity() > 0 && loadableInBarn > 0) {
        let capLeft = truck.getRemainingCapacity();
        const sliceOrder: Partial<Record<TruckCargoKey, number>> = {};
        let sliceCount = 0;
        for (const def of TRUCK_CARGO_ITEMS) {
          if (capLeft <= 0) break;
          const want = stillNeeded[def.key] ?? 0;
          if (want <= 0) continue;
          const keepMin = isSeafood
            ? 0
            : this.getEffectiveStream1Reserve(def.key) + (otherReserved[def.key] ?? 0);
          const avail = Math.max(0, this.getBarnStockForTruckItem(def.key) - keepMin);
          const take = Math.min(want, capLeft, avail);
          if (take > 0) {
            sliceOrder[def.key] = take;
            sliceCount += take;
            capLeft -= take;
            stillNeeded[def.key] = want - take;
            totalStillNeeded -= take;
            loadableInBarn = Math.max(0, loadableInBarn - take);
          }
        }
        if (sliceCount > 0) {
          this.confirmTruckLoadOrder(truck.id, sliceOrder, {
            respectReserve: !isSeafood,
            forSeafoodContract: isSeafood,
            targetArea: destArea,
            silent: true,
          });
        }
      }

      if (truck.hasPendingLoadOrder() && truck.canLoad()) {
        this.dispatchIdleLoadersForTruck(truck);
      }
    }

    if (anyWaitingDriver && !anyDispatched) {
      return { status: 'waiting', contractCode: contract.code };
    }
    if (anyDispatched) {
      return { status: 'dispatched', contractCode: contract.code };
    }
    return { status: 'coordinating', contractCode: contract.code };
  }

  // --- Supermarket B2B Contracts & Wholesale Logistics ---
  private initDayOneContracts(): void {
    this.nextContractSeq = 1;
    this.supermarketContracts = this.generateSupermarketContractsForDay(1);
    if (this.getFarmLevel() >= FISH_POND_REQUIRED_LEVEL) {
      this.ensureSeafoodContractsIfNeeded(1);
    }
  }

  private generateSupermarketContractsForDay(day: number): SupermarketContract[] {
    const cycle = Math.floor((day - 1) / 2);
    const farmLv = this.getFarmLevel();

    type ContractTpl = {
      title: string;
      bonusGold: number;
      durationDays: 2 | 3 | 4;
      reqs: Array<{ item: TruckCargoKey; required: number }>;
      targetArea?: 'supermarket' | 'fine_dining' | 'grand_hotel' | 'residential_area';
      isVip?: boolean;
    };

    const residentialTemplates: ContractTpl[] = [
      {
        title: 'Đơn Hàng Dân Sinh — Lương Thực & Trứng',
        bonusGold: 240,
        durationDays: 2,
        targetArea: 'residential_area',
        reqs: [
          { item: 'wheat', required: 10 },
          { item: 'corn', required: 8 },
          { item: 'eggs', required: 6 },
        ],
      },
      {
        title: 'Đơn Hàng Dân Sinh — Ngũ Cốc Phố Mới',
        bonusGold: 260,
        durationDays: 2,
        targetArea: 'residential_area',
        reqs: [
          { item: 'wheat', required: 12 },
          { item: 'corn', required: 10 },
        ],
      },
    ];
    if (farmLv >= CROP_CONFIG.carrot.requiredLevel) {
      residentialTemplates.push({
        title: 'Đơn Hàng Dân Sinh — Rau Củ & Trứng Tươi',
        bonusGold: 300,
        durationDays: 3,
        targetArea: 'residential_area',
        reqs: [
          { item: 'carrot', required: 10 },
          { item: 'corn', required: 8 },
          { item: 'eggs', required: 6 },
        ],
      });
    }
    if (farmLv >= CROP_CONFIG.tomato.requiredLevel) {
      residentialTemplates.push({
        title: 'Đơn Hàng Dân Sinh — Vườn Sạch Gia Đình',
        bonusGold: 340,
        durationDays: 3,
        targetArea: 'residential_area',
        reqs: [
          { item: 'tomato', required: 8 },
          { item: 'carrot', required: 8 },
          { item: 'eggs', required: 6 },
        ],
      });
    }
    if (farmLv >= CROP_CONFIG.potato.requiredLevel) {
      residentialTemplates.push({
        title: 'Đơn Hàng Dân Sinh — Giỏ Thực Phẩm Khu Dân Cư',
        bonusGold: 380,
        durationDays: 3,
        targetArea: 'residential_area',
        reqs: [
          { item: 'potato', required: 10 },
          { item: 'tomato', required: 6 },
          { item: 'wheat', required: 8 },
        ],
      });
    }

    const commercialTemplates: ContractTpl[] = [
      {
        title: 'Đại Siêu Thị — Lô Bánh Mì & Bột Mì Lớn',
        bonusGold: 620,
        durationDays: 3,
        targetArea: 'supermarket',
        reqs: [
          { item: 'bread', required: 14 },
          { item: 'flour', required: 10 },
          { item: 'eggs', required: 10 },
        ],
      },
      {
        title: 'Siêu Thị Tổng Hợp — Sữa Bò & Phô Mai',
        bonusGold: 780,
        durationDays: 3,
        targetArea: 'supermarket',
        reqs: [
          { item: 'milk', required: 14 },
          { item: 'cheese', required: 10 },
          { item: 'wheat', required: 10 },
        ],
      },
      {
        title: 'Hợp đồng Fine Dining VIP',
        bonusGold: 980,
        durationDays: 3,
        targetArea: 'fine_dining',
        isVip: true,
        reqs: [
          { item: farmLv >= FISH_POND_REQUIRED_LEVEL ? 'pangasius' : 'corn', required: 16 },
          { item: 'bread', required: 12 },
          { item: 'eggs', required: 12 },
        ],
      },
      {
        title: 'Hợp đồng Grand Hotel 5 Sao VIP',
        bonusGold: 1320,
        durationDays: 4,
        targetArea: 'grand_hotel',
        isVip: true,
        reqs: [
          { item: 'cheese', required: 12 },
          { item: 'bread', required: 16 },
          { item: 'milk', required: 16 },
        ],
      },
      {
        title: 'Chuỗi Siêu Thị — Lô Nông Sản & Chế Biến',
        bonusGold: 740,
        durationDays: 3,
        targetArea: 'supermarket',
        reqs: [
          { item: 'wheat', required: 12 },
          { item: 'corn', required: 10 },
          { item: 'flour', required: 8 },
          { item: 'bread', required: 8 },
        ],
      },
    ];

    if (farmLv >= CROP_CONFIG.carrot.requiredLevel) {
      commercialTemplates.push({
        title: 'Siêu Thị Xanh — Lô Cà Rốt & Sữa Bò',
        bonusGold: 680,
        durationDays: 3,
        targetArea: 'supermarket',
        reqs: [
          { item: 'carrot', required: 16 },
          { item: 'milk', required: 10 },
          { item: 'corn', required: 8 },
        ],
      });
    }
    if (farmLv >= CROP_CONFIG.tomato.requiredLevel) {
      commercialTemplates.push({
        title: 'Fine Dining — Tiệc Cà Chua & Bánh Nướng VIP',
        bonusGold: 940,
        durationDays: 3,
        targetArea: 'fine_dining',
        isVip: true,
        reqs: [
          { item: 'tomato', required: 14 },
          { item: 'bread', required: 12 },
          { item: 'cheese', required: 8 },
        ],
      });
    }
    if (farmLv >= CROP_CONFIG.potato.requiredLevel) {
      commercialTemplates.push({
        title: 'Grand Hotel — Đại Tiệc Khoai Tây & Cá VIP',
        bonusGold: 1180,
        durationDays: 4,
        targetArea: 'grand_hotel',
        isVip: true,
        reqs: [
          { item: 'potato', required: 16 },
          { item: 'tomato', required: 10 },
          { item: farmLv >= FISH_POND_REQUIRED_LEVEL ? 'carp' : 'milk', required: 12 },
        ],
      });
    }

    const resPick = residentialTemplates[cycle % residentialTemplates.length];
    const com1 = commercialTemplates[(cycle * 2) % commercialTemplates.length];
    const com2 = commercialTemplates[(cycle * 2 + 1) % commercialTemplates.length];
    return [resPick, com1, com2].map((tpl) => {
      const seq = this.nextContractSeq++;
      const requirements: SupermarketContractRequirement[] = tpl.reqs.map((r) => ({
        item: r.item,
        required: r.required,
        delivered: 0,
      }));
      return {
        id: `contract-${seq}`,
        code: tpl.isVip ? `VIP-${String(seq).padStart(2, '0')}` : `HĐ-${String(seq).padStart(2, '0')}`,
        title: tpl.title,
        requirements,
        bonusGold: tpl.bonusGold,
        durationDays: tpl.durationDays,
        daysRemaining: tpl.durationDays,
        issuedDay: day,
        completed: false,
        isVip: tpl.isVip,
        vipPriority: false,
        targetArea: tpl.targetArea ?? 'supermarket',
      };
    });
  }

  private advanceSupermarketContractsForNewDay(nextDay: number): void {
    if (this.getFarmLevel() < 4) return;
    const updated: SupermarketContract[] = [];
    for (const c of this.supermarketContracts) {
      if (c.completed) continue;
      const rem = c.daysRemaining - 1;
      if (rem > 0) {
        updated.push({ ...c, daysRemaining: rem });
      }
    }
    this.supermarketContracts = updated;

    // Issue 3 fresh B2B & Residential contracts every 2 game days (Day 1, 3, 5, ...)
    if (nextDay % 2 === 1) {
      const fresh = this.generateSupermarketContractsForDay(nextDay);
      this.supermarketContracts = [...this.supermarketContracts, ...fresh];
      this.spawnFloatingText(
        this.supermarket.group.position.clone().add(new THREE.Vector3(0, 5.2, 0)),
        'Siêu Thị & Khu Dân Cư vừa phát hành 3 Hợp đồng mới!',
        'gold',
      );
    }
    if (this.getFarmLevel() >= FISH_POND_REQUIRED_LEVEL) {
      this.ensureSeafoodContractsIfNeeded(nextDay);
    }
  }

  private emitContracts(): void {
    this.callbacks.onContractsChange?.(
      this.supermarketContracts.map((c) => ({
        ...c,
        requirements: c.requirements.map((r) => ({ ...r })),
      })),
    );
  }

  public selectTruckById(truckId: string | null): void {
    this.selectedTruckId = truckId;
    this.callbacks.onTruckSelect?.(truckId);
  }

  public onTruckArrivedAtLoadingBay(truck: Truck): void {
    const isSilent = this.silentTruckIds.delete(truck.id);
    this.barn.triggerPulse();
    truck.loadingTimer = 0;

    if (truck.pendingReturnAfterTrip) {
      truck.truckState = 'IDLE';
      truck.targetDestination = null;
      truck.assignedContractId = null;
      truck.clearAllPendingLoadOrder();
      this.returnRentedVehicle(truck.id);
      return;
    }

    truck.truckState = truck.hasPendingLoadOrder() ? 'LOADING' : 'IDLE';
    if (!truck.hasPendingLoadOrder()) {
      truck.targetDestination = null;
    }
    if (!isSilent) {
      this.selectTruckById(truck.id);
      this.audio.playSelect();
      this.spawnFloatingText(
        truck.group.position.clone().add(new THREE.Vector3(0, 2.8, 0)),
        'Xe Tải tới Bãi bốc hàng — Chọn hàng chất lên xe!',
        'seed',
      );
      this.openShop('truck_loading');
    } else {
      const boundContract = truck.assignedContractId
        ? this.supermarketContracts.find((c) => c.id === truck.assignedContractId && !c.completed)
        : null;
      const sales =
        (boundContract?.targetArea === 'residential_area'
          ? this.farmers.find(
              (f) =>
                f.profession === 'retail_sales' &&
                !f.isOnStrike &&
                !f.isDismissing() &&
                !f.isBusyEating,
            )
          : this.farmers.find(
              (f) =>
                f.profession === 'wholesale_sales' &&
                !f.isOnStrike &&
                !f.isDismissing() &&
                !f.isBusyEating,
            )) ??
        this.farmers.find(
          (f) =>
            isSalesProfession(f.profession) &&
            !f.isOnStrike &&
            !f.isDismissing() &&
            !f.isBusyEating,
        );
      if (sales) {
        this.tryCoordinateSalesContract(sales);
      } else if (truck.assignedContractId) {
        truck.assignedContractId = null;
      }
    }
    this.emitExpansion();
    this.emitInspector();
  }

  public onTruckArrivedAtSupermarket(truck: Truck): void {
    const isSilent = this.silentTruckIds.delete(truck.id);
    this.supermarket.triggerPulse();
    if (truck.getTotalCargo() > 0) {
      truck.truckState = 'UNLOADING';
      truck.unloadTimer = 3.5;
      truck.targetDestination = 'supermarket';
      this.audio.playSelect();
      this.spawnFloatingText(
        this.supermarket.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        'Xe Tải tới Bến Siêu Thị — Đang tự động dỡ hàng (3.5s)...',
        'gold',
      );
      this.emitExpansion();
      this.emitInspector();
      return;
    }

    truck.truckState = 'IDLE';
    truck.targetDestination = null;
    this.emitExpansion();
    this.emitContracts();
    this.emitResources();
    if (!isSilent) {
      this.audio.playSelect();
      this.selectTruckById(truck.id);
      this.openShop('supermarket');
    } else if (!truck.hasPendingLoadOrder()) {
      truck.truckState = 'RETURNING_TO_BASE';
      truck.targetDestination = 'loading_bay';
      this.driveTruckToTarget(truck.id, 'loading_bay', true, 'supermarket', truck.assignedLane);
    }
  }

  public onTruckArrivedAtVipDeliveryBay(truck: Truck): void {
    const isSilent = this.silentTruckIds.delete(truck.id);
    const area =
      truck.getDetectedDeliveryArea() ??
      (truck.targetDestination &&
      truck.targetDestination !== 'loading_bay' &&
      truck.targetDestination !== 'park'
        ? truck.targetDestination
        : 'supermarket');
    const atSeafoodPlant = area === 'seafood_plant';
    if (atSeafoodPlant) {
      this.seafoodPlant.triggerPulse();
    } else if (area === 'supermarket') {
      this.supermarket.triggerPulse();
    }

    if (truck.getTotalCargo() > 0) {
      truck.truckState = 'UNLOADING';
      truck.unloadTimer = 3.5;
      truck.targetDestination = area;
      this.audio.playSelect();
      this.spawnFloatingText(
        truck.group.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
        atSeafoodPlant
          ? 'Xe Tải tới Bến Thủy Sản — Đang dỡ cá (3.5s)...'
          : 'Xe Tải tới Bến dỡ hàng — Đang tự động dỡ hàng (3.5s)...',
        atSeafoodPlant ? 'water' : 'gold',
      );
      this.emitExpansion();
      this.emitInspector();
      return;
    }

    truck.truckState = 'IDLE';
    truck.targetDestination = null;
    this.emitContracts();
    this.emitResources();
    this.emitExpansion();
    if (atSeafoodPlant && !isSilent) {
      this.audio.playSelect();
      this.selectTruckById(truck.id);
      this.openShop('seafood_plant');
      return;
    }
    if (isSilent && !truck.hasPendingLoadOrder()) {
      truck.truckState = 'RETURNING_TO_BASE';
      truck.targetDestination = 'loading_bay';
      this.driveTruckToTarget(truck.id, 'loading_bay', true, 'supermarket', truck.assignedLane);
    }
  }

  public hasWaitingContractForTruck(truck: Truck): boolean {
    if (this.getFarmLevel() < 4 || truck.pendingReturnAfterTrip) return false;
    const activeSales = this.farmers.filter(
      (f) =>
        isSalesProfession(f.profession) &&
        !f.isOnStrike &&
        !f.isDismissing() &&
        !f.isBusyEating,
    );
    const maxSalesLv = activeSales.reduce((m, s) => Math.max(m, s.salesLevel), 1);

    return this.supermarketContracts.some((c) => {
      if (c.completed || c.targetArea === 'seafood_plant') return false;
      if (!c.acceptedBySales) {
        if (!this.autoCloseB2BContracts) return false;
        if (activeSales.length === 0) return false;
        if (c.targetArea === 'fine_dining' && maxSalesLv < 2) return false;
        if (c.targetArea === 'grand_hotel' && maxSalesLv < 3) return false;
      }
      const otherReserved = this.getContractReservedAmounts(c.id);
      return c.requirements.some((req) => {
        const rem = Math.max(0, req.required - req.delivered);
        if (rem <= 0) return false;
        const keepMin =
          this.getEffectiveStream1Reserve(req.item) + (otherReserved[req.item] ?? 0);
        return this.getBarnStockForTruckItem(req.item) - keepMin > 0;
      });
    });
  }

  private completeTruckUnloading(truck: Truck): void {
    const area =
      truck.getDetectedDeliveryArea() ??
      (truck.targetDestination &&
      truck.targetDestination !== 'loading_bay' &&
      truck.targetDestination !== 'park'
        ? truck.targetDestination
        : 'supermarket');
    const isSeafoodBay = area === 'seafood_plant';
    const hadCargoDelivered = truck.getTotalCargo() > 0;

    const completedCount = this.fulfillContractsFromTruck(truck);
    const remaining = truck.unloadAllTruckCargo();
    const salesUnit = this.findActiveSalesUnit('wholesale_sales');
    const saleMultiplier = this.getSalesPriceMultiplier(salesUnit);
    let wholesaleGold = 0;
    const parts: string[] = [];
    for (const def of TRUCK_CARGO_ITEMS) {
      const q = remaining[def.key] ?? 0;
      if (q <= 0) continue;
      let unitPrice = this.marketEconomy.getDynamicPrice(def.supermarketPrice, def.key);
      if (isSeafoodBay && (def.key === 'pangasius' || def.key === 'carp')) {
        unitPrice = this.getSeafoodWholesalePrice(def.key);
      } else if (area === 'fine_dining' || area === 'grand_hotel') {
        unitPrice = this.marketEconomy.getDynamicPrice(
          Math.max(def.supermarketPrice, def.marketPrice),
          def.key,
        );
      }
      this.marketEconomy.recordSale(def.key, q);
      wholesaleGold += Math.round(q * unitPrice * saleMultiplier);
      parts.push(`${q} ${def.label}`);
    }

    if (wholesaleGold > 0) {
      this.recordSalesTransaction(salesUnit, wholesaleGold);
      this.gold += wholesaleGold;
      this.recordFinance(
        'income',
        'supermarket_wholesale',
        isSeafoodBay ? 'Bán sỉ Nhà Máy Thủy Sản' : 'Bán sỉ & Hợp đồng Siêu Thị',
        wholesaleGold,
        parts.join(', '),
      );
      (isSeafoodBay ? this.seafoodPlant : this.supermarket).triggerPulse();
      this.audio.playCoin();
      this.spawnFloatingText(
        truck.group.position.clone().add(new THREE.Vector3(0, 3.4, 0)),
        `Dỡ xong hàng +${wholesaleGold}V!`,
        isSeafoodBay ? 'water' : 'gold',
      );
    } else if (completedCount > 0) {
      this.audio.playCoin();
    }

    let activeDriver: Farmer | null = null;
    if (truck.driverId) {
      const driver = this.farmers.find(
        (f) => f.id === truck.driverId && f.profession === 'driver' && !f.isDismissing(),
      );
      if (driver) {
        activeDriver = driver;
        if (hadCargoDelivered) {
          this.recordDriverDeliveryKpi(driver);
          driver.consecutiveTrips += 1;
        }
      }
    }

    truck.clearAllPendingLoadOrder();
    truck.assignedContractId = null;
    truck.unloadTimer = 0;
    truck.loadingTimer = 0;

    const mustEatAfter3Trips =
      Boolean(activeDriver && activeDriver.consecutiveTrips >= DRIVER_MAX_CONSECUTIVE_TRIPS);

    if (mustEatAfter3Trips) {
      truck.truckState = 'RETURNING_TO_BASE';
      truck.targetDestination = 'park';
      this.spawnFloatingText(
        truck.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
        `Tài xế chạy đủ ${DRIVER_MAX_CONSECUTIVE_TRIPS} chuyến — Về Bãi đỗ & đi ăn cơm!`,
        'farmer',
      );
      const parkedOk = this.driveTruckToTarget(
        truck.id,
        'park',
        true,
        'supermarket',
        truck.assignedLane,
        'parking_for_eat',
      );
      if (!parkedOk) {
        truck.truckState = 'IDLE';
        truck.targetDestination = null;
      }
    } else if (truck.pendingReturnAfterTrip) {
      truck.truckState = 'RETURNING_TO_BASE';
      truck.targetDestination = 'loading_bay';
      const returned = this.driveTruckToTarget(
        truck.id,
        'loading_bay',
        true,
        'supermarket',
        truck.assignedLane,
      );
      if (!returned) {
        truck.truckState = 'IDLE';
        truck.targetDestination = null;
      }
    } else if (this.hasWaitingContractForTruck(truck)) {
      truck.truckState = 'RETURNING_TO_BASE';
      truck.targetDestination = 'loading_bay';
      const chained = this.driveTruckToTarget(
        truck.id,
        'loading_bay',
        true,
        'supermarket',
        truck.assignedLane,
        'none',
      );
      if (!chained) {
        truck.truckState = 'IDLE';
        truck.targetDestination = null;
      }
    } else {
      truck.truckState = 'RETURNING_TO_BASE';
      truck.targetDestination = 'park';
      const parkedOk = this.driveTruckToTarget(
        truck.id,
        'park',
        true,
        'supermarket',
        truck.assignedLane,
        'parking_for_rest',
      );
      if (!parkedOk) {
        truck.truckState = 'IDLE';
        truck.targetDestination = null;
      }
    }

    this.skipSaveOnUnload = false;
    this.emitContracts();
    this.emitResources();
    this.emitExpansion();
    this.emitInspector();
  }

  public repaintTruck(truckId: string, paintHex: string): boolean {
    const truck = this.findTruckById(truckId);
    if (!truck) return false;
    if (truck.isRented) {
      this.audio.playWarn();
      this.spawnFloatingText(
        truck.group.position.clone().add(new THREE.Vector3(0, 2.6, 0)),
        'Chỉ xe mua đứt mới được sơn đổi màu!',
        'warn',
      );
      return false;
    }
    truck.setPaintColor(paintHex);
    this.audio.playPlant();
    this.skipSaveOnUnload = false;
    this.emitExpansion();
    return true;
  }

  private findAvailableDriverForTruck(truck: Truck): Farmer | null {
    const preferred =
      truck.assignedDriverId
        ? this.farmers.find(
            (f) =>
              f.id === truck.assignedDriverId &&
              f.profession === 'driver' &&
              !f.isOnStrike &&
              !f.isDismissing() &&
              !f.isUnavailableForDispatch &&
              (!f.attachedVehicle || f.attachedVehicle === truck),
          )
        : null;
    if (preferred) return preferred;

    const unassigned = this.farmers.find(
      (f) =>
        f.profession === 'driver' &&
        !f.isOnStrike &&
        !f.isDismissing() &&
        !f.isUnavailableForDispatch &&
        !f.attachedVehicle &&
        !f.assignedTruckId &&
        f.taskState !== 'driverBoardingTruck',
    );
    if (unassigned) return unassigned;

    return (
      this.farmers.find(
        (f) =>
          f.profession === 'driver' &&
          !f.isOnStrike &&
          !f.isDismissing() &&
          !f.isUnavailableForDispatch &&
          !f.attachedVehicle &&
          f.taskState !== 'driverBoardingTruck' &&
          f.taskState !== 'drivingTruck',
      ) ?? null
    );
  }

  public boardIdleDriverOnTruck(truckId: string): boolean {
    const truck = this.findTruckById(truckId);
    if (!truck) return false;
    if (truck.driverId) {
      this.audio.playSelect();
      return true;
    }
    const driver = this.findAvailableDriverForTruck(truck);
    if (!driver) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.transportCompany.group.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
        'Hiện không có Tài xế rảnh để điều động!',
        'warn',
      );
      return false;
    }
    driver.assignedTruckId = truck.id;
    truck.assignedDriverId = driver.id;
    if (truck.group.position.distanceTo(truck.parkPosition) > 2.2) {
      driver.commandDriverBringTruckToParking(truck, this);
    } else {
      driver.commandBoardVehicle(truck, this);
    }
    this.audio.playCommand();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public driveTruckToTarget(
    truckId: string,
    target: 'loading_bay' | 'supermarket' | 'vip_delivery' | 'park',
    silent = false,
    targetArea: NonNullable<SupermarketContract['targetArea']> = 'supermarket',
    laneIndex?: 0 | 1 | 2,
    phaseAfterPark: 'none' | 'parking_for_rest' | 'parking_for_eat' = 'none',
  ): boolean {
    if (this.getFarmLevel() < 4) {
      if (!silent) this.audio.playWarn();
      return false;
    }
    const truck = this.findTruckById(truckId);
    if (!truck) return false;
    if (truck.impounded) {
      if (!silent) this.audio.playWarn();
      return false;
    }

    let driver: Farmer | null = truck.driverId
      ? this.farmers.find((f) => f.id === truck.driverId) ?? null
      : null;

    if (!driver) {
      driver = this.findAvailableDriverForTruck(truck);
      if (!driver) {
        if (!silent) {
          this.audio.playWarn();
          this.spawnFloatingText(
            truck.group.position.clone().add(new THREE.Vector3(0, 2.8, 0)),
            'Chưa có Tài xế rảnh! Hãy tuyển Tài xế tại Trung tâm Lao động.',
            'warn',
          );
        }
        return false;
      }
    }

    if (driver.isUnavailableForDispatch) {
      return false;
    }

    if (driver.isOnStrike) {
      if (!silent) {
        this.audio.playWarn();
        this.spawnFloatingText(driver.getHeadWorldPosition(), 'Tài xế đang đình công!', 'warn');
      }
      return false;
    }

    if (silent) {
      this.silentTruckIds.add(truck.id);
    } else {
      this.silentTruckIds.delete(truck.id);
    }

    const pickLoadingLane = (): 0 | 1 | 2 => {
      if (laneIndex === 0 || laneIndex === 1 || laneIndex === 2) return laneIndex;
      const lanes: Array<0 | 1 | 2> = [0, 1, 2];
      for (const candidate of lanes) {
        const spot = getLoadingBayLanePosition(candidate);
        const occupied = this.vehicles.some(
          (v) =>
            v instanceof Truck &&
            v.id !== truck.id &&
            !v.impounded &&
            (Math.hypot(v.group.position.x - spot.x, v.group.position.z - spot.z) < 2.2 ||
              (v.assignedLane === candidate && v.isAtLoadingBay())),
        );
        if (!occupied) return candidate;
      }
      return (truck.assignedLane ?? 0) as 0 | 1 | 2;
    };

    const pickFreeDeliveryLane = (area: EastTownDeliveryArea): 0 | 1 => {
      if (laneIndex === 0 || laneIndex === 1) return laneIndex;
      const lane0Spot = getEastTownDeliveryLane(area, 0);
      const lane0Busy = this.vehicles.some(
        (v) =>
          v instanceof Truck &&
          v.id !== truck.id &&
          !v.impounded &&
          (Math.hypot(v.group.position.x - lane0Spot.x, v.group.position.z - lane0Spot.z) < 2.6 ||
            (v.assignedLane === 0 && v.isAtDeliveryZone(area))),
      );
      return lane0Busy ? 1 : 0;
    };

    let dest: THREE.Vector3;
    if (target === 'loading_bay') {
      const lane = pickLoadingLane();
      truck.assignedLane = lane;
      truck.targetDestination = 'loading_bay';
      const spot = getLoadingBayLanePosition(lane);
      dest = new THREE.Vector3(spot.x, 0, spot.z);
    } else if (target === 'park') {
      truck.targetDestination = 'park';
      dest = truck.parkPosition.clone();
    } else {
      const area: EastTownDeliveryArea = target === 'supermarket' ? 'supermarket' : targetArea;
      const lane = pickFreeDeliveryLane(area);
      truck.assignedLane = lane;
      truck.targetDestination = area;
      const spot = getEastTownDeliveryLane(area, lane);
      dest = new THREE.Vector3(spot.x, 0, spot.z);
    }

    const effectivePhase =
      target === 'park' && phaseAfterPark === 'none'
        ? driver.consecutiveTrips >= DRIVER_MAX_CONSECUTIVE_TRIPS
          ? 'parking_for_eat'
          : 'parking_for_rest'
        : phaseAfterPark;

    const ok = driver.commandDriverBoardAndDrive(
      truck,
      dest,
      target === 'vip_delivery' ? 'delivery_bay' : target,
      this,
      effectivePhase,
    );
    if (!ok) return false;
    if (!silent) this.audio.playCommand();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public resumeSavedTruckDrive(truck: Truck): void {
    const dest = truck.targetDestination;
    if (dest === 'park') {
      const drv = truck.driverId ? this.farmers.find((f) => f.id === truck.driverId) : null;
      const phase =
        drv && (drv.driverTaskPhase === 'parking_for_eat' || drv.consecutiveTrips >= DRIVER_MAX_CONSECUTIVE_TRIPS)
          ? 'parking_for_eat'
          : 'parking_for_rest';
      this.driveTruckToTarget(truck.id, 'park', true, 'supermarket', truck.assignedLane, phase);
    } else if (truck.truckState === 'RETURNING_TO_BASE' || dest === 'loading_bay') {
      this.driveTruckToTarget(truck.id, 'loading_bay', true, 'supermarket', truck.assignedLane);
    } else {
      const area: EastTownDeliveryArea = dest ?? 'supermarket';
      this.driveTruckToTarget(
        truck.id,
        area === 'supermarket' ? 'supermarket' : 'vip_delivery',
        true,
        area,
        truck.assignedLane,
      );
    }
  }

  public confirmTruckLoadOrder(
    truckId: string,
    order: Partial<Record<TruckCargoKey, number>>,
    options?: {
      respectReserve?: boolean;
      forSeafoodContract?: boolean;
      targetArea?: EastTownDeliveryArea;
      silent?: boolean;
    },
  ): boolean {
    const truck = this.findTruckById(truckId);
    if (!truck || !truck.isAtLoadingBay()) {
      if (!options?.silent) {
        this.audio.playWarn();
        this.spawnFloatingText(
          this.barn.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
          'Hãy lái Xe Tải vào Bãi Bốc Hàng trước!',
          'warn',
        );
      }
      return false;
    }

    // Clamp each item by actual Barn stock (minus Stream 1 reserves and other contracts when Sales automates)
    const reservedFish = this.getReservedSeafoodFish();
    const otherContractReserved = this.getContractReservedAmounts(
      truck.assignedContractId ?? undefined,
    );
    const sanitized: Partial<Record<TruckCargoKey, number>> = {};
    let totalRequested = 0;
    for (const def of TRUCK_CARGO_ITEMS) {
      const want = Math.max(0, Math.floor(order[def.key] ?? 0));
      let keepMin = 0;
      if (!options?.forSeafoodContract && options?.respectReserve) {
        keepMin =
          this.getEffectiveStream1Reserve(def.key) + (otherContractReserved[def.key] ?? 0);
        if (def.key === 'pangasius') keepMin = Math.max(keepMin, reservedFish.pangasius);
        else if (def.key === 'carp') keepMin = Math.max(keepMin, reservedFish.carp);
      }
      const inBarn = Math.max(0, this.getBarnStockForTruckItem(def.key) - keepMin);
      const count = Math.min(want, inBarn);
      if (count > 0) {
        sanitized[def.key] = count;
        totalRequested += count;
      }
    }

    if (totalRequested <= 0) {
      if (!options?.silent) this.audio.playWarn();
      return false;
    }

    const queued = truck.queueLoadOrder(sanitized);
    if (queued <= 0) {
      if (!options?.silent) {
        this.audio.playWarn();
        this.spawnFloatingText(
          truck.group.position.clone().add(new THREE.Vector3(0, 2.8, 0)),
          `Thùng Xe Tải đã đầy tối đa ${truck.capacity} đơn vị!`,
          'warn',
        );
      }
      return false;
    }

    truck.truckState = 'LOADING';
    truck.loadingTimer = 0;
    if (options?.targetArea) {
      truck.targetDestination = options.targetArea;
    } else if (
      !truck.targetDestination ||
      truck.targetDestination === 'loading_bay' ||
      truck.targetDestination === 'park'
    ) {
      const boundContract = truck.assignedContractId
        ? this.supermarketContracts.find((c) => c.id === truck.assignedContractId && !c.completed)
        : null;
      if (boundContract?.targetArea) {
        truck.targetDestination = boundContract.targetArea;
      } else {
        const queuedKeys = Object.keys(sanitized) as TruckCargoKey[];
        const onlyFish =
          queuedKeys.length > 0 &&
          queuedKeys.every((k) => k === 'pangasius' || k === 'carp') &&
          this.getFarmLevel() >= FISH_POND_REQUIRED_LEVEL;
        truck.targetDestination = onlyFish ? 'seafood_plant' : 'supermarket';
      }
    }

    const dispatched = this.dispatchIdleLoadersForTruck(truck);
    if (!options?.silent) {
      this.audio.playCommand();
      this.spawnFloatingText(
        truck.group.position.clone().add(new THREE.Vector3(0, 2.8, 0)),
        dispatched > 0
          ? `Đặt lệnh bốc ${queued} kiện (${dispatched} Khuân vác đang ra kho bưng hàng)`
          : `Đã đặt lệnh bốc ${queued} kiện — Tuyển Công nhân khuân vác để bốc lên xe`,
        'seed',
      );
    }
    this.skipSaveOnUnload = false;
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  private dispatchIdleLoadersForTruck(truck: Truck): number {
    if (!truck.isAtLoadingBay() || !truck.hasPendingLoadOrder() || !truck.canLoad()) {
      return 0;
    }
    // Strict role isolation: ONLY Công nhân khuân vác (porter) loads trucks; Công nhân xưởng (worker) stays inside factories.
    const availablePorters = this.farmers.filter(
      (f) =>
        f.profession === 'porter' &&
        !f.isOnStrike &&
        !f.attachedVehicle &&
        !f.isDismissing() &&
        !f.targetLoadingTruckId &&
        (f.taskState === 'idle' ||
          f.taskState === 'porterWaiting' ||
          f.taskState === 'porterUnloadingServiceTruck'),
    );

    let count = 0;
    for (const porter of availablePorters) {
      if (!truck.hasPendingLoadOrder() || !truck.canLoad()) break;
      if (porter.commandLoadTruckCrate(truck, this)) {
        count++;
      }
    }
    return count;
  }

  private dispatchPendingTruckLoads(): void {
    for (const v of this.vehicles) {
      if (!(v instanceof Truck) || v.impounded) continue;
      if (v.isAtLoadingBay() && v.hasPendingLoadOrder() && v.canLoad()) {
        const dispatched = this.dispatchIdleLoadersForTruck(v);
        if (dispatched > 0) {
          this.emitExpansion();
          this.emitInspector();
        }
      } else if (
        !this.isOnStrike &&
        v.truckState === 'IDLE' &&
        !v.driverId &&
        !v.pendingReturnAfterTrip &&
        v.getTotalCargo() === 0 &&
        !v.hasPendingLoadOrder() &&
        v.group.position.distanceTo(v.parkPosition) > 2.2
      ) {
        const someoneBoardingThis = this.farmers.some(
          (f) => f.taskState === 'driverBoardingTruck' && f.assignedTruckId === v.id,
        );
        if (!someoneBoardingThis) {
          const driver = this.findAvailableDriverForTruck(v);
          if (
            driver &&
            (driver.taskState === 'idle' ||
              driver.taskState === 'driverWaitingAtRest' ||
              driver.taskState === 'driverGoingToRest')
          ) {
            driver.commandDriverBringTruckToParking(v, this);
            this.emitExpansion();
            this.emitInspector();
          }
        }
      }
    }
  }

  private updateTruckLogisticsLoop(simDelta: number): void {
    // Proactive Wholesale B2B scanning: every 10s OR immediately when idle truck rests in 5-slot lot
    if (this.getFarmLevel() >= 4 && !this.isOnStrike) {
      this.wholesaleScanTimer += simDelta;
      const hasIdleParkedTruck = this.vehicles.some(
        (v) =>
          v instanceof Truck &&
          !v.impounded &&
          !v.pendingReturnAfterTrip &&
          v.truckState === 'IDLE' &&
          !v.assignedContractId &&
          v.getTotalCargo() === 0 &&
          !v.hasPendingLoadOrder(),
      );
      const scanInterval = this.unlockedTechs.has('mech_exec_training') ? 5 : 10;
      const idleScanInterval = this.unlockedTechs.has('mech_exec_training') ? 1.25 : 2.5;
      if (
        this.wholesaleScanTimer >= scanInterval ||
        (hasIdleParkedTruck && this.wholesaleScanTimer >= idleScanInterval)
      ) {
        this.wholesaleScanTimer = 0;
        const ws = this.findActiveSalesUnit('wholesale_sales');
        if (ws && !ws.isBusyEating) {
          const created = this.runWholesaleProactiveMarketing(ws);
          if (created && this.autoCloseB2BContracts) {
            this.tryCoordinateSalesContract(ws);
          }
        }
      }
    }

    for (const v of this.vehicles) {
      if (!(v instanceof Truck) || v.impounded) continue;

      if (
        v.pendingReturnAfterTrip &&
        v.truckState === 'IDLE' &&
        v.getTotalCargo() === 0 &&
        !v.hasPendingLoadOrder()
      ) {
        this.returnRentedVehicle(v.id);
        continue;
      }

      if (v.truckState === 'UNLOADING') {
        v.unloadTimer = Math.min(6.0, v.unloadTimer) - simDelta;
        if (v.unloadTimer <= 0 || v.getTotalCargo() <= 0) {
          this.completeTruckUnloading(v);
        }
        continue;
      }

      if (v.truckState === 'LOADING') {
        if (!v.isAtLoadingBay()) {
          if (!v.hasPendingLoadOrder() && v.getTotalCargo() <= 0) {
            v.truckState = 'IDLE';
            v.loadingTimer = 0;
          }
          continue;
        }

        v.loadingTimer += simDelta;
        const workerLoadingThisTruck = this.farmers.some(
          (f) =>
            f.targetLoadingTruckId === v.id &&
            (f.taskState === 'fetchingTruckCargo' || f.taskState === 'carryingTruckCargo'),
        );

        const forcedByTimeout = v.loadingTimer >= 8.0;
        if (forcedByTimeout) {
          for (const f of this.farmers) {
            if (f.targetLoadingTruckId === v.id) {
              f.cancelTruckCrateLoading(v.id, this);
            }
          }
          v.clearAllPendingLoadOrder();
        } else if (v.hasPendingLoadOrder() || workerLoadingThisTruck) {
          continue;
        }

        if (v.getTotalCargo() <= 0) {
          v.truckState = 'IDLE';
          v.loadingTimer = 0;
          continue;
        }

        const driver = v.driverId
          ? this.farmers.find((f) => f.id === v.driverId && !f.isOnStrike && !f.isDismissing())
          : null;
        if (!driver || driver.taskState === 'drivingTruck') continue;

        const contract = v.assignedContractId
          ? this.supermarketContracts.find((c) => c.id === v.assignedContractId && !c.completed)
          : null;

        if (!forcedByTimeout && contract && v.getRemainingCapacity() > 0 && v.loadingTimer < 6.0) {
          const isSeafood = contract.targetArea === 'seafood_plant';
          const otherReserved = this.getContractReservedAmounts(contract.id);
          const canQueueMore = contract.requirements.some((req) => {
            const onBoard = v.truckCargo[req.item] ?? 0;
            const rem = Math.max(0, req.required - req.delivered - onBoard);
            if (rem <= 0) return false;
            const keepMin = isSeafood
              ? 0
              : this.getEffectiveStream1Reserve(req.item) + (otherReserved[req.item] ?? 0);
            return this.getBarnStockForTruckItem(req.item) - keepMin > 0;
          });
          if (canQueueMore) continue;
        }

        const destArea: EastTownDeliveryArea =
          v.targetDestination &&
          v.targetDestination !== 'loading_bay' &&
          v.targetDestination !== 'park'
            ? v.targetDestination
            : contract?.targetArea ?? 'supermarket';

        v.loadingTimer = 0;
        v.truckState = 'DRIVING_TO_DESTINATION';
        v.targetDestination = destArea;
        this.driveTruckToTarget(
          v.id,
          contract?.isVip || destArea !== 'supermarket' ? 'vip_delivery' : 'supermarket',
          true,
          destArea,
          v.assignedLane,
        );
      }
    }
  }

  public unloadTruckItemToBarn(truckId: string, item: TruckCargoKey, qty: number): boolean {
    const truck = this.findTruckById(truckId);
    if (!truck || !truck.isAtLoadingBay()) return false;
    const removed = truck.unloadTruckItem(item, qty);
    if (removed <= 0) return false;
    this.refundBarnStockFromTruck(item, removed);
    this.audio.playSelect();
    this.emitExpansion();
    return true;
  }

  public fulfillContractsFromTruck(truck: Truck): number {
    let completedContracts = 0;
    let totalDeliveredGold = 0;
    let totalBonusGold = 0;
    let deliverySalesUnit: Farmer | null = null;
    let deliveredVipGoods = false;
    let deliveredSeafoodGoods = false;

    for (const contract of this.supermarketContracts) {
      if (
        contract.completed ||
        (contract.isVip && !contract.acceptedBySales && !contract.vipPriority) ||
        !truck.isAtDeliveryZone(contract.targetArea ?? 'supermarket')
      ) {
        continue;
      }
      const salesUnit = contract.acceptedBySalesId
        ? this.farmers.find((f) => f.id === contract.acceptedBySalesId) ?? null
        : null;
      const negotiationBonus = salesUnit?.salesNegotiationBonusPct ?? 0;
      const levelBonus = 1 + Math.max(0, (salesUnit?.level ?? 1) - 1) * 0.05;
      const isSeafood = contract.targetArea === 'seafood_plant';
      for (const req of contract.requirements) {
        const needed = req.required - req.delivered;
        if (needed <= 0) continue;
        const onTruck = truck.truckCargo[req.item] ?? 0;
        if (onTruck <= 0) continue;

        const take = truck.unloadTruckItem(req.item, Math.min(needed, onTruck));
        if (take > 0) {
          deliverySalesUnit ??= salesUnit;
          deliveredVipGoods ||= Boolean(contract.isVip);
          deliveredSeafoodGoods ||= isSeafood;
          req.delivered += take;
          const def = TRUCK_CARGO_ITEMS.find((d) => d.key === req.item);
          const baseUnitPrice = isSeafood
            ? FISH_CONFIG[req.item as FishSpecies].seafoodPlantPrice
            : contract.isVip
              ? (def?.marketPrice ?? 20)
              : (def?.supermarketPrice ?? 20);
          const unitPrice = this.marketEconomy.getDynamicPrice(baseUnitPrice, req.item);
          this.marketEconomy.recordSale(req.item, take);
          const techContractMult =
            contract.targetArea !== 'residential_area' && this.unlockedTechs.has('mech_exec_training')
              ? 1.05
              : 1;
          const itemGold = Math.round(
            take * unitPrice * (1 + negotiationBonus) * levelBonus * techContractMult,
          );
          totalDeliveredGold += itemGold;
          if (isSeafood) {
            contract.deliveredValueGold = (contract.deliveredValueGold ?? 0) + itemGold;
          }
        }
      }

      const allDone = contract.requirements.every((r) => r.delivered >= r.required);
      if (allDone) {
        contract.completed = true;
        contract.vipPriority = false;
        completedContracts++;
        for (const v of this.vehicles) {
          if (v instanceof Truck && v.assignedContractId === contract.id) {
            v.assignedContractId = null;
          }
        }
        if (salesUnit) {
          deliverySalesUnit = salesUnit;
          if (salesUnit.salesActiveContractId === contract.id) {
            salesUnit.salesActiveContractId = null;
          }
        }
        const salesVipFactor = salesUnit?.salesLevel === 5 ? 1.1 : 1;
        const farmVipFactor = contract.isVip ? 1 + getVipLevelBonusRate(this.getFarmLevel()) : 1;
        const vipBonusMultiplier = salesVipFactor * farmVipFactor;
        const techContractMult =
          contract.targetArea !== 'residential_area' && this.unlockedTechs.has('mech_exec_training')
            ? 1.05
            : 1;
        const largeLotBonus =
          isSeafood && contract.largeLotBonusRate
            ? Math.round((contract.deliveredValueGold ?? 0) * contract.largeLotBonusRate)
            : 0;
        const contractBonus =
          Math.round(contract.bonusGold * vipBonusMultiplier * techContractMult) +
          Math.round(largeLotBonus * techContractMult);
        totalBonusGold += contractBonus;
        this.recordFinance(
          'income',
          'supermarket_wholesale',
          isSeafood
            ? 'Bán sỉ Nhà Máy Thủy Sản'
            : contract.isVip
              ? 'Giao Hợp đồng VIP'
              : 'Bán sỉ & Hợp đồng Siêu Thị',
          contractBonus,
          largeLotBonus > 0
            ? `Thưởng hoàn thành ${contract.code} (+15% lô lớn: +${largeLotBonus}V)`
            : `Thưởng hoàn thành ${contract.code} (${contract.title})`,
        );
      }
    }

    if (totalDeliveredGold > 0 || totalBonusGold > 0) {
      this.recordSalesTransaction(deliverySalesUnit, totalDeliveredGold + totalBonusGold);
    }

    if (totalDeliveredGold > 0) {
      this.gold += totalDeliveredGold;
      this.recordFinance(
        'income',
        'supermarket_wholesale',
        deliveredSeafoodGoods
          ? 'Bán sỉ Nhà Máy Thủy Sản'
          : deliveredVipGoods
            ? 'Giao hàng Hợp đồng VIP'
            : 'Bán sỉ & Hợp đồng Siêu Thị',
        totalDeliveredGold,
        deliveredSeafoodGoods
          ? 'Giao cá sỉ Nhà Máy Thủy Sản'
          : 'Giao hàng theo hợp đồng B2B (+30%)',
      );
    }

    if (totalBonusGold > 0) {
      this.gold += totalBonusGold;
      this.settleUnpaidMealCost();
      (deliveredSeafoodGoods ? this.seafoodPlant : this.supermarket).triggerPulse();
      this.audio.playCoin();
      this.spawnFloatingText(
        truck.group.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
        `HOÀN THÀNH HỢP ĐỒNG! +${totalDeliveredGold + totalBonusGold}V (Thưởng +${totalBonusGold}V)`,
        'gold',
      );
    } else if (totalDeliveredGold > 0) {
      (deliveredSeafoodGoods ? this.seafoodPlant : this.supermarket).triggerPulse();
      this.audio.playCoin();
      this.spawnFloatingText(
        truck.group.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
        `Giao hợp đồng +${totalDeliveredGold}V`,
        'gold',
      );
    }

    if (totalDeliveredGold > 0 || totalBonusGold > 0) {
      this.skipSaveOnUnload = false;
      this.emitResources();
      this.emitContracts();
      this.emitExpansion();
    }
    return completedContracts;
  }

  public sellSeafoodTruckItem(truckId: string, species: FishSpecies, qty: number): boolean {
    const truck = this.findTruckById(truckId);
    if (!truck || !truck.isAtDeliveryZone('seafood_plant')) {
      this.audio.playWarn();
      return false;
    }
    const sold = truck.unloadTruckItem(species, qty);
    if (sold <= 0) return false;
    this.marketEconomy.recordSale(species, sold);
    const unitPrice = this.getSeafoodWholesalePrice(species);
    const salesUnit = this.findActiveSalesUnit('wholesale_sales');
    const revenue = Math.round(sold * unitPrice * this.getSalesPriceMultiplier(salesUnit));
    this.recordSalesTransaction(salesUnit, revenue);
    this.gold += revenue;
    const label = FISH_CONFIG[species].label;
    this.recordFinance(
      'income',
      'supermarket_wholesale',
      'Bán sỉ Nhà Máy Thủy Sản',
      revenue,
      `Bán sỉ ${sold} ${label} (${unitPrice}V/con)`,
    );
    this.seafoodPlant.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.seafoodPlant.group.position.clone().add(new THREE.Vector3(0, 5.2, 0)),
      `+${revenue}V (${sold} ${label} · Thủy Sản)`,
      'water',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitExpansion();
    return true;
  }

  public sellAllSeafoodTruckFish(truckId: string): boolean {
    const truck = this.findTruckById(truckId);
    if (!truck || !truck.isAtDeliveryZone('seafood_plant')) {
      this.audio.playWarn();
      return false;
    }
    this.fulfillContractsFromTruck(truck);
    const salesUnit = this.findActiveSalesUnit('wholesale_sales');
    const saleMultiplier = this.getSalesPriceMultiplier(salesUnit);
    let totalGold = 0;
    const parts: string[] = [];
    for (const sp of ['pangasius', 'carp'] as FishSpecies[]) {
      const q = truck.truckCargo[sp] ?? 0;
      if (q > 0) {
        const sold = truck.unloadTruckItem(sp, q);
        if (sold > 0) {
          this.marketEconomy.recordSale(sp, sold);
          totalGold += Math.round(sold * this.getSeafoodWholesalePrice(sp) * saleMultiplier);
          parts.push(`${sold} ${FISH_CONFIG[sp].label}`);
        }
      }
    }
    if (totalGold > 0) {
      this.recordSalesTransaction(salesUnit, totalGold);
      this.gold += totalGold;
      this.recordFinance(
        'income',
        'supermarket_wholesale',
        'Bán sỉ Nhà Máy Thủy Sản',
        totalGold,
        parts.join(', '),
      );
      this.seafoodPlant.triggerPulse();
      this.audio.playCoin();
      this.spawnFloatingText(
        this.seafoodPlant.group.position.clone().add(new THREE.Vector3(0, 5.4, 0)),
        `Bán sỉ Nhà Máy Thủy Sản +${totalGold}V!`,
        'water',
      );
      this.skipSaveOnUnload = false;
      this.emitResources();
      this.emitExpansion();
      return true;
    }
    return false;
  }

  public sellTruckWholesaleItem(truckId: string, item: TruckCargoKey, qty: number): boolean {
    const truck = this.findTruckById(truckId);
    if (!truck || !truck.isAtUnloadingZone()) {
      this.audio.playWarn();
      return false;
    }
    const sold = truck.unloadTruckItem(item, qty);
    if (sold <= 0) return false;
    this.marketEconomy.recordSale(item, sold);
    const def = TRUCK_CARGO_ITEMS.find((d) => d.key === item);
    const unitPrice = this.marketEconomy.getDynamicPrice(def?.supermarketPrice ?? 20, item);
    const salesUnit = this.findActiveSalesUnit('wholesale_sales');
    const revenue = Math.round(sold * unitPrice * this.getSalesPriceMultiplier(salesUnit));
    this.recordSalesTransaction(salesUnit, revenue);
    this.gold += revenue;
    this.recordFinance(
      'income',
      'supermarket_wholesale',
      'Bán sỉ & Hợp đồng Siêu Thị',
      revenue,
      `Bán sỉ ${sold} ${def?.label ?? item} (${unitPrice}V/đv)`,
    );
    this.supermarket.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.supermarket.group.position.clone().add(new THREE.Vector3(0, 4.6, 0)),
      `+${revenue}V (${sold} ${def?.label ?? item} · Siêu Thị)`,
      'gold',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitExpansion();
    return true;
  }

  public sellAllTruckWholesale(truckId: string): boolean {
    const truck = this.findTruckById(truckId);
    if (!truck || !truck.isAtUnloadingZone()) {
      this.audio.playWarn();
      return false;
    }

    this.fulfillContractsFromTruck(truck);
    const remaining = truck.unloadAllTruckCargo();
    let totalGold = 0;
    const parts: string[] = [];
    for (const def of TRUCK_CARGO_ITEMS) {
      const q = remaining[def.key] ?? 0;
      if (q > 0) {
        this.marketEconomy.recordSale(def.key, q);
        totalGold += q * this.marketEconomy.getDynamicPrice(def.supermarketPrice, def.key);
        parts.push(`${q} ${def.label}`);
      }
    }

    if (totalGold > 0) {
      this.gold += totalGold;
      this.recordFinance(
        'income',
        'supermarket_wholesale',
        'Bán sỉ & Hợp đồng Siêu Thị',
        totalGold,
        parts.join(', '),
      );
      this.supermarket.triggerPulse();
      this.audio.playCoin();
      this.spawnFloatingText(
        this.supermarket.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
        `Bán sỉ Siêu Thị +${totalGold}V!`,
        'gold',
      );
      this.skipSaveOnUnload = false;
      this.emitResources();
      this.emitExpansion();
      return true;
    }
    return false;
  }

  public hasActiveAccountant(): boolean {
    return this.farmers.some((f) => f.profession === 'accountant' && !f.isOnStrike);
  }

  private getActiveAccountantDiscount(): number {
    const accountant = this.farmers.find(
      (f) => f.profession === 'accountant' && !f.isOnStrike && !f.isDismissing(),
    );
    return accountant ? ACCOUNTANT_DISCOUNT_RATE : 0;
  }

  private getActiveAccountantPayrollDiscount(): number {
    const accountant = this.farmers.find(
      (f) => f.profession === 'accountant' && !f.isOnStrike && !f.isDismissing(),
    );
    return accountant ? getAccountantLevelDiscount(accountant.level) : 0;
  }

  public openShop(shop: ServiceModalType): void {
    this.callbacks.onOpenShop(shop);
  }

  public openLandExpansionModal(lotId: string): void {
    this.callbacks.onOpenLandModal?.(lotId);
    this.callbacks.onOpenShop('land_expansion');
  }

  public openPlannedPlotModal(plotId: string): void {
    this.callbacks.onOpenLandModal?.(plotId);
    this.callbacks.onOpenShop('land_expansion');
  }

  public openLivestockLotModal(lotId: string): void {
    this.callbacks.onOpenLivestockLotModal?.(lotId);
    this.callbacks.onOpenShop('livestock_lot');
  }

  public openFishPondModal(pondId: string): void {
    const pond = this.findFishPondById(pondId);
    if (pond) {
      this.setSelectedFishPond(pond);
      this.emitInspector();
    }
    this.callbacks.onOpenFishPondModal?.(pondId);
    this.callbacks.onOpenShop('fish_pond');
  }

  public spawnFloatingText(worldPos: THREE.Vector3, text: string, tone: FloatingTextTone): void {
    this.callbacks.onFloatingText(worldPos, text, tone);
  }

  public playSound(sound: 'plant' | 'harvest' | 'coin' | 'warn' | 'till' | 'hoe'): void {
    if (sound === 'plant') this.audio.playPlant();
    else if (sound === 'harvest') this.audio.playHarvest();
    else if (sound === 'coin') this.audio.playCoin();
    else if (sound === 'warn') this.audio.playWarn();
    else if (sound === 'till') this.audio.playTillEnginePulse();
    else if (sound === 'hoe') this.audio.playHoeStrike();
  }

  private rejectBusyEatingFarmer(farmer: Farmer): boolean {
    return farmer.isUnavailableForDispatch;
  }

  // --- Assignment & Direct Command Actions ---
  public assignPlotTask(plotId: string, farmerId: string, cropType: CropType): boolean {
    const plot = this.findPlotById(plotId);
    const farmer = this.farmers.find((f) => f.id === farmerId);
    if (!plot || !farmer) return false;
    if (farmer.isOnStrike) {
      this.audio.playWarn();
      this.spawnFloatingText(farmer.getHeadWorldPosition(), 'Đang đình công — Cần trả nợ lương!', 'warn');
      return false;
    }
    if (this.rejectBusyEatingFarmer(farmer)) return false;

    if (plot.assignedFarmerId && plot.assignedFarmerId !== farmer.id) {
      const prev = this.farmers.find((f) => f.id === plot.assignedFarmerId);
      if (prev) {
        prev.clearAssignment(this);
        prev.cancelAction();
      }
    }

    farmer.assignToPlot(plot, cropType, this);
    this.audio.playCommand();
    this.spawnFloatingText(
      plot.position.clone().add(new THREE.Vector3(0, 2.1, 0)),
      `${farmer.name} -> ${CROP_CONFIG[cropType].label}`,
      'farmer',
    );
    this.skipSaveOnUnload = false;
    this.emitInspector();
    return true;
  }

  public clearPlotAssignment(plotId: string): void {
    const plot = this.findPlotById(plotId);
    if (!plot) return;
    if (plot.assignedFarmerId) {
      const f = this.farmers.find((item) => item.id === plot.assignedFarmerId);
      if (f) {
        f.clearAssignment(this);
        f.cancelAction();
      }
    }
    plot.assignedFarmerId = null;
    this.emitInspector();
  }

  public selectPlotById(plotId: string): void {
    const plot = plotId ? this.findPlotById(plotId) : null;
    this.setSelectedPlot(plot);
    this.emitInspector();
  }

  public assignPenTask(penId: string, farmerId: string): boolean {
    const pen = this.findPenById(penId);
    const farmer = this.farmers.find((f) => f.id === farmerId);
    if (!pen || !farmer) return false;
    if (pen.progressionLocked) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pen.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `${pen.label} mở khóa ở Trang trại Lv.${pen.requiredFarmLevel}!`,
        'warn',
      );
      return false;
    }
    if (pen.bankLocked) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pen.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `${pen.label} đang bị Ngân Hàng niêm phong!`,
        'warn',
      );
      return false;
    }
    if (farmer.isOnStrike) {
      this.audio.playWarn();
      this.spawnFloatingText(farmer.getHeadWorldPosition(), 'Đang đình công — Cần trả nợ lương!', 'warn');
      return false;
    }
    if (this.rejectBusyEatingFarmer(farmer)) return false;

    if (pen.assignedFarmerId && pen.assignedFarmerId !== farmer.id) {
      const prev = this.farmers.find((f) => f.id === pen.assignedFarmerId);
      if (prev) {
        prev.clearAssignment(this);
        prev.cancelAction();
      }
    }

    farmer.assignToPen(pen, this);
    this.audio.playCommand();
    this.spawnFloatingText(
      pen.position.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `${farmer.name} -> ${pen.label}`,
      'farmer',
    );
    this.skipSaveOnUnload = false;
    this.emitInspector();
    return true;
  }

  public clearPenAssignment(penId: string): void {
    const pen = this.findPenById(penId);
    if (!pen) return;
    if (pen.assignedFarmerId) {
      const f = this.farmers.find((item) => item.id === pen.assignedFarmerId);
      if (f) {
        f.clearAssignment(this);
        f.cancelAction();
      }
    }
    pen.assignedFarmerId = null;
    this.emitInspector();
  }

  public selectPenById(penId: string): void {
    const pen = penId ? this.findPenById(penId) : null;
    this.setSelectedPen(pen);
    this.emitInspector();
  }

  public rentProcessorPlant(processorId: string): boolean {
    const proc = this.findProcessorById(processorId);
    if (!proc || proc.isRented) return false;
    if (proc.progressionLocked) {
      this.audio.playWarn();
      this.spawnFloatingText(
        proc.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `Khu Chế Biến mở khóa ở Trang trại Lv.${proc.requiredFarmLevel} (800 EXP)!`,
        'warn',
      );
      return false;
    }
    const factor = 1 - this.getActiveAccountantDiscount();
    const cost = Math.round(proc.dailyRent * factor);
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        proc.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `Cần ${cost} Vàng để thuê ${proc.label}!`,
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    proc.rentPlant(this.gameDay);
    this.recordFinance(
      'expense',
      'factory_rent',
      'Tiền thuê xưởng sản xuất',
      cost,
      `Thuê ${proc.label} (${proc.dailyRent}V/ngày)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      proc.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
      `Đã thuê ${proc.label} (-${cost}V) · Tối đa ${MAX_WORKERS_PER_PLANT} Công nhân!`,
      'gold',
    );
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return true;
  }

  public returnProcessorPlant(processorId: string): boolean {
    const proc = this.findProcessorById(processorId);
    if (!proc || !proc.isRented) return false;
    for (const wid of [...proc.assignedWorkerIds]) {
      const worker = this.farmers.find((f) => f.id === wid);
      if (worker) {
        worker.clearAssignment(this);
        worker.cancelAction();
      }
    }
    proc.returnPlant();
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      proc.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
      `Đã trả ${proc.label} (Ngưng phí thuê xưởng)`,
      'warn',
    );
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return true;
  }

  public assignProcessorTask(
    processorId: string,
    workerId: string,
    recipeId?: ProcessingRecipeId,
  ): boolean {
    const proc = this.findProcessorById(processorId);
    const worker = this.farmers.find((f) => f.id === workerId);
    if (!proc || !worker) return false;
    if (proc.progressionLocked) {
      this.audio.playWarn();
      this.spawnFloatingText(
        proc.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `Khu Chế Biến mở khóa ở Trang trại Lv.${proc.requiredFarmLevel} (800 EXP)!`,
        'warn',
      );
      return false;
    }
    if (!proc.isRented) {
      this.audio.playWarn();
      this.spawnFloatingText(
        proc.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `Cần thuê ${proc.label} (${proc.dailyRent}V/ngày) trước khi phân công!`,
        'warn',
      );
      return false;
    }
    if (worker.isOnStrike) {
      this.audio.playWarn();
      this.spawnFloatingText(worker.getHeadWorldPosition(), 'Đang đình công — Cần trả nợ lương!', 'warn');
      return false;
    }
    if (this.rejectBusyEatingFarmer(worker)) return false;
    if (worker.profession !== 'worker') {
      this.audio.playWarn();
      this.spawnFloatingText(
        worker.getHeadWorldPosition(),
        'Chỉ Công nhân xưởng mới vận hành được máy!',
        'warn',
      );
      return false;
    }

    if (recipeId) {
      proc.setRecipe(recipeId);
    }

    if (!proc.hasWorker(worker.id) && proc.isFull()) {
      this.audio.playWarn();
      this.spawnFloatingText(
        proc.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        `Xưởng đã đạt tối đa ${MAX_WORKERS_PER_PLANT}/${MAX_WORKERS_PER_PLANT} Công nhân!`,
        'warn',
      );
      return false;
    }

    const ok = worker.assignToProcessor(proc, this);
    if (!ok) return false;

    this.audio.playCommand();
    this.spawnFloatingText(
      proc.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
      `${worker.name} -> ${proc.label} (${proc.assignedWorkerIds.length}/${MAX_WORKERS_PER_PLANT})`,
      'farmer',
    );
    this.skipSaveOnUnload = false;
    this.emitInspector();
    return true;
  }

  public setProcessorRecipe(processorId: string, recipeId: ProcessingRecipeId): void {
    const proc = this.findProcessorById(processorId);
    if (!proc || proc.progressionLocked || !proc.isRented) return;
    proc.setRecipe(recipeId);
    for (const wid of proc.assignedWorkerIds) {
      const worker = this.farmers.find((f) => f.id === wid);
      if (worker && worker.taskState === 'waitingProcInputs') {
        worker.advanceProcessorPipeline(proc, this);
      }
    }
    this.skipSaveOnUnload = false;
    this.emitInspector();
  }

  public clearProcessorAssignment(processorId: string, workerId?: string): void {
    const proc = this.findProcessorById(processorId);
    if (!proc) return;
    const idsToRemove = workerId ? [workerId] : [...proc.assignedWorkerIds];
    for (const wid of idsToRemove) {
      const w = this.farmers.find((item) => item.id === wid);
      if (w) {
        w.clearAssignment(this);
        w.cancelAction();
      } else {
        proc.removeWorker(wid);
      }
    }
    if (proc.assignedWorkerIds.length === 0) {
      proc.setWorkerWaitingInputs(false);
    }
    this.skipSaveOnUnload = false;
    this.emitInspector();
  }

  public selectProcessorById(processorId: string): void {
    const proc = processorId ? this.findProcessorById(processorId) : null;
    this.setSelectedProcessor(proc);
    this.emitInspector();
  }

  public commandTractorPlowSelected(plotId?: string): void {
    const driver = this.selectedUnits.find(
      (u): u is Farmer => u instanceof Farmer && u.attachedVehicle?.type === 'tractor',
    );
    if (!driver) return;
    if (driver.isOnStrike) {
      this.audio.playWarn();
      this.spawnFloatingText(driver.getHeadWorldPosition(), 'Đang đình công!', 'warn');
      return;
    }
    if (this.rejectBusyEatingFarmer(driver)) return;
    const requestedPlot = plotId ? this.findPlotById(plotId) : null;
    const targetPlot =
      (requestedPlot && !requestedPlot.locked ? requestedPlot : null) ??
      this.findNearestEmptyPlot(driver.getPosition()) ??
      this.plots.find((p) => !p.locked) ??
      null;
    if (!targetPlot) return;
    const rowPlots = this.findRowPlotsForPlot(targetPlot).filter(
      (p) => !p.locked && (p.state === 'UNPLOWED' || p.state === 'PLOWED'),
    );
    if (rowPlots.length === 0) {
      this.audio.playWarn();
      this.spawnFloatingText(driver.getHeadWorldPosition(), 'Dãy ruộng đã có cây trồng!', 'warn');
      return;
    }
    driver.commandTractorPlowRow(rowPlots, this.activeSeedType, this);
    this.audio.playCommand();
    this.emitInspector();
  }

  public commandSelectedDriverHaul(): void {
    const selectedDriver = this.selectedUnits.find(
      (u): u is Farmer => u instanceof Farmer && u.profession === 'driver',
    );
    if (selectedDriver && this.rejectBusyEatingFarmer(selectedDriver)) return;
    const driver =
      selectedDriver ??
      this.farmers.find(
        (f) =>
          f.profession === 'driver' &&
          !f.isOnStrike &&
          !f.isDismissing() &&
          !f.isUnavailableForDispatch,
      );
    if (!driver) return;
    if (driver.isOnStrike) {
      this.audio.playWarn();
      this.spawnFloatingText(driver.getHeadWorldPosition(), 'Đang đình công!', 'warn');
      return;
    }
    if (this.rejectBusyEatingFarmer(driver)) return;
    driver.commandAutoHaulToMarket(this);
    this.audio.playCommand();
    this.emitInspector();
  }

  // --- Barn & Labor Center Staff Hiring ---
  public hireFarmer(): boolean {
    return this.hireStaff('farmer', 'barn');
  }

  public hireStaff(
    profession: ProfessionType,
    source: 'barn' | 'labor_center' = 'labor_center',
  ): boolean {
    const cfg = PROFESSION_CONFIG[profession];
    const building = source === 'barn' ? this.barn : this.laborCenter;
    const farmLv = this.getFarmLevel();

    if (profession === 'manager' && farmLv < 2) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Quản lý trang trại mở khóa ở Trang trại Lv.2 (100 EXP)!',
        'warn',
      );
      return false;
    }
    if (profession === 'retail_sales' && farmLv < 3) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Nhân viên bán lẻ mở khóa ở Trang trại Lv.3 (350 EXP)!',
        'warn',
      );
      return false;
    }
    if (
      (profession === 'worker' ||
        profession === 'driver' ||
        profession === 'porter' ||
        profession === 'buyer' ||
        profession === 'wholesale_sales') &&
      farmLv < 4
    ) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `${cfg.label} mở khóa ở Trang trại Lv.4 (800 EXP)!`,
        'warn',
      );
      return false;
    }
    if (profession === 'fish_manager' && farmLv < FISH_POND_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `${cfg.label} mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL} (3.000 EXP)!`,
        'warn',
      );
      return false;
    }

    const offer =
      profession === 'farmer' || profession === 'worker'
        ? this.hireCandidates[profession]
        : null;
    const cost = offer ? offer.brokerageFee : cfg.brokerageFee;
    const dailyWage = offer ? offer.dailyWage : cfg.dailyWage;
    const initialLevel = offer ? offer.level : 1;

    const currentManagers = this.farmers.filter((f) => f.profession === 'manager');
    if (profession === 'manager' && currentManagers.length >= MANAGER_MAX_COUNT) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Trang trại chỉ tuyển tối đa ${MANAGER_MAX_COUNT} Quản lý!`,
        'warn',
      );
      return false;
    }

    const currentBuyers = this.farmers.filter((f) => f.profession === 'buyer');
    if (profession === 'buyer' && currentBuyers.length >= BUYER_MAX_COUNT) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Trang trại chỉ tuyển tối đa ${BUYER_MAX_COUNT} Nhân viên thu mua!`,
        'warn',
      );
      return false;
    }

    const currentRetailSales = this.farmers.filter((f) => f.profession === 'retail_sales');
    if (profession === 'retail_sales' && currentRetailSales.length >= RETAIL_SALES_MAX_COUNT) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Trang trại chỉ tuyển tối đa ${RETAIL_SALES_MAX_COUNT} Nhân viên bán lẻ!`,
        'warn',
      );
      return false;
    }

    const currentWholesaleSales = this.farmers.filter((f) => f.profession === 'wholesale_sales');
    if (profession === 'wholesale_sales' && currentWholesaleSales.length >= WHOLESALE_SALES_MAX_COUNT) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Trang trại chỉ tuyển tối đa ${WHOLESALE_SALES_MAX_COUNT} Nhân viên bán sỉ!`,
        'warn',
      );
      return false;
    }

    const currentFishManagers = this.farmers.filter((f) => f.profession === 'fish_manager');
    if (profession === 'fish_manager' && currentFishManagers.length >= FISH_MANAGER_MAX_COUNT) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Trang trại chỉ tuyển tối đa ${FISH_MANAGER_MAX_COUNT} Quản Lý Vùng Nuôi Cá!`,
        'warn',
      );
      return false;
    }

    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        building.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${cost} Vàng!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    this.recordFinance(
      'expense',
      'wages',
      'Tuyển nhân sự',
      cost,
      `Tuyển ${cfg.label}${isLeveledProfession(profession) ? ` Lv.${initialLevel}` : ''} (${dailyWage}V/ngày)`,
    );

    const seq = this.nextFarmerSeq++;
    const offsetAngle = (this.farmers.length * 0.9) % (Math.PI * 2);
    const spawnPos = building.interactPoint
      .clone()
      .add(new THREE.Vector3(Math.cos(offsetAngle) * 1.4, 0, Math.sin(offsetAngle) * 1.4));
    const displayName = `${cfg.label} #${seq}`;
    const staff = new Farmer(
      `farmer-${seq}`,
      spawnPos,
      displayName,
      profession,
      initialLevel,
      getUnitXpForLevel(initialLevel),
      dailyWage,
    );
    staff.navGrid = this.navGrid;

    if (profession === 'manager') {
      // Assign least-covered zone automatically
      let bestZone: ManagerZone = MANAGER_ZONE_ORDER[0];
      let bestCount = Infinity;
      for (const z of MANAGER_ZONE_ORDER) {
        const cnt = currentManagers.filter((m) => m.managerZone === z).length;
        if (cnt < bestCount) {
          bestCount = cnt;
          bestZone = z;
        }
      }
      staff.managerZone = bestZone;
    }

    staff.setOnStrike(this.isOnStrike);
    this.farmers.push(staff);
    this.units.push(staff);
    this.scene.add(staff.group);

    if (profession === 'farmer' || profession === 'worker') {
      this.hireCandidates[profession] = this.rollCandidate(profession);
      this.emitCandidates();
    }

    if (!this.isOnStrike && profession === 'accountant') {
      staff.commandGoToAccountantDesk(this);
    } else if (!this.isOnStrike && profession === 'manager') {
      staff.commandManagerStartPatrol(this);
    } else if (!this.isOnStrike && profession === 'fish_manager') {
      staff.commandFishManagerStartPatrol(this);
    } else if (!this.isOnStrike && profession === 'porter') {
      staff.commandPorterStartWork(this);
    } else if (!this.isOnStrike && profession === 'buyer') {
      staff.commandBuyerStartWork(this);
    } else if (!this.isOnStrike && isSalesProfession(profession)) {
      staff.commandSalesStartWork(this);
    } else if (!this.isOnStrike && profession === 'driver') {
      const orphanTruck = this.vehicles.find(
        (v): v is Truck =>
          v instanceof Truck &&
          !v.impounded &&
          v.truckState === 'IDLE' &&
          !v.driverId &&
          !v.assignedDriverId,
      );
      if (orphanTruck && orphanTruck.group.position.distanceTo(orphanTruck.parkPosition) > 2.2) {
        staff.commandDriverBringTruckToParking(orphanTruck, this);
      } else {
        if (orphanTruck) {
          staff.assignedTruckId = orphanTruck.id;
          orphanTruck.assignedDriverId = staff.id;
        }
        staff.startDriverWaitAtRestArea(this);
      }
    }

    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    this.emitFinance();
    this.emitBank();
    this.emitInspector();
    this.spawnFloatingText(
      spawnPos.clone().add(new THREE.Vector3(0, 2.5, 0)),
      `+1 ${cfg.label}${
        profession === 'manager'
          ? ` (${MANAGER_ZONE_LABELS[staff.managerZone]})`
          : isLeveledProfession(profession)
            ? ` Lv.${initialLevel}`
            : ''
      } (-${cost}V)`,
      'farmer',
    );
    return true;
  }

  // --- HR Management: Focus Camera & Employee Dismissal ---
  public focusFarmer(farmerId: string): boolean {
    const farmer = this.farmers.find((f) => f.id === farmerId);
    if (!farmer) return false;
    const pos = farmer.getPosition();
    this.camTargetDesired.set(pos.x, 0, pos.z);
    this.clampCameraTarget();
    this.camDistDesired = Math.min(this.camDistDesired, 24);
    this.setSelectedPlot(null);
    this.setSelectedPen(null);
    this.setSelectedProcessor(null);
    this.setSelection([farmer]);
    this.audio.playSelect();
    return true;
  }

  public getProratedDismissalWage(farmerId: string): number {
    const farmer = this.farmers.find((f) => f.id === farmerId);
    if (!farmer) return 0;
    const ratio = THREE.MathUtils.clamp(this.dayElapsed / DAY_DURATION, 0, 1);
    return Math.round(farmer.dailyWage * ratio);
  }

  public dismissFarmer(farmerId: string): boolean {
    const idx = this.farmers.findIndex((f) => f.id === farmerId);
    if (idx === -1) return false;
    const farmer = this.farmers[idx];

    if (this.isOnStrike || this.wageDebt > 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        farmer.getHeadWorldPosition(),
        `Đang nợ lương ${this.wageDebt}V — Trả đủ nợ trước khi thanh lý!`,
        'warn',
      );
      return false;
    }

    const severance = this.getProratedDismissalWage(farmerId);
    if (this.gold < severance) {
      this.audio.playWarn();
      this.spawnFloatingText(
        farmer.getHeadWorldPosition(),
        `Cần ${severance} Vàng trả lương dở dang!`,
        'warn',
      );
      return false;
    }

    this.gold -= severance;
    if (severance > 0) {
      this.recordFinance(
        'expense',
        'wages',
        'Thanh lý nhân sự',
        severance,
        `Thanh lý ${farmer.name} (Lương dở dang Ngày ${this.gameDay})`,
      );
    }

    // Immediately remove from active payroll, roster, and selection
    this.farmers.splice(idx, 1);
    const unitIdx = this.units.findIndex((u) => u.id === farmer.id);
    if (unitIdx !== -1) this.units.splice(unitIdx, 1);
    const nextSel = this.selectedUnits.filter((u) => u.id !== farmer.id);
    if (nextSel.length !== this.selectedUnits.length) {
      this.setSelection(nextSel);
    }

    for (const v of this.vehicles) {
      if (v instanceof Truck && v.assignedDriverId === farmer.id) {
        v.assignedDriverId = null;
      }
    }
    this.leavingFarmers.push(farmer);
    farmer.beginDismissal(this);

    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      farmer.getHeadWorldPosition(),
      severance > 0 ? `Thanh lý ${farmer.name} (-${severance}V)` : `Thanh lý ${farmer.name}`,
      'warn',
    );
    this.emitResources();
    this.emitFinance();
    this.emitBank();
    this.emitExpansion();
    this.emitSelection();
    this.emitInspector();
    return true;
  }

  public getTruckCount(): number {
    return this.vehicles.filter((v): v is Truck => v instanceof Truck).length;
  }

  private allocateFreeTruckParkSlot(): number {
    const usedSlots = new Set<number>();
    for (const v of this.vehicles) {
      if (v instanceof Truck && typeof v.parkSlotIndex === 'number') {
        usedSlots.add(v.parkSlotIndex);
      }
    }
    for (let i = 0; i < MAX_TRUCKS; i++) {
      if (!usedSlots.has(i)) return i;
    }
    return this.getTruckCount() % MAX_TRUCKS;
  }

  private computeTransportYardSpawnPos(slotIdx: number): THREE.Vector3 {
    const safeIdx = Math.max(0, Math.min(MAX_TRUCKS - 1, slotIdx));
    return new THREE.Vector3(48.3 + safeIdx * 2.45, 0, 2.8);
  }

  private getMotorbikeCount(): number {
    return this.vehicles.filter((v): v is Motorbike => v instanceof Motorbike).length;
  }

  private allocateFreeMotorbikeParkSlot(): number {
    const usedSlots = new Set<number>();
    for (const v of this.vehicles) {
      if (v instanceof Motorbike && typeof v.parkSlotIndex === 'number') {
        usedSlots.add(v.parkSlotIndex);
      }
    }
    for (let i = 0; i < MAX_MOTORBIKES; i++) {
      if (!usedSlots.has(i)) return i;
    }
    return this.getMotorbikeCount() % MAX_MOTORBIKES;
  }

  // --- Vehicle Purchase & Rental ---
  private computeNextVehicleParkSpot(type: VehicleType = 'wheelbarrow'): THREE.Vector3 {
    if (type === 'truck') {
      const slotIdx = this.allocateFreeTruckParkSlot();
      const slotPos = getTruckParkingSlotPosition(slotIdx);
      return new THREE.Vector3(slotPos.x, 0, slotPos.z);
    }
    if (type === 'motorbike') {
      const slotIdx = this.allocateFreeMotorbikeParkSlot();
      const slotPos = getMotorbikeParkingSlotPosition(slotIdx);
      return new THREE.Vector3(slotPos.x, 0, slotPos.z);
    }
    const smallIdx = this.vehicles.filter((v) => v.type !== 'truck' && v.type !== 'motorbike').length;
    const cols = [MACHINERY_YARD.x - 2.0, MACHINERY_YARD.x, MACHINERY_YARD.x + 2.0];
    const rows = [MACHINERY_YARD.z - 1.0, MACHINERY_YARD.z + 1.0];
    const col = cols[smallIdx % 3];
    const rowIdx = Math.floor(smallIdx / 3);
    const row = rowIdx < rows.length ? rows[rowIdx] : MACHINERY_YARD.z + 1.0 + (rowIdx - 1) * 1.9;
    return new THREE.Vector3(col, 0, row);
  }

  public buyWheelbarrow(): boolean {
    return this.acquireVehicle('wheelbarrow', 'buy', 'barn');
  }

  public acquireVehicle(
    type: VehicleType,
    mode: 'buy' | 'rent',
    source: 'barn' | 'agri_center' | 'transport_company' = 'agri_center',
    truckTier: TruckTier = 'light',
    autoParkOnAcquire = true,
  ): boolean {
    const anchor =
      source === 'barn'
        ? this.barn
        : source === 'transport_company'
          ? this.transportCompany
          : this.agriCenter;
    if (type === 'truck' && this.getFarmLevel() < 4) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
        'Công ty Vận Tải mở khóa ở Trang trại Lv.4 (800 EXP)!',
        'warn',
      );
      return false;
    }
    if (type === 'truck' && this.getTruckCount() >= MAX_TRUCKS) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
        `Đã đạt giới hạn tối đa ${MAX_TRUCKS} xe tải!`,
        'warn',
      );
      return false;
    }
    if (type === 'motorbike' && this.getMotorbikeCount() >= MAX_MOTORBIKES) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
        `Đã đạt giới hạn tối đa ${MAX_MOTORBIKES} xe máy tại bãi!`,
        'warn',
      );
      return false;
    }
    const tierCfg = TRUCK_TIER_CONFIG[truckTier] ?? TRUCK_TIER_CONFIG.light;
    const rawCost =
      type === 'truck'
        ? mode === 'buy'
          ? tierCfg.buyPrice
          : tierCfg.rentDaily
        : type === 'motorbike'
          ? mode === 'buy'
            ? SUPPLY_PRICES.motorbike
            : SUPPLY_PRICES.motorbikeRentDaily
          : type === 'tractor'
            ? mode === 'buy'
              ? SUPPLY_PRICES.tractor
              : SUPPLY_PRICES.tractorRentDaily
            : type === 'tiller'
              ? mode === 'buy'
                ? SUPPLY_PRICES.tiller
                : SUPPLY_PRICES.tillerRentDaily
              : mode === 'buy'
                ? SUPPLY_PRICES.wheelbarrow
                : SUPPLY_PRICES.wheelbarrowRentDaily;
    const discount =
      mode === 'rent' ? 1 - this.getActiveAccountantDiscount() : 1;
    const ecoRentMult = mode === 'rent' ? this.getMotorVehicleRentMultiplier(type) : 1;
    const upfrontCost = Math.round(rawCost * ecoRentMult * discount);
    const dailyRent =
      mode === 'rent'
        ? type === 'truck'
          ? tierCfg.rentDaily
          : type === 'motorbike'
            ? SUPPLY_PRICES.motorbikeRentDaily
            : type === 'tractor'
              ? SUPPLY_PRICES.tractorRentDaily
              : type === 'tiller'
                ? SUPPLY_PRICES.tillerRentDaily
                : SUPPLY_PRICES.wheelbarrowRentDaily
        : 0;

    if (this.gold < upfrontCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${upfrontCost.toLocaleString()} Vàng!`,
        'warn',
      );
      return false;
    }

    this.gold -= upfrontCost;
    const parkSlotIdx =
      type === 'truck'
        ? this.allocateFreeTruckParkSlot()
        : type === 'motorbike'
          ? this.allocateFreeMotorbikeParkSlot()
          : null;
    const parkPos =
      type === 'motorbike' && parkSlotIdx !== null
        ? (() => {
            const p = getMotorbikeParkingSlotPosition(parkSlotIdx);
            return new THREE.Vector3(p.x, 0, p.z);
          })()
        : this.computeNextVehicleParkSpot(type);
    const spawnPos =
      type === 'truck' ? this.computeTransportYardSpawnPos(parkSlotIdx ?? 0) : parkPos;
    const id = `vehicle-${this.nextVehicleSeq++}`;
    const motorbikeColors = ['#0d9488', '#0284c7', '#e11d48', '#d97706', '#4f46e5', '#059669'];
    const vehicle =
      type === 'truck'
        ? new Truck(
            id,
            spawnPos,
            Math.PI,
            mode === 'rent',
            dailyRent,
            tierCfg.defaultPaint,
            truckTier,
          )
        : type === 'motorbike'
          ? new Motorbike(
              id,
              parkPos,
              getMotorbikeParkingSlotRotationY(),
              mode === 'rent',
              dailyRent,
              motorbikeColors[(parkSlotIdx ?? 0) % motorbikeColors.length],
            )
          : type === 'tractor'
            ? new MiniTractor(id, parkPos, 0.2, mode === 'rent', dailyRent)
            : type === 'tiller'
              ? new HandTiller(id, parkPos, 0.2, mode === 'rent', dailyRent)
              : new Wheelbarrow(id, parkPos, 0.2, mode === 'rent', dailyRent);

    if (vehicle instanceof Truck) {
      vehicle.parkSlotIndex = parkSlotIdx;
      vehicle.parkPosition.copy(parkPos);
      vehicle.parkRotationY = getTruckParkingSlotRotationY();
    } else if (vehicle instanceof Motorbike) {
      vehicle.parkSlotIndex = parkSlotIdx;
      vehicle.parkPosition.copy(parkPos);
      vehicle.parkRotationY = getMotorbikeParkingSlotRotationY();
    }

    vehicle.rentedAtDay = this.gameDay;
    this.vehicles.push(vehicle);
    this.scene.add(vehicle.group);
    if (vehicle instanceof Truck) {
      this.selectTruckById(vehicle.id);
      if (autoParkOnAcquire && !this.isOnStrike) {
        const freeDriver = this.findAvailableDriverForTruck(vehicle);
        if (freeDriver) {
          freeDriver.commandDriverBringTruckToParking(vehicle, this);
        }
      }
    }

    this.recordFinance(
      'expense',
      mode === 'buy' ? 'supplies_livestock' : 'vehicle_rent',
      mode === 'buy' ? 'Mua máy móc / Xe' : 'Chi phí thuê máy móc/xe cộ',
      upfrontCost,
      `${vehicle.name}${mode === 'rent' ? ` (${dailyRent}V/ngày)` : ''}`,
    );

    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    this.spawnFloatingText(
      spawnPos.clone().add(new THREE.Vector3(0, 2.4, 0)),
      `+1 ${vehicle.name} (-${upfrontCost}V)`,
      'farmer',
    );
    return true;
  }

  public returnRentedVehicle(vehicleId: string): boolean {
    const idx = this.vehicles.findIndex((v) => v.id === vehicleId && v.isRented);
    if (idx === -1) return false;
    const vehicle = this.vehicles[idx];
    if (vehicle.impounded) {
      this.audio.playWarn();
      this.spawnFloatingText(
        vehicle.group.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
        'Máy đang bị Ngân Hàng tạm giữ — Trả nợ trước!',
        'warn',
      );
      return false;
    }

    if (vehicle instanceof Truck) {
      const driver = vehicle.driverId
        ? this.farmers.find((f) => f.id === vehicle.driverId)
        : null;
      const isBusy =
        vehicle.truckState !== 'IDLE' ||
        vehicle.getTotalCargo() > 0 ||
        vehicle.hasPendingLoadOrder() ||
        driver?.taskState === 'drivingTruck';
      if (isBusy) {
        vehicle.pendingReturnAfterTrip = true;
        this.skipSaveOnUnload = false;
        this.audio.playSelect();
        this.spawnFloatingText(
          vehicle.group.position.clone().add(new THREE.Vector3(0, 2.6, 0)),
          `${vehicle.name}: Chờ trả sau chuyến hiện tại!`,
          'seed',
        );
        this.emitExpansion();
        this.emitInspector();
        return true;
      }

      if (this.selectedTruckId === vehicle.id) {
        this.selectTruckById(null);
      }
    } else {
      const cargo = vehicle.unloadAll();
      if (cargo.wheat > 0 || cargo.corn > 0) {
        this.depositCrops(cargo.wheat, cargo.corn);
      }
    }

    let proratedFee = 0;
    if (vehicle.rentedAtDay < this.gameDay && vehicle.dailyRent > 0) {
      const ratio = THREE.MathUtils.clamp(this.dayElapsed / DAY_DURATION, 0.1, 1);
      const discount = 1 - this.getActiveAccountantDiscount();
      const ecoMult = this.getMotorVehicleRentMultiplier(vehicle.type);
      proratedFee = Math.min(this.gold, Math.round(vehicle.dailyRent * ecoMult * discount * ratio));
      if (proratedFee > 0) {
        this.gold -= proratedFee;
        this.recordFinance(
          'expense',
          'vehicle_rent',
          'Chi phí thuê máy móc/xe cộ',
          proratedFee,
          `Quyết toán giờ sử dụng khi trả ${vehicle.name} (${Math.round(ratio * 100)}% ngày)`,
        );
      }
    }

    if (vehicle instanceof Truck) {
      for (const f of this.farmers) {
        if (f.assignedTruckId === vehicle.id) {
          f.assignedTruckId = null;
          if (f.taskState === 'driverBoardingTruck') {
            f.clearPendingTruckDispatch();
            if (!f.isBusyEating && !f.isOnStrike) {
              f.startDriverWaitAtRestArea(this);
            }
          }
        }
      }
    }

    if (this.boss.attachedMotorbike === vehicle) {
      this.boss.dismountMotorbike(false);
    } else if (this.boss.reservedMotorbike === vehicle) {
      this.boss.reservedMotorbike = null;
      this.boss.statusText = 'Sẵn sàng quản lý trang trại';
    }
    if (vehicle instanceof Motorbike) {
      for (const f of this.farmers) {
        if (f.reservedMotorbike === vehicle) {
          f.clearMotorbikeReservation();
        }
      }
    }

    if (vehicle.driverId) {
      const driver = this.farmers.find((f) => f.id === vehicle.driverId);
      if (driver) {
        driver.detachVehicle();
        if (driver.profession === 'driver' && !driver.isBusyEating && !driver.isOnStrike) {
          driver.startDriverWaitAtRestArea(this);
        } else if (!driver.isBusyEating) {
          driver.taskState = 'idle';
          driver.activity = 'idle';
        }
      }
    }

    this.scene.remove(vehicle.group);
    this.vehicles.splice(idx, 1);

    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      (vehicle.type === 'truck' ? this.transportCompany : this.agriCenter).group.position
        .clone()
        .add(new THREE.Vector3(0, 4.0, 0)),
      proratedFee > 0
        ? `Đã trả ${vehicle.name} (Phí sử dụng hôm nay -${proratedFee}V)`
        : `Đã trả ${vehicle.name} (Ngưng phí ngày mai)`,
      'seed',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitSelection();
    this.emitInspector();
    return true;
  }

  // --- Land Planning: 20 FarmPlots, 10 West LivestockLots, and 6 South FishPonds ---
  private buildLivestockLotSummaries(): LivestockLotSummary[] {
    return this.livestockLots.map((lot, index) => {
      const prices = this.getLotPrices(
        index,
        this.livestockLots,
        LIVESTOCK_LOT_RENT_DAILY,
        LIVESTOCK_LOT_BUY_PRICE,
      );
      return {
        id: lot.id,
        label: lot.label,
        status: lot.status,
        rentDaily: LIVESTOCK_LOT_RENT_DAILY,
        buyPrice: LIVESTOCK_LOT_BUY_PRICE,
        currentRentDaily: prices.rentDaily,
        currentBuyPrice: prices.buyPrice,
        penId: lot.pen?.id ?? null,
        penType: lot.pen?.type ?? null,
        penLevel: lot.pen?.level ?? null,
        animalCount: lot.pen?.animalCount ?? 0,
        maxAnimals: lot.pen?.getMaxAnimals() ?? 0,
      };
    });
  }

  private buildFishPondSummary(pond: FishPond): FishPondSummary {
    const assigned = pond.assignedFarmerId
      ? this.farmers.find((f) => f.id === pond.assignedFarmerId) ?? null
      : null;
    const prices = this.getLotPrices(
      this.fishPonds.indexOf(pond),
      this.fishPonds,
      FISH_LOT_RENT_DAILY,
      FISH_LOT_BUY_PRICE,
      AQUACULTURE_LOT_PRICE_GROWTH,
    );
    return {
      id: pond.id,
      label: pond.label,
      level: pond.level,
      nextUpgradeCost: pond.getNextUpgradeCost(),
      status: pond.status,
      isDug: pond.isDug,
      pondStage: pond.pondStage,
      waterDirty: pond.waterDirty,
      feedCount: pond.feedCount,
      maxFeedings: MAX_FISH_FEEDINGS,
      progressionLocked: pond.progressionLocked,
      requiredFarmLevel: FISH_POND_REQUIRED_LEVEL,
      rentDaily: FISH_LOT_RENT_DAILY,
      buyPrice: FISH_LOT_BUY_PRICE,
      currentRentDaily: prices.rentDaily,
      currentBuyPrice: prices.buyPrice,
      digCost: FISH_POND_DIG_COST,
      species: pond.species,
      fishCount: pond.fishCount,
      stockedCount: pond.stockedCount,
      specialFeedActive: pond.specialFeedActive,
      hasDisease: pond.hasDisease,
      diseaseHarvestPenalty: pond.diseaseHarvestPenalty,
      maxFish: pond.getMaxFish(),
      needsFeed: pond.needsFeed,
      readyToHarvest: pond.readyToHarvest,
      growthTimer: pond.growthTimer,
      growDuration: FISH_CONFIG[pond.species].growDuration,
      assignedFarmerId: pond.assignedFarmerId,
      assignedFarmerName: assigned?.name ?? null,
      statusText: pond.getStatusText(),
    };
  }

  private emitExpansion(): void {
    if (!this.callbacks.onExpansionChange) return;
    const vehicles: VehicleSummary[] = this.vehicles.map((v) => {
      const driver = v.driverId ? this.farmers.find((f) => f.id === v.driverId) : null;
      const assignedDriver = v.assignedDriverId
        ? this.farmers.find((f) => f.id === v.assignedDriverId)
        : null;
      const summary: VehicleSummary = {
        id: v.id,
        type: v.type,
        name: v.name,
        capacity: v.capacity,
        isRented: v.isRented,
        dailyRent: v.isRented
          ? Math.round(v.dailyRent * this.getMotorVehicleRentMultiplier(v.type))
          : 0,
        impounded: v.impounded,
        driverId: v.driverId,
        driverName: driver?.name ?? null,
        assignedDriverId: v.assignedDriverId,
        assignedDriverName: assignedDriver?.name ?? driver?.name ?? null,
        parkSlotIndex: v.parkSlotIndex,
      };
      if (v instanceof Truck) {
        summary.truckTier = v.truckTier;
        summary.assignedLane = v.assignedLane;
        summary.assignedContractId = v.assignedContractId;
        summary.truckState = v.truckState;
        summary.targetDestination = v.targetDestination;
        summary.unloadTimer = v.unloadTimer;
        summary.loadingTimer = v.loadingTimer;
        summary.pendingReturnAfterTrip = v.pendingReturnAfterTrip;
        summary.paintColor = v.paintColor;
        summary.totalCargo = v.getTotalCargo();
        summary.pendingLoadTotal = v.getPendingLoadTotal();
        summary.atLoadingBay = v.isAtLoadingBay();
        summary.atUnloadingZone = v.isAtUnloadingZone();
        summary.atSeafoodPlant = v.isAtDeliveryZone('seafood_plant');
        summary.truckCargo = { ...v.truckCargo };
        summary.pendingLoadOrder = { ...v.pendingLoadOrder };
      }
      return summary;
    });
    this.callbacks.onExpansionChange(
      [],
      vehicles,
      this.buildLivestockLotSummaries(),
      this.fishPonds.map((p) => this.buildFishPondSummary(p)),
    );
  }

  public getUnlockedPlotCount(): number {
    return this.plots.filter((p) => !p.locked).length;
  }

  public getUnlockedLivestockLotCount(): number {
    return this.livestockLots.filter((l) => l.status !== 'locked').length;
  }

  public getUnlockedFishLotCount(): number {
    return this.fishPonds.filter((p) => p.status !== 'locked').length;
  }

  public rentSinglePlot(plotId: string): boolean {
    const plot = this.findPlotById(plotId);
    if (!plot || plot.ownershipStatus !== 'locked') return false;

    const lv = this.getFarmLevel();
    const maxPlots = getMaxFarmPlotsForLevel(lv);
    if (this.getUnlockedPlotCount() >= maxPlots) {
      this.audio.playWarn();
      this.spawnFloatingText(
        plot.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
        `Trang trại Lv.${lv} chỉ sở hữu tối đa ${maxPlots} ô đất!`,
        'warn',
      );
      return false;
    }

    const factor = 1 - this.getActiveAccountantDiscount();
    const rentPrice = this.getPlotRentPrice();
    const cost = Math.round(rentPrice * factor);
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        plot.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
        `Cần ${cost} Vàng để thuê ${plot.label}!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    plot.setOwnershipStatus('rented');
    this.recordFinance(
      'expense',
      'land_rent',
      'Tiền thuê đất',
      cost,
      `Thuê ${plot.label} (${rentPrice}V/ngày)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      plot.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
      `Thuê ${plot.label} (-${cost}V)`,
      'seed',
    );
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return true;
  }

  public buySinglePlot(plotId: string): boolean {
    const plot = this.findPlotById(plotId);
    if (!plot || plot.ownershipStatus === 'owned') return false;

    const lv = this.getFarmLevel();
    const maxPlots = getMaxFarmPlotsForLevel(lv);
    if (plot.ownershipStatus === 'locked' && this.getUnlockedPlotCount() >= maxPlots) {
      this.audio.playWarn();
      this.spawnFloatingText(
        plot.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
        `Trang trại Lv.${lv} chỉ sở hữu tối đa ${maxPlots} ô đất!`,
        'warn',
      );
      return false;
    }

    const cost = this.getPlotBuyPrice();
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        plot.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
        `Cần ${cost.toLocaleString()} Vàng để mua đứt ${plot.label}!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    plot.setOwnershipStatus('owned');
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Mua đất mở rộng',
      cost,
      `Mua vĩnh viễn ${plot.label}`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      plot.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
      `Sở hữu vĩnh viễn ${plot.label}!`,
      'gold',
    );
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return true;
  }

  public releaseRentedPlot(plotId: string): boolean {
    const plot = this.findPlotById(plotId);
    if (!plot || plot.isStarter || plot.ownershipStatus !== 'rented') return false;

    if (plot.assignedFarmerId) {
      const f = this.farmers.find((item) => item.id === plot.assignedFarmerId);
      if (f) {
        f.clearAssignment(this);
        f.cancelAction();
      }
    }
    if (this.selectedPlot?.id === plot.id) {
      this.setSelectedPlot(null);
    }
    plot.reset();
    plot.setOwnershipStatus('locked');
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      plot.position.clone().add(new THREE.Vector3(0, 2.0, 0)),
      `Đã trả ${plot.label} (Ngưng phí thuê)`,
      'warn',
    );
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return true;
  }

  public rentLivestockLot(lotId: string): boolean {
    const lot = this.livestockLots.find((l) => l.id === lotId);
    if (!lot || lot.status !== 'locked') return false;

    const lv = this.getFarmLevel();
    const maxPens = getMaxUnlockedPensForLevel(lv);
    const unlockedCount = this.getUnlockedLivestockLotCount();
    if (lv < 2) {
      this.audio.playWarn();
      this.spawnFloatingText(
        lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        'Khu Chăn Nuôi mở khóa ở Trang trại Lv.2!',
        'warn',
      );
      return false;
    }
    if (unlockedCount >= maxPens) {
      const nextLv = Math.min(MAX_FARM_LEVEL, unlockedCount + 2);
      this.audio.playWarn();
      this.spawnFloatingText(
        lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Lv.${lv} tối đa ${maxPens} chuồng (Đạt Lv.${nextLv} để mở chuồng thứ ${unlockedCount + 1})!`,
        'warn',
      );
      return false;
    }

    const factor = 1 - this.getActiveAccountantDiscount();
    const index = this.livestockLots.indexOf(lot);
    const prices = this.getLotPrices(
      index,
      this.livestockLots,
      LIVESTOCK_LOT_RENT_DAILY,
      LIVESTOCK_LOT_BUY_PRICE,
    );
    const rentPrice = prices.rentDaily;
    const cost = Math.round(rentPrice * factor);
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Cần ${cost} Vàng để thuê ${lot.label}!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    lot.setStatus('rented', prices.priceTier);
    this.syncAllLotsNavGrid();
    this.recordFinance(
      'expense',
      'land_rent',
      'Tiền thuê đất',
      cost,
      `Thuê ${lot.label} (${rentPrice}V/ngày)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `Đã thuê ${lot.label}! Chọn xây Chuồng Gà / Bò`,
      'seed',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public buyLivestockLot(lotId: string): boolean {
    const lot = this.livestockLots.find((l) => l.id === lotId);
    if (!lot || lot.status === 'owned') return false;

    if (lot.status === 'locked') {
      const lv = this.getFarmLevel();
      const maxPens = getMaxUnlockedPensForLevel(lv);
      const unlockedCount = this.getUnlockedLivestockLotCount();
      if (lv < 2) {
        this.audio.playWarn();
        this.spawnFloatingText(
          lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
          'Khu Chăn Nuôi mở khóa ở Trang trại Lv.2!',
          'warn',
        );
        return false;
      }
      if (unlockedCount >= maxPens) {
        const nextLv = Math.min(MAX_FARM_LEVEL, unlockedCount + 2);
        this.audio.playWarn();
        this.spawnFloatingText(
          lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
          `Lv.${lv} tối đa ${maxPens} chuồng (Đạt Lv.${nextLv} để mở chuồng thứ ${unlockedCount + 1})!`,
          'warn',
        );
        return false;
      }
    }

    const prices = this.getLotPrices(
      this.livestockLots.indexOf(lot),
      this.livestockLots,
      LIVESTOCK_LOT_RENT_DAILY,
      LIVESTOCK_LOT_BUY_PRICE,
    );
    const cost = prices.buyPrice;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Cần ${cost.toLocaleString()} Vàng để mua đứt ${lot.label}!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    lot.setStatus('owned', prices.priceTier);
    this.syncAllLotsNavGrid();
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Mua đất mở rộng',
      cost,
      `Mua vĩnh viễn ${lot.label}`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `Sở hữu vĩnh viễn ${lot.label}!`,
      'gold',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public releaseLivestockLot(lotId: string): boolean {
    const lot = this.livestockLots.find((l) => l.id === lotId);
    if (!lot || lot.status !== 'rented') return false;

    if (lot.pen) {
      if (lot.pen.bankLocked) {
        this.audio.playWarn();
        this.spawnFloatingText(
          lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
          `${lot.pen.label} đang bị Ngân hàng niêm phong!`,
          'warn',
        );
        return false;
      }
      if (lot.pen.animalCount > 0) {
        this.audio.playWarn();
        this.spawnFloatingText(
          lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
          `Chuồng vẫn đang nuôi ${lot.pen.animalCount} con!`,
          'warn',
        );
        return false;
      }
      if (lot.pen.assignedFarmerId) {
        const f = this.farmers.find((item) => item.id === lot.pen!.assignedFarmerId);
        if (f) {
          f.clearAssignment(this);
          f.cancelAction();
        }
      }
      if (this.selectedPen?.id === lot.pen.id) {
        this.setSelectedPen(null);
      }
      const oldPen = lot.pen;
      lot.detachPen();
      this.scene.remove(oldPen.group);
      oldPen.dispose();
    }

    lot.setStatus('locked');
    this.syncAllLotsNavGrid();
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      lot.center.clone().add(new THREE.Vector3(0, 2.6, 0)),
      `Đã trả ${lot.label} (Ngưng phí thuê)`,
      'warn',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public buildPenOnLivestockLot(lotId: string, penType: PenType): boolean {
    const lot = this.livestockLots.find((l) => l.id === lotId);
    if (!lot || lot.status === 'locked' || lot.pen) return false;

    const reqLv = PEN_REQUIRED_FARM_LEVEL[penType];
    if (this.getFarmLevel() < reqLv) {
      this.audio.playWarn();
      this.spawnFloatingText(
        lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `${LIVESTOCK_CONFIG[penType].label} mở khóa ở Trang trại Lv.${reqLv}!`,
        'warn',
      );
      return false;
    }

    const cost = PEN_BUILD_COST[penType];
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        lot.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Cần ${cost} Vàng để xây ${LIVESTOCK_CONFIG[penType].label}!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    const lotIdx = lot.id.split('-').pop() ?? String(this.nextPenSeq);
    const penId = `pen-${this.nextPenSeq++}`;
    const customLabel = `${LIVESTOCK_CONFIG[penType].label} #${lotIdx}`;
    const pen = new LivestockPen(penId, penType, lot.center, {
      lotId: lot.id,
      gateSide: lot.gateSide,
      level: 1,
      customLabel,
    });
    pen.setProgressionLocked(this.getFarmLevel() < pen.requiredFarmLevel);
    this.scene.add(pen.group);
    lot.attachPen(pen);
    this.syncAllLotsNavGrid();
    this.setSelectedPen(pen);

    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Xây chuồng chăn nuôi',
      cost,
      `Xây ${customLabel} (Cấp 1 · Tối đa 5 con)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      lot.center.clone().add(new THREE.Vector3(0, 3.0, 0)),
      `Đã xây ${customLabel} (-${cost}V)!`,
      'seed',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public upgradeLivestockPen(penId: string): boolean {
    const pen = this.findPenById(penId);
    if (!pen) return false;
    if (pen.bankLocked) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pen.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
        `${pen.label} đang bị Ngân hàng niêm phong!`,
        'warn',
      );
      return false;
    }
    const nextCost = pen.getNextUpgradeCost();
    if (!pen.canUpgrade() || nextCost === null) return false;

    if (this.gold < nextCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pen.position.clone().add(new THREE.Vector3(0, 3.2, 0)),
        `Cần ${nextCost} Vàng để nâng cấp ${pen.label}!`,
        'warn',
      );
      return false;
    }

    this.gold -= nextCost;
    const upgraded = pen.upgradeLevel();
    if (!upgraded) return false;

    const nextMax = pen.getMaxAnimals();
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Nâng cấp chuồng trại',
      nextCost,
      `Nâng cấp ${pen.label} lên Cấp ${pen.level} (Tối đa ${nextMax} con)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      pen.position.clone().add(new THREE.Vector3(0, 3.4, 0)),
      `${pen.label} lên Cấp ${pen.level} (Max ${nextMax} con)!`,
      'gold',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public rentFishPondLot(pondId: string): boolean {
    const pond = this.findFishPondById(pondId);
    if (!pond || pond.status !== 'locked') return false;
    const lv = this.getFarmLevel();
    if (lv < FISH_POND_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Ao nuôi cá mở khóa ở Trang trại Cấp ${FISH_POND_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    const maxPonds = getMaxUnlockedPondsForLevel(lv);
    const unlockedCount = this.getUnlockedFishLotCount();
    if (unlockedCount >= maxPonds) {
      const nextLv = Math.min(MAX_FARM_LEVEL, unlockedCount + FISH_POND_REQUIRED_LEVEL);
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Lv.${lv} tối đa ${maxPonds} ao cá (Đạt Lv.${nextLv} để mở ao thứ ${unlockedCount + 1})!`,
        'warn',
      );
      return false;
    }

    const factor = 1 - this.getActiveAccountantDiscount();
    const currentPrices = this.getLotPrices(
      this.fishPonds.indexOf(pond),
      this.fishPonds,
      FISH_LOT_RENT_DAILY,
      FISH_LOT_BUY_PRICE,
      AQUACULTURE_LOT_PRICE_GROWTH,
    );
    const cost = Math.round(currentPrices.rentDaily * factor);
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Cần ${cost} Vàng để thuê ${pond.label}!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    pond.setStatus('rented', currentPrices.priceTier);
    this.syncAllLotsNavGrid();
    this.recordFinance(
      'expense',
      'land_rent',
      'Tiền thuê đất',
      cost,
      `Thuê ${pond.label} (${currentPrices.rentDaily}V/ngày)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `Thuê ${pond.label} (-${cost}V) — Sẵn sàng Đào Ao!`,
      'water',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public buyFishPondLot(pondId: string): boolean {
    const pond = this.findFishPondById(pondId);
    if (!pond || pond.status === 'owned') return false;
    if (pond.status === 'locked') {
      const lv = this.getFarmLevel();
      if (lv < FISH_POND_REQUIRED_LEVEL) {
        this.audio.playWarn();
        this.spawnFloatingText(
          pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
          `Ao nuôi cá mở khóa ở Trang trại Cấp ${FISH_POND_REQUIRED_LEVEL}!`,
          'warn',
        );
        return false;
      }
      const maxPonds = getMaxUnlockedPondsForLevel(lv);
      const unlockedCount = this.getUnlockedFishLotCount();
      if (unlockedCount >= maxPonds) {
        const nextLv = Math.min(MAX_FARM_LEVEL, unlockedCount + FISH_POND_REQUIRED_LEVEL);
        this.audio.playWarn();
        this.spawnFloatingText(
          pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
          `Lv.${lv} tối đa ${maxPonds} ao cá (Đạt Lv.${nextLv} để mở ao thứ ${unlockedCount + 1})!`,
          'warn',
        );
        return false;
      }
    }

    const currentPrices = this.getLotPrices(
      this.fishPonds.indexOf(pond),
      this.fishPonds,
      FISH_LOT_RENT_DAILY,
      FISH_LOT_BUY_PRICE,
      AQUACULTURE_LOT_PRICE_GROWTH,
    );
    const cost = currentPrices.buyPrice;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Cần ${cost.toLocaleString()} Vàng để mua đứt ${pond.label}!`,
        'warn',
      );
      return false;
    }

    this.gold -= cost;
    pond.setStatus('owned', currentPrices.priceTier);
    this.syncAllLotsNavGrid();
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Mua đất mở rộng',
      cost,
      `Mua vĩnh viễn ${pond.label}`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `Sở hữu vĩnh viễn ${pond.label}!`,
      'gold',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public releaseFishPondLot(pondId: string): boolean {
    const pond = this.findFishPondById(pondId);
    if (!pond || pond.status !== 'rented') return false;
    if (pond.fishCount > 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Hãy thu hoạch hết ${pond.fishCount} con cá trước khi trả lô!`,
        'warn',
      );
      return false;
    }
    if (pond.assignedFarmerId) {
      const f = this.farmers.find((item) => item.id === pond.assignedFarmerId);
      if (f) {
        f.clearAssignment(this);
        f.cancelAction();
      }
    }
    pond.releaseWaitingForStock();
    this.fishFryProposals = this.fishFryProposals.filter((p) => p.pondId !== pond.id);
    pond.setStatus('locked');
    this.syncAllLotsNavGrid();
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 2.6, 0)),
      `Đã trả ${pond.label} (Ngưng phí thuê)`,
      'warn',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public digFishPond(pondId: string): boolean {
    const pond = this.findFishPondById(pondId);
    if (!pond || pond.status === 'locked' || pond.isDug) return false;
    if (pond.progressionLocked) {
      this.audio.playWarn();
      return false;
    }
    if (this.gold < FISH_POND_DIG_COST) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Cần ${FISH_POND_DIG_COST} Vàng để Đào Ao Cá!`,
        'warn',
      );
      return false;
    }

    this.gold -= FISH_POND_DIG_COST;
    pond.digPond();
    this.syncAllLotsNavGrid();
    this.setSelectedFishPond(pond);
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Đào ao nuôi cá',
      FISH_POND_DIG_COST,
      `Đào ${pond.label}`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 3.0, 0)),
      `Đã đào ${pond.label}! Thả cá giống ngay`,
      'water',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public changeFishPondSpecies(pondId: string, species: FishSpecies): boolean {
    const pond = this.findFishPondById(pondId);
    if (!pond) return false;
    if (pond.pondStage === 'waiting_for_stock' || this.isPondQueuedForFishManager(pond.id)) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        'Ao đang chờ Quản lý Ao thả cá giống!',
        'warn',
      );
      return false;
    }
    if (!pond.setSpecies(species)) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        'Hãy thu hoạch hết cá cũ trước khi đổi giống cá!',
        'warn',
      );
      return false;
    }
    this.audio.playSelect();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public upgradeFishPond(pondId: string): boolean {
    const pond = this.findFishPondById(pondId);
    if (!pond || !pond.canUpgrade()) return false;
    const nextCost = pond.getNextUpgradeCost();
    if (nextCost === null) return false;
    if (this.gold < nextCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 3.0, 0)),
        `Cần ${nextCost} Vàng nâng cấp ${pond.label} lên Cấp ${pond.level + 1}!`,
        'warn',
      );
      return false;
    }

    this.gold -= nextCost;
    if (!pond.upgradeLevel()) return false;
    const nextMax = pond.getMaxFish();
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Nâng cấp ao nuôi cá',
      nextCost,
      `Nâng cấp ${pond.label} lên Cấp ${pond.level} (Tối đa ${nextMax} con)`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 3.2, 0)),
      `${pond.label} lên Cấp ${pond.level} (Max ${nextMax} con)!`,
      'water',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public buyFishFry(pondId: string, species: FishSpecies, quantity = 1): boolean {
    const pond = this.findFishPondById(pondId);
    if (!pond || pond.progressionLocked || pond.status === 'locked' || !pond.isDug) {
      this.audio.playWarn();
      return false;
    }
    if (pond.waterDirty) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        'Các ao nuôi đã đủ cá hoặc chưa vệ sinh xong!',
        'warn',
      );
      return false;
    }
    if (pond.pondStage === 'waiting_for_stock' || this.isPondQueuedForFishManager(pond.id)) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        'Ao đang trong hàng đợi thả cá giống của Quản lý Ao!',
        'warn',
      );
      return false;
    }
    if (pond.fishCount > 0 && pond.species !== species) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Ao đang nuôi ${FISH_CONFIG[pond.species].label} — Thu hoạch hết trước khi đổi loại!`,
        'warn',
      );
      return false;
    }
    if (pond.fishCount === 0) {
      pond.setSpecies(species);
    }

    const maxFish = pond.getMaxFish();
    const room = maxFish - pond.fishCount;
    const actualQty = Math.min(quantity, room);
    if (actualQty <= 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Các ao nuôi đã đủ cá hoặc chưa vệ sinh xong!`,
        'warn',
      );
      return false;
    }

    const cfg = FISH_CONFIG[species];
    const totalCost = cfg.fryCost * actualQty;
    if (this.gold < totalCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
        `Cần ${totalCost} Vàng mua cá giống!`,
        'warn',
      );
      return false;
    }

    this.gold -= totalCost;
    pond.addFish(actualQty);
    if (totalCost > 0) {
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua cá giống',
        totalCost,
        `+${actualQty} ${cfg.label} giống vào ${pond.label}`,
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `+${actualQty} ${cfg.label} (-${totalCost}V)`,
      'water',
    );
    this.emitResources();
    this.emitFinance();
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public buyFishFryWholesale(species: FishSpecies, quantity = 5): boolean {
    const requestedQty = Math.floor(quantity);
    if (requestedQty <= 0) return false;
    if (this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cá giống mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    const capInfo = this.getAvailableFishFryCapacity();
    if (capInfo.totalCapacity <= 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Các ao nuôi đã đủ cá hoặc chưa vệ sinh xong!',
        'warn',
      );
      return false;
    }
    const qty = Math.min(requestedQty, capInfo.totalCapacity);
    const cfg = FISH_CONFIG[species];
    const unitCost = getWholesalePrice(cfg.fryCost);
    const totalCost = unitCost * qty;
    if (this.gold < totalCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${totalCost} Vàng!`,
        'warn',
      );
      return false;
    }

    this.gold -= totalCost;
    const order: AgriSupplyOrder =
      species === 'pangasius' ? { pangasiusFry: qty } : { carpFry: qty };
    if (qty >= 10) {
      this.serviceTruck.dispatchOrder(order, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ cá giống (Xe oxy giao)',
        totalCost,
        `Đặt xe oxy giao ${qty} ${cfg.label} giống thả ao`,
      );
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe bồn oxy giao ${qty} ${cfg.label} giống (-${totalCost}V)!`,
        'water',
      );
    } else {
      const stockedRes = this.stockFryIntoCleanEmptyPonds(species, qty);
      if (stockedRes.unplaced > 0) {
        this.gold += unitCost * stockedRes.unplaced;
      }
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ cá giống',
        unitCost * stockedRes.stocked,
        `+${stockedRes.stocked} ${cfg.label} giống thả thẳng vào ${stockedRes.pondLabels.join(', ')}`,
      );
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Đã thả ${stockedRes.stocked} ${cfg.label} giống vào ao (-${unitCost * stockedRes.stocked}V)`,
        'water',
      );
      this.emitExpansion();
      this.emitInspector();
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buyFishFeed(quantity = 1, wholesale = false): boolean {
    const qty = Math.floor(quantity);
    if (qty <= 0) return false;
    const unit = wholesale
      ? getWholesalePrice(SUPPLY_PRICES.fishFeed)
      : SUPPLY_PRICES.fishFeed;
    const cost = Math.round(unit * qty);
    const anchor = wholesale ? this.agriCenter : this.market;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Không đủ vàng!',
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    if (wholesale && qty >= 10) {
      this.serviceTruck.dispatchOrder({ fishFeedBags: qty }, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ thức ăn cá (Xe giao hàng)',
        cost,
        `Đặt giao ${qty} Bao thức ăn nuôi cá`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao ${qty} Thức ăn cá (-${cost}V)`,
        'water',
      );
    } else {
      this.fishFeedBags += qty;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        wholesale ? 'Mua sỉ thức ăn cá' : 'Mua thức ăn cá',
        cost,
        `+${qty} Bao thức ăn nuôi cá`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `+${qty} Bao thức ăn cá (-${cost}V)`,
        'water',
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buySpecialFishFeed(quantity = 1, wholesale = false): boolean {
    const qty = Math.floor(quantity);
    if (qty <= 0) return false;
    const unit = wholesale
      ? getWholesalePrice(SUPPLY_PRICES.specialFishFeed)
      : SUPPLY_PRICES.specialFishFeed;
    const cost = Math.round(unit * qty);
    const anchor = wholesale ? this.agriCenter : this.market;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Không đủ vàng!',
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    if (wholesale && qty >= 10) {
      this.serviceTruck.dispatchOrder({ specialFishFeedBags: qty }, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ thức ăn cá chuyên biệt (Xe giao)',
        cost,
        `Đặt giao ${qty} Bao thức ăn cá chuyên biệt`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao ${qty} Thức ăn cá chuyên biệt (-${cost}V)`,
        'water',
      );
    } else {
      this.specialFishFeedBags += qty;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        wholesale ? 'Mua sỉ thức ăn cá chuyên biệt' : 'Mua thức ăn cá chuyên biệt',
        cost,
        `+${qty} Bao thức ăn cá chuyên biệt (1.5x tốc độ)`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `+${qty} Thức ăn cá chuyên biệt (-${cost}V)`,
        'water',
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buyFishMedicine(quantity = 1, wholesale = false): boolean {
    const requestedQty = Math.floor(quantity);
    if (requestedQty <= 0 || this.getFarmLevel() < FISH_POND_REQUIRED_LEVEL) return false;
    const qty = Math.min(requestedQty, 50 - this.fishMedicineBottles);
    if (qty <= 0) return false;
    const unitCost = this.getFishMedicineUnitCost(wholesale);
    const totalCost = unitCost * qty;
    if (this.gold < totalCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Không đủ vàng mua thuốc chữa bệnh cá!',
        'warn',
      );
      return false;
    }
    this.gold -= totalCost;
    this.fishMedicineBottles += qty;
    this.recordFinance(
      'expense',
      'supplies_livestock',
      wholesale ? 'Mua sỉ thuốc chữa bệnh cá' : 'Mua thuốc chữa bệnh cá',
      totalCost,
      `+${qty} lọ thuốc chữa bệnh cá vào Nhà Kho Thủy Sản`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public assignFishPondTask(pondId: string, farmerId: string): boolean {
    const pond = this.findFishPondById(pondId);
    const farmer = this.farmers.find((f) => f.id === farmerId);
    if (!pond || !farmer || !pond.isDug || pond.progressionLocked) return false;
    if (farmer.isOnStrike) {
      this.audio.playWarn();
      this.spawnFloatingText(farmer.getHeadWorldPosition(), 'Đang đình công!', 'warn');
      return false;
    }
    if (this.rejectBusyEatingFarmer(farmer)) return false;
    if (farmer.profession !== 'farmer') {
      this.audio.playWarn();
      this.spawnFloatingText(
        farmer.getHeadWorldPosition(),
        'Chỉ Nông dân mới phụ trách Ao nuôi cá!',
        'warn',
      );
      return false;
    }

    if (pond.assignedFarmerId && pond.assignedFarmerId !== farmer.id) {
      const prev = this.farmers.find((f) => f.id === pond.assignedFarmerId);
      if (prev) {
        prev.clearAssignment(this);
        prev.cancelAction();
      }
    }

    const ok = farmer.assignToFishPond(pond, this);
    if (!ok) return false;
    this.audio.playCommand();
    this.spawnFloatingText(
      pond.center.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `${farmer.name} -> ${pond.label}`,
      'water',
    );
    this.skipSaveOnUnload = false;
    this.emitExpansion();
    this.emitInspector();
    return true;
  }

  public clearFishPondAssignment(pondId: string): void {
    const pond = this.findFishPondById(pondId);
    if (!pond) return;
    if (pond.assignedFarmerId) {
      const f = this.farmers.find((item) => item.id === pond.assignedFarmerId);
      if (f) {
        f.clearAssignment(this);
        f.cancelAction();
      }
    }
    pond.assignedFarmerId = null;
    this.emitExpansion();
    this.emitInspector();
  }

  public selectFishPondById(pondId: string): void {
    const pond = pondId ? this.findFishPondById(pondId) : null;
    this.setSelectedFishPond(pond);
    this.emitInspector();
  }

  // --- Market & Wholesale Agri-Center Actions (with Green Service Truck Delivery >= 10) ---
  private deliverServiceTruckCargo(order: AgriSupplyOrder): void {
    const parts: string[] = [];
    if (order.wheatSeeds) {
      this.wheatSeeds += order.wheatSeeds;
      parts.push(`+${order.wheatSeeds} Hạt Lúa`);
    }
    if (order.cornSeeds) {
      this.cornSeeds += order.cornSeeds;
      parts.push(`+${order.cornSeeds} Hạt Ngô`);
    }
    if (order.carrotSeeds) {
      this.carrotSeeds += order.carrotSeeds;
      parts.push(`+${order.carrotSeeds} Hạt Cà rốt`);
    }
    if (order.tomatoSeeds) {
      this.tomatoSeeds += order.tomatoSeeds;
      parts.push(`+${order.tomatoSeeds} Hạt Cà chua`);
    }
    if (order.potatoSeeds) {
      this.potatoSeeds += order.potatoSeeds;
      parts.push(`+${order.potatoSeeds} Hạt Khoai tây`);
    }
    if (order.fertilizerBags) {
      this.fertilizerBags += order.fertilizerBags;
      parts.push(`+${order.fertilizerBags} Phân bón`);
    }
    if (order.wateringCans) {
      this.wateringCansTotal += order.wateringCans;
      parts.push(`+${order.wateringCans} Bình tưới`);
    }
    if (order.pondCleanTools) {
      this.pondCleanToolsTotal += order.pondCleanTools;
      parts.push(`+${order.pondCleanTools} Dụng cụ vệ sinh ao`);
    }
    if (order.chickenFeedBags) {
      this.chickenFeedBags += order.chickenFeedBags;
      parts.push(`+${order.chickenFeedBags} Cám gà`);
    }
    if (order.fishFeedBags) {
      this.fishFeedBags += order.fishFeedBags;
      parts.push(`+${order.fishFeedBags} Thức ăn cá`);
    }
    if (order.specialFishFeedBags) {
      this.specialFishFeedBags += order.specialFishFeedBags;
      parts.push(`+${order.specialFishFeedBags} Thức ăn cá chuyên biệt`);
    }
    if (order.fishMedicineBottles) {
      this.fishMedicineBottles = Math.min(50, this.fishMedicineBottles + order.fishMedicineBottles);
      parts.push(`+${order.fishMedicineBottles} lọ thuốc cá`);
    }
    if (order.strawStored) {
      this.strawStored += order.strawStored;
      parts.push(`+${order.strawStored} Bó rơm`);
    }
    let fryRefundGold = 0;
    if (order.pangasiusFry) {
      const res = this.stockFryIntoCleanEmptyPonds('pangasius', order.pangasiusFry);
      if (res.stocked > 0) {
        parts.push(`+${res.stocked} Cá Tra giống thả ao`);
      }
      if (res.unplaced > 0) {
        fryRefundGold += getWholesalePrice(FISH_CONFIG.pangasius.fryCost) * res.unplaced;
      }
    }
    if (order.carpFry) {
      const res = this.stockFryIntoCleanEmptyPonds('carp', order.carpFry);
      if (res.stocked > 0) {
        parts.push(`+${res.stocked} Cá Chép giống thả ao`);
      }
      if (res.unplaced > 0) {
        fryRefundGold += getWholesalePrice(FISH_CONFIG.carp.fryCost) * res.unplaced;
      }
    }
    if (fryRefundGold > 0) {
      this.gold += fryRefundGold;
      parts.push(`Hoàn ${fryRefundGold}V (ao hết chỗ)`);
    }
    if (parts.length > 0) {
      this.barn.triggerPulse();
      this.audio.playHarvest();
      this.spawnFloatingText(
        this.barn.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao hàng: ${parts.join(', ')}`,
        'seed',
      );
      this.skipSaveOnUnload = false;
      this.emitResources();
      this.emitExpansion();
      this.emitInspector();
    }
  }

  public submitAgriWholesaleCart(order: AgriSupplyOrder): boolean {
    const canBuyFishFry = this.getFarmLevel() >= FISH_POND_REQUIRED_LEVEL;
    const clean: AgriSupplyOrder = {
      wheatSeeds: Math.max(0, Math.floor(order.wheatSeeds ?? 0)),
      cornSeeds: Math.max(0, Math.floor(order.cornSeeds ?? 0)),
      carrotSeeds: this.getFarmLevel() >= CROP_CONFIG.carrot.requiredLevel
        ? Math.max(0, Math.floor(order.carrotSeeds ?? 0))
        : 0,
      tomatoSeeds: this.getFarmLevel() >= CROP_CONFIG.tomato.requiredLevel
        ? Math.max(0, Math.floor(order.tomatoSeeds ?? 0))
        : 0,
      potatoSeeds: this.getFarmLevel() >= CROP_CONFIG.potato.requiredLevel
        ? Math.max(0, Math.floor(order.potatoSeeds ?? 0))
        : 0,
      fertilizerBags: Math.max(0, Math.floor(order.fertilizerBags ?? 0)),
      wateringCans: Math.max(0, Math.floor(order.wateringCans ?? 0)),
      pondCleanTools: Math.max(0, Math.floor(order.pondCleanTools ?? 0)),
      chickenFeedBags: 0,
      fishFeedBags: Math.max(0, Math.floor(order.fishFeedBags ?? 0)),
      specialFishFeedBags: Math.max(0, Math.floor(order.specialFishFeedBags ?? 0)),
      strawStored: Math.max(0, Math.floor(order.strawStored ?? 0)),
      pangasiusFry: canBuyFishFry ? Math.max(0, Math.floor(order.pangasiusFry ?? 0)) : 0,
      carpFry: canBuyFishFry ? Math.max(0, Math.floor(order.carpFry ?? 0)) : 0,
    };
    const requestedFry = (clean.pangasiusFry ?? 0) + (clean.carpFry ?? 0);
    if (requestedFry > 0) {
      const capInfo = this.getAvailableFishFryCapacity();
      if (capInfo.totalCapacity <= 0) {
        this.audio.playWarn();
        this.spawnFloatingText(
          this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
          'Các ao nuôi đã đủ cá hoặc chưa vệ sinh xong!',
          'warn',
        );
        return false;
      }
      if (requestedFry > capInfo.totalCapacity) {
        this.audio.playWarn();
        this.spawnFloatingText(
          this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
          `Tổng cá giống vượt sức chứa ao trống sạch (${capInfo.totalCapacity} con)!`,
          'warn',
        );
        return false;
      }
    }
    const totalQty = countSupplyOrderItems(clean);
    if (totalQty <= 0) {
      this.audio.playWarn();
      return false;
    }

    const totalCost =
      (clean.wheatSeeds ?? 0) * getWholesalePrice(CROP_CONFIG.wheat.seedCost) +
      (clean.cornSeeds ?? 0) * getWholesalePrice(CROP_CONFIG.corn.seedCost) +
      (clean.carrotSeeds ?? 0) * getWholesalePrice(CROP_CONFIG.carrot.seedCost) +
      (clean.tomatoSeeds ?? 0) * getWholesalePrice(CROP_CONFIG.tomato.seedCost) +
      (clean.potatoSeeds ?? 0) * getWholesalePrice(CROP_CONFIG.potato.seedCost) +
      (clean.fertilizerBags ?? 0) * getWholesalePrice(SUPPLY_PRICES.fertilizer) +
      (clean.wateringCans ?? 0) * getWholesalePrice(SUPPLY_PRICES.wateringCan) +
      (clean.pondCleanTools ?? 0) * getWholesalePrice(SUPPLY_PRICES.pondCleanTool) +
      (clean.fishFeedBags ?? 0) * getWholesalePrice(SUPPLY_PRICES.fishFeed) +
      (clean.specialFishFeedBags ?? 0) * getWholesalePrice(SUPPLY_PRICES.specialFishFeed) +
      getWholesalePrice(SUPPLY_PRICES.straw) * (clean.strawStored ?? 0) +
      (clean.pangasiusFry ?? 0) * getWholesalePrice(FISH_CONFIG.pangasius.fryCost) +
      (clean.carpFry ?? 0) * getWholesalePrice(FISH_CONFIG.carp.fryCost);

    if (this.gold < totalCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${totalCost} Vàng!`,
        'warn',
      );
      return false;
    }

    this.gold -= totalCost;
    this.recordFinance(
      'expense',
      'supplies_livestock',
      totalQty >= 10 ? 'Mua sỉ vật tư (Xe giao hàng)' : 'Mua sỉ vật tư',
      totalCost,
      `Đặt ${totalQty} vật tư tại Trung tâm Dịch vụ`,
    );

    if (totalQty >= 10) {
      this.serviceTruck.dispatchOrder(clean, this.navGrid);
      this.spawnFloatingText(
        this.agriCenter.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
        `Xe dịch vụ xuất phát giao ${totalQty} vật tư (-${totalCost}V)!`,
        'seed',
      );
    } else {
      this.deliverServiceTruckCargo(clean);
    }

    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buySeeds(cropType: CropType, quantity = 1, wholesale = false): boolean {
    const qty = Math.floor(quantity);
    if (qty <= 0) return false;
    if (getFarmLevelInfo(this.farmXp).level < CROP_CONFIG[cropType].requiredLevel) {
      this.audio.playWarn();
      this.spawnFloatingText(
        (wholesale ? this.agriCenter : this.market).group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `${CROP_CONFIG[cropType].label} mở khóa ở Trang trại Lv.${CROP_CONFIG[cropType].requiredLevel}`,
        'warn',
      );
      return false;
    }
    const baseUnit = CROP_CONFIG[cropType].seedCost;
    const unitCost = wholesale ? getWholesalePrice(baseUnit) : baseUnit;
    const totalCost = unitCost * qty;
    const anchor = wholesale ? this.agriCenter : this.market;

    if (this.gold < totalCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Không đủ vàng!',
        'warn',
      );
      return false;
    }

    this.gold -= totalCost;
    this.activeSeedType = cropType;
    const seedOrder: AgriSupplyOrder = {};
    if (cropType === 'wheat') seedOrder.wheatSeeds = qty;
    else if (cropType === 'corn') seedOrder.cornSeeds = qty;
    else if (cropType === 'carrot') seedOrder.carrotSeeds = qty;
    else if (cropType === 'tomato') seedOrder.tomatoSeeds = qty;
    else seedOrder.potatoSeeds = qty;
    if (wholesale && qty >= 10) {
      this.serviceTruck.dispatchOrder(seedOrder, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ hạt giống (Xe giao hàng)',
        totalCost,
        `Đặt giao ${qty} Hạt ${CROP_CONFIG[cropType].label}`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao ${qty} Hạt ${CROP_CONFIG[cropType].label} (-${totalCost}V)`,
        'seed',
      );
    } else {
      if (cropType === 'wheat') this.wheatSeeds += qty;
      else if (cropType === 'corn') this.cornSeeds += qty;
      else if (cropType === 'carrot') this.carrotSeeds += qty;
      else if (cropType === 'tomato') this.tomatoSeeds += qty;
      else this.potatoSeeds += qty;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        wholesale ? 'Mua sỉ hạt giống' : 'Mua hạt giống',
        totalCost,
        `+${qty} Hạt ${CROP_CONFIG[cropType].label}`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `+${qty} Hạt ${CROP_CONFIG[cropType].label} (-${totalCost}V)`,
        'seed',
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buyWateringCan(wholesale = false, quantity = 1): boolean {
    const unitCost = wholesale
      ? getWholesalePrice(SUPPLY_PRICES.wateringCan)
      : SUPPLY_PRICES.wateringCan;
    const cost = unitCost * quantity;
    const anchor = wholesale ? this.agriCenter : this.market;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${cost} Vàng!`,
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    if (wholesale && quantity >= 10) {
      this.serviceTruck.dispatchOrder({ wateringCans: quantity }, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ vật tư (Xe giao hàng)',
        cost,
        `Đặt giao ${quantity} Bình tưới`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao ${quantity} Bình tưới (-${cost}V)`,
        'water',
      );
    } else {
      this.wateringCansTotal += quantity;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua vật tư',
        cost,
        `+${quantity} Bình tưới nước`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `+${quantity} Bình tưới (-${cost}V)`,
        'water',
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buyPondCleanTool(wholesale = false, quantity = 1): boolean {
    const qty = Math.max(1, Math.floor(quantity));
    const unitCost = wholesale
      ? getWholesalePrice(SUPPLY_PRICES.pondCleanTool)
      : SUPPLY_PRICES.pondCleanTool;
    const cost = unitCost * qty;
    const anchor = wholesale ? this.agriCenter : this.market;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${cost} Vàng!`,
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    if (wholesale && qty >= 10) {
      this.serviceTruck.dispatchOrder({ pondCleanTools: qty }, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ vật tư (Xe giao hàng)',
        cost,
        `Đặt giao ${qty} Dụng cụ vệ sinh ao`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao ${qty} Dụng cụ VS ao (-${cost}V)`,
        'water',
      );
    } else {
      this.pondCleanToolsTotal += qty;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua vật tư',
        cost,
        `+${qty} Dụng cụ vệ sinh ao`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `+${qty} Dụng cụ VS ao (-${cost}V)`,
        'water',
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buyFertilizer(quantity = 1, wholesale = false): boolean {
    const unit = wholesale
      ? getWholesalePrice(SUPPLY_PRICES.fertilizer)
      : SUPPLY_PRICES.fertilizer;
    const cost = unit * quantity;
    const anchor = wholesale ? this.agriCenter : this.market;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Không đủ vàng!',
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    if (wholesale && quantity >= 10) {
      this.serviceTruck.dispatchOrder({ fertilizerBags: quantity }, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ phân bón (Xe giao hàng)',
        cost,
        `Đặt giao ${quantity} Bao phân bón`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao ${quantity} Phân bón (-${cost}V)`,
        'seed',
      );
    } else {
      this.fertilizerBags += quantity;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        wholesale ? 'Mua sỉ phân bón' : 'Mua phân bón',
        cost,
        `+${quantity} Bao phân bón`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `+${quantity} Bao phân bón (-${cost}V)`,
        'seed',
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buyAnimal(
    penType: PenType,
    source: 'barn' | 'market' | 'agri_center' = 'barn',
    quantity = 1,
    targetPenId?: string,
  ): boolean {
    const cfg = LIVESTOCK_CONFIG[penType];
    const reqLv = PEN_REQUIRED_FARM_LEVEL[penType];
    const anchor =
      source === 'market' ? this.market : source === 'agri_center' ? this.agriCenter : this.barn;

    if (this.getFarmLevel() < reqLv) {
      this.audio.playWarn();
      const reqXp = reqLv === 2 ? 100 : 350;
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `${cfg.label} mở khóa ở Trang trại Lv.${reqLv} (${reqXp} EXP)!`,
        'warn',
      );
      return false;
    }

    const matchingPens = this.pens.filter((p) => p.type === penType);
    const pen =
      (targetPenId ? this.pens.find((p) => p.id === targetPenId && p.type === penType) : null) ??
      matchingPens.find((p) => !p.bankLocked && p.animalCount < p.getMaxAnimals()) ??
      matchingPens[0] ??
      null;

    if (!pen) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Chưa xây ${cfg.label}! Hãy thuê Lô Chăn Nuôi phía Tây để xây chuồng trước.`,
        'warn',
      );
      return false;
    }
    if (pen.progressionLocked) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `${pen.label} mở khóa ở Trang trại Lv.${pen.requiredFarmLevel}!`,
        'warn',
      );
      return false;
    }
    if (pen.bankLocked) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `${pen.label} đang bị Ngân Hàng niêm phong!`,
        'warn',
      );
      return false;
    }

    const maxCap = pen.getMaxAnimals();
    const availableSpace = maxCap - pen.animalCount;
    const actualQty = Math.min(quantity, availableSpace);
    if (actualQty <= 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `${pen.label} đã đầy (${maxCap} con — Có thể nâng cấp chuồng)!`,
        'warn',
      );
      return false;
    }

    const unitCost =
      source === 'agri_center' ? getWholesalePrice(cfg.animalPrice) : cfg.animalPrice;
    const totalCost = unitCost * actualQty;
    if (this.gold < totalCost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${totalCost} Vàng!`,
        'warn',
      );
      return false;
    }

    this.gold -= totalCost;
    for (let i = 0; i < actualQty; i++) {
      pen.addAnimal();
    }
    this.recordFinance(
      'expense',
      'supplies_livestock',
      source === 'agri_center' ? 'Mua sỉ con giống' : 'Mua con giống',
      totalCost,
      `+${actualQty} ${cfg.animalName} (${pen.label})`,
    );
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    this.emitExpansion();
    this.emitInspector();
    this.spawnFloatingText(
      pen.position.clone().add(new THREE.Vector3(0, 2.8, 0)),
      `+${actualQty} ${cfg.animalName} (-${totalCost}V)`,
      'farmer',
    );
    return true;
  }

  public buyChickenFeed(quantity = 1, wholesale = false): boolean {
    const unit = wholesale
      ? getWholesalePrice(SUPPLY_PRICES.chickenFeed)
      : SUPPLY_PRICES.chickenFeed;
    const cost = Math.round(unit * quantity);
    const anchor = wholesale ? this.agriCenter : this.market;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Không đủ vàng!',
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    if (wholesale && quantity >= 10) {
      this.serviceTruck.dispatchOrder({ chickenFeedBags: quantity }, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ thức ăn (Xe giao hàng)',
        cost,
        `Đặt giao ${quantity} Bao cám gà`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao ${quantity} Bao cám gà (-${cost}V)`,
        'corn',
      );
    } else {
      this.chickenFeedBags += quantity;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua thức ăn',
        cost,
        `+${quantity} Bao cám gà`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `+${quantity} Bao cám gà (-${cost}V)`,
        'corn',
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  public buyStraw(quantity = 1, wholesale = false): boolean {
    const unit = wholesale ? getWholesalePrice(SUPPLY_PRICES.straw) : SUPPLY_PRICES.straw;
    const cost = Math.round(unit * quantity);
    const anchor = wholesale ? this.agriCenter : this.market;
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Không đủ vàng!',
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    if (wholesale && quantity >= 10) {
      this.serviceTruck.dispatchOrder({ strawStored: quantity }, this.navGrid);
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua sỉ thức ăn (Xe giao hàng)',
        cost,
        `Đặt giao ${quantity} Bó rơm khô`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Xe dịch vụ giao ${quantity} Bó rơm (-${cost}V)`,
        'rice',
      );
    } else {
      this.strawStored += quantity;
      this.recordFinance(
        'expense',
        'supplies_livestock',
        'Mua thức ăn',
        cost,
        `+${quantity} Bó rơm khô`,
      );
      this.spawnFloatingText(
        anchor.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `+${quantity} Bó rơm khô (-${cost}V)`,
        'rice',
      );
    }
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    return true;
  }

  // --- Veterinary Center Action ---
  public getVetFee(): number {
    const base = this.unlockedTechs.has('bio_immunity')
      ? Math.round(VET_BASE_FEE * 0.5)
      : VET_BASE_FEE;
    return this.hasActiveAccountant()
      ? Math.round(base * (1 - this.getActiveAccountantDiscount()))
      : base;
  }

  public callVeterinarian(penId: string): boolean {
    if (this.getFarmLevel() < 3) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.vetCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Trung tâm Thú y mở khóa ở Trang trại Lv.3 (350 EXP)!',
        'warn',
      );
      return false;
    }
    const pen = this.findPenById(penId);
    if (!pen || pen.animalCount <= 0) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.vetCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        'Chuồng chưa có vật nuôi!',
        'warn',
      );
      return false;
    }

    const fee = this.getVetFee();
    if (this.gold < fee) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.vetCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        `Cần ${fee} Vàng!`,
        'warn',
      );
      return false;
    }

    this.gold -= fee;
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Dịch vụ Thú y',
      fee,
      `Khám & tiêm phòng ${pen.label}`,
    );
    this.veterinarian.dispatchToPen(pen, this.vetCenter, this);
    this.vetCenter.triggerPulse();
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.emitResources();
    this.spawnFloatingText(
      this.vetCenter.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
      `Bác sĩ tới ${pen.label} (-${fee}V)`,
      'water',
    );
    return true;
  }

  public sellStoredFromMarketUI(): void {
    const res = this.sellAllAvailableCrops(0, 0);
    if (res.totalGold > 0) {
      this.market.triggerPulse();
      this.audio.playCoin();
      this.spawnFloatingText(
        this.market.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
        `+${res.totalGold} Vàng`,
        'gold',
      );
    } else {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.market.group.position.clone().add(new THREE.Vector3(0, 3.6, 0)),
        'Kho chưa có nông sản!',
        'warn',
      );
    }
  }

  public detachSelectedVehicles(): void {
    let detached = false;
    for (const u of this.selectedUnits) {
      if (u instanceof Boss && u.attachedMotorbike) {
        u.dismountMotorbike(false);
        detached = true;
      } else if (u instanceof Farmer && u.attachedVehicle) {
        u.detachVehicle();
        if (u.taskState === 'idle') u.activity = 'idle';
        detached = true;
      }
    }
    if (detached) {
      this.audio.playSelect();
      this.emitSelection();
      this.emitResources();
      this.emitExpansion();
      this.emitInspector();
    }
  }

  public bossMountMotorbike(vehicleId?: string): boolean {
    const bike = vehicleId
      ? this.vehicles.find((v): v is Motorbike => v instanceof Motorbike && v.id === vehicleId) ?? null
      : this.findFreeMotorbike(this.boss.group.position);
    if (!bike) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.boss.getHeadWorldPosition(),
        'Không có Xe máy nào đang rảnh tại bãi!',
        'warn',
      );
      return false;
    }
    this.setSelection([this.boss]);
    this.boss.commandInteractMotorbike(bike, this);
    this.spawnGroundMarker(bike.group.position, 0x14b8a6);
    this.audio.playCommand();
    this.emitSelection();
    return true;
  }

  public bossDismountMotorbike(returnToParking = false): boolean {
    if (!this.boss.attachedMotorbike) return false;
    const bike = this.boss.dismountMotorbike(returnToParking);
    this.audio.playSelect();
    this.spawnFloatingText(
      this.boss.getHeadWorldPosition(),
      bike ? 'Ông Chủ đã xuống Xe máy' : 'Ông Chủ đã xuống xe',
      'farmer',
    );
    this.emitSelection();
    this.emitResources();
    this.emitExpansion();
    return true;
  }

  public setMuted(muted: boolean): void {
    this.audio.muted = muted;
  }

  public focusFarm(): void {
    this.camTargetDesired.set(2.0, 0, -0.5);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 29;
  }

  public focusMarket(): void {
    this.camTargetDesired.set(32.5, 0, 4.5);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 28;
  }

  public focusServices(): void {
    this.camTargetDesired.set(16.0, 0, -21.0);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 44;
  }

  public focusBank(): void {
    this.camTargetDesired.set(24.0, 0, -25.0);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 26;
  }

  public focusTaxOffice(): void {
    this.camTargetDesired.set(35.0, 0, -25.0);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 26;
  }

  public focusProcessing(): void {
    this.camTargetDesired.set(20.5, 0, -5.2);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 28;
  }

  public focusExpansionLots(): void {
    this.camTargetDesired.set(-28.0, 0, 0.0);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 36;
  }

  public focusFishPonds(): void {
    this.camTargetDesired.set(38.0, 0, 32.0);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 38;
    this.clampCameraTarget();
  }

  public focusTransport(): void {
    this.camTargetDesired.set(50.0, 0, 2.0);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 30;
  }

  public focusOffice(): void {
    const pos = this.office.group.position;
    this.camTargetDesired.set(pos.x, 0, pos.z);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 26;
    this.clampCameraTarget();
  }

  public focusColdStorage(): void {
    const pos = this.coldStorage.group.position;
    this.camTargetDesired.set(pos.x, 0, pos.z);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 26;
    this.clampCameraTarget();
  }

  public focusCanteen(): void {
    const pos = this.canteen.group.position;
    this.camTargetDesired.set(pos.x, 0, pos.z);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 24;
    this.clampCameraTarget();
  }

  public setCanteenMode(mode: CanteenSupplyMode): void {
    if (this.canteenMode === mode) return;
    this.canteenMode = mode;
    this.audio.playSelect();
    this.canteen.triggerPulse();
    this.spawnFloatingText(
      this.canteen.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
      mode === 'SELF_SUPPLY'
        ? 'Nhà Ăn: Bếp ăn tự túc (Dùng kho)'
        : 'Nhà Ăn: Đặt suất ăn ngoài (Tiền mặt)',
      mode === 'SELF_SUPPLY' ? 'seed' : 'gold',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  private getCanteenFoodRawStock(key: MarketSellItemKey): number {
    switch (key) {
      case 'bread':
        return this.breadStored;
      case 'eggs':
        return this.eggsStored;
      case 'milk':
        return this.milkStored;
      case 'pangasius':
        return this.pangasiusStored;
      case 'carp':
        return this.carpStored;
      case 'potato':
      case 'carrot':
        return this.getStoredCropCount(key);
      case 'corn':
        return this.cornStored;
      default:
        return 0;
    }
  }

  private consumeOneCanteenFoodUnit(key: MarketSellItemKey): boolean {
    switch (key) {
      case 'bread':
        if (this.breadStored < 1) return false;
        this.breadStored -= 1;
        return true;
      case 'eggs':
        if (this.eggsStored < 1) return false;
        this.eggsStored -= 1;
        return true;
      case 'milk':
        if (this.milkStored < 1) return false;
        this.milkStored -= 1;
        return true;
      case 'pangasius':
        if (this.pangasiusStored < 1) return false;
        this.pangasiusStored -= 1;
        return true;
      case 'carp':
        if (this.carpStored < 1) return false;
        this.carpStored -= 1;
        return true;
      case 'potato':
      case 'carrot': {
        const cur = this.getStoredCropCount(key);
        if (cur < 1) return false;
        this.setStoredCropCount(key, cur - 1);
        return true;
      }
      case 'corn':
        if (this.cornStored < 1) return false;
        this.cornStored -= 1;
        return true;
      default:
        return false;
    }
  }

  public getCanteenFoodQueue(): CanteenFoodQueueItem[] {
    const priorityItems: Array<{ key: MarketSellItemKey; label: string }> = [
      { key: 'bread', label: 'Bánh mì nướng' },
      { key: 'eggs', label: 'Trứng gà' },
      { key: 'milk', label: 'Sữa bò' },
      { key: 'pangasius', label: 'Cá Tra thịt' },
      { key: 'carp', label: 'Cá Chép thịt' },
      { key: 'potato', label: 'Khoai tây' },
      { key: 'carrot', label: 'Cà rốt' },
      { key: 'corn', label: 'Ngô' },
    ];
    const contractReserved = this.getContractReservedAmounts();
    const seafoodReserved = this.getReservedSeafoodFish();
    return priorityItems.map((item) => {
      const totalStock = Math.max(0, Math.floor(this.getCanteenFoodRawStock(item.key)));
      const contractAmt =
        item.key === 'pangasius'
          ? Math.max(contractReserved.pangasius ?? 0, seafoodReserved.pangasius)
          : item.key === 'carp'
            ? Math.max(contractReserved.carp ?? 0, seafoodReserved.carp)
            : (contractReserved[item.key as TruckCargoKey] ?? 0);
      const reservedStock = Math.min(totalStock, Math.max(0, Math.floor(contractAmt)));
      const availableStock = Math.max(0, totalStock - reservedStock);
      return {
        key: item.key,
        label: item.label,
        totalStock,
        reservedStock,
        availableStock,
      };
    });
  }

  private settleUnpaidMealCost(): number {
    if (this.isSettlingUnpaidMeals || this.unpaidMealCost <= 0 || this.gold <= 0) {
      return 0;
    }
    const payNow = Math.min(this.gold, this.unpaidMealCost);
    if (payNow <= 0) return 0;
    this.isSettlingUnpaidMeals = true;
    try {
      this.gold -= payNow;
      this.unpaidMealCost -= payNow;
      this.recordFinance(
        'expense',
        'canteen_meals',
        'Thanh toán tiền ăn nhân viên còn nợ',
        payNow,
        this.unpaidMealCost > 0
          ? `Còn nợ ${this.unpaidMealCost}V tiền ăn`
          : 'Đã thanh toán dứt điểm tiền ăn còn nợ',
      );
      const now = performance.now();
      if (now - this.canteenMealToastAt >= 1800) {
        this.canteenMealToastAt = now;
        this.spawnFloatingText(
          this.canteen.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
          `Trả nợ tiền ăn -${payNow}V 🍚`,
          'warn',
        );
      }
      return payNow;
    } finally {
      this.isSettlingUnpaidMeals = false;
    }
  }

  public completeCanteenMeal(farmer: Farmer): void {
    this.totalMealsServed += 1;
    const ledger = this.getOrCreateDailyLedger(this.gameDay);
    ledger.mealsServed = (ledger.mealsServed ?? 0) + 1;

    const hasActiveAccountant = this.farmers.some(
      (f) => f.profession === 'accountant' && !f.isOnStrike && !f.isDismissing(),
    );
    const mealCost = hasActiveAccountant
      ? CANTEEN_MEAL_COST_ACCOUNTANT
      : CANTEEN_MEAL_COST_STANDARD;

    const now = performance.now();
    const canToast = now - this.canteenMealToastAt >= 1800;

    if (this.canteenMode === 'SELF_SUPPLY') {
      let pulledLabel: string | null = null;
      if (this.canteenFoodBuffer <= 0) {
        const queue = this.getCanteenFoodQueue();
        const candidate = queue.find((item) => item.availableStock >= 1);
        if (candidate && this.consumeOneCanteenFoodUnit(candidate.key)) {
          this.canteenFoodBuffer += CANTEEN_SERVINGS_PER_FOOD_UNIT;
          pulledLabel = candidate.label;
        }
      }
      if (this.canteenFoodBuffer > 0) {
        this.canteenFoodBuffer -= 1;
        if (canToast) {
          this.canteenMealToastAt = now;
          this.spawnFloatingText(
            this.canteen.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
            pulledLabel
              ? `🍚 Bếp tự túc: lấy 1 ${pulledLabel} (còn ${this.canteenFoodBuffer} suất)`
              : `🍚 Bếp tự túc: -1 suất (còn ${this.canteenFoodBuffer} suất)`,
            'seed',
          );
        }
        this.skipSaveOnUnload = false;
        this.emitResources();
        this.emitFinance();
        return;
      }
    }

    const paidNow = Math.max(0, Math.min(this.gold, mealCost));
    const shortfall = mealCost - paidNow;
    if (paidNow > 0) {
      this.gold -= paidNow;
      this.recordFinance(
        'expense',
        'canteen_meals',
        'Chi phí tiền ăn nhân viên',
        paidNow,
        `${farmer.name} · 1 suất ăn${hasActiveAccountant ? ' (Giảm giá Kế Toán)' : ''}${
          shortfall > 0 ? ` · Ghi nợ ${shortfall}V` : ''
        }`,
      );
    }
    if (shortfall > 0) {
      this.unpaidMealCost += shortfall;
    }
    if (canToast) {
      this.canteenMealToastAt = now;
      const prefix = this.canteenMode === 'SELF_SUPPLY' ? 'Kho hết đồ ăn · ' : '';
      const debtTag = shortfall > 0 ? ` (Nợ +${shortfall}V)` : '';
      this.spawnFloatingText(
        this.canteen.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
        `${prefix}-${mealCost}V 🍚${debtTag}`,
        shortfall > 0 ? 'warn' : 'gold',
      );
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
  }

  public isColdStorageAvailable(): boolean {
    return (
      this.getFarmLevel() >= COLD_STORAGE_REQUIRED_LEVEL &&
      (this.coldStorageOwned || this.coldStorageRented)
    );
  }

  public getColdStorageUsed(): number {
    let sum = 0;
    for (const def of TRUCK_CARGO_ITEMS) {
      sum += Math.max(0, Math.floor(this.coldStorageInventory[def.key] ?? 0));
    }
    return sum;
  }

  public getColdStorageSummary(): ColdStorageSummary {
    const unlocked = this.getFarmLevel() >= COLD_STORAGE_REQUIRED_LEVEL;
    const active = unlocked && (this.coldStorageOwned || this.coldStorageRented);
    const used = this.getColdStorageUsed();
    let estimatedBaseValue = 0;
    let estimatedDynamicValue = 0;
    const invCopy: Partial<Record<TruckCargoKey, number>> = {};
    const targetCopy: Partial<Record<TruckCargoKey, number>> = {};

    for (const def of TRUCK_CARGO_ITEMS) {
      const qty = Math.max(0, Math.floor(this.coldStorageInventory[def.key] ?? 0));
      if (qty > 0) {
        invCopy[def.key] = qty;
        const basePrice =
          def.key === 'pangasius' || def.key === 'carp'
            ? FISH_CONFIG[def.key].marketPrice
            : this.getMarketItemMeta(def.key).unitPrice / Math.max(0.01, this.marketEconomy.getMultiplier(def.key));
        const cleanBase = Math.max(1, Math.round(basePrice));
        const dynPrice = this.marketEconomy.getDynamicPrice(cleanBase, def.key);
        estimatedBaseValue += qty * cleanBase;
        estimatedDynamicValue += qty * dynPrice;
      }
      const target = Math.max(0, Math.floor(this.coldStorageStashTargets[def.key] ?? 0));
      if (target > 0) {
        targetCopy[def.key] = target;
      }
    }

    return {
      unlocked,
      owned: this.coldStorageOwned,
      rented: this.coldStorageRented,
      active,
      capacity: COLD_STORAGE_CAPACITY,
      used,
      rentDaily: Math.round(COLD_STORAGE_RENT_DAILY * (1 - this.getActiveAccountantDiscount())),
      buyPrice: COLD_STORAGE_BUY_PRICE,
      autoSellThreshold: this.coldStorageAutoSellThreshold,
      inventory: invCopy,
      stashTargets: targetCopy,
      estimatedBaseValue,
      estimatedDynamicValue,
    };
  }

  public rentColdStorage(): boolean {
    if (this.getFarmLevel() < COLD_STORAGE_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
        `Kho Lạnh mở khóa ở Trang trại Lv.${COLD_STORAGE_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    if (this.coldStorageOwned || this.coldStorageRented) return false;
    const factor = 1 - this.getActiveAccountantDiscount();
    const cost = Math.round(COLD_STORAGE_RENT_DAILY * factor);
    if (this.gold < cost) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
        `Cần ${cost} Vàng để thuê Kho Lạnh!`,
        'warn',
      );
      return false;
    }
    this.gold -= cost;
    this.coldStorageRented = true;
    this.coldStorageRentedAtDay = this.gameDay;
    this.recordFinance(
      'expense',
      'cold_storage_rent',
      'Thuê Kho Lạnh Bảo Quản',
      cost,
      `Thuê Kho Lạnh (${COLD_STORAGE_RENT_DAILY}V/ngày)`,
    );
    this.coldStorage.triggerPulse();
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
      `Đã thuê Kho Lạnh (-${cost}V) · Sức chứa ${COLD_STORAGE_CAPACITY}!`,
      'gold',
    );
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return true;
  }

  public returnColdStorage(): boolean {
    if (!this.coldStorageRented || this.coldStorageOwned) return false;
    let returnedTotal = 0;
    for (const def of TRUCK_CARGO_ITEMS) {
      const qty = Math.max(0, Math.floor(this.coldStorageInventory[def.key] ?? 0));
      if (qty > 0) {
        this.addBarnStockForMarketItem(def.key, qty);
        returnedTotal += qty;
      }
    }
    this.coldStorageInventory = {};
    this.coldStorageRented = false;
    this.skipSaveOnUnload = false;
    this.audio.playSelect();
    this.spawnFloatingText(
      this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
      returnedTotal > 0
        ? `Đã trả Kho Lạnh & chuyển ${returnedTotal} hàng về Nhà Kho!`
        : 'Đã trả Kho Lạnh (Ngưng phí thuê ngày)',
      'warn',
    );
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return true;
  }

  public buyColdStorage(): boolean {
    if (this.getFarmLevel() < COLD_STORAGE_REQUIRED_LEVEL) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
        `Kho Lạnh mở khóa ở Trang trại Lv.${COLD_STORAGE_REQUIRED_LEVEL}!`,
        'warn',
      );
      return false;
    }
    if (this.coldStorageOwned) return false;
    if (this.gold < COLD_STORAGE_BUY_PRICE) {
      this.audio.playWarn();
      this.spawnFloatingText(
        this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.0, 0)),
        `Cần ${COLD_STORAGE_BUY_PRICE} Vàng để mua đứt Kho Lạnh!`,
        'warn',
      );
      return false;
    }
    this.gold -= COLD_STORAGE_BUY_PRICE;
    this.coldStorageOwned = true;
    this.coldStorageRented = false;
    this.recordFinance(
      'expense',
      'supplies_livestock',
      'Mua đứt Kho Lạnh Bảo Quản',
      COLD_STORAGE_BUY_PRICE,
      'Sở hữu vĩnh viễn Kho Lạnh 200 sức chứa (0V thuê/ngày)',
    );
    this.coldStorage.triggerPulse();
    this.skipSaveOnUnload = false;
    this.audio.playCoin();
    this.spawnFloatingText(
      this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
      `Sở hữu vĩnh viễn Kho Lạnh (-${COLD_STORAGE_BUY_PRICE}V)!`,
      'gold',
    );
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return true;
  }

  public depositToColdStorage(item: TruckCargoKey, qty: number, silent = false): number {
    if (!this.isColdStorageAvailable()) {
      if (!silent) {
        this.audio.playWarn();
        this.spawnFloatingText(
          this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
          'Hãy mở khóa (Lv.8) & thuê/mua Kho Lạnh trước!',
          'warn',
        );
      }
      return 0;
    }
    const req = Math.max(0, Math.floor(qty));
    if (req <= 0) return 0;
    const freeSpace = Math.max(0, COLD_STORAGE_CAPACITY - this.getColdStorageUsed());
    const barnStock = this.getBarnStockForTruckItem(item);
    const take = Math.min(req, freeSpace, barnStock);
    if (take <= 0) {
      if (!silent) {
        this.audio.playWarn();
        this.spawnFloatingText(
          this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
          freeSpace <= 0 ? 'Kho Lạnh đã đầy 200/200!' : 'Nhà Kho không đủ hàng!',
          'warn',
        );
      }
      return 0;
    }
    const consumed = this.consumeBarnStockForTruck(item, take);
    if (consumed <= 0) return 0;
    this.coldStorageInventory[item] =
      Math.max(0, Math.floor(this.coldStorageInventory[item] ?? 0)) + consumed;
    this.skipSaveOnUnload = false;
    if (!silent) {
      this.coldStorage.triggerPulse();
      this.audio.playSelect();
    }
    this.emitResources();
    return consumed;
  }

  public withdrawFromColdStorage(item: TruckCargoKey, qty: number): number {
    if (!this.isColdStorageAvailable()) return 0;
    const req = Math.max(0, Math.floor(qty));
    const stored = Math.max(0, Math.floor(this.coldStorageInventory[item] ?? 0));
    const give = Math.min(req, stored);
    if (give <= 0) return 0;
    this.coldStorageInventory[item] = stored - give;
    if ((this.coldStorageInventory[item] ?? 0) <= 0) {
      delete this.coldStorageInventory[item];
    }
    this.addBarnStockForMarketItem(item, give);
    this.skipSaveOnUnload = false;
    this.coldStorage.triggerPulse();
    this.audio.playSelect();
    this.emitResources();
    return give;
  }

  public setColdStorageStashTarget(item: TruckCargoKey, targetQty: number): void {
    const clean = Math.max(0, Math.min(COLD_STORAGE_CAPACITY, Math.floor(targetQty)));
    if (clean === 0) {
      delete this.coldStorageStashTargets[item];
    } else {
      this.coldStorageStashTargets[item] = clean;
    }
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public setColdStorageAutoSellThreshold(threshold: number): void {
    const valid = COLD_STORAGE_AUTO_SELL_THRESHOLDS.includes(
      threshold as (typeof COLD_STORAGE_AUTO_SELL_THRESHOLDS)[number],
    )
      ? threshold
      : 0;
    this.coldStorageAutoSellThreshold = valid;
    this.skipSaveOnUnload = false;
    this.emitResources();
  }

  public releaseAndSellColdStorage(targetItem?: TruckCargoKey): { totalGold: number; totalUnits: number } {
    if (!this.isColdStorageAvailable()) return { totalGold: 0, totalUnits: 0 };
    const entries = (
      targetItem ? ([targetItem] as TruckCargoKey[]) : TRUCK_CARGO_ITEMS.map((d) => d.key)
    )
      .map((key) => ({
        key,
        qty: Math.max(0, Math.floor(this.coldStorageInventory[key] ?? 0)),
      }))
      .filter((e) => e.qty > 0);

    if (entries.length === 0) {
      this.audio.playWarn();
      return { totalGold: 0, totalUnits: 0 };
    }

    const salesUnit = this.findActiveSalesUnit('retail_sales');
    const salesMult = this.getSalesPriceMultiplier(salesUnit);
    let totalGold = 0;
    let totalUnits = 0;
    const notes: string[] = [];

    for (const entry of entries) {
      const meta = this.getMarketItemMeta(entry.key);
      const earned = Math.max(1, Math.round(entry.qty * meta.unitPrice * salesMult));
      totalGold += earned;
      totalUnits += entry.qty;
      this.marketEconomy.recordSale(entry.key, entry.qty);
      notes.push(`${entry.qty} ${meta.label} (${this.marketEconomy.getMultiplier(entry.key).toFixed(2)}x)`);
      delete this.coldStorageInventory[entry.key];
    }

    this.gold += totalGold;
    this.recordSalesTransaction(salesUnit, totalGold);
    this.recordFinance(
      'income',
      'market_retail',
      'Xả Kho Lạnh Chốt Lời',
      totalGold,
      notes.join(', '),
    );
    this.coldStorage.triggerPulse();
    this.audio.playCoin();
    this.spawnFloatingText(
      this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.3, 0)),
      `Xả Kho Lạnh chốt lời +${totalGold}V (${totalUnits} hàng)!`,
      'gold',
    );
    this.skipSaveOnUnload = false;
    this.emitResources();
    this.emitFinance();
    this.emitInspector();
    return { totalGold, totalUnits };
  }

  private applyColdStorageDailyAutoStash(): void {
    if (!this.isColdStorageAvailable()) return;
    let movedTotal = 0;
    for (const def of TRUCK_CARGO_ITEMS) {
      const target = Math.max(0, Math.floor(this.coldStorageStashTargets[def.key] ?? 0));
      if (target <= 0) continue;
      const curInCold = Math.max(0, Math.floor(this.coldStorageInventory[def.key] ?? 0));
      const need = target - curInCold;
      if (need <= 0) continue;
      movedTotal += this.depositToColdStorage(def.key, need, true);
    }
    if (movedTotal > 0) {
      this.spawnFloatingText(
        this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 3.8, 0)),
        `Kho Lạnh tự gom +${movedTotal} hàng bảo quản cuối ngày`,
        'seed',
      );
    }
  }

  private applyColdStorageDailyAutoSell(): void {
    if (!this.isColdStorageAvailable() || this.coldStorageAutoSellThreshold <= 0) return;
    let totalGold = 0;
    let totalUnits = 0;
    const notes: string[] = [];
    const salesUnit = this.findActiveSalesUnit('retail_sales');
    const salesMult = this.getSalesPriceMultiplier(salesUnit);

    for (const def of TRUCK_CARGO_ITEMS) {
      const qty = Math.max(0, Math.floor(this.coldStorageInventory[def.key] ?? 0));
      if (qty <= 0) continue;
      const mult = this.marketEconomy.getMultiplier(def.key);
      if (mult < this.coldStorageAutoSellThreshold) continue;
      const meta = this.getMarketItemMeta(def.key);
      const earned = Math.max(1, Math.round(qty * meta.unitPrice * salesMult));
      totalGold += earned;
      totalUnits += qty;
      this.marketEconomy.recordSale(def.key, qty);
      notes.push(`${qty} ${meta.label} (${mult.toFixed(2)}x)`);
      delete this.coldStorageInventory[def.key];
    }

    if (totalGold > 0) {
      this.gold += totalGold;
      this.recordSalesTransaction(salesUnit, totalGold);
      this.recordFinance(
        'income',
        'market_retail',
        'Kho Lạnh Tự Chốt Lời',
        totalGold,
        `Đạt ngưỡng >=${this.coldStorageAutoSellThreshold.toFixed(2)}x: ${notes.join(', ')}`,
      );
      this.coldStorage.triggerPulse();
      this.audio.playCoin();
      this.spawnFloatingText(
        this.coldStorage.group.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
        `Kho Lạnh tự chốt lời +${totalGold}V (${totalUnits} hàng đỉnh giá)!`,
        'gold',
      );
    }
  }

  public focusSupermarket(): void {
    this.camTargetDesired.set(76.5, 0, -6.0);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 32;
    this.clampCameraTarget();
  }

  public focusSeafoodPlant(): void {
    this.camTargetDesired.set(96.0, 0, 18.0);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 30;
    this.clampCameraTarget();
  }

  public focusFishBoat(): void {
    const pos = this.fishBoat.group.position;
    this.camTargetDesired.set(pos.x, 0, pos.z);
    this.camYawDesired = Math.PI * 0.25;
    this.camPitchDesired = 0.72;
    this.camDistDesired = 22;
    this.clampCameraTarget();
  }

  private emitFishBoat(): void {
    const summary = this.fishBoat.getSummary();
    this.callbacks.onFishBoatChange?.({
      ...summary,
      statusText: this.isFishBoatAvailable()
        ? summary.statusText
        : 'Chưa có tàu — thuê hoặc mua tại Bến Cảng Thủy Sản',
      isAvailable: this.isFishBoatAvailable(),
      isOwned: this.fishBoatOwned,
      isRented: this.fishBoatRented,
    });
  }

  private isFishBoatAvailable(): boolean {
    return this.fishBoatOwned || this.fishBoatRented;
  }

  // --- SaveManager v29 Integration ---
  public saveGame(): void {
    const payload: SavedGameState = {
      version: 29,
      savedAt: Date.now(),
      hasResearchLab: this.hasResearchLab,
      unlockedTechs: Array.from(this.unlockedTechs),
      activeResearchId: this.activeResearchId,
      researchTimer: Number(this.researchTimer.toFixed(2)),
      farmXp: this.farmXp,
      farmExpKpiMilestone: this.farmExpKpiMilestone,
      reserveLimits: { ...this.reserveLimits },
      allocationConfig: { ...this.allocationConfig },
      autoCloseB2BContracts: this.autoCloseB2BContracts,
      canteenMode: this.canteenMode,
      canteenFoodBuffer: this.canteenFoodBuffer,
      unpaidMealCost: this.unpaidMealCost,
      totalMealsServed: this.totalMealsServed,
      currentSeason: this.currentSeason,
      seasonDay: this.seasonDay,
      seasonYear: this.seasonYear,
      weatherType: this.weatherType,
      tomorrowWeatherType: this.tomorrowWeatherType,
      marketEconomy: this.marketEconomy.serialize(),
      coldStorageOwned: this.coldStorageOwned,
      coldStorageRented: this.coldStorageRented,
      coldStorageRentedAtDay: this.coldStorageRentedAtDay,
      coldStorageInventory: { ...this.coldStorageInventory },
      coldStorageStashTargets: { ...this.coldStorageStashTargets },
      coldStorageAutoSellThreshold: this.coldStorageAutoSellThreshold,
      hireCandidates: {
        farmer: { ...this.hireCandidates.farmer },
        worker: { ...this.hireCandidates.worker },
      },
      candidateRefreshCountToday: this.candidateRefreshCountToday,
      gold: this.gold,
      wheatSeeds: this.wheatSeeds,
      cornSeeds: this.cornSeeds,
      carrotSeeds: this.carrotSeeds,
      tomatoSeeds: this.tomatoSeeds,
      potatoSeeds: this.potatoSeeds,
      wateringCansTotal: this.wateringCansTotal,
      pondCleanToolsTotal: this.pondCleanToolsTotal,
      fertilizerBags: this.fertilizerBags,
      strawStored: this.strawStored,
      freshGrassStored: this.freshGrassStored,
      chickenFeedBags: this.chickenFeedBags,
      fishFeedBags: this.fishFeedBags,
      specialFishFeedBags: this.specialFishFeedBags,
      fishMedicineBottles: this.fishMedicineBottles,
      fishFryProposals: this.fishFryProposals.map((p) => ({ ...p })),
      buyerProposal: this.buyerProposal
        ? {
            ...this.buyerProposal,
            items: this.buyerProposal.items.map((it) => ({ ...it })),
          }
        : null,
      wheatStored: this.wheatStored,
      cornStored: this.cornStored,
      carrotStored: this.carrotStored,
      tomatoStored: this.tomatoStored,
      potatoStored: this.potatoStored,
      eggsStored: this.eggsStored,
      milkStored: this.milkStored,
      flourStored: this.flourStored,
      breadStored: this.breadStored,
      cheeseStored: this.cheeseStored,
      pangasiusStored: this.pangasiusStored,
      carpStored: this.carpStored,
      pangasiusFryStored: this.pangasiusFryStored,
      carpFryStored: this.carpFryStored,
      activeSeedType: this.activeSeedType,
      nextFarmerSeq: this.nextFarmerSeq,
      nextVehicleSeq: this.nextVehicleSeq,
      gameDay: this.gameDay,
      dayElapsed: Number(this.dayElapsed.toFixed(2)),
      wageDebt: this.wageDebt,
      isOnStrike: this.isOnStrike,
      totalRevenue: this.totalRevenue,
      totalExpenses: this.totalExpenses,
      dailyLedgers: Array.from(this.dailyLedgers.values()).map((d) => ({
        ...d,
        income: { ...d.income },
        expense: { ...d.expense },
      })),
      transactions: this.transactions.slice(0, 80),
      taxableRevenuePeriod: this.taxableRevenuePeriod,
      pendingTaxPrincipal: this.pendingTaxPrincipal,
      pendingTaxPenalty: this.pendingTaxPenalty,
      taxNoticeDay: this.taxNoticeDay,
      totalTaxPaid: this.totalTaxPaid,
      bankLoans: this.bankLoans.map((l) => ({ ...l })),
      bankDefaulted: this.bankDefaulted,
      seizedAsset: this.seizedAsset ? { ...this.seizedAsset } : null,
      nextLoanSeq: this.nextLoanSeq,
      livestockLots: this.livestockLots.map((l) => l.serialize()),
      fishPonds: this.fishPonds.map((p) => p.serialize()),
      boss: {
        x: Number(this.boss.group.position.x.toFixed(3)),
        z: Number(this.boss.group.position.z.toFixed(3)),
        rotationY: Number(this.boss.group.rotation.y.toFixed(3)),
        attachedMotorbikeId: this.boss.attachedMotorbike ? this.boss.attachedMotorbike.id : null,
      },
      farmers: this.farmers.map((f) => ({
        id: f.id,
        profession: f.profession ?? 'farmer',
        name: f.name,
        level: f.level,
        unitXp: f.unitXp,
        unitXpFraction: Number(f.unitXpFraction.toFixed(3)),
        dailyWage: f.dailyWage,
        x: Number(f.group.position.x.toFixed(3)),
        z: Number(f.group.position.z.toFixed(3)),
        rotationY: Number(f.group.rotation.y.toFixed(3)),
        carryingWheat: f.carryingCrop === 'wheat' ? 1 : 0,
        carryingCorn: f.carryingCrop === 'corn' ? 1 : 0,
        carryingCrop: f.carryingCrop,
        vehicleId: f.attachedVehicle ? f.attachedVehicle.id : null,
        assignedPlot: f.assignedPlot,
        assignedPlotId: f.assignedPlotId,
        assignedPenId: f.assignedPenId,
        assignedProcessorId: f.assignedProcessorId,
        assignedFishPondId: f.assignedFishPondId,
        assignedCropType: f.assignedCropType,
        taskState: f.taskState,
        restTimer: Number(f.getRestTimer().toFixed(2)),
        canteenTimer: Number(f.canteenTimer.toFixed(2)),
        canteenElapsedTimer: Number(f.canteenElapsedTimer.toFixed(2)),
        hasWateringCan: f.hasWateringCan,
        canFilled: f.canFilled,
        carryingFertilizer: f.carryingFertilizer,
        holdingShovel: f.holdingShovel,
        carryingWaste: f.carryingWaste,
        carryingEggs: f.carryingEggs,
        carryingMilk: f.carryingMilk,
        carryingFishSpecies: f.carryingFishSpecies,
        carryingFishCount: f.carryingFishCount,
        holdingPondCleanTool: f.holdingPondCleanTool,
        carryingFrySpecies: f.carryingFrySpecies,
        carryingFryCount: f.carryingFryCount,
        carryingProcInput: f.carryingProcInput,
        carryingProcOutput: f.carryingProcOutput,
        managerZone: f.managerZone,
        managerPatrolIdx: f.managerPatrolIdx,
        managerPendingOrder: f.managerPendingOrder ? { ...f.managerPendingOrder } : null,
        managerPendingWheelbarrows: f.managerPendingWheelbarrows,
        fishManagerPatrolIdx: f.fishManagerPatrolIdx,
        fishManagerTaskQueue: f.fishManagerTaskQueue.map((t) => ({ ...t })),
        salesCarryBundle: f.salesCarryBundle ? { ...f.salesCarryBundle } : null,
        salesActiveContractId: f.salesActiveContractId,
        salesVipMarketingRemaining: f.salesVipMarketingRemaining,
        totalSalesRevenue: f.totalSalesRevenue,
        salesCommissionAccrued: f.salesCommissionAccrued,
        kpiExpProgress: f.kpiExpProgress,
        driverDeliveredTrips: f.driverDeliveredTrips,
        consecutiveTrips: f.consecutiveTrips,
        assignedTruckId: f.assignedTruckId,
        driverTaskPhase: f.driverTaskPhase,
        postHarvestPhase: f.postHarvestPhase,
        buyerPendingProposalId: f.buyerPendingProposalId,
      })),
      leavingFarmers: this.leavingFarmers.map((lf) => lf.serializeLeaving()),
      vehicles: this.vehicles.map((v) => v.serialize()),
      plots: this.plots.map((p) => p.serialize()),
      pens: this.pens.map((p) => p.serialize()),
      processors: this.processors.map((p) => p.serialize()),
      supermarketContracts: this.supermarketContracts.map((c) => ({
        ...c,
        requirements: c.requirements.map((r) => ({ ...r })),
      })),
      nextContractSeq: this.nextContractSeq,
      serviceTruck: this.serviceTruck.serialize(),
      fishBoat: {
        ...this.fishBoat.serialize(),
        isOwned: this.fishBoatOwned,
        isRented: this.fishBoatRented,
        freeRentalThroughDay: this.fishBoatFreeRentalThroughDay,
        freeRentalGiftGranted: this.fishBoatFreeRentalGiftGranted,
      },
      fishBoatFreeRentalThroughDay: this.fishBoatFreeRentalThroughDay,
      fishBoatFreeRentalGiftGranted: this.fishBoatFreeRentalGiftGranted,
    };

    if (this.saveManager.save(payload)) {
      this.skipSaveOnUnload = false;
      this.callbacks.onAutoSave?.(payload.savedAt);
    }
  }

  public loadGame(): boolean {
    const data = this.saveManager.load();
    if (!data) return false;

    this.gold = Math.max(0, Math.floor(data.gold ?? 60));
    this.wheatSeeds = Math.max(0, Math.floor(data.wheatSeeds ?? 5));
    this.cornSeeds = Math.max(0, Math.floor(data.cornSeeds ?? 0));
    this.carrotSeeds = Math.max(0, Math.floor(data.carrotSeeds ?? 0));
    this.tomatoSeeds = Math.max(0, Math.floor(data.tomatoSeeds ?? 0));
    this.potatoSeeds = Math.max(0, Math.floor(data.potatoSeeds ?? 0));
    this.wateringCansTotal = Math.max(1, Math.floor(data.wateringCansTotal ?? 2));
    this.pondCleanToolsTotal = Math.max(1, Math.floor(data.pondCleanToolsTotal ?? 1));
    this.farmExpKpiMilestone = Math.max(
      0,
      Math.floor(data.farmExpKpiMilestone ?? Math.floor((data.farmXp ?? 0) / MANAGER_KPI_FARM_EXP_STEP)),
    );
    this.fertilizerBags = Math.max(0, Math.floor(data.fertilizerBags ?? 10));
    this.strawStored = Math.max(0, Math.floor(data.strawStored ?? 0));
    this.freshGrassStored = Math.max(0, Math.floor(data.freshGrassStored ?? 0));
    this.chickenFeedBags = Math.max(0, Math.floor(data.chickenFeedBags ?? 0));
    this.fishFeedBags = Math.max(0, Math.floor(data.fishFeedBags ?? 0));
    this.specialFishFeedBags = Math.max(0, Math.floor(data.specialFishFeedBags ?? 0));
    this.fishMedicineBottles = Math.max(0, Math.floor(data.fishMedicineBottles ?? 0));
    this.fishFryProposals = [];
    if (Array.isArray(data.fishFryProposals)) {
      for (const prop of data.fishFryProposals) {
        if (prop.status === 'buying' || prop.status === 'stocking') {
          this.gold += Math.max(0, Math.floor(prop.totalCost ?? 0));
          this.fishFryProposals.push({ ...prop, status: 'pending' });
        } else {
          this.fishFryProposals.push({ ...prop, status: 'pending' });
        }
      }
    }
    this.nextFishProposalSeq =
      this.fishFryProposals.reduce(
        (maxSeq, p) => Math.max(maxSeq, Number(p.id.split('-').pop() ?? 0) || 0),
        0,
      ) + 1;
    if (data.buyerProposal) {
      const bp = data.buyerProposal;
      this.buyerProposal = {
        ...bp,
        items: Array.isArray(bp.items) ? bp.items.map((it) => ({ ...it })) : [],
        status: bp.status === 'buying' || bp.status === 'approved' ? 'pending' : bp.status,
      };
      const seqMatch = Number(String(bp.id ?? '').split('-').pop() ?? 0) || 0;
      this.nextBuyerProposalSeq = Math.max(this.nextBuyerProposalSeq, seqMatch + 1);
    } else {
      this.buyerProposal = null;
    }
    this.wheatStored = Math.max(0, Math.floor(data.wheatStored ?? 0));
    this.cornStored = Math.max(0, Math.floor(data.cornStored ?? 0));
    this.carrotStored = Math.max(0, Math.floor(data.carrotStored ?? 0));
    this.tomatoStored = Math.max(0, Math.floor(data.tomatoStored ?? 0));
    this.potatoStored = Math.max(0, Math.floor(data.potatoStored ?? 0));
    this.eggsStored = Math.max(0, Math.floor(data.eggsStored ?? 0));
    this.milkStored = Math.max(0, Math.floor(data.milkStored ?? 0));
    this.flourStored = Math.max(0, Math.floor(data.flourStored ?? 0));
    this.breadStored = Math.max(0, Math.floor(data.breadStored ?? 0));
    this.cheeseStored = Math.max(0, Math.floor(data.cheeseStored ?? 0));
    this.pangasiusStored = Math.max(0, Math.floor(data.pangasiusStored ?? 0));
    this.carpStored = Math.max(0, Math.floor(data.carpStored ?? 0));
    this.pangasiusFryStored = Math.max(0, Math.floor(data.pangasiusFryStored ?? 0));
    this.carpFryStored = Math.max(0, Math.floor(data.carpFryStored ?? 0));
    this.reserveLimits = { ...DEFAULT_RESERVE_LIMITS };
    if (data.reserveLimits) {
      for (const key of Object.keys(DEFAULT_RESERVE_LIMITS) as MarketSellItemKey[]) {
        const val = data.reserveLimits[key];
        if (typeof val === 'number' && Number.isFinite(val)) {
          this.reserveLimits[key] = Math.max(0, Math.min(999, Math.floor(val)));
        }
      }
    }
    this.allocationConfig = { ...DEFAULT_INVENTORY_ALLOCATION_CONFIG };
    if (data.allocationConfig) {
      this.setAllocationConfig(data.allocationConfig);
    }
    this.autoCloseB2BContracts =
      typeof data.autoCloseB2BContracts === 'boolean' ? data.autoCloseB2BContracts : true;
    this.canteenMode = data.canteenMode === 'SELF_SUPPLY' ? 'SELF_SUPPLY' : 'CASH';
    this.canteenFoodBuffer = Math.max(0, Math.floor(data.canteenFoodBuffer ?? 0));
    this.unpaidMealCost = Math.max(0, Math.floor(data.unpaidMealCost ?? 0));
    this.canteenMealToastAt = -Infinity;
    this.wholesaleScanTimer = 0;
    this.silentTruckIds.clear();
    this.activeSeedType =
      data.activeSeedType in CROP_CONFIG ? data.activeSeedType : 'wheat';
    this.nextFarmerSeq = Math.max(2, Math.floor(data.nextFarmerSeq ?? 2));
    this.nextVehicleSeq = Math.max(3, Math.floor(data.nextVehicleSeq ?? 3));

    this.gameDay = Math.max(1, Math.floor(data.gameDay ?? 1));
    this.dayElapsed = Math.max(0, Math.min(DAY_DURATION - 0.1, data.dayElapsed ?? 0));
    this.wageDebt = Math.max(0, Math.floor(data.wageDebt ?? 0));
    this.isOnStrike = Boolean(data.isOnStrike && this.wageDebt > 0);
    this.totalRevenue = Math.max(0, Math.floor(data.totalRevenue ?? 0));
    this.totalExpenses = Math.max(0, Math.floor(data.totalExpenses ?? 0));
    this.transactions = Array.isArray(data.transactions)
      ? data.transactions.map((t) => ({
          ...t,
          categoryKey: t.categoryKey ?? this.inferLegacyCategoryKey(t.type, t.category),
        }))
      : [];
    this.financeSeq =
      this.transactions.reduce((maxId, t) => Math.max(maxId, t.id), 0) + 1;

    this.dailyLedgers.clear();
    let summedMealsFromLedgers = 0;
    if (Array.isArray(data.dailyLedgers) && data.dailyLedgers.length > 0) {
      for (const d of data.dailyLedgers) {
        const rec = this.createEmptyDailyLedger(Math.max(1, Math.floor(d.day ?? 1)));
        rec.mealsServed = Math.max(0, Math.floor(d.mealsServed ?? 0));
        summedMealsFromLedgers += rec.mealsServed;
        rec.income.market_retail = Math.max(0, Math.floor(d.income?.market_retail ?? 0));
        rec.income.supermarket_wholesale = Math.max(0, Math.floor(d.income?.supermarket_wholesale ?? 0));
        rec.income.bank_loan = Math.max(0, Math.floor(d.income?.bank_loan ?? 0));
        rec.expense.wages = Math.max(0, Math.floor(d.expense?.wages ?? 0));
        rec.expense.kpi_bonus = Math.max(0, Math.floor(d.expense?.kpi_bonus ?? 0));
        rec.expense.canteen_meals = Math.max(0, Math.floor(d.expense?.canteen_meals ?? 0));
        rec.expense.vehicle_rent = Math.max(0, Math.floor(d.expense?.vehicle_rent ?? 0));
        rec.expense.land_rent = Math.max(0, Math.floor(d.expense?.land_rent ?? 0));
        rec.expense.factory_rent = Math.max(0, Math.floor(d.expense?.factory_rent ?? 0));
        rec.expense.cold_storage_rent = Math.max(0, Math.floor(d.expense?.cold_storage_rent ?? 0));
        rec.expense.tax = Math.max(0, Math.floor(d.expense?.tax ?? 0));
        rec.expense.supplies_livestock = Math.max(0, Math.floor(d.expense?.supplies_livestock ?? 0));
        rec.expense.research = Math.max(0, Math.floor(d.expense?.research ?? 0));
        rec.expense.bank_repay = Math.max(0, Math.floor(d.expense?.bank_repay ?? 0));
        rec.totalRevenue =
          rec.income.market_retail + rec.income.supermarket_wholesale + rec.income.bank_loan;
        rec.totalExpenses =
          rec.expense.wages +
          rec.expense.kpi_bonus +
          rec.expense.canteen_meals +
          rec.expense.vehicle_rent +
          rec.expense.land_rent +
          rec.expense.factory_rent +
          rec.expense.cold_storage_rent +
          rec.expense.tax +
          rec.expense.supplies_livestock +
          rec.expense.research +
          rec.expense.bank_repay;
        rec.netProfit = rec.totalRevenue - rec.totalExpenses;
        this.dailyLedgers.set(rec.day, rec);
      }
      this.totalMealsServed = Math.max(
        summedMealsFromLedgers,
        Math.floor(data.totalMealsServed ?? 0),
      );
    } else {
      this.totalMealsServed = Math.max(0, Math.floor(data.totalMealsServed ?? 0));
      for (const tx of this.transactions) {
        const key = tx.categoryKey ?? this.inferLegacyCategoryKey(tx.type, tx.category);
        const rec = this.getOrCreateDailyLedger(Math.max(1, Math.floor(tx.day ?? 1)));
        if (tx.type === 'income') {
          rec.totalRevenue += tx.amount;
          rec.income[key as FinanceIncomeCategory] += tx.amount;
        } else {
          rec.totalExpenses += tx.amount;
          rec.expense[key as FinanceExpenseCategory] += tx.amount;
        }
        rec.netProfit = rec.totalRevenue - rec.totalExpenses;
      }
      // Reconcile older truncated v5..v13 saves so category sums match totalRevenue / totalExpenses
      let sumRev = 0;
      let sumExp = 0;
      for (const rec of this.dailyLedgers.values()) {
        sumRev += rec.totalRevenue;
        sumExp += rec.totalExpenses;
      }
      if (this.totalRevenue > sumRev) {
        const diff = this.totalRevenue - sumRev;
        const d1 = this.getOrCreateDailyLedger(1);
        d1.income.market_retail += diff;
        d1.totalRevenue += diff;
        d1.netProfit = d1.totalRevenue - d1.totalExpenses;
      }
      if (this.totalExpenses > sumExp) {
        const diff = this.totalExpenses - sumExp;
        const d1 = this.getOrCreateDailyLedger(1);
        d1.expense.supplies_livestock += diff;
        d1.totalExpenses += diff;
        d1.netProfit = d1.totalRevenue - d1.totalExpenses;
      }
    }

    this.taxableRevenuePeriod = Math.max(0, Math.floor(data.taxableRevenuePeriod ?? 0));
    this.pendingTaxPrincipal = Math.max(0, Math.floor(data.pendingTaxPrincipal ?? 0));
    this.pendingTaxPenalty = Math.max(0, Math.floor(data.pendingTaxPenalty ?? 0));
    this.taxNoticeDay = data.taxNoticeDay ?? null;
    this.totalTaxPaid = Math.max(0, Math.floor(data.totalTaxPaid ?? 0));

    this.bankLoans = Array.isArray(data.bankLoans)
      ? data.bankLoans.map((l) => ({
          id: l.id,
          principal: Math.max(0, Math.floor(l.principal ?? 0)),
          accruedInterest: Math.max(0, Math.floor(l.accruedInterest ?? 0)),
          daysElapsed: Math.max(0, Math.floor(l.daysElapsed ?? 0)),
          createdDay: Math.max(1, Math.floor(l.createdDay ?? 1)),
        }))
      : [];
    this.bankDefaulted = Boolean(data.bankDefaulted && this.bankLoans.length > 0);
    this.seizedAsset = data.seizedAsset ? { ...data.seizedAsset } : null;
    this.nextLoanSeq = Math.max(1, Math.floor(data.nextLoanSeq ?? this.bankLoans.length + 1));

    if (data.boss) {
      this.boss.cancelAction();
      this.boss.group.position.set(data.boss.x ?? 5.6, 0, data.boss.z ?? 2.2);
      this.boss.group.rotation.y = data.boss.rotationY ?? 0;
    }

    for (const oldV of this.vehicles) {
      this.scene.remove(oldV.group);
    }
    this.vehicles = [];
    if (Array.isArray(data.vehicles)) {
      for (const vData of data.vehicles) {
        const legacyWasOnBay =
          (!data.version || data.version < 11) &&
          vData.type !== 'truck' &&
          Math.abs((vData.parkZ ?? -1.0) - -1.0) < 0.3 &&
          (vData.parkX ?? 11.8) >= 10 &&
          (vData.parkX ?? 11.8) <= 15;
        const pos = new THREE.Vector3(
          vData.x ?? 12.2,
          0,
          legacyWasOnBay ? -3.4 : (vData.z ?? -3.4),
        );
        const isRented = Boolean(vData.isRented);
        const restoredTier: TruckTier =
          vData.type === 'truck' && vData.truckTier && vData.truckTier in TRUCK_TIER_CONFIG
            ? vData.truckTier
            : 'light';
        const syncedDailyRent = isRented
          ? vData.type === 'truck'
            ? TRUCK_TIER_CONFIG[restoredTier].rentDaily
            : VEHICLE_CONFIG[vData.type].rentDaily
          : 0;
        const vehicle =
          vData.type === 'truck'
            ? new Truck(
                vData.id,
                pos,
                vData.rotationY ?? Math.PI,
                isRented,
                syncedDailyRent,
                vData.paintColor ?? TRUCK_TIER_CONFIG[restoredTier].defaultPaint,
                restoredTier,
              )
            : vData.type === 'motorbike'
              ? new Motorbike(
                  vData.id,
                  pos,
                  vData.rotationY ?? getMotorbikeParkingSlotRotationY(),
                  isRented,
                  syncedDailyRent,
                  vData.paintColor ?? '#0d9488',
                )
              : vData.type === 'tractor'
                ? new MiniTractor(
                    vData.id,
                    pos,
                    vData.rotationY ?? 0.2,
                    isRented,
                    syncedDailyRent,
                  )
                : vData.type === 'tiller'
                  ? new HandTiller(
                      vData.id,
                      pos,
                      vData.rotationY ?? 0.2,
                      isRented,
                      syncedDailyRent,
                    )
                  : new Wheelbarrow(
                      vData.id,
                      pos,
                      vData.rotationY ?? 0.2,
                      isRented,
                      syncedDailyRent,
                    );
        if (vehicle instanceof Motorbike) {
          const fallbackSlot =
            typeof vData.parkSlotIndex === 'number'
              ? vData.parkSlotIndex
              : this.allocateFreeMotorbikeParkSlot();
          vehicle.parkSlotIndex = fallbackSlot;
          const slotCoords = getMotorbikeParkingSlotPosition(fallbackSlot);
          vehicle.parkPosition.set(
            vData.parkX ?? slotCoords.x,
            0,
            vData.parkZ ?? slotCoords.z,
          );
          vehicle.parkRotationY = vData.parkRotationY ?? getMotorbikeParkingSlotRotationY();
        } else {
          vehicle.parkPosition.set(
            vData.parkX ?? 12.2,
            0,
            legacyWasOnBay ? -3.4 : (vData.parkZ ?? -3.4),
          );
          vehicle.parkRotationY = vData.parkRotationY ?? (vData.type === 'truck' ? Math.PI : 0.2);
          if (vehicle instanceof Truck && typeof vData.parkSlotIndex === 'number') {
            vehicle.parkSlotIndex = vData.parkSlotIndex;
          }
        }
        vehicle.rentedAtDay = Math.max(1, Math.floor(vData.rentedAtDay ?? this.gameDay));
        if (vehicle instanceof Truck) {
          vehicle.restoreTruckState(
            vData.truckCargo,
            vData.pendingLoadOrder,
            vData.paintColor,
            vData.assignedLane,
            vData.assignedContractId,
            vData.truckState,
            vData.targetDestination,
            vData.unloadTimer,
            vData.loadingTimer,
            vData.pendingReturnAfterTrip,
          );
        } else {
          vehicle.restoreCargo(vData.cargoWheat ?? 0, vData.cargoCorn ?? 0, vData.cropCargo);
        }
        if (vData.impounded) {
          vehicle.setImpounded(true, new THREE.Vector3(vData.x ?? 21.6, 0, vData.z ?? -25.2));
        }
        this.vehicles.push(vehicle);
        this.scene.add(vehicle.group);
      }
    }

    if (data.boss?.attachedMotorbikeId) {
      const savedBossBike = this.vehicles.find(
        (v): v is Motorbike =>
          v instanceof Motorbike && v.id === data.boss.attachedMotorbikeId && !v.impounded,
      );
      if (savedBossBike) {
        this.boss.mountMotorbike(savedBossBike);
        this.boss.activity = 'pushing';
        this.boss.statusText = 'Đang lái Xe máy (6.2 ô/s)';
      }
    }

    const maxSavedVehicleId = this.vehicles.reduce(
      (maxId, v) => Math.max(maxId, Number(v.id.split('-')[1] ?? 0) || 0),
      0,
    );
    this.nextVehicleSeq = Math.max(this.nextVehicleSeq, maxSavedVehicleId + 1, 3);

    // Ensure upgraded v5..v9 saves receive the starter Hand Tiller if they have no tilling machine yet
    if (
      (!data.version || data.version < 10) &&
      !this.vehicles.some((v) => v.type === 'tiller' || v.type === 'tractor')
    ) {
      const legacyStarterTiller = new HandTiller(
        `vehicle-${this.nextVehicleSeq++}`,
        this.computeNextVehicleParkSpot('tiller'),
        0.2,
      );
      this.vehicles.push(legacyStarterTiller);
      this.scene.add(legacyStarterTiller.group);
    }

    if (Array.isArray(data.supermarketContracts) && data.supermarketContracts.length > 0) {
      this.supermarketContracts = data.supermarketContracts.map((c) => ({
        ...c,
        requirements: c.requirements.map((r) => ({ ...r })),
      }));
      const maxContractId = this.supermarketContracts.reduce(
        (maxId, c) => Math.max(maxId, Number(c.id.split('-')[1] ?? 0) || 0),
        0,
      );
      this.nextContractSeq = Math.max(data.nextContractSeq ?? 1, maxContractId + 1);
    } else {
      this.initDayOneContracts();
    }

    // Clean existing dynamic LivestockPens before restoring lots/pens
    for (const lot of this.livestockLots) {
      if (lot.pen) {
        const oldPen = lot.pen;
        lot.detachPen();
        this.scene.remove(oldPen.group);
        oldPen.dispose();
      }
      lot.setStatus('locked');
    }

    const isLegacySave = !data.version || data.version < 16;

    for (const plot of this.plots) {
      plot.reset();
      plot.setOwnershipStatus(plot.isStarter ? 'owned' : 'locked');
    }
    for (const pData of data.plots) {
      const plot = this.plots.find((p) => p.id === pData.id);
      if (!plot) continue;
      if (isLegacySave) {
        const hadCropProgress =
          pData.state !== 'UNPLOWED' || Boolean(pData.assignedFarmerId);
        plot.restore({
          ...pData,
          ownershipStatus: plot.isStarter || hadCropProgress ? 'owned' : 'locked',
        });
      } else {
        plot.restore(pData);
      }
    }

    if (Array.isArray(data.livestockLots)) {
      for (const lotData of data.livestockLots) {
        const lot = this.livestockLots.find((l) => l.id === lotData.id);
        if (!lot) continue;
        const status = lotData.status ?? 'locked';
        const tier =
          lotData.priceTier ??
          this.livestockLots.filter((candidate) => candidate.status !== 'locked').length;
        lot.setStatus(status, tier);
      }
    }

    this.nextPenSeq = 1;
    if (Array.isArray(data.pens)) {
      for (const penData of data.pens) {
        let targetLotId = penData.lotId;
        if (isLegacySave) {
          const hadActivity =
            (penData.animalCount ?? 0) > 0 || Boolean(penData.assignedFarmerId);
          if (!hadActivity) continue;
          targetLotId =
            penData.type === 'chicken_coop' ? 'lot-livestock-1' : 'lot-livestock-2';
        }
        const lot = this.livestockLots.find((l) => l.id === targetLotId);
        if (!lot) continue;
        if (lot.status === 'locked') {
          const tier = this.livestockLots.filter(
            (candidate) => candidate.status !== 'locked',
          ).length;
          lot.setStatus('owned', tier);
        }
        const lotIdx = lot.id.split('-').pop() ?? String(this.nextPenSeq);
        const customLabel = `${LIVESTOCK_CONFIG[penData.type].label} #${lotIdx}`;
        const pen = new LivestockPen(penData.id, penData.type, lot.center, {
          lotId: lot.id,
          gateSide: penData.gateSide ?? lot.gateSide,
          level: (penData.level ?? 1) as PenLevel,
          customLabel,
        });
        pen.restore(penData as SavedPenData);
        this.scene.add(pen.group);
        lot.attachPen(pen);
        const numMatch = Number(penData.id.split('-')[1] ?? 0);
        if (!Number.isNaN(numMatch)) {
          this.nextPenSeq = Math.max(this.nextPenSeq, numMatch + 1);
        }
      }
    }

    for (const pond of this.fishPonds) {
      pond.reset();
    }
    if (Array.isArray(data.fishPonds)) {
      for (const pondData of data.fishPonds) {
        const pond = this.fishPonds.find((p) => p.id === pondData.id);
        if (pond) pond.restore(pondData);
      }
    }

    this.syncAllLotsNavGrid();

    for (const proc of this.processors) {
      proc.reset();
    }
    let legacyFoodTargetId = 'proc-bakery';
    if (Array.isArray(data.processors)) {
      for (const procData of data.processors) {
        if (procData.id === 'proc-food-factory' || procData.type === 'food_factory') {
          legacyFoodTargetId =
            procData.activeRecipe === 'cheese' ? 'proc-cheese-factory' : 'proc-bakery';
          const targetProc = this.processors.find((p) => p.id === legacyFoodTargetId);
          if (targetProc) {
            targetProc.restore({
              ...procData,
              id: legacyFoodTargetId,
              type: targetProc.type,
            });
          }
          continue;
        }
        const proc = this.processors.find((p) => p.id === procData.id);
        if (proc) proc.restore(procData);
      }
    }

    this.serviceTruck.restore(data.serviceTruck, this.navGrid);
    this.fishBoat.restore(data.fishBoat, this.navGrid);
    this.fishBoatOwned = Boolean(data.fishBoat?.isOwned);
    this.fishBoatRented = Boolean(data.fishBoat?.isRented);
    this.fishBoatFreeRentalThroughDay = Math.max(
      0,
      Math.floor(data.fishBoatFreeRentalThroughDay ?? data.fishBoat?.freeRentalThroughDay ?? 0),
    );
    this.fishBoatFreeRentalGiftGranted = Boolean(
      data.fishBoatFreeRentalGiftGranted ?? data.fishBoat?.freeRentalGiftGranted,
    );
    this.fishBoat.group.visible = this.isFishBoatAvailable();
    this.emitFishBoat();

    this.restArea.releaseAllSeats();
    this.canteen.releaseAllCanteenSeats();
    this.fishRestArea.releaseAllSeats();
    for (const oldFarmer of this.farmers) {
      this.scene.remove(oldFarmer.group);
    }
    for (const oldLeaving of this.leavingFarmers) {
      this.scene.remove(oldLeaving.group);
    }
    this.farmers = [];
    this.leavingFarmers = [];
    this.units = [this.boss, this.veterinarian];

    const savedFarmers =
      data.farmers.length > 0
        ? data.farmers
        : [
            {
              id: 'farmer-1',
              profession: 'farmer' as ProfessionType,
              name: 'Nông Dân #1',
              x: 0.8,
              z: 3.8,
              rotationY: 0,
              carryingWheat: 0,
              carryingCorn: 0,
              vehicleId: null,
              assignedPlot: null,
              assignedPlotId: null,
              assignedPenId: null,
              assignedCropType: 'wheat' as CropType,
              taskState: 'idle',
              restTimer: 0,
              hasWateringCan: false,
              canFilled: false,
              carryingFertilizer: false,
            },
          ];

    savedFarmers.forEach((fData, idx) => {
      const rawProf = (fData.profession as string | undefined) ?? 'farmer';
      const prof: ProfessionType =
        rawProf === 'sales' ? 'wholesale_sales' : (rawProf as ProfessionType);
      const seqNum = fData.id.split('-')[1] ?? String(idx + 1);
      const displayName = fData.name ?? `${PROFESSION_CONFIG[prof].label} #${seqNum}`;
      const farmer = new Farmer(
        fData.id,
        new THREE.Vector3(fData.x, 0, fData.z),
        displayName,
        prof,
        fData.level ?? 1,
        fData.unitXp ?? getUnitXpForLevel(fData.level ?? 1),
        fData.dailyWage,
      );
      farmer.navGrid = this.navGrid;
      farmer.group.rotation.y = fData.rotationY ?? 0;
      const matchedVehicle = fData.vehicleId
        ? this.vehicles.find((v) => v.id === fData.vehicleId) ?? null
        : null;
      const migratedProcId =
        fData.assignedProcessorId === 'proc-food-factory'
          ? legacyFoodTargetId
          : (fData.assignedProcessorId ?? null);
      farmer.restoreState(
        fData.carryingWheat ?? 0,
        fData.carryingCorn ?? 0,
        matchedVehicle,
        fData.assignedPlotId ?? null,
        fData.assignedPenId ?? null,
        fData.assignedCropType === 'corn' ? 'corn' : 'wheat',
        Boolean(fData.hasWateringCan),
        Boolean(fData.canFilled),
        Boolean(fData.carryingFertilizer),
        Boolean(fData.holdingShovel),
        Boolean(fData.carryingWaste),
        fData.carryingEggs ?? 0,
        fData.carryingMilk ?? 0,
        this,
        migratedProcId,
        fData.carryingProcInput ?? null,
        fData.carryingProcOutput ?? null,
        fData.assignedPlot ??
          fData.assignedPlotId ??
          fData.assignedPenId ??
          fData.assignedFishPondId ??
          null,
        fData.taskState ?? 'idle',
        fData.restTimer ?? 0,
        fData.managerPatrolIdx ?? 0,
        fData.managerPendingOrder ?? null,
        fData.managerPendingWheelbarrows ?? 0,
        fData.level,
        fData.unitXp,
        fData.dailyWage,
        fData.assignedFishPondId ?? null,
        fData.carryingFishSpecies ?? null,
        fData.carryingFishCount ?? 0,
        fData.managerZone ?? MANAGER_ZONE_ORDER[idx % MANAGER_ZONE_ORDER.length],
        fData.salesCarryBundle ?? null,
        fData.salesActiveContractId ?? null,
        fData.salesVipMarketingRemaining ?? 0,
        fData.totalSalesRevenue ?? 0,
        fData.salesCommissionAccrued ?? 0,
        Boolean(fData.holdingPondCleanTool),
        fData.carryingFrySpecies ?? null,
        fData.carryingFryCount ?? 0,
        fData.fishManagerPatrolIdx ?? 0,
        fData.fishManagerTaskQueue ?? [],
        fData.kpiExpProgress ?? 0,
        fData.driverDeliveredTrips ?? 0,
        fData.postHarvestPhase ?? 'none',
        fData.buyerPendingProposalId ?? null,
        fData.consecutiveTrips ?? 0,
        fData.assignedTruckId ?? null,
        fData.driverTaskPhase ?? 'none',
        fData.canteenTimer ?? 0,
        fData.canteenElapsedTimer,
        fData.unitXpFraction ?? 0,
      );
      if (fData.carryingCrop && fData.carryingCrop in CROP_CONFIG) {
        farmer.carryingCrop = fData.carryingCrop;
      }
      farmer.setOnStrike(this.isOnStrike);
      this.farmers.push(farmer);
      this.units.push(farmer);
      this.scene.add(farmer.group);
    });

    for (const v of this.vehicles) {
      if (
        v instanceof Truck &&
        !v.impounded &&
        v.driverId &&
        (v.truckState === 'DRIVING_TO_DESTINATION' || v.truckState === 'RETURNING_TO_BASE')
      ) {
        this.resumeSavedTruckDrive(v);
      }
    }

    for (const pond of this.fishPonds) {
      if (pond.pondStage === 'waiting_for_stock' && !this.isPondQueuedForFishManager(pond.id)) {
        pond.releaseWaitingForStock();
      }
    }
    this.cleanupStaleFishFryProposals();

    if (Array.isArray(data.leavingFarmers)) {
      for (const lfData of data.leavingFarmers) {
        const lf = new Farmer(
          lfData.id,
          new THREE.Vector3(lfData.x, 0, lfData.z),
          lfData.name,
          lfData.profession ?? 'farmer',
        );
        lf.navGrid = this.navGrid;
        lf.group.rotation.y = lfData.rotationY ?? 0;
        lf.restoreLeavingState(lfData, this);
        this.leavingFarmers.push(lf);
        this.scene.add(lf.group);
      }
    }

    if (typeof data.farmXp === 'number') {
      this.farmXp = Math.max(0, Math.floor(data.farmXp));
    } else {
      // Infer initial Farm EXP for legacy v5..v14 saves so unlocked structures stay accessible
      const hasLv4Feature =
        this.farmers.some(
          (f) =>
            f.profession === 'worker' ||
            f.profession === 'driver' ||
            f.profession === 'porter' ||
            f.profession === 'buyer' ||
            f.profession === 'wholesale_sales',
        ) ||
        this.vehicles.some((v) => v.type === 'truck') ||
        this.processors.some((p) => p.machineState !== 'idle' || p.assignedWorkerIds.length > 0) ||
        this.flourStored > 0 ||
        this.breadStored > 0 ||
        this.cheeseStored > 0;
      const hasLv3Feature =
        (this.pens.find((p) => p.type === 'cow_barn')?.animalCount ?? 0) > 0 ||
        this.milkStored > 0;
      const hasLv2Feature =
        (this.pens.find((p) => p.type === 'chicken_coop')?.animalCount ?? 0) > 0 ||
        this.eggsStored > 0 ||
        this.farmers.some((f) => f.profession === 'manager');
      this.farmXp = hasLv4Feature ? 800 : hasLv3Feature ? 350 : hasLv2Feature ? 100 : 0;
    }
    this.lastFarmLevel = this.getFarmLevel();

    const savedFarmerOffer = data.hireCandidates?.farmer;
    const savedWorkerOffer = data.hireCandidates?.worker;
    this.hireCandidates = {
      farmer:
        savedFarmerOffer && (savedFarmerOffer.level === 1 || savedFarmerOffer.level === 2 || savedFarmerOffer.level === 3)
          ? this.buildCandidateOffer('farmer', savedFarmerOffer.level)
          : this.rollCandidate('farmer'),
      worker:
        savedWorkerOffer && (savedWorkerOffer.level === 1 || savedWorkerOffer.level === 2 || savedWorkerOffer.level === 3)
          ? this.buildCandidateOffer('worker', savedWorkerOffer.level)
          : this.rollCandidate('worker'),
    };
    this.candidateRefreshCountToday = Math.max(0, Math.floor(data.candidateRefreshCountToday ?? 0));
    const derivedSeason = getSeasonForDay(this.gameDay);
    this.currentSeason =
      data.currentSeason && data.currentSeason in SEASON_META
        ? data.currentSeason
        : derivedSeason.season;
    this.seasonDay = Math.max(1, Math.floor(data.seasonDay ?? derivedSeason.seasonDay));
    this.seasonYear = Math.max(1, Math.floor(data.seasonYear ?? derivedSeason.year));
    this.weatherType =
      data.weatherType && data.weatherType in WEATHER_META
        ? data.weatherType
        : rollWeatherForSeason(this.currentSeason);
    const nextDaySeason = getSeasonForDay(this.gameDay + 1).season;
    this.tomorrowWeatherType =
      data.tomorrowWeatherType && data.tomorrowWeatherType in WEATHER_META
        ? data.tomorrowWeatherType
        : rollWeatherForSeason(nextDaySeason);
    this.marketEconomy.restore(data.marketEconomy, this.currentSeason);

    this.coldStorageOwned = Boolean(data.coldStorageOwned);
    this.coldStorageRented = Boolean(data.coldStorageRented && !this.coldStorageOwned);
    this.coldStorageRentedAtDay = Math.max(1, Math.floor(data.coldStorageRentedAtDay ?? this.gameDay));
    this.coldStorageInventory = {};
    if (data.coldStorageInventory) {
      for (const def of TRUCK_CARGO_ITEMS) {
        const qty = Math.max(0, Math.floor(data.coldStorageInventory[def.key] ?? 0));
        if (qty > 0) this.coldStorageInventory[def.key] = qty;
      }
    }
    this.coldStorageStashTargets = {};
    if (data.coldStorageStashTargets) {
      for (const def of TRUCK_CARGO_ITEMS) {
        const tgt = Math.max(0, Math.floor(data.coldStorageStashTargets[def.key] ?? 0));
        if (tgt > 0) this.coldStorageStashTargets[def.key] = tgt;
      }
    }
    this.coldStorageAutoSellThreshold =
      typeof data.coldStorageAutoSellThreshold === 'number' &&
      COLD_STORAGE_AUTO_SELL_THRESHOLDS.includes(
        data.coldStorageAutoSellThreshold as (typeof COLD_STORAGE_AUTO_SELL_THRESHOLDS)[number],
      )
        ? data.coldStorageAutoSellThreshold
        : 0;

    this.hasResearchLab = Boolean(data.hasResearchLab);
    this.unlockedTechs = new Set<TechId>(
      Array.isArray(data.unlockedTechs)
        ? data.unlockedTechs.filter((id): id is TechId => id in TECH_TREE_CONFIG)
        : [],
    );
    this.activeResearchId =
      data.activeResearchId &&
      data.activeResearchId in TECH_TREE_CONFIG &&
      !this.unlockedTechs.has(data.activeResearchId)
        ? data.activeResearchId
        : null;
    this.researchTimer = this.activeResearchId
      ? Math.max(
          0.1,
          Math.min(
            TECH_TREE_CONFIG[this.activeResearchId].durationSec,
            Number(data.researchTimer ?? TECH_TREE_CONFIG[this.activeResearchId].durationSec),
          ),
        )
      : 0;

    this.applyFarmProgressionLocks();
    if (this.getFarmLevel() >= FISH_POND_REQUIRED_LEVEL) {
      this.ensureSeafoodContractsIfNeeded(this.gameDay);
    }
    this.applySeasonVisualsInstant();
    this.emitCandidates();

    this.callbacks.onAutoSave?.(data.savedAt ?? null);
    return true;
  }

  public resetSave(): void {
    this.saveManager.clear();
    this.autoSaveTimer = 0;
    this.gold = 60;
    this.wheatSeeds = 5;
    this.cornSeeds = 0;
    this.carrotSeeds = 0;
    this.tomatoSeeds = 0;
    this.potatoSeeds = 0;
    this.wateringCansTotal = 2;
    this.pondCleanToolsTotal = 1;
    this.farmExpKpiMilestone = 0;
    this.fertilizerBags = 10;
    this.strawStored = 0;
    this.freshGrassStored = 0;
    this.chickenFeedBags = 0;
    this.fishFeedBags = 0;
    this.specialFishFeedBags = 0;
    this.fishMedicineBottles = 0;
    this.fishFryProposals = [];
    this.nextFishProposalSeq = 1;
    this.buyerProposal = null;
    this.nextBuyerProposalSeq = 1;
    this.wheatStored = 0;
    this.cornStored = 0;
    this.carrotStored = 0;
    this.tomatoStored = 0;
    this.potatoStored = 0;
    this.eggsStored = 0;
    this.milkStored = 0;
    this.flourStored = 0;
    this.breadStored = 0;
    this.cheeseStored = 0;
    this.pangasiusStored = 0;
    this.carpStored = 0;
    this.pangasiusFryStored = 0;
    this.carpFryStored = 0;
    this.fishBoatOwned = false;
    this.fishBoatRented = false;
    this.fishBoatFreeRentalThroughDay = 0;
    this.fishBoatFreeRentalGiftGranted = false;
    this.pendingNegotiateSeafoodContractId = null;
    this.reserveLimits = { ...DEFAULT_RESERVE_LIMITS };
    this.allocationConfig = { ...DEFAULT_INVENTORY_ALLOCATION_CONFIG };
    this.autoCloseB2BContracts = true;
    this.canteenMode = 'CASH';
    this.canteenFoodBuffer = 0;
    this.unpaidMealCost = 0;
    this.totalMealsServed = 0;
    this.canteenMealToastAt = -Infinity;
    this.wholesaleScanTimer = 0;
    this.silentTruckIds.clear();
    this.activeSeedType = 'wheat';
    this.nextFarmerSeq = 2;
    this.nextVehicleSeq = 3;
    this.nextPenSeq = 1;

    this.gameDay = 1;
    this.dayElapsed = 0;
    this.wageDebt = 0;
    this.isOnStrike = false;
    this.totalRevenue = 0;
    this.totalExpenses = 0;
    this.dailyLedgers.clear();
    this.transactions = [];
    this.financeSeq = 1;
    this.taxableRevenuePeriod = 0;
    this.pendingTaxPrincipal = 0;
    this.pendingTaxPenalty = 0;
    this.taxNoticeDay = null;
    this.totalTaxPaid = 0;
    this.bankLoans = [];
    this.bankDefaulted = false;
    this.seizedAsset = null;
    this.nextLoanSeq = 1;

    this.currentSeason = 'spring';
    this.seasonDay = 1;
    this.seasonYear = 1;
    this.weatherType = 'spring_breeze';
    this.tomorrowWeatherType = rollWeatherForSeason('spring');
    this.marketEconomy.resetDefaults('spring');
    this.coldStorageOwned = false;
    this.coldStorageRented = false;
    this.coldStorageRentedAtDay = 1;
    this.coldStorageInventory = {};
    this.coldStorageStashTargets = {};
    this.coldStorageAutoSellThreshold = 0;
    this.applySeasonVisualsInstant();

    this.setSelection([]);
    this.setSelectedPlot(null);
    this.setSelectedPen(null);
    this.setSelectedProcessor(null);
    this.setSelectedFishPond(null);
    this.selectedFishBoat = false;
    this.fishBoat.setSelected(false);
    this.callbacks.onCloseShops();

    this.boss.cancelAction();
    this.boss.group.position.set(5.6, 0, 2.2);
    this.boss.group.rotation.y = 0;
    this.veterinarian.resetToClinic(this.vetCenter.interactPoint);

    for (const v of this.vehicles) {
      this.scene.remove(v.group);
    }
    this.vehicles = [];
    this.selectTruckById(null);
    const starterWheelbarrow = new Wheelbarrow(
      'vehicle-1',
      this.computeNextVehicleParkSpot('wheelbarrow'),
      0.2,
    );
    this.vehicles.push(starterWheelbarrow);
    this.scene.add(starterWheelbarrow.group);

    const starterTiller = new HandTiller(
      'vehicle-2',
      this.computeNextVehicleParkSpot('tiller'),
      0.2,
    );
    this.vehicles.push(starterTiller);
    this.scene.add(starterTiller.group);

    this.restArea.releaseAllSeats();
    this.canteen.releaseAllCanteenSeats();
    this.fishRestArea.releaseAllSeats();
    for (const oldFarmer of this.farmers) {
      this.scene.remove(oldFarmer.group);
    }
    for (const oldLeaving of this.leavingFarmers) {
      this.scene.remove(oldLeaving.group);
    }
    this.farmers = [];
    this.leavingFarmers = [];
    this.units = [this.boss, this.veterinarian];

    const starterFarmer = new Farmer(
      'farmer-1',
      new THREE.Vector3(0.8, 0, 3.8),
      'Nông Dân #1',
      'farmer',
    );
    starterFarmer.navGrid = this.navGrid;
    this.farmers.push(starterFarmer);
    this.units.push(starterFarmer);
    this.scene.add(starterFarmer.group);

    for (const plot of this.plots) {
      plot.reset();
      plot.setOwnershipStatus(plot.isStarter ? 'owned' : 'locked');
    }
    for (const lot of this.livestockLots) {
      if (lot.pen) {
        const oldPen = lot.pen;
        lot.detachPen();
        this.scene.remove(oldPen.group);
        oldPen.dispose();
      }
      lot.setStatus('locked');
    }
    for (const pond of this.fishPonds) {
      pond.reset();
    }
    this.syncAllLotsNavGrid();
    for (const proc of this.processors) {
      proc.reset();
    }
    this.serviceTruck.reset();
    this.fishBoat.reset();
    this.initDayOneContracts();
    this.farmXp = 0;
    this.lastFarmLevel = 1;
    this.hireCandidates = {
      farmer: this.rollCandidate('farmer'),
      worker: this.rollCandidate('worker'),
    };
    this.candidateRefreshCountToday = 0;
    this.hasResearchLab = false;
    this.unlockedTechs.clear();
    this.activeResearchId = null;
    this.researchTimer = 0;
    this.applyFarmProgressionLocks();

    this.focusFarm();
    this.emitResources();
    this.emitCandidates();
    this.emitFinance();
    this.emitTax();
    this.emitBank();
    this.emitExpansion();
    this.emitContracts();
    this.emitFishBoat();
    this.skipSaveOnUnload = true;
    this.emitSelection();
    this.emitInspector();
    this.callbacks.onAutoSave?.(null);
    this.audio.playSelect();
    this.spawnFloatingText(
      this.barn.group.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
      'Đã đặt lại từ đầu!',
      'warn',
    );
  }

  public projectToScreen(worldPos: THREE.Vector3): { x: number; y: number } {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _projVec.copy(worldPos).project(this.camera);
    return {
      x: ((_projVec.x + 1) / 2) * rect.width,
      y: ((-_projVec.y + 1) / 2) * rect.height,
    };
  }

  private emitResources(): void {
    const cansInUse = this.getWateringCansInUseCount();
    const cansAvail = Math.max(0, this.wateringCansTotal - cansInUse);
    const chickenCount = this.pens
      .filter((p) => p.type === 'chicken_coop')
      .reduce((sum, p) => sum + p.animalCount, 0);
    const cowCount = this.pens
      .filter((p) => p.type === 'cow_barn')
      .reduce((sum, p) => sum + p.animalCount, 0);
    const fishCount = this.fishPonds.reduce((sum, p) => sum + p.fishCount, 0);

    const staffCounts: Record<ProfessionType, number> = {
      farmer: 0,
      worker: 0,
      porter: 0,
      driver: 0,
      accountant: 0,
      manager: 0,
      buyer: 0,
      retail_sales: 0,
      wholesale_sales: 0,
      fish_manager: 0,
    };
    for (const f of this.farmers) {
      const prof = f.profession ?? 'farmer';
      staffCounts[prof] += 1;
    }

    const wheelbarrows = this.vehicles.filter((v) => v.type === 'wheelbarrow');
    const wheelbarrowsOwned = wheelbarrows.filter((v) => !v.isRented).length;
    const wheelbarrowsRented = wheelbarrows.filter((v) => v.isRented).length;
    const wheelbarrowsInUse = wheelbarrows.filter((v) => v.driverId !== null).length;
    const wheelbarrowsIdle = Math.max(0, wheelbarrows.length - wheelbarrowsInUse);

    const tillers = this.vehicles.filter((v) => v.type === 'tiller');
    const tillersOwned = tillers.filter((v) => !v.isRented).length;
    const tillersRented = tillers.filter((v) => v.isRented).length;
    const tillersInUse = tillers.filter((v) => v.driverId !== null).length;
    const tillersIdle = Math.max(0, tillers.length - tillersInUse);

    const tractors = this.vehicles.filter((v) => v.type === 'tractor');
    const tractorsOwned = tractors.filter((v) => !v.isRented).length;
    const tractorsRented = tractors.filter((v) => v.isRented).length;
    const tractorsInUse = tractors.filter((v) => v.driverId !== null).length;
    const tractorsIdle = Math.max(0, tractors.length - tractorsInUse);

    const motorbikes = this.vehicles.filter((v): v is Motorbike => v instanceof Motorbike);
    const motorbikesOwned = motorbikes.filter((v) => !v.isRented).length;
    const motorbikesRented = motorbikes.filter((v) => v.isRented).length;
    const motorbikesInUse = motorbikes.filter((v) => v.driverId !== null).length;
    const motorbikesIdle = Math.max(0, motorbikes.length - motorbikesInUse);
    const bossRidingMotorbike = Boolean(this.boss.attachedMotorbike);

    const payroll = this.computePayrollBreakdown();
    const vetNeededCount = this.pens.filter((p) => p.animalCount > 0 && p.needsVet).length;
    const bankSummary = this.getBankSummary();
    const taxSummary = this.getTaxSummary();
    const farmLvInfo = getFarmLevelInfo(this.farmXp);
    const unlockedPlotCount = this.getUnlockedPlotCount();
    const maxPlotsForLevel = getMaxFarmPlotsForLevel(farmLvInfo.level);
    const unlockedLivestockLotCount = this.getUnlockedLivestockLotCount();
    const maxPensForLevel = getMaxUnlockedPensForLevel(farmLvInfo.level);
    const unlockedFishLotCount = this.getUnlockedFishLotCount();
    const maxPondsForLevel = getMaxUnlockedPondsForLevel(farmLvInfo.level);
    const reservedFish = this.getReservedSeafoodFish();

    const trucks = this.vehicles.filter((v): v is Truck => v instanceof Truck);
    const truckLightCount = trucks.filter((t) => t.truckTier === 'light').length;
    const truckMediumCount = trucks.filter((t) => t.truckTier === 'medium').length;
    const truckHeavyCount = trucks.filter((t) => t.truckTier === 'heavy').length;
    const truckMegaCount = trucks.filter((t) => t.truckTier === 'mega').length;
    this.salesLogisticsAlert = this.computeSalesLogisticsAlert();
    const fishManagerQueueCount = this.farmers.reduce(
      (sum, f) =>
        f.profession === 'fish_manager' && !f.isDismissing()
          ? sum + f.fishManagerTaskQueue.length
          : sum,
      0,
    );
    const fishManagerQueuedCost = this.getReservedFishManagerPurchaseCost();
    const fishFryCapacity = this.getAvailableFishFryCapacity();

    const marketMultipliers: Partial<Record<MarketSellItemKey, number>> = {};
    for (const def of RESERVE_LIMIT_ITEMS) {
      marketMultipliers[def.key] = this.marketEconomy.getMultiplier(def.key);
    }
    const seasonMeta = SEASON_META[this.currentSeason];

    this.callbacks.onStateChange({
      gold: this.gold,
      wheatSeeds: this.wheatSeeds,
      cornSeeds: this.cornSeeds,
      carrotSeeds: this.carrotSeeds,
      tomatoSeeds: this.tomatoSeeds,
      potatoSeeds: this.potatoSeeds,
      wateringCansTotal: this.wateringCansTotal,
      wateringCansAvailable: cansAvail,
      wateringCansInUse: cansInUse,
      pondCleanToolsTotal: this.pondCleanToolsTotal,
      pondCleanToolsAvailable: Math.max(0, this.pondCleanToolsTotal - this.getPondCleanToolsInUseCount()),
      fertilizerBags: this.fertilizerBags,
      strawStored: this.strawStored,
      freshGrassStored: this.freshGrassStored,
      chickenFeedBags: this.chickenFeedBags,
      fishFeedBags: this.fishFeedBags,
      specialFishFeedBags: this.specialFishFeedBags,
      fishMedicineBottles: this.fishMedicineBottles,
      wheatStored: this.wheatStored,
      cornStored: this.cornStored,
      carrotStored: this.carrotStored,
      tomatoStored: this.tomatoStored,
      potatoStored: this.potatoStored,
      eggsStored: this.eggsStored,
      milkStored: this.milkStored,
      flourStored: this.flourStored,
      breadStored: this.breadStored,
      cheeseStored: this.cheeseStored,
      pangasiusStored: this.pangasiusStored,
      carpStored: this.carpStored,
      pangasiusFryStored: this.pangasiusFryStored,
      carpFryStored: this.carpFryStored,
      availableFishFryCapacity: fishFryCapacity.totalCapacity,
      cleanEmptyPondCount: fishFryCapacity.cleanEmptyPonds,
      reservedPangasius: reservedFish.pangasius,
      reservedCarp: reservedFish.carp,
      fishFryProposals: this.fishFryProposals.map((p) => ({ ...p })),
      fishManagerQueueCount,
      fishManagerQueuedCost,
      buyerProposal: this.getActiveBuyerProposal(),
      chickenCount,
      cowCount,
      fishCount,
      farmerCount: this.farmers.length,
      staffCounts,
      vehicleCount: this.vehicles.length,
      wheelbarrowsOwned,
      wheelbarrowsRented,
      wheelbarrowsInUse,
      wheelbarrowsIdle,
      tillerCount: tillers.length,
      tillersOwned,
      tillersRented,
      tillersInUse,
      tillersIdle,
      tractorCount: tractors.length,
      tractorsOwned,
      tractorsRented,
      tractorsInUse,
      tractorsIdle,
      motorbikeCount: motorbikes.length,
      motorbikesOwned,
      motorbikesRented,
      motorbikesInUse,
      motorbikesIdle,
      bossRidingMotorbike,
      truckCount: trucks.length,
      truckLightCount,
      truckMediumCount,
      truckHeavyCount,
      truckMegaCount,
      salesLogisticsAlert: this.salesLogisticsAlert,
      serviceTruckBusy: this.serviceTruck.isBusy(),
      serviceTruckStatus: this.serviceTruck.getStatusText(),
      activeSeedType: this.activeSeedType,
      gameDay: this.gameDay,
      dayElapsed: this.dayElapsed,
      clockText: this.formatClockText(),
      dailyWagesRaw: payroll.rawWages,
      dailyWagesNet: payroll.netWages,
      dailyVehicleRent: payroll.netRent,
      dailyLandRent: payroll.netLandRent,
      dailyFactoryRent: payroll.netFactoryRent,
      dailyColdStorageRent: payroll.netColdStorageRent,
      vipBonusPct: Math.round(getVipLevelBonusRate(farmLvInfo.level) * 100),
      fishBoatStatus: this.fishBoat.getStatusText(),
      maturePondFishCount: this.getMaturePondFishTotals(),
      unlockedLandCount: unlockedPlotCount + unlockedLivestockLotCount + unlockedFishLotCount,
      unlockedPlotCount,
      maxPlotsForLevel,
      unlockedLivestockLotCount,
      maxPensForLevel,
      unlockedFishLotCount,
      maxPondsForLevel,
      wageDebt: this.wageDebt,
      isOnStrike: this.isOnStrike,
      hasAccountant: payroll.hasAccountant,
      vetNeededCount,
      bankDebt: bankSummary.totalDebt,
      bankDefaulted: bankSummary.isDefaulted,
      bankMaxDaysElapsed: bankSummary.maxDaysOverdue,
      taxableRevenuePeriod: taxSummary.taxableRevenuePeriod,
      estimatedNextTax: taxSummary.estimatedNextTax,
      taxOwed: taxSummary.totalTaxOwed,
      taxPenalty: taxSummary.pendingTaxPenalty,
      taxOverdue: taxSummary.isOverdue,
      daysUntilNextTax: taxSummary.daysRemainingInCycle,
      farmXp: this.farmXp,
      farmLevel: farmLvInfo.level,
      farmLevelTitle: farmLvInfo.title,
      farmLevelPrevXp: farmLvInfo.prevThreshold,
      farmNextLevelXp: farmLvInfo.nextThreshold,
      farmLevelProgressPct: farmLvInfo.progressPct,
      farmNextUnlockText: farmLvInfo.nextUnlockText,
      reserveLimits: { ...this.reserveLimits },
      allocationConfig: { ...this.allocationConfig },
      inventoryAllocations: this.getAllInventoryAllocations(),
      autoCloseB2BContracts: this.autoCloseB2BContracts,
      currentSeason: this.currentSeason,
      seasonDay: this.seasonDay,
      seasonYear: this.seasonYear,
      weatherType: this.weatherType,
      tomorrowWeatherType: this.tomorrowWeatherType,
      seasonLabel: seasonMeta.label,
      weatherLabel: WEATHER_META[this.weatherType].label,
      tomorrowWeatherLabel: WEATHER_META[this.tomorrowWeatherType].label,
      seasonEffectSummary:
        this.currentSeason === 'winter' && this.unlockedTechs.has('bio_frost_resistant')
          ? 'Chịu Lạnh: Cây mọc bình thường 100% mùa đông · Sâu bệnh x0.85'
          : seasonMeta.effectSummary,
      marketMultipliers,
      marketPrices: this.marketEconomy.getSnapshots(this.currentSeason),
      coldStorage: this.getColdStorageSummary(),
      canteenMode: this.canteenMode,
      canteenFoodBuffer: this.canteenFoodBuffer,
      unpaidMealCost: this.unpaidMealCost,
      totalMealsServed: this.totalMealsServed,
      todayMealsServed: this.dailyLedgers.get(this.gameDay)?.mealsServed ?? 0,
      canteenFoodQueue: this.getCanteenFoodQueue(),
      candidateRefreshCountToday: this.candidateRefreshCountToday,
      hasResearchLab: this.hasResearchLab,
      researchLabUnlocked: farmLvInfo.level >= RESEARCH_LAB_REQUIRED_LEVEL,
      unlockedTechs: Array.from(this.unlockedTechs),
      activeResearchId: this.activeResearchId,
      researchTimer: this.researchTimer,
      researchDuration: this.activeResearchId
        ? TECH_TREE_CONFIG[this.activeResearchId].durationSec
        : 0,
      vetFee: this.getVetFee(),
      fishMedicinePrice: this.getFishMedicineUnitCost(false),
      fishMedicineWholesalePrice: this.getFishMedicineUnitCost(true),
      bioImmunityActive: this.unlockedTechs.has('bio_immunity'),
      frostResistantActive: this.unlockedTechs.has('bio_frost_resistant'),
      superYieldActive: this.unlockedTechs.has('bio_super_yield'),
      ecoEngineDiscountActive: this.unlockedTechs.has('mech_eco_engine'),
      autoSprinklerActive: this.unlockedTechs.has('mech_sprinkler'),
      execTrainingActive: this.unlockedTechs.has('mech_exec_training'),
    });
  }

  private emitFinance(): void {
    if (!this.callbacks.onFinanceChange) return;
    const payroll = this.computePayrollBreakdown();
    const categoryBreakdown: FinanceCategoryBreakdown = {
      income: {
        market_retail: 0,
        supermarket_wholesale: 0,
        bank_loan: 0,
      },
      expense: {
        wages: 0,
        kpi_bonus: 0,
        canteen_meals: 0,
        vehicle_rent: 0,
        land_rent: 0,
        factory_rent: 0,
        cold_storage_rent: 0,
        tax: 0,
        supplies_livestock: 0,
        research: 0,
        bank_repay: 0,
      },
    };
    const sortedLedgers = Array.from(this.dailyLedgers.values())
      .map((d) => {
        categoryBreakdown.income.market_retail += d.income.market_retail;
        categoryBreakdown.income.supermarket_wholesale += d.income.supermarket_wholesale;
        categoryBreakdown.income.bank_loan += d.income.bank_loan;
        categoryBreakdown.expense.wages += d.expense.wages;
        categoryBreakdown.expense.kpi_bonus += d.expense.kpi_bonus ?? 0;
        categoryBreakdown.expense.canteen_meals += d.expense.canteen_meals ?? 0;
        categoryBreakdown.expense.vehicle_rent += d.expense.vehicle_rent;
        categoryBreakdown.expense.land_rent += d.expense.land_rent;
        categoryBreakdown.expense.factory_rent += d.expense.factory_rent ?? 0;
        categoryBreakdown.expense.cold_storage_rent += d.expense.cold_storage_rent ?? 0;
        categoryBreakdown.expense.tax += d.expense.tax;
        categoryBreakdown.expense.supplies_livestock += d.expense.supplies_livestock;
        categoryBreakdown.expense.research += d.expense.research ?? 0;
        categoryBreakdown.expense.bank_repay += d.expense.bank_repay;
        return {
          ...d,
          mealsServed: d.mealsServed ?? 0,
          income: { ...d.income },
          expense: { ...d.expense },
        };
      })
      .sort((a, b) => b.day - a.day);

    this.callbacks.onFinanceChange({
      hasAccountant: this.farmers.some((f) => f.profession === 'accountant'),
      discountActive: payroll.hasAccountant,
      totalRevenue: this.totalRevenue,
      totalExpenses: this.totalExpenses,
      netProfit: this.totalRevenue - this.totalExpenses,
      categoryBreakdown,
      dailyLedgers: sortedLedgers,
      projectedDailyWages: payroll.rawWages,
      projectedDiscountedWages: payroll.netWages,
      projectedVehicleRent: payroll.netRent,
      projectedLandRent: payroll.netLandRent,
      projectedFactoryRent: payroll.netFactoryRent,
      projectedColdStorageRent: payroll.netColdStorageRent,
      wageDebt: this.wageDebt,
      totalMealsServed: this.totalMealsServed,
      unpaidMealCost: this.unpaidMealCost,
      transactions: [...this.transactions],
    });
  }

  private emitSelection(): void {
    const hasBoss = this.selectedUnits.some((u) => u.role === 'boss');
    const farmerCount = this.selectedUnits.filter((u) => u.role === 'farmer').length;
    const attachedFarmer = this.selectedUnits.find(
      (u): u is Farmer => u instanceof Farmer && u.attachedVehicle !== null,
    );
    const attachedBossBike =
      this.selectedUnits.find((u): u is Boss => u instanceof Boss && u.attachedMotorbike !== null)
        ?.attachedMotorbike ?? null;
    const attachedVehicleType =
      attachedFarmer?.attachedVehicle?.type ?? attachedBossBike?.type ?? null;
    this.callbacks.onSelectionChange(
      this.selectedUnits.map((u) => u.id),
      hasBoss,
      farmerCount,
      Boolean(attachedFarmer || attachedBossBike),
      attachedVehicleType,
    );
  }

  private buildFarmerSummary(f: Farmer): FarmerSummary {
    const prof = f.profession ?? 'farmer';
    let assignmentText = 'Chưa phân công';
    if (f.assignedPlotId) {
      const plot = this.findPlotById(f.assignedPlotId);
      assignmentText = `${plot?.label ?? 'Ruộng'} - ${CROP_CONFIG[f.assignedCropType].label}`;
    } else if (f.assignedPenId) {
      const pen = this.findPenById(f.assignedPenId);
      assignmentText = pen?.label ?? 'Chuồng trại';
    } else if (f.assignedFishPondId) {
      const pond = this.findFishPondById(f.assignedFishPondId);
      assignmentText = pond?.label ?? 'Ao nuôi cá';
    } else if (f.assignedProcessorId) {
      const proc = this.findProcessorById(f.assignedProcessorId);
      if (f.targetLoadingTruckId) {
        const trucks = this.vehicles.filter((v) => v.type === 'truck');
        const idx = trucks.findIndex((v) => v.id === f.targetLoadingTruckId);
        const truckLabel = idx >= 0 ? `Xe Tải #${idx + 1}` : 'Xe Tải';
        assignmentText = `${proc?.label ?? 'Xưởng chế biến'} (Phụ bốc ${truckLabel})`;
      } else {
        assignmentText = proc?.label ?? 'Xưởng chế biến';
      }
    } else if (f.attachedVehicle) {
      if (f.attachedVehicle.type === 'truck') {
        const trucks = this.vehicles.filter((v) => v.type === 'truck');
        const idx = trucks.findIndex((v) => v.id === f.attachedVehicle!.id);
        assignmentText = idx >= 0 ? `Xe Tải #${idx + 1}` : 'Xe Tải';
      } else {
        assignmentText = f.attachedVehicle.name;
      }
    } else if (f.targetLoadingTruckId) {
      const trucks = this.vehicles.filter((v) => v.type === 'truck');
      const idx = trucks.findIndex((v) => v.id === f.targetLoadingTruckId);
      assignmentText = idx >= 0 ? `Bốc hàng Xe Tải #${idx + 1}` : 'Bốc hàng Xe Tải';
    } else if (
      prof === 'accountant' &&
      (f.taskState === 'workingAtDesk' || f.taskState === 'movingToDesk')
    ) {
      assignmentText = 'Bàn giấy Kế toán (Nhà Kho)';
    } else if (prof === 'manager') {
      assignmentText = `${MANAGER_ZONE_LABELS[f.managerZone]}`;
    } else if (prof === 'fish_manager') {
      assignmentText =
        f.fishManagerTaskQueue.length > 0
          ? `Cụm Ao Cá (Hàng đợi: ${f.fishManagerTaskQueue.length} ao)`
          : 'Tuần tra cụm Ao Cá phía Nam';
    } else if (prof === 'porter') {
      assignmentText = 'Bến bốc hàng 3 làn & Xe tải dịch vụ';
    } else if (prof === 'buyer') {
      assignmentText = 'Văn phòng & Trung tâm DV (Thu mua -20% +2%/cấp)';
    } else if (prof === 'retail_sales') {
      assignmentText = 'Chợ Quê & Đơn hàng Khu Dân Cư';
    } else if (prof === 'wholesale_sales') {
      assignmentText = 'Hợp đồng B2B/VIP, Siêu Thị & Thủy Sản';
    }

    const leveled = isLeveledProfession(prof);
    const salesProf = isSalesProfession(prof);
    return {
      id: f.id,
      name: f.name,
      profession: prof,
      professionLabel: PROFESSION_CONFIG[prof].label,
      level: leveled ? f.level : 1,
      salesLevel: salesProf ? f.salesLevel : undefined,
      totalSalesRevenue: salesProf ? f.totalSalesRevenue : undefined,
      salesNegotiationBonusPct: salesProf ? Math.round(f.salesNegotiationBonusPct * 100) : undefined,
      salesCommissionAccrued: salesProf ? f.salesCommissionAccrued : undefined,
      unitXp: leveled ? f.unitXp : 0,
      kpiExpProgress: f.kpiExpProgress,
      driverDeliveredTrips: f.driverDeliveredTrips,
      postHarvestPhase: f.postHarvestPhase,
      prevLevelXp: leveled ? getUnitXpForLevel(f.level) : 0,
      nextLevelXp: leveled ? getUnitNextLevelXp(f.level) : null,
      workSpeedPct: Math.round(f.getWorkSpeedMultiplier() * 100),
      dailyWage: f.dailyWage,
      isOnStrike: f.isOnStrike,
      taskState: f.taskState,
      statusText: f.getStatusText(this),
      assignmentText,
      assignedPlot: f.assignedPlot,
      assignedPlotId: f.assignedPlotId,
      assignedPenId: f.assignedPenId,
      assignedProcessorId: f.assignedProcessorId,
      assignedFishPondId: f.assignedFishPondId,
      restTimer: f.getRestTimer(),
      hasWateringCan: f.hasWateringCan,
      canFilled: f.canFilled,
      carryingFertilizer: f.carryingFertilizer,
      holdingShovel: f.holdingShovel,
      hasVehicle: f.attachedVehicle !== null,
      vehicleType: f.attachedVehicle?.type ?? null,
      managerZone: prof === 'manager' ? f.managerZone : undefined,
    };
  }

  private buildPlotSummary(p: FarmPlot): PlotSummary {
    const assignedFarmer = p.assignedFarmerId
      ? this.farmers.find((f) => f.id === p.assignedFarmerId) ?? null
      : null;
    return {
      id: p.id,
      index: p.index,
      label: p.label,
      state: p.state,
      cropType: p.cropType,
      assignedCropType: p.assignedCropType,
      growthTimer: p.growthTimer,
      growDuration: CROP_CONFIG[p.cropType].growDuration,
      careCycle: p.careCycle,
      needsWater: p.needsWater,
      needsFertilizer: p.needsFertilizer,
      assignedFarmerId: p.assignedFarmerId,
      assignedFarmerName: assignedFarmer?.name ?? null,
      statusText: p.getStatusText(),
      locked: p.locked,
      ownershipStatus: p.ownershipStatus,
      isStarter: p.isStarter,
      currentRentDaily: this.getPlotRentPrice(),
      currentBuyPrice: this.getPlotBuyPrice(),
    };
  }

  private buildPenSummary(p: LivestockPen): PenSummary {
    const assignedFarmer = p.assignedFarmerId
      ? this.farmers.find((f) => f.id === p.assignedFarmerId) ?? null
      : null;
    return {
      id: p.id,
      lotId: p.lotId,
      type: p.type,
      label: p.label,
      level: p.level,
      nextUpgradeCost: p.getNextUpgradeCost(),
      animalCount: p.animalCount,
      maxAnimals: p.getMaxAnimals(),
      needsFeed: p.needsFeed,
      needsWater: p.needsWater,
      needsClean: p.needsClean,
      needsVet: p.needsVet,
      healthBlocked: p.healthBlocked,
      bankLocked: p.bankLocked,
      progressionLocked: p.progressionLocked,
      requiredFarmLevel: p.requiredFarmLevel,
      vetTimer: p.vetTimer,
      vetOverdueTimer: p.vetOverdueTimer,
      readyToCollect: p.readyToCollect,
      productionTimer: p.productionTimer,
      produceDuration: LIVESTOCK_CONFIG[p.type].produceDuration,
      assignedFarmerId: p.assignedFarmerId,
      assignedFarmerName: assignedFarmer?.name ?? null,
      statusText: p.getStatusText(),
    };
  }

  private buildProcessorSummary(p: ProcessingPlant): ProcessorSummary {
    const assignedWorkerNames = p.assignedWorkerIds.map((id) => {
      const w = this.farmers.find((f) => f.id === id);
      return w ? `${w.name} (Lv.${w.level})` : 'Công nhân';
    });
    const activeWorkerCount = this.getActiveOperatingWorkersCount(p.id);
    const effectiveWorkers =
      p.assignedWorkerIds.length > 0 ? Math.max(1, activeWorkerCount) : 0;
    const workerLevelFactor = this.getProcessorWorkerLevelFactor(p);
    return {
      id: p.id,
      type: p.type,
      label: p.label,
      isRented: p.isRented,
      dailyRent: p.dailyRent,
      activeRecipe: p.activeRecipe,
      pendingRecipe: p.pendingRecipe,
      machineState: p.machineState,
      progressTimer: p.progressTimer,
      duration: p.getDuration(),
      assignedWorkerIds: [...p.assignedWorkerIds],
      assignedWorkerNames,
      maxWorkers: MAX_WORKERS_PER_PLANT,
      activeWorkerCount: effectiveWorkers,
      speedMultiplier: ProcessingPlant.getSpeedMultiplierForCount(effectiveWorkers) * workerLevelFactor,
      progressionLocked: p.progressionLocked,
      requiredFarmLevel: p.requiredFarmLevel,
      statusText: p.getStatusText(),
    };
  }

  private getProcessorWorkerLevelFactor(proc: ProcessingPlant): number {
    const operatingWorkers = this.farmers.filter(
      (f) =>
        !f.isOnStrike &&
        f.assignedProcessorId === proc.id &&
        f.taskState === 'operatingProcessor',
    );
    const pool =
      operatingWorkers.length > 0
        ? operatingWorkers
        : this.farmers.filter((f) => proc.assignedWorkerIds.includes(f.id) && !f.isOnStrike);
    if (pool.length === 0) return 1.0;
    const total = pool.reduce((sum, w) => sum + w.getWorkSpeedMultiplier(), 0);
    return total / pool.length;
  }

  private getActiveOperatingWorkersCount(processorId: string): number {
    return this.farmers.filter(
      (f) =>
        !f.isOnStrike &&
        f.assignedProcessorId === processorId &&
        f.taskState === 'operatingProcessor',
    ).length;
  }

  private emitInspector(): void {
    const selectedFarmerUnit =
      this.selectedUnits.length === 1 && this.selectedUnits[0] instanceof Farmer
        ? (this.selectedUnits[0] as Farmer)
        : null;

    this.callbacks.onInspectorChange({
      selectedPlot: this.selectedPlot ? this.buildPlotSummary(this.selectedPlot) : null,
      selectedPen: this.selectedPen ? this.buildPenSummary(this.selectedPen) : null,
      selectedProcessor: this.selectedProcessor
        ? this.buildProcessorSummary(this.selectedProcessor)
        : null,
      selectedFishPond: this.selectedFishPond
        ? this.buildFishPondSummary(this.selectedFishPond)
        : null,
      selectedFarmer: selectedFarmerUnit ? this.buildFarmerSummary(selectedFarmerUnit) : null,
      farmers: this.farmers.map((f) => this.buildFarmerSummary(f)),
      plots: this.plots.map((p) => this.buildPlotSummary(p)),
      pens: this.pens.map((p) => this.buildPenSummary(p)),
      processors: this.processors.map((p) => this.buildProcessorSummary(p)),
      livestockLots: this.buildLivestockLotSummaries(),
      fishPonds: this.fishPonds.map((p) => this.buildFishPondSummary(p)),
    });
  }

  private setSelectedPlot(plot: FarmPlot | null): void {
    if (this.selectedPlot) this.selectedPlot.setSelected(false);
    this.selectedPlot = plot;
    if (plot) {
      if (this.selectedPen) {
        this.selectedPen.setSelected(false);
        this.selectedPen = null;
      }
      if (this.selectedProcessor) {
        this.selectedProcessor.setSelected(false);
        this.selectedProcessor = null;
      }
      if (this.selectedFishPond) {
        this.selectedFishPond.setSelected(false);
        this.selectedFishPond = null;
      }
      plot.setSelected(true);
    }
  }

  private setSelectedPen(pen: LivestockPen | null): void {
    if (this.selectedPen) this.selectedPen.setSelected(false);
    this.selectedPen = pen;
    if (pen) {
      if (this.selectedPlot) {
        this.selectedPlot.setSelected(false);
        this.selectedPlot = null;
      }
      if (this.selectedProcessor) {
        this.selectedProcessor.setSelected(false);
        this.selectedProcessor = null;
      }
      if (this.selectedFishPond) {
        this.selectedFishPond.setSelected(false);
        this.selectedFishPond = null;
      }
      pen.setSelected(true);
    }
  }

  private setSelectedProcessor(proc: ProcessingPlant | null): void {
    if (this.selectedProcessor) this.selectedProcessor.setSelected(false);
    this.selectedProcessor = proc;
    if (proc) {
      if (this.selectedPlot) {
        this.selectedPlot.setSelected(false);
        this.selectedPlot = null;
      }
      if (this.selectedPen) {
        this.selectedPen.setSelected(false);
        this.selectedPen = null;
      }
      if (this.selectedFishPond) {
        this.selectedFishPond.setSelected(false);
        this.selectedFishPond = null;
      }
      proc.setSelected(true);
    }
  }

  private setSelectedFishPond(pond: FishPond | null): void {
    if (this.selectedFishPond) this.selectedFishPond.setSelected(false);
    this.selectedFishPond = pond;
    if (pond) {
      if (this.selectedPlot) {
        this.selectedPlot.setSelected(false);
        this.selectedPlot = null;
      }
      if (this.selectedPen) {
        this.selectedPen.setSelected(false);
        this.selectedPen = null;
      }
      if (this.selectedProcessor) {
        this.selectedProcessor.setSelected(false);
        this.selectedProcessor = null;
      }
      pond.setSelected(true);
    }
  }

  private setSelection(units: Unit[]): void {
    for (const u of this.units) u.setSelected(false);
    this.selectedUnits = units;
    for (const u of this.selectedUnits) u.setSelected(true);
    this.emitSelection();
    this.emitInspector();
  }

  public clearSelection(): void {
    this.setSelectedPlot(null);
    this.setSelectedPen(null);
    this.setSelectedProcessor(null);
    this.setSelectedFishPond(null);
    this.selectedFishBoat = false;
    this.fishBoat.setSelected(false);
    this.setSelection([]);
  }

  public setTouchMarqueeMode(enabled: boolean): void {
    this.touchMarqueeMode = enabled;
    if (!enabled && this.touchGesture === 'marquee') {
      this.touchGesture = 'none';
      this.onMarqueeChange({ active: false, x: 0, y: 0, width: 0, height: 0 });
    }
  }

  private clearTouchLongPressTimer(): void {
    if (this.touchLongPressTimer !== null) {
      window.clearTimeout(this.touchLongPressTimer);
      this.touchLongPressTimer = null;
    }
  }

  private getTouchPinchDistance(): number {
    const pts = Array.from(this.activeTouchPoints.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  private updateTouchMarqueeBox(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x1 = Math.min(this.touchStartScreen.x, clientX) - rect.left;
    const y1 = Math.min(this.touchStartScreen.y, clientY) - rect.top;
    const w = Math.max(8, Math.abs(clientX - this.touchStartScreen.x));
    const h = Math.max(8, Math.abs(clientY - this.touchStartScreen.y));
    this.onMarqueeChange({ active: true, x: x1, y: y1, width: w, height: h });
  }

  private spawnGroundMarker(point: THREE.Vector3, color: number): void {
    const geo = new THREE.RingGeometry(0.28, 0.44, 24);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(point.x, 0.05, point.z);
    this.scene.add(mesh);
    this.markers.push({ mesh, age: 0 });
  }

  // --- Event Handlers ---
  private onKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private updateNdcFromEvent(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerDown = (e: PointerEvent) => {
    const canvas = this.renderer.domElement;

    if (e.pointerType === 'touch') {
      e.preventDefault();
      this.activeTouchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });
      canvas.setPointerCapture?.(e.pointerId);

      if (this.activeTouchPoints.size === 1) {
        this.touchStartScreen = { x: e.clientX, y: e.clientY };
        this.touchLastScreen = { x: e.clientX, y: e.clientY };
        this.clearTouchLongPressTimer();

        if (this.touchMarqueeMode) {
          this.touchGesture = 'marquee';
          this.updateTouchMarqueeBox(e.clientX, e.clientY);
        } else {
          this.touchGesture = 'pending_tap';
          const startX = e.clientX;
          const startY = e.clientY;
          this.touchLongPressTimer = window.setTimeout(() => {
            this.touchLongPressTimer = null;
            if (
              this.touchGesture === 'pending_tap' &&
              this.activeTouchPoints.size === 1
            ) {
              this.touchGesture = 'marquee';
              const rect = canvas.getBoundingClientRect();
              this.onMarqueeChange({
                active: true,
                x: Math.max(0, startX - rect.left - 18),
                y: Math.max(0, startY - rect.top - 18),
                width: 36,
                height: 36,
              });
              this.audio.playSelect();
            }
          }, 260);
        }
      } else if (this.activeTouchPoints.size >= 2) {
        this.clearTouchLongPressTimer();
        this.onMarqueeChange({ active: false, x: 0, y: 0, width: 0, height: 0 });
        this.touchGesture = 'pinch';
        this.touchPinchLastDist = this.getTouchPinchDistance();
      }
      return;
    }

    if (e.button === 0) {
      this.isLeftDragging = true;
      this.leftDownScreen = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture?.(e.pointerId);
    } else if (e.button === 1) {
      e.preventDefault();
      this.isMiddleDragging = true;
      this.middleLastScreen = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture?.(e.pointerId);
    } else if (e.button === 2) {
      e.preventDefault();
      this.handleRightClick(e);
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') {
      if (!this.activeTouchPoints.has(e.pointerId)) return;
      e.preventDefault();
      this.activeTouchPoints.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.touchGesture === 'pinch' && this.activeTouchPoints.size >= 2) {
        const dist = this.getTouchPinchDistance();
        if (this.touchPinchLastDist > 0) {
          const dd = dist - this.touchPinchLastDist;
          this.camDistDesired = THREE.MathUtils.clamp(
            this.camDistDesired - dd * 0.085,
            12,
            64,
          );
        }
        this.touchPinchLastDist = dist;
        return;
      }

      if (this.activeTouchPoints.size === 1) {
        const dx = e.clientX - this.touchLastScreen.x;
        const dy = e.clientY - this.touchLastScreen.y;
        const totalMove = Math.hypot(
          e.clientX - this.touchStartScreen.x,
          e.clientY - this.touchStartScreen.y,
        );

        if (this.touchGesture === 'pending_tap' && totalMove > 8) {
          this.clearTouchLongPressTimer();
          this.touchGesture = 'pan';
        }

        if (this.touchGesture === 'pan') {
          const panScale = this.camDist * 0.0022;
          this.camera.getWorldDirection(_camForward);
          _camForward.y = 0;
          _camForward.normalize();
          _camRight.crossVectors(_camForward, THREE.Object3D.DEFAULT_UP).normalize();
          this.camTargetDesired.addScaledVector(_camRight, -dx * panScale);
          this.camTargetDesired.addScaledVector(_camForward, dy * panScale);
          this.clampCameraTarget();
        } else if (this.touchGesture === 'marquee') {
          this.updateTouchMarqueeBox(e.clientX, e.clientY);
        }

        this.touchLastScreen = { x: e.clientX, y: e.clientY };
      }
      return;
    }

    if (this.isMiddleDragging) {
      const dx = e.clientX - this.middleLastScreen.x;
      const dy = e.clientY - this.middleLastScreen.y;
      this.middleLastScreen = { x: e.clientX, y: e.clientY };

      if (e.shiftKey) {
        const panScale = this.camDist * 0.0018;
        this.camera.getWorldDirection(_camForward);
        _camForward.y = 0;
        _camForward.normalize();
        _camRight.crossVectors(_camForward, THREE.Object3D.DEFAULT_UP).normalize();
        this.camTargetDesired.addScaledVector(_camRight, -dx * panScale);
        this.camTargetDesired.addScaledVector(_camForward, dy * panScale);
        this.clampCameraTarget();
      } else {
        this.camYawDesired -= dx * 0.0065;
        this.camPitchDesired = THREE.MathUtils.clamp(
          this.camPitchDesired + dy * 0.005,
          0.35,
          1.28,
        );
      }
      return;
    }

    if (this.isLeftDragging) {
      const dx = e.clientX - this.leftDownScreen.x;
      const dy = e.clientY - this.leftDownScreen.y;
      if (Math.hypot(dx, dy) > 6) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        const x1 = Math.min(this.leftDownScreen.x, e.clientX) - rect.left;
        const y1 = Math.min(this.leftDownScreen.y, e.clientY) - rect.top;
        const w = Math.abs(e.clientX - this.leftDownScreen.x);
        const h = Math.abs(e.clientY - this.leftDownScreen.y);
        this.onMarqueeChange({ active: true, x: x1, y: y1, width: w, height: h });
      }
      return;
    }

    const now = performance.now();
    if (now - this.lastHoverCheck > 45) {
      this.lastHoverCheck = now;
      this.updateHover(e.clientX, e.clientY);
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    const canvas = this.renderer.domElement;

    if (e.pointerType === 'touch') {
      e.preventDefault();
      this.clearTouchLongPressTimer();
      const wasActive = this.activeTouchPoints.delete(e.pointerId);
      canvas.releasePointerCapture?.(e.pointerId);
      if (!wasActive) return;

      if (this.activeTouchPoints.size === 0) {
        this.onMarqueeChange({ active: false, x: 0, y: 0, width: 0, height: 0 });
        if (e.type !== 'pointercancel') {
          const dragDist = Math.hypot(
            e.clientX - this.touchStartScreen.x,
            e.clientY - this.touchStartScreen.y,
          );
          if (this.touchGesture === 'marquee') {
            if (dragDist > 8) {
              this.handleMarqueeSelect(
                this.touchStartScreen.x,
                this.touchStartScreen.y,
                e.clientX,
                e.clientY,
              );
            } else {
              this.handleTouchTap(e.clientX, e.clientY);
            }
          } else if (this.touchGesture === 'pending_tap') {
            this.handleTouchTap(e.clientX, e.clientY);
          }
        }
        this.touchGesture = 'none';
        this.touchPinchLastDist = 0;
      } else if (this.activeTouchPoints.size === 1) {
        const remaining = Array.from(this.activeTouchPoints.values())[0];
        this.touchLastScreen = { x: remaining.x, y: remaining.y };
        this.touchStartScreen = { x: remaining.x, y: remaining.y };
        this.touchGesture = 'pan';
        this.touchPinchLastDist = 0;
      }
      return;
    }

    if (e.button === 1 && this.isMiddleDragging) {
      this.isMiddleDragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
      return;
    }

    if (e.button === 0 && this.isLeftDragging) {
      this.isLeftDragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
      this.onMarqueeChange({ active: false, x: 0, y: 0, width: 0, height: 0 });

      const dragDist = Math.hypot(
        e.clientX - this.leftDownScreen.x,
        e.clientY - this.leftDownScreen.y,
      );

      if (dragDist > 6) {
        this.handleMarqueeSelect(this.leftDownScreen.x, this.leftDownScreen.y, e.clientX, e.clientY);
      } else {
        this.handleLeftClick(e.clientX, e.clientY, e.shiftKey);
      }
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.camDistDesired = THREE.MathUtils.clamp(
      this.camDistDesired + e.deltaY * 0.018,
      12,
      64,
    );
  };

  private updateHover(clientX: number, clientY: number): void {
    this.updateNdcFromEvent(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const emptyLivestockLots = this.livestockLots.filter((l) => !l.pen);
    const targets: THREE.Object3D[] = [
      ...this.units.filter((u) => u.role !== 'vet').map((u) => u.hitMesh),
      ...this.vehicles.map((v) => v.hitMesh),
      this.fishBoat.hitMesh,
      ...this.plots.map((p) => p.hitMesh),
      ...emptyLivestockLots.map((l) => l.hitMesh),
      ...this.fishPonds.map((p) => p.hitMesh),
      ...this.pens.map((p) => p.hitMesh),
      ...this.processors.map((p) => p.hitMesh),
      ...this.buildings.map((b) => b.hitMesh),
    ];
    const hits = this.raycaster.intersectObjects(targets, false);

    if (this.hoveredUnit) {
      this.hoveredUnit.setHovered(false);
      this.hoveredUnit = null;
    }
    if (this.hoveredPlot) {
      this.hoveredPlot.setHovered(false);
      this.hoveredPlot = null;
    }
    if (this.hoveredLivestockLot) {
      this.hoveredLivestockLot.setHovered(false);
      this.hoveredLivestockLot = null;
    }
    if (this.hoveredFishPond) {
      this.hoveredFishPond.setHovered(false);
      this.hoveredFishPond = null;
    }
    if (this.hoveredPen) {
      this.hoveredPen.setHovered(false);
      this.hoveredPen = null;
    }
    if (this.hoveredProcessor) {
      this.hoveredProcessor.setHovered(false);
      this.hoveredProcessor = null;
    }
    if (this.hoveredBuilding) {
      this.hoveredBuilding.setHovered(false);
      this.hoveredBuilding = null;
    }
    if (this.hoveredVehicle) {
      this.hoveredVehicle.setHovered(false);
      this.hoveredVehicle = null;
    }
    if (this.hoveredFishBoat) {
      this.hoveredFishBoat.setHovered(false);
      this.hoveredFishBoat = null;
    }

    if (hits.length > 0) {
      const { entityType, entity } = hits[0].object.userData;
      if (entityType === 'unit') {
        this.hoveredUnit = entity as Unit;
        this.hoveredUnit.setHovered(true);
      } else if (entityType === 'vehicle') {
        this.hoveredVehicle = entity as Vehicle;
        this.hoveredVehicle.setHovered(true);
      } else if (entityType === 'fish_boat') {
        this.hoveredFishBoat = entity as FishBoat;
        this.hoveredFishBoat.setHovered(true);
      } else if (entityType === 'plot') {
        this.hoveredPlot = entity as FarmPlot;
        this.hoveredPlot.setHovered(true);
      } else if (entityType === 'livestock_lot') {
        this.hoveredLivestockLot = entity as LivestockLot;
        this.hoveredLivestockLot.setHovered(true);
      } else if (entityType === 'fish_pond') {
        this.hoveredFishPond = entity as FishPond;
        this.hoveredFishPond.setHovered(true);
      } else if (entityType === 'pen') {
        this.hoveredPen = entity as LivestockPen;
        this.hoveredPen.setHovered(true);
      } else if (entityType === 'processor') {
        this.hoveredProcessor = entity as ProcessingPlant;
        this.hoveredProcessor.setHovered(true);
      } else if (entityType === 'building') {
        this.hoveredBuilding = entity as Building;
        this.hoveredBuilding.setHovered(true);
      }
    }
  }

  private handleLeftClick(clientX: number, clientY: number, additive: boolean): void {
    this.updateNdcFromEvent(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    // 1. Check Units (Boss / Staff)
    const selectableUnits = this.units.filter((u) => u.role !== 'vet');
    const unitHits = this.raycaster.intersectObjects(
      selectableUnits.map((u) => u.hitMesh),
      false,
    );
    if (unitHits.length > 0) {
      const clickedUnit = unitHits[0].object.userData.entity as Unit;
      if (!additive) {
        this.setSelectedPlot(null);
        this.setSelectedPen(null);
        this.setSelectedProcessor(null);
        this.setSelectedFishPond(null);
      }
      if (additive) {
        const exists = this.selectedUnits.includes(clickedUnit);
        const next = exists
          ? this.selectedUnits.filter((u) => u !== clickedUnit)
          : [...this.selectedUnits, clickedUnit];
        this.setSelection(next);
      } else {
        this.setSelection([clickedUnit]);
        if (clickedUnit instanceof Farmer && clickedUnit.profession === 'accountant') {
          this.callbacks.onOpenHrDashboard?.();
        }
      }
      this.audio.playSelect();
      return;
    }

    // 1b. Check Empty Livestock Planning Lots (West Zone)
    const emptyLots = this.livestockLots.filter((l) => !l.pen);
    if (emptyLots.length > 0) {
      const lotHits = this.raycaster.intersectObjects(
        emptyLots.map((l) => l.hitMesh),
        false,
      );
      if (lotHits.length > 0) {
        const clickedLot = lotHits[0].object.userData.entity as LivestockLot;
        this.setSelectedPlot(null);
        this.setSelectedPen(null);
        this.setSelectedProcessor(null);
        this.setSelectedFishPond(null);
        this.audio.playSelect();
        this.openLivestockLotModal(clickedLot.id);
        return;
      }
    }

    // 1c. Check South Aquaculture Fish Ponds
    if (this.fishPonds.length > 0) {
      const pondHits = this.raycaster.intersectObjects(
        this.fishPonds.map((p) => p.hitMesh),
        false,
      );
      if (pondHits.length > 0) {
        const clickedPond = pondHits[0].object.userData.entity as FishPond;
        this.setSelectedFishPond(clickedPond);
        this.audio.playSelect();
        this.emitInspector();
        this.openFishPondModal(clickedPond.id);
        return;
      }
    }

    // 2. Check All FarmPlots (Unlocked selects plot; Locked opens single-plot Land Planning)
    const plotHits = this.raycaster.intersectObjects(
      this.plots.map((p) => p.hitMesh),
      false,
    );
    if (plotHits.length > 0) {
      const clickedPlot = plotHits[0].object.userData.entity as FarmPlot;
      this.setSelectedPlot(clickedPlot);
      this.audio.playSelect();
      this.emitInspector();
      if (clickedPlot.locked) {
        this.openPlannedPlotModal(clickedPlot.id);
      } else {
        this.callbacks.onCloseShops();
      }
      return;
    }

    // 3. Check Livestock Pens directly
    const penHits = this.raycaster.intersectObjects(
      this.pens.map((p) => p.hitMesh),
      false,
    );
    if (penHits.length > 0) {
      const clickedPen = penHits[0].object.userData.entity as LivestockPen;
      this.setSelectedPen(clickedPen);
      this.callbacks.onCloseShops();
      this.audio.playSelect();
      this.emitInspector();
      return;
    }

    // 3b. Check Processing Plants directly
    const procHits = this.raycaster.intersectObjects(
      this.processors.map((p) => p.hitMesh),
      false,
    );
    if (procHits.length > 0) {
      const clickedProc = procHits[0].object.userData.entity as ProcessingPlant;
      clickedProc.triggerPulse();
      this.setSelectedProcessor(clickedProc);
      this.callbacks.onCloseShops();
      this.audio.playSelect();
      this.emitInspector();
      return;
    }

    // 3c. Check Trucks directly (click Truck to open Cargo Loading / Dispatch panel)
    const trucks = this.vehicles.filter((v): v is Truck => v.type === 'truck');
    if (trucks.length > 0) {
      const truckHits = this.raycaster.intersectObjects(
        trucks.map((t) => t.hitMesh),
        false,
      );
      if (truckHits.length > 0) {
        const clickedTruck = truckHits[0].object.userData.entity as Truck;
        this.selectTruckById(clickedTruck.id);
        this.setSelectedPlot(null);
        this.setSelectedPen(null);
        this.setSelectedProcessor(null);
        this.setSelectedFishPond(null);
        this.audio.playSelect();
        this.emitExpansion();
        this.openShop('truck_loading');
        return;
      }
    }

    // 3c2. Check Motorbikes directly (click Motorbike to send Boss to ride it)
    const motorbikes = this.vehicles.filter((v): v is Motorbike => v instanceof Motorbike);
    if (motorbikes.length > 0) {
      const bikeHits = this.raycaster.intersectObjects(
        motorbikes.map((m) => m.hitMesh),
        false,
      );
      if (bikeHits.length > 0) {
        const clickedBike = bikeHits[0].object.userData.entity as Motorbike;
        this.setSelectedPlot(null);
        this.setSelectedPen(null);
        this.setSelectedProcessor(null);
        this.setSelectedFishPond(null);
        this.setSelection([this.boss]);
        this.boss.commandInteractMotorbike(clickedBike, this);
        this.spawnGroundMarker(clickedBike.group.position, 0x14b8a6);
        this.audio.playSelect();
        this.emitSelection();
        return;
      }
    }

    // 3d. Check Fish Boat directly (click to inspect / open Fish Pond & Waterway Logistics panel)
    const boatHits = this.raycaster.intersectObject(this.fishBoat.hitMesh, false);
    if (boatHits.length > 0) {
      this.setSelectedPlot(null);
      this.setSelectedPen(null);
      this.setSelectedProcessor(null);
      this.setSelectedFishPond(null);
      this.selectedFishBoat = true;
      this.fishBoat.setSelected(true);
      this.audio.playSelect();
      this.focusFishBoat();
      this.emitFishBoat();
      this.openShop('seafood_plant');
      return;
    }

    // 4. Check Buildings directly (click to open Barn, Market, Labor, Agri, Vet, Bank, Transport, Supermarket UI)
    const buildingHits = this.raycaster.intersectObjects(
      this.buildings.map((b) => b.hitMesh),
      false,
    );
    if (buildingHits.length > 0) {
      const clickedBuilding = buildingHits[0].object.userData.entity as Building;
      clickedBuilding.triggerPulse();
      this.setSelectedPlot(null);
      this.setSelectedPen(null);
      this.setSelectedProcessor(null);
      this.setSelectedFishPond(null);
      this.selectedFishBoat = false;
      this.fishBoat.setSelected(false);
      this.audio.playSelect();
      if (
        clickedBuilding.type === 'barn' ||
        clickedBuilding.type === 'canteen' ||
        clickedBuilding.type === 'office' ||
        clickedBuilding.type === 'market' ||
        clickedBuilding.type === 'labor_center' ||
        clickedBuilding.type === 'agri_center' ||
        clickedBuilding.type === 'vet_center' ||
        clickedBuilding.type === 'bank' ||
        clickedBuilding.type === 'tax_office' ||
        clickedBuilding.type === 'transport_company' ||
        clickedBuilding.type === 'supermarket' ||
        clickedBuilding.type === 'seafood_plant' ||
        clickedBuilding.type === 'cold_storage' ||
        clickedBuilding.type === 'research_lab'
      ) {
        this.openShop(clickedBuilding.type);
      }
      return;
    }

    // 5. Empty ground -> deselect
    this.setSelectedPlot(null);
    this.setSelectedPen(null);
    this.setSelectedProcessor(null);
    this.setSelectedFishPond(null);
    this.selectedFishBoat = false;
    this.fishBoat.setSelected(false);
    this.setSelection([]);
    this.callbacks.onCloseShops();
  }

  private handleMarqueeSelect(x1: number, y1: number, x2: number, y2: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const minX = Math.min(x1, x2) - rect.left;
    const maxX = Math.max(x1, x2) - rect.left;
    const minY = Math.min(y1, y2) - rect.top;
    const maxY = Math.max(y1, y2) - rect.top;

    this.setSelectedPlot(null);
    this.setSelectedPen(null);
    this.setSelectedProcessor(null);
    const farmersInside: Farmer[] = [];
    for (const farmer of this.farmers) {
      const screen = this.projectToScreen(farmer.getPosition().clone().add(new THREE.Vector3(0, 1.0, 0)));
      if (screen.x >= minX && screen.x <= maxX && screen.y >= minY && screen.y <= maxY) {
        farmersInside.push(farmer);
      }
    }

    if (farmersInside.length > 0) {
      this.setSelection(farmersInside);
      this.audio.playSelect();
      return;
    }

    const bossScreen = this.projectToScreen(this.boss.getPosition().clone().add(new THREE.Vector3(0, 1.0, 0)));
    if (
      bossScreen.x >= minX &&
      bossScreen.x <= maxX &&
      bossScreen.y >= minY &&
      bossScreen.y <= maxY
    ) {
      this.setSelection([this.boss]);
      this.audio.playSelect();
    } else {
      this.setSelection([]);
    }
  }

  private handleTouchTap(clientX: number, clientY: number): void {
    if (this.selectedUnits.length > 0) {
      this.updateNdcFromEvent(clientX, clientY);
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);

      // Tapping directly on another Stickman unit switches selection cleanly instead of moving on spot
      const selectableUnits = this.units.filter((u) => u.role !== 'vet');
      const unitHits = this.raycaster.intersectObjects(
        selectableUnits.map((u) => u.hitMesh),
        false,
      );
      if (unitHits.length > 0) {
        const clickedUnit = unitHits[0].object.userData.entity as Unit;
        this.setSelectedPlot(null);
        this.setSelectedPen(null);
        this.setSelectedProcessor(null);
        this.setSelectedFishPond(null);
        this.setSelection([clickedUnit]);
        if (clickedUnit instanceof Farmer && clickedUnit.profession === 'accountant') {
          this.callbacks.onOpenHrDashboard?.();
        }
        this.audio.playSelect();
        return;
      }

      // Context-sensitive tap command on plot, pen, pond, processor, vehicle, building, or ground
      this.executeUnitCommandAt(clientX, clientY);
      return;
    }

    this.handleLeftClick(clientX, clientY, false);
  }

  private handleRightClick(e: PointerEvent): void {
    this.executeUnitCommandAt(e.clientX, e.clientY);
  }

  private executeUnitCommandAt(clientX: number, clientY: number): void {
    if (this.selectedUnits.length === 0) return;

    const eatingFarmer = this.selectedUnits.find(
      (unit): unit is Farmer => unit instanceof Farmer && unit.isBusyEating,
    );
    if (eatingFarmer) {
      const now = performance.now();
      const lastToastAt = this.eatingCommandToastAt.get(eatingFarmer.id) ?? -Infinity;
      if (now - lastToastAt >= 2000) {
        this.eatingCommandToastAt.set(eatingFarmer.id, now);
        this.audio.playWarn();
        this.spawnFloatingText(
          eatingFarmer.getHeadWorldPosition(),
          'Nhân viên đang ăn cơm, không thể điều động!',
          'warn',
        );
      }
      return;
    }

    this.updateNdcFromEvent(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    // 1. Vehicles
    if (this.vehicles.length > 0) {
      const vehicleHits = this.raycaster.intersectObjects(
        this.vehicles.map((v) => v.hitMesh),
        false,
      );
      if (vehicleHits.length > 0) {
        const vehicle = vehicleHits[0].object.userData.entity as Vehicle;
        const bossSelected = this.selectedUnits.find((u) => u.role === 'boss') as Boss | undefined;
        const selectedFarmers = this.selectedUnits.filter((u): u is Farmer => u.role === 'farmer');
        if (bossSelected && vehicle instanceof Motorbike && selectedFarmers.length === 0) {
          bossSelected.commandInteractMotorbike(vehicle, this);
          this.spawnGroundMarker(vehicle.group.position, 0x14b8a6);
          this.audio.playCommand();
          this.emitSelection();
          return;
        }
        if (selectedFarmers.length > 0) {
          const worker = selectedFarmers[0];
          if (worker.isOnStrike) {
            this.audio.playWarn();
            this.spawnFloatingText(worker.getHeadWorldPosition(), 'Đang đình công!', 'warn');
            return;
          }
          if (
            vehicle instanceof Truck &&
            worker.profession === 'porter' &&
            vehicle.isAtLoadingBay() &&
            vehicle.hasPendingLoadOrder() &&
            vehicle.canLoad()
          ) {
            worker.commandLoadTruckCrate(vehicle, this);
          } else {
            worker.commandBoardVehicle(vehicle, this);
          }
          this.spawnGroundMarker(vehicle.group.position, 0x38bdf8);
          this.audio.playCommand();
          this.emitSelection();
          this.emitInspector();
          return;
        }
      }
    }

    // 2. Buildings
    const buildingHits = this.raycaster.intersectObjects(
      this.buildings.map((b) => b.hitMesh),
      false,
    );
    if (buildingHits.length > 0) {
      const building = buildingHits[0].object.userData.entity as Building;
      const bossSelected = this.selectedUnits.find((u) => u.role === 'boss') as Boss | undefined;
      const selectedFarmers = this.selectedUnits.filter((u): u is Farmer => u.role === 'farmer');

      if (bossSelected) bossSelected.commandInteractBuilding(building, this);
      if (selectedFarmers.length > 0) {
        selectedFarmers.forEach((f) => {
          if (!f.isOnStrike) f.commandInteractBuilding(building, this);
        });
      }

      this.spawnGroundMarker(building.interactPoint, 0xfacc15);
      this.audio.playCommand();
      this.emitInspector();
      return;
    }

    // 3. Water Pond
    const pondHits = this.raycaster.intersectObject(this.waterPond.hitMesh, false);
    if (pondHits.length > 0) {
      this.selectedUnits.forEach((u) => {
        if (u instanceof Farmer && !u.isOnStrike) u.commandGoToGround(this.waterPond.interactPoint, this);
        else if (u instanceof Boss) u.commandGoToGround(this.waterPond.interactPoint);
      });
      this.spawnGroundMarker(this.waterPond.interactPoint, 0x38bdf8);
      this.audio.playCommand();
      return;
    }

    // 3b. West Livestock Planning Lots
    const emptyLots = this.livestockLots.filter((l) => !l.pen);
    if (emptyLots.length > 0) {
      const lotHits = this.raycaster.intersectObjects(
        emptyLots.map((l) => l.hitMesh),
        false,
      );
      if (lotHits.length > 0) {
        const lot = lotHits[0].object.userData.entity as LivestockLot;
        const bossSelected = this.selectedUnits.find((u) => u.role === 'boss') as Boss | undefined;
        if (bossSelected) {
          bossSelected.commandInteractLivestockLot(lot, this);
          this.spawnGroundMarker(lot.interactPoint, 0xfacc15);
          this.audio.playCommand();
          return;
        }
        this.audio.playWarn();
        this.spawnFloatingText(
          lot.center.clone().add(new THREE.Vector3(0, 2.5, 0)),
          'Hãy đưa Ông Chủ tới bảng hiệu để thuê/mua hoặc xây chuồng!',
          'warn',
        );
        return;
      }
    }

    // 3c. South Aquaculture Fish Ponds
    if (this.fishPonds.length > 0) {
      const pondHits = this.raycaster.intersectObjects(
        this.fishPonds.map((p) => p.hitMesh),
        false,
      );
      if (pondHits.length > 0) {
        const pond = pondHits[0].object.userData.entity as FishPond;
        const selectedFarmers = this.selectedUnits.filter((u): u is Farmer => u.role === 'farmer');
        if (selectedFarmers.length > 0 && pond.isDug && !pond.progressionLocked) {
          const f = selectedFarmers[0];
          if (f.isOnStrike) {
            this.audio.playWarn();
            this.spawnFloatingText(f.getHeadWorldPosition(), 'Đang đình công!', 'warn');
            return;
          }
          if (f.commandFishPond(pond, this)) {
            this.spawnGroundMarker(pond.interactPoint, 0x38bdf8);
            this.audio.playCommand();
            this.emitInspector();
          }
          return;
        }

        const bossSelected = this.selectedUnits.find((u) => u.role === 'boss') as Boss | undefined;
        if (bossSelected) {
          bossSelected.commandInteractFishPond(pond, this);
          this.spawnGroundMarker(pond.interactPoint, 0x38bdf8);
          this.audio.playCommand();
          return;
        }
      }
    }

    // 4. FarmPlots (Unlocked: farmer/boss commands; Locked: Boss inspects planned plot)
    const plotHits = this.raycaster.intersectObjects(
      this.plots.map((p) => p.hitMesh),
      false,
    );
    if (plotHits.length > 0) {
      const clickedPlot = plotHits[0].object.userData.entity as FarmPlot;
      if (clickedPlot.locked) {
        const bossSelected = this.selectedUnits.find((u) => u.role === 'boss') as Boss | undefined;
        if (bossSelected) {
          bossSelected.commandInteractPlannedPlot(clickedPlot, this);
          this.spawnGroundMarker(clickedPlot.position, 0xfacc15);
          this.audio.playCommand();
        } else {
          this.openPlannedPlotModal(clickedPlot.id);
        }
        return;
      }

      const selectedFarmers = this.selectedUnits.filter((u): u is Farmer => u.role === 'farmer');

      if (selectedFarmers.length > 0) {
        const f = selectedFarmers[0];
        if (f.isOnStrike) {
          this.audio.playWarn();
          this.spawnFloatingText(f.getHeadWorldPosition(), 'Đang đình công!', 'warn');
          return;
        }
        f.commandPlot(clickedPlot, this);
        this.spawnGroundMarker(clickedPlot.position, 0x4ade80);
        this.audio.playCommand();
        this.emitInspector();
        return;
      }

      const bossSelected = this.selectedUnits.find((u) => u.role === 'boss') as Boss | undefined;
      if (bossSelected) {
        bossSelected.commandGoToGround(clickedPlot.position);
        this.setSelectedPlot(clickedPlot);
        this.spawnGroundMarker(clickedPlot.position, 0x60a5fa);
        this.audio.playCommand();
        this.emitInspector();
        return;
      }
    }

    // 5. Livestock Pens
    const penHits = this.raycaster.intersectObjects(
      this.pens.map((p) => p.hitMesh),
      false,
    );
    if (penHits.length > 0) {
      const clickedPen = penHits[0].object.userData.entity as LivestockPen;
      const selectedFarmers = this.selectedUnits.filter((u): u is Farmer => u.role === 'farmer');

      if (selectedFarmers.length > 0) {
        const f = selectedFarmers[0];
        if (f.isOnStrike) {
          this.audio.playWarn();
          this.spawnFloatingText(f.getHeadWorldPosition(), 'Đang đình công!', 'warn');
          return;
        }
        if (clickedPen.progressionLocked) {
          this.audio.playWarn();
          this.spawnFloatingText(
            clickedPen.position.clone().add(new THREE.Vector3(0, 3.0, 0)),
            `${clickedPen.label} mở khóa ở Trang trại Lv.${clickedPen.requiredFarmLevel}!`,
            'warn',
          );
          return;
        }
        f.commandPen(clickedPen, this);
        this.spawnGroundMarker(clickedPen.gatePoint, 0x4ade80);
        this.audio.playCommand();
        this.emitInspector();
        return;
      }

      const bossSelected = this.selectedUnits.find((u) => u.role === 'boss') as Boss | undefined;
      if (bossSelected) {
        bossSelected.commandGoToGround(clickedPen.gatePoint);
        this.setSelectedPen(clickedPen);
        this.spawnGroundMarker(clickedPen.gatePoint, 0x60a5fa);
        this.audio.playCommand();
        this.emitInspector();
        return;
      }
    }

    // 5b. Processing Plants (Cối Xay Gió & Xưởng Thực Phẩm)
    const procHits = this.raycaster.intersectObjects(
      this.processors.map((p) => p.hitMesh),
      false,
    );
    if (procHits.length > 0) {
      const clickedProc = procHits[0].object.userData.entity as ProcessingPlant;
      const selectedFarmers = this.selectedUnits.filter((u): u is Farmer => u.role === 'farmer');

      if (selectedFarmers.length > 0) {
        const chosen =
          selectedFarmers.find((u) => u.profession === 'worker') ?? selectedFarmers[0];
        if (chosen.isOnStrike) {
          this.audio.playWarn();
          this.spawnFloatingText(chosen.getHeadWorldPosition(), 'Đang đình công!', 'warn');
          return;
        }
        if (this.assignProcessorTask(clickedProc.id, chosen.id)) {
          this.spawnGroundMarker(clickedProc.interactPoint, 0xfacc15);
        }
        return;
      }

      const bossSelected = this.selectedUnits.find((u) => u.role === 'boss') as Boss | undefined;
      if (bossSelected) {
        bossSelected.commandGoToGround(clickedProc.interactPoint);
        this.setSelectedProcessor(clickedProc);
        this.spawnGroundMarker(clickedProc.interactPoint, 0x60a5fa);
        this.audio.playCommand();
        this.emitInspector();
        return;
      }
    }

    // 6. Ground click -> A* path move in formation
    const groundPoint = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, groundPoint)) {
      groundPoint.x = THREE.MathUtils.clamp(groundPoint.x, -60, 118);
      groundPoint.z = THREE.MathUtils.clamp(groundPoint.z, -44, 52);

      const count = this.selectedUnits.length;
      const cols = Math.ceil(Math.sqrt(count));
      this.selectedUnits.forEach((unit, idx) => {
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        const offset = new THREE.Vector3(
          (col - (cols - 1) / 2) * 1.35,
          0,
          (row - (Math.ceil(count / cols) - 1) / 2) * 1.35,
        );
        const dest = groundPoint.clone().add(offset);
        if (unit instanceof Farmer) {
          if (!unit.isOnStrike) unit.commandGoToGround(dest, this);
        } else if (unit instanceof Boss) {
          unit.commandGoToGround(dest);
        }
      });

      this.spawnGroundMarker(groundPoint, 0x22c55e);
      this.audio.playCommand();
      this.emitInspector();
    }
  }

  private clampCameraTarget(): void {
    this.camTargetDesired.x = THREE.MathUtils.clamp(this.camTargetDesired.x, -58, 116);
    this.camTargetDesired.z = THREE.MathUtils.clamp(this.camTargetDesired.z, -42, 50);
  }

  private applyCameraTransform(): void {
    const horizDist = this.camDist * Math.cos(this.camPitch);
    const vertDist = this.camDist * Math.sin(this.camPitch);
    this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * horizDist,
      vertDist,
      this.camTarget.z + Math.cos(this.camYaw) * horizDist,
    );
    this.camera.lookAt(this.camTarget);
  }

  private updateCamera(delta: number): void {
    let forwardInput = 0;
    let rightInput = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forwardInput += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forwardInput -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) rightInput += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) rightInput -= 1;

    if (forwardInput !== 0 || rightInput !== 0) {
      this.camera.getWorldDirection(_camForward);
      _camForward.y = 0;
      _camForward.normalize();
      _camRight.crossVectors(_camForward, THREE.Object3D.DEFAULT_UP).normalize();

      const panSpeed = 24 * delta;
      _panDelta
        .set(0, 0, 0)
        .addScaledVector(_camForward, forwardInput)
        .addScaledVector(_camRight, rightInput)
        .normalize()
        .multiplyScalar(panSpeed);

      this.camTargetDesired.add(_panDelta);
      this.clampCameraTarget();
    }

    this.camTarget.x = THREE.MathUtils.damp(this.camTarget.x, this.camTargetDesired.x, 10, delta);
    this.camTarget.z = THREE.MathUtils.damp(this.camTarget.z, this.camTargetDesired.z, 10, delta);
    this.camYaw = THREE.MathUtils.damp(this.camYaw, this.camYawDesired, 12, delta);
    this.camPitch = THREE.MathUtils.damp(this.camPitch, this.camPitchDesired, 12, delta);
    this.camDist = THREE.MathUtils.damp(this.camDist, this.camDistDesired, 12, delta);

    this.applyCameraTransform();
  }

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
  };

  private onWebGLContextLost = (e: Event) => {
    e.preventDefault();
    this.onContextLost(true);
  };

  private onWebGLContextRestored = () => {
    this.onContextLost(false);
  };

  private onBeforeUnload = () => {
    if (!this.skipSaveOnUnload) {
      this.saveGame();
    }
  };

  private bindEvents(): void {
    const canvas = this.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('beforeunload', this.onBeforeUnload);
    canvas.addEventListener('contextmenu', this.onContextMenu);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerUp);
    canvas.addEventListener('wheel', this.onWheel, { passive: false });
    canvas.addEventListener('webglcontextlost', this.onWebGLContextLost);
    canvas.addEventListener('webglcontextrestored', this.onWebGLContextRestored);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;

      const rawDelta = Math.min(this.clock.getDelta(), 0.05);
      const simDelta = rawDelta * this.timeScale;

      this.updateCamera(rawDelta);
      this.updateWeatherAndSeasonVisuals(rawDelta);
      this.waterPond.update(rawDelta);
      this.restArea.update(rawDelta);
      this.fishRestArea.update(rawDelta);

      // Day/Hour Clock & End-of-Day Payroll
      this.dayElapsed += simDelta;
      while (this.dayElapsed >= DAY_DURATION) {
        this.dayElapsed -= DAY_DURATION;
        this.processEndOfDayPayroll();
      }

      // Active Research Lab Timer
      if (this.hasResearchLab && this.activeResearchId) {
        this.researchTimer -= simDelta;
        if (this.researchTimer <= 0) {
          const completedId = this.activeResearchId;
          const cfg = TECH_TREE_CONFIG[completedId];
          this.unlockedTechs.add(completedId);
          this.activeResearchId = null;
          this.researchTimer = 0;
          if (completedId === 'mech_sprinkler') {
            for (const plot of this.plots) {
              if (plot.state === 'growing' && plot.needsWater) {
                plot.waterCrop();
              }
            }
          }
          this.syncResearchLabVisuals();
          this.researchLab.triggerPulse();
          this.audio.playCoin();
          this.spawnFloatingText(
            this.researchLab.group.position.clone().add(new THREE.Vector3(0, 4.8, 0)),
            `🎓 Hoàn thành công nghệ: ${cfg.name}!`,
            'gold',
          );
          this.skipSaveOnUnload = false;
          this.emitResources();
          this.emitExpansion();
          this.emitFinance();
        } else {
          this.syncResearchLabVisuals();
        }
      }

      if (this.sprinklerGroup?.visible) {
        for (let i = 0; i < this.sprinklerHeads.length; i++) {
          this.sprinklerHeads[i].rotation.y += simDelta * (i % 2 === 0 ? 4.2 : -4.2);
        }
      }

      const seasonMeta = SEASON_META[this.currentSeason];
      const cropGrowthMult = this.getEffectiveCropGrowthMultiplier();
      const autoSprinkler = this.isAutoSprinklerUnlocked();
      const diseaseMult = this.getEffectiveDiseaseRateMultiplier();
      for (const plot of this.plots) {
        plot.update(simDelta, cropGrowthMult, seasonMeta.waterDemandMultiplier, autoSprinkler);
      }
      for (const pond of this.fishPonds) {
        pond.update(simDelta, diseaseMult);
      }
      const vetUnlocked = this.getFarmLevel() >= 3;
      for (const pen of this.pens) {
        pen.update(simDelta, vetUnlocked, diseaseMult);
      }
      for (const proc of this.processors) {
        const activeCount =
          proc.assignedWorkerIds.length > 0
            ? Math.max(1, this.getActiveOperatingWorkersCount(proc.id))
            : 0;
        proc.update(
          simDelta,
          rawDelta,
          this.isOnStrike,
          activeCount,
          this.getProcessorWorkerLevelFactor(proc),
        );
      }
      for (const b of this.buildings) {
        b.update(rawDelta);
      }
      this.serviceTruck.update(
        simDelta,
        this.navGrid,
        (order) => this.deliverServiceTruckCargo(order),
        seasonMeta.vehicleSpeedMultiplier,
      );
      if (this.isFishBoatAvailable()) {
        this.fishBoat.update(simDelta, rawDelta, this, seasonMeta.vehicleSpeedMultiplier);
      }
      this.updateTruckLogisticsLoop(simDelta);
      this.boss.update(simDelta, seasonMeta.vehicleSpeedMultiplier);
      this.veterinarian.updateWithWorld(simDelta, this);
      for (const farmer of this.farmers) {
        farmer.updateWithWorld(simDelta, this);
      }
      for (const leaving of [...this.leavingFarmers]) {
        leaving.updateWithWorld(simDelta, this);
      }

      for (let i = this.markers.length - 1; i >= 0; i--) {
        const m = this.markers[i];
        m.age += rawDelta;
        const t = m.age / 0.55;
        if (t >= 1) {
          this.scene.remove(m.mesh);
          m.mesh.geometry.dispose();
          (m.mesh.material as THREE.Material).dispose();
          this.markers.splice(i, 1);
        } else {
          const s = 1 + t * 1.4;
          m.mesh.scale.set(s, s, 1);
          (m.mesh.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - t);
        }
      }

      this.resourceSyncTimer += rawDelta;
      if (this.resourceSyncTimer >= 0.5) {
        this.resourceSyncTimer = 0;
        this.emitResources();
        this.emitFishBoat();
      }

      this.inspectorSyncTimer += rawDelta;
      if (this.inspectorSyncTimer >= 0.3) {
        this.inspectorSyncTimer = 0;
        this.emitInspector();
      }

      this.truckLoadDispatchTimer += rawDelta;
      if (this.truckLoadDispatchTimer >= 1.2) {
        this.truckLoadDispatchTimer = 0;
        this.dispatchPendingTruckLoads();
      }

      this.autoSaveTimer += rawDelta;
      if (this.autoSaveTimer >= 5.0) {
        this.autoSaveTimer = 0;
        this.saveGame();
      }

      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.clearTouchLongPressTimer();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    const canvas = this.renderer.domElement;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('beforeunload', this.onBeforeUnload);
    canvas.removeEventListener('contextmenu', this.onContextMenu);
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('pointermove', this.onPointerMove);
    canvas.removeEventListener('pointerup', this.onPointerUp);
    canvas.removeEventListener('pointercancel', this.onPointerUp);
    canvas.removeEventListener('wheel', this.onWheel);
    canvas.removeEventListener('webglcontextlost', this.onWebGLContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onWebGLContextRestored);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });

    this.envRT.dispose();
    this.pmremGenerator.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
