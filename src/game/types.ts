import * as THREE from 'three';
import type {
  MarketPriceSnapshotItem,
  SavedMarketEconomyState,
  SeasonType,
  WeatherType,
} from './MarketEconomy';

export type CropType = 'wheat' | 'corn' | 'carrot' | 'tomato' | 'potato';
export type PenType = 'chicken_coop' | 'cow_barn';
export type PenLevel = 1 | 2 | 3 | 4;
export type FishSpecies = 'pangasius' | 'carp';
export type ProcessingLineType = 'windmill' | 'bakery' | 'cheese_factory';
export type ProcessingRecipeId = 'flour' | 'bread' | 'cheese';
export type ProfessionType =
  | 'farmer'
  | 'worker'
  | 'porter'
  | 'driver'
  | 'accountant'
  | 'manager'
  | 'buyer'
  | 'retail_sales'
  | 'wholesale_sales'
  | 'fish_manager';
export type ManagerZone = 'crops' | 'livestock' | 'aquaculture_factory';
export const MANAGER_ZONE_ORDER: ManagerZone[] = ['crops', 'livestock', 'aquaculture_factory'];
export const MANAGER_ZONE_LABELS: Record<ManagerZone, string> = {
  crops: 'Khu Trồng trọt',
  livestock: 'Khu Chăn nuôi',
  aquaculture_factory: 'Khu Ao cá & Xưởng',
};
export const MANAGER_MAX_COUNT = 3;
export const BUYER_MAX_COUNT = 1;
export const RETAIL_SALES_MAX_COUNT = 2;
export const WHOLESALE_SALES_MAX_COUNT = 2;
export const SALES_MAX_COUNT = 4;
export const FISH_MANAGER_MAX_COUNT = 1;
export const SALES_LEVEL_THRESHOLDS = [0, 1500, 4500, 10000, 20000] as const;
export const SALES_COMMISSION_RATE = 0.02;

export const FARMER_KPI_EXP_STEP = 100;
export const FARMER_KPI_BONUS_GOLD = 10;
export const MANAGER_KPI_FARM_EXP_STEP = 1000;
export const MANAGER_KPI_BONUS_GOLD = 100;
export const DRIVER_KPI_TRIPS_STEP = 10;
export const DRIVER_KPI_BONUS_GOLD = 50;
export const BUYER_WHOLESALE_DISCOUNT = 0.2;
export function getWholesalePrice(price: number): number {
  return Math.round(price * (1 - BUYER_WHOLESALE_DISCOUNT));
}
export function getBuyerDiscountRate(level: number): number {
  return Math.min(
    1,
    BUYER_WHOLESALE_DISCOUNT + Math.max(0, Math.floor(level) - 1) * 0.02,
  );
}
export function getBuyerProcurementPrice(price: number, level: number): number {
  const discount = getBuyerDiscountRate(level);
  return Math.round(price * (1 - discount));
}
export const MAX_TRUCKS = 5;
export const DRIVER_MAX_CONSECUTIVE_TRIPS = 3;
export const DRIVER_CANTEEN_EAT_DURATION = 30;

export function isSalesProfession(
  profession?: ProfessionType | null,
): profession is 'retail_sales' | 'wholesale_sales' {
  return profession === 'retail_sales' || profession === 'wholesale_sales';
}

export function getSalesLevel(totalRevenue: number): 1 | 2 | 3 | 4 | 5 {
  if (totalRevenue >= SALES_LEVEL_THRESHOLDS[4]) return 5;
  if (totalRevenue >= SALES_LEVEL_THRESHOLDS[3]) return 4;
  if (totalRevenue >= SALES_LEVEL_THRESHOLDS[2]) return 3;
  if (totalRevenue >= SALES_LEVEL_THRESHOLDS[1]) return 2;
  return 1;
}

export function getSalesNegotiationBonus(level: number): number {
  return level >= 5 ? 0.2 : level === 4 ? 0.15 : level === 3 ? 0.1 : level === 2 ? 0.05 : 0;
}
export type BuildingType =
  | 'barn'
  | 'cold_storage'
  | 'office'
  | 'canteen'
  | 'fish_warehouse'
  | 'market'
  | 'labor_center'
  | 'agri_center'
  | 'vet_center'
  | 'bank'
  | 'tax_office'
  | 'transport_company'
  | 'supermarket'
  | 'residential_area'
  | 'fine_dining'
  | 'grand_hotel'
  | 'seafood_plant'
  | 'research_lab';
export type PlotState = 'UNPLOWED' | 'PLOWED' | 'growing' | 'ripe';
export type VehicleType = 'wheelbarrow' | 'tiller' | 'tractor' | 'motorbike' | 'truck';
export const MAX_MOTORBIKES = 6;
export const MOTORBIKE_SPEED = 6.2;
export const MOTORBIKE_AUTO_DISTANCE_THRESHOLD = 18;
export type LandExpansionStatus = 'locked' | 'rented' | 'owned';
export type MarketSellItemKey =
  | 'wheat'
  | 'corn'
  | 'carrot'
  | 'tomato'
  | 'potato'
  | 'eggs'
  | 'milk'
  | 'straw'
  | 'freshGrass'
  | 'chickenFeed'
  | 'fishFeed'
  | 'specialFishFeed'
  | 'flour'
  | 'bread'
  | 'cheese'
  | 'pangasius'
  | 'carp';

export type TruckCargoKey =
  | 'wheat'
  | 'corn'
  | 'carrot'
  | 'tomato'
  | 'potato'
  | 'eggs'
  | 'milk'
  | 'flour'
  | 'bread'
  | 'cheese'
  | 'pangasius'
  | 'carp';

export const TRUCK_CARGO_ITEMS: Array<{
  key: TruckCargoKey;
  label: string;
  unit: string;
  marketPrice: number;
  supermarketPrice: number;
}> = [
  { key: 'wheat', label: 'Lúa mì', unit: 'bó', marketPrice: 15, supermarketPrice: Math.round(15 * 1.3) },
  { key: 'corn', label: 'Ngô', unit: 'bắp', marketPrice: 45, supermarketPrice: Math.round(45 * 1.3) },
  { key: 'carrot', label: 'Cà rốt', unit: 'củ', marketPrice: 95, supermarketPrice: Math.round(95 * 1.3) },
  { key: 'tomato', label: 'Cà chua', unit: 'quả', marketPrice: 180, supermarketPrice: Math.round(180 * 1.3) },
  { key: 'potato', label: 'Khoai tây', unit: 'củ', marketPrice: 300, supermarketPrice: Math.round(300 * 1.3) },
  { key: 'eggs', label: 'Trứng gà', unit: 'vỉ', marketPrice: 35, supermarketPrice: Math.round(35 * 1.3) },
  { key: 'milk', label: 'Sữa bò', unit: 'thùng', marketPrice: 90, supermarketPrice: Math.round(90 * 1.3) },
  { key: 'flour', label: 'Bột mì', unit: 'bao', marketPrice: 75, supermarketPrice: Math.round(75 * 1.3) },
  { key: 'bread', label: 'Bánh mì', unit: 'khay', marketPrice: 180, supermarketPrice: Math.round(180 * 1.3) },
  { key: 'cheese', label: 'Phô mai', unit: 'bánh', marketPrice: 320, supermarketPrice: Math.round(320 * 1.3) },
  { key: 'pangasius', label: 'Cá Tra', unit: 'con', marketPrice: 95, supermarketPrice: Math.round(95 * 1.3) },
  { key: 'carp', label: 'Cá Chép', unit: 'con', marketPrice: 140, supermarketPrice: Math.round(140 * 1.3) },
];

export type TruckTier = 'light' | 'medium' | 'heavy' | 'mega';
export const TRUCK_TIER_ORDER: TruckTier[] = ['light', 'medium', 'heavy', 'mega'];
export const TRUCK_TIER_CONFIG: Record<
  TruckTier,
  {
    tier: TruckTier;
    label: string;
    shortLabel: string;
    desc: string;
    capacity: number;
    rentDaily: number;
    buyPrice: number;
    defaultPaint: string;
  }
> = {
  light: {
    tier: 'light',
    label: 'Xe Tải Nhẹ',
    shortLabel: 'Tải Nhẹ (20)',
    desc: 'Thùng tiêu chuẩn · Vận chuyển linh hoạt',
    capacity: 20,
    rentDaily: 60,
    buyPrice: 1200,
    defaultPaint: '#ea580c',
  },
  medium: {
    tier: 'medium',
    label: 'Xe Tải Trung',
    shortLabel: 'Tải Trung (35)',
    desc: 'Thùng xe kéo dài · Sơn xanh dương',
    capacity: 35,
    rentDaily: 105,
    buyPrice: 2100,
    defaultPaint: '#2563eb',
  },
  heavy: {
    tier: 'heavy',
    label: 'Xe Tải Nặng',
    shortLabel: 'Tải Nặng (40)',
    desc: 'Xe container 6 bánh · Sơn đỏ đô',
    capacity: 40,
    rentDaily: 120,
    buyPrice: 2400,
    defaultPaint: '#991b1b',
  },
  mega: {
    tier: 'mega',
    label: 'Xe Đầu Kéo Thùng Đại',
    shortLabel: 'Siêu Tải (45)',
    desc: 'Đầu kéo container cỡ đại · Tải tối đa 45 kiện',
    capacity: 45,
    rentDaily: 135,
    buyPrice: 2700,
    defaultPaint: '#4338ca',
  },
};

export const TRUCK_PAINT_PALETTE: Array<{ name: string; hex: string }> = [
  { name: 'Xanh Dương', hex: '#2563eb' },
  { name: 'Đỏ Đô', hex: '#991b1b' },
  { name: 'Đỏ Tươi', hex: '#dc2626' },
  { name: 'Cam Năng Động', hex: '#ea580c' },
  { name: 'Xanh Ngọc', hex: '#0d9488' },
  { name: 'Trắng Sứ', hex: '#e2e8f0' },
  { name: 'Tím Than', hex: '#4338ca' },
];

export interface SupermarketContractRequirement {
  item: TruckCargoKey;
  required: number;
  delivered: number;
}

export interface SupermarketContract {
  id: string;
  code: string;
  title: string;
  requirements: SupermarketContractRequirement[];
  bonusGold: number;
  durationDays: number;
  daysRemaining: number;
  issuedDay: number;
  completed: boolean;
  acceptedBySales?: boolean;
  acceptedBySalesId?: string;
  isVip?: boolean;
  vipPriority?: boolean;
  isSeafood?: boolean;
  largeLotBonusRate?: number;
  deliveredValueGold?: number;
  targetArea?: 'supermarket' | 'fine_dining' | 'grand_hotel' | 'residential_area' | 'seafood_plant';
}

export const SEAFOOD_LARGE_LOT_BONUS = 0.15;
export const SEAFOOD_LARGE_LOT_MIN_QTY = 25;

export type ReserveLimits = Record<MarketSellItemKey, number>;

export interface InventoryAllocationConfig {
  processingMinWheat: number;
  processingMinEggs: number;
  processingMinMilk: number;
  scaleByRentedPlants: boolean;
  wholesaleSharePct: number;
  overstockThreshold: number;
  warehouseItemCapacity: number;
}

export const DEFAULT_INVENTORY_ALLOCATION_CONFIG: InventoryAllocationConfig = {
  processingMinWheat: 10,
  processingMinEggs: 6,
  processingMinMilk: 8,
  scaleByRentedPlants: false,
  wholesaleSharePct: 70,
  overstockThreshold: 50,
  warehouseItemCapacity: 65,
};

export interface ItemAllocationBreakdown {
  key: MarketSellItemKey;
  label: string;
  unit: string;
  streamNote: string;
  totalStock: number;
  processingReserve: number;
  contractReserved: number;
  wholesaleAvailable: number;
  retailAvailable: number;
  overstockUnlocked: number;
}

export const DEFAULT_RESERVE_LIMITS: ReserveLimits = {
  wheat: 15,
  corn: 15,
  carrot: 0,
  tomato: 0,
  potato: 0,
  straw: 20,
  freshGrass: 10,
  chickenFeed: 0,
  fishFeed: 10,
  specialFishFeed: 5,
  eggs: 0,
  milk: 0,
  flour: 0,
  bread: 0,
  cheese: 0,
  pangasius: 0,
  carp: 0,
};

export const RESERVE_LIMIT_ITEMS: Array<{
  key: MarketSellItemKey;
  label: string;
  unit: string;
  hint: string;
}> = [
  { key: 'wheat', label: 'Lúa mì', unit: 'bó', hint: 'Xay bột / Nuôi Gà' },
  { key: 'corn', label: 'Ngô', unit: 'bắp', hint: 'Thức ăn Gà' },
  { key: 'carrot', label: 'Cà rốt', unit: 'củ', hint: 'Nông sản' },
  { key: 'tomato', label: 'Cà chua', unit: 'quả', hint: 'Nông sản' },
  { key: 'potato', label: 'Khoai tây', unit: 'củ', hint: 'Nông sản' },
  { key: 'straw', label: 'Rơm rạ', unit: 'bó', hint: 'Thức ăn Bò' },
  { key: 'freshGrass', label: 'Cỏ tươi', unit: 'bó', hint: 'Thức ăn Bò (Đồng cỏ)' },
  { key: 'fishFeed', label: 'Cám nuôi cá', unit: 'bao', hint: 'Nuôi Ao Cá' },
  { key: 'specialFishFeed', label: 'Thức ăn cá chuyên biệt', unit: 'bao', hint: 'Nuôi Cá (+50% tốc độ)' },
  { key: 'eggs', label: 'Trứng gà', unit: 'vỉ', hint: 'Làm Bánh mì' },
  { key: 'milk', label: 'Sữa bò', unit: 'thùng', hint: 'Làm Phô mai' },
  { key: 'flour', label: 'Bột mì', unit: 'bao', hint: 'Làm Bánh mì' },
  { key: 'bread', label: 'Bánh mì', unit: 'khay', hint: 'Thành phẩm' },
  { key: 'cheese', label: 'Phô mai', unit: 'bánh', hint: 'Thành phẩm' },
  { key: 'pangasius', label: 'Cá Tra', unit: 'con', hint: 'Thủy sản' },
  { key: 'carp', label: 'Cá Chép', unit: 'con', hint: 'Thủy sản' },
];

export const DAY_DURATION = 420; // 1 game day = 7 minutes (420 seconds)
export const REST_DURATION = 60; // Post-harvest farmer rest duration = 1 minute (60 seconds)
export const VET_CHECKUP_INTERVAL = DAY_DURATION * 2; // Every 2 game days (840s)
export const VET_OVERDUE_LIMIT = DAY_DURATION; // 1 game day grace period (420s)
export const VET_BASE_FEE = 50;
export const ACCOUNTANT_DISCOUNT_RATE = 0.15; // 15% operating & payroll reduction
export const BANK_MAX_CREDIT = 1500;
export const BANK_BASE_INTEREST_RATE = 0.1; // 10% / game day
export const BANK_ACCOUNTANT_INTEREST_RATE = 0.07; // 7% / game day with Accountant
export const BANK_LOAN_TERM_DAYS = 3; // Maximum 3 game days per loan
export const BANK_LOAN_PACKAGES = [200, 500, 1000] as const;
export const STARTER_PLOT_COUNT = 4;
export const TOTAL_PLOT_SLOTS = 30;
export const PLOT_RENT_DAILY = 25;
export const PLOT_RENT_GROWTH_PER_LEVEL = 0.2;
export const PLOT_BUY_PRICE = 1250; // Base price, dynamic price is 50x current rent
export const LIVESTOCK_LOT_PRICE_GROWTH = 1.1;
export const AQUACULTURE_LOT_PRICE_GROWTH = 1.1;

export const PLANT_RENT_DAILY: Record<ProcessingLineType, number> = {
  windmill: 40,
  bakery: 65,
  cheese_factory: 80,
};

export const TOTAL_LIVESTOCK_LOTS = 10;
export const LIVESTOCK_LOT_RENT_DAILY = 45;
export const LIVESTOCK_LOT_BUY_PRICE = 2250;
export const PEN_BUILD_COST: Record<PenType, number> = {
  chicken_coop: 150,
  cow_barn: 300,
};
export const PEN_REQUIRED_FARM_LEVEL: Record<PenType, number> = {
  chicken_coop: 2,
  cow_barn: 3,
};
export const MAX_PEN_LEVEL: PenLevel = 4;
export const PEN_UPGRADE_CONFIG: Record<
  PenLevel,
  { maxAnimals: number; upgradeCost: number; label: string }
> = {
  1: { maxAnimals: 5, upgradeCost: 0, label: 'Cấp 1 (Cơ bản)' },
  2: { maxAnimals: 10, upgradeCost: 250, label: 'Cấp 2 (Mở rộng)' },
  3: { maxAnimals: 15, upgradeCost: 500, label: 'Cấp 3 (Quy mô lớn)' },
  4: { maxAnimals: 20, upgradeCost: 900, label: 'Cấp 4 (Tối đa)' },
};

export type PondStage =
  | 'needs_clean'
  | 'ready_to_stock'
  | 'waiting_for_stock'
  | 'growing'
  | 'diseased'
  | 'ready_to_harvest';
export type FishPondLevel = 1 | 2 | 3 | 4 | 5;
export const FISH_POND_REQUIRED_LEVEL = 6;
export const TOTAL_FISH_POND_LOTS = 10;
export const FISH_LOT_RENT_DAILY = 80;
export const FISH_LOT_BUY_PRICE = 4000;
export const FISH_BOAT_CAPACITY = 80;
export const FISH_BOAT_RENT_DAILY = 100;
export const FISH_BOAT_BUY_PRICE = 2000;
export const FISH_POND_DIG_COST = 400;
export const FISH_POND_MAX_LEVEL: FishPondLevel = 5;
export const FISH_POND_UPGRADE_CONFIG: Record<
  FishPondLevel,
  { maxFish: number; upgradeCost: number; label: string }
> = {
  1: { maxFish: 10, upgradeCost: 0, label: 'Cấp 1 (Cơ bản)' },
  2: { maxFish: 15, upgradeCost: 250, label: 'Cấp 2 (Mở rộng)' },
  3: { maxFish: 20, upgradeCost: 450, label: 'Cấp 3 (Bán công nghiệp)' },
  4: { maxFish: 25, upgradeCost: 750, label: 'Cấp 4 (Công nghiệp)' },
  5: { maxFish: 30, upgradeCost: 1100, label: 'Cấp 5 (Tối đa)' },
};
export function getMaxFishForPondLevel(level: number): number {
  const lv = Math.max(1, Math.min(FISH_POND_MAX_LEVEL, Math.floor(level))) as FishPondLevel;
  return FISH_POND_UPGRADE_CONFIG[lv].maxFish;
}
export const MAX_FISH_PER_POND = 10;
export const FISH_EXP_PER_FISH = 12;
export const FISH_FEED_INTERVAL = 60;
export const MAX_FISH_FEEDINGS = 4;

export const FISH_CONFIG: Record<
  FishSpecies,
  {
    label: string;
    fryCost: number;
    growDuration: number;
    marketPrice: number;
    supermarketPrice: number;
    seafoodPlantPrice: number;
    expPerFish: number;
  }
> = {
  pangasius: {
    label: 'Cá Tra',
    fryCost: 25,
    growDuration: 240,
    marketPrice: 95,
    supermarketPrice: Math.round(95 * 1.3),
    seafoodPlantPrice: 135,
    expPerFish: 12,
  },
  carp: {
    label: 'Cá Chép',
    fryCost: 40,
    growDuration: 240,
    marketPrice: 140,
    supermarketPrice: Math.round(140 * 1.3),
    seafoodPlantPrice: 195,
    expPerFish: 12,
  },
};

export const LAND_EXPANSION_RENT_DAILY = PLOT_RENT_DAILY;
export const LAND_EXPANSION_BUY_PRICE = PLOT_BUY_PRICE;
export const TAX_RATE = 0.1; // 10% on gross sales revenue (Market & Supermarket)
export const TAX_CYCLE_DAYS = 3; // Tax assessment finalized every 3 game days
export const TAX_ACCOUNTANT_DISCOUNT = 0.2; // Accountant reduces tax payable by 20%
export const TAX_LATE_PENALTY_DAILY = 0.05; // +5% penalty per day when overdue > 1 day
export const TAX_GRACE_DAYS = 1; // 1 game day grace window before late penalty applies

export interface BankLoanRecord {
  id: string;
  principal: number;
  accruedInterest: number;
  daysElapsed: number;
  createdDay: number;
}

export interface SeizedAssetInfo {
  kind: 'pen' | 'vehicle';
  targetId: string;
  label: string;
}

export interface BankSummary {
  creditLimit: number;
  principalDebt: number;
  accruedInterest: number;
  totalDebt: number;
  availableCredit: number;
  interestRate: number;
  hasAccountant: boolean;
  isDefaulted: boolean;
  maxTermDays: number;
  maxDaysOverdue: number;
  loans: BankLoanRecord[];
  seizedAsset: SeizedAssetInfo | null;
}

export interface ProcessingRecipeConfig {
  id: ProcessingRecipeId;
  line: ProcessingLineType;
  label: string;
  shortLabel: string;
  icon: string;
  duration: number;
  sellPrice: number;
  inputs: {
    wheat: number;
    flour: number;
    eggs: number;
    milk: number;
  };
  inputSummary: string;
}

export const PROCESSING_RECIPES: Record<ProcessingRecipeId, ProcessingRecipeConfig> = {
  flour: {
    id: 'flour',
    line: 'windmill',
    label: 'Bao Bột mì',
    shortLabel: 'Bột mì',
    icon: '🌾',
    duration: 30,
    sellPrice: 75,
    inputs: { wheat: 2, flour: 0, eggs: 0, milk: 0 },
    inputSummary: '2 Lúa mì',
  },
  bread: {
    id: 'bread',
    line: 'bakery',
    label: 'Khay Bánh mì nướng',
    shortLabel: 'Bánh mì',
    icon: '🍞',
    duration: 45,
    sellPrice: 180,
    inputs: { wheat: 0, flour: 1, eggs: 1, milk: 0 },
    inputSummary: '1 Bột mì + 1 Trứng',
  },
  cheese: {
    id: 'cheese',
    line: 'cheese_factory',
    label: 'Bánh Phô mai',
    shortLabel: 'Phô mai',
    icon: '🧀',
    duration: 60,
    sellPrice: 320,
    inputs: { wheat: 0, flour: 0, eggs: 0, milk: 2 },
    inputSummary: '2 Sữa bò',
  },
};

export const PROFESSION_CONFIG: Record<
  ProfessionType,
  {
    label: string;
    brokerageFee: number;
    dailyWage: number;
    hatDesc: string;
    roleDesc: string;
  }
> = {
  farmer: {
    label: 'Nông dân',
    brokerageFee: 30,
    dailyWage: 12,
    hatDesc: 'Nón lá vàng',
    roleDesc: 'Trồng trọt ô ruộng, chăm sóc Gà/Bò, đẩy xe & vận hành máy xới',
  },
  worker: {
    label: 'Công nhân xưởng',
    brokerageFee: 45,
    dailyWage: 18,
    hatDesc: 'Mũ bảo hộ cam',
    roleDesc: 'Vận hành chuyên biệt tại Cối Xay Gió, Xưởng Bánh Mì & Phô Mai (tối đa 5 người/xưởng)',
  },
  porter: {
    label: 'Công nhân khuân vác',
    brokerageFee: 35,
    dailyWage: 16,
    hatDesc: 'Áo gilê bảo hộ · Mũ vải',
    roleDesc: 'Bốc xếp từng kiện hàng từ Nhà Kho lên Xe Tải tại Bến 3 làn & hỗ trợ dỡ hàng vật tư khi xe tải dịch vụ về kho',
  },
  driver: {
    label: 'Tài xế xe tải',
    brokerageFee: 55,
    dailyWage: 22,
    hatDesc: 'Mũ lưỡi trai xanh',
    roleDesc: 'Vận chuyển nông sản ra Chợ Quê nhanh & lái Xe Tải / Máy cày',
  },
  accountant: {
    label: 'Kế toán',
    brokerageFee: 70,
    dailyWage: 28,
    hatDesc: 'Đeo kính · Áo vest xám',
    roleDesc: 'Giảm 15% chi phí vận hành; hiệu quả giảm quỹ lương tăng từ 15% đến 23% theo cấp, giảm lãi Ngân hàng 7%, mở Sổ Thu - Chi',
  },
  manager: {
    label: 'Quản lý trang trại',
    brokerageFee: 150,
    dailyWage: 35,
    hatDesc: 'Sơ mi trắng · Cà vạt · Sổ ghi chép',
    roleDesc: 'Tuần tra từng khu vực, tự mua bổ sung vật tư thiếu & gọi Thú y khi chuồng bệnh (Lv.2+) · Tối đa 3 người',
  },
  buyer: {
    label: 'Nhân viên thu mua',
    brokerageFee: 120,
    dailyWage: 30,
    hatDesc: 'Mũ lưỡi trai tím/vàng · Áo tím',
    roleDesc: 'Quét quy mô canh tác, chăn nuôi & thủy sản để lập định mức vật tư đủ 420 giây; kiểm tra công cụ thiếu và áp dụng giá sỉ (Lv.4+) · Tối đa 1 người',
  },
  retail_sales: {
    label: 'Nhân viên bán lẻ',
    brokerageFee: 55,
    dailyWage: 22,
    hatDesc: 'Áo xanh da trời · Tạp dề & Bảng giá',
    roleDesc: 'Theo dõi hạn mức Nhà Kho, tự bán hàng dư ra Chợ Quê & xử lý đơn nhu yếu phẩm Khu Dân Cư (Lv.3+) · Tối đa 2 người',
  },
  wholesale_sales: {
    label: 'Nhân viên bán sỉ',
    brokerageFee: 100,
    dailyWage: 30,
    hatDesc: 'Vest xanh đen · Cà vạt · Cặp hồ sơ',
    roleDesc: 'Đàm phán hợp đồng B2B/VIP & Thủy sản (Siêu Thị, Nhà Hàng, Khách Sạn 5 Sao, Nhà Máy Cá), điều phối Đội Xe Tải & Tàu Cá (Lv.4+) · Tối đa 2 người',
  },
  fish_manager: {
    label: 'Quản Lý Vùng Nuôi Cá',
    brokerageFee: 160,
    dailyWage: 36,
    hatDesc: 'Mũ tai bèo / bảo hộ xanh biển',
    roleDesc: 'Tuần tra 10 Ao Cá phía Nam, gửi đề xuất mua cá giống khi ao sạch trống, tự mua thuốc chữa bệnh khi cần & thả giống xuống ao (Lv.6+)',
  },
};

export const CROP_CONFIG: Record<
  CropType,
  {
    label: string;
    seedCost: number;
    growDuration: number;
    careInterval: number;
    careCycles: number;
    harvestYield: number;
    strawYield: number;
    sellPrice: number;
    requiredLevel: number;
    harvestExp: number;
  }
> = {
  wheat: {
    label: 'Lúa mì',
    seedCost: 5,
    growDuration: 180.0, // 3 phút (3 đợt x 60s)
    careInterval: 60.0,
    careCycles: 3,
    harvestYield: 5,
    strawYield: 3,
    sellPrice: 15,
    requiredLevel: 1,
    harvestExp: 1,
  },
  corn: {
    label: 'Ngô',
    seedCost: 15,
    growDuration: 180.0, // 3 phút (3 đợt x 60s)
    careInterval: 60.0,
    careCycles: 3,
    harvestYield: 5,
    strawYield: 0,
    sellPrice: 45,
    requiredLevel: 1,
    harvestExp: 2,
  },
  carrot: {
    label: 'Cà rốt',
    seedCost: 30,
    growDuration: 210,
    careInterval: 70,
    careCycles: 3,
    harvestYield: 5,
    strawYield: 0,
    sellPrice: 95,
    requiredLevel: 2,
    harvestExp: 4,
  },
  tomato: {
    label: 'Cà chua',
    seedCost: 55,
    growDuration: 240,
    careInterval: 60,
    careCycles: 4,
    harvestYield: 5,
    strawYield: 0,
    sellPrice: 180,
    requiredLevel: 3,
    harvestExp: 7,
  },
  potato: {
    label: 'Khoai tây',
    seedCost: 90,
    growDuration: 270,
    careInterval: 67.5,
    careCycles: 4,
    harvestYield: 5,
    strawYield: 0,
    sellPrice: 300,
    requiredLevel: 5,
    harvestExp: 12,
  },
};

export const LIVESTOCK_CONFIG: Record<
  PenType,
  {
    label: string;
    animalName: string;
    animalPrice: number;
    maxAnimals: number;
    productName: string;
    productPrice: number;
    produceDuration: number;
    feedLabel: string;
  }
> = {
  chicken_coop: {
    label: 'Chuồng Gà',
    animalName: 'Gà giống',
    animalPrice: 40,
    maxAnimals: 6,
    productName: 'Vỉ trứng',
    productPrice: 35,
    produceDuration: 120.0, // 2 phút
    feedLabel: 'Lúa mì / Ngô',
  },
  cow_barn: {
    label: 'Chuồng Bò',
    animalName: 'Bò giống',
    animalPrice: 120,
    maxAnimals: 4,
    productName: 'Thùng sữa',
    productPrice: 90,
    produceDuration: 120.0, // 2 phút
    feedLabel: 'Rơm rạ / Cỏ tươi',
  },
};

export const VEHICLE_CONFIG: Record<
  VehicleType,
  {
    label: string;
    rentDaily: number;
    buyPrice: number;
    capacity: number;
  }
> = {
  wheelbarrow: {
    label: 'Xe cút kít',
    rentDaily: 10,
    buyPrice: 200,
    capacity: 5,
  },
  tiller: {
    label: 'Máy xới đất cầm tay',
    rentDaily: 25,
    buyPrice: 500,
    capacity: 8,
  },
  tractor: {
    label: 'Xe máy cày đa năng',
    rentDaily: 50,
    buyPrice: 1000,
    capacity: 12,
  },
  motorbike: {
    label: 'Xe máy',
    rentDaily: 20,
    buyPrice: 400,
    capacity: 0,
  },
  truck: {
    label: 'Xe tải chở hàng',
    rentDaily: 60,
    buyPrice: 1200,
    capacity: 20,
  },
};

export const SUPPLY_PRICES = {
  wateringCan: 30,
  pondCleanTool: 35,
  fishMedicine: 30,
  fertilizer: 10,
  chickenFeed: 12,
  chickenFeedSell: 8,
  fishFeed: 16,
  fishFeedSell: 11,
  specialFishFeed: 26,
  specialFishFeedSell: 18,
  straw: 8,
  strawSell: 5,
  freshGrassSell: 8,
  farmer: 30,
  wheelbarrow: VEHICLE_CONFIG.wheelbarrow.buyPrice,
  wheelbarrowRentDaily: VEHICLE_CONFIG.wheelbarrow.rentDaily,
  tiller: VEHICLE_CONFIG.tiller.buyPrice,
  tillerRentDaily: VEHICLE_CONFIG.tiller.rentDaily,
  tractor: VEHICLE_CONFIG.tractor.buyPrice,
  tractorRentDaily: VEHICLE_CONFIG.tractor.rentDaily,
  motorbike: VEHICLE_CONFIG.motorbike.buyPrice,
  motorbikeRentDaily: VEHICLE_CONFIG.motorbike.rentDaily,
  truck: VEHICLE_CONFIG.truck.buyPrice,
  truckRentDaily: VEHICLE_CONFIG.truck.rentDaily,
};

export const MAX_UNIT_LEVEL = 5;
export const UNIT_XP_THRESHOLDS = [0, 2, 5, 9, 14] as const;
export const UNIT_SPEED_BONUS_PER_LEVEL = 0.15;
export const UNIT_HIRE_BROKERAGE_STEP = 0.25;
export const UNIT_HIRE_WAGE_STEP = 0.2;
export const UNIT_LEVELUP_WAGE_STEP = 0.15;
export const CANDIDATE_FREE_REFRESHES_PER_DAY = 1;
export const CANDIDATE_REFRESH_FEE = 15;

export interface UnitCandidateOffer {
  profession: 'farmer' | 'worker';
  level: 1 | 2 | 3;
  brokerageFee: number;
  dailyWage: number;
  workSpeedPct: number;
}

export function getUnitXpForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_UNIT_LEVEL, Math.floor(level)));
  return UNIT_XP_THRESHOLDS[clamped - 1] ?? 0;
}

export function getUnitNextLevelXp(level: number): number | null {
  const clamped = Math.max(1, Math.min(MAX_UNIT_LEVEL, Math.floor(level)));
  if (clamped >= MAX_UNIT_LEVEL) return null;
  return UNIT_XP_THRESHOLDS[clamped] ?? null;
}

export function getUnitWorkSpeedMultiplier(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_UNIT_LEVEL, Math.floor(level)));
  return 1 + (clamped - 1) * UNIT_SPEED_BONUS_PER_LEVEL;
}

export function isLeveledProfession(profession: ProfessionType | null): boolean {
  return profession !== null;
}

export function getProfessionEffectMultiplier(
  profession: ProfessionType | null,
  level: number,
): number {
  if (
    profession === 'farmer' ||
    profession === 'worker' ||
    profession === 'porter' ||
    profession === 'driver' ||
    profession === 'manager' ||
    profession === 'fish_manager'
  ) {
    return getUnitWorkSpeedMultiplier(level);
  }
  return 1;
}

export function getAccountantDiscountRate(level: number): number {
  return Math.min(0.23, ACCOUNTANT_DISCOUNT_RATE + Math.max(0, Math.floor(level) - 1) * 0.02);
}

export const MAX_FARM_LEVEL = 25;
export const FARM_LEVEL_THRESHOLDS = [
  0, 100, 350, 800, 1400, 2100, 3000, 4100, 5400, 7000, 8500, 10000, 11500,
  13000, 15000, 17000, 19000, 21500, 24500, 28000, 32000, 36500, 41500, 47000, 53000,
] as const;

const MAX_PLOTS_EXTENSION_BONUS: Record<number, number> = {
  18: 21,
  19: 22,
  20: 24,
  21: 25,
  22: 26,
  23: 27,
  24: 28,
  25: 30,
};

export function getMaxFarmPlotsForLevel(level: number): number {
  const lv = Math.max(1, Math.min(MAX_FARM_LEVEL, Math.floor(level)));
  if (lv <= 17) return Math.min(TOTAL_PLOT_SLOTS, Math.max(STARTER_PLOT_COUNT, lv + 3));
  return MAX_PLOTS_EXTENSION_BONUS[lv] ?? TOTAL_PLOT_SLOTS;
}

export function getMaxUnlockedPensForLevel(level: number): number {
  const lv = Math.max(1, Math.min(MAX_FARM_LEVEL, Math.floor(level)));
  return Math.min(TOTAL_LIVESTOCK_LOTS, Math.max(0, lv - 1));
}

export function getMaxUnlockedPondsForLevel(level: number): number {
  const lv = Math.max(1, Math.min(MAX_FARM_LEVEL, Math.floor(level)));
  return Math.min(TOTAL_FISH_POND_LOTS, Math.max(0, lv - (FISH_POND_REQUIRED_LEVEL - 1)));
}

export function getVipLevelBonusRate(level: number): number {
  const lv = Math.max(1, Math.min(MAX_FARM_LEVEL, Math.floor(level)));
  return lv > 17 ? Number(((lv - 17) * 0.02).toFixed(2)) : 0;
}

export const FARM_LEVEL_TITLES: Record<number, string> = {
  1: 'Khởi nghiệp',
  2: 'Mở rộng chăn nuôi',
  3: 'Chăn nuôi quy mô',
  4: 'Công nghiệp hóa',
  5: 'Trang trại chuyên canh',
  6: 'Kinh tế thủy sản',
  7: 'Nông trang trù phú',
  8: 'Tập đoàn nông nghiệp',
  9: 'Đô thị sinh thái',
  10: 'Đế chế Nông nghiệp',
  11: 'Nông trại Khổng lồ',
  12: 'Liên hiệp Nông sản',
  13: 'Vùng đất Trù phú',
  14: 'Thủ phủ Nông nghiệp',
  15: 'Nông trại Công nghệ cao',
  16: 'Đại Nông trang',
  17: 'Siêu nông trại',
  18: 'Nông trại Hạng Thương Gia',
  19: 'Tổng Công ty Nông sản',
  20: 'Cụm Kinh tế Xanh',
  21: 'Tập đoàn Thủy Nông',
  22: 'Vương quốc Nông nghiệp',
  23: 'Chuỗi Cung ứng Toàn vùng',
  24: 'Đỉnh cao Sản xuất',
  25: 'Huyền thoại Nông trang',
};

export const FARM_LEVEL_UNLOCKS: Record<number, string> = {
  1: 'Tối đa 4 ô đất trồng, Chợ Quê, Nhà Kho, Nông dân, Kế toán, Ngân Hàng & Chi Cục Thuế',
  2: 'Tối đa 5 ô đất (+1 ô), mở khóa Cà rốt, 1 Chuồng Nuôi (Chuồng Gà) & Quản lý trang trại',
  3: 'Tối đa 6 ô đất (+1 ô), tối đa 2 Chuồng Nuôi (+1 chuồng), mở khóa Cà chua, Chuồng Bò, Thú y & Bán lẻ',
  4: 'Tối đa 7 ô đất (+1 ô), tối đa 3 Chuồng Nuôi (+1 chuồng), Khu Chế Biến, Thu mua, Vận tải & Siêu Thị',
  5: 'Tối đa 8 ô đất (+1 ô), tối đa 4 Chuồng Nuôi (+1 chuồng), mở khóa Khoai tây & Trung Tâm Nghiên Cứu Nông Nghiệp (500V)',
  6: 'Tối đa 9 ô đất (+1 ô), tối đa 5 Chuồng Nuôi (+1 chuồng), mở khóa Ao Cá đầu tiên (1 ao), Tàu Chở Cá, Nhà Máy & Quản Lý Ao',
  7: 'Tối đa 10 ô đất (+1 ô), tối đa 6 Chuồng Nuôi (+1 chuồng) & tối đa 2 Ao Cá (+1 ao)',
  8: 'Tối đa 11 ô đất (+1 ô), tối đa 7 Chuồng Nuôi (+1 chuồng), tối đa 3 Ao Cá (+1 ao) & Kho Lạnh (200)',
  9: 'Tối đa 12 ô đất (+1 ô), tối đa 8 Chuồng Nuôi (+1 chuồng) & tối đa 4 Ao Cá (+1 ao)',
  10: 'Tối đa 13 ô đất (+1 ô), tối đa 9 Chuồng Nuôi (+1 chuồng) & tối đa 5 Ao Cá (+1 ao)',
  11: 'Tối đa 14 ô đất (+1 ô), đạt tối đa 10/10 Chuồng Nuôi (+1 chuồng) & tối đa 6 Ao Cá (+1 ao)',
  12: 'Tối đa 15 ô đất (+1 ô) & tối đa 7 Ao Cá (+1 ao)',
  13: 'Tối đa 16 ô đất (+1 ô) & tối đa 8 Ao Cá (+1 ao)',
  14: 'Tối đa 17 ô đất (+1 ô) & tối đa 9 Ao Cá (+1 ao)',
  15: 'Tối đa 18 ô đất (+1 ô) & đạt tối đa 10/10 Ao Cá (+1 ao)',
  16: 'Tối đa 19 ô đất (+1 ô), mở rộng quy hoạch nông trại',
  17: 'Tối đa 20 ô đất (+1 ô), hoàn thiện vùng sản xuất chính',
  18: 'Tối đa 21 ô đất (+1 ô) · +2% thưởng hợp đồng VIP',
  19: 'Tối đa 22 ô đất (+1 ô) · +4% thưởng hợp đồng VIP',
  20: 'Tối đa 24 ô đất (+2 ô) · +6% thưởng hợp đồng VIP',
  21: 'Tối đa 25 ô đất (+1 ô) · +8% thưởng hợp đồng VIP',
  22: 'Tối đa 26 ô đất (+1 ô) · +10% thưởng hợp đồng VIP',
  23: 'Tối đa 27 ô đất (+1 ô) · +12% thưởng hợp đồng VIP',
  24: 'Tối đa 28 ô đất (+1 ô) · +14% thưởng hợp đồng VIP',
  25: 'Cấp tối đa: 30 ô đất trồng (+2 ô), 10 chuồng nuôi, 10 ao cá & +16% thưởng hợp đồng VIP!',
};

export const BARN_EXP_VALUES = {
  wheat: 1,
  straw: 1,
  chickenFeed: 1,
  corn: 2,
  eggs: 4,
  milk: 8,
  flour: 10,
  bread: 15,
  cheese: 20,
  pangasius: 12,
  carp: 12,
  carrot: 4,
  tomato: 7,
  potato: 12,
} as const;

export function getFarmLevelInfo(farmXp: number): {
  level: number;
  title: string;
  prevThreshold: number;
  nextThreshold: number | null;
  progressPct: number;
  nextUnlockText: string | null;
} {
  const xp = Math.max(0, Math.floor(farmXp));
  let level = 1;
  for (let i = FARM_LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= FARM_LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }
  const prevThreshold = FARM_LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextThreshold = level < MAX_FARM_LEVEL ? FARM_LEVEL_THRESHOLDS[level] : null;
  const progressPct =
    nextThreshold === null
      ? 100
      : Math.max(0, Math.min(100, Math.round(((xp - prevThreshold) / (nextThreshold - prevThreshold)) * 100)));

  return {
    level,
    title: FARM_LEVEL_TITLES[level] ?? FARM_LEVEL_TITLES[1],
    prevThreshold,
    nextThreshold,
    progressPct,
    nextUnlockText: level < MAX_FARM_LEVEL ? FARM_LEVEL_UNLOCKS[level + 1] ?? null : null,
  };
}

export type FinanceIncomeCategory = 'market_retail' | 'supermarket_wholesale' | 'bank_loan';
export type FinanceExpenseCategory =
  | 'wages'
  | 'kpi_bonus'
  | 'canteen_meals'
  | 'vehicle_rent'
  | 'land_rent'
  | 'factory_rent'
  | 'cold_storage_rent'
  | 'tax'
  | 'supplies_livestock'
  | 'research'
  | 'bank_repay';
export type FinanceCategoryKey = FinanceIncomeCategory | FinanceExpenseCategory;

export interface FinanceCategoryBreakdown {
  income: Record<FinanceIncomeCategory, number>;
  expense: Record<FinanceExpenseCategory, number>;
}

export interface DailyLedgerRecord {
  day: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  mealsServed?: number;
  income: Record<FinanceIncomeCategory, number>;
  expense: Record<FinanceExpenseCategory, number>;
}

export interface TaxSummary {
  taxRate: number;
  cycleDays: number;
  accountantDiscountRate: number;
  latePenaltyDailyRate: number;
  graceDays: number;
  taxableRevenuePeriod: number;
  estimatedNextTax: number;
  daysRemainingInCycle: number;
  nextTaxDay: number;
  pendingTaxPrincipal: number;
  pendingTaxPenalty: number;
  totalTaxOwed: number;
  accountantDiscountedPayable: number;
  totalTaxPaid: number;
  taxNoticeDay: number | null;
  daysSinceNotice: number;
  isOverdue: boolean;
  hasActiveAccountant: boolean;
  accountantFilingNow: boolean;
}

export interface FinanceEntry {
  id: number;
  day: number;
  timeStr: string;
  type: 'income' | 'expense';
  categoryKey?: FinanceCategoryKey;
  category: string;
  amount: number;
  note: string;
}

export interface FinanceSummary {
  hasAccountant: boolean;
  discountActive: boolean;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  categoryBreakdown: FinanceCategoryBreakdown;
  dailyLedgers: DailyLedgerRecord[];
  projectedDailyWages: number;
  projectedDiscountedWages: number;
  projectedVehicleRent: number;
  projectedLandRent: number;
  projectedFactoryRent: number;
  projectedColdStorageRent: number;
  wageDebt: number;
  totalMealsServed: number;
  unpaidMealCost: number;
  transactions: FinanceEntry[];
}

export type CanteenSupplyMode = 'CASH' | 'SELF_SUPPLY';
export const CANTEEN_MEAL_COST_STANDARD = 3;
export const CANTEEN_MEAL_COST_ACCOUNTANT = 2;
export const CANTEEN_SERVINGS_PER_FOOD_UNIT = 2;

export interface CanteenFoodQueueItem {
  key: MarketSellItemKey;
  label: string;
  totalStock: number;
  reservedStock: number;
  availableStock: number;
}

export const COLD_STORAGE_REQUIRED_LEVEL = 8;
export const COLD_STORAGE_RENT_DAILY = 70;
export const COLD_STORAGE_BUY_PRICE = 1400;
export const COLD_STORAGE_CAPACITY = 200;
export const COLD_STORAGE_AUTO_SELL_THRESHOLDS = [0, 1.2, 1.25, 1.3] as const;

export interface ColdStorageSummary {
  unlocked: boolean;
  owned: boolean;
  rented: boolean;
  active: boolean;
  capacity: number;
  used: number;
  rentDaily: number;
  buyPrice: number;
  autoSellThreshold: number;
  inventory: Partial<Record<TruckCargoKey, number>>;
  stashTargets: Partial<Record<TruckCargoKey, number>>;
  estimatedBaseValue: number;
  estimatedDynamicValue: number;
}

export const RESEARCH_LAB_REQUIRED_LEVEL = 5;
export const RESEARCH_LAB_BUILD_COST = 500;

export type TechBranchId = 'bio' | 'mech';
export type TechId =
  | 'bio_immunity'
  | 'bio_frost_resistant'
  | 'bio_super_yield'
  | 'mech_eco_engine'
  | 'mech_sprinkler'
  | 'mech_exec_training';

export interface TechDefinition {
  id: TechId;
  branch: TechBranchId;
  tier: 1 | 2 | 3;
  name: string;
  shortLabel: string;
  description: string;
  effectSummary: string;
  cost: number;
  durationSec: number;
  requiredLevel: number;
  prerequisite: TechId | null;
}

export const TECH_BRANCH_META: Record<TechBranchId, { label: string; subtitle: string }> = {
  bio: {
    label: 'Nhánh 1: Giống Cây & Vật Nuôi',
    subtitle: 'Sinh học nông nghiệp — Kháng bệnh, chịu lạnh & tăng sản lượng',
  },
  mech: {
    label: 'Nhánh 2: Cơ Giới Hóa & Quản Lý',
    subtitle: 'Kỹ thuật & Điều hành — Tiết kiệm nhiên liệu, tưới tự động & Sales',
  },
};

export const TECH_TREE_CONFIG: Record<TechId, TechDefinition> = {
  bio_immunity: {
    id: 'bio_immunity',
    branch: 'bio',
    tier: 1,
    name: 'Kháng Bệnh Tự Nhiên',
    shortLabel: 'Kháng Bệnh',
    description: 'Tăng cường miễn dịch tự nhiên cho đàn Gà, Bò và Cá ao nuôi.',
    effectSummary: '-50% tỷ lệ dịch bệnh · Giảm 50% phí Thú y & Thuốc trị bệnh cá',
    cost: 400,
    durationSec: 60,
    requiredLevel: 5,
    prerequisite: null,
  },
  bio_frost_resistant: {
    id: 'bio_frost_resistant',
    branch: 'bio',
    tier: 2,
    name: 'Cây Trồng Chịu Lạnh',
    shortLabel: 'Chịu Lạnh',
    description: 'Lai tạo bộ rễ kháng băng giúp cây trồng phát triển ổn định giữa Mùa Đông.',
    effectSummary: 'Loại bỏ hoàn toàn mức giảm -15% tốc độ sinh trưởng vào Mùa Đông',
    cost: 800,
    durationSec: 90,
    requiredLevel: 8,
    prerequisite: 'bio_immunity',
  },
  bio_super_yield: {
    id: 'bio_super_yield',
    branch: 'bio',
    tier: 3,
    name: 'Giống Siêu Năng Suất',
    shortLabel: 'Siêu Năng Suất',
    description: 'Chọn lọc dòng giống F1 mật độ cao cho toàn bộ đồng ruộng, chuồng trại & ao cá.',
    effectSummary: '+20% sản lượng thu hoạch Nông sản, Trứng/Sữa và Cá ao',
    cost: 1500,
    durationSec: 120,
    requiredLevel: 12,
    prerequisite: 'bio_frost_resistant',
  },
  mech_eco_engine: {
    id: 'mech_eco_engine',
    branch: 'mech',
    tier: 1,
    name: 'Động Cơ Tiết Kiệm Nhiên Liệu',
    shortLabel: 'Eco Động Cơ',
    description: 'Tối ưu kim phun và bảo dưỡng định kỳ cho toàn bộ đội xe cơ giới.',
    effectSummary: '-20% tiền thuê ngày của Xe tải, Tàu cá, Xe máy, Máy cày & Máy xới',
    cost: 450,
    durationSec: 60,
    requiredLevel: 6,
    prerequisite: null,
  },
  mech_sprinkler: {
    id: 'mech_sprinkler',
    branch: 'mech',
    tier: 2,
    name: 'Hệ Thống Tưới Tiêu Tự Động',
    shortLabel: 'Tưới Tự Động',
    description: 'Lắp đặt béc phun xoay tại các cụm ruộng giúp duy trì độ ẩm tức thì.',
    effectSummary: 'Tự động tưới ngay khi gieo & mỗi chu kỳ — Nông dân không cần bình tưới',
    cost: 1000,
    durationSec: 90,
    requiredLevel: 9,
    prerequisite: 'mech_eco_engine',
  },
  mech_exec_training: {
    id: 'mech_exec_training',
    branch: 'mech',
    tier: 3,
    name: 'Đào Tạo Quản Lý & Sales Cấp Cao',
    shortLabel: 'Đào Tạo Cấp Cao',
    description: 'Chuẩn hóa quy trình đàm phán B2B và bồi dưỡng chuyên môn toàn trang trại.',
    effectSummary: '2x tốc độ quét hợp đồng Bán sỉ · +5% giá trị B2B/VIP · +15% tốc độ EXP nhân sự',
    cost: 1800,
    durationSec: 120,
    requiredLevel: 13,
    prerequisite: 'mech_sprinkler',
  },
};

export const TECH_ORDER_BY_BRANCH: Record<TechBranchId, TechId[]> = {
  bio: ['bio_immunity', 'bio_frost_resistant', 'bio_super_yield'],
  mech: ['mech_eco_engine', 'mech_sprinkler', 'mech_exec_training'],
};

export type TruckLogisticsState =
  | 'IDLE'
  | 'LOADING'
  | 'DRIVING_TO_DESTINATION'
  | 'UNLOADING'
  | 'RETURNING_TO_BASE';

export type TruckTargetDestination =
  | 'supermarket'
  | 'fine_dining'
  | 'grand_hotel'
  | 'residential_area'
  | 'seafood_plant'
  | 'loading_bay'
  | 'park';

export interface VehicleSummary {
  id: string;
  type: VehicleType;
  truckTier?: TruckTier;
  name: string;
  capacity: number;
  isRented: boolean;
  dailyRent: number;
  impounded: boolean;
  driverId: string | null;
  driverName?: string | null;
  assignedDriverId?: string | null;
  assignedDriverName?: string | null;
  parkSlotIndex?: number | null;
  paintColor?: string;
  totalCargo?: number;
  pendingLoadTotal?: number;
  atLoadingBay?: boolean;
  atUnloadingZone?: boolean;
  atSeafoodPlant?: boolean;
  assignedLane?: 0 | 1 | 2;
  assignedContractId?: string | null;
  truckState?: TruckLogisticsState;
  targetDestination?: TruckTargetDestination | null;
  unloadTimer?: number;
  loadingTimer?: number;
  pendingReturnAfterTrip?: boolean;
  truckCargo?: Partial<Record<TruckCargoKey, number>>;
  pendingLoadOrder?: Partial<Record<TruckCargoKey, number>>;
}

export interface ExpansionLotSummary {
  id: string;
  label: string;
  status: LandExpansionStatus;
  plotCount: number;
  rentDaily: number;
  buyPrice: number;
}

export interface FishFryProposal {
  id: string;
  pondId: string;
  pondLabel: string;
  species: FishSpecies;
  quantity: number;
  unitCost: number;
  totalCost: number;
  managerId: string;
  managerName: string;
  status: 'pending' | 'approved' | 'buying' | 'stocking';
}

export interface FishManagerTask {
  proposalId: string;
  pondId: string;
  fishType: FishSpecies;
  quantity: number;
  totalCost: number;
  source?: 'buy' | 'barn';
  status: 'APPROVED' | 'BUYING' | 'STOCKING';
}

export interface AgriSupplyOrder {
  wheatSeeds?: number;
  cornSeeds?: number;
  carrotSeeds?: number;
  tomatoSeeds?: number;
  potatoSeeds?: number;
  fertilizerBags?: number;
  wateringCans?: number;
  pondCleanTools?: number;
  chickenFeedBags?: number;
  fishFeedBags?: number;
  specialFishFeedBags?: number;
  fishMedicineBottles?: number;
  strawStored?: number;
  pangasiusFry?: number;
  carpFry?: number;
}

export type BuyerSupplyKey =
  | 'wheatSeeds'
  | 'cornSeeds'
  | 'carrotSeeds'
  | 'tomatoSeeds'
  | 'potatoSeeds'
  | 'fertilizerBags'
  | 'chickenFeedBags'
  | 'strawStored'
  | 'fishFeedBags'
  | 'specialFishFeedBags'
  | 'fishMedicineBottles'
  | 'pangasiusFry'
  | 'carpFry';

export interface BuyerProposalItem {
  key: BuyerSupplyKey;
  label: string;
  unit: string;
  requiredQty: number;
  inStockQty: number;
  pendingQty?: number;
  buyQty: number;
  unitPriceOriginal: number;
  unitPriceWholesale: number;
  totalCost: number;
  reason: string;
}

export interface BuyerDailyProposal {
  id: string;
  day: number;
  buyerId: string;
  buyerName: string;
  status: 'pending' | 'approved' | 'buying' | 'dismissed';
  items: BuyerProposalItem[];
  totalOriginalCost: number;
  totalWholesaleCost: number;
  discountPct: number;
  activePlotsCount: number;
  activePensCount: number;
  activeFishPondsCount: number;
  cropCounts?: Partial<Record<CropType, number>>;
  chickenCount?: number;
  cowCount?: number;
  pangasiusPondCount?: number;
  carpPondCount?: number;
}

export type ServiceTruckState =
  | 'parked'
  | 'delivering_to_barn'
  | 'unloading_at_barn'
  | 'returning_to_agri';

export interface SavedServiceTruckData {
  state: ServiceTruckState;
  x: number;
  z: number;
  rotationY: number;
  waitTimer: number;
  activeCargo: AgriSupplyOrder | null;
  queuedCargo: AgriSupplyOrder[];
}

export interface GameResources {
  gold: number;
  wheatSeeds: number;
  cornSeeds: number;
  carrotSeeds: number;
  tomatoSeeds: number;
  potatoSeeds: number;
  wateringCansTotal: number;
  wateringCansAvailable: number;
  wateringCansInUse: number;
  pondCleanToolsTotal: number;
  pondCleanToolsAvailable: number;
  fertilizerBags: number;
  strawStored: number;
  freshGrassStored: number;
  chickenFeedBags: number;
  fishFeedBags: number;
  specialFishFeedBags: number;
  wheatStored: number;
  cornStored: number;
  carrotStored: number;
  tomatoStored: number;
  potatoStored: number;
  eggsStored: number;
  milkStored: number;
  flourStored: number;
  breadStored: number;
  cheeseStored: number;
  pangasiusStored: number;
  carpStored: number;
  pangasiusFryStored: number;
  carpFryStored: number;
  fishMedicineBottles: number;
  availableFishFryCapacity: number;
  cleanEmptyPondCount: number;
  reservedPangasius: number;
  reservedCarp: number;
  fishFryProposals: FishFryProposal[];
  fishManagerQueueCount: number;
  fishManagerQueuedCost: number;
  buyerProposal: BuyerDailyProposal | null;
  chickenCount: number;
  cowCount: number;
  fishCount: number;
  farmerCount: number;
  staffCounts: Record<ProfessionType, number>;
  vehicleCount: number;
  wheelbarrowsOwned: number;
  wheelbarrowsRented: number;
  wheelbarrowsInUse: number;
  wheelbarrowsIdle: number;
  tillerCount: number;
  tillersOwned: number;
  tillersRented: number;
  tillersInUse: number;
  tillersIdle: number;
  tractorCount: number;
  tractorsOwned: number;
  tractorsRented: number;
  tractorsInUse: number;
  tractorsIdle: number;
  motorbikeCount: number;
  motorbikesOwned: number;
  motorbikesRented: number;
  motorbikesInUse: number;
  motorbikesIdle: number;
  bossRidingMotorbike: boolean;
  truckCount: number;
  truckLightCount: number;
  truckMediumCount: number;
  truckHeavyCount: number;
  truckMegaCount: number;
  salesLogisticsAlert: string | null;
  serviceTruckBusy: boolean;
  serviceTruckStatus: string;
  activeSeedType: CropType;
  gameDay: number;
  dayElapsed: number;
  clockText: string;
  dailyWagesRaw: number;
  dailyWagesNet: number;
  dailyVehicleRent: number;
  dailyLandRent: number;
  dailyFactoryRent: number;
  dailyColdStorageRent: number;
  vipBonusPct: number;
  fishBoatStatus: string;
  maturePondFishCount: { pangasius: number; carp: number };
  unlockedLandCount: number;
  unlockedPlotCount: number;
  maxPlotsForLevel: number;
  unlockedLivestockLotCount: number;
  maxPensForLevel: number;
  unlockedFishLotCount: number;
  maxPondsForLevel: number;
  wageDebt: number;
  isOnStrike: boolean;
  hasAccountant: boolean;
  vetNeededCount: number;
  bankDebt: number;
  bankDefaulted: boolean;
  bankMaxDaysElapsed: number;
  taxableRevenuePeriod: number;
  estimatedNextTax: number;
  taxOwed: number;
  taxPenalty: number;
  taxOverdue: boolean;
  daysUntilNextTax: number;
  farmXp: number;
  farmLevel: number;
  farmLevelTitle: string;
  farmLevelPrevXp: number;
  farmNextLevelXp: number | null;
  farmLevelProgressPct: number;
  farmNextUnlockText: string | null;
  reserveLimits: ReserveLimits;
  allocationConfig: InventoryAllocationConfig;
  inventoryAllocations: ItemAllocationBreakdown[];
  autoCloseB2BContracts: boolean;
  currentSeason: SeasonType;
  seasonDay: number;
  seasonYear: number;
  weatherType: WeatherType;
  tomorrowWeatherType: WeatherType;
  seasonLabel: string;
  weatherLabel: string;
  tomorrowWeatherLabel: string;
  seasonEffectSummary: string;
  marketMultipliers: Partial<Record<MarketSellItemKey, number>>;
  marketPrices: MarketPriceSnapshotItem[];
  coldStorage: ColdStorageSummary;
  canteenMode: CanteenSupplyMode;
  canteenFoodBuffer: number;
  unpaidMealCost: number;
  totalMealsServed: number;
  todayMealsServed: number;
  canteenFoodQueue: CanteenFoodQueueItem[];
  candidateRefreshCountToday: number;
  hasResearchLab: boolean;
  researchLabUnlocked: boolean;
  unlockedTechs: TechId[];
  activeResearchId: TechId | null;
  researchTimer: number;
  researchDuration: number;
  vetFee: number;
  fishMedicinePrice: number;
  fishMedicineWholesalePrice: number;
  bioImmunityActive: boolean;
  frostResistantActive: boolean;
  superYieldActive: boolean;
  ecoEngineDiscountActive: boolean;
  autoSprinklerActive: boolean;
  execTrainingActive: boolean;
}

export type FloatingTextTone = 'gold' | 'seed' | 'rice' | 'corn' | 'farmer' | 'water' | 'warn';

export interface FloatingTextItem {
  id: number;
  text: string;
  tone: FloatingTextTone;
  x: number;
  y: number;
  worldPos: THREE.Vector3;
  createdAt: number;
}

export interface FarmerSummary {
  id: string;
  name: string;
  profession: ProfessionType;
  professionLabel: string;
  level: number;
  salesLevel?: 1 | 2 | 3 | 4 | 5;
  totalSalesRevenue?: number;
  salesNegotiationBonusPct?: number;
  salesCommissionAccrued?: number;
  unitXp: number;
  kpiExpProgress?: number;
  driverDeliveredTrips?: number;
  consecutiveTrips?: number;
  assignedTruckId?: string | null;
  isBusyEating?: boolean;
  postHarvestPhase?: 'none' | 'canteen' | 'rest';
  prevLevelXp: number;
  nextLevelXp: number | null;
  workSpeedPct: number;
  dailyWage: number;
  isOnStrike: boolean;
  taskState: string;
  statusText: string;
  assignmentText: string;
  assignedPlot: string | null;
  assignedPlotId: string | null;
  assignedPenId: string | null;
  assignedProcessorId: string | null;
  assignedFishPondId: string | null;
  restTimer: number;
  hasWateringCan: boolean;
  canFilled: boolean;
  carryingFertilizer: boolean;
  holdingShovel: boolean;
  hasVehicle: boolean;
  vehicleType: VehicleType | null;
  managerZone?: ManagerZone;
}

export interface PlotSummary {
  id: string;
  index: number;
  label: string;
  state: PlotState;
  cropType: CropType;
  assignedCropType: CropType;
  growthTimer: number;
  growDuration: number;
  careCycle: number;
  needsWater: boolean;
  needsFertilizer: boolean;
  assignedFarmerId: string | null;
  assignedFarmerName: string | null;
  statusText: string;
  locked?: boolean;
  ownershipStatus: LandExpansionStatus;
  isStarter: boolean;
  currentRentDaily: number;
  currentBuyPrice: number;
}

export interface PenSummary {
  id: string;
  lotId: string;
  type: PenType;
  label: string;
  level: PenLevel;
  nextUpgradeCost: number | null;
  animalCount: number;
  maxAnimals: number;
  needsFeed: boolean;
  needsWater: boolean;
  needsClean: boolean;
  needsVet: boolean;
  healthBlocked: boolean;
  bankLocked: boolean;
  progressionLocked: boolean;
  requiredFarmLevel: number;
  vetTimer: number;
  vetOverdueTimer: number;
  readyToCollect: boolean;
  productionTimer: number;
  produceDuration: number;
  assignedFarmerId: string | null;
  assignedFarmerName: string | null;
  statusText: string;
}

export interface LivestockLotSummary {
  id: string;
  label: string;
  status: LandExpansionStatus;
  rentDaily: number;
  buyPrice: number;
  currentRentDaily: number;
  currentBuyPrice: number;
  penId: string | null;
  penType: PenType | null;
  penLevel: PenLevel | null;
  animalCount: number;
  maxAnimals: number;
}

export interface FishPondSummary {
  id: string;
  label: string;
  level: FishPondLevel;
  nextUpgradeCost: number | null;
  status: LandExpansionStatus;
  isDug: boolean;
  pondStage: PondStage;
  waterDirty: boolean;
  feedCount: number;
  maxFeedings: number;
  progressionLocked: boolean;
  requiredFarmLevel: number;
  rentDaily: number;
  buyPrice: number;
  currentRentDaily: number;
  currentBuyPrice: number;
  digCost: number;
  species: FishSpecies;
  fishCount: number;
  stockedCount: number;
  specialFeedActive: boolean;
  hasDisease: boolean;
  diseaseHarvestPenalty: boolean;
  maxFish: number;
  needsFeed: boolean;
  readyToHarvest: boolean;
  growthTimer: number;
  growDuration: number;
  assignedFarmerId: string | null;
  assignedFarmerName: string | null;
  statusText: string;
}

export type ProcessorMachineState = 'idle' | 'processing' | 'output_ready';

export interface ProcessorSummary {
  id: string;
  type: ProcessingLineType;
  label: string;
  isRented: boolean;
  dailyRent: number;
  activeRecipe: ProcessingRecipeId;
  pendingRecipe: ProcessingRecipeId | null;
  machineState: ProcessorMachineState;
  progressTimer: number;
  duration: number;
  assignedWorkerIds: string[];
  assignedWorkerNames: string[];
  maxWorkers: number;
  activeWorkerCount: number;
  speedMultiplier: number;
  progressionLocked: boolean;
  requiredFarmLevel: number;
  statusText: string;
}

export type FishBoatState =
  | 'MOORED'
  | 'SAILING_TO_PIER'
  | 'LOADING_FISH'
  | 'SAILING_TO_PLANT'
  | 'UNLOADING'
  | 'RETURNING_TO_MOOR';

export interface FishBoatSummary {
  id: string;
  name: string;
  state: FishBoatState;
  statusText: string;
  capacity: number;
  cargoPangasius: number;
  cargoCarp: number;
  totalCargo: number;
  assignedContractId: string | null;
  targetNeededPangasius: number;
  targetNeededCarp: number;
  isAvailable: boolean;
  isOwned: boolean;
  isRented: boolean;
}

export interface SavedFishBoatData {
  state: FishBoatState;
  x: number;
  z: number;
  rotationY: number;
  cargoPangasius: number;
  cargoCarp: number;
  targetNeededPangasius: number;
  targetNeededCarp: number;
  assignedContractId: string | null;
  unloadTimer: number;
  loadingIdleTimer?: number;
  isOwned?: boolean;
  isRented?: boolean;
  freeRentalThroughDay?: number;
  freeRentalGiftGranted?: boolean;
}

export interface SavedFarmerData {
  id: string;
  profession?: ProfessionType;
  name?: string;
  level?: number;
  unitXp?: number;
  unitXpFraction?: number;
  dailyWage?: number;
  x: number;
  z: number;
  rotationY: number;
  carryingWheat: number;
  carryingCorn: number;
  carryingCrop?: CropType | null;
  vehicleId: string | null;
  assignedPlot?: string | null;
  assignedPlotId: string | null;
  assignedPenId?: string | null;
  assignedProcessorId?: string | null;
  assignedFishPondId?: string | null;
  assignedCropType: CropType;
  taskState: string;
  restTimer?: number;
  hasWateringCan: boolean;
  canFilled: boolean;
  carryingFertilizer: boolean;
  holdingShovel?: boolean;
  carryingWaste?: boolean;
  carryingEggs?: number;
  carryingMilk?: number;
  carryingFreshGrass?: boolean;
  carryingPenFeedKind?: 'wheat' | 'corn' | 'straw' | 'freshGrass' | null;
  carryingFishSpecies?: FishSpecies | null;
  carryingFishCount?: number;
  carryingFishStockedCount?: number;
  carryingFishSurvivalPct?: number;
  holdingPondCleanTool?: boolean;
  carryingFrySpecies?: FishSpecies | null;
  carryingFryCount?: number;
  carryingProcInput?: ProcessingRecipeId | null;
  carryingProcOutput?: ProcessingRecipeId | null;
  managerPatrolIdx?: number;
  managerZone?: ManagerZone;
  managerPendingOrder?: AgriSupplyOrder | null;
  managerPendingWheelbarrows?: number;
  fishManagerPatrolIdx?: number;
  fishManagerProposalPondId?: string | null;
  fishManagerTaskQueue?: FishManagerTask[];
  salesCarryBundle?: Partial<Record<MarketSellItemKey, number>> | null;
  salesActiveContractId?: string | null;
  salesVipMarketingRemaining?: number;
  totalSalesRevenue?: number;
  salesCommissionAccrued?: number;
  kpiExpProgress?: number;
  driverDeliveredTrips?: number;
  consecutiveTrips?: number;
  assignedTruckId?: string | null;
  driverTaskPhase?: string;
  canteenTimer?: number;
  canteenElapsedTimer?: number;
  postHarvestPhase?: 'none' | 'canteen' | 'rest';
  buyerPendingProposalId?: string | null;
  porterTargetTruckId?: string | null;
  porterCarryingItem?: TruckCargoKey | null;
  porterCarryingQty?: number;
}

export interface SavedLeavingFarmerData {
  id: string;
  profession: ProfessionType;
  name: string;
  x: number;
  z: number;
  rotationY: number;
  taskState: 'dismissingToBarn' | 'dismissingToLaborCenter';
  hasWateringCan: boolean;
  canFilled: boolean;
  carryingFertilizer: boolean;
  carryingCrop: CropType | null;
  carryingPenFeed: boolean;
  carryingPenFeedType: PenType | null;
  carryingPenFeedKind?: 'wheat' | 'corn' | 'straw' | 'freshGrass' | null;
  carryingFreshGrass?: boolean;
  carryingFishFeedKind?: 'standard' | 'special' | null;
  holdingShovel: boolean;
  holdingHoe: boolean;
  carryingWaste: boolean;
  carryingEggs: number;
  carryingMilk: number;
  carryingFishSpecies?: FishSpecies | null;
  carryingFishCount?: number;
  carryingProcInput: ProcessingRecipeId | null;
  carryingProcOutput: ProcessingRecipeId | null;
  carryingSeedCrop: CropType | null;
  carryingTruckLoad: { item: TruckCargoKey; qty: number } | null;
  salesCarryBundle?: Partial<Record<MarketSellItemKey, number>> | null;
}

export interface SavedVehicleData {
  id: string;
  type: VehicleType;
  isRented?: boolean;
  dailyRent?: number;
  paintColor?: string;
  x: number;
  z: number;
  rotationY: number;
  parkX: number;
  parkZ: number;
  parkRotationY: number;
  cargoWheat: number;
  cargoCorn: number;
  cropCargo?: Partial<Record<CropType, number>>;
  truckCargo?: Partial<Record<TruckCargoKey, number>>;
  pendingLoadOrder?: Partial<Record<TruckCargoKey, number>>;
  truckTier?: TruckTier;
  assignedLane?: 0 | 1 | 2;
  assignedContractId?: string | null;
  truckState?: TruckLogisticsState;
  targetDestination?: TruckTargetDestination | null;
  unloadTimer?: number;
  loadingTimer?: number;
  pendingReturnAfterTrip?: boolean;
  rentedAtDay?: number;
  impounded?: boolean;
  assignedDriverId?: string | null;
  parkSlotIndex?: number | null;
}

export interface SavedPlotData {
  id: string;
  ownershipStatus?: LandExpansionStatus;
  cropType: CropType;
  state: PlotState;
  growthTimer: number;
  currentStage: number;
  careCycle: number;
  needsWater: boolean;
  needsFertilizer: boolean;
  assignedFarmerId: string | null;
  assignedCropType: CropType;
}

export interface SavedPenData {
  id: string;
  lotId?: string;
  type: PenType;
  level?: PenLevel;
  gateSide?: 'south' | 'north';
  animalCount: number;
  needsFeed: boolean;
  needsWater: boolean;
  needsClean: boolean;
  needsVet?: boolean;
  healthBlocked?: boolean;
  bankLocked?: boolean;
  vetTimer?: number;
  vetOverdueTimer?: number;
  readyToCollect: boolean;
  productionTimer: number;
  assignedFarmerId: string | null;
}

export interface SavedLivestockLotData {
  id: string;
  status: LandExpansionStatus;
  priceTier?: number;
}

export interface SavedFishPondData {
  id: string;
  status: LandExpansionStatus;
  priceTier?: number;
  level?: FishPondLevel;
  isDug: boolean;
  pondStage?: PondStage;
  waterDirty?: boolean;
  feedCount?: number;
  species: FishSpecies;
  fishCount: number;
  stockedCount?: number;
  specialFeedActive?: boolean;
  hasDisease?: boolean;
  diseaseTimer?: number;
  diseaseHarvestPenalty?: boolean;
  needsFeed: boolean;
  readyToHarvest: boolean;
  growthTimer: number;
  assignedFarmerId: string | null;
}

export interface SavedProcessorData {
  id: string;
  type: ProcessingLineType | 'food_factory';
  isRented?: boolean;
  rentedAtDay?: number;
  activeRecipe: ProcessingRecipeId;
  pendingRecipe?: ProcessingRecipeId | null;
  machineState: ProcessorMachineState;
  progressTimer: number;
  assignedWorkerIds?: string[];
  assignedWorkerId?: string | null;
}

export interface SavedExpansionLotData {
  id: string;
  status: LandExpansionStatus;
}

export interface SavedGameState {
  version:
    | 5
    | 6
    | 7
    | 8
    | 9
    | 10
    | 11
    | 12
    | 13
    | 14
    | 15
    | 16
    | 17
    | 18
    | 19
    | 20
    | 21
    | 22
    | 23
    | 24
    | 25
    | 26
    | 27
    | 28
    | 29;
  savedAt: number;
  hasResearchLab?: boolean;
  unlockedTechs?: TechId[];
  activeResearchId?: TechId | null;
  researchTimer?: number;
  currentSeason?: SeasonType;
  seasonDay?: number;
  seasonYear?: number;
  weatherType?: WeatherType;
  tomorrowWeatherType?: WeatherType;
  marketEconomy?: SavedMarketEconomyState;
  coldStorageOwned?: boolean;
  coldStorageRented?: boolean;
  coldStorageRentedAtDay?: number;
  coldStorageInventory?: Partial<Record<TruckCargoKey, number>>;
  coldStorageStashTargets?: Partial<Record<TruckCargoKey, number>>;
  coldStorageAutoSellThreshold?: number;
  farmXp?: number;
  farmExpKpiMilestone?: number;
  reserveLimits?: Partial<ReserveLimits>;
  allocationConfig?: Partial<InventoryAllocationConfig>;
  autoCloseB2BContracts?: boolean;
  canteenMode?: CanteenSupplyMode;
  canteenFoodBuffer?: number;
  unpaidMealCost?: number;
  totalMealsServed?: number;
  hireCandidates?: Partial<Record<'farmer' | 'worker', UnitCandidateOffer>>;
  candidateRefreshCountToday?: number;
  gold: number;
  wheatSeeds: number;
  cornSeeds: number;
  carrotSeeds?: number;
  tomatoSeeds?: number;
  potatoSeeds?: number;
  wateringCansTotal: number;
  pondCleanToolsTotal?: number;
  fertilizerBags: number;
  strawStored: number;
  freshGrassStored?: number;
  chickenFeedBags: number;
  fishFeedBags?: number;
  specialFishFeedBags?: number;
  fishFryProposals?: FishFryProposal[];
  buyerProposal?: BuyerDailyProposal | null;
  wheatStored: number;
  cornStored: number;
  carrotStored?: number;
  tomatoStored?: number;
  potatoStored?: number;
  eggsStored: number;
  milkStored: number;
  flourStored?: number;
  breadStored?: number;
  cheeseStored?: number;
  pangasiusStored?: number;
  carpStored?: number;
  pangasiusFryStored?: number;
  carpFryStored?: number;
  fishMedicineBottles?: number;
  activeSeedType: CropType;
  nextFarmerSeq: number;
  nextVehicleSeq: number;
  gameDay: number;
  dayElapsed: number;
  wageDebt: number;
  isOnStrike: boolean;
  totalRevenue: number;
  totalExpenses: number;
  transactions: FinanceEntry[];
  dailyLedgers?: DailyLedgerRecord[];
  taxableRevenuePeriod?: number;
  pendingTaxPrincipal?: number;
  pendingTaxPenalty?: number;
  taxNoticeDay?: number | null;
  totalTaxPaid?: number;
  bankLoans?: BankLoanRecord[];
  bankDefaulted?: boolean;
  seizedAsset?: SeizedAssetInfo | null;
  nextLoanSeq?: number;
  expansionLots?: SavedExpansionLotData[];
  livestockLots?: SavedLivestockLotData[];
  fishPonds?: SavedFishPondData[];
  boss: {
    x: number;
    z: number;
    rotationY: number;
    attachedMotorbikeId?: string | null;
  };
  farmers: SavedFarmerData[];
  leavingFarmers?: SavedLeavingFarmerData[];
  vehicles: SavedVehicleData[];
  plots: SavedPlotData[];
  pens: SavedPenData[];
  processors?: SavedProcessorData[];
  supermarketContracts?: SupermarketContract[];
  nextContractSeq?: number;
  serviceTruck?: SavedServiceTruckData;
  fishBoat?: SavedFishBoatData;
  fishBoatFreeRentalThroughDay?: number;
  fishBoatFreeRentalGiftGranted?: boolean;
}

export type ServiceModalType =
  | 'barn'
  | 'cold_storage'
  | 'canteen'
  | 'market'
  | 'labor_center'
  | 'agri_center'
  | 'vet_center'
  | 'bank'
  | 'tax_office'
  | 'land_expansion'
  | 'livestock_lot'
  | 'fish_pond'
  | 'transport_company'
  | 'supermarket'
  | 'seafood_plant'
  | 'truck_loading'
  | 'office'
  | 'research_lab';

export interface GameCallbacks {
  onStateChange: (resources: GameResources) => void;
  onFinanceChange?: (finance: FinanceSummary) => void;
  onBankChange?: (bank: BankSummary) => void;
  onTaxChange?: (tax: TaxSummary) => void;
  onExpansionChange?: (
    lots: ExpansionLotSummary[],
    vehicles: VehicleSummary[],
    livestockLots?: LivestockLotSummary[],
    fishPonds?: FishPondSummary[],
  ) => void;
  onContractsChange?: (contracts: SupermarketContract[]) => void;
  onTruckSelect?: (truckId: string | null) => void;
  onOpenLandModal?: (lotId: string) => void;
  onOpenLivestockLotModal?: (lotId: string) => void;
  onOpenFishPondModal?: (pondId: string) => void;
  onSelectionChange: (
    selectedIds: string[],
    hasBoss: boolean,
    farmerCount: number,
    hasVehicleAttached: boolean,
    attachedVehicleType: VehicleType | null,
  ) => void;
  onInspectorChange: (inspector: {
    selectedPlot: PlotSummary | null;
    selectedPen: PenSummary | null;
    selectedProcessor: ProcessorSummary | null;
    selectedFishPond: FishPondSummary | null;
    selectedFarmer: FarmerSummary | null;
    farmers: FarmerSummary[];
    plots: PlotSummary[];
    pens: PenSummary[];
    processors: ProcessorSummary[];
    livestockLots: LivestockLotSummary[];
    fishPonds: FishPondSummary[];
  }) => void;
  onOpenShop: (shop: ServiceModalType) => void;
  onOpenHrDashboard?: () => void;
  onCloseShops: () => void;
  onFloatingText: (worldPos: THREE.Vector3, text: string, tone: FloatingTextTone) => void;
  onAutoSave?: (savedAt: number | null) => void;
  onCandidatesChange?: (candidates: Record<'farmer' | 'worker', UnitCandidateOffer>) => void;
  onFishBoatChange?: (boat: FishBoatSummary) => void;
}
