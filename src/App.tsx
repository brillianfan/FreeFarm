import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  BarChart3,
  BookOpen,
  BoxSelect,
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  CloudRain,
  CloudSnow,
  Coins,
  Download,
  Droplets,
  Factory,
  Fish,
  Hammer,
  HelpCircle,
  Landmark,
  Leaf,
  Lock,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Microscope,
  Minimize2,
  Minus,
  Package,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Save,
  Scale,
  Settings,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Sparkles,
  Sprout,
  Star,
  Stethoscope,
  Store,
  Sun,
  ThermometerSnowflake,
  Tractor,
  Trash2,
  TrendingDown,
  TrendingUp,
  Truck,
  UserMinus,
  UserPlus,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  Warehouse,
  X,
} from 'lucide-react';
import * as THREE from 'three';
import { GameEngine, SelectionBoxRect } from './game/GameEngine';
import {
  DAYS_PER_SEASON,
  SEASON_META,
  WEATHER_META,
  WeatherType,
} from './game/MarketEconomy';
import { MAX_WORKERS_PER_PLANT } from './game/ProcessingPlant';
import { SaveManager } from './game/SaveManager';
import {
  ACCOUNTANT_DISCOUNT_RATE,
  AQUACULTURE_LOT_PRICE_GROWTH,
  AgriSupplyOrder,
  BANK_BASE_INTEREST_RATE,
  BANK_LOAN_PACKAGES,
  BANK_LOAN_TERM_DAYS,
  BANK_MAX_CREDIT,
  BankSummary,
  BUYER_MAX_COUNT,
  BUYER_WHOLESALE_DISCOUNT,
  CANDIDATE_FREE_REFRESHES_PER_DAY,
  CANDIDATE_REFRESH_FEE,
  CANTEEN_MEAL_COST_ACCOUNTANT,
  CANTEEN_MEAL_COST_STANDARD,
  CANTEEN_SERVINGS_PER_FOOD_UNIT,
  COLD_STORAGE_AUTO_SELL_THRESHOLDS,
  COLD_STORAGE_BUY_PRICE,
  COLD_STORAGE_CAPACITY,
  COLD_STORAGE_RENT_DAILY,
  COLD_STORAGE_REQUIRED_LEVEL,
  CROP_CONFIG,
  CropType,
  DAY_DURATION,
  DEFAULT_INVENTORY_ALLOCATION_CONFIG,
  DEFAULT_RESERVE_LIMITS,
  DRIVER_KPI_BONUS_GOLD,
  DRIVER_KPI_TRIPS_STEP,
  FARM_LEVEL_TITLES,
  FARM_LEVEL_UNLOCKS,
  FARMER_KPI_BONUS_GOLD,
  FARMER_KPI_EXP_STEP,
  FarmerSummary,
  FinanceCategoryKey,
  FinanceSummary,
  FISH_CONFIG,
  FISH_BOAT_CAPACITY,
  FISH_BOAT_BUY_PRICE,
  FISH_BOAT_RENT_DAILY,
  FISH_LOT_BUY_PRICE,
  FISH_LOT_RENT_DAILY,
  FISH_MANAGER_MAX_COUNT,
  FISH_POND_DIG_COST,
  FISH_POND_MAX_LEVEL,
  FISH_POND_REQUIRED_LEVEL,
  FISH_POND_UPGRADE_CONFIG,
  FishBoatSummary,
  FishPondLevel,
  FishPondSummary,
  FishSpecies,
  FloatingTextItem,
  FloatingTextTone,
  GameResources,
  getMaxFarmPlotsForLevel,
  getWholesalePrice,
  isLeveledProfession,
  isSalesProfession,
  LIVESTOCK_CONFIG,
  LIVESTOCK_LOT_PRICE_GROWTH,
  LIVESTOCK_LOT_BUY_PRICE,
  LIVESTOCK_LOT_RENT_DAILY,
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
  MOTORBIKE_AUTO_DISTANCE_THRESHOLD,
  MOTORBIKE_SPEED,
  PEN_BUILD_COST,
  PEN_REQUIRED_FARM_LEVEL,
  PEN_UPGRADE_CONFIG,
  PenLevel,
  PenSummary,
  PenType,
  PLOT_RENT_DAILY,
  PLOT_RENT_GROWTH_PER_LEVEL,
  PLOT_BUY_PRICE,
  PlotSummary,
  PLANT_RENT_DAILY,
  PROCESSING_RECIPES,
  ProcessingRecipeId,
  ProcessorSummary,
  PROFESSION_CONFIG,
  ProfessionType,
  RESEARCH_LAB_BUILD_COST,
  RESEARCH_LAB_REQUIRED_LEVEL,
  RESERVE_LIMIT_ITEMS,
  RETAIL_SALES_MAX_COUNT,
  SALES_COMMISSION_RATE,
  SEAFOOD_LARGE_LOT_BONUS,
  SEAFOOD_LARGE_LOT_MIN_QTY,
  ServiceModalType,
  SupermarketContract,
  SUPPLY_PRICES,
  TECH_BRANCH_META,
  TECH_ORDER_BY_BRANCH,
  TECH_TREE_CONFIG,
  TechBranchId,
  TechId,
  TOTAL_FISH_POND_LOTS,
  TOTAL_LIVESTOCK_LOTS,
  TOTAL_PLOT_SLOTS,
  TAX_ACCOUNTANT_DISCOUNT,
  TAX_CYCLE_DAYS,
  TAX_GRACE_DAYS,
  TAX_LATE_PENALTY_DAILY,
  TAX_RATE,
  TaxSummary,
  TRUCK_CARGO_ITEMS,
  TRUCK_PAINT_PALETTE,
  TRUCK_TIER_CONFIG,
  TRUCK_TIER_ORDER,
  VEHICLE_CONFIG,
  UNIT_HIRE_BROKERAGE_STEP,
  UNIT_HIRE_WAGE_STEP,
  UNIT_LEVELUP_WAGE_STEP,
  TruckCargoKey,
  TruckTier,
  UnitCandidateOffer,
  VehicleSummary,
  VehicleType,
  VET_BASE_FEE,
  WHOLESALE_SALES_MAX_COUNT,
} from './game/types';

const TONE_CLASS: Record<FloatingTextTone, string> = {
  gold: 'text-amber-300 bg-[#1a1608]/95 border-amber-400/50',
  seed: 'text-lime-300 bg-[#111c0b]/95 border-lime-400/50',
  rice: 'text-yellow-200 bg-[#1c1808]/95 border-yellow-400/50',
  corn: 'text-amber-200 bg-[#261b06]/95 border-amber-400/60',
  farmer: 'text-sky-300 bg-[#0b1824]/95 border-sky-400/50',
  water: 'text-cyan-200 bg-[#082230]/95 border-cyan-400/60',
  warn: 'text-rose-300 bg-[#260d11]/95 border-rose-400/50',
};

function getStoredContractItem(resources: GameResources, item: TruckCargoKey): number {
  switch (item) {
    case 'wheat':
      return resources.wheatStored;
    case 'corn':
      return resources.cornStored;
    case 'carrot':
      return resources.carrotStored;
    case 'tomato':
      return resources.tomatoStored;
    case 'potato':
      return resources.potatoStored;
    case 'eggs':
      return resources.eggsStored;
    case 'milk':
      return resources.milkStored;
    case 'flour':
      return resources.flourStored;
    case 'bread':
      return resources.breadStored;
    case 'cheese':
      return resources.cheeseStored;
    case 'pangasius':
      return resources.pangasiusStored;
    case 'carp':
      return resources.carpStored;
  }
}

const PROFESSION_ORDER: ProfessionType[] = [
  'farmer',
  'worker',
  'porter',
  'driver',
  'accountant',
  'retail_sales',
  'wholesale_sales',
  'buyer',
  'manager',
  'fish_manager',
];

function getSalaryScaleRows() {
  return PROFESSION_ORDER.map((profession) => {
    const config = PROFESSION_CONFIG[profession];
    const wages = [config.dailyWage];
    for (let level = 2; level <= 5; level++) {
      wages.push(Math.round(wages[level - 2] * (1 + UNIT_LEVELUP_WAGE_STEP)));
    }
    return {
      profession,
      label: config.label,
      brokerageFee: config.brokerageFee,
      wages,
      canLevelUp: isLeveledProfession(profession),
    };
  });
}

function downloadSalaryScaleCsv(): void {
  const headers = [
    'Chức danh',
    'Phí tuyển dụng Lv.1 (V)',
    ...Array.from({ length: 5 }, (_, index) => [
      `Lương Lv.${index + 1} (V/ngày)`,
      `Lương Lv.${index + 1} sau giảm Kế toán Lv.1 (V/ngày)`,
    ]).flat(),
    'Có cơ chế thăng cấp trong game',
  ];
  const rows = getSalaryScaleRows().map((row) => [
    row.label,
    String(row.brokerageFee),
    ...row.wages.flatMap((wage) => [
      String(wage),
      String(Math.round(wage * (1 - ACCOUNTANT_DISCOUNT_RATE))),
    ]),
    row.canLevelUp ? 'Có (Lv.1 -> Lv.5)' : 'Chưa',
  ]);
  const escapeCsv = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  const url = URL.createObjectURL(
    new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }),
  );
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'freefarm-bang-luong.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

type PriceCatalogTab = 'vehicles' | 'land' | 'seeds' | 'supplies';

interface PriceCatalogGroup {
  id: PriceCatalogTab;
  title: string;
  columns: string[];
  rows: Array<{ item: string; cells: string[] }>;
}

function formatCatalogPrice(value: number): string {
  return `${value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}V`;
}

function formatCatalogDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.round(seconds % 60);
  if (remainder === 0) return `${minutes} phút`;
  if (minutes === 0) return `${remainder} giây`;
  return `${minutes} phút ${remainder} giây`;
}

function getPriceCatalogGroups(
  farmLevel: number,
  accountantDiscountRate = ACCOUNTANT_DISCOUNT_RATE,
  ecoEngineActive = false,
  bioImmunityActive = false,
): PriceCatalogGroup[] {
  const currentFarmLevel = Math.max(1, farmLevel);
  const ecoFactor = ecoEngineActive ? 0.8 : 1;
  const bioMedFactor = bioImmunityActive ? 0.5 : 1;
  const plotRent = Math.round(
    PLOT_RENT_DAILY * (1 + PLOT_RENT_GROWTH_PER_LEVEL * (currentFarmLevel - 1)),
  );
  const plotBuy = Math.round(plotRent * (PLOT_BUY_PRICE / PLOT_RENT_DAILY));
  const livestockUpgradeCosts = Object.entries(PEN_UPGRADE_CONFIG)
    .filter(([level]) => Number(level) > 1)
    .map(([level, config]) => `Lv.${level}: ${formatCatalogPrice(config.upgradeCost)}`)
    .join(' · ');
  const fishUpgradeCosts = Object.entries(FISH_POND_UPGRADE_CONFIG)
    .filter(([level]) => Number(level) > 1)
    .map(([level, config]) => `Lv.${level}: ${formatCatalogPrice(config.upgradeCost)}`)
    .join(' · ');
  const cropTypes: CropType[] = ['wheat', 'corn', 'carrot', 'tomato', 'potato'];
  const penTypes: PenType[] = ['chicken_coop', 'cow_barn'];
  const fishSpecies: FishSpecies[] = ['pangasius', 'carp'];

  return [
    {
      id: 'vehicles',
      title: 'Nhóm 1 — Phương tiện & Máy móc nông nghiệp',
      columns: ['Sức chứa / Công dụng', 'Giá thuê ngày', 'Giá mua đứt (20×)', 'Nơi giao dịch'],
      rows: [
        ...(['wheelbarrow', 'tiller', 'tractor', 'motorbike'] as const).map((type) => {
          const vehicle = VEHICLE_CONFIG[type];
          const effectiveRent =
            type === 'wheelbarrow' ? vehicle.rentDaily : Math.round(vehicle.rentDaily * ecoFactor);
          return {
            item: vehicle.label,
            cells: [
              type === 'motorbike'
                ? `Di chuyển nhanh (${MOTORBIKE_SPEED} ô/s) · Quản lý, Thu mua & Sales > ${MOTORBIKE_AUTO_DISTANCE_THRESHOLD} ô · Tối đa ${MAX_MOTORBIKES}`
                : `${vehicle.capacity} kiện · ${type === 'wheelbarrow' ? 'vận chuyển thủ công' : type === 'tiller' ? 'xới đất' : 'cày ruộng đa năng'}`,
              `${formatCatalogPrice(effectiveRent)}/ngày${type !== 'wheelbarrow' && ecoEngineActive ? ' (Eco -20%)' : ''}`,
              formatCatalogPrice(vehicle.buyPrice),
              type === 'motorbike'
                ? 'Trung tâm Dịch vụ Nông nghiệp / Văn phòng Điều hành'
                : 'Trung tâm Dịch vụ Nông nghiệp',
            ],
          };
        }),
        ...TRUCK_TIER_ORDER.map((tier, index) => {
          const truck = TRUCK_TIER_CONFIG[tier];
          const effectiveRent = Math.round(truck.rentDaily * ecoFactor);
          return {
            item: `${truck.label} (Hạng ${index + 1})`,
            cells: [
              `${truck.capacity} kiện hàng`,
              `${formatCatalogPrice(effectiveRent)}/ngày${ecoEngineActive ? ' (Eco -20%)' : ''}`,
              formatCatalogPrice(truck.buyPrice),
              'Công ty Vận tải',
            ],
          };
        }),
        {
          item: 'Tàu / Ghe chở cá đường thủy',
          cells: [
            `${FISH_BOAT_CAPACITY} cá`,
            `${formatCatalogPrice(Math.round(FISH_BOAT_RENT_DAILY * ecoFactor))}/ngày${ecoEngineActive ? ' (Eco -20%)' : ''}`,
            formatCatalogPrice(FISH_BOAT_BUY_PRICE),
            'Bến Cảng Thủy Sản / Công Ty Vận Tải · tặng ngày thuê đầu ở Lv.6',
          ],
        },
      ],
    },
    {
      id: 'land',
      title: 'Nhóm 2 — Đất đai, Chuồng trại, Ao cá & Xưởng',
      columns: ['Quy mô tối đa', 'Giá thuê ngày', 'Giá mua / xây / nâng cấp', 'Hệ số lũy tiến', 'Ghi chú'],
      rows: [
        {
          item: 'Đất trồng trọt',
          cells: [
            `Tối đa ${TOTAL_PLOT_SLOTS} ô`,
            `${formatCatalogPrice(plotRent)}/ô (Farm Lv.${currentFarmLevel})`,
            `${formatCatalogPrice(plotBuy)}/ô`,
            `${formatCatalogPrice(PLOT_RENT_DAILY)} × [1 + ${PLOT_RENT_GROWTH_PER_LEVEL.toLocaleString('vi-VN')} × (Farm Lv.${currentFarmLevel} − 1)]; mua = ${PLOT_BUY_PRICE / PLOT_RENT_DAILY}× thuê`,
            `Tính từ ${formatCatalogPrice(PLOT_RENT_DAILY)}/ngày ở Lv.1`,
          ],
        },
        ...Array.from({ length: TOTAL_LIVESTOCK_LOTS }, (_, index) => {
          const factor = LIVESTOCK_LOT_PRICE_GROWTH ** index;
          const rent = Math.round(LIVESTOCK_LOT_RENT_DAILY * factor);
          const buy = Math.round(LIVESTOCK_LOT_BUY_PRICE * factor);
          return {
            item: `Lô chăn nuôi #${index + 1}`,
            cells: [
              `Mở từ Lv.2 (+1 chuồng/Lv, max ${TOTAL_LIVESTOCK_LOTS}) · Gà/Bò: ${Object.values(PEN_UPGRADE_CONFIG).map((level) => level.maxAnimals).join('/') } con`,
              `${formatCatalogPrice(rent)}/lô/ngày`,
              `${formatCatalogPrice(buy)}/lô · xây Chuồng Gà ${formatCatalogPrice(PEN_BUILD_COST.chicken_coop)} · Chuồng Bò ${formatCatalogPrice(PEN_BUILD_COST.cow_barn)}`,
              `×${factor.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} mỗi lô thêm (+${Math.round((LIVESTOCK_LOT_PRICE_GROWTH - 1) * 100)}%)`,
              `Nâng cấp chuồng: ${livestockUpgradeCosts}`,
            ],
          };
        }),
        ...Array.from({ length: TOTAL_FISH_POND_LOTS }, (_, index) => {
          const factor = AQUACULTURE_LOT_PRICE_GROWTH ** index;
          const rent = Math.round(FISH_LOT_RENT_DAILY * factor);
          const buy = Math.round(rent * (FISH_LOT_BUY_PRICE / FISH_LOT_RENT_DAILY));
          return {
            item: `Lô ao cá #${index + 1}`,
            cells: [
              `Mở từ Lv.${FISH_POND_REQUIRED_LEVEL} (+1 ao/Lv, max ${TOTAL_FISH_POND_LOTS}) · ${Object.values(FISH_POND_UPGRADE_CONFIG).map((level) => level.maxFish).join('/')} cá/ao`,
              `${formatCatalogPrice(rent)}/ao/ngày`,
              `${formatCatalogPrice(buy)}/ao · đào ao ${formatCatalogPrice(FISH_POND_DIG_COST)}`,
              `×${factor.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} mỗi ao thêm (+${Math.round((AQUACULTURE_LOT_PRICE_GROWTH - 1) * 100)}%)`,
              `Nâng cấp ao: ${fishUpgradeCosts}`,
            ],
          };
        }),
        ...([
          ['windmill', 'Cối Xay Gió'],
          ['bakery', 'Xưởng Làm Bánh Mì'],
          ['cheese_factory', 'Xưởng Làm Phô Mai'],
        ] as const).map(([type, label]) => ({
          item: label,
          cells: [
            `Tối đa ${MAX_WORKERS_PER_PLANT} công nhân/xưởng`,
            `${formatCatalogPrice(PLANT_RENT_DAILY[type])}/ngày`,
            'Chỉ cho thuê mặt bằng',
            'Không áp dụng',
            'Không có giá mua đứt trong cấu hình',
          ],
        })),
      ],
    },
    {
      id: 'seeds',
      title: 'Nhóm 3 — Hạt giống & Con giống',
      columns: ['Yêu cầu Level', 'Giá mua lẻ', 'Giá mua sỉ (-20%)', 'Thời gian lớn', 'Thu hoạch / giá bán'],
      rows: [
        ...cropTypes.map((type) => {
          const crop = CROP_CONFIG[type];
          return {
            item: `Hạt giống ${crop.label}`,
            cells: [
              `Lv.${crop.requiredLevel}`,
              formatCatalogPrice(crop.seedCost),
              formatCatalogPrice(getWholesalePrice(crop.seedCost)),
              formatCatalogDuration(crop.growDuration),
              `${crop.harvestYield} ${crop.label.toLowerCase()}/ô · ${formatCatalogPrice(crop.sellPrice)}/đơn vị`,
            ],
          };
        }),
        ...penTypes.map((type) => {
          const animal = LIVESTOCK_CONFIG[type];
          return {
            item: animal.animalName,
            cells: [
              `Lv.${PEN_REQUIRED_FARM_LEVEL[type]}`,
              formatCatalogPrice(animal.animalPrice),
              formatCatalogPrice(getWholesalePrice(animal.animalPrice)),
              `${formatCatalogDuration(animal.produceDuration)}/chu kỳ`,
              `${animal.productName}: ${formatCatalogPrice(animal.productPrice)}/đơn vị`,
            ],
          };
        }),
        ...fishSpecies.map((species) => {
          const fish = FISH_CONFIG[species];
          return {
            item: `${fish.label} giống`,
            cells: [
              `Lv.${FISH_POND_REQUIRED_LEVEL}`,
              formatCatalogPrice(fish.fryCost),
              formatCatalogPrice(getWholesalePrice(fish.fryCost)),
              formatCatalogDuration(fish.growDuration),
              `Nhà Máy Thủy Sản thu mua cơ bản ${formatCatalogPrice(fish.seafoodPlantPrice)}/con`,
            ],
          };
        }),
      ],
    },
    {
      id: 'supplies',
      title: 'Nhóm 4 — Vật tư tiêu hao, Công cụ & Dịch vụ',
      columns: ['Đơn giá lẻ', 'Đơn giá sỉ (-20%)', 'Mục đích sử dụng', 'Nơi mua / nhận', 'Ghi chú'],
      rows: [
        {
          item: 'Bình tưới nước',
          cells: [
            formatCatalogPrice(SUPPLY_PRICES.wateringCan),
            formatCatalogPrice(getWholesalePrice(SUPPLY_PRICES.wateringCan)),
            'Tưới cây trồng',
            'Chợ Quê / Trung tâm Dịch vụ',
            'Giá sỉ tính theo mức giảm cấu hình',
          ],
        },
        {
          item: 'Dụng cụ vệ sinh ao cá',
          cells: [
            formatCatalogPrice(SUPPLY_PRICES.pondCleanTool),
            formatCatalogPrice(getWholesalePrice(SUPPLY_PRICES.pondCleanTool)),
            'Vệ sinh ao cá',
            'Chợ Quê / Trung tâm Dịch vụ',
            'Giá sỉ tính theo mức giảm cấu hình',
          ],
        },
        {
          item: 'Phân bón',
          cells: [
            `${formatCatalogPrice(SUPPLY_PRICES.fertilizer)}/bao`,
            `${formatCatalogPrice(getWholesalePrice(SUPPLY_PRICES.fertilizer))}/bao`,
            'Bón cho cây trồng',
            'Chợ Quê / Trung tâm Dịch vụ',
            'Giá sỉ tính theo mức giảm cấu hình',
          ],
        },
        {
          item: 'Rơm khô',
          cells: [
            `${formatCatalogPrice(SUPPLY_PRICES.straw)}/đơn vị`,
            `${formatCatalogPrice(getWholesalePrice(SUPPLY_PRICES.straw))}/đơn vị`,
            'Thức ăn cho Bò',
            'Chợ Quê / Trung tâm Dịch vụ',
            'Đơn giá sỉ làm tròn số nguyên trước khi nhân số lượng',
          ],
        },
        {
          item: 'Cám gà',
          cells: [
            `${formatCatalogPrice(SUPPLY_PRICES.chickenFeed)}/bao`,
            `${formatCatalogPrice(getWholesalePrice(SUPPLY_PRICES.chickenFeed))}/bao`,
            'Thức ăn cho Gà',
            'Trung tâm Dịch vụ',
            'Đơn giá sỉ làm tròn số nguyên trước khi nhân số lượng',
          ],
        },
        {
          item: 'Cám nuôi cá',
          cells: [
            `${formatCatalogPrice(SUPPLY_PRICES.fishFeed)}/bao`,
            `${formatCatalogPrice(getWholesalePrice(SUPPLY_PRICES.fishFeed))}/bao`,
            'Thức ăn cho cá',
            'Chợ Quê / Trung tâm Dịch vụ',
            'Giá sỉ làm tròn theo đơn vị như trong game',
          ],
        },
        {
          item: 'Thức ăn cá chuyên biệt',
          cells: [
            `${formatCatalogPrice(SUPPLY_PRICES.specialFishFeed)}/bao`,
            `${formatCatalogPrice(getWholesalePrice(SUPPLY_PRICES.specialFishFeed))}/bao`,
            'Thức ăn tăng tốc nuôi cá',
            'Chợ Quê / Trung tâm Dịch vụ',
            'Giá sỉ làm tròn theo đơn vị như trong game',
          ],
        },
        {
          item: 'Cỏ tươi',
          cells: [
            'Không bán',
            'Không bán',
            'Thức ăn cho Bò',
            'Thu hoạch tại Đồng cỏ',
            'Không có giá mua trong game',
          ],
        },
        {
          item: 'Thuốc chữa bệnh cá',
          cells: [
            `${formatCatalogPrice(Math.round(SUPPLY_PRICES.fishMedicine * bioMedFactor))}/lọ`,
            `${formatCatalogPrice(Math.round(getWholesalePrice(SUPPLY_PRICES.fishMedicine) * bioMedFactor))}/lọ`,
            'Chữa bệnh cho cá tại ao',
            'Trung tâm Dịch vụ Nông nghiệp',
            bioImmunityActive
              ? 'Đã giảm 50% nhờ Kháng Bệnh Tự Nhiên; lưu tại Nhà Kho Thủy Sản'
              : 'Lưu tại Nhà Kho Thủy Sản; cần Quản lý Vùng nuôi cá',
          ],
        },
        {
          item: 'Phí gọi Bác sĩ Thú y',
          cells: [
            `${formatCatalogPrice(Math.round(VET_BASE_FEE * bioMedFactor))}/lần`,
            'Không áp dụng',
            'Khám và chăm sóc vật nuôi',
            'Trung tâm Thú y',
            `Kế toán: ${formatCatalogPrice(Math.round(Math.round(VET_BASE_FEE * bioMedFactor) * (1 - accountantDiscountRate)))}/lần${bioImmunityActive ? ' (đã giảm 50% Kháng Bệnh)' : ''}`,
          ],
        },
      ],
    },
  ];
}

function downloadPriceCatalogCsv(groups: PriceCatalogGroup[]): void {
  const rows = groups.flatMap((group) => [
    [group.title],
    ['Hạng mục', ...group.columns],
    ...group.rows.map((row) => [row.item, ...row.cells]),
    [],
  ]);
  const escapeCsv = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
  const url = URL.createObjectURL(
    new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }),
  );
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'freefarm-bang-gia-chi-phi.csv';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function ProfessionHatIcon({ profession }: { profession: ProfessionType }) {
  if (profession === 'farmer') {
    // Yellow conical straw hat (Nón lá vàng)
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/45 shrink-0"
        title="Nón lá vàng"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path d="M12 4L3 16h18L12 4z" fill="#facc15" stroke="#ca8a04" strokeWidth="1.6" />
          <path d="M2 16.5h20" stroke="#eab308" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  if (profession === 'worker') {
    // Orange safety helmet (Mũ bảo hộ cam)
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-orange-500/20 border border-orange-400/45 shrink-0"
        title="Mũ bảo hộ cam"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path
            d="M5 14a7 7 0 0114 0H5z"
            fill="#f97316"
            stroke="#fb923c"
            strokeWidth="1.5"
          />
          <path d="M11 6h2v8h-2z" fill="#fed7aa" />
          <path d="M3 15h18" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  if (profession === 'driver') {
    // Blue baseball cap (Mũ lưỡi trai xanh)
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500/20 border border-blue-400/45 shrink-0"
        title="Mũ lưỡi trai xanh"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path
            d="M4 14a6.5 6.5 0 0113 0H4z"
            fill="#2563eb"
            stroke="#60a5fa"
            strokeWidth="1.5"
          />
          <path d="M16 14h5l-2 2.5H4" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  if (profession === 'porter') {
    // High-vis vest & canvas cap (Công nhân khuân vác)
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/50 shrink-0"
        title="Áo gilê bảo hộ · Mũ vải"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path d="M5 13a7 7 0 0114 0H5z" fill="#d97706" stroke="#fbbf24" strokeWidth="1.4" />
          <rect x="6" y="14" width="12" height="6" rx="1" fill="#eab308" stroke="#fef08a" strokeWidth="1.1" />
          <path d="M9 14v6M15 14v6" stroke="#b45309" strokeWidth="1.2" />
        </svg>
      </span>
    );
  }
  if (profession === 'buyer') {
    // Purple/gold cap & clipboard (Nhân viên thu mua)
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-400/50 shrink-0"
        title="Mũ lưỡi trai tím/vàng · Áo tím"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path d="M4 13.5a6.5 6.5 0 0113 0H4z" fill="#7c3aed" stroke="#facc15" strokeWidth="1.5" />
          <path d="M16 13.5h4.5l-1.8 2H4" stroke="#facc15" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="7" y="16.5" width="10" height="4.5" rx="1" fill="#a855f7" />
        </svg>
      </span>
    );
  }
  if (profession === 'retail_sales') {
    // Sky blue apron & price board (Nhân viên bán lẻ)
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-300/50 shrink-0"
        title="Áo xanh da trời · Tạp dề & Bảng giá"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path d="M6 6h12l2 4v10H4V10l2-4z" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.3" />
          <rect x="8" y="11" width="8" height="8" rx="1" fill="#f8fafc" stroke="#0284c7" strokeWidth="1.1" />
          <path d="M10 14h4M10 16.5h4" stroke="#0284c7" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  if (profession === 'wholesale_sales') {
    // Navy blazer & briefcase (Nhân viên bán sỉ)
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-300/50 shrink-0"
        title="Vest xanh đen · Cà vạt · Cặp hồ sơ"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path d="M6 6h12l2 4v10H4V10l2-4z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
          <path d="M12 7l-1.4 3 1.4 5.5L13.4 10 12 7z" fill="#38bdf8" />
          <rect x="13.5" y="13" width="6" height="5" rx="0.8" fill="#92400e" stroke="#f59e0b" strokeWidth="0.9" />
        </svg>
      </span>
    );
  }
  if (profession === 'manager') {
    // Crisp white collared shirt & tie + clipboard
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-300/50 shrink-0"
        title="Áo sơ mi trắng · Cà vạt · Sổ ghi chép"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path
            d="M6 6h12l2 4v10H4V10l2-4z"
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth="1.4"
          />
          <path d="M12 7l-1.5 3 1.5 6 1.5-6L12 7z" fill="#1d4ed8" />
        </svg>
      </span>
    );
  }
  if (profession === 'fish_manager') {
    // Sky-blue bucket / safety hat (Mũ xanh nước biển)
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-400/50 shrink-0"
        title="Mũ xanh nước biển · Áo ghile thủy sản"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path
            d="M6 13a6 6 0 0112 0H6z"
            fill="#0284c7"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <path d="M3.5 14h17l-1.5 2H5l-1.5-2z" fill="#0ea5e9" stroke="#7dd3fc" strokeWidth="1.2" />
          <circle cx="12" cy="10" r="1.4" fill="#e0f2fe" />
        </svg>
      </span>
    );
  }
  // Accountant: Gray suit / glasses badge
  return (
    <span
      className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-500/25 border border-slate-400/45 shrink-0"
      title="Kính & Áo vest xám"
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
        <circle cx="8" cy="12" r="3.2" stroke="#cbd5e1" strokeWidth="1.7" fill="#334155" />
        <circle cx="16" cy="12" r="3.2" stroke="#cbd5e1" strokeWidth="1.7" fill="#334155" />
        <path d="M11.2 12h1.6" stroke="#cbd5e1" strokeWidth="1.7" />
      </svg>
    </span>
  );
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const toastSeqRef = useRef(1);
  const lastSyncedPlotIdRef = useRef<string | null>(null);
  const lastSyncedPenIdRef = useRef<string | null>(null);
  const lastSyncedProcIdRef = useRef<string | null>(null);
  const lastSyncedPondIdRef = useRef<string | null>(null);

  const [resources, setResources] = useState<GameResources>({
    gold: 60,
    wheatSeeds: 5,
    cornSeeds: 0,
    carrotSeeds: 0,
    tomatoSeeds: 0,
    potatoSeeds: 0,
    wateringCansTotal: 2,
    wateringCansAvailable: 2,
    wateringCansInUse: 0,
    pondCleanToolsTotal: 1,
    pondCleanToolsAvailable: 1,
    fertilizerBags: 10,
    strawStored: 0,
    freshGrassStored: 0,
    chickenFeedBags: 0,
    fishFeedBags: 0,
    specialFishFeedBags: 0,
    fishMedicineBottles: 0,
    wheatStored: 0,
    cornStored: 0,
    carrotStored: 0,
    tomatoStored: 0,
    potatoStored: 0,
    eggsStored: 0,
    milkStored: 0,
    flourStored: 0,
    breadStored: 0,
    cheeseStored: 0,
    pangasiusStored: 0,
    carpStored: 0,
    pangasiusFryStored: 0,
    carpFryStored: 0,
    availableFishFryCapacity: 0,
    cleanEmptyPondCount: 0,
    reservedPangasius: 0,
    reservedCarp: 0,
    fishFryProposals: [],
    fishManagerQueueCount: 0,
    fishManagerQueuedCost: 0,
    buyerProposal: null,
    chickenCount: 0,
    cowCount: 0,
    fishCount: 0,
    farmerCount: 1,
    staffCounts: {
      farmer: 1,
      worker: 0,
      porter: 0,
      driver: 0,
      accountant: 0,
      manager: 0,
      buyer: 0,
      retail_sales: 0,
      wholesale_sales: 0,
      fish_manager: 0,
    },
    vehicleCount: 1,
    wheelbarrowsOwned: 1,
    wheelbarrowsRented: 0,
    wheelbarrowsInUse: 0,
    wheelbarrowsIdle: 1,
    tillerCount: 1,
    tillersOwned: 1,
    tillersRented: 0,
    tillersInUse: 0,
    tillersIdle: 1,
    tractorCount: 0,
    tractorsOwned: 0,
    tractorsRented: 0,
    tractorsInUse: 0,
    tractorsIdle: 0,
    motorbikeCount: 0,
    motorbikesOwned: 0,
    motorbikesRented: 0,
    motorbikesInUse: 0,
    motorbikesIdle: 0,
    bossRidingMotorbike: false,
    truckCount: 0,
    truckLightCount: 0,
    truckMediumCount: 0,
    truckHeavyCount: 0,
    truckMegaCount: 0,
    salesLogisticsAlert: null,
    serviceTruckBusy: false,
    serviceTruckStatus: 'Đang đậu tại bãi Trung tâm Dịch vụ',
    activeSeedType: 'wheat',
    gameDay: 1,
    dayElapsed: 0,
    clockText: '06:00',
    dailyWagesRaw: 12,
    dailyWagesNet: 12,
    dailyVehicleRent: 0,
    dailyLandRent: 0,
    dailyFactoryRent: 0,
    vipBonusPct: 0,
    fishBoatStatus: 'Đang neo tại Bến Xuất Cá',
    maturePondFishCount: { pangasius: 0, carp: 0 },
    unlockedLandCount: 0,
    unlockedPlotCount: 4,
    maxPlotsForLevel: 4,
    unlockedLivestockLotCount: 0,
    maxPensForLevel: 0,
    unlockedFishLotCount: 0,
    maxPondsForLevel: 0,
    wageDebt: 0,
    isOnStrike: false,
    hasAccountant: false,
    vetNeededCount: 0,
    bankDebt: 0,
    bankDefaulted: false,
    bankMaxDaysElapsed: 0,
    taxableRevenuePeriod: 0,
    estimatedNextTax: 0,
    taxOwed: 0,
    taxPenalty: 0,
    taxOverdue: false,
    daysUntilNextTax: TAX_CYCLE_DAYS - 1,
    farmXp: 0,
    farmLevel: 1,
    farmLevelTitle: FARM_LEVEL_TITLES[1],
    farmLevelPrevXp: 0,
    farmNextLevelXp: 100,
    farmLevelProgressPct: 0,
    farmNextUnlockText: FARM_LEVEL_UNLOCKS[2],
    reserveLimits: { ...DEFAULT_RESERVE_LIMITS },
    allocationConfig: { ...DEFAULT_INVENTORY_ALLOCATION_CONFIG },
    inventoryAllocations: [],
    autoCloseB2BContracts: true,
    dailyColdStorageRent: 0,
    currentSeason: 'spring',
    seasonDay: 1,
    seasonYear: 1,
    weatherType: 'spring_breeze',
    tomorrowWeatherType: 'spring_breeze',
    seasonLabel: SEASON_META.spring.label,
    weatherLabel: WEATHER_META.spring_breeze.label,
    tomorrowWeatherLabel: WEATHER_META.spring_breeze.label,
    seasonEffectSummary: SEASON_META.spring.effectSummary,
    marketMultipliers: {},
    marketPrices: [],
    coldStorage: {
      unlocked: false,
      owned: false,
      rented: false,
      active: false,
      capacity: COLD_STORAGE_CAPACITY,
      used: 0,
      rentDaily: COLD_STORAGE_RENT_DAILY,
      buyPrice: COLD_STORAGE_BUY_PRICE,
      autoSellThreshold: 0,
      inventory: {},
      stashTargets: {},
      estimatedBaseValue: 0,
      estimatedDynamicValue: 0,
    },
    canteenMode: 'CASH',
    canteenFoodBuffer: 0,
    unpaidMealCost: 0,
    totalMealsServed: 0,
    todayMealsServed: 0,
    canteenFoodQueue: [],
    candidateRefreshCountToday: 0,
    hasResearchLab: false,
    researchLabUnlocked: false,
    unlockedTechs: [],
    activeResearchId: null,
    researchTimer: 0,
    researchDuration: 0,
    vetFee: VET_BASE_FEE,
    fishMedicinePrice: SUPPLY_PRICES.fishMedicine,
    fishMedicineWholesalePrice: getWholesalePrice(SUPPLY_PRICES.fishMedicine),
    bioImmunityActive: false,
    frostResistantActive: false,
    superYieldActive: false,
    ecoEngineDiscountActive: false,
    autoSprinklerActive: false,
    execTrainingActive: false,
  });

  const [hireCandidates, setHireCandidates] = useState<
    Record<'farmer' | 'worker', UnitCandidateOffer>
  >({
    farmer: {
      profession: 'farmer',
      level: 1,
      brokerageFee: PROFESSION_CONFIG.farmer.brokerageFee,
      dailyWage: PROFESSION_CONFIG.farmer.dailyWage,
      workSpeedPct: 100,
    },
    worker: {
      profession: 'worker',
      level: 1,
      brokerageFee: PROFESSION_CONFIG.worker.brokerageFee,
      dailyWage: PROFESSION_CONFIG.worker.dailyWage,
      workSpeedPct: 100,
    },
  });

  const [bankSummary, setBankSummary] = useState<BankSummary>({
    creditLimit: BANK_MAX_CREDIT,
    principalDebt: 0,
    accruedInterest: 0,
    totalDebt: 0,
    availableCredit: BANK_MAX_CREDIT,
    interestRate: BANK_BASE_INTEREST_RATE,
    hasAccountant: false,
    isDefaulted: false,
    maxTermDays: BANK_LOAN_TERM_DAYS,
    maxDaysOverdue: 0,
    loans: [],
    seizedAsset: null,
  });

  const [taxSummary, setTaxSummary] = useState<TaxSummary>({
    taxRate: TAX_RATE,
    cycleDays: TAX_CYCLE_DAYS,
    accountantDiscountRate: TAX_ACCOUNTANT_DISCOUNT,
    latePenaltyDailyRate: TAX_LATE_PENALTY_DAILY,
    graceDays: TAX_GRACE_DAYS,
    taxableRevenuePeriod: 0,
    estimatedNextTax: 0,
    daysRemainingInCycle: TAX_CYCLE_DAYS - 1,
    nextTaxDay: TAX_CYCLE_DAYS,
    pendingTaxPrincipal: 0,
    pendingTaxPenalty: 0,
    totalTaxOwed: 0,
    accountantDiscountedPayable: 0,
    totalTaxPaid: 0,
    taxNoticeDay: null,
    daysSinceNotice: 0,
    isOverdue: false,
    hasActiveAccountant: false,
    accountantFilingNow: false,
  });

  const [finance, setFinance] = useState<FinanceSummary>({
    hasAccountant: false,
    discountActive: false,
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    categoryBreakdown: {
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
    },
    dailyLedgers: [],
    projectedDailyWages: 12,
    projectedDiscountedWages: 12,
    projectedVehicleRent: 0,
    projectedLandRent: 0,
    projectedFactoryRent: 0,
    projectedColdStorageRent: 0,
    wageDebt: 0,
    totalMealsServed: 0,
    unpaidMealCost: 0,
    transactions: [],
  });
  const [ledgerDayFilter, setLedgerDayFilter] = useState<number | 'all'>('all');

  const [livestockLotsList, setLivestockLotsList] = useState<LivestockLotSummary[]>([]);
  const [fishPondsList, setFishPondsList] = useState<FishPondSummary[]>([]);
  const [fishBoat, setFishBoat] = useState<FishBoatSummary | null>(null);
  const [vehiclesList, setVehiclesList] = useState<VehicleSummary[]>([]);
  const [contracts, setContracts] = useState<SupermarketContract[]>([]);
  const [contractsTab, setContractsTab] = useState<'b2b' | 'vip'>('b2b');
  const [selectedTruckId, setSelectedTruckId] = useState<string | null>(null);
  const [truckLoadDraft, setTruckLoadDraft] = useState<Record<TruckCargoKey, number>>({
    wheat: 0,
    corn: 0,
    carrot: 0,
    tomato: 0,
    potato: 0,
    eggs: 0,
    milk: 0,
    flour: 0,
    bread: 0,
    cheese: 0,
    pangasius: 0,
    carp: 0,
  });
  const [landModalTab, setLandModalTab] = useState<'plots' | 'livestock' | 'fish'>('plots');
  const [focusedPlotId, setFocusedPlotId] = useState<string>('plot-4');
  const [focusedLivestockLotId, setFocusedLivestockLotId] = useState<string>('lot-livestock-1');
  const [focusedFishPondId, setFocusedFishPondId] = useState<string>('fish-lot-1');
  const [marketSellQty, setMarketSellQty] = useState<Record<MarketSellItemKey, number>>({
    wheat: 1,
    corn: 1,
    carrot: 1,
    tomato: 1,
    potato: 1,
    eggs: 1,
    milk: 1,
    straw: 1,
    freshGrass: 1,
    chickenFeed: 1,
    fishFeed: 1,
    specialFishFeed: 1,
    flour: 1,
    bread: 1,
    cheese: 1,
    pangasius: 1,
    carp: 1,
  });
  const [agriCart, setAgriCart] = useState<Required<AgriSupplyOrder>>({
    wheatSeeds: 0,
    cornSeeds: 0,
    carrotSeeds: 0,
    tomatoSeeds: 0,
    potatoSeeds: 0,
    fertilizerBags: 0,
    wateringCans: 0,
    pondCleanTools: 0,
    chickenFeedBags: 0,
    fishFeedBags: 0,
    specialFishFeedBags: 0,
    fishMedicineBottles: 0,
    strawStored: 0,
    pangasiusFry: 0,
    carpFry: 0,
  });

  const [selectionInfo, setSelectionInfo] = useState<{
    count: number;
    hasBoss: boolean;
    farmerCount: number;
    hasVehicleAttached: boolean;
    attachedVehicleType: VehicleType | null;
  }>({
    count: 0,
    hasBoss: false,
    farmerCount: 0,
    hasVehicleAttached: false,
    attachedVehicleType: null,
  });

  const [inspector, setInspector] = useState<{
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
  }>({
    selectedPlot: null,
    selectedPen: null,
    selectedProcessor: null,
    selectedFishPond: null,
    selectedFarmer: null,
    farmers: [],
    plots: [],
    pens: [],
    processors: [],
    livestockLots: [],
    fishPonds: [],
  });

  const [assignMode, setAssignMode] = useState<'plot' | 'pen' | 'proc' | 'fish'>('plot');
  const [assignPlotId, setAssignPlotId] = useState<string>('plot-0');
  const [assignPenId, setAssignPenId] = useState<string>('');
  const [assignPondId, setAssignPondId] = useState<string>('fish-lot-1');
  const [assignProcId, setAssignProcId] = useState<string>('proc-windmill');
  const [assignFarmerId, setAssignFarmerId] = useState<string>('farmer-1');
  const [assignWorkerId, setAssignWorkerId] = useState<string>('');
  const [assignCropType, setAssignCropType] = useState<CropType>('wheat');
  const [assignRecipeId, setAssignRecipeId] = useState<ProcessingRecipeId>('flour');

  const [marquee, setMarquee] = useState<SelectionBoxRect>({
    active: false,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const [activeShop, setActiveShop] = useState<ServiceModalType | null>(null);
  const [officeTab, setOfficeTab] = useState<'allocation' | 'market'>('allocation');
  const [barnTab, setBarnTab] = useState<'inventory' | 'reserve'>('inventory');
  const [financeOpen, setFinanceOpen] = useState(false);
  const [hrOpen, setHrOpen] = useState(false);
  const [salaryScaleOpen, setSalaryScaleOpen] = useState(false);
  const [priceCatalogOpen, setPriceCatalogOpen] = useState(false);
  const [priceCatalogTab, setPriceCatalogTab] = useState<PriceCatalogTab>('vehicles');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [buyerProposalOpen, setBuyerProposalOpen] = useState(false);
  const lastSeenBuyerProposalIdRef = useRef<string | null>(null);
  const [guideTab, setGuideTab] = useState<'controls' | 'roles' | 'finance' | 'quickstart'>(
    'controls',
  );
  const [autoShowGuideOnNewGame, setAutoShowGuideOnNewGame] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('freefarm_auto_show_guide_new_game');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const settingsMenuRef = useRef<HTMLDivElement>(null);
  const [dismissTarget, setDismissTarget] = useState<FarmerSummary | null>(null);
  const dismissTargetRef = useRef<FarmerSummary | null>(null);
  dismissTargetRef.current = dismissTarget;
  const modalOpenStateRef = useRef(false);
  modalOpenStateRef.current = Boolean(
    dismissTarget ||
      activeShop ||
      financeOpen ||
      hrOpen ||
      assignModalOpen ||
      settingsOpen ||
      guideOpen ||
      buyerProposalOpen,
  );
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 5>(1);
  const [muted, setMuted] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingTextItem[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches
    );
  });
  const [isPortrait, setIsPortrait] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false,
  );
  const [portraitBannerDismissed, setPortraitBannerDismissed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
  });
  const [touchMarqueeMode, setTouchMarqueeMode] = useState(false);

  useEffect(() => {
    const syncViewportAndFullscreen = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
      if (!portrait) {
        setPortraitBannerDismissed(false);
      }
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
      setIsTouchDevice(
        'ontouchstart' in window ||
          navigator.maxTouchPoints > 0 ||
          window.matchMedia('(pointer: coarse)').matches,
      );
    };

    syncViewportAndFullscreen();
    window.addEventListener('resize', syncViewportAndFullscreen);
    window.addEventListener('orientationchange', syncViewportAndFullscreen);
    document.addEventListener('fullscreenchange', syncViewportAndFullscreen);
    document.addEventListener('webkitfullscreenchange', syncViewportAndFullscreen);
    return () => {
      window.removeEventListener('resize', syncViewportAndFullscreen);
      window.removeEventListener('orientationchange', syncViewportAndFullscreen);
      document.removeEventListener('fullscreenchange', syncViewportAndFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncViewportAndFullscreen);
    };
  }, []);

  const toggleFullscreen = async () => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const rootEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else {
        if (rootEl.requestFullscreen) {
          await rootEl.requestFullscreen();
        } else if (rootEl.webkitRequestFullscreen) {
          await rootEl.webkitRequestFullscreen();
        }
        if (isTouchDevice) {
          try {
            await (
              screen.orientation as ScreenOrientation & {
                lock?: (orientation: string) => Promise<void>;
              }
            )?.lock?.('landscape');
          } catch {
            // Safari/desktop browsers may disallow orientation.lock
          }
        }
      }
    } catch {
      // Ignore fullscreen denial when unsupported or outside trusted gesture
    }
  };

  const handleToggleTouchMarquee = () => {
    setTouchMarqueeMode((prev) => {
      const next = !prev;
      engineRef.current?.setTouchMarqueeMode(next);
      return next;
    });
  };

  const handleClearAllSelection = () => {
    engineRef.current?.clearSelection();
    setTouchMarqueeMode(false);
    engineRef.current?.setTouchMarqueeMode(false);
  };

  const handleToggleAutoShowGuide = (next: boolean) => {
    setAutoShowGuideOnNewGame(next);
    try {
      window.localStorage.setItem('freefarm_auto_show_guide_new_game', String(next));
    } catch {
      // ignore storage errors
    }
  };

  const openShopModal = (shop: ServiceModalType) => {
    setFinanceOpen(false);
    setHrOpen(false);
    setAssignModalOpen(false);
    setSettingsOpen(false);
    setGuideOpen(false);
    setBuyerProposalOpen(false);
    setDismissTarget(null);
    if (shop === 'barn') {
      setBarnTab('inventory');
    }
    setActiveShop(shop);
  };

  const openBarnReserveModal = () => {
    openShopModal('barn');
    setBarnTab('reserve');
  };

  const openFinanceModal = () => {
    setActiveShop(null);
    setHrOpen(false);
    setAssignModalOpen(false);
    setSettingsOpen(false);
    setGuideOpen(false);
    setBuyerProposalOpen(false);
    setDismissTarget(null);
    setFinanceOpen(true);
  };

  const openHrModal = () => {
    setActiveShop(null);
    setFinanceOpen(false);
    setAssignModalOpen(false);
    setSettingsOpen(false);
    setGuideOpen(false);
    setBuyerProposalOpen(false);
    setDismissTarget(null);
    setHrOpen(true);
  };

  const openAssignModal = (mode?: 'plot' | 'pen' | 'proc' | 'fish') => {
    if (mode) setAssignMode(mode);
    setActiveShop(null);
    setFinanceOpen(false);
    setHrOpen(false);
    setSettingsOpen(false);
    setGuideOpen(false);
    setBuyerProposalOpen(false);
    setDismissTarget(null);
    setAssignModalOpen(true);
  };

  const openGuideModal = (
    tab: 'controls' | 'roles' | 'finance' | 'quickstart' = 'controls',
  ) => {
    setActiveShop(null);
    setFinanceOpen(false);
    setHrOpen(false);
    setAssignModalOpen(false);
    setSettingsOpen(false);
    setBuyerProposalOpen(false);
    setDismissTarget(null);
    setGuideTab(tab);
    setGuideOpen(true);
  };

  const openBuyerProposalModal = () => {
    setActiveShop(null);
    setFinanceOpen(false);
    setHrOpen(false);
    setAssignModalOpen(false);
    setSettingsOpen(false);
    setGuideOpen(false);
    setDismissTarget(null);
    setBuyerProposalOpen(true);
  };

  useEffect(() => {
    if (!settingsOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [settingsOpen]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const hasExistingSave = new SaveManager().load() !== null;
    if (!hasExistingSave) {
      try {
        const storedPref = window.localStorage.getItem('freefarm_auto_show_guide_new_game');
        if (storedPref === null || storedPref === 'true') {
          setGuideOpen(true);
        }
      } catch {
        setGuideOpen(true);
      }
    }

    const engine = new GameEngine(
      container,
      {
        onStateChange: (next) => {
          setResources(next);
          if (
            next.buyerProposal &&
            next.buyerProposal.status === 'pending' &&
            next.buyerProposal.id !== lastSeenBuyerProposalIdRef.current
          ) {
            lastSeenBuyerProposalIdRef.current = next.buyerProposal.id;
            if (!modalOpenStateRef.current) {
              setBuyerProposalOpen(true);
            }
          }
        },
        onFinanceChange: (next) => setFinance(next),
        onBankChange: (next) => setBankSummary(next),
        onTaxChange: (next) => setTaxSummary(next),
        onExpansionChange: (_lots, vehicles, livestockLots, fishPonds) => {
          setVehiclesList(vehicles);
          if (livestockLots) setLivestockLotsList(livestockLots);
          if (fishPonds) setFishPondsList(fishPonds);
        },
        onContractsChange: (next) => setContracts(next),
        onCandidatesChange: (next) => setHireCandidates(next),
        onFishBoatChange: (next) => setFishBoat(next),
        onTruckSelect: (truckId) => setSelectedTruckId(truckId),
        onOpenLandModal: (plotId) => {
          setFocusedPlotId(plotId);
          setLandModalTab('plots');
        },
        onOpenLivestockLotModal: (lotId) => {
          setFocusedLivestockLotId(lotId);
          setLandModalTab('livestock');
        },
        onOpenFishPondModal: (pondId) => {
          setFocusedFishPondId(pondId);
          setLandModalTab('fish');
        },
        onSelectionChange: (ids, hasBoss, farmerCount, hasVehicleAttached, attachedVehicleType) =>
          setSelectionInfo({
            count: ids.length,
            hasBoss,
            farmerCount,
            hasVehicleAttached,
            attachedVehicleType,
          }),
        onInspectorChange: (next) => {
          setInspector(next);
          if (next.livestockLots) setLivestockLotsList(next.livestockLots);
          if (next.fishPonds) setFishPondsList(next.fishPonds);
          const unlockedPlots = next.plots.filter((p) => !p.locked);
          if (unlockedPlots.length > 0) {
            setAssignPlotId((cur) =>
              unlockedPlots.some((p) => p.id === cur) ? cur : unlockedPlots[0].id,
            );
          }
          if (next.pens.length > 0) {
            setAssignPenId((cur) => (next.pens.some((p) => p.id === cur) ? cur : next.pens[0].id));
          } else {
            setAssignPenId('');
          }
          if (next.fishPonds.length > 0) {
            setAssignPondId((cur) =>
              next.fishPonds.some((p) => p.id === cur) ? cur : next.fishPonds[0].id,
            );
          }
          const nextPlotId = next.selectedPlot?.id ?? null;
          if (nextPlotId !== lastSyncedPlotIdRef.current) {
            lastSyncedPlotIdRef.current = nextPlotId;
            if (next.selectedPlot && !next.selectedPlot.locked) {
              setAssignMode('plot');
              setAssignPlotId(next.selectedPlot.id);
              setAssignCropType(next.selectedPlot.assignedCropType);
              if (next.selectedPlot.assignedFarmerId) {
                setAssignFarmerId(next.selectedPlot.assignedFarmerId);
              }
            }
          }
          const nextPenId = next.selectedPen?.id ?? null;
          if (nextPenId !== lastSyncedPenIdRef.current) {
            lastSyncedPenIdRef.current = nextPenId;
            if (next.selectedPen) {
              setAssignMode('pen');
              setAssignPenId(next.selectedPen.id);
              if (next.selectedPen.assignedFarmerId) {
                setAssignFarmerId(next.selectedPen.assignedFarmerId);
              }
            }
          }
          const nextPondId = next.selectedFishPond?.id ?? null;
          if (nextPondId !== lastSyncedPondIdRef.current) {
            lastSyncedPondIdRef.current = nextPondId;
            if (next.selectedFishPond) {
              setAssignMode('fish');
              setAssignPondId(next.selectedFishPond.id);
              if (next.selectedFishPond.assignedFarmerId) {
                setAssignFarmerId(next.selectedFishPond.assignedFarmerId);
              }
            }
          }
          const nextProcId = next.selectedProcessor?.id ?? null;
          if (nextProcId !== lastSyncedProcIdRef.current) {
            lastSyncedProcIdRef.current = nextProcId;
            if (next.selectedProcessor) {
              setAssignMode('proc');
              setAssignProcId(next.selectedProcessor.id);
              setAssignRecipeId(
                next.selectedProcessor.pendingRecipe ?? next.selectedProcessor.activeRecipe,
              );
              const unassignedWorker = next.farmers.find(
                (f) =>
                  f.profession === 'worker' &&
                  !next.selectedProcessor!.assignedWorkerIds.includes(f.id),
              );
              if (unassignedWorker) {
                setAssignWorkerId(unassignedWorker.id);
              } else if (next.selectedProcessor.assignedWorkerIds[0]) {
                setAssignWorkerId(next.selectedProcessor.assignedWorkerIds[0]);
              }
            }
          }
          if (next.farmers.length > 0) {
            setAssignFarmerId((cur) =>
              next.farmers.some((f) => f.id === cur) ? cur : next.farmers[0].id,
            );
            const workers = next.farmers.filter((f) => f.profession === 'worker');
            if (workers.length > 0) {
              setAssignWorkerId((cur) =>
                workers.some((w) => w.id === cur) ? cur : workers[0].id,
              );
            } else {
              setAssignWorkerId('');
            }
          }
        },
        onOpenShop: (shop) => {
          setFinanceOpen(false);
          setHrOpen(false);
          setAssignModalOpen(false);
          setSettingsOpen(false);
          setGuideOpen(false);
          setBuyerProposalOpen(false);
          setDismissTarget(null);
          if (shop === 'barn') {
            setBarnTab('inventory');
          }
          setActiveShop(shop);
        },
        onOpenHrDashboard: () => {
          setActiveShop(null);
          setFinanceOpen(false);
          setAssignModalOpen(false);
          setSettingsOpen(false);
          setGuideOpen(false);
          setBuyerProposalOpen(false);
          setDismissTarget(null);
          setHrOpen(true);
        },
        onCloseShops: () => {
          setActiveShop(null);
        },
        onFloatingText: (worldPos: THREE.Vector3, text: string, tone: FloatingTextTone) => {
          const id = toastSeqRef.current++;
          const screen = engine.projectToScreen(worldPos);
          setFloatingTexts((prev) => [
            ...prev.slice(-14),
            {
              id,
              text,
              tone,
              x: screen.x,
              y: screen.y,
              worldPos: worldPos.clone(),
              createdAt: performance.now(),
            },
          ]);
          window.setTimeout(() => {
            setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
          }, 1550);
        },
        onAutoSave: (savedAt) => setLastSavedAt(savedAt),
      },
      (rect) => setMarquee(rect),
      (lost) => setContextLost(lost),
    );

    engineRef.current = engine;

    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (dismissTargetRef.current) {
          setDismissTarget(null);
          return;
        }
        if (modalOpenStateRef.current) {
          setActiveShop(null);
          setFinanceOpen(false);
          setHrOpen(false);
          setAssignModalOpen(false);
          setSettingsOpen(false);
          setGuideOpen(false);
          setBuyerProposalOpen(false);
          return;
        }
        engineRef.current?.clearSelection();
      } else if (e.code === 'KeyH') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);

    return () => {
      window.removeEventListener('keydown', handleGlobalKey);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleSpeedToggle = () => {
    const next: 1 | 2 | 5 = speed === 1 ? 2 : speed === 2 ? 5 : 1;
    setSpeed(next);
    if (engineRef.current) {
      engineRef.current.timeScale = next;
    }
  };

  const handleMuteToggle = () => {
    const next = !muted;
    setMuted(next);
    if (engineRef.current) {
      engineRef.current.setMuted(next);
    }
  };

  const handleAssignSubmit = () => {
    if (assignMode === 'pen') {
      if (assignPenId) {
        engineRef.current?.assignPenTask(assignPenId, assignFarmerId);
      }
    } else if (assignMode === 'fish') {
      engineRef.current?.assignFishPondTask(assignPondId, assignFarmerId);
    } else if (assignMode === 'proc') {
      if (assignWorkerId) {
        engineRef.current?.assignProcessorTask(assignProcId, assignWorkerId, assignRecipeId);
      }
    } else {
      engineRef.current?.assignPlotTask(assignPlotId, assignFarmerId, assignCropType);
    }
  };

  const savedTimeText = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  const selectionLabel =
    selectionInfo.count === 0
      ? inspector.selectedPlot
        ? `${inspector.selectedPlot.label} (${inspector.selectedPlot.statusText})`
        : inspector.selectedPen
          ? `${inspector.selectedPen.label} (${inspector.selectedPen.statusText})`
          : inspector.selectedFishPond
            ? `${inspector.selectedFishPond.label} (${inspector.selectedFishPond.statusText})`
            : inspector.selectedProcessor
              ? `${inspector.selectedProcessor.label} (${inspector.selectedProcessor.statusText})`
              : 'Chưa chọn nhân vật / khu vực'
      : selectionInfo.hasBoss && selectionInfo.farmerCount > 0
        ? resources.bossRidingMotorbike
          ? `Ông Chủ (Xe Máy) + ${selectionInfo.farmerCount} Nhân viên`
          : `Ông Chủ + ${selectionInfo.farmerCount} Nhân viên`
        : selectionInfo.hasBoss
          ? resources.bossRidingMotorbike
            ? `Ông Chủ (Đang lái Xe Máy · ${MOTORBIKE_SPEED} ô/s)`
            : 'Ông Chủ (Quản lý & Giao dịch)'
          : selectionInfo.hasVehicleAttached
            ? `${selectionInfo.farmerCount} Nhân sự · ${
                selectionInfo.attachedVehicleType === 'truck'
                  ? 'Xe Tải Chở Hàng'
                  : selectionInfo.attachedVehicleType === 'motorbike'
                    ? `Xe Máy (${MOTORBIKE_SPEED} ô/s)`
                    : selectionInfo.attachedVehicleType === 'tractor'
                      ? 'Máy Cày Đa Năng'
                      : selectionInfo.attachedVehicleType === 'tiller'
                        ? 'Máy Xới Đất'
                        : 'Xe Cút Kít'
              }`
            : inspector.selectedFarmer
              ? `${inspector.selectedFarmer.name} (${inspector.selectedFarmer.professionLabel})`
              : `${selectionInfo.farmerCount} Nhân sự`;

  const showContextPanel =
    Boolean(
      inspector.selectedFarmer ||
        inspector.selectedPlot ||
        inspector.selectedPen ||
        inspector.selectedFishPond ||
        inspector.selectedProcessor ||
        selectionInfo.count > 0,
    ) &&
    !activeShop &&
    !financeOpen &&
    !hrOpen &&
    !buyerProposalOpen &&
    !assignModalOpen &&
    !guideOpen;
  const activeInspectPlot =
    inspector.selectedPlot && !inspector.selectedPlot.locked
      ? inspector.selectedPlot
      : inspector.plots.find((p) => p.id === assignPlotId && !p.locked) ?? null;
  const activeInspectPen =
    inspector.selectedPen ?? inspector.pens.find((p) => p.id === assignPenId) ?? null;
  const activeInspectPond =
    inspector.selectedFishPond ?? inspector.fishPonds.find((p) => p.id === assignPondId) ?? null;
  const activeInspectProc =
    inspector.selectedProcessor ?? inspector.processors.find((p) => p.id === assignProcId) ?? null;
  const factoryWorkers = inspector.farmers.filter((f) => f.profession === 'worker');

  const chickenPens = inspector.pens.filter((p) => p.type === 'chicken_coop');
  const cowPens = inspector.pens.filter((p) => p.type === 'cow_barn');
  const totalChickenMax = chickenPens.reduce((sum, p) => sum + p.maxAnimals, 0);
  const totalCowMax = cowPens.reduce((sum, p) => sum + p.maxAnimals, 0);
  const accountantOperatingDiscount = finance.hasAccountant ? ACCOUNTANT_DISCOUNT_RATE : 0;
  const afterAccountantDiscount = (price: number) =>
    Math.round(price * (1 - accountantOperatingDiscount));

  const vetFee = resources.vetFee;
  const ecoRentMult = resources.ecoEngineDiscountActive ? 0.8 : 1;
  const wheelbarrowRentFee = afterAccountantDiscount(SUPPLY_PRICES.wheelbarrowRentDaily);
  const tillerRentFee = afterAccountantDiscount(Math.round(SUPPLY_PRICES.tillerRentDaily * ecoRentMult));
  const tractorRentFee = afterAccountantDiscount(Math.round(SUPPLY_PRICES.tractorRentDaily * ecoRentMult));
  const motorbikeRentFee = afterAccountantDiscount(Math.round(SUPPLY_PRICES.motorbikeRentDaily * ecoRentMult));
  const fishBoatRentFee = afterAccountantDiscount(Math.round(FISH_BOAT_RENT_DAILY * ecoRentMult));
  const plotRentPrice = Math.round(
    PLOT_RENT_DAILY * (1 + PLOT_RENT_GROWTH_PER_LEVEL * (resources.farmLevel - 1)),
  );
  const plotRentFee = afterAccountantDiscount(plotRentPrice);
  const plotBuyPrice = plotRentPrice * 50;
  const getLotRentFee = (dailyRent: number) => afterAccountantDiscount(dailyRent);
  const rentedVehicles = vehiclesList.filter((v) => v.isRented);
  const trucksList = vehiclesList.filter((v) => v.type === 'truck');
  const formatTruckStateLabel = (t: (typeof trucksList)[number]): string => {
    if (t.pendingReturnAfterTrip) return 'Chờ trả sau chuyến';
    switch (t.truckState) {
      case 'LOADING':
        return 'Đang bốc hàng';
      case 'DRIVING_TO_DESTINATION':
        return 'Đang giao hàng';
      case 'UNLOADING':
        return 'Đang dỡ hàng';
      case 'RETURNING_TO_BASE':
        return 'Đang quay về kho';
      default:
        return t.atLoadingBay
          ? 'Đang ở Bãi Bốc Hàng'
          : t.atUnloadingZone
            ? 'Đang ở Bến Siêu Thị'
            : t.atSeafoodPlant
              ? 'Đang ở Bến Thủy Sản'
              : 'Sẵn sàng';
    }
  };
  const activeTruck =
    trucksList.find((t) => t.id === selectedTruckId) ?? trucksList[0] ?? null;
  const unloadingTrucks = trucksList.filter((t) => t.atUnloadingZone);
  const activeUnloadingTruck =
    unloadingTrucks.find((t) => t.id === selectedTruckId) ?? unloadingTrucks[0] ?? null;
  const seafoodTrucks = trucksList.filter((t) => t.atSeafoodPlant);
  const activeSeafoodTruck =
    seafoodTrucks.find((t) => t.id === selectedTruckId) ?? seafoodTrucks[0] ?? null;

  const getBarnStockForTruckKey = (key: TruckCargoKey): number => {
    switch (key) {
      case 'wheat':
        return resources.wheatStored;
      case 'corn':
        return resources.cornStored;
      case 'carrot':
        return resources.carrotStored;
      case 'tomato':
        return resources.tomatoStored;
      case 'potato':
        return resources.potatoStored;
      case 'eggs':
        return resources.eggsStored;
      case 'milk':
        return resources.milkStored;
      case 'flour':
        return resources.flourStored;
      case 'bread':
        return resources.breadStored;
      case 'cheese':
        return resources.cheeseStored;
      case 'pangasius':
        return resources.pangasiusStored;
      case 'carp':
        return resources.carpStored;
    }
  };

  const getDynamicMultiplier = (key: MarketSellItemKey): number => {
    return resources.marketMultipliers?.[key] ?? 1.0;
  };

  const getDynPrice = (basePrice: number, key: MarketSellItemKey): number => {
    return Math.max(1, Math.round(basePrice * getDynamicMultiplier(key)));
  };

  const renderWeatherBadgeIcon = (weather: WeatherType, sizeClass = 'w-3.5 h-3.5') => {
    switch (weather) {
      case 'spring_breeze':
        return <Leaf className={`${sizeClass} text-emerald-300 shrink-0`} />;
      case 'spring_drizzle':
        return <CloudRain className={`${sizeClass} text-teal-300 shrink-0`} />;
      case 'summer_sun':
        return <Sun className={`${sizeClass} text-amber-300 shrink-0`} />;
      case 'summer_rain':
        return <CloudRain className={`${sizeClass} text-sky-300 shrink-0`} />;
      case 'autumn_clear':
        return <Leaf className={`${sizeClass} text-orange-300 shrink-0`} />;
      case 'winter_frost':
        return <CloudSnow className={`${sizeClass} text-cyan-200 shrink-0`} />;
    }
  };

  const renderThreeStreamAllocationPanel = (showFleetAndContracts: boolean) => {
    const cfg = resources.allocationConfig;
    const allocations = resources.inventoryAllocations;
    const hasWholesaleChannel =
      resources.truckCount > 0 && resources.staffCounts.wholesale_sales > 0;
    const retailSharePct = Math.max(0, 100 - cfg.wholesaleSharePct);
    const activeWindmills = inspector.processors.filter(
      (p) => p.type === 'windmill' && p.isRented,
    ).length;
    const activeBakeries = inspector.processors.filter(
      (p) => p.type === 'bakery' && p.isRented,
    ).length;
    const activeCheesePlants = inspector.processors.filter(
      (p) => p.type === 'cheese_factory' && p.isRented,
    ).length;
    const activeB2BContracts = contracts.filter(
      (c) => !c.completed && c.targetArea !== 'residential_area' && c.targetArea !== 'seafood_plant',
    );
    const overstockItems = allocations.filter((a) => a.overstockUnlocked > 0);
    const totalWholesaleUnits = allocations.reduce((s, a) => s + a.wholesaleAvailable, 0);
    const totalRetailUnits = allocations.reduce((s, a) => s + a.retailAvailable, 0);

    return (
      <div className="space-y-3 text-xs">
        {/* Top Control Bar: Auto-Close B2B + Scan + Wholesale Fallback Notice */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#161f19] border border-white/10">
          <div className="min-w-0">
            <div className="font-semibold text-white">
              Tự động điều phối Bán sỉ & Hợp đồng B2B
            </div>
            <div className="text-[11px] text-slate-400">
              {hasWholesaleChannel
                ? `Đang mở 3 luồng · Sỉ ${totalWholesaleUnits} đv · Lẻ ${totalRetailUnits} đv`
                : 'Chưa đủ Xe tải / NV Bán sỉ — Tự động mở 100% hàng dư cho Bán lẻ tạo dòng tiền'}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                engineRef.current?.setAutoCloseB2BContracts(!resources.autoCloseB2BContracts)
              }
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                resources.autoCloseB2BContracts
                  ? 'bg-emerald-700 hover:bg-emerald-600 border-emerald-400/50 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 border-white/15 text-slate-200'
              }`}
            >
              Tự động chốt HĐ B2B: {resources.autoCloseB2BContracts ? 'BẬT' : 'TẮT'}
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.triggerManualWholesaleScan()}
              disabled={resources.farmLevel < 4 || resources.staffCounts.wholesale_sales === 0}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-700 hover:bg-amber-600 disabled:bg-slate-800 disabled:text-slate-500 text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Quét kho & Gom đơn
            </button>
          </div>
        </div>

        {/* Rule Editors: Stream 1 Reserves + Stream 2/3 Ratio + Anti-Overstock */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {/* Stream 1: Processing Plant Safety Reserve */}
          <div className="p-2.5 rounded-lg bg-[#202c24] border border-amber-400/25 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-amber-300">
                Luồng 1 · Dự trữ Xưởng Chế Biến
              </span>
              <button
                type="button"
                onClick={() =>
                  engineRef.current?.setAllocationConfig({
                    scaleByRentedPlants: !cfg.scaleByRentedPlants,
                  })
                }
                className={`px-2 py-0.5 rounded text-[10px] font-semibold border whitespace-nowrap cursor-pointer ${
                  cfg.scaleByRentedPlants
                    ? 'bg-amber-700/80 border-amber-400/50 text-white'
                    : 'bg-[#161f19] border-white/15 text-slate-300'
                }`}
              >
                {cfg.scaleByRentedPlants ? 'Nhân theo số xưởng: BẬT' : 'Mức cố định'}
              </button>
            </div>
            <div className="space-y-1.5">
              {[
                {
                  label: 'Lúa mì (Cối Xay Gió)',
                  active: activeWindmills > 0,
                  val: cfg.processingMinWheat,
                  onChange: (v: number) =>
                    engineRef.current?.setAllocationConfig({ processingMinWheat: v }),
                },
                {
                  label: 'Trứng gà (Xưởng Bánh Mì)',
                  active: activeBakeries > 0,
                  val: cfg.processingMinEggs,
                  onChange: (v: number) =>
                    engineRef.current?.setAllocationConfig({ processingMinEggs: v }),
                },
                {
                  label: 'Sữa bò (Xưởng Phô Mai)',
                  active: activeCheesePlants > 0,
                  val: cfg.processingMinMilk,
                  onChange: (v: number) =>
                    engineRef.current?.setAllocationConfig({ processingMinMilk: v }),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#161f19] border border-white/10"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-100 truncate">
                      {row.label}
                    </div>
                    <div
                      className={`text-[10px] ${
                        row.active ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      {row.active ? 'Xưởng đang thuê — Đang khóa dự trữ' : 'Xưởng chưa thuê'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => row.onChange(Math.max(0, row.val - 2))}
                      className="w-5 h-5 rounded bg-[#202c24] hover:bg-white/10 text-slate-200 border border-white/10 font-mono-num cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-mono-num font-bold text-amber-200">
                      {row.val}
                    </span>
                    <button
                      type="button"
                      onClick={() => row.onChange(Math.min(200, row.val + 2))}
                      className="w-5 h-5 rounded bg-[#202c24] hover:bg-white/10 text-slate-200 border border-white/10 font-mono-num cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stream 2/3 Ratio & Anti-Overstock Clearance */}
          <div className="p-2.5 rounded-lg bg-[#202c24] border border-cyan-400/25 space-y-2.5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-cyan-300">
                  Luồng 2 & 3 · Tỷ lệ Sỉ / Lẻ (Nông sản & Sữa/Trứng)
                </span>
                <span className="font-mono-num font-bold text-white">
                  {cfg.wholesaleSharePct}% / {retailSharePct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={cfg.wholesaleSharePct}
                onChange={(e) =>
                  engineRef.current?.setAllocationConfig({
                    wholesaleSharePct: Number(e.target.value),
                  })
                }
                className="w-full accent-cyan-400 cursor-pointer"
                aria-label="Tỷ lệ phân bổ Bán sỉ và Bán lẻ"
              />
              <div className="grid grid-cols-4 gap-1 mt-1.5">
                {[80, 70, 60, 50].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() =>
                      engineRef.current?.setAllocationConfig({ wholesaleSharePct: pct })
                    }
                    className={`px-1.5 py-1 rounded text-[10px] font-mono-num font-semibold border cursor-pointer ${
                      cfg.wholesaleSharePct === pct
                        ? 'bg-cyan-700 border-cyan-400 text-white'
                        : 'bg-[#161f19] border-white/10 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {pct}/{100 - pct}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-emerald-300">
                  Xả kho chống tồn đọng (Vượt ngưỡng)
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.setAllocationConfig({
                        overstockThreshold: Math.max(20, cfg.overstockThreshold - 5),
                      })
                    }
                    className="w-5 h-5 rounded bg-[#161f19] hover:bg-white/10 text-slate-200 border border-white/10 font-mono-num cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-mono-num font-bold text-emerald-200">
                    {cfg.overstockThreshold}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.setAllocationConfig({
                        overstockThreshold: Math.min(300, cfg.overstockThreshold + 5),
                      })
                    }
                    className="w-5 h-5 rounded bg-[#161f19] hover:bg-white/10 text-slate-200 border border-white/10 font-mono-num cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="text-[10px] text-slate-400 leading-snug">
                Mặt hàng vượt <strong className="text-slate-200">{cfg.overstockThreshold}</strong> đv
                (hoặc &gt;80% sức chứa{' '}
                <strong className="text-slate-200">{cfg.warehouseItemCapacity}</strong>) tự động mở
                khóa phần dôi dư cho cả Bán sỉ và Bán lẻ.
                {overstockItems.length > 0 && (
                  <span className="text-amber-300 font-semibold">
                    {' '}
                    Đang xả: {overstockItems.map((o) => `${o.label} (+${o.overstockUnlocked})`).join(', ')}.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Allocation Table */}
        <div className="rounded-lg bg-[#161f19] border border-white/10 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-[#1c2820] border-b border-white/10">
            <span className="font-semibold text-white">
              Bảng Phân Bổ Tồn Kho 3 Luồng (Thời gian thực)
            </span>
            <button
              type="button"
              onClick={() => engineRef.current?.resetAllocationConfig()}
              className="text-[11px] text-slate-300 hover:text-white underline cursor-pointer"
            >
              Khôi phục mặc định
            </button>
          </div>
          <div className="overflow-x-auto max-h-60 overflow-y-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead className="sticky top-0 bg-[#141d17] text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-1.5 px-2.5 font-medium">Mặt hàng</th>
                  <th className="py-1.5 px-2 text-right font-medium">Tổng kho</th>
                  <th className="py-1.5 px-2 text-right font-medium">Khóa HĐ</th>
                  <th className="py-1.5 px-2 text-right font-medium text-amber-300">
                    Dự trữ Xưởng/AT
                  </th>
                  <th className="py-1.5 px-2 text-right font-medium text-cyan-300">
                    Dành cho Bán Sỉ
                  </th>
                  <th className="py-1.5 px-2.5 text-right font-medium text-emerald-300">
                    Dành cho Bán Lẻ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {allocations.map((row) => (
                  <tr key={row.key} className="hover:bg-white/[0.03]">
                    <td className="py-1.5 px-2.5">
                      <div className="font-medium text-slate-100">{row.label}</div>
                      {row.overstockUnlocked > 0 && (
                        <div className="text-[10px] text-amber-300">
                          Đang xả kho +{row.overstockUnlocked}
                        </div>
                      )}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num font-semibold text-white">
                      {row.totalStock}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num text-violet-300">
                      {row.contractReserved}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num text-amber-300">
                      {row.processingReserve}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num font-semibold text-cyan-300">
                      {row.wholesaleAvailable}
                    </td>
                    <td className="py-1.5 px-2.5 text-right font-mono-num font-semibold text-emerald-300">
                      {row.retailAvailable}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active B2B Contracts & Live Truck Fleet Progress (Executive Office) */}
        {showFleetAndContracts && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Active B2B Contracts */}
            <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-amber-300">
                  Hợp đồng B2B đang theo dõi ({activeB2BContracts.length})
                </span>
                <span className="text-[10px] text-slate-400">
                  {resources.autoCloseB2BContracts ? 'NV Bán sỉ tự chốt' : 'Chờ Ông chủ duyệt'}
                </span>
              </div>
              {activeB2BContracts.length === 0 ? (
                <div className="p-3 rounded bg-[#161f19] text-slate-400 text-center">
                  Chưa có hợp đồng B2B mở. Đạt ≥ 15 hàng Bán sỉ hoặc bấm Quét kho để gom đơn.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {activeB2BContracts.map((c) => {
                    const reqTotal = c.requirements.reduce((s, r) => s + r.required, 0);
                    const delivTotal = c.requirements.reduce((s, r) => s + r.delivered, 0);
                    return (
                      <div
                        key={c.id}
                        className="p-2 rounded bg-[#161f19] border border-white/10 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white truncate">
                            {c.code} · {c.title}
                          </span>
                          <span className="font-mono-num text-amber-300 font-bold shrink-0">
                            +{c.bonusGold}V
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] text-slate-300 font-mono-num">
                          {c.requirements.map((r) => {
                            const d = TRUCK_CARGO_ITEMS.find((it) => it.key === r.item);
                            return (
                              <span key={r.item}>
                                {d?.label ?? r.item}: {r.delivered}/{r.required}
                              </span>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="font-mono-num text-[10px] text-slate-400">
                            Tiến độ: {delivTotal}/{reqTotal} kiện · Còn {c.daysRemaining} ngày
                          </span>
                          {c.acceptedBySales ? (
                            <span className="text-[10px] font-semibold text-cyan-300">
                              Đã chốt · Đang điều xe
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => engineRef.current?.approveB2BContract(c.id)}
                              className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-[10px] font-semibold text-white cursor-pointer"
                            >
                              Chốt HĐ ngay
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Live Truck Fleet Delivery Progress */}
            <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sky-300">
                  Tiến độ Đội Xe Tải ({trucksList.length}/5 xe)
                </span>
                <span className="text-[10px] text-slate-400">3 làn bốc hàng song song</span>
              </div>
              {trucksList.length === 0 ? (
                <div className="p-3 rounded bg-[#161f19] text-slate-400 text-center space-y-1.5">
                  <div>Chưa có Xe Tải. Sales sẽ tự động thuê xe vừa cỡ khi chốt đơn có lãi.</div>
                  <button
                    type="button"
                    onClick={() => {
                      openShopModal('transport_company');
                      engineRef.current?.focusTransport();
                    }}
                    className="px-2.5 py-1 rounded bg-blue-700 hover:bg-blue-600 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    Mở Công ty Vận Tải
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {trucksList.map((t, idx) => {
                    const boundContract = t.assignedContractId
                      ? contracts.find((c) => c.id === t.assignedContractId)
                      : null;
                    return (
                      <div
                        key={t.id}
                        className="p-2 rounded bg-[#161f19] border border-white/10 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-100 truncate">
                            #{idx + 1} {t.name}{' '}
                            {boundContract ? (
                              <span className="text-amber-300 font-mono-num">
                                · {boundContract.code}
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            Tài xế: {t.assignedDriverName ?? t.driverName ?? 'Chưa gán'} · Làn{' '}
                            {(t.assignedLane ?? 0) + 1} · {formatTruckStateLabel(t)}
                          </div>
                        </div>
                        <div className="text-right font-mono-num shrink-0">
                          <div className="font-bold text-cyan-300">
                            {t.totalCargo ?? 0}/{t.capacity}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {t.pendingLoadTotal ? `Chờ bốc ${t.pendingLoadTotal}` : 'kiện'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const marketSellRows: Array<{
    key: MarketSellItemKey;
    label: string;
    unit: string;
    stock: number;
    price: number;
    basePrice: number;
    mult: number;
    feedNote?: string;
  }> = [
    {
      key: 'wheat',
      label: 'Lúa mì',
      unit: 'bó',
      stock: resources.wheatStored,
      price: getDynPrice(CROP_CONFIG.wheat.sellPrice, 'wheat'),
      basePrice: CROP_CONFIG.wheat.sellPrice,
      mult: getDynamicMultiplier('wheat'),
      feedNote: 'Bột / Thức ăn Gà',
    },
    {
      key: 'corn',
      label: 'Ngô',
      unit: 'bắp',
      stock: resources.cornStored,
      price: getDynPrice(CROP_CONFIG.corn.sellPrice, 'corn'),
      basePrice: CROP_CONFIG.corn.sellPrice,
      mult: getDynamicMultiplier('corn'),
      feedNote: 'Thức ăn Gà',
    },
    {
      key: 'carrot',
      label: 'Cà rốt',
      unit: 'củ',
      stock: resources.carrotStored,
      price: getDynPrice(CROP_CONFIG.carrot.sellPrice, 'carrot'),
      basePrice: CROP_CONFIG.carrot.sellPrice,
      mult: getDynamicMultiplier('carrot'),
    },
    {
      key: 'tomato',
      label: 'Cà chua',
      unit: 'quả',
      stock: resources.tomatoStored,
      price: getDynPrice(CROP_CONFIG.tomato.sellPrice, 'tomato'),
      basePrice: CROP_CONFIG.tomato.sellPrice,
      mult: getDynamicMultiplier('tomato'),
    },
    {
      key: 'potato',
      label: 'Khoai tây',
      unit: 'củ',
      stock: resources.potatoStored,
      price: getDynPrice(CROP_CONFIG.potato.sellPrice, 'potato'),
      basePrice: CROP_CONFIG.potato.sellPrice,
      mult: getDynamicMultiplier('potato'),
    },
    {
      key: 'eggs',
      label: 'Trứng gà',
      unit: 'vỉ',
      stock: resources.eggsStored,
      price: getDynPrice(LIVESTOCK_CONFIG.chicken_coop.productPrice, 'eggs'),
      basePrice: LIVESTOCK_CONFIG.chicken_coop.productPrice,
      mult: getDynamicMultiplier('eggs'),
    },
    {
      key: 'milk',
      label: 'Sữa bò',
      unit: 'thùng',
      stock: resources.milkStored,
      price: getDynPrice(LIVESTOCK_CONFIG.cow_barn.productPrice, 'milk'),
      basePrice: LIVESTOCK_CONFIG.cow_barn.productPrice,
      mult: getDynamicMultiplier('milk'),
    },
    {
      key: 'pangasius',
      label: 'Cá Tra tươi',
      unit: 'con',
      stock: resources.pangasiusStored,
      price: getDynPrice(FISH_CONFIG.pangasius.marketPrice, 'pangasius'),
      basePrice: FISH_CONFIG.pangasius.marketPrice,
      mult: getDynamicMultiplier('pangasius'),
    },
    {
      key: 'carp',
      label: 'Cá Chép tươi',
      unit: 'con',
      stock: resources.carpStored,
      price: getDynPrice(FISH_CONFIG.carp.marketPrice, 'carp'),
      basePrice: FISH_CONFIG.carp.marketPrice,
      mult: getDynamicMultiplier('carp'),
    },
    {
      key: 'straw',
      label: 'Rơm rạ',
      unit: 'bó',
      stock: resources.strawStored,
      price: getDynPrice(SUPPLY_PRICES.strawSell, 'straw'),
      basePrice: SUPPLY_PRICES.strawSell,
      mult: getDynamicMultiplier('straw'),
      feedNote: 'Thức ăn Bò',
    },
    {
      key: 'freshGrass',
      label: 'Cỏ tươi',
      unit: 'bó',
      stock: resources.freshGrassStored,
      price: getDynPrice(SUPPLY_PRICES.freshGrassSell, 'freshGrass'),
      basePrice: SUPPLY_PRICES.freshGrassSell,
      mult: getDynamicMultiplier('freshGrass'),
      feedNote: 'Thức ăn Bò',
    },
    ...(resources.chickenFeedBags > 0
      ? [
          {
            key: 'chickenFeed' as MarketSellItemKey,
            label: 'Cám gà (Tồn cũ)',
            unit: 'bao',
            stock: resources.chickenFeedBags,
            price: SUPPLY_PRICES.chickenFeedSell,
            basePrice: SUPPLY_PRICES.chickenFeedSell,
            mult: 1,
          },
        ]
      : []),
    {
      key: 'fishFeed',
      label: 'Thức ăn nuôi cá',
      unit: 'bao',
      stock: resources.fishFeedBags,
      price: SUPPLY_PRICES.fishFeedSell,
      basePrice: SUPPLY_PRICES.fishFeedSell,
      mult: 1,
      feedNote: 'Thức ăn Cá',
    },
    {
      key: 'specialFishFeed',
      label: 'Thức ăn cá chuyên biệt',
      unit: 'bao',
      stock: resources.specialFishFeedBags,
      price: SUPPLY_PRICES.specialFishFeedSell,
      basePrice: SUPPLY_PRICES.specialFishFeedSell,
      mult: 1,
      feedNote: 'Cá 1.5x',
    },
    {
      key: 'flour',
      label: 'Bột mì',
      unit: 'bao',
      stock: resources.flourStored,
      price: getDynPrice(PROCESSING_RECIPES.flour.sellPrice, 'flour'),
      basePrice: PROCESSING_RECIPES.flour.sellPrice,
      mult: getDynamicMultiplier('flour'),
    },
    {
      key: 'bread',
      label: 'Bánh mì',
      unit: 'khay',
      stock: resources.breadStored,
      price: getDynPrice(PROCESSING_RECIPES.bread.sellPrice, 'bread'),
      basePrice: PROCESSING_RECIPES.bread.sellPrice,
      mult: getDynamicMultiplier('bread'),
    },
    {
      key: 'cheese',
      label: 'Phô mai',
      unit: 'bánh',
      stock: resources.cheeseStored,
      price: getDynPrice(PROCESSING_RECIPES.cheese.sellPrice, 'cheese'),
      basePrice: PROCESSING_RECIPES.cheese.sellPrice,
      mult: getDynamicMultiplier('cheese'),
    },
  ];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#18211b]">
      {/* Isolated 3D Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-crosshair"
        onContextMenu={(e) => e.preventDefault()}
      />

      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#18211b] text-slate-100">
          <div className="px-6 py-5 rounded-xl bg-[#222e26] border border-white/15 text-center max-w-sm">
            <h2 className="text-lg font-semibold mb-1">Đang khôi phục đồ họa 3D</h2>
            <p className="text-sm text-slate-300">
              Ngữ cảnh WebGL tạm thời bị gián đoạn. Vui lòng chờ giây lát hoặc tải lại trang.
            </p>
          </div>
        </div>
      )}

      {/* AOE Green Marquee Selection Box */}
      {marquee.active && (
        <div
          className="pointer-events-none absolute z-20 border-2 border-emerald-400 bg-emerald-500/20 rounded-xs"
          style={{
            left: marquee.x,
            top: marquee.y,
            width: marquee.width,
            height: marquee.height,
          }}
        />
      )}

      {/* Floating 3D->Screen Text Layer */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {floatingTexts.map((item) => (
          <div
            key={item.id}
            className={`floating-toast absolute px-2.5 py-1 rounded-md border text-xs font-bold whitespace-nowrap shadow-md ${TONE_CLASS[item.tone]}`}
            style={{ left: item.x, top: item.y }}
          >
            {item.text}
          </div>
        ))}
      </div>

      {/* Top Bar (1-Line Core HUD + System Controls) */}
      <header className="pointer-events-none fixed top-2.5 left-3 right-3 max-[899px]:top-1.5 max-[899px]:left-1.5 max-[899px]:right-1.5 z-30 flex items-start justify-between gap-3 max-[899px]:gap-1.5">
        {/* Top-Left: 4 Core Badges on 1 Single Line + Urgent Alerts Below */}
        <div className="flex flex-col items-start gap-1.5 min-w-0 flex-1">
          <div className="pointer-events-auto flex flex-nowrap items-center gap-2.5 max-[899px]:gap-1.5 px-3 py-1.5 max-[899px]:px-2 max-[899px]:py-1 rounded-xl max-[899px]:rounded-lg bg-[#121b15]/80 backdrop-blur-md border border-white/15 shadow-lg whitespace-nowrap overflow-x-auto no-scrollbar max-w-full max-[899px]:text-[11px]">
            {/* 1. Date & Clock */}
            <div
              className="flex items-center gap-1.5 shrink-0"
              title="1 Ngày trong game = 7 phút (420 giây)"
            >
              <Clock className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="font-mono-num text-xs font-bold text-sky-200 tabular-nums">
                Ngày {resources.gameDay} · {resources.clockText}
              </span>
            </div>

            <span className="h-3.5 w-px bg-white/15 shrink-0" aria-hidden="true" />

            {/* 1b. Season, Weather & Tomorrow Forecast */}
            <button
              type="button"
              onClick={() => {
                setOfficeTab('market');
                openShopModal('office');
                engineRef.current?.focusOffice();
              }}
              className="flex items-center gap-1.5 shrink-0 px-1.5 py-0.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
              title={`${resources.seasonLabel} (Ngày ${resources.seasonDay}/${DAYS_PER_SEASON}, Năm ${resources.seasonYear}) · ${resources.weatherLabel} · Hiệu ứng: ${resources.seasonEffectSummary} · Ngày mai: ${resources.tomorrowWeatherLabel} — Bấm mở Bảng Giá Thị Trường`}
            >
              {renderWeatherBadgeIcon(resources.weatherType)}
              <span className="text-xs font-bold text-emerald-100">
                {SEASON_META[resources.currentSeason].shortLabel}{' '}
                <span className="font-mono-num text-[11px] text-slate-300">
                  {resources.seasonDay}/{DAYS_PER_SEASON}
                </span>
              </span>
              <span className="text-[11px] text-sky-200 max-[899px]:hidden">
                · {WEATHER_META[resources.weatherType].shortLabel}
              </span>
              <span className="text-[10px] text-slate-400 max-[1080px]:hidden">
                (Mai: {WEATHER_META[resources.tomorrowWeatherType].shortLabel})
              </span>
            </button>

            <span className="h-3.5 w-px bg-white/15 shrink-0" aria-hidden="true" />

            {/* 2. Current Gold & Net Daily Expense */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-mono-num text-xs font-bold text-amber-300 tabular-nums">
                {resources.gold.toLocaleString('vi-VN')}V
              </span>
              <span
                className="font-mono-num text-[11px] text-slate-300 tabular-nums"
                title="Dự chi cuối ngày (Lương + Thuê máy + Thuê đất + Thuê xưởng + Kho Lạnh)"
              >
                (Chi -
                {resources.dailyWagesNet +
                  resources.dailyVehicleRent +
                  resources.dailyLandRent +
                  resources.dailyFactoryRent +
                  resources.dailyColdStorageRent}
                V)
              </span>
              {resources.bankDebt > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    openShopModal('bank');
                    engineRef.current?.focusBank();
                  }}
                  className={`ml-0.5 flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-mono-num font-semibold cursor-pointer ${
                    resources.bankDefaulted
                      ? 'bg-rose-900/75 border-rose-400/60 text-rose-200'
                      : 'bg-amber-900/60 border-amber-400/40 text-amber-200 hover:bg-amber-800/70'
                  }`}
                  title="Mở Ngân Hàng kiểm tra dư nợ"
                >
                  <Landmark className="w-3 h-3 shrink-0" />
                  <span>Nợ {resources.bankDebt}V</span>
                </button>
              )}
            </div>

            <span className="h-3.5 w-px bg-white/15 shrink-0" aria-hidden="true" />

            {/* 3. Compact Farm Level & EXP Progress */}
            <div
              className="flex items-center gap-1.5 shrink-0"
              title={`${resources.farmLevelTitle}${
                resources.vipBonusPct > 0 ? ` · +${resources.vipBonusPct}% thưởng HĐ VIP` : ''
              }${
                resources.farmNextUnlockText
                  ? ` · Mở khóa Lv.${resources.farmLevel + 1}: ${resources.farmNextUnlockText}`
                  : ' · Đã mở khóa toàn bộ tính năng'
              }`}
            >
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
              <span className="text-xs font-bold text-amber-300 font-mono-num">
                Lv.{resources.farmLevel}
              </span>
              {resources.vipBonusPct > 0 && (
                <span className="px-1 py-0.5 rounded bg-amber-900/60 border border-amber-400/40 text-[10px] font-mono-num font-semibold text-amber-200">
                  +{resources.vipBonusPct}% VIP
                </span>
              )}
              <div className="w-16 h-1.5 rounded-sm bg-white/10 overflow-hidden shrink-0">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-lime-400 transition-all duration-300"
                  style={{ width: `${resources.farmLevelProgressPct}%` }}
                />
              </div>
              <span className="font-mono-num text-[11px] text-amber-200/90 tabular-nums">
                {resources.farmNextLevelXp !== null
                  ? `${resources.farmXp}/${resources.farmNextLevelXp}`
                  : `${resources.farmXp} MAX`}
              </span>
            </div>

            <span className="h-3.5 w-px bg-white/15 shrink-0" aria-hidden="true" />

            {/* 4. Staff, Plots & Livestock Summary */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="font-mono-num text-xs font-bold text-slate-100 tabular-nums">
                {resources.farmerCount} NV · {resources.unlockedPlotCount}/{resources.maxPlotsForLevel} Ô ·{' '}
                {resources.chickenCount} Gà · {resources.cowCount} Bò
                {resources.fishCount > 0 || resources.farmLevel >= FISH_POND_REQUIRED_LEVEL
                  ? ` · ${resources.fishCount} Cá`
                  : ''}
              </span>
            </div>
          </div>

          {/* Urgent Alerts (Only shown when active) */}
          {(resources.isOnStrike ||
            resources.vetNeededCount > 0 ||
            resources.bankDefaulted ||
            resources.taxOwed > 0 ||
            resources.salesLogisticsAlert ||
            resources.buyerProposal?.status === 'pending' ||
            (resources.fishFryProposals?.some((p) => p.status === 'pending') ?? false) ||
            (resources.bankDebt > 0 && resources.bankMaxDaysElapsed >= 2)) && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
              {resources.isOnStrike && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#3a1216]/92 backdrop-blur-md border border-rose-400/50 shadow-lg text-xs whitespace-nowrap">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span className="text-rose-100 font-semibold">
                    ĐÌNH CÔNG (Nợ {resources.wageDebt}V)
                  </span>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.payWageDebt()}
                    disabled={resources.gold < resources.wageDebt}
                    className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                  >
                    Trả ngay
                  </button>
                  {!resources.bankDefaulted && (
                    <button
                      type="button"
                      onClick={() => {
                        openShopModal('bank');
                        engineRef.current?.focusBank();
                      }}
                      className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                    >
                      Vay Bank
                    </button>
                  )}
                </div>
              )}

              {resources.taxOwed > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    openShopModal('tax_office');
                    engineRef.current?.focusTaxOffice();
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border shadow-lg text-xs font-semibold cursor-pointer whitespace-nowrap backdrop-blur-md ${
                    resources.taxOverdue
                      ? 'bg-[#3b1118]/92 border-rose-400/60 text-rose-100 hover:bg-[#4e1720]'
                      : 'bg-[#102246]/92 border-blue-400/55 text-blue-100 hover:bg-[#173061]'
                  }`}
                >
                  <Scale
                    className={`w-3.5 h-3.5 shrink-0 ${
                      resources.taxOverdue ? 'text-rose-400' : 'text-amber-300'
                    }`}
                  />
                  <span>
                    {resources.taxOverdue
                      ? `Thuế quá hạn: ${resources.taxOwed}V`
                      : taxSummary.accountantFilingNow
                        ? `Kế toán đang nộp Thuế (${taxSummary.accountantDiscountedPayable}V)`
                        : `Nộp Thuế: ${resources.taxOwed}V`}
                  </span>
                </button>
              )}

              {resources.bankDefaulted && (
                <button
                  type="button"
                  onClick={() => {
                    openShopModal('bank');
                    engineRef.current?.focusBank();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3c1015]/92 backdrop-blur-md border border-rose-400/60 shadow-lg text-xs text-rose-100 font-semibold hover:bg-[#4e151c] cursor-pointer whitespace-nowrap"
                >
                  <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>Nợ xấu {resources.bankDebt}V — Mở Ngân Hàng</span>
                </button>
              )}

              {!resources.bankDefaulted &&
                resources.bankDebt > 0 &&
                resources.bankMaxDaysElapsed >= 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      openShopModal('bank');
                      engineRef.current?.focusBank();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#34260d]/92 backdrop-blur-md border border-amber-400/50 shadow-lg text-xs text-amber-100 font-semibold hover:bg-[#463312] cursor-pointer whitespace-nowrap"
                  >
                    <Landmark className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>Vay {resources.bankDebt}V sắp đáo hạn</span>
                  </button>
                )}

              {resources.vetNeededCount > 0 && (
                <button
                  type="button"
                  onClick={() => openShopModal('vet_center')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e3230]/92 backdrop-blur-md border border-teal-400/50 shadow-lg text-xs text-teal-100 font-semibold hover:bg-[#134240] cursor-pointer whitespace-nowrap"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>{resources.vetNeededCount} chuồng cần Thú y</span>
                </button>
              )}

              {resources.salesLogisticsAlert && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#33220c]/92 backdrop-blur-md border border-amber-400/55 shadow-lg text-xs whitespace-nowrap">
                  <Truck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="text-amber-100 font-semibold">
                    {resources.salesLogisticsAlert}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      openShopModal('transport_company');
                      engineRef.current?.focusTransport();
                    }}
                    className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer"
                  >
                    Đội xe
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      openShopModal('labor_center');
                      engineRef.current?.focusServices();
                    }}
                    className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                  >
                    Thuê Tài xế
                  </button>
                </div>
              )}

              {(() => {
                const pendingProposals = (resources.fishFryProposals ?? []).filter(
                  (p) => p.status === 'pending',
                );
                const proposal = pendingProposals[0];
                if (!proposal) return null;
                const availableGold = Math.max(
                  0,
                  resources.gold - (resources.fishManagerQueuedCost ?? 0),
                );
                const insufficientGold = availableGold < proposal.totalCost;
                return (
                  <div
                    key={proposal.id}
                    className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0d2838]/94 backdrop-blur-md border border-sky-400/60 shadow-lg text-xs"
                  >
                    <Fish className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    {pendingProposals.length > 1 && (
                      <span className="px-1.5 py-0.5 rounded bg-sky-700/80 border border-sky-300/40 text-cyan-100 font-mono-num text-[11px] font-bold shrink-0">
                        1/{pendingProposals.length}
                      </span>
                    )}
                    <span className="text-sky-100 font-semibold">
                      Đề xuất cá giống · {proposal.pondLabel} ({proposal.managerName}):{' '}
                      <span className="font-mono-num text-cyan-200">{proposal.quantity} con</span>
                    </span>

                    <div className="inline-flex rounded overflow-hidden border border-sky-400/40">
                      {(['pangasius', 'carp'] as FishSpecies[]).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() =>
                            engineRef.current?.setFishFryProposalSpecies(proposal.id, sp)
                          }
                          className={`px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                            proposal.species === sp
                              ? 'bg-sky-600 text-white'
                              : 'bg-[#091c28] text-slate-300 hover:bg-sky-900/60'
                          }`}
                        >
                          {FISH_CONFIG[sp].label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => engineRef.current?.approveFishFryProposal(proposal.id)}
                      disabled={insufficientGold}
                      title={
                        insufficientGold && (resources.fishManagerQueuedCost ?? 0) > 0
                          ? `Đã giữ ${resources.fishManagerQueuedCost}V cho hàng đợi Quản lý Ao`
                          : undefined
                      }
                      className="px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold font-mono-num cursor-pointer whitespace-nowrap"
                    >
                      Duyệt mua ({proposal.totalCost}V)
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.dismissFishFryProposal(proposal.id)}
                      className="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Từ chối
                    </button>
                  </div>
                );
              })()}

              {resources.buyerProposal && resources.buyerProposal.status === 'pending' && (
                <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-[#241638]/94 backdrop-blur-md border border-purple-400/60 shadow-lg text-xs">
                  <ClipboardList className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                  <span className="text-purple-100 font-semibold">
                    Đề Xuất Thu Mua Ngày {resources.buyerProposal.day} (-
                    {resources.buyerProposal.discountPct}%):{' '}
                    <span className="font-mono-num text-amber-300">
                      {resources.buyerProposal.totalWholesaleCost.toLocaleString('vi-VN')}V
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={openBuyerProposalModal}
                    className="px-2.5 py-0.5 rounded bg-purple-600 hover:bg-purple-500 text-white font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Xem bảng chi tiết
                  </button>
                  <button
                    type="button"
                    disabled={
                      resources.gold < resources.buyerProposal.totalWholesaleCost ||
                      !resources.buyerProposal.items.some((item) => item.buyQty > 0)
                    }
                    onClick={() =>
                      engineRef.current?.approveBuyerProposal(resources.buyerProposal!.id)
                    }
                    className="px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Duyệt chi
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Right: Main System Controls (1 compact row) */}
        <div
          ref={settingsMenuRef}
          className="pointer-events-auto relative shrink-0 flex items-center gap-1.5 max-[899px]:gap-1"
        >
          <button
            type="button"
            onClick={() => (financeOpen ? setFinanceOpen(false) : openFinanceModal())}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 max-[899px]:px-2 max-[899px]:py-1 max-[899px]:min-h-[36px] rounded-xl max-[899px]:rounded-lg border text-xs max-[899px]:text-[11px] font-semibold shadow-lg transition-colors cursor-pointer whitespace-nowrap backdrop-blur-md ${
              financeOpen
                ? 'bg-emerald-700/90 border-emerald-400/60 text-white'
                : resources.hasAccountant
                  ? 'bg-[#121b15]/82 hover:bg-[#1b2920] border-emerald-400/35 text-emerald-100'
                  : 'bg-[#121b15]/80 hover:bg-[#1b2920] border-white/15 text-slate-200'
            }`}
            title={
              resources.hasAccountant
                ? 'Mở bảng thống kê Thu - Chi (Kế toán)'
                : 'Thuê Kế toán tại Trung tâm Lao động để mở khóa'
            }
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="max-[899px]:hidden">Sổ Thu - Chi</span>
            <span className="hidden max-[899px]:inline">Thu-Chi</span>
          </button>

          <button
            type="button"
            onClick={handleSpeedToggle}
            className="px-2.5 py-1.5 max-[899px]:px-2 max-[899px]:py-1 max-[899px]:min-h-[36px] max-[899px]:min-w-[36px] rounded-xl max-[899px]:rounded-lg bg-[#121b15]/80 hover:bg-[#1b2920] border border-white/15 text-xs max-[899px]:text-[11px] font-semibold text-slate-100 shadow-lg transition-colors cursor-pointer whitespace-nowrap font-mono-num tabular-nums backdrop-blur-md"
            title="Đổi tốc độ mô phỏng (1x / 2x / 5x)"
          >
            {speed}x
          </button>

          <button
            type="button"
            onClick={() => (guideOpen ? setGuideOpen(false) : openGuideModal(guideTab))}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 max-[899px]:px-2 max-[899px]:py-1 max-[899px]:min-h-[36px] max-[899px]:min-w-[36px] rounded-xl max-[899px]:rounded-lg border text-xs max-[899px]:text-[11px] font-semibold shadow-lg transition-colors cursor-pointer whitespace-nowrap backdrop-blur-md ${
              guideOpen
                ? 'bg-amber-600/90 border-amber-300/70 text-white'
                : 'bg-[#121b15]/80 hover:bg-[#1b2920] border-amber-400/35 text-amber-200'
            }`}
            aria-expanded={guideOpen}
            aria-label="Mở Cẩm Nang Hướng Dẫn"
            title="Cẩm Nang Tân Thủ & Hướng Dẫn Chơi"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="max-[899px]:hidden">Hướng dẫn</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 max-[899px]:px-2 max-[899px]:py-1 max-[899px]:min-h-[36px] max-[899px]:min-w-[36px] rounded-xl max-[899px]:rounded-lg border text-xs max-[899px]:text-[11px] font-semibold shadow-lg transition-colors cursor-pointer whitespace-nowrap backdrop-blur-md ${
              isFullscreen
                ? 'bg-emerald-700/90 border-emerald-400/60 text-white'
                : 'bg-[#121b15]/80 hover:bg-[#1b2920] border-white/15 text-slate-100'
            }`}
            aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            title={isFullscreen ? 'Thoát toàn màn hình (ESC)' : 'Chế độ Toàn màn hình'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 text-slate-200 shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 max-[899px]:px-2 max-[899px]:py-1 max-[899px]:min-h-[36px] max-[899px]:min-w-[36px] rounded-xl max-[899px]:rounded-lg border text-xs max-[899px]:text-[11px] font-semibold shadow-lg transition-colors cursor-pointer whitespace-nowrap backdrop-blur-md ${
              settingsOpen
                ? 'bg-[#223127] border-emerald-400/45 text-white'
                : 'bg-[#121b15]/80 hover:bg-[#1b2920] border-white/15 text-slate-100'
            }`}
            aria-expanded={settingsOpen}
            aria-label="Mở Cài đặt hệ thống"
          >
            <Settings className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span className="max-[899px]:hidden">Cài đặt</span>
          </button>

          {settingsOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-60 rounded-xl bg-[#141d17]/95 backdrop-blur-md border border-white/15 shadow-2xl p-2 z-50 space-y-1 text-xs">
              <button
                type="button"
                onClick={handleMuteToggle}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#1d2921] hover:bg-[#27382d] text-slate-100 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {muted ? (
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>Âm thanh</span>
                </span>
                <span className="text-[11px] font-mono-num text-slate-300">
                  {muted ? 'Tắt' : 'Bật'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleAutoShowGuide(!autoShowGuideOnNewGame)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#1d2921] hover:bg-[#27382d] text-slate-100 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
                  <span>Hiện HD khi ván mới</span>
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    autoShowGuideOnNewGame ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {autoShowGuideOnNewGame ? 'Bật' : 'Tắt'}
                </span>
              </button>

              <a
                href="/farm-3d-mvp.html"
                download="farm-3d-mvp.html"
                onClick={() => setSettingsOpen(false)}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg bg-emerald-800/75 hover:bg-emerald-700 text-white font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Tải 1 File HTML</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  engineRef.current?.resetSave();
                  if (autoShowGuideOnNewGame) {
                    openGuideModal('controls');
                  }
                }}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#35171b] hover:bg-[#4a2026] text-rose-100 font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                <span>Chơi lại (Reset)</span>
              </button>

              {savedTimeText && (
                <div className="flex items-center gap-1.5 px-2.5 pt-1.5 pb-0.5 border-t border-white/10 text-[11px] text-slate-400">
                  <Save className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>Đã lưu lúc {savedTimeText}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Non-blocking Portrait Orientation Prompt for Mobile Touch Devices */}
      {isTouchDevice && isPortrait && !portraitBannerDismissed && (
        <div className="pointer-events-auto fixed top-14 left-1/2 -translate-x-1/2 z-30 w-[92vw] max-w-md rounded-xl bg-[#13221a]/94 backdrop-blur-md border border-amber-400/50 shadow-2xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-amber-300 rotate-90" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-amber-200 truncate">
                Xoay ngang màn hình để chơi tốt hơn
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                Chế độ ngang (Landscape) giúp quan sát trang trại 3D rộng rãi hơn.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="flex items-center gap-1 px-2.5 min-h-[40px] rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5 shrink-0" />
              <span>Toàn màn hình</span>
            </button>
            <button
              type="button"
              onClick={() => setPortraitBannerDismissed(true)}
              className="flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Ẩn thông báo xoay ngang"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Finance Ledger Modal (Sổ Thu - Chi Chi Tiết Theo Ngày & Lũy Kế) */}
      {financeOpen && (
        <aside className="game-modal pointer-events-auto absolute top-14 right-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 max-[899px]:right-auto z-40 w-[680px] max-w-[94vw] rounded-xl bg-[#18211b]/96 backdrop-blur-md border border-emerald-400/35 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-white">Sổ Thu - Chi Tài Chính Chi Tiết</h2>
            </div>
            <button
              type="button"
              onClick={() => setFinanceOpen(false)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!finance.hasAccountant ? (
            <div className="mt-4 p-4 rounded-lg bg-[#202c24] border border-white/10 text-xs space-y-3">
              <p className="text-slate-200 leading-relaxed">
                Bạn cần thuê <strong className="text-amber-300">Kế toán</strong> tại{' '}
                <strong>Trung tâm Cung ứng Lao động</strong> (phía Bắc) để làm việc tại bàn giấy
                Nhà Kho, mở khóa Sổ Thu - Chi chi tiết từng ngày & lũy kế, giảm{' '}
                <strong className="text-emerald-300">15%</strong> chi phí vận hành và giảm quỹ lương
                tăng từ 15% đến 23% theo cấp Kế toán; tự động nộp Thuế giảm{' '}
                <strong className="text-sky-300">20%</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  openShopModal('labor_center');
                  engineRef.current?.focusServices();
                }}
                className="w-full px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold cursor-pointer"
              >
                Mở Trung tâm Cung ứng Lao động
              </button>
            </div>
          ) : (
            (() => {
              const activeDayRecord =
                ledgerDayFilter === 'all'
                  ? null
                  : finance.dailyLedgers.find((d) => d.day === ledgerDayFilter) ?? null;
              const viewRevenue = activeDayRecord
                ? activeDayRecord.totalRevenue
                : finance.totalRevenue;
              const viewExpenses = activeDayRecord
                ? activeDayRecord.totalExpenses
                : finance.totalExpenses;
              const viewNetProfit = viewRevenue - viewExpenses;
              const viewIncome = activeDayRecord
                ? activeDayRecord.income
                : finance.categoryBreakdown.income;
              const viewExpense = activeDayRecord
                ? activeDayRecord.expense
                : finance.categoryBreakdown.expense;
              const filteredTx =
                ledgerDayFilter === 'all'
                  ? finance.transactions
                  : finance.transactions.filter((tx) => tx.day === ledgerDayFilter);

              const incomeRows: Array<{
                key: Extract<FinanceCategoryKey, 'market_retail' | 'supermarket_wholesale' | 'bank_loan'>;
                label: string;
                value: number;
                accent: string;
              }> = [
                {
                  key: 'market_retail',
                  label: 'Bán lẻ Chợ Quê',
                  value: viewIncome.market_retail,
                  accent: 'text-emerald-300',
                },
                {
                  key: 'supermarket_wholesale',
                  label: 'Bán sỉ & Hợp đồng Siêu Thị',
                  value: viewIncome.supermarket_wholesale,
                  accent: 'text-lime-300',
                },
                {
                  key: 'bank_loan',
                  label: 'Tiền vay Ngân Hàng',
                  value: viewIncome.bank_loan,
                  accent: 'text-amber-300',
                },
              ];

              const mealsServedCount = activeDayRecord
                ? (activeDayRecord.mealsServed ?? 0)
                : finance.totalMealsServed;

              const expenseRows: Array<{
                key: Extract<
                  FinanceCategoryKey,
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
                  | 'bank_repay'
                >;
                label: string;
                value: number;
                accent: string;
              }> = [
                {
                  key: 'wages',
                  label: 'Tiền lương nhân sự',
                  value: viewExpense.wages,
                  accent: 'text-rose-300',
                },
                {
                  key: 'kpi_bonus',
                  label: 'Thưởng KPI nhân sự',
                  value: viewExpense.kpi_bonus ?? 0,
                  accent: 'text-amber-200',
                },
                {
                  key: 'canteen_meals',
                  label: `Chi phí tiền ăn nhân viên (${mealsServedCount} suất)`,
                  value: viewExpense.canteen_meals ?? 0,
                  accent: 'text-amber-300',
                },
                {
                  key: 'vehicle_rent',
                  label: 'Chi phí thuê máy móc/xe cộ',
                  value: viewExpense.vehicle_rent,
                  accent: 'text-orange-300',
                },
                {
                  key: 'land_rent',
                  label: 'Tiền thuê đất',
                  value: viewExpense.land_rent,
                  accent: 'text-amber-300',
                },
                {
                  key: 'factory_rent',
                  label: 'Thuê xưởng sản xuất',
                  value: viewExpense.factory_rent ?? 0,
                  accent: 'text-orange-200',
                },
                {
                  key: 'cold_storage_rent',
                  label: 'Thuê Kho Lạnh Bảo Quản',
                  value: viewExpense.cold_storage_rent ?? 0,
                  accent: 'text-cyan-200',
                },
                {
                  key: 'tax',
                  label: 'Tiền nộp Thuế',
                  value: viewExpense.tax,
                  accent: 'text-sky-300',
                },
                {
                  key: 'supplies_livestock',
                  label: 'Mua vật tư/con giống',
                  value: viewExpense.supplies_livestock,
                  accent: 'text-rose-200',
                },
                {
                  key: 'research',
                  label: 'Chi phí Nghiên Cứu & Nâng Cấp',
                  value: viewExpense.research ?? 0,
                  accent: 'text-cyan-300',
                },
                {
                  key: 'bank_repay',
                  label: 'Trả gốc & lãi Ngân Hàng',
                  value: viewExpense.bank_repay,
                  accent: 'text-pink-300',
                },
              ];

              return (
                <div className="mt-3 space-y-3 text-xs">
                  {/* Day Filter Switcher */}
                  <div className="flex flex-wrap items-center gap-1.5 pb-1">
                    <span className="text-[11px] font-semibold text-slate-400 mr-1">Kỳ xem:</span>
                    <button
                      type="button"
                      onClick={() => setLedgerDayFilter('all')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer border transition-colors ${
                        ledgerDayFilter === 'all'
                          ? 'bg-emerald-700 border-emerald-400/60 text-white'
                          : 'bg-[#202c24] border-white/10 text-slate-300 hover:text-white'
                      }`}
                    >
                      Tổng lũy kế
                    </button>
                    {finance.dailyLedgers.map((d) => (
                      <button
                        key={d.day}
                        type="button"
                        onClick={() => setLedgerDayFilter(d.day)}
                        className={`px-2.5 py-1 rounded-md font-mono-num font-semibold cursor-pointer border transition-colors ${
                          ledgerDayFilter === d.day
                            ? 'bg-sky-700 border-sky-400/60 text-white'
                            : 'bg-[#202c24] border-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        Ngày {d.day}
                      </button>
                    ))}
                  </div>

                  {/* Summary KPI Cards */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-lg bg-[#202c24] border border-emerald-400/25">
                      <div className="text-[11px] text-slate-400">
                        Tổng Thu {ledgerDayFilter === 'all' ? '(Lũy kế)' : `(Ngày ${ledgerDayFilter})`}
                      </div>
                      <div className="font-mono-num text-sm font-bold text-emerald-300">
                        +{viewRevenue.toLocaleString('vi-VN')}V
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#202c24] border border-rose-400/25">
                      <div className="text-[11px] text-slate-400">
                        Tổng Chi {ledgerDayFilter === 'all' ? '(Lũy kế)' : `(Ngày ${ledgerDayFilter})`}
                      </div>
                      <div className="font-mono-num text-sm font-bold text-rose-300">
                        -{viewExpenses.toLocaleString('vi-VN')}V
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#202c24] border border-amber-400/25">
                      <div className="text-[11px] text-slate-400">Lợi nhuận ròng thực tế</div>
                      <div
                        className={`font-mono-num text-sm font-bold ${
                          viewNetProfit >= 0 ? 'text-amber-300' : 'text-rose-300'
                        }`}
                      >
                        {viewNetProfit >= 0 ? '+' : ''}
                        {viewNetProfit.toLocaleString('vi-VN')}V
                      </div>
                    </div>
                  </div>

                  {/* 2-Column Income & Expense Category Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-lg bg-[#202c24] border border-emerald-400/20 space-y-2">
                      <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                        <span className="font-semibold text-emerald-300 uppercase tracking-wide text-[11px]">
                          Các khoản Thu
                        </span>
                        <span className="font-mono-num font-bold text-emerald-300">
                          +{viewRevenue.toLocaleString('vi-VN')}V
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {incomeRows.map((row) => (
                          <div key={row.key} className="flex items-center justify-between gap-2">
                            <span className="text-slate-300">{row.label}</span>
                            <span className={`font-mono-num font-semibold ${row.accent}`}>
                              +{row.value.toLocaleString('vi-VN')}V
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#202c24] border border-rose-400/20 space-y-2">
                      <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                        <span className="font-semibold text-rose-300 uppercase tracking-wide text-[11px]">
                          Các khoản Chi
                        </span>
                        <span className="font-mono-num font-bold text-rose-300">
                          -{viewExpenses.toLocaleString('vi-VN')}V
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {expenseRows.map((row) => (
                          <div key={row.key} className="flex items-center justify-between gap-2">
                            <span className="text-slate-300">{row.label}</span>
                            <span className={`font-mono-num font-semibold ${row.accent}`}>
                              -{row.value.toLocaleString('vi-VN')}V
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Per-Day Summary Table */}
                  {finance.dailyLedgers.length > 0 && (
                    <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-200 uppercase tracking-wide">
                          Tổng hợp theo từng Ngày (Bấm dòng để lọc)
                        </span>
                        {ledgerDayFilter !== 'all' && (
                          <button
                            type="button"
                            onClick={() => setLedgerDayFilter('all')}
                            className="text-[11px] text-emerald-300 hover:underline cursor-pointer"
                          >
                            Xem tất cả
                          </button>
                        )}
                      </div>
                      <div className="max-h-32 overflow-y-auto pr-1">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className="text-slate-400 border-b border-white/10">
                              <th className="py-1 font-medium">Ngày</th>
                              <th className="py-1 font-medium text-right">Tổng Thu</th>
                              <th className="py-1 font-medium text-right">Tổng Chi</th>
                              <th className="py-1 font-medium text-right">Lợi nhuận ròng</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {finance.dailyLedgers.map((d) => {
                              const selected = ledgerDayFilter === d.day;
                              return (
                                <tr
                                  key={d.day}
                                  onClick={() =>
                                    setLedgerDayFilter((cur) => (cur === d.day ? 'all' : d.day))
                                  }
                                  className={`cursor-pointer transition-colors ${
                                    selected ? 'bg-sky-900/40' : 'hover:bg-white/5'
                                  }`}
                                >
                                  <td className="py-1.5 font-mono-num font-semibold text-slate-200">
                                    Ngày {d.day}
                                  </td>
                                  <td className="py-1.5 font-mono-num text-right text-emerald-300">
                                    +{d.totalRevenue.toLocaleString('vi-VN')}V
                                  </td>
                                  <td className="py-1.5 font-mono-num text-right text-rose-300">
                                    -{d.totalExpenses.toLocaleString('vi-VN')}V
                                  </td>
                                  <td
                                    className={`py-1.5 font-mono-num text-right font-bold ${
                                      d.netProfit >= 0 ? 'text-amber-300' : 'text-rose-300'
                                    }`}
                                  >
                                    {d.netProfit >= 0 ? '+' : ''}
                                    {d.netProfit.toLocaleString('vi-VN')}V
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Projected Daily Recurring Costs & Tax Link */}
                  <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-1.5">
                    <div className="flex justify-between text-slate-300">
                      <span>Lương nhân viên gốc/ngày:</span>
                      <span className="font-mono-num line-through text-slate-400">
                        {finance.projectedDailyWages}V
                      </span>
                    </div>
                    <div className="flex justify-between text-emerald-300 font-semibold">
                      <span>Sau giảm theo cấp Kế toán:</span>
                      <span className="font-mono-num">{finance.projectedDiscountedWages}V/ngày</span>
                    </div>
                    <div className="flex justify-between text-sky-200">
                      <span>Phí thuê máy móc/xe cộ/ngày:</span>
                      <span className="font-mono-num">{finance.projectedVehicleRent}V/ngày</span>
                    </div>
                    <div className="flex justify-between text-lime-200">
                      <span>Phí thuê đất mở rộng/ngày:</span>
                      <span className="font-mono-num">{finance.projectedLandRent}V/ngày</span>
                    </div>
                    <div className="flex justify-between text-orange-200">
                      <span>Phí thuê xưởng chế biến/ngày:</span>
                      <span className="font-mono-num">{finance.projectedFactoryRent}V/ngày</span>
                    </div>
                    {finance.unpaidMealCost > 0 && (
                      <div className="flex justify-between text-amber-300 font-semibold">
                        <span>Tiền ăn nhân viên chưa thanh toán (tự trừ khi có thu):</span>
                        <span className="font-mono-num">{finance.unpaidMealCost}V</span>
                      </div>
                    )}
                    <div className="flex justify-between text-cyan-200">
                      <span>Phí thuê Kho Lạnh Bảo Quản/ngày:</span>
                      <span className="font-mono-num">{finance.projectedColdStorageRent}V/ngày</span>
                    </div>
                    <div className="flex justify-between text-blue-200 pt-1 border-t border-white/10">
                      <span>Thuế kinh doanh (10% · chu kỳ 3 ngày):</span>
                      <button
                        type="button"
                        onClick={() => {
                          openShopModal('tax_office');
                          engineRef.current?.focusTaxOffice();
                        }}
                        className="font-mono-num font-semibold text-amber-300 hover:underline cursor-pointer"
                      >
                        {taxSummary.totalTaxOwed > 0
                          ? `Đang nợ ${taxSummary.totalTaxOwed}V`
                          : `Tạm tính ~${taxSummary.estimatedNextTax}V (Ngày ${taxSummary.nextTaxDay})`}
                      </button>
                    </div>
                    {finance.wageDebt > 0 && (
                      <div className="flex justify-between text-rose-300 font-semibold pt-1 border-t border-white/10">
                        <span>Nợ lương tồn đọng:</span>
                        <span className="font-mono-num">{finance.wageDebt}V</span>
                      </div>
                    )}
                  </div>

                  {/* Filtered Transaction Log */}
                  <div>
                    <div className="text-[11px] font-semibold text-slate-300 mb-1.5">
                      Lịch sử giao dịch {ledgerDayFilter === 'all' ? 'gần đây' : `Ngày ${ledgerDayFilter}`} (
                      {filteredTx.length})
                    </div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {filteredTx.length === 0 ? (
                        <div className="text-slate-400 italic py-3 text-center">
                          Chưa phát sinh giao dịch nào trong kỳ này.
                        </div>
                      ) : (
                        filteredTx.map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#202c24] border border-white/5"
                          >
                            <div className="min-w-0">
                              <div className="font-medium text-slate-100 truncate">
                                {tx.category}
                                <span className="text-slate-400 font-normal">
                                  {' '}
                                  · Ngày {tx.day} {tx.timeStr}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">{tx.note}</div>
                            </div>
                            <span
                              className={`font-mono-num font-bold shrink-0 ${
                                tx.type === 'income' ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {tx.type === 'income' ? '+' : '-'}
                              {tx.amount.toLocaleString('vi-VN')}V
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </aside>
      )}

      {/* Smart Bottom-Left Context Panel (Compact max 280px x 180px) */}
      {showContextPanel && (
        <aside
          className={`pointer-events-auto fixed left-3 max-[899px]:left-1.5 z-30 w-[280px] max-w-[280px] max-[899px]:w-[216px] max-[899px]:max-w-[216px] max-h-[200px] overflow-hidden rounded-xl bg-[#121b15]/84 backdrop-blur-md border border-white/15 shadow-2xl p-2.5 max-[899px]:p-2 flex flex-col justify-between gap-2 transition-all duration-200 ${
            dockCollapsed ? 'bottom-3' : 'bottom-12 max-[899px]:bottom-13'
          }`}
        >
          {inspector.selectedFarmer ? (
            <>
              <div className="flex items-start justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-bold text-white truncate">
                      {inspector.selectedFarmer.name}
                    </span>
                    {isLeveledProfession(inspector.selectedFarmer.profession) && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-900/70 border border-amber-400/40 text-[10px] font-mono-num font-bold text-amber-200 shrink-0">
                        Lv.{inspector.selectedFarmer.level}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300 truncate">
                    {inspector.selectedFarmer.professionLabel} · {inspector.selectedFarmer.dailyWage}
                    V/ng
                    {isLeveledProfession(inspector.selectedFarmer.profession)
                      ? ` · ${inspector.selectedFarmer.workSpeedPct}%`
                      : ''}
                  </div>
                  {isSalesProfession(inspector.selectedFarmer.profession) && (
                    <div className="mt-1 grid grid-cols-2 gap-1 text-[10px]">
                      <span className="text-emerald-300">
                        {inspector.selectedFarmer.profession === 'retail_sales'
                          ? `Bán lẻ Lv.${inspector.selectedFarmer.salesLevel}`
                          : `Bán sỉ Lv.${inspector.selectedFarmer.salesLevel}`}
                      </span>
                      <span className="text-amber-200 text-right">
                        {inspector.selectedFarmer.salesNegotiationBonusPct}% đàm phán
                      </span>
                      <span className="text-slate-300">
                        Doanh số: {inspector.selectedFarmer.totalSalesRevenue?.toLocaleString()}V
                      </span>
                      <span className="text-cyan-300 text-right">
                        Hoa hồng: {inspector.selectedFarmer.salesCommissionAccrued?.toLocaleString()}V
                      </span>
                    </div>
                  )}
                  {inspector.selectedFarmer.profession === 'farmer' && (
                    <div className="mt-1 flex items-center justify-between text-[10px] text-amber-200">
                      <span>
                        KPI: {inspector.selectedFarmer.kpiExpProgress ?? 0}/{FARMER_KPI_EXP_STEP} EXP
                      </span>
                      <span className="text-emerald-300 font-mono-num">
                        +{FARMER_KPI_BONUS_GOLD}V/mốc
                      </span>
                    </div>
                  )}
                  {inspector.selectedFarmer.profession === 'driver' && (
                    <div className="mt-1 flex items-center justify-between text-[10px] text-sky-200">
                      <span>
                        Chuyến hàng: {inspector.selectedFarmer.driverDeliveredTrips ?? 0} (KPI{' '}
                        {(inspector.selectedFarmer.driverDeliveredTrips ?? 0) % DRIVER_KPI_TRIPS_STEP}
                        /{DRIVER_KPI_TRIPS_STEP})
                      </span>
                      <span className="text-emerald-300 font-mono-num">
                        +{DRIVER_KPI_BONUS_GOLD}V
                      </span>
                    </div>
                  )}
                  {(inspector.selectedFarmer.profession === 'manager' ||
                    inspector.selectedFarmer.profession === 'fish_manager') && (
                    <div className="mt-1 text-[10px] text-indigo-200">
                      KPI quản lý: +{MANAGER_KPI_BONUS_GOLD}V mỗi +{MANAGER_KPI_FARM_EXP_STEP} EXP nông trại
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => engineRef.current?.clearSelection()}
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  aria-label="Bỏ chọn"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 space-y-0.5">
                <div
                  className={`text-[11px] font-semibold truncate ${
                    inspector.selectedFarmer.isOnStrike
                      ? 'text-rose-300'
                      : inspector.selectedFarmer.taskState === 'resting' ||
                          inspector.selectedFarmer.taskState === 'movingToRest' ||
                          inspector.selectedFarmer.taskState === 'waitingTiller'
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                  }`}
                >
                  {inspector.selectedFarmer.statusText}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {inspector.selectedFarmer.assignmentText} ·{' '}
                  {inspector.selectedFarmer.vehicleType === 'truck'
                    ? 'Xe tải'
                    : inspector.selectedFarmer.vehicleType === 'motorbike'
                      ? 'Xe máy'
                      : inspector.selectedFarmer.vehicleType === 'tractor'
                        ? 'Máy cày'
                        : inspector.selectedFarmer.vehicleType === 'tiller'
                          ? 'Máy xới'
                          : inspector.selectedFarmer.hasVehicle
                            ? 'Cút kít'
                            : inspector.selectedFarmer.hasWateringCan
                              ? inspector.selectedFarmer.canFilled
                                ? 'Bình đầy'
                                : 'Bình rỗng'
                              : 'Đi bộ'}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {inspector.selectedFarmer.vehicleType === 'tractor' && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.commandTractorPlowSelected()}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer whitespace-nowrap"
                  >
                    <Tractor className="w-3 h-3 shrink-0" />
                    <span>Cày & Gieo 3 ô</span>
                  </button>
                )}
                {inspector.selectedFarmer.vehicleType === 'truck' && activeTruck && (
                  <div className="grid grid-cols-3 gap-1 w-full">
                    <button
                      type="button"
                      onClick={() =>
                        engineRef.current?.driveTruckToTarget(activeTruck.id, 'loading_bay')
                      }
                      className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-600 hover:bg-amber-500 text-white cursor-pointer whitespace-nowrap"
                    >
                      Bãi hàng
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        engineRef.current?.driveTruckToTarget(activeTruck.id, 'supermarket')
                      }
                      className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer whitespace-nowrap"
                    >
                      Siêu Thị
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        engineRef.current?.driveTruckToTarget(
                          activeTruck.id,
                          'vip_delivery',
                          false,
                          'seafood_plant',
                        )
                      }
                      disabled={resources.farmLevel < FISH_POND_REQUIRED_LEVEL}
                      className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer whitespace-nowrap"
                    >
                      Thủy Sản
                    </button>
                  </div>
                )}
                {inspector.selectedFarmer.profession === 'driver' &&
                  inspector.selectedFarmer.vehicleType !== 'truck' && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.commandSelectedDriverHaul()}
                      className="flex-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer whitespace-nowrap"
                    >
                      Chở ra Chợ
                    </button>
                  )}
                {inspector.selectedFarmer.profession === 'manager' && (
                  <div className="grid grid-cols-3 gap-1 w-full">
                    {MANAGER_ZONE_ORDER.map((zone) => {
                      const active = (inspector.selectedFarmer?.managerZone ?? 'crops') === zone;
                      const shortLabel =
                        zone === 'crops'
                          ? 'Trồng trọt'
                          : zone === 'livestock'
                            ? 'Chăn nuôi'
                            : 'Ao & Xưởng';
                      return (
                        <button
                          key={zone}
                          type="button"
                          onClick={() =>
                            engineRef.current?.setManagerZone(inspector.selectedFarmer!.id, zone)
                          }
                          title={MANAGER_ZONE_LABELS[zone]}
                          className={`px-1.5 py-1.5 rounded-md text-[10px] font-semibold border cursor-pointer truncate ${
                            active
                              ? 'bg-indigo-600 border-indigo-300/60 text-white'
                              : 'bg-white/5 hover:bg-white/15 border-white/15 text-slate-300'
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>
                )}
                {inspector.selectedFarmer.profession === 'retail_sales' && (
                  <button
                    type="button"
                    onClick={openBarnReserveModal}
                    className="w-full flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-700 hover:bg-cyan-600 text-white cursor-pointer whitespace-nowrap"
                  >
                    <Warehouse className="w-3 h-3 shrink-0" />
                    <span>Hạn mức Kho An toàn</span>
                  </button>
                )}
                {inspector.selectedFarmer.profession === 'wholesale_sales' && (
                  <div className="flex flex-wrap gap-1.5 w-full">
                    <button
                      type="button"
                      onClick={() =>
                        engineRef.current?.commandSalesVipMarketing(
                          inspector.selectedFarmer!.id,
                        )
                      }
                      disabled={
                        inspector.selectedFarmer.taskState === 'salesVipMarketing' ||
                        inspector.selectedFarmer.taskState === 'salesVipReturning' ||
                        inspector.selectedFarmer.isOnStrike
                      }
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-violet-700 hover:bg-violet-600 disabled:opacity-50 text-white cursor-pointer whitespace-nowrap"
                      title="Bán sỉ đi khảo sát Nhà Hàng và Khách Sạn trong 45 giây"
                    >
                      <Briefcase className="w-3 h-3 shrink-0" />
                      <span>
                        {inspector.selectedFarmer.taskState === 'salesVipMarketing'
                          ? 'Đang tiếp thị VIP'
                          : 'Tiếp Thị VIP'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        engineRef.current?.negotiateSeafoodContractWithSales(
                          inspector.selectedFarmer!.id,
                        )
                      }
                      disabled={
                        resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                        inspector.selectedFarmer.taskState === 'salesNegotiatingSeafood' ||
                        inspector.selectedFarmer.isOnStrike
                      }
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-700 hover:bg-sky-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer whitespace-nowrap"
                      title={`Đàm phán hợp đồng Thủy sản tại Nhà Máy (Mở ở Lv.${FISH_POND_REQUIRED_LEVEL})`}
                    >
                      <Fish className="w-3 h-3 shrink-0" />
                      <span>
                        {inspector.selectedFarmer.taskState === 'salesNegotiatingSeafood'
                          ? 'Đang đàm phán...'
                          : 'Đàm phán Thủy sản'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={openBarnReserveModal}
                      className="w-full flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-700 hover:bg-cyan-600 text-white cursor-pointer whitespace-nowrap"
                    >
                      <Warehouse className="w-3 h-3 shrink-0" />
                      <span>Hạn mức Kho An toàn</span>
                    </button>
                  </div>
                )}
                {inspector.selectedFarmer.profession === 'buyer' &&
                  resources.farmLevel >= 4 && (
                    <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (engineRef.current?.inspectBuyerSupplies()) openBuyerProposalModal();
                      }}
                      className="w-full flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-purple-700 hover:bg-purple-600 text-white cursor-pointer whitespace-nowrap"
                    >
                      <ClipboardList className="w-3 h-3 shrink-0" />
                      <span>Kiểm tra vật tư trong ngày</span>
                    </button>
                    {resources.buyerProposal?.status === 'pending' && (
                      <button
                        type="button"
                        onClick={openBuyerProposalModal}
                        className="w-full flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-700 hover:bg-slate-600 text-white cursor-pointer whitespace-nowrap"
                      >
                        <ClipboardList className="w-3 h-3 shrink-0" />
                        <span>Xem bảng đề xuất hiện tại</span>
                      </button>
                    )}
                    </div>
                  )}
                {(inspector.selectedFarmer.profession === 'farmer' ||
                  inspector.selectedFarmer.profession === 'worker') && (
                  <button
                    type="button"
                    onClick={() => {
                      if (inspector.selectedFarmer?.profession === 'worker') {
                        setAssignWorkerId(inspector.selectedFarmer.id);
                        openAssignModal('proc');
                      } else {
                        setAssignFarmerId(inspector.selectedFarmer!.id);
                        openAssignModal(
                          inspector.selectedFarmer?.assignedFishPondId
                            ? 'fish'
                            : inspector.selectedFarmer?.assignedPenId
                              ? 'pen'
                              : 'plot',
                        );
                      }
                    }}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer whitespace-nowrap"
                  >
                    <ClipboardList className="w-3 h-3 shrink-0" />
                    <span>Phân công</span>
                  </button>
                )}
                {selectionInfo.hasVehicleAttached && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.detachSelectedVehicles()}
                    className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-700 hover:bg-slate-600 text-slate-100 cursor-pointer whitespace-nowrap"
                  >
                    Thả xe
                  </button>
                )}
              </div>
            </>
          ) : inspector.selectedPlot ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {inspector.selectedPlot.label}
                    {inspector.selectedPlot.ownershipStatus === 'rented'
                      ? ' (Đang thuê)'
                      : inspector.selectedPlot.locked
                        ? ' (Quy hoạch)'
                        : ''}
                  </div>
                  <div className="text-[11px] text-emerald-300 truncate">
                    {inspector.selectedPlot.statusText}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => engineRef.current?.clearSelection()}
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  aria-label="Đóng"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {inspector.selectedPlot.locked ? (
                <>
                  <div className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-300 truncate">
                    Hạn mức Lv.{resources.farmLevel}: {resources.unlockedPlotCount}/
                    {resources.maxPlotsForLevel} ô
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={
                        resources.unlockedPlotCount >= resources.maxPlotsForLevel ||
                        resources.gold < plotRentFee
                      }
                      onClick={() => engineRef.current?.rentSinglePlot(inspector.selectedPlot!.id)}
                      className="flex-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer whitespace-nowrap"
                    >
                      Thuê {plotRentFee}V
                    </button>
                    <button
                      type="button"
                      disabled={
                        resources.unlockedPlotCount >= resources.maxPlotsForLevel ||
                        resources.gold < plotBuyPrice
                      }
                      onClick={() => engineRef.current?.buySinglePlot(inspector.selectedPlot!.id)}
                      className="flex-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer whitespace-nowrap"
                    >
                      Mua {plotBuyPrice.toLocaleString('vi-VN')}V
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-300 truncate">
                    Phụ trách: {inspector.selectedPlot.assignedFarmerName ?? 'Chưa phân công'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openAssignModal('plot')}
                      className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                    >
                      <ClipboardList className="w-3 h-3 shrink-0" />
                      <span>Phân công</span>
                    </button>
                    {inspector.selectedPlot.assignedFarmerId && (
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.clearPlotAssignment(inspector.selectedPlot!.id)
                        }
                        className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-700 hover:bg-slate-600 text-slate-100 cursor-pointer"
                      >
                        Hủy
                      </button>
                    )}
                    {!inspector.selectedPlot.isStarter &&
                      inspector.selectedPlot.ownershipStatus === 'rented' && (
                        <button
                          type="button"
                          onClick={() =>
                            engineRef.current?.releaseRentedPlot(inspector.selectedPlot!.id)
                          }
                          className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-700 hover:bg-rose-600 text-white cursor-pointer whitespace-nowrap"
                          title="Trả ô đất đang thuê"
                        >
                          Trả đất
                        </button>
                      )}
                  </div>
                </>
              )}
            </>
          ) : inspector.selectedPen ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {inspector.selectedPen.label} · Lv.{inspector.selectedPen.level}/{MAX_PEN_LEVEL} (
                    {inspector.selectedPen.animalCount}/{inspector.selectedPen.maxAnimals})
                  </div>
                  <div className="text-[11px] text-amber-300 truncate">
                    {inspector.selectedPen.statusText}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => engineRef.current?.clearSelection()}
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  aria-label="Đóng"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-300 truncate">
                Phụ trách: {inspector.selectedPen.assignedFarmerName ?? 'Chưa phân công'}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openAssignModal('pen')}
                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-600 hover:bg-amber-500 text-white cursor-pointer whitespace-nowrap"
                >
                  <ClipboardList className="w-3 h-3 shrink-0" />
                  <span>Phân công</span>
                </button>
                {inspector.selectedPen.nextUpgradeCost !== null && (
                  <button
                    type="button"
                    disabled={resources.gold < inspector.selectedPen.nextUpgradeCost}
                    onClick={() =>
                      engineRef.current?.upgradeLivestockPen(inspector.selectedPen!.id)
                    }
                    className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer whitespace-nowrap"
                    title="Nâng cấp sức chứa chuồng (+5 con)"
                  >
                    <ArrowUpCircle className="w-3 h-3 shrink-0" />
                    <span>Lv.{inspector.selectedPen.level + 1} ({inspector.selectedPen.nextUpgradeCost}V)</span>
                  </button>
                )}
                {inspector.selectedPen.assignedFarmerId && (
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.clearPenAssignment(inspector.selectedPen!.id)
                    }
                    className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-700 hover:bg-slate-600 text-slate-100 cursor-pointer"
                  >
                    Hủy
                  </button>
                )}
              </div>
            </>
          ) : inspector.selectedFishPond ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {inspector.selectedFishPond.label} · Lv.{inspector.selectedFishPond.level}
                    {inspector.selectedFishPond.isDug
                      ? ` · ${FISH_CONFIG[inspector.selectedFishPond.species].label} (${inspector.selectedFishPond.fishCount}/${inspector.selectedFishPond.maxFish})`
                      : ''}
                  </div>
                  <div className="text-[11px] text-cyan-300 truncate">
                    {inspector.selectedFishPond.statusText}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => engineRef.current?.clearSelection()}
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  aria-label="Đóng"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-300 space-y-1">
                <div className="truncate">
                  {inspector.selectedFishPond.isDug
                    ? `Phụ trách: ${inspector.selectedFishPond.assignedFarmerName ?? 'Chưa phân công'}`
                    : inspector.selectedFishPond.progressionLocked
                      ? `Mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL}`
                      : 'Bấm Mở Ao Cá để thuê/mua & đào ao'}
                </div>
                {inspector.selectedFishPond.isDug && (
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num text-cyan-200">
                    <span className="truncate">
                      {inspector.selectedFishPond.pondStage === 'needs_clean'
                        ? 'GĐ 1/4: Cần vệ sinh ao'
                        : inspector.selectedFishPond.pondStage === 'ready_to_stock'
                          ? 'GĐ 2/4: Sẵn sàng thả giống'
                          : inspector.selectedFishPond.pondStage === 'waiting_for_stock'
                            ? 'GĐ 2/4: Chờ Quản lý thả giống'
                            : inspector.selectedFishPond.pondStage === 'growing'
                              ? `GĐ 3/4: Đã cho ăn ${inspector.selectedFishPond.feedCount}/${inspector.selectedFishPond.maxFeedings}`
                              : 'GĐ 4/4: Cá chín · Giữ tại ao chờ Tàu/Thu'}
                      {inspector.selectedFishPond.stockedCount > 0
                        ? ` · Thả ${inspector.selectedFishPond.stockedCount}`
                        : ''}
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      {inspector.selectedFishPond.specialFeedActive && (
                        <span className="px-1 py-0.5 rounded bg-sky-700/80 border border-sky-300/50 text-sky-100 font-semibold">
                          1.5x
                        </span>
                      )}
                      {inspector.selectedFishPond.waterDirty && (
                        <span className="text-amber-300 font-semibold">Nước đục</span>
                      )}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFocusedFishPondId(inspector.selectedFishPond!.id);
                    openShopModal('fish_pond');
                  }}
                  className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer whitespace-nowrap"
                >
                  <Fish className="w-3 h-3 shrink-0" />
                  <span>Quản lý Ao</span>
                </button>
                {inspector.selectedFishPond.isDug &&
                  inspector.selectedFishPond.nextUpgradeCost !== null && (
                    <button
                      type="button"
                      disabled={resources.gold < inspector.selectedFishPond.nextUpgradeCost}
                      onClick={() =>
                        engineRef.current?.upgradeFishPond(inspector.selectedFishPond!.id)
                      }
                      className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer whitespace-nowrap"
                      title="Nâng cấp sức chứa ao (+5 cá)"
                    >
                      <ArrowUpCircle className="w-3 h-3 shrink-0" />
                      <span>
                        Lv.{inspector.selectedFishPond.level + 1} (
                        {inspector.selectedFishPond.nextUpgradeCost}V)
                      </span>
                    </button>
                  )}
                {inspector.selectedFishPond.isDug && inspector.selectedFishPond.waterDirty && (
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.cleanFishPondManual(inspector.selectedFishPond!.id)
                    }
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-teal-600 hover:bg-teal-500 text-white cursor-pointer whitespace-nowrap"
                  >
                    <span>Vệ sinh ao ngay</span>
                  </button>
                )}
                {inspector.selectedFishPond.isDug && (
                  <button
                    type="button"
                    onClick={() => {
                      setAssignPondId(inspector.selectedFishPond!.id);
                      openAssignModal('fish');
                    }}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer whitespace-nowrap"
                  >
                    <ClipboardList className="w-3 h-3 shrink-0" />
                    <span>Phân công</span>
                  </button>
                )}
              </div>
            </>
          ) : inspector.selectedProcessor ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">
                    {inspector.selectedProcessor.label} (
                    {inspector.selectedProcessor.assignedWorkerIds.length}/
                    {inspector.selectedProcessor.maxWorkers} NV)
                  </div>
                  <div className="text-[11px] text-orange-300 truncate">
                    {inspector.selectedProcessor.statusText}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => engineRef.current?.clearSelection()}
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  aria-label="Đóng"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] px-2 py-1 rounded bg-white/5 border border-white/10">
                <span className="text-slate-300">
                  {inspector.selectedProcessor.isRented ? 'Trạng thái: Đang thuê' : 'Trạng thái: Chưa thuê'}
                </span>
                <span className="font-mono-num font-semibold text-amber-300">
                  {getLotRentFee(inspector.selectedProcessor.dailyRent)}V/ngày
                </span>
              </div>
              <div className="w-full h-1.5 rounded-sm bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-orange-400 transition-all duration-200"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (inspector.selectedProcessor.machineState === 'output_ready'
                          ? 1
                          : inspector.selectedProcessor.progressTimer /
                            Math.max(1, inspector.selectedProcessor.duration)) * 100,
                      ),
                    )}%`,
                  }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {!inspector.selectedProcessor.isRented ? (
                  <button
                    type="button"
                    disabled={
                      resources.farmLevel < inspector.selectedProcessor.requiredFarmLevel ||
                      resources.gold < getLotRentFee(inspector.selectedProcessor.dailyRent)
                    }
                    onClick={() =>
                      engineRef.current?.rentProcessorPlant(inspector.selectedProcessor!.id)
                    }
                    className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    <Factory className="w-3 h-3 shrink-0" />
                    <span>
                      {resources.farmLevel < inspector.selectedProcessor.requiredFarmLevel
                        ? `Khóa (Lv.${inspector.selectedProcessor.requiredFarmLevel})`
                        : `Thuê xưởng (${getLotRentFee(inspector.selectedProcessor.dailyRent)}V/ng)`}
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openAssignModal('proc')}
                      className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-orange-600 hover:bg-orange-500 text-white cursor-pointer"
                    >
                      <Factory className="w-3 h-3 shrink-0" />
                      <span>Phân công</span>
                    </button>
                    {inspector.selectedProcessor.assignedWorkerIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.clearProcessorAssignment(
                            inspector.selectedProcessor!.id,
                          )
                        }
                        className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-700 hover:bg-slate-600 text-slate-100 cursor-pointer"
                      >
                        Gỡ hết
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        engineRef.current?.returnProcessorPlant(inspector.selectedProcessor!.id)
                      }
                      className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-700/85 hover:bg-rose-600 text-white cursor-pointer"
                    >
                      Trả xưởng
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{selectionLabel}</div>
                  <div className="text-[11px] text-slate-300 truncate">
                    {selectionInfo.hasBoss
                      ? 'Click phải bản đồ hoặc công trình để di chuyển'
                      : `${selectionInfo.farmerCount} nhân sự đang được chọn`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => engineRef.current?.clearSelection()}
                  className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  aria-label="Bỏ chọn"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {selectionInfo.hasBoss && resources.bossRidingMotorbike && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.bossDismountMotorbike()}
                    className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-600 hover:bg-amber-500 text-white cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3 shrink-0" />
                    <span>Xuống xe</span>
                  </button>
                )}
                {selectionInfo.hasBoss &&
                  !resources.bossRidingMotorbike &&
                  resources.motorbikesIdle > 0 && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.bossMountMotorbike()}
                      className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer whitespace-nowrap"
                    >
                      <span>Lái Xe Máy</span>
                    </button>
                  )}
                {!selectionInfo.hasBoss && (
                  <button
                    type="button"
                    onClick={() => openAssignModal()}
                    className="flex-1 flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                  >
                    <ClipboardList className="w-3 h-3 shrink-0" />
                    <span>Phân công</span>
                  </button>
                )}
                {selectionInfo.hasBoss && selectionInfo.farmerCount > 0 && (
                  <button
                    type="button"
                    onClick={() => openAssignModal()}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                  >
                    Phân công
                  </button>
                )}
                {selectionInfo.hasVehicleAttached && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.detachSelectedVehicles()}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-700 hover:bg-slate-600 text-slate-100 cursor-pointer"
                  >
                    Thả xe
                  </button>
                )}
              </div>
            </>
          )}
        </aside>
      )}

      {!showContextPanel &&
        resources.bossRidingMotorbike &&
        !activeShop &&
        !financeOpen &&
        !hrOpen &&
        !buyerProposalOpen &&
        !assignModalOpen &&
        !guideOpen && (
          <div
            className={`pointer-events-auto fixed left-3 max-[899px]:left-1.5 z-30 flex items-center gap-2 rounded-xl bg-[#121b15]/90 backdrop-blur-md border border-cyan-400/40 shadow-2xl px-3 py-2 transition-all duration-200 ${
              dockCollapsed ? 'bottom-3' : 'bottom-12 max-[899px]:bottom-13'
            }`}
          >
            <span className="text-[11px] font-semibold text-cyan-200 whitespace-nowrap">
              Ông Chủ đang lái Xe Máy ({MOTORBIKE_SPEED} ô/s)
            </span>
            <button
              type="button"
              onClick={() => engineRef.current?.bossDismountMotorbike()}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-600 hover:bg-amber-500 text-white cursor-pointer whitespace-nowrap"
            >
              Xuống xe
            </button>
          </div>
        )}

      {/* Plot, Livestock, Fish Pond & Processing Assignment Modal (On-Demand) */}
      {assignModalOpen && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-3">
          <aside className="game-modal w-[440px] max-w-[94vw] rounded-xl bg-[#162019]/98 backdrop-blur-md border border-sky-400/35 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                {assignMode === 'proc' ? (
                  <Factory className="w-4 h-4 text-orange-400" />
                ) : assignMode === 'fish' ? (
                  <Fish className="w-4 h-4 text-cyan-400" />
                ) : (
                  <ClipboardList className="w-4 h-4 text-sky-400" />
                )}
                <h2 className="text-sm font-semibold text-white">
                  {assignMode === 'pen'
                    ? 'Phân Công Chăn Nuôi'
                    : assignMode === 'fish'
                      ? 'Phân Công Ao Nuôi Cá'
                      : assignMode === 'proc'
                        ? 'Phân Công Chế Biến'
                        : 'Phân Công Canh Tác'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Đóng bảng phân công"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

          <div className="grid grid-cols-4 gap-1 mt-3 p-1 rounded-lg bg-[#111913] border border-white/10">
            <button
              type="button"
              onClick={() => setAssignMode('plot')}
              className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                assignMode === 'plot'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Trồng trọt
            </button>
            <button
              type="button"
              onClick={() => setAssignMode('pen')}
              className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                assignMode === 'pen'
                  ? 'bg-amber-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Chăn nuôi
            </button>
            <button
              type="button"
              onClick={() => setAssignMode('fish')}
              className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                assignMode === 'fish'
                  ? 'bg-cyan-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {resources.farmLevel < FISH_POND_REQUIRED_LEVEL && (
                <Lock className="w-3 h-3 text-amber-300 shrink-0" />
              )}
              <span>Ao cá</span>
            </button>
            <button
              type="button"
              onClick={() => setAssignMode('proc')}
              className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                assignMode === 'proc'
                  ? 'bg-orange-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {resources.farmLevel < 4 && <Lock className="w-3 h-3 text-amber-300 shrink-0" />}
              <span>Chế biến</span>
            </button>
          </div>

          {assignMode === 'plot' ? (
            <div className="mt-3 space-y-3">
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">
                  Chọn ô đất trồng đã mở ({resources.unlockedPlotCount}/{resources.maxPlotsForLevel} ô)
                </label>
                <select
                  value={assignPlotId}
                  onChange={(e) => {
                    setAssignPlotId(e.target.value);
                    engineRef.current?.selectPlotById(e.target.value);
                  }}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#202c24] border border-white/15 text-xs text-white"
                >
                  {inspector.plots
                    .filter((p) => !p.locked)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label} — {p.statusText}
                      </option>
                    ))}
                </select>
              </div>

              {activeInspectPlot && (
                <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10 text-xs">
                  <div className="flex items-center justify-between text-slate-300 mb-1">
                    <span>Trạng thái ô đất</span>
                    <span
                      className={`font-semibold ${
                        activeInspectPlot.state === 'UNPLOWED'
                          ? 'text-amber-300'
                          : activeInspectPlot.state === 'PLOWED'
                            ? 'text-emerald-300'
                            : activeInspectPlot.state === 'ripe'
                              ? 'text-yellow-300'
                              : 'text-sky-300'
                      }`}
                    >
                      {activeInspectPlot.state === 'UNPLOWED'
                        ? 'Chưa xới'
                        : activeInspectPlot.state === 'PLOWED'
                          ? 'Đã xới luống'
                          : activeInspectPlot.state === 'ripe'
                            ? 'Chín · Thu hoạch'
                            : `Đợt ${activeInspectPlot.careCycle}/${CROP_CONFIG[activeInspectPlot.cropType].careCycles}`}
                    </span>
                  </div>
                  <div className="font-semibold text-sky-200">{activeInspectPlot.statusText}</div>
                  {activeInspectPlot.assignedFarmerName && (
                    <div className="text-[11px] text-slate-400 mt-1">
                      Phụ trách: {activeInspectPlot.assignedFarmerName}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Chọn Nhân viên phụ trách</label>
                <select
                  value={assignFarmerId}
                  onChange={(e) => setAssignFarmerId(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#202c24] border border-white/15 text-xs text-white"
                >
                  {inspector.farmers.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.statusText})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">
                  Chọn Loại cây trồng (
                  {CROP_CONFIG[assignCropType].growDuration} giây ·{' '}
                  {CROP_CONFIG[assignCropType].careCycles} lượt chăm sóc)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(CROP_CONFIG) as CropType[]).map((cropType) => {
                    const crop = CROP_CONFIG[cropType];
                    const seedCount = resources[`${cropType}Seeds` as
                      | 'wheatSeeds'
                      | 'cornSeeds'
                      | 'carrotSeeds'
                      | 'tomatoSeeds'
                      | 'potatoSeeds'];
                    const isLocked = resources.farmLevel < crop.requiredLevel;
                    return (
                      <button
                        key={cropType}
                        type="button"
                        onClick={() => setAssignCropType(cropType)}
                        disabled={isLocked}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-40 cursor-pointer ${
                          assignCropType === cropType
                            ? 'bg-lime-700/70 border-lime-400 text-white'
                            : 'bg-[#202c24] border-white/10 text-slate-300'
                        }`}
                      >
                        {crop.label} ({seedCount} hạt){isLocked ? ` · Lv.${crop.requiredLevel}` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAssignSubmit}
                  className="flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
                >
                  Phân công chăm sóc
                </button>
                {activeInspectPlot?.assignedFarmerId && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.clearPlotAssignment(activeInspectPlot.id)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                )}
              </div>
            </div>
          ) : assignMode === 'pen' ? (
            <div className="mt-3 space-y-3">
              {inspector.pens.length === 0 ? (
                <div className="p-3 rounded-lg bg-[#202c24] border border-amber-400/35 text-xs space-y-2.5">
                  <p className="text-slate-200 leading-relaxed">
                    Hiện chưa có Chuồng Gà hoặc Chuồng Bò nào được xây. Hãy thuê/mua một{' '}
                    <strong className="text-amber-300">Lô Chăn Nuôi phía Tây</strong> và xây chuồng
                    (Gà từ Lv.2 · Bò từ Lv.3).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLandModalTab('livestock');
                      openShopModal('land_expansion');
                      engineRef.current?.focusExpansionLots();
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                  >
                    Mở Quy hoạch Lô Chăn Nuôi
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">Chọn Chuồng trại</label>
                    <select
                      value={assignPenId}
                      onChange={(e) => {
                        setAssignPenId(e.target.value);
                        engineRef.current?.selectPenById(e.target.value);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-[#202c24] border border-white/15 text-xs text-white"
                    >
                      {inspector.pens.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label} Lv.{p.level} ({p.animalCount}/{p.maxAnimals} con) — {p.statusText}
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeInspectPen && (
                    <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10 text-xs space-y-1.5">
                      <div className="flex items-center justify-between text-slate-300">
                        <span>
                          {activeInspectPen.label} (Cấp {activeInspectPen.level}/{MAX_PEN_LEVEL})
                        </span>
                        <span className="font-mono-num text-amber-300">
                          {activeInspectPen.animalCount}/{activeInspectPen.maxAnimals} con
                        </span>
                      </div>
                      <div className="font-semibold text-sky-200">{activeInspectPen.statusText}</div>
                      {activeInspectPen.nextUpgradeCost !== null && (
                        <button
                          type="button"
                          disabled={resources.gold < activeInspectPen.nextUpgradeCost}
                          onClick={() =>
                            engineRef.current?.upgradeLivestockPen(activeInspectPen.id)
                          }
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5" />
                          <span>
                            Nâng cấp Cấp {activeInspectPen.level + 1} (Tối đa{' '}
                            {PEN_UPGRADE_CONFIG[(activeInspectPen.level + 1) as PenLevel].maxAnimals}{' '}
                            con · {activeInspectPen.nextUpgradeCost}V)
                          </span>
                        </button>
                      )}
                      {activeInspectPen.assignedFarmerName && (
                        <div className="text-[11px] text-slate-400">
                          Phụ trách: {activeInspectPen.assignedFarmerName}
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Chọn Nhân viên chăn nuôi
                    </label>
                    <select
                      value={assignFarmerId}
                      onChange={(e) => setAssignFarmerId(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-[#202c24] border border-white/15 text-xs text-white"
                    >
                      {inspector.farmers.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.statusText})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleAssignSubmit}
                      disabled={Boolean(activeInspectPen?.progressionLocked)}
                      className="flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white transition-colors cursor-pointer"
                    >
                      Phân công chăm chuồng
                    </button>
                    {activeInspectPen?.assignedFarmerId && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.clearPenAssignment(activeInspectPen.id)}
                        className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors cursor-pointer"
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : assignMode === 'fish' ? (
            <div className="mt-3 space-y-3">
              {resources.farmLevel < FISH_POND_REQUIRED_LEVEL && (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-950/60 border border-amber-400/40 text-amber-200 text-xs">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  <div>
                    <div className="font-semibold">
                      Ao Nuôi Cá phía Nam mở khóa ở Trang trại Lv.{FISH_POND_REQUIRED_LEVEL}
                    </div>
                    <div className="text-[11px] text-amber-100/80 mt-0.5">
                      Hiện tại: Lv.{resources.farmLevel}. Nâng cấp trang trại để mở khóa nuôi Cá Tra
                      & Cá Chép!
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Chọn Ao Nuôi Cá</label>
                <select
                  value={assignPondId}
                  onChange={(e) => {
                    setAssignPondId(e.target.value);
                    engineRef.current?.selectFishPondById(e.target.value);
                  }}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#202c24] border border-white/15 text-xs text-white"
                >
                  {inspector.fishPonds.map((pond) => (
                    <option key={pond.id} value={pond.id}>
                      {pond.label} — {pond.statusText}
                    </option>
                  ))}
                </select>
              </div>

              {activeInspectPond && (
                <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>{activeInspectPond.label}</span>
                    <span className="font-mono-num text-cyan-300">
                      {activeInspectPond.isDug
                        ? `${FISH_CONFIG[activeInspectPond.species].label} · ${activeInspectPond.fishCount}/${activeInspectPond.maxFish}`
                        : activeInspectPond.status === 'locked'
                          ? 'Chưa mở đất'
                          : 'Chưa đào ao'}
                    </span>
                  </div>
                  <div className="font-semibold text-cyan-200">{activeInspectPond.statusText}</div>
                  {!activeInspectPond.isDug && (
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedFishPondId(activeInspectPond.id);
                        openShopModal('fish_pond');
                        engineRef.current?.focusFishPonds();
                      }}
                      className="w-full px-3 py-1.5 rounded-md bg-cyan-700 hover:bg-cyan-600 text-white font-semibold cursor-pointer"
                    >
                      Mở bảng Thuê đất & Đào Ao Cá
                    </button>
                  )}
                </div>
              )}

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">
                  Chọn Nông dân chăm Ao Cá (Rải Cám & Thu hoạch cá)
                </label>
                <select
                  value={assignFarmerId}
                  onChange={(e) => setAssignFarmerId(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#202c24] border border-white/15 text-xs text-white"
                >
                  {inspector.farmers.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.statusText})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAssignSubmit}
                  disabled={!activeInspectPond || !activeInspectPond.isDug}
                  className="flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white transition-colors cursor-pointer"
                >
                  Phân công chăm Ao Cá
                </button>
                {activeInspectPond?.assignedFarmerId && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.clearFishPondAssignment(activeInspectPond.id)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {resources.farmLevel < 4 && (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-950/60 border border-amber-400/40 text-amber-200 text-xs">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  <div>
                    <div className="font-semibold">
                      Khu Chế Biến mở khóa ở Trang trại Lv.4 (800 EXP)
                    </div>
                    <div className="text-[11px] text-amber-100/80 mt-0.5">
                      Hiện tại: Lv.{resources.farmLevel} ({resources.farmXp}/800 EXP). Xuất kho nông
                      sản & sản phẩm chăn nuôi vào Nhà Kho để tích lũy EXP!
                    </div>
                  </div>
                </div>
              )}
              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Chọn Dây chuyền chế biến</label>
                <select
                  value={assignProcId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setAssignProcId(nextId);
                    engineRef.current?.selectProcessorById(nextId);
                    const matched = inspector.processors.find((p) => p.id === nextId);
                    if (matched) {
                      setAssignRecipeId(matched.pendingRecipe ?? matched.activeRecipe);
                    }
                  }}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#202c24] border border-white/15 text-xs text-white"
                >
                  {inspector.processors.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} — {p.statusText}
                    </option>
                  ))}
                </select>
              </div>

              {activeInspectProc && (
                <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10 text-xs space-y-2">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="font-medium">{activeInspectProc.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-orange-950/70 border border-orange-400/35 text-[10px] font-mono-num text-orange-200">
                        {activeInspectProc.assignedWorkerIds.length}/{activeInspectProc.maxWorkers} NV
                        {activeInspectProc.activeWorkerCount > 0
                          ? ` · ${Math.round(activeInspectProc.speedMultiplier * 100)}%`
                          : ''}
                      </span>
                      <span className="font-mono-num text-amber-300">
                        {Math.round(
                          (activeInspectProc.machineState === 'output_ready'
                            ? 1
                            : activeInspectProc.progressTimer /
                              Math.max(1, activeInspectProc.duration)) * 100,
                        )}
                        %
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-[#161f19] border border-white/10">
                    <div>
                      <div className="text-[11px] font-semibold text-white">
                        {activeInspectProc.isRented ? 'Đã thuê xưởng hôm nay' : 'Chưa thuê xưởng'}
                      </div>
                      <div className="text-[10px] text-amber-300 font-mono-num">
                        Phí thuê ngày: {getLotRentFee(activeInspectProc.dailyRent)}V/ngày
                      </div>
                    </div>
                    {!activeInspectProc.isRented ? (
                      <button
                        type="button"
                        disabled={
                          resources.farmLevel < activeInspectProc.requiredFarmLevel ||
                          resources.gold < getLotRentFee(activeInspectProc.dailyRent)
                        }
                        onClick={() => engineRef.current?.rentProcessorPlant(activeInspectProc.id)}
                        className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-[11px] font-semibold text-white cursor-pointer shrink-0"
                      >
                        Thuê xưởng ({getLotRentFee(activeInspectProc.dailyRent)}V)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.returnProcessorPlant(activeInspectProc.id)}
                        className="px-2.5 py-1 rounded bg-rose-700/85 hover:bg-rose-600 text-[11px] font-semibold text-white cursor-pointer shrink-0"
                      >
                        Trả xưởng
                      </button>
                    )}
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-orange-400 transition-all duration-200"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (activeInspectProc.machineState === 'output_ready'
                              ? 1
                              : activeInspectProc.progressTimer /
                                Math.max(1, activeInspectProc.duration)) * 100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="font-semibold text-orange-200">{activeInspectProc.statusText}</div>
                  {activeInspectProc.assignedWorkerIds.length > 0 && (
                    <div className="pt-1 border-t border-white/10 space-y-1">
                      <div className="text-[11px] text-slate-400">
                        Công nhân đang phụ trách ({activeInspectProc.assignedWorkerIds.length}/
                        {activeInspectProc.maxWorkers}):
                      </div>
                      <div className="space-y-1">
                        {activeInspectProc.assignedWorkerIds.map((wid, idx) => (
                          <div
                            key={wid}
                            className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#161f19] border border-white/10"
                          >
                            <span className="text-[11px] text-slate-200 truncate">
                              {activeInspectProc.assignedWorkerNames[idx] ?? wid}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                engineRef.current?.clearProcessorAssignment(activeInspectProc.id, wid)
                              }
                              className="px-2 py-0.5 rounded bg-slate-700 hover:bg-rose-700 text-[10px] font-semibold text-slate-100 cursor-pointer shrink-0"
                            >
                              Gỡ
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">
                  Công thức dây chuyền (Tối đa 5 Công nhân: 100% / 160% / 220% / 275% / 330%)
                </label>
                {activeInspectProc?.type === 'windmill' ? (
                  <div className="p-2.5 rounded-lg bg-lime-900/30 border border-lime-400/40 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-lime-200">
                      <span>🌾 {PROCESSING_RECIPES.flour.label}</span>
                      <span className="font-mono-num text-amber-300">75 Vàng</span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      2 Lúa mì (Kho: {resources.wheatStored}) → 30 giây → 1 Bao Bột mì
                    </div>
                  </div>
                ) : activeInspectProc?.type === 'bakery' ? (
                  <div className="p-2.5 rounded-lg bg-orange-900/35 border border-orange-400/45 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-orange-200">
                      <span>🍞 {PROCESSING_RECIPES.bread.label}</span>
                      <span className="font-mono-num text-amber-300">180 Vàng</span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      1 Bột mì + 1 Trứng (Kho: {resources.flourStored} Bột · {resources.eggsStored}{' '}
                      Trứng) → 45s → 1 Khay Bánh mì
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-amber-900/35 border border-amber-400/45 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-amber-200">
                      <span>🧀 {PROCESSING_RECIPES.cheese.label}</span>
                      <span className="font-mono-num text-amber-300">320 Vàng</span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      2 Sữa bò (Kho: {resources.milkStored} Sữa bò) → 60s → 1 Bánh Phô mai
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">
                  Chọn Công nhân xưởng thêm vào dây chuyền
                </label>
                {factoryWorkers.length === 0 ? (
                  <div className="p-2.5 rounded-lg bg-[#231a15] border border-orange-400/35 text-xs space-y-2">
                    <p className="text-orange-200 leading-relaxed">
                      Chưa có <strong>Công nhân xưởng</strong> nào. Hãy thuê tại Trung tâm Lao động
                      ({PROFESSION_CONFIG.worker.brokerageFee}V · Mũ bảo hộ cam).
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        openShopModal('labor_center');
                        engineRef.current?.focusServices();
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer"
                    >
                      Mở Trung tâm Lao động
                    </button>
                  </div>
                ) : (
                  <select
                    value={assignWorkerId}
                    onChange={(e) => setAssignWorkerId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#202c24] border border-white/15 text-xs text-white"
                  >
                    {factoryWorkers.map((w) => {
                      const alreadyHere =
                        activeInspectProc?.assignedWorkerIds.includes(w.id) ?? false;
                      return (
                        <option key={w.id} value={w.id}>
                          {w.name} [Lv.{w.level} · {w.workSpeedPct}%] (
                          {alreadyHere ? 'Đang ở xưởng này' : w.statusText})
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!activeInspectProc || !assignWorkerId) return;
                    engineRef.current?.assignProcessorTask(
                      activeInspectProc.id,
                      assignWorkerId,
                      activeInspectProc.activeRecipe,
                    );
                  }}
                  disabled={
                    resources.farmLevel < 4 ||
                    Boolean(activeInspectProc?.progressionLocked) ||
                    !activeInspectProc?.isRented ||
                    factoryWorkers.length === 0 ||
                    !assignWorkerId ||
                    !activeInspectProc ||
                    activeInspectProc.assignedWorkerIds.includes(assignWorkerId) ||
                    activeInspectProc.assignedWorkerIds.length >= activeInspectProc.maxWorkers
                  }
                  className="flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-600 hover:bg-orange-500 disabled:bg-slate-700 disabled:text-slate-400 text-white transition-colors cursor-pointer"
                >
                  {resources.farmLevel < 4
                    ? 'Khóa (Mở ở Trang trại Lv.4)'
                    : !activeInspectProc?.isRented
                      ? 'Cần Thuê xưởng trước'
                      : activeInspectProc &&
                          activeInspectProc.assignedWorkerIds.length >= activeInspectProc.maxWorkers
                        ? `Đã đủ ${activeInspectProc.maxWorkers}/${activeInspectProc.maxWorkers} Công nhân`
                        : `Phân công (${activeInspectProc?.assignedWorkerIds.length ?? 0}/${activeInspectProc?.maxWorkers ?? 5})`}
                </button>
                {activeInspectProc && activeInspectProc.assignedWorkerIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.clearProcessorAssignment(activeInspectProc.id)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors cursor-pointer"
                  >
                    Gỡ hết
                  </button>
                )}
              </div>
            </div>
          )}
          </aside>
        </div>
      )}

      {/* Executive Office Modal (Văn Phòng Điều Hành) */}
      {activeShop === 'office' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[900px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-emerald-400/35 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <Briefcase className="w-4 h-4 text-emerald-400 shrink-0" />
              <h2 className="text-sm font-semibold text-white truncate">
                Văn Phòng Điều Hành — Điều Phối Kho, B2B & Thị Trường
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#121914] border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => setOfficeTab('allocation')}
              className={`min-h-[36px] px-3 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                officeTab === 'allocation'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              Phân Bổ 3 Luồng & B2B
            </button>
            <button
              type="button"
              onClick={() => setOfficeTab('market')}
              className={`min-h-[36px] px-3 py-1.5 rounded-md font-semibold cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                officeTab === 'market'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>Thị Trường & Giá Cả</span>
            </button>
          </div>

          {officeTab === 'allocation' ? (
            <div className="mt-3">{renderThreeStreamAllocationPanel(true)}</div>
          ) : (
            <div className="mt-3 space-y-3 text-xs">
              {/* Season & Weather Banner */}
              <div className="p-3 rounded-lg bg-[#142329] border border-sky-400/35 grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div className="flex items-start gap-2">
                  {renderWeatherBadgeIcon(resources.weatherType, 'w-5 h-5 mt-0.5')}
                  <div>
                    <div className="font-semibold text-white">
                      {resources.seasonLabel} · Ngày {resources.seasonDay}/{DAYS_PER_SEASON} (Năm{' '}
                      {resources.seasonYear})
                    </div>
                    <div className="text-[11px] text-emerald-300 mt-0.5">
                      {resources.seasonEffectSummary}
                    </div>
                  </div>
                </div>
                <div className="p-2 rounded bg-[#101c22] border border-white/10">
                  <div className="text-[10px] uppercase text-slate-400">Thời tiết hôm nay</div>
                  <div className="font-semibold text-sky-200 mt-0.5">{resources.weatherLabel}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    {WEATHER_META[resources.weatherType].detail}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#101c22] border border-white/10">
                  <div className="text-[10px] uppercase text-slate-400">Dự báo ngày mai</div>
                  <div className="font-semibold text-amber-200 mt-0.5 flex items-center gap-1.5">
                    {renderWeatherBadgeIcon(resources.tomorrowWeatherType, 'w-3.5 h-3.5')}
                    <span>{resources.tomorrowWeatherLabel}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Giá thay đổi hằng ngày theo sản lượng bán ra & cao điểm mùa.
                  </div>
                </div>
              </div>

              {/* Market Price Board */}
              <div className="rounded-lg bg-[#202c24] border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-[#151e18] text-slate-400 border-b border-white/10">
                        <th className="py-2 px-2.5 font-semibold">Mặt hàng</th>
                        <th className="py-2 px-2 font-semibold text-right">Giá gốc</th>
                        <th className="py-2 px-2 font-semibold text-right">Hôm nay</th>
                        <th className="py-2 px-2 font-semibold text-center">Hệ số</th>
                        <th className="py-2 px-2 font-semibold text-center">Xu hướng</th>
                        <th className="py-2 px-2 font-semibold text-center">Biểu đồ 7 ngày</th>
                        <th className="py-2 px-2.5 font-semibold">Dự báo ngày mai</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {(resources.marketPrices ?? []).map((row) => {
                        const multBadgeClass =
                          row.multiplier >= 1.2
                            ? 'bg-emerald-900/75 border-emerald-400/50 text-emerald-200'
                            : row.multiplier >= 1.08
                              ? 'bg-teal-900/60 border-teal-400/35 text-teal-200'
                              : row.multiplier <= 0.9
                                ? 'bg-rose-900/70 border-rose-400/45 text-rose-200'
                                : 'bg-slate-800/70 border-white/15 text-slate-200';
                        return (
                          <tr key={row.key} className="hover:bg-white/[0.03]">
                            <td className="py-2 px-2.5 font-semibold text-slate-100">
                              <div>{row.label}</div>
                              <div className="text-[10px] font-normal text-slate-400">
                                Hôm qua bán: {row.soldYesterday} · Hôm nay: {row.soldToday}
                              </div>
                            </td>
                            <td className="py-2 px-2 text-right font-mono-num text-slate-400">
                              {row.baseMarketPrice}V
                              {row.isTruckCargo && row.baseSupermarketPrice !== row.baseMarketPrice && (
                                <div className="text-[10px] text-slate-500">
                                  Sỉ {row.baseSupermarketPrice}V
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-2 text-right font-mono-num font-bold text-amber-300">
                              {row.dynamicMarketPrice}V
                              {row.isTruckCargo && row.dynamicSupermarketPrice !== row.dynamicMarketPrice && (
                                <div className="text-[10px] font-semibold text-emerald-300">
                                  Sỉ {row.dynamicSupermarketPrice}V
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-2 text-center">
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded border font-mono-num font-bold ${multBadgeClass}`}
                              >
                                {row.multiplier.toFixed(2)}x
                              </span>
                            </td>
                            <td className="py-2 px-2 text-center font-semibold">
                              {row.trend === 'up' ? (
                                <span className="inline-flex items-center gap-0.5 text-emerald-300">
                                  <TrendingUp className="w-3 h-3" /> Tăng
                                </span>
                              ) : row.trend === 'down' ? (
                                <span className="inline-flex items-center gap-0.5 text-rose-300">
                                  <TrendingDown className="w-3 h-3" /> Giảm
                                </span>
                              ) : (
                                <span className="text-slate-400">Ổn định</span>
                              )}
                            </td>
                            <td className="py-2 px-2">
                              <div className="flex items-end justify-center gap-0.5 h-6">
                                {(row.history.length > 0 ? row.history : [row.multiplier]).map(
                                  (val, i) => {
                                    const pct = Math.max(
                                      18,
                                      Math.min(100, Math.round(((val - 0.78) / 0.58) * 100)),
                                    );
                                    const barCls =
                                      val >= 1.2
                                        ? 'bg-emerald-400'
                                        : val <= 0.9
                                          ? 'bg-rose-400'
                                          : 'bg-sky-400/80';
                                    return (
                                      <span
                                        key={i}
                                        className={`w-1.5 rounded-t-xs ${barCls}`}
                                        style={{ height: `${pct}%` }}
                                        title={`${val.toFixed(2)}x`}
                                      />
                                    );
                                  },
                                )}
                              </div>
                            </td>
                            <td className="py-2 px-2.5">
                              <div
                                className={`font-semibold ${
                                  row.tomorrowForecast === 'up'
                                    ? 'text-emerald-300'
                                    : row.tomorrowForecast === 'down'
                                      ? 'text-rose-300'
                                      : 'text-slate-300'
                                }`}
                              >
                                {row.tomorrowForecast === 'up'
                                  ? '▲ Dự báo tăng'
                                  : row.tomorrowForecast === 'down'
                                    ? '▼ Có thể giảm'
                                    : '➖ Đi ngang'}
                              </div>
                              <div className="text-[10px] text-slate-400">{row.tomorrowReason}</div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cold Storage Modal (Kho Lạnh Bảo Quản — Lv.8) */}
      {activeShop === 'cold_storage' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[860px] max-w-[94vw] rounded-xl bg-[#132028]/96 border border-cyan-400/45 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <Snowflake className="w-4 h-4 text-cyan-300 shrink-0" />
              <h2 className="text-sm font-semibold text-white truncate">
                Kho Lạnh Bảo Quản · Cách Ly Giá Trị Cao (Lv.{COLD_STORAGE_REQUIRED_LEVEL})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!resources.coldStorage.unlocked ? (
            <div className="mt-3 p-4 rounded-lg bg-amber-950/60 border border-amber-400/45 text-amber-100 text-xs flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold">
                  Kho Lạnh Bảo Quản mở khóa ở Trang trại Lv.{COLD_STORAGE_REQUIRED_LEVEL}
                </div>
                <p className="text-[11px] text-amber-200/85">
                  Hiện tại Trang trại đang ở Lv.{resources.farmLevel}. Hãy tích trữ nông sản, thủy
                  sản, thành phẩm khi thị trường giảm giá (0.8x) vào Kho Lạnh sức chứa 200 để đợi
                  đỉnh giá (1.2x - 1.35x) rồi xả chốt lời!
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-3 text-xs">
              {/* Ownership / Rental & Capacity Banner */}
              <div className="p-3 rounded-lg bg-[#192b35] border border-cyan-400/35 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-cyan-200 flex items-center gap-1.5">
                      <ThermometerSnowflake className="w-4 h-4 text-cyan-300 shrink-0" />
                      <span>
                        {resources.coldStorage.owned
                          ? 'Đang Sở Hữu Vĩnh Viễn (0V thuê/ngày)'
                          : resources.coldStorage.rented
                            ? `Đang Thuê (${resources.coldStorage.rentDaily}V/ngày)`
                            : 'Chưa kích hoạt vận hành (Chọn Thuê hoặc Mua đứt)'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      Hàng trong Kho Lạnh tách biệt hoàn toàn: Sales & Xưởng chế biến không tự lấy.
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {!resources.coldStorage.owned && !resources.coldStorage.rented && (
                      <button
                        type="button"
                        disabled={resources.gold < resources.coldStorage.rentDaily}
                        onClick={() => engineRef.current?.rentColdStorage()}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                      >
                        Thuê ({resources.coldStorage.rentDaily}V/ngày)
                      </button>
                    )}
                    {resources.coldStorage.rented && !resources.coldStorage.owned && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.returnColdStorage()}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-semibold cursor-pointer"
                      >
                        Trả Kho (Hoàn hàng về Nhà Kho)
                      </button>
                    )}
                    {!resources.coldStorage.owned && (
                      <button
                        type="button"
                        disabled={resources.gold < resources.coldStorage.buyPrice}
                        onClick={() => engineRef.current?.buyColdStorage()}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                      >
                        Mua đứt ({resources.coldStorage.buyPrice.toLocaleString('vi-VN')}V)
                      </button>
                    )}
                  </div>
                </div>

                {/* Capacity Bar & Bulk Sell Profit Action */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2 border-t border-white/10 items-center">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300">Sức chứa Kho Lạnh</span>
                      <span className="font-mono-num font-bold text-cyan-200">
                        {resources.coldStorage.used} / {resources.coldStorage.capacity} kiện
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-sky-300 transition-all duration-200"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (resources.coldStorage.used /
                                Math.max(1, resources.coldStorage.capacity)) *
                                100,
                            ),
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono-num">
                      <span className="text-slate-400">
                        Giá gốc: {resources.coldStorage.estimatedBaseValue.toLocaleString('vi-VN')}V
                      </span>
                      <span className="text-emerald-300 font-semibold">
                        Giá hôm nay:{' '}
                        {resources.coldStorage.estimatedDynamicValue.toLocaleString('vi-VN')}V
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2">
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#101c22] border border-white/10">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span className="text-[11px] text-slate-300 whitespace-nowrap">
                        Tự chốt lời khi ≥
                      </span>
                      <select
                        value={resources.coldStorage.autoSellThreshold}
                        disabled={!resources.coldStorage.active}
                        onChange={(e) =>
                          engineRef.current?.setColdStorageAutoSellThreshold(Number(e.target.value))
                        }
                        className="bg-[#162730] text-amber-200 font-mono-num font-semibold text-[11px] px-1.5 py-1 rounded border border-white/15 focus:outline-none cursor-pointer"
                      >
                        {COLD_STORAGE_AUTO_SELL_THRESHOLDS.map((t) => (
                          <option key={t} value={t}>
                            {t === 0 ? 'Tắt tự động' : `${t.toFixed(2)}x`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={!resources.coldStorage.active || resources.coldStorage.used <= 0}
                      onClick={() => engineRef.current?.releaseAndSellColdStorage()}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold font-mono-num cursor-pointer whitespace-nowrap"
                    >
                      Xả Kho Chốt Lời (+
                      {resources.coldStorage.estimatedDynamicValue.toLocaleString('vi-VN')}V)
                    </button>
                  </div>
                </div>
              </div>

              {/* Per-item Deposit / Withdraw / Auto-Stash Controls */}
              <div className="space-y-1.5 max-h-[48vh] overflow-y-auto pr-1">
                {TRUCK_CARGO_ITEMS.map((item) => {
                  const barnStock = getBarnStockForTruckKey(item.key);
                  const coldQty = resources.coldStorage.inventory[item.key] ?? 0;
                  const targetQty = resources.coldStorage.stashTargets[item.key] ?? 0;
                  const mult = getDynamicMultiplier(item.key);
                  const basePrice =
                    item.key === 'pangasius' || item.key === 'carp'
                      ? FISH_CONFIG[item.key].marketPrice
                      : item.marketPrice;
                  const dynPrice = getDynPrice(basePrice, item.key);
                  const freeSpace = Math.max(
                    0,
                    resources.coldStorage.capacity - resources.coldStorage.used,
                  );

                  return (
                    <div
                      key={item.key}
                      className="p-2.5 rounded-lg bg-[#192730] border border-white/10 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="min-w-[190px]">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-white">{item.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded font-mono-num text-[10px] font-bold border ${
                              mult >= 1.2
                                ? 'bg-emerald-900/75 border-emerald-400/50 text-emerald-200'
                                : mult <= 0.9
                                  ? 'bg-rose-900/70 border-rose-400/45 text-rose-200'
                                  : 'bg-slate-800/75 border-white/15 text-slate-200'
                            }`}
                          >
                            {mult.toFixed(2)}x · {dynPrice}V/{item.unit}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono-num mt-0.5 text-slate-300 flex items-center gap-2">
                          <span>
                            Nhà Kho: <strong className="text-sky-300">{barnStock}</strong>
                          </span>
                          <span>·</span>
                          <span>
                            Kho Lạnh: <strong className="text-cyan-200">{coldQty}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* Deposit controls */}
                        <div className="flex items-center gap-1 bg-[#111c23] p-1 rounded-md border border-white/10">
                          <span className="text-[10px] text-slate-400 px-1">Cất:</span>
                          <button
                            type="button"
                            disabled={!resources.coldStorage.active || barnStock <= 0 || freeSpace <= 0}
                            onClick={() => engineRef.current?.depositToColdStorage(item.key, 5)}
                            className="px-2 py-1 rounded bg-sky-700 hover:bg-sky-600 disabled:opacity-40 text-[11px] font-mono-num text-white cursor-pointer"
                          >
                            +5
                          </button>
                          <button
                            type="button"
                            disabled={!resources.coldStorage.active || barnStock <= 0 || freeSpace <= 0}
                            onClick={() => engineRef.current?.depositToColdStorage(item.key, 10)}
                            className="px-2 py-1 rounded bg-sky-700 hover:bg-sky-600 disabled:opacity-40 text-[11px] font-mono-num text-white cursor-pointer"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            disabled={!resources.coldStorage.active || barnStock <= 0 || freeSpace <= 0}
                            onClick={() =>
                              engineRef.current?.depositToColdStorage(
                                item.key,
                                Math.min(barnStock, freeSpace),
                              )
                            }
                            className="px-2 py-1 rounded bg-cyan-700 hover:bg-cyan-600 disabled:opacity-40 text-[11px] text-white font-semibold cursor-pointer"
                          >
                            Nạp hết
                          </button>
                        </div>

                        {/* Withdraw controls */}
                        <div className="flex items-center gap-1 bg-[#111c23] p-1 rounded-md border border-white/10">
                          <span className="text-[10px] text-slate-400 px-1">Rút:</span>
                          <button
                            type="button"
                            disabled={!resources.coldStorage.active || coldQty <= 0}
                            onClick={() => engineRef.current?.withdrawFromColdStorage(item.key, 5)}
                            className="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-[11px] font-mono-num text-white cursor-pointer"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            disabled={!resources.coldStorage.active || coldQty <= 0}
                            onClick={() =>
                              engineRef.current?.withdrawFromColdStorage(item.key, coldQty)
                            }
                            className="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-[11px] text-white cursor-pointer"
                          >
                            Rút hết
                          </button>
                        </div>

                        {/* Auto-stash daily target */}
                        <div
                          className="flex items-center gap-1 bg-[#111c23] p-1 rounded-md border border-white/10"
                          title="Mức tự động gom vào Kho Lạnh cuối mỗi ngày nếu Nhà Kho có dư"
                        >
                          <span className="text-[10px] text-slate-400 px-1">Tự gom:</span>
                          <button
                            type="button"
                            disabled={!resources.coldStorage.active || targetQty <= 0}
                            onClick={() =>
                              engineRef.current?.setColdStorageStashTarget(
                                item.key,
                                Math.max(0, targetQty - 5),
                              )
                            }
                            className="px-1.5 py-0.5 rounded bg-[#182730] hover:bg-white/10 disabled:opacity-40 text-[10px] font-mono-num text-slate-200 cursor-pointer"
                          >
                            -5
                          </button>
                          <span className="w-7 text-center font-mono-num font-bold text-cyan-200 text-[11px]">
                            {targetQty}
                          </span>
                          <button
                            type="button"
                            disabled={!resources.coldStorage.active}
                            onClick={() =>
                              engineRef.current?.setColdStorageStashTarget(
                                item.key,
                                Math.min(COLD_STORAGE_CAPACITY, targetQty + 5),
                              )
                            }
                            className="px-1.5 py-0.5 rounded bg-cyan-800/70 hover:bg-cyan-700 disabled:opacity-40 text-[10px] font-mono-num text-cyan-100 cursor-pointer"
                          >
                            +5
                          </button>
                        </div>

                        {/* Per-item Sell Profit */}
                        <button
                          type="button"
                          disabled={!resources.coldStorage.active || coldQty <= 0}
                          onClick={() => engineRef.current?.releaseAndSellColdStorage(item.key)}
                          className="px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold font-mono-num cursor-pointer"
                        >
                          Chốt lời ({coldQty * dynPrice}V)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Research Lab & Tech Tree Modal (Trung Tâm Nghiên Cứu Nông Nghiệp — Lv.5) */}
      {activeShop === 'research_lab' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trung Tâm Nghiên Cứu Nông Nghiệp"
          className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[920px] max-w-[95vw] rounded-xl bg-[#0d151c] border border-cyan-500/40 shadow-2xl p-4 max-h-[86vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-cyan-500/20">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-400/40 flex items-center justify-center shrink-0">
                <Microscope className="w-4 h-4 text-cyan-300" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-white truncate">
                  Trung Tâm Nghiên Cứu & Cây Công Nghệ Nông Nghiệp
                </h2>
                <p className="text-[11px] text-slate-400 truncate">
                  Mỗi thời điểm chỉ nghiên cứu 1 công nghệ · Cộng hưởng vĩnh viễn toàn trang trại
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => engineRef.current?.focusResearchLab()}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#14222d] hover:bg-[#1a2e3d] border border-cyan-500/30 text-[11px] font-semibold text-cyan-200 cursor-pointer flex items-center gap-1"
                title="Đưa camera tới Trung Tâm Nghiên Cứu"
              >
                <MapPin className="w-3.5 h-3.5 text-cyan-300" />
                <span className="hidden sm:inline">Định vị</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveShop(null)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Đóng Trung Tâm Nghiên Cứu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-3 text-xs">
            {!resources.researchLabUnlocked ? (
              <div className="p-3.5 rounded-lg bg-[#1c1610] border border-amber-500/40 text-amber-100 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-semibold">
                    Trung Tâm Nghiên Cứu mở khóa từ Trang trại Lv.{RESEARCH_LAB_REQUIRED_LEVEL}
                  </div>
                  <p className="text-[11px] text-amber-200/85 tabular-nums">
                    Cấp hiện tại: Lv.{resources.farmLevel}/{RESEARCH_LAB_REQUIRED_LEVEL}. Đạt Lv.
                    {RESEARCH_LAB_REQUIRED_LEVEL} để khởi công mái vòm khoa học ({RESEARCH_LAB_BUILD_COST}{' '}
                    Vàng) và mở khóa 2 nhánh Công nghệ Giống & Cơ Giới Hóa.
                  </p>
                </div>
              </div>
            ) : !resources.hasResearchLab ? (
              <div className="p-4 rounded-lg bg-[#111e28] border border-cyan-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-bold text-cyan-200">
                    Khu đất Mái Vòm Khoa Học đã sẵn sàng khởi công
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Xây dựng Trung Tâm Nghiên Cứu Nông Nghiệp gần Văn Phòng Điều Hành để mở khóa
                    Cây Công Nghệ 6 cấp (Kháng bệnh, Chịu lạnh, Siêu năng suất, Eco động cơ, Tưới tự
                    động & Đào tạo cấp cao).
                  </p>
                </div>
                <button
                  type="button"
                  disabled={resources.gold < RESEARCH_LAB_BUILD_COST}
                  onClick={() => engineRef.current?.buildResearchLab()}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-bold font-mono-num shrink-0 cursor-pointer"
                >
                  Xây Trung Tâm ({RESEARCH_LAB_BUILD_COST.toLocaleString('vi-VN')} Vàng)
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-[#111e28] border border-cyan-500/30 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-cyan-200">
                    Tiến độ Cây Công Nghệ:{' '}
                    <span className="font-mono-num text-white">
                      {resources.unlockedTechs.length}/6 công nghệ hoàn thành
                    </span>
                  </div>
                  <div className="font-mono-num text-[11px] text-slate-300">
                    Farm Lv.{resources.farmLevel} · Ngân quỹ:{' '}
                    <span className="text-amber-300 font-semibold">
                      {resources.gold.toLocaleString('vi-VN')}V
                    </span>
                  </div>
                </div>

                {resources.activeResearchId ? (
                  (() => {
                    const activeCfg = TECH_TREE_CONFIG[resources.activeResearchId];
                    const duration = Math.max(1, resources.researchDuration || activeCfg.durationSec);
                    const pct = Math.max(
                      0,
                      Math.min(100, Math.round(((duration - resources.researchTimer) / duration) * 100)),
                    );
                    const remainSec = Math.max(0, Math.ceil(resources.researchTimer));
                    return (
                      <div className="p-2.5 rounded-lg bg-[#0b141b] border border-cyan-400/45 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-cyan-200">
                            Đang nghiên cứu: <strong className="text-white">{activeCfg.name}</strong>
                          </span>
                          <span className="font-mono-num text-cyan-300 font-semibold">
                            Còn {remainSec}s / {duration}s ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-cyan-400 transition-[width] duration-200"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="text-[11px] text-slate-300">
                    Phòng thí nghiệm đang rảnh — Chọn một công nghệ khả dụng bên dưới để bắt đầu nghiên cứu.
                  </div>
                )}
              </div>
            )}

            {/* 2-Branch Sequential Tech Tree */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(['bio', 'mech'] as TechBranchId[]).map((branchId) => {
                const branchMeta = TECH_BRANCH_META[branchId];
                const techIds = TECH_ORDER_BY_BRANCH[branchId];
                const isBio = branchId === 'bio';

                return (
                  <div
                    key={branchId}
                    className={`p-3 rounded-lg bg-[#101921] border ${
                      isBio ? 'border-emerald-500/30' : 'border-sky-500/30'
                    } space-y-2`}
                  >
                    <div className="pb-2 border-b border-white/10">
                      <div
                        className={`font-bold text-xs ${
                          isBio ? 'text-emerald-300' : 'text-sky-300'
                        }`}
                      >
                        {branchMeta.label}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{branchMeta.subtitle}</div>
                    </div>

                    <div className="space-y-0">
                      {techIds.map((techId, idx) => {
                        const tech = TECH_TREE_CONFIG[techId];
                        const isUnlocked = resources.unlockedTechs.includes(techId);
                        const isResearchingThis = resources.activeResearchId === techId;
                        const prereqUnlocked =
                          tech.prerequisite === null ||
                          resources.unlockedTechs.includes(tech.prerequisite);
                        const levelMet = resources.farmLevel >= tech.requiredLevel;
                        const hasGold = resources.gold >= tech.cost;
                        const busyOther =
                          resources.activeResearchId !== null &&
                          resources.activeResearchId !== techId;
                        const canStart =
                          resources.hasResearchLab &&
                          !isUnlocked &&
                          !isResearchingThis &&
                          !busyOther &&
                          prereqUnlocked &&
                          levelMet &&
                          hasGold;

                        let statusText = 'Sẵn sàng';
                        let statusClass =
                          'bg-cyan-950 border-cyan-500/40 text-cyan-200';
                        if (isUnlocked) {
                          statusText = 'Đã hoàn thành';
                          statusClass =
                            'bg-emerald-950 border-emerald-500/45 text-emerald-300';
                        } else if (isResearchingThis) {
                          statusText = 'Đang nghiên cứu';
                          statusClass =
                            'bg-amber-950 border-amber-400/50 text-amber-200';
                        } else if (!resources.hasResearchLab) {
                          statusText = resources.researchLabUnlocked
                            ? 'Chưa xây Lab'
                            : `Mở ở Lv.${RESEARCH_LAB_REQUIRED_LEVEL}`;
                          statusClass =
                            'bg-slate-900 border-white/10 text-slate-400';
                        } else if (!levelMet) {
                          statusText = `Cần Farm Lv.${tech.requiredLevel}`;
                          statusClass =
                            'bg-slate-900 border-amber-500/30 text-amber-300';
                        } else if (!prereqUnlocked && tech.prerequisite) {
                          statusText = `Cần ${TECH_TREE_CONFIG[tech.prerequisite].shortLabel}`;
                          statusClass =
                            'bg-slate-900 border-white/10 text-slate-400';
                        }

                        return (
                          <div key={techId}>
                            {idx > 0 && (
                              <div className="flex items-center pl-5 py-0.5" aria-hidden="true">
                                <div
                                  className={`w-0.5 h-3 ${
                                    isUnlocked || prereqUnlocked
                                      ? isBio
                                        ? 'bg-emerald-500/60'
                                        : 'bg-sky-500/60'
                                      : 'bg-slate-700'
                                  }`}
                                />
                              </div>
                            )}

                            <div
                              className={`p-3 rounded-lg border space-y-2 ${
                                isUnlocked
                                  ? 'bg-[#10221c] border-emerald-500/45'
                                  : isResearchingThis
                                    ? 'bg-[#132331] border-cyan-400/65'
                                    : 'bg-[#15202a] border-white/10'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-[10px] font-mono-num uppercase tracking-wide text-slate-400">
                                    Bậc {tech.tier} · Yêu cầu Farm Lv.{tech.requiredLevel}
                                  </div>
                                  <div className="font-bold text-white text-xs mt-0.5">
                                    {tech.name}
                                  </div>
                                </div>
                                <span
                                  className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${statusClass}`}
                                >
                                  {statusText}
                                </span>
                              </div>

                              <div
                                className={`text-[11px] font-medium ${
                                  isBio ? 'text-emerald-200' : 'text-sky-200'
                                }`}
                              >
                                {tech.effectSummary}
                              </div>
                              <p className="text-[11px] text-slate-400 leading-snug">
                                {tech.description}
                              </p>

                              {isResearchingThis ? (
                                (() => {
                                  const dur = Math.max(1, resources.researchDuration || tech.durationSec);
                                  const pct = Math.max(
                                    0,
                                    Math.min(100, Math.round(((dur - resources.researchTimer) / dur) * 100)),
                                  );
                                  return (
                                    <div className="space-y-1 pt-1">
                                      <div className="flex justify-between text-[11px] font-mono-num text-cyan-200">
                                        <span>Tiến trình</span>
                                        <span>
                                          {Math.max(0, Math.ceil(resources.researchTimer))}s / {dur}s ({pct}%)
                                        </span>
                                      </div>
                                      <div className="w-full h-1.5 rounded bg-slate-800 overflow-hidden">
                                        <div
                                          className="h-full bg-cyan-400 transition-[width] duration-200"
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                    </div>
                                  );
                                })()
                              ) : isUnlocked ? (
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 pt-0.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  <span>Đang kích hoạt hiệu ứng trên toàn trang trại</span>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between gap-2 pt-1">
                                  <span className="text-[11px] font-mono-num text-slate-300">
                                    Thời gian: <strong className="text-white">{tech.durationSec}s</strong>
                                  </span>
                                  <button
                                    type="button"
                                    disabled={!canStart}
                                    onClick={() => engineRef.current?.startResearch(techId)}
                                    className="min-h-[44px] px-3 py-2 rounded-lg font-semibold font-mono-num bg-cyan-700 hover:bg-cyan-600 disabled:bg-slate-800 disabled:text-slate-500 text-white cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    {busyOther
                                      ? 'Phòng Lab đang bận'
                                      : !resources.hasResearchLab
                                        ? 'Cần xây Lab trước'
                                        : !levelMet
                                          ? `Khóa Lv.${tech.requiredLevel}`
                                          : !prereqUnlocked
                                            ? 'Chưa mở Bậc trước'
                                            : `Nghiên cứu · ${tech.cost.toLocaleString('vi-VN')}V`}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Employee Canteen Modal (Nhà Ăn Nhân Viên) */}
      {activeShop === 'canteen' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[680px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-amber-400/45 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <Utensils className="w-4 h-4 text-amber-300 shrink-0" />
              <h2 className="text-sm font-semibold text-white truncate">
                Nhà Ăn Nhân Viên · Bếp Ăn & Định Mức Suất Ăn
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3 text-xs">
            {/* Key Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10">
                <div className="text-[11px] text-slate-400">Đơn giá mỗi suất ăn</div>
                <div className="font-mono-num text-sm font-bold text-amber-300 mt-0.5">
                  {resources.hasAccountant
                    ? CANTEEN_MEAL_COST_ACCOUNTANT
                    : CANTEEN_MEAL_COST_STANDARD}
                  V / suất
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  {resources.hasAccountant
                    ? 'Đang giảm còn 2V nhờ Kế Toán'
                    : 'Chuẩn 3V (có Kế Toán còn 2V)'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10">
                <div className="text-[11px] text-slate-400">Số suất ăn đã phục vụ</div>
                <div className="font-mono-num text-sm font-bold text-emerald-300 mt-0.5">
                  {resources.todayMealsServed} suất hôm nay
                </div>
                <div className="font-mono-num text-[11px] text-slate-300 mt-0.5">
                  Tổng lũy kế: {resources.totalMealsServed} suất
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10">
                <div className="text-[11px] text-slate-400">Dự trữ bếp & Công nợ</div>
                <div className="font-mono-num text-sm font-bold text-sky-300 mt-0.5">
                  {resources.canteenFoodBuffer} suất sẵn sàng
                </div>
                <div
                  className={`font-mono-num text-[11px] mt-0.5 ${
                    resources.unpaidMealCost > 0 ? 'text-amber-300 font-semibold' : 'text-slate-300'
                  }`}
                >
                  Tiền ăn ghi nợ: {resources.unpaidMealCost}V
                </div>
              </div>
            </div>

            {resources.unpaidMealCost > 0 && (
              <div className="p-2.5 rounded-lg bg-amber-950/60 border border-amber-400/45 text-amber-100 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  Đang ghi nợ <span className="font-mono-num font-bold">{resources.unpaidMealCost}V</span>{' '}
                  tiền ăn nhân viên. Bếp ăn vẫn phục vụ bình thường để không gián đoạn sản xuất và sẽ
                  tự động khấu trừ ngay khi trang trại có doanh thu mới.
                </div>
              </div>
            )}

            {/* Canteen Mode Selector */}
            <div className="space-y-2">
              <div className="font-semibold text-slate-200">Chọn chế độ vận hành Nhà Ăn</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.setCanteenMode('CASH')}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                    resources.canteenMode === 'CASH'
                      ? 'bg-amber-950/55 border-amber-400/70 text-white'
                      : 'bg-[#202c24] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-amber-200">
                      Chế độ A · Suất ăn đặt ngoài (Tiền mặt)
                    </span>
                    <span className="text-[11px] font-semibold whitespace-nowrap shrink-0 text-amber-300">
                      {resources.canteenMode === 'CASH' ? 'Đang bật' : 'Chọn'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Mỗi lượt nhân viên ăn xong trừ thẳng{' '}
                    <span className="font-mono-num font-semibold text-amber-200">
                      {resources.hasAccountant
                        ? CANTEEN_MEAL_COST_ACCOUNTANT
                        : CANTEEN_MEAL_COST_STANDARD}
                      V/suất
                    </span>{' '}
                    vào Sổ Thu - Chi. Khi thiếu vàng sẽ ghi nợ vào công nợ bếp ăn.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => engineRef.current?.setCanteenMode('SELF_SUPPLY')}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                    resources.canteenMode === 'SELF_SUPPLY'
                      ? 'bg-emerald-950/55 border-emerald-400/70 text-white'
                      : 'bg-[#202c24] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-200">
                      Chế độ B · Bếp ăn tự túc (Dùng kho)
                    </span>
                    <span className="text-[11px] font-semibold whitespace-nowrap shrink-0 text-emerald-300">
                      {resources.canteenMode === 'SELF_SUPPLY' ? 'Đang bật' : 'Chọn'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Tự trích <span className="font-mono-num font-semibold text-emerald-200">1</span>{' '}
                    nông sản/thực phẩm khả dụng trong Nhà Kho để nấu thành{' '}
                    <span className="font-mono-num font-semibold text-emerald-200">
                      {CANTEEN_SERVINGS_PER_FOOD_UNIT} suất ăn
                    </span>{' '}
                    (0V). Nếu kho hết hàng dư, tự động chuyển sang trả tiền mặt cho lượt đó.
                  </p>
                </button>
              </div>
            </div>

            {/* Priority Food Queue Table */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-200">
                  Thứ tự ưu tiên nguyên liệu Bếp tự túc (Bảo vệ hàng giữ chỗ bán sỉ)
                </span>
                <span className="font-mono-num text-[11px] text-slate-400">
                  1 đơn vị = {CANTEEN_SERVINGS_PER_FOOD_UNIT} suất
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="text-slate-400 border-b border-white/10">
                      <th className="py-1.5 font-medium">Ưu tiên</th>
                      <th className="py-1.5 font-medium">Thực phẩm trong Nhà Kho</th>
                      <th className="py-1.5 font-medium text-right">Tổng tồn</th>
                      <th className="py-1.5 font-medium text-right">Giữ đơn sỉ</th>
                      <th className="py-1.5 font-medium text-right">Khả dụng cho bếp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {resources.canteenFoodQueue.map((item, idx) => (
                      <tr key={item.key} className="hover:bg-white/[0.03]">
                        <td className="py-1.5 font-mono-num text-slate-400">#{idx + 1}</td>
                        <td className="py-1.5 font-medium text-slate-200">{item.label}</td>
                        <td className="py-1.5 font-mono-num text-right text-slate-300">
                          {item.totalStock}
                        </td>
                        <td className="py-1.5 font-mono-num text-right text-amber-300">
                          {item.reservedStock}
                        </td>
                        <td
                          className={`py-1.5 font-mono-num text-right font-semibold ${
                            item.availableStock > 0 ? 'text-emerald-300' : 'text-slate-500'
                          }`}
                        >
                          {item.availableStock}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Red Barn Modal */}
      {activeShop === 'barn' && (
        <div
          className={`game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-white/15 shadow-2xl p-4 max-h-[86vh] overflow-y-auto transition-[width] ${
            barnTab === 'reserve' ? 'w-[740px]' : 'w-[430px]'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Warehouse className="w-4 h-4 text-rose-400" />
              <h2 className="text-sm font-semibold text-white">Nhà Kho Trang Trại</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#121914] border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => setBarnTab('inventory')}
              className={`px-2.5 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                barnTab === 'inventory'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              Tồn kho & Vật tư
            </button>
            <button
              type="button"
              onClick={() => setBarnTab('reserve')}
              className={`px-2.5 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                barnTab === 'reserve'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              Hạn mức An toàn (Bán hàng)
            </button>
          </div>

          {barnTab === 'inventory' ? (
            (() => {
              const estGoodsValue =
                resources.wheatStored * getDynPrice(CROP_CONFIG.wheat.sellPrice, 'wheat') +
                resources.cornStored * getDynPrice(CROP_CONFIG.corn.sellPrice, 'corn') +
                resources.carrotStored * getDynPrice(CROP_CONFIG.carrot.sellPrice, 'carrot') +
                resources.tomatoStored * getDynPrice(CROP_CONFIG.tomato.sellPrice, 'tomato') +
                resources.potatoStored * getDynPrice(CROP_CONFIG.potato.sellPrice, 'potato') +
                resources.eggsStored * getDynPrice(LIVESTOCK_CONFIG.chicken_coop.productPrice, 'eggs') +
                resources.milkStored * getDynPrice(LIVESTOCK_CONFIG.cow_barn.productPrice, 'milk') +
                resources.pangasiusStored * getDynPrice(FISH_CONFIG.pangasius.marketPrice, 'pangasius') +
                resources.carpStored * getDynPrice(FISH_CONFIG.carp.marketPrice, 'carp') +
                resources.flourStored * getDynPrice(PROCESSING_RECIPES.flour.sellPrice, 'flour') +
                resources.breadStored * getDynPrice(PROCESSING_RECIPES.bread.sellPrice, 'bread') +
                resources.cheeseStored * getDynPrice(PROCESSING_RECIPES.cheese.sellPrice, 'cheese');

              return (
                <div className="mt-3 space-y-2.5 text-xs">
                  {/* 1. Nông sản & Hàng thành phẩm */}
                  <div className="p-3 rounded-lg bg-[#202c24] border border-amber-400/25 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                        1. Nông sản & Hàng thành phẩm
                      </span>
                      <span className="font-mono-num text-[11px] text-emerald-300 font-semibold">
                        Ước tính ~{estGoodsValue.toLocaleString('vi-VN')}V
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-1">
                      {[
                        { label: 'Lúa mì', val: resources.wheatStored, cls: 'text-yellow-200' },
                        { label: 'Ngô', val: resources.cornStored, cls: 'text-amber-300' },
                        { label: 'Cà rốt', val: resources.carrotStored, cls: 'text-orange-300' },
                        { label: 'Cà chua', val: resources.tomatoStored, cls: 'text-rose-300' },
                        { label: 'Khoai tây', val: resources.potatoStored, cls: 'text-yellow-300' },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="p-1.5 rounded bg-[#161f19] border border-white/10 text-center"
                        >
                          <div className="text-[10px] text-slate-400 truncate">{item.label}</div>
                          <div className={`font-mono-num text-xs font-bold ${item.cls}`}>
                            {item.val}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="flex items-center justify-between px-2 py-1.5 rounded bg-[#161f19] border border-white/10">
                        <span className="text-slate-300">Trứng / Sữa</span>
                        <span className="font-mono-num font-semibold text-amber-200">
                          {resources.eggsStored} / {resources.milkStored}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-2 py-1.5 rounded bg-[#161f19] border border-white/10">
                        <span className="text-slate-300">Bột / Bánh / Phô mai</span>
                        <span className="font-mono-num font-semibold text-orange-200">
                          {resources.flourStored} / {resources.breadStored} / {resources.cheeseStored}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="p-2 rounded bg-[#161f19] border border-cyan-400/20 flex items-center justify-between gap-1">
                        <div>
                          <div className="text-[11px] text-slate-200">Cá Tra thương phẩm</div>
                          {resources.reservedPangasius > 0 && (
                            <div className="text-[10px] font-semibold text-cyan-300 font-mono-num">
                              Khóa HĐ: {Math.min(resources.pangasiusStored, resources.reservedPangasius)}/
                              {resources.reservedPangasius}
                            </div>
                          )}
                        </div>
                        <span className="font-mono-num text-sm font-bold text-cyan-300">
                          {resources.pangasiusStored}
                        </span>
                      </div>
                      <div className="p-2 rounded bg-[#161f19] border border-cyan-400/20 flex items-center justify-between gap-1">
                        <div>
                          <div className="text-[11px] text-slate-200">Cá Chép thương phẩm</div>
                          {resources.reservedCarp > 0 && (
                            <div className="text-[10px] font-semibold text-orange-300 font-mono-num">
                              Khóa HĐ: {Math.min(resources.carpStored, resources.reservedCarp)}/
                              {resources.reservedCarp}
                            </div>
                          )}
                        </div>
                        <span className="font-mono-num text-sm font-bold text-orange-300">
                          {resources.carpStored}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Hạt giống & Con giống */}
                  <div className="p-3 rounded-lg bg-[#202c24] border border-lime-400/25 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-lime-300">
                      2. Hạt giống & Con giống
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {[
                        { label: 'Lúa mì', val: resources.wheatSeeds, cls: 'text-lime-300' },
                        { label: 'Ngô', val: resources.cornSeeds, cls: 'text-amber-300' },
                        { label: 'Cà rốt', val: resources.carrotSeeds, cls: 'text-orange-300' },
                        { label: 'Cà chua', val: resources.tomatoSeeds, cls: 'text-rose-300' },
                        { label: 'Khoai tây', val: resources.potatoSeeds, cls: 'text-yellow-200' },
                      ].map((seed) => (
                        <div
                          key={seed.label}
                          className="p-1.5 rounded bg-[#161f19] border border-white/10 text-center"
                        >
                          <div className="text-[10px] text-slate-400 truncate">{seed.label}</div>
                          <div className={`font-mono-num text-xs font-bold ${seed.cls}`}>
                            {seed.val}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="p-2 rounded bg-[#161f19] border border-white/10 text-center">
                        <div className="text-[10px] text-slate-400">Đàn Gà</div>
                        <div className="font-mono-num text-xs font-bold text-amber-300">
                          {resources.chickenCount} con
                        </div>
                      </div>
                      <div className="p-2 rounded bg-[#161f19] border border-white/10 text-center">
                        <div className="text-[10px] text-slate-400">Đàn Bò</div>
                        <div className="font-mono-num text-xs font-bold text-orange-300">
                          {resources.cowCount} con
                        </div>
                      </div>
                      <div className="p-2 rounded bg-[#161f19] border border-white/10 text-center">
                        <div className="text-[10px] text-slate-400">Cá đang nuôi</div>
                        <div className="font-mono-num text-xs font-bold text-cyan-300">
                          {resources.fishCount} con
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="flex items-center justify-between px-2 py-1.5 rounded bg-[#161f19] border border-cyan-400/20">
                        <span className="text-slate-300">Cá Tra giống (Kho)</span>
                        <span className="font-mono-num font-bold text-cyan-300">
                          {resources.pangasiusFryStored}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-2 py-1.5 rounded bg-[#161f19] border border-cyan-400/20">
                        <span className="text-slate-300">Cá Chép giống (Kho)</span>
                        <span className="font-mono-num font-bold text-orange-300">
                          {resources.carpFryStored}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Vật tư tiêu hao & Thức ăn */}
                  <div className="p-3 rounded-lg bg-[#202c24] border border-teal-400/25 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-teal-300">
                      3. Vật tư tiêu hao & Thức ăn
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="flex items-center justify-between p-2 rounded bg-[#161f19] border border-white/10">
                        <span className="text-slate-300">Phân bón</span>
                        <span className="font-mono-num font-bold text-teal-300">
                          {resources.fertilizerBags} bao
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-[#161f19] border border-white/10">
                        <span className="text-slate-300">Rơm rạ (Bò)</span>
                        <span className="font-mono-num font-bold text-amber-200">
                          {resources.strawStored} bó
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-[#161f19] border border-emerald-400/25">
                        <span className="text-emerald-200">Cỏ tươi (Bò)</span>
                        <span className="font-mono-num font-bold text-emerald-300">
                          {resources.freshGrassStored} bó
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-[#161f19] border border-cyan-400/25">
                        <span className="text-cyan-200">Cám nuôi cá</span>
                        <span className="font-mono-num font-bold text-cyan-300">
                          {resources.fishFeedBags} bao
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-[#161f19] border border-sky-400/30 col-span-2">
                        <span className="text-sky-200">Thức ăn cá chuyên biệt (1.5x)</span>
                        <span className="font-mono-num font-bold text-sky-300">
                          {resources.specialFishFeedBags} bao
                        </span>
                      </div>
                      {resources.chickenFeedBags > 0 && (
                        <div className="flex items-center justify-between p-2 rounded bg-[#161f19] border border-white/10 col-span-2">
                          <span className="text-slate-400">Cám gà (Tồn cũ)</span>
                          <span className="font-mono-num font-bold text-yellow-300">
                            {resources.chickenFeedBags} bao
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 4. Trang thiết bị & Phương tiện */}
                  <div className="p-3 rounded-lg bg-[#202c24] border border-emerald-400/25 space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                      4. Trang thiết bị & Phương tiện
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-md bg-[#161f19] border border-white/10">
                      <div>
                        <div className="font-medium text-slate-100">Bình tưới nước</div>
                        <div className="text-[11px] text-slate-400">
                          Tổng: <strong className="text-cyan-300">{resources.wateringCansTotal}</strong>
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-[11px]">
                        <span className="text-emerald-300">
                          Rảnh: {resources.wateringCansAvailable}
                        </span>
                        <span className="text-slate-500 mx-1">·</span>
                        <span className="text-amber-300">
                          Đang dùng: {resources.wateringCansInUse}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-md bg-[#161f19] border border-white/10">
                      <div>
                        <div className="font-medium text-slate-100">Dụng cụ vệ sinh ao cá</div>
                        <div className="text-[11px] text-slate-400">
                          Tổng: <strong className="text-cyan-300">{resources.pondCleanToolsTotal}</strong>
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-[11px]">
                        <span className="text-emerald-300">
                          Rảnh: {resources.pondCleanToolsAvailable}
                        </span>
                        <span className="text-slate-500 mx-1">·</span>
                        <span className="text-amber-300">
                          Đang dùng:{' '}
                          {Math.max(
                            0,
                            resources.pondCleanToolsTotal - resources.pondCleanToolsAvailable,
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-md bg-[#161f19] border border-white/10">
                      <div>
                        <div className="font-medium text-slate-100">Xe cút kít</div>
                        <div className="text-[11px] text-slate-400">
                          Tổng:{' '}
                          <strong className="text-sky-300">
                            {resources.wheelbarrowsOwned + resources.wheelbarrowsRented}
                          </strong>{' '}
                          (Sở hữu {resources.wheelbarrowsOwned} / Thuê {resources.wheelbarrowsRented})
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-[11px]">
                        <span className="text-emerald-300">Rảnh: {resources.wheelbarrowsIdle}</span>
                        <span className="text-slate-500 mx-1">·</span>
                        <span className="text-amber-300">Đang dùng: {resources.wheelbarrowsInUse}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-md bg-[#161f19] border border-white/10">
                      <div>
                        <div className="font-medium text-slate-100">Máy xới đất</div>
                        <div className="text-[11px] text-slate-400">
                          Sở hữu <strong className="text-orange-300">{resources.tillersOwned}</strong> /
                          Thuê <strong className="text-amber-300">{resources.tillersRented}</strong>
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-[11px]">
                        <span className="text-emerald-300">Rảnh: {resources.tillersIdle}</span>
                        <span className="text-slate-500 mx-1">·</span>
                        <span className="text-amber-300">Đang dùng: {resources.tillersInUse}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-md bg-[#161f19] border border-white/10">
                      <div>
                        <div className="font-medium text-slate-100">Xe máy cày</div>
                        <div className="text-[11px] text-slate-400">
                          Sở hữu <strong className="text-emerald-300">{resources.tractorsOwned}</strong>{' '}
                          / Thuê <strong className="text-amber-300">{resources.tractorsRented}</strong>
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-[11px]">
                        <span className="text-emerald-300">Rảnh: {resources.tractorsIdle}</span>
                        <span className="text-slate-500 mx-1">·</span>
                        <span className="text-amber-300">Đang dùng: {resources.tractorsInUse}</span>
                      </div>
                    </div>

                    <div className="p-2 rounded-md bg-[#161f19] border border-cyan-400/25 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-medium text-cyan-200">
                            Xe máy ({MOTORBIKE_SPEED} ô/s · Tự động &gt; {MOTORBIKE_AUTO_DISTANCE_THRESHOLD} ô)
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Sở hữu <strong className="text-emerald-300">{resources.motorbikesOwned}</strong>{' '}
                            / Thuê <strong className="text-amber-300">{resources.motorbikesRented}</strong>{' '}
                            · Tối đa {MAX_MOTORBIKES}
                          </div>
                        </div>
                        <div className="text-right font-mono-num text-[11px] shrink-0">
                          <span className="text-emerald-300">Rảnh: {resources.motorbikesIdle}</span>
                          <span className="text-slate-500 mx-1">·</span>
                          <span className="text-amber-300">Đang dùng: {resources.motorbikesInUse}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            engineRef.current?.acquireVehicle('motorbike', 'buy', 'agri_center')
                          }
                          disabled={
                            resources.gold < SUPPLY_PRICES.motorbike ||
                            resources.motorbikeCount >= MAX_MOTORBIKES
                          }
                          className="px-2 py-1.5 rounded bg-cyan-700 hover:bg-cyan-600 disabled:bg-slate-700 disabled:text-slate-400 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Mua đứt ({SUPPLY_PRICES.motorbike.toLocaleString('vi-VN')}V)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            engineRef.current?.acquireVehicle('motorbike', 'rent', 'agri_center')
                          }
                          disabled={
                            resources.gold < motorbikeRentFee ||
                            resources.motorbikeCount >= MAX_MOTORBIKES
                          }
                          className="px-2 py-1.5 rounded bg-amber-700 hover:bg-amber-600 disabled:bg-slate-700 disabled:text-slate-400 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Thuê ({motorbikeRentFee}V/ngày)
                        </button>
                      </div>
                      {vehiclesList.some((v) => v.type === 'motorbike' && v.isRented) && (
                        <div className="space-y-1 pt-1 border-t border-white/10">
                          {vehiclesList
                            .filter((v) => v.type === 'motorbike' && v.isRented)
                            .map((bike) => (
                              <div
                                key={bike.id}
                                className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#101813] border border-white/10 text-[11px]"
                              >
                                <span className="text-slate-200 truncate">
                                  {bike.name} ({bike.dailyRent}V/ng)
                                </span>
                                <button
                                  type="button"
                                  disabled={bike.impounded}
                                  onClick={() => engineRef.current?.returnRentedVehicle(bike.id)}
                                  className="px-2 py-0.5 rounded bg-rose-700 hover:bg-rose-600 disabled:bg-slate-700 text-white font-semibold shrink-0 cursor-pointer"
                                >
                                  Trả xe máy thuê
                                </button>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>

                    <div className="p-2 rounded-md bg-[#161f19] border border-blue-400/20 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-medium text-slate-100">Xe tải chở hàng (4 phân khúc)</div>
                          <div className="text-[11px] text-slate-400 font-mono-num">
                            Nhẹ (20): <strong className="text-orange-300">{resources.truckLightCount}</strong> · Trung (35):{' '}
                            <strong className="text-sky-300">{resources.truckMediumCount}</strong> · Nặng (40):{' '}
                            <strong className="text-rose-300">{resources.truckHeavyCount}</strong> · Siêu Tải (45):{' '}
                            <strong className="text-indigo-300">{resources.truckMegaCount}</strong>
                          </div>
                        </div>
                        <div className="font-mono-num text-xs font-bold text-blue-300 shrink-0">
                          {resources.truckCount} xe
                        </div>
                      </div>
                      {trucksList.length > 0 && (
                        <div className="space-y-1.5 pt-1.5 border-t border-white/10">
                          {trucksList.map((truck, idx) => (
                            <div
                              key={truck.id}
                              className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-[#101813] border border-white/10 text-[11px]"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-semibold text-slate-100 truncate">
                                    #{idx + 1} {truck.name}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                      truck.isRented
                                        ? 'bg-amber-900/70 text-amber-200 border border-amber-400/35'
                                        : 'bg-emerald-900/70 text-emerald-200 border border-emerald-400/35'
                                    }`}
                                  >
                                    {truck.isRented ? `Đang thuê (${truck.dailyRent}V/ng)` : 'Sở hữu'}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono-num">
                                  {truck.totalCargo ?? 0}/{truck.capacity} kiện ·{' '}
                                  <span className={truck.pendingReturnAfterTrip ? 'text-rose-300' : 'text-cyan-300'}>
                                    {formatTruckStateLabel(truck)}
                                  </span>
                                </div>
                              </div>
                              {truck.isRented && (
                                <button
                                  type="button"
                                  disabled={truck.impounded || truck.pendingReturnAfterTrip}
                                  onClick={() => engineRef.current?.returnRentedVehicle(truck.id)}
                                  className="px-2 py-1 rounded bg-rose-700 hover:bg-rose-600 disabled:bg-slate-700 disabled:text-slate-300 text-white font-semibold shrink-0 cursor-pointer"
                                >
                                  {truck.pendingReturnAfterTrip ? 'Chờ trả sau chuyến' : 'Trả xe thuê'}
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="mt-3 space-y-3 text-xs">
              {renderThreeStreamAllocationPanel(false)}

              <div className="p-2.5 rounded-lg bg-[#162326] border border-cyan-400/35 text-slate-200 leading-relaxed">
                <div className="font-semibold text-cyan-200 mb-0.5">
                  Hạn mức Tồn kho Chăn nuôi & An toàn (Feed Reserve Limit)
                </div>
                <p className="text-[11px] text-slate-300">
                  Lương thực/vật tư luôn giữ tối thiểu mức này (hoặc mức Dự trữ Xưởng ở trên nếu cao
                  hơn) để chuồng trại & ao cá không bị thiếu thức ăn.
                </p>
              </div>

              <div className="space-y-1.5">
                {RESERVE_LIMIT_ITEMS.map((item) => {
                  const stock = marketSellRows.find((row) => row.key === item.key)?.stock ?? 0;
                  const reserve = resources.reserveLimits[item.key] ?? 0;
                  const allocRow = resources.inventoryAllocations.find((a) => a.key === item.key);
                  const surplus = allocRow
                    ? allocRow.wholesaleAvailable + allocRow.retailAvailable
                    : Math.max(0, stock - reserve);
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#202c24] border border-white/10"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-white truncate">{item.label}</span>
                          <span className="text-[10px] text-slate-400">({item.hint})</span>
                        </div>
                        <div className="text-[11px] font-mono-num mt-0.5 flex items-center gap-2">
                          <span className="text-slate-300">
                            Kho: <strong className="text-white">{stock}</strong>
                          </span>
                          <span
                            className={
                              surplus > 0 ? 'text-emerald-300 font-semibold' : 'text-slate-500'
                            }
                          >
                            Dư bán (Sỉ+Lẻ): {surplus} {item.unit}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            engineRef.current?.setReserveLimit(item.key, Math.max(0, reserve - 5))
                          }
                          disabled={reserve <= 0}
                          className="px-1.5 h-6 rounded bg-[#161f19] hover:bg-white/10 disabled:opacity-40 text-[10px] font-mono-num text-slate-200 border border-white/10 cursor-pointer"
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            engineRef.current?.setReserveLimit(item.key, Math.max(0, reserve - 1))
                          }
                          disabled={reserve <= 0}
                          className="w-6 h-6 flex items-center justify-center rounded bg-[#161f19] hover:bg-white/10 disabled:opacity-40 text-slate-200 border border-white/10 cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={999}
                          value={reserve}
                          onChange={(e) => {
                            const nextVal = Math.max(
                              0,
                              Math.min(999, Math.floor(Number(e.target.value) || 0)),
                            );
                            engineRef.current?.setReserveLimit(item.key, nextVal);
                          }}
                          className="w-12 h-6 px-1 text-center rounded bg-[#111813] border border-cyan-400/40 font-mono-num font-bold text-cyan-200 text-xs focus:outline-none focus:border-cyan-300"
                          aria-label={`Hạn mức giữ lại ${item.label}`}
                        />
                        <button
                          type="button"
                          onClick={() => engineRef.current?.setReserveLimit(item.key, reserve + 1)}
                          className="w-6 h-6 flex items-center justify-center rounded bg-[#161f19] hover:bg-white/10 text-slate-200 border border-white/10 cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => engineRef.current?.setReserveLimit(item.key, reserve + 5)}
                          className="px-1.5 h-6 rounded bg-cyan-800/70 hover:bg-cyan-700 text-[10px] font-mono-num text-cyan-100 cursor-pointer"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">
                  Mặc định: 15 Lúa, 15 Ngô, 20 Rơm, 10 Cỏ, 10 Cám cá, 5 Cá chuyên biệt
                </span>
                <button
                  type="button"
                  onClick={() => {
                    (Object.keys(DEFAULT_RESERVE_LIMITS) as MarketSellItemKey[]).forEach((key) => {
                      engineRef.current?.setReserveLimit(key, DEFAULT_RESERVE_LIMITS[key]);
                    });
                  }}
                  className="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-[11px] font-semibold text-slate-100 cursor-pointer"
                >
                  Khôi phục mặc định
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rural Market Modal — 2-Column Active Trading */}
      {activeShop === 'market' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[760px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-sky-400/35 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-white">
                Bảng Giao Dịch Chợ Quê (Chủ động Bán & Mua)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Left Column: Sell Warehouse Items Selectively */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-semibold text-amber-300 uppercase tracking-wide text-[11px]">
                  Bán Nông Sản & Phụ Phẩm
                </h3>
                <span className="text-[11px] text-slate-400">
                  Giữ lại Lúa/Ngô (Gà), Rơm/Cỏ (Bò), Cám cá
                </span>
              </div>

              <div className="space-y-2 max-h-[58vh] overflow-y-auto pr-1">
                {marketSellRows.map((item) => {
                  const chosen =
                    item.stock <= 0
                      ? 0
                      : Math.max(1, Math.min(item.stock, marketSellQty[item.key] ?? 1));
                  const setChosen = (val: number) => {
                    const clamped =
                      item.stock <= 0 ? 0 : Math.max(1, Math.min(item.stock, Math.floor(val)));
                    setMarketSellQty((prev) => ({ ...prev, [item.key]: clamped }));
                  };

                  return (
                    <div
                      key={item.key}
                      className="p-2.5 rounded-lg bg-[#202c24] border border-white/10 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                          <span className="font-semibold text-slate-100">{item.label}</span>
                          {item.feedNote && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-900/50 border border-amber-400/30 text-[10px] text-amber-200">
                              {item.feedNote}
                            </span>
                          )}
                          {item.key === 'pangasius' && resources.reservedPangasius > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-900/60 border border-cyan-400/40 text-[10px] font-mono-num text-cyan-200">
                              Khóa HĐ: {resources.reservedPangasius}
                            </span>
                          )}
                          {item.key === 'carp' && resources.reservedCarp > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-900/60 border border-cyan-400/40 text-[10px] font-mono-num text-cyan-200">
                              Khóa HĐ: {resources.reservedCarp}
                            </span>
                          )}
                        </div>
                        <div className="font-mono-num text-right shrink-0 flex items-center gap-1.5">
                          <span className="text-sky-300 font-semibold">Kho: {item.stock}</span>
                          <span className="text-slate-500">·</span>
                          <span className="text-amber-300 font-semibold">
                            {item.price}V/{item.unit}
                          </span>
                          {Math.abs(item.mult - 1) >= 0.03 && (
                            <span
                              className={`px-1 py-0.5 rounded text-[10px] font-bold ${
                                item.mult >= 1.15
                                  ? 'bg-emerald-900/75 text-emerald-200 border border-emerald-400/40'
                                  : item.mult <= 0.9
                                    ? 'bg-rose-900/75 text-rose-200 border border-rose-400/40'
                                    : 'bg-slate-800 text-slate-200 border border-white/15'
                              }`}
                            >
                              {item.mult.toFixed(2)}x
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setChosen(chosen - 1)}
                          disabled={item.stock <= 0 || chosen <= 1}
                          className="p-1.5 rounded bg-[#151e18] hover:bg-white/10 disabled:opacity-40 text-slate-200 border border-white/10 cursor-pointer"
                          aria-label={`Giảm ${item.label}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="range"
                          min={1}
                          max={Math.max(1, item.stock)}
                          value={Math.max(1, chosen)}
                          disabled={item.stock <= 0}
                          onChange={(e) => setChosen(Number(e.target.value))}
                          className="flex-1 accent-amber-400 cursor-pointer disabled:opacity-40"
                        />
                        <button
                          type="button"
                          onClick={() => setChosen(chosen + 1)}
                          disabled={item.stock <= 0 || chosen >= item.stock}
                          className="p-1.5 rounded bg-[#151e18] hover:bg-white/10 disabled:opacity-40 text-slate-200 border border-white/10 cursor-pointer"
                          aria-label={`Tăng ${item.label}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => engineRef.current?.sellMarketItem(item.key, chosen)}
                          disabled={item.stock <= 0 || chosen <= 0}
                          className="px-2.5 py-1 rounded-md font-mono-num font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer shrink-0"
                        >
                          Bán {chosen} (+{chosen * item.price}V)
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => engineRef.current?.sellMarketItem(item.key, 1)}
                          disabled={item.stock < 1}
                          className="px-2 py-1 rounded bg-[#18231c] hover:bg-sky-700/60 disabled:opacity-40 text-slate-200 border border-white/10 font-medium cursor-pointer"
                        >
                          Bán 1
                        </button>
                        <button
                          type="button"
                          onClick={() => engineRef.current?.sellMarketItem(item.key, 5)}
                          disabled={item.stock < 5}
                          className="px-2 py-1 rounded bg-[#18231c] hover:bg-sky-700/60 disabled:opacity-40 text-slate-200 border border-white/10 font-medium cursor-pointer"
                        >
                          Bán 5
                        </button>
                        <button
                          type="button"
                          onClick={() => engineRef.current?.sellMarketItem(item.key, item.stock)}
                          disabled={item.stock <= 0}
                          className="px-2 py-1 rounded bg-sky-700/80 hover:bg-sky-600 disabled:opacity-40 disabled:bg-slate-700 text-white font-medium cursor-pointer"
                        >
                          Bán hết
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Buy Seeds, Feed & Supplies */}
            <div className="space-y-2.5">
              <div className="px-1">
                <h3 className="font-semibold text-lime-300 uppercase tracking-wide text-[11px]">
                  Mua Vật Tư, Hạt Giống & Con Giống
                </h3>
              </div>

              <div className="p-3 rounded-lg bg-[#202c24] border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-100">
                    Hạt Lúa mì (+3 Rơm & Cám khi thu)
                  </span>
                  <span className="font-mono-num text-amber-300">Mua 5V</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buySeeds('wheat', 1)}
                    disabled={resources.gold < 5}
                    className="px-3 py-2 rounded-lg font-semibold bg-lime-600 hover:bg-lime-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    +1 Hạt (5V)
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buySeeds('wheat', 5)}
                    disabled={resources.gold < 25}
                    className="px-3 py-2 rounded-lg font-semibold bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    +5 Hạt (25V)
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#202c24] border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-100">Hạt Ngô (Nuôi gà / Bán 45V)</span>
                  <span className="font-mono-num text-amber-300">Mua 15V</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buySeeds('corn', 1)}
                    disabled={resources.gold < 15}
                    className="px-3 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    +1 Hạt (15V)
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buySeeds('corn', 3)}
                    disabled={resources.gold < 45}
                    className="px-3 py-2 rounded-lg font-semibold bg-orange-600 hover:bg-orange-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    +3 Hạt (45V)
                  </button>
                </div>
              </div>

              {(['carrot', 'tomato', 'potato'] as const).map((cropType) => {
                const crop = CROP_CONFIG[cropType];
                const seedCount =
                  cropType === 'carrot'
                    ? resources.carrotSeeds
                    : cropType === 'tomato'
                      ? resources.tomatoSeeds
                      : resources.potatoSeeds;
                const colorClass =
                  cropType === 'carrot'
                    ? 'bg-orange-600 hover:bg-orange-500'
                    : cropType === 'tomato'
                      ? 'bg-rose-600 hover:bg-rose-500'
                      : 'bg-yellow-700 hover:bg-yellow-600';
                return (
                  <div
                    key={cropType}
                    className="p-3 rounded-lg bg-[#202c24] border border-white/10"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-100">
                        {crop.label} (Bán {crop.sellPrice}V · Kho: {seedCount} hạt)
                      </span>
                      <span className="font-mono-num text-amber-300">
                        {resources.farmLevel < crop.requiredLevel
                          ? `Mở Lv.${crop.requiredLevel}`
                          : `Mua ${crop.seedCost}V`}
                      </span>
                    </div>
                    <div className="mb-2 text-[10px] text-slate-400">
                      Chín sau {crop.growDuration}s · {crop.careCycles} lượt chăm sóc · +
                      {crop.harvestExp} EXP
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[1, 5].map((quantity) => (
                        <button
                          key={quantity}
                          type="button"
                          onClick={() => engineRef.current?.buySeeds(cropType, quantity)}
                          disabled={
                            resources.farmLevel < crop.requiredLevel ||
                            resources.gold < crop.seedCost * quantity
                          }
                          className={`px-3 py-2 rounded-lg font-semibold disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer ${colorClass}`}
                        >
                          +{quantity} Hạt ({crop.seedCost * quantity}V)
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2.5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-medium text-slate-100">Con giống chăn nuôi</span>
                    <span className="font-mono-num text-slate-400">
                      Gà {resources.chickenCount}/{totalChickenMax} · Bò {resources.cowCount}/
                      {totalCowMax}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.buyAnimal('chicken_coop', 'market')}
                      disabled={
                        resources.farmLevel < 2 ||
                        chickenPens.length === 0 ||
                        resources.gold < 40 ||
                        resources.chickenCount >= totalChickenMax
                      }
                      className="px-3 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                    >
                      {resources.farmLevel < 2
                        ? '🔒 Gà (Mở ở Lv.2)'
                        : chickenPens.length === 0
                          ? 'Chưa xây Chuồng Gà'
                          : '+1 Gà (40V)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.buyAnimal('cow_barn', 'market')}
                      disabled={
                        resources.farmLevel < 3 ||
                        cowPens.length === 0 ||
                        resources.gold < 120 ||
                        resources.cowCount >= totalCowMax
                      }
                      className="px-3 py-2 rounded-lg font-semibold bg-orange-700 hover:bg-orange-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                    >
                      {resources.farmLevel < 3
                        ? '🔒 Bò (Mở ở Lv.3)'
                        : cowPens.length === 0
                          ? 'Chưa xây Chuồng Bò'
                          : '+1 Bò (120V)'}
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-100">Rơm khô cho Bò (8V/bó)</span>
                    <span className="font-mono-num text-amber-200">
                      {resources.strawStored} Rơm · {resources.freshGrassStored} Cỏ tươi
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 mb-1.5">
                    Gà ăn Lúa mì hoặc Ngô · Bò ăn Rơm hoặc Nông dân tự cắt Cỏ tươi
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.buyStraw(1)}
                      disabled={resources.gold < SUPPLY_PRICES.straw}
                      className="px-3 py-2 rounded-lg font-semibold bg-amber-800 hover:bg-amber-700 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                    >
                      +1 Bó rơm ({SUPPLY_PRICES.straw}V)
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.buyStraw(5)}
                      disabled={resources.gold < SUPPLY_PRICES.straw * 5}
                      className="px-3 py-2 rounded-lg font-semibold bg-amber-700 hover:bg-amber-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                    >
                      +5 Bó rơm ({SUPPLY_PRICES.straw * 5}V)
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-medium text-cyan-200">
                        Thức ăn nuôi cá ({SUPPLY_PRICES.fishFeed}V/bao)
                      </span>
                      <span className="font-mono-num text-cyan-300">
                        Kho: {resources.fishFeedBags} bao
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buyFishFeed(1)}
                        disabled={resources.gold < SUPPLY_PRICES.fishFeed}
                        className="px-3 py-2 rounded-lg font-semibold bg-cyan-700 hover:bg-cyan-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        +1 Bao ({SUPPLY_PRICES.fishFeed}V)
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buyFishFeed(5)}
                        disabled={resources.gold < SUPPLY_PRICES.fishFeed * 5}
                        className="px-3 py-2 rounded-lg font-semibold bg-teal-700 hover:bg-teal-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        +5 Bao ({SUPPLY_PRICES.fishFeed * 5}V)
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-medium text-sky-200">
                        Thức ăn cá chuyên biệt ({SUPPLY_PRICES.specialFishFeed}V · 1.5x)
                      </span>
                      <span className="font-mono-num text-sky-300">
                        Kho: {resources.specialFishFeedBags} bao
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buySpecialFishFeed(1)}
                        disabled={resources.gold < SUPPLY_PRICES.specialFishFeed}
                        className="px-3 py-2 rounded-lg font-semibold bg-sky-700 hover:bg-sky-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        +1 Chuyên biệt ({SUPPLY_PRICES.specialFishFeed}V)
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buySpecialFishFeed(5)}
                        disabled={resources.gold < SUPPLY_PRICES.specialFishFeed * 5}
                        className="px-3 py-2 rounded-lg font-semibold bg-blue-700 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        +5 Chuyên biệt ({SUPPLY_PRICES.specialFishFeed * 5}V)
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buyWateringCan()}
                    disabled={resources.gold < SUPPLY_PRICES.wateringCan}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    <Droplets className="w-3.5 h-3.5 shrink-0" />
                    <span>+1 Bình tưới ({SUPPLY_PRICES.wateringCan}V)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buyPondCleanTool()}
                    disabled={resources.gold < SUPPLY_PRICES.pondCleanTool}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold bg-sky-700 hover:bg-sky-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    <Fish className="w-3.5 h-3.5 shrink-0" />
                    <span>+1 Dụng cụ VS ao ({SUPPLY_PRICES.pondCleanTool}V)</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buyFertilizer(1)}
                    disabled={resources.gold < 10}
                    className="px-3 py-2 rounded-lg font-semibold bg-teal-600 hover:bg-teal-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    +1 Phân bón (10V)
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buyFertilizer(5)}
                    disabled={resources.gold < 50}
                    className="px-3 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    +5 Phân bón (50V)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Labor Supply Center Modal (Trung tâm Cung ứng Lao động) */}
      {activeShop === 'labor_center' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-96 max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-blue-400/35 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">Trung tâm Cung ứng Lao động</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            <div className="p-2.5 rounded-lg bg-[#1c2921] border border-white/10 text-slate-300 leading-relaxed space-y-2">
              <div>
                Nhân sự trả lương định kỳ cuối mỗi ngày (7 phút/ngày). Nông dân & Công nhân xưởng
                có <strong>Cấp độ nghề Lv.1–Lv.5</strong> (+15% tốc độ/cấp).
              </div>
              {(() => {
                const hasFreeCandidateRefresh =
                  resources.candidateRefreshCountToday < CANDIDATE_FREE_REFRESHES_PER_DAY;
                const missingRefreshGold =
                  !hasFreeCandidateRefresh && resources.gold < CANDIDATE_REFRESH_FEE;
                return (
                  <div className="pt-1 border-t border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] text-amber-200">
                          Ứng viên Nông dân & Công nhân ngẫu nhiên Lv.1–Lv.3
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Miễn phí {CANDIDATE_FREE_REFRESHES_PER_DAY} lần/ngày • Các lượt sau:{' '}
                          <span className="font-mono-num text-amber-200/90">
                            {CANDIDATE_REFRESH_FEE}V/lần
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={missingRefreshGold}
                        onClick={() => engineRef.current?.rerollHireCandidates()}
                        title={
                          missingRefreshGold
                            ? `Không đủ ${CANDIDATE_REFRESH_FEE}V để tìm ứng viên mới`
                            : undefined
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold shrink-0 whitespace-nowrap transition-colors ${
                          missingRefreshGold
                            ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                            : hasFreeCandidateRefresh
                              ? 'bg-emerald-700 hover:bg-emerald-600 text-white cursor-pointer'
                              : 'bg-sky-700 hover:bg-sky-600 text-white cursor-pointer'
                        }`}
                      >
                        <RefreshCw className="w-3 h-3 shrink-0" />
                        <span className="font-mono-num">
                          {hasFreeCandidateRefresh
                            ? `Tìm ứng viên mới (Miễn phí 1/${CANDIDATE_FREE_REFRESHES_PER_DAY})`
                            : `Tìm ứng viên mới (Phí ${CANDIDATE_REFRESH_FEE}V)`}
                        </span>
                      </button>
                    </div>
                    {missingRefreshGold && (
                      <div className="text-[10px] font-medium text-rose-300 text-right">
                        Không đủ {CANDIDATE_REFRESH_FEE}V để tìm ứng viên mới
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSalaryScaleOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-2 py-2 rounded-lg bg-sky-800 hover:bg-sky-700 border border-sky-400/40 text-white font-semibold cursor-pointer"
              >
                <Scale className="w-4 h-4 shrink-0" />
                <span>Bảng Lương & Thăng Cấp</span>
              </button>
              <button
                type="button"
                onClick={() => setPriceCatalogOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-2 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 border border-emerald-400/40 text-white font-semibold cursor-pointer"
              >
                <Coins className="w-4 h-4 shrink-0" />
                <span>Bảng Giá & Chi Phí</span>
              </button>
            </div>

            {PROFESSION_ORDER.map((prof) => {
              const cfg = PROFESSION_CONFIG[prof];
              const count = resources.staffCounts[prof] ?? 0;
              const isManagerCapped = prof === 'manager' && count >= MANAGER_MAX_COUNT;
              const isBuyerCapped = prof === 'buyer' && count >= BUYER_MAX_COUNT;
              const isRetailSalesCapped =
                prof === 'retail_sales' && count >= RETAIL_SALES_MAX_COUNT;
              const isWholesaleSalesCapped =
                prof === 'wholesale_sales' && count >= WHOLESALE_SALES_MAX_COUNT;
              const isFishManagerCapped =
                prof === 'fish_manager' && count >= FISH_MANAGER_MAX_COUNT;
              const isCapped =
                isManagerCapped ||
                isBuyerCapped ||
                isRetailSalesCapped ||
                isWholesaleSalesCapped ||
                isFishManagerCapped;
              const requiredLevel =
                prof === 'manager'
                  ? 2
                  : prof === 'retail_sales'
                    ? 3
                    : prof === 'worker' ||
                        prof === 'porter' ||
                        prof === 'driver' ||
                        prof === 'buyer' ||
                        prof === 'wholesale_sales'
                      ? 4
                      : prof === 'fish_manager'
                        ? FISH_POND_REQUIRED_LEVEL
                        : 1;
              const requiredExp =
                requiredLevel === 2
                  ? 100
                  : requiredLevel === 3
                    ? 350
                    : requiredLevel === 4
                      ? 800
                      : requiredLevel === 6
                        ? 3000
                        : 0;
              const isLevelLocked = resources.farmLevel < requiredLevel;
              const offer =
                prof === 'farmer' || prof === 'worker' ? hireCandidates[prof] : null;
              const brokerageFee = offer ? offer.brokerageFee : cfg.brokerageFee;
              const dailyWage = offer ? offer.dailyWage : cfg.dailyWage;
              const activeManagers =
                prof === 'manager'
                  ? inspector.farmers.filter((f) => f.profession === 'manager')
                  : [];

              return (
                <div
                  key={prof}
                  className={`p-3 rounded-lg border space-y-2 ${
                    isLevelLocked
                      ? 'bg-[#1a221d] border-white/10 opacity-85'
                      : 'bg-[#202c24] border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <ProfessionHatIcon profession={prof} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap font-semibold text-white">
                          <span>{cfg.label}</span>
                          <span className="font-mono-num text-sky-300 font-normal">
                            (Hiện có: {count}
                            {prof === 'manager'
                              ? `/${MANAGER_MAX_COUNT}`
                              : prof === 'buyer'
                                ? `/${BUYER_MAX_COUNT}`
                                : prof === 'retail_sales'
                                  ? `/${RETAIL_SALES_MAX_COUNT}`
                                  : prof === 'wholesale_sales'
                                    ? `/${WHOLESALE_SALES_MAX_COUNT}`
                                    : prof === 'fish_manager'
                                      ? `/${FISH_MANAGER_MAX_COUNT}`
                                      : ''}
                            )
                          </span>
                          {offer && !isLevelLocked && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-900/60 border border-amber-400/45 text-[10px] font-bold text-amber-200">
                              <span>{'★'.repeat(offer.level)}</span>
                              <span>
                                Ứng viên Lv.{offer.level} (+{offer.workSpeedPct - 100}% tốc độ)
                              </span>
                            </span>
                          )}
                          {isLevelLocked && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-950/70 border border-rose-400/45 text-[10px] font-semibold text-rose-200">
                              <Lock className="w-2.5 h-2.5" />
                              <span>
                                Mở ở Lv.{requiredLevel} ({requiredExp} EXP)
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-amber-300 mt-0.5">{cfg.hatDesc}</div>
                      </div>
                    </div>
                    <span className="font-mono-num text-[11px] font-semibold text-rose-300 shrink-0">
                      Lương {dailyWage}V/ngày
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">{cfg.roleDesc}</p>
                  {activeManagers.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {activeManagers.map((mgr) => (
                        <span
                          key={mgr.id}
                          className="px-1.5 py-0.5 rounded bg-indigo-950/70 border border-indigo-400/40 text-[10px] text-indigo-200"
                        >
                          {mgr.name}: {MANAGER_ZONE_LABELS[mgr.managerZone ?? 'crops']}
                        </span>
                      ))}
                    </div>
                  )}
                  {isSalesProfession(prof) && !isLevelLocked && (
                    <button
                      type="button"
                      onClick={openBarnReserveModal}
                      className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-400/40 text-[11px] font-semibold text-cyan-200 cursor-pointer"
                    >
                      <Warehouse className="w-3.5 h-3.5" />
                      <span>Cài đặt Hạn mức Tồn kho An toàn tại Nhà Kho</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => engineRef.current?.hireStaff(prof, 'labor_center')}
                    disabled={isLevelLocked || isCapped || resources.gold < brokerageFee}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    {isLevelLocked ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <UserPlus className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isLevelLocked
                        ? `Khóa — Cần Trang trại Lv.${requiredLevel} (${requiredExp} EXP)`
                        : isManagerCapped
                          ? `Đã tuyển đủ ${MANAGER_MAX_COUNT}/${MANAGER_MAX_COUNT} Quản lý trang trại`
                          : isBuyerCapped
                            ? `Đã tuyển đủ ${BUYER_MAX_COUNT}/${BUYER_MAX_COUNT} Nhân viên thu mua`
                            : isRetailSalesCapped
                              ? `Đã tuyển đủ ${RETAIL_SALES_MAX_COUNT}/${RETAIL_SALES_MAX_COUNT} Nhân viên bán lẻ`
                              : isWholesaleSalesCapped
                                ? `Đã tuyển đủ ${WHOLESALE_SALES_MAX_COUNT}/${WHOLESALE_SALES_MAX_COUNT} Nhân viên bán sỉ`
                                : isFishManagerCapped
                                  ? `Đã tuyển đủ ${FISH_MANAGER_MAX_COUNT}/${FISH_MANAGER_MAX_COUNT} Quản lý vùng nuôi cá`
                                  : offer
                                    ? `Tuyển ${cfg.label} Lv.${offer.level} (Phí ${brokerageFee}V)`
                                    : `Tuyển ${cfg.label} (Phí môi giới ${brokerageFee}V)`}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Agricultural Service Center Modal (Trung tâm Dịch vụ Nông nghiệp - Giá sỉ -20% & Xe Tải Dịch Vụ) */}
      {activeShop === 'agri_center' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[430px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-emerald-400/35 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Tractor className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-white">
                Trung tâm Dịch vụ Nông nghiệp (Giá sỉ -20%)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            {/* Green Service Delivery Truck Live Status */}
            <div
              className={`p-2.5 rounded-lg border flex items-start gap-2 ${
                resources.serviceTruckBusy
                  ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-100'
                  : 'bg-[#1b2920] border-emerald-500/30 text-slate-200'
              }`}
            >
              <Truck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-semibold text-emerald-300">
                  Xe Tải Dịch Vụ (Màu Xanh Lá) — Giao đơn sỉ từ ≥ 10 món
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  Trạng thái: <strong className="text-white">{resources.serviceTruckStatus}</strong>
                </div>
              </div>
            </div>

            {/* Multi-Item Wholesale Order Cart */}
            {(() => {
              const fishFeedWholesaleCost = getWholesalePrice(SUPPLY_PRICES.fishFeed);
              const specialFishFeedWholesaleCost = getWholesalePrice(SUPPLY_PRICES.specialFishFeed);
              const pangasiusFryWholesaleCost = getWholesalePrice(FISH_CONFIG.pangasius.fryCost);
              const carpFryWholesaleCost = getWholesalePrice(FISH_CONFIG.carp.fryCost);
              const cartRows: Array<{
                key: keyof Required<AgriSupplyOrder>;
                label: string;
                unitCostLabel: string;
                requiredLevel?: number;
              }> = [
                { key: 'wheatSeeds', label: 'Hạt Lúa mì', unitCostLabel: '4V' },
                { key: 'cornSeeds', label: 'Hạt Ngô', unitCostLabel: '12V' },
                { key: 'carrotSeeds', label: 'Hạt Cà rốt', unitCostLabel: '24V', requiredLevel: 2 },
                { key: 'tomatoSeeds', label: 'Hạt Cà chua', unitCostLabel: '44V', requiredLevel: 3 },
                { key: 'potatoSeeds', label: 'Hạt Khoai tây', unitCostLabel: '72V', requiredLevel: 5 },
                { key: 'fertilizerBags', label: 'Phân bón', unitCostLabel: '8V' },
                { key: 'wateringCans', label: 'Bình tưới', unitCostLabel: '24V' },
                {
                  key: 'pondCleanTools',
                  label: 'Dụng cụ VS ao',
                  unitCostLabel: `${getWholesalePrice(SUPPLY_PRICES.pondCleanTool)}V`,
                },
                {
                  key: 'strawStored',
                  label: 'Rơm rạ',
                  unitCostLabel: `${getWholesalePrice(SUPPLY_PRICES.straw)}V`,
                },
                { key: 'fishFeedBags', label: 'Thức ăn cá', unitCostLabel: `${fishFeedWholesaleCost}V` },
                {
                  key: 'specialFishFeedBags',
                  label: 'Cá chuyên biệt',
                  unitCostLabel: `${specialFishFeedWholesaleCost}V`,
                  requiredLevel: FISH_POND_REQUIRED_LEVEL,
                },
                {
                  key: 'pangasiusFry',
                  label: 'Cá Tra giống',
                  unitCostLabel: `${pangasiusFryWholesaleCost}V`,
                  requiredLevel: FISH_POND_REQUIRED_LEVEL,
                },
                {
                  key: 'carpFry',
                  label: 'Cá Chép giống',
                  unitCostLabel: `${carpFryWholesaleCost}V`,
                  requiredLevel: FISH_POND_REQUIRED_LEVEL,
                },
              ];
              const totalCartQty =
                agriCart.wheatSeeds +
                agriCart.cornSeeds +
                agriCart.carrotSeeds +
                agriCart.tomatoSeeds +
                agriCart.potatoSeeds +
                agriCart.fertilizerBags +
                agriCart.wateringCans +
                agriCart.pondCleanTools +
                agriCart.fishFeedBags +
                agriCart.specialFishFeedBags +
                agriCart.strawStored +
                agriCart.pangasiusFry +
                agriCart.carpFry;
              const totalCartCost =
                agriCart.wheatSeeds * 4 +
                agriCart.cornSeeds * 12 +
                agriCart.carrotSeeds * 24 +
                agriCart.tomatoSeeds * 44 +
                agriCart.potatoSeeds * 72 +
                agriCart.fertilizerBags * 8 +
                agriCart.wateringCans * 24 +
                agriCart.pondCleanTools * getWholesalePrice(SUPPLY_PRICES.pondCleanTool) +
                fishFeedWholesaleCost * agriCart.fishFeedBags +
                specialFishFeedWholesaleCost * agriCart.specialFishFeedBags +
                getWholesalePrice(SUPPLY_PRICES.straw) * agriCart.strawStored +
                pangasiusFryWholesaleCost * agriCart.pangasiusFry +
                carpFryWholesaleCost * agriCart.carpFry;
              const updateCart = (key: keyof Required<AgriSupplyOrder>, delta: number) => {
                setAgriCart((prev) => ({
                  ...prev,
                  [key]: Math.max(0, prev[key] + delta),
                }));
              };

              return (
                <div className="p-3 rounded-lg bg-[#1d2b22] border border-emerald-400/35 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-200">
                      Giỏ Đơn Sỉ (Tự điều Xe Tải Dịch Vụ ≥ 10 món)
                    </span>
                    <span
                      className={`font-mono-num text-[11px] font-semibold ${
                        totalCartQty >= 10 ? 'text-emerald-300' : 'text-slate-300'
                      }`}
                    >
                      {totalCartQty}/10+ món
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {cartRows.map((row) => (
                      <div
                        key={row.key}
                        className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded bg-[#151e18] border border-white/10 ${
                          row.requiredLevel && resources.farmLevel < row.requiredLevel
                            ? 'opacity-50'
                            : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] text-slate-100 truncate">{row.label}</div>
                          <div className="text-[10px] font-mono-num text-amber-300">
                            {row.unitCostLabel}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateCart(row.key, -1)}
                            disabled={agriCart[row.key] <= 0}
                            className="w-5 h-5 flex items-center justify-center rounded bg-[#222f26] hover:bg-white/10 disabled:opacity-40 text-slate-200 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-mono-num font-bold text-white">
                            {agriCart[row.key]}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCart(row.key, 1)}
                            disabled={row.requiredLevel !== undefined && resources.farmLevel < row.requiredLevel}
                            className="w-5 h-5 flex items-center justify-center rounded bg-[#222f26] hover:bg-white/10 disabled:opacity-40 text-slate-200 cursor-pointer"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => updateCart(row.key, 5)}
                            disabled={row.requiredLevel !== undefined && resources.farmLevel < row.requiredLevel}
                            className="px-1 h-5 rounded bg-emerald-800/70 hover:bg-emerald-700 disabled:opacity-40 text-[10px] font-mono-num text-emerald-100 cursor-pointer"
                          >
                            +5
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-slate-300">
                      {totalCartQty >= 10
                        ? 'Đủ điều kiện gọi Xe Tải Dịch Vụ về Nhà Kho'
                        : 'Mua < 10 món sẽ nhận trực tiếp'}
                    </span>
                    {totalCartQty > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setAgriCart({
                            wheatSeeds: 0,
                            cornSeeds: 0,
                            carrotSeeds: 0,
                            tomatoSeeds: 0,
                            potatoSeeds: 0,
                            fertilizerBags: 0,
                            wateringCans: 0,
                            pondCleanTools: 0,
                            chickenFeedBags: 0,
                            fishFeedBags: 0,
                            specialFishFeedBags: 0,
                            fishMedicineBottles: 0,
                            strawStored: 0,
                            pangasiusFry: 0,
                            carpFry: 0,
                          })
                        }
                        className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                      >
                        Xóa giỏ
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={totalCartQty <= 0 || resources.gold < totalCartCost}
                    onClick={() => {
                      if (engineRef.current?.submitAgriWholesaleCart(agriCart)) {
                        setAgriCart({
                          wheatSeeds: 0,
                          cornSeeds: 0,
                          carrotSeeds: 0,
                          tomatoSeeds: 0,
                          potatoSeeds: 0,
                          fertilizerBags: 0,
                          wateringCans: 0,
                          pondCleanTools: 0,
                          chickenFeedBags: 0,
                          fishFeedBags: 0,
                          specialFishFeedBags: 0,
                          fishMedicineBottles: 0,
                          strawStored: 0,
                          pangasiusFry: 0,
                          carpFry: 0,
                        });
                      }
                    }}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>
                      {totalCartQty >= 10
                        ? `Đặt Xe Tải Giao ${totalCartQty} món (${totalCartCost}V)`
                        : `Thanh toán ${totalCartQty} món (${totalCartCost}V)`}
                    </span>
                  </button>
                </div>
              );
            })()}

            {/* Mini Tractor Buy/Rent */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-emerald-300">
                  Xe Máy Cày Đa Năng (Cày & gieo 3 ô · Chứa 12)
                </span>
                <span className="font-mono-num text-slate-300 shrink-0">
                  Có {resources.tractorCount}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => engineRef.current?.acquireVehicle('tractor', 'buy', 'agri_center')}
                  disabled={resources.gold < SUPPLY_PRICES.tractor}
                  className="px-3 py-2 rounded-lg font-semibold bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  Mua đứt ({SUPPLY_PRICES.tractor.toLocaleString('vi-VN')}V)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.acquireVehicle('tractor', 'rent', 'agri_center')}
                  disabled={resources.gold < tractorRentFee}
                  className="px-3 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  Thuê ({tractorRentFee}V/ngày)
                </button>
              </div>
            </div>

            {/* Motorbike Buy/Rent */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-cyan-500/35 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-cyan-300">
                    Xe Máy ({MOTORBIKE_SPEED} ô/s · Tự động khi đi &gt; {MOTORBIKE_AUTO_DISTANCE_THRESHOLD} ô)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Dành cho Ông chủ, Quản lý, Thu mua & Bán hàng · Chạy trên lề bộ hành
                  </div>
                </div>
                <span className="font-mono-num text-slate-300 shrink-0">
                  Có {resources.motorbikeCount}/{MAX_MOTORBIKES}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => engineRef.current?.acquireVehicle('motorbike', 'buy', 'agri_center')}
                  disabled={
                    resources.gold < SUPPLY_PRICES.motorbike ||
                    resources.motorbikeCount >= MAX_MOTORBIKES
                  }
                  className="px-3 py-2 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  Mua đứt ({SUPPLY_PRICES.motorbike.toLocaleString('vi-VN')}V)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.acquireVehicle('motorbike', 'rent', 'agri_center')}
                  disabled={
                    resources.gold < motorbikeRentFee ||
                    resources.motorbikeCount >= MAX_MOTORBIKES
                  }
                  className="px-3 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  Thuê ({motorbikeRentFee}V/ngày)
                </button>
              </div>
              {(resources.bossRidingMotorbike || resources.motorbikesIdle > 0) && (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10 text-[11px]">
                  <span className="text-slate-300">
                    {resources.bossRidingMotorbike
                      ? 'Ông chủ đang lái Xe Máy'
                      : `Đang rảnh tại bãi: ${resources.motorbikesIdle} chiếc`}
                  </span>
                  {resources.bossRidingMotorbike ? (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.bossDismountMotorbike()}
                      className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                    >
                      Xuống xe
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.bossMountMotorbike()}
                      className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
                    >
                      Ông chủ lên xe
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Hand Tiller Buy/Rent */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-orange-500/30 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-orange-300">
                  Máy Xới Đất Cầm Tay (Làm đất & gieo x2 · Chứa 8)
                </span>
                <span className="font-mono-num text-slate-300 shrink-0">
                  Có {resources.tillerCount}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => engineRef.current?.acquireVehicle('tiller', 'buy', 'agri_center')}
                  disabled={resources.gold < SUPPLY_PRICES.tiller}
                  className="px-3 py-2 rounded-lg font-semibold bg-orange-600 hover:bg-orange-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  Mua đứt ({SUPPLY_PRICES.tiller.toLocaleString('vi-VN')}V)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.acquireVehicle('tiller', 'rent', 'agri_center')}
                  disabled={resources.gold < tillerRentFee}
                  className="px-3 py-2 rounded-lg font-semibold bg-amber-700 hover:bg-amber-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  Thuê ({tillerRentFee}V/ngày)
                </button>
              </div>
            </div>

            {/* Wheelbarrow Buy/Rent */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-100">Xe Cút Kít (Sức chứa 5)</span>
                <span className="font-mono-num text-slate-300 shrink-0">
                  Tổng xe: {resources.vehicleCount}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    engineRef.current?.acquireVehicle('wheelbarrow', 'buy', 'agri_center')
                  }
                  disabled={resources.gold < SUPPLY_PRICES.wheelbarrow}
                  className="px-3 py-2 rounded-lg font-semibold bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  Mua đứt ({SUPPLY_PRICES.wheelbarrow.toLocaleString('vi-VN')}V)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    engineRef.current?.acquireVehicle('wheelbarrow', 'rent', 'agri_center')
                  }
                  disabled={resources.gold < wheelbarrowRentFee}
                  className="px-3 py-2 rounded-lg font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  Thuê ({wheelbarrowRentFee}V/ngày)
                </button>
              </div>
            </div>

            {/* Active Rented Equipment Return Panel */}
            {rentedVehicles.length > 0 && (
              <div className="p-3 rounded-lg bg-[#231d14] border border-amber-400/35 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-200">
                    Máy móc đang thuê ({rentedVehicles.length})
                  </span>
                  <span className="font-mono-num text-[11px] text-amber-300">
                    Phí {resources.dailyVehicleRent}V/ngày
                  </span>
                </div>
                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {rentedVehicles.map((rv) => (
                    <div
                      key={rv.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-[#181f1a] border border-white/10"
                    >
                      <div className="min-w-0">
                        <div className="text-slate-100 font-medium truncate">{rv.name}</div>
                        <div className="font-mono-num text-[10px] text-slate-400">
                          {rv.dailyRent}V/ngày
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.returnRentedVehicle(rv.id)}
                        disabled={rv.impounded}
                        className="flex items-center gap-1 px-2.5 py-1 rounded bg-rose-700/80 hover:bg-rose-600 disabled:bg-slate-700 text-white font-semibold cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{rv.type === 'motorbike' ? 'Trả xe máy thuê' : 'Trả máy thuê'}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Wholesale Seeds & Fertilizer (-20%) */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
              <div className="font-medium text-emerald-200">
                Mua nhanh Hạt giống & Vật tư sỉ (-20% · Gọi xe từ 10 món)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => engineRef.current?.buySeeds('wheat', 10, true)}
                  disabled={resources.gold < 40}
                  className="px-3 py-2 rounded-lg font-semibold bg-lime-700 hover:bg-lime-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  +10 Lúa mì (40V · Xe giao)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buySeeds('corn', 10, true)}
                  disabled={resources.gold < 120}
                  className="px-3 py-2 rounded-lg font-semibold bg-amber-700 hover:bg-amber-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  +10 Ngô (120V · Xe giao)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buyFertilizer(10, true)}
                  disabled={resources.gold < 80}
                  className="px-3 py-2 rounded-lg font-semibold bg-teal-700 hover:bg-teal-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  +10 Phân bón (80V · Xe giao)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buyWateringCan(true, 10)}
                  disabled={resources.gold < 240}
                  className="px-3 py-2 rounded-lg font-semibold bg-cyan-700 hover:bg-cyan-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  +10 Bình tưới (240V · Xe giao)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buySeeds('corn', 5, true)}
                  disabled={resources.gold < 60}
                  className="px-3 py-1.5 rounded-lg font-medium bg-[#1a261e] hover:bg-amber-800/60 disabled:opacity-40 text-amber-200 border border-white/10 cursor-pointer"
                >
                  +5 Ngô lẻ (60V)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buyWateringCan(true, 1)}
                  disabled={resources.gold < 24}
                  className="px-3 py-1.5 rounded-lg font-medium bg-[#1a261e] hover:bg-cyan-800/60 disabled:opacity-40 text-cyan-200 border border-white/10 cursor-pointer"
                >
                  +1 Bình tưới lẻ (24V)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buyPondCleanTool(true, 1)}
                  disabled={resources.gold < getWholesalePrice(SUPPLY_PRICES.pondCleanTool)}
                  className="px-3 py-1.5 rounded-lg font-medium bg-[#1a261e] hover:bg-sky-800/60 disabled:opacity-40 text-sky-200 border border-white/10 cursor-pointer"
                >
                  +1 Dụng cụ VS ao ({getWholesalePrice(SUPPLY_PRICES.pondCleanTool)}V)
                </button>
              </div>
            </div>

            {/* Wholesale Livestock & Feed (-20%) */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
              <div className="font-medium text-amber-200">Con giống & Thức ăn sỉ (-20%)</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => engineRef.current?.buyAnimal('chicken_coop', 'agri_center', 3)}
                  disabled={
                    resources.farmLevel < 2 ||
                    chickenPens.length === 0 ||
                    resources.gold < 32 ||
                    resources.chickenCount >= totalChickenMax
                  }
                  className="px-3 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  {resources.farmLevel < 2
                    ? '🔒 Gà sỉ (Mở ở Lv.2)'
                    : chickenPens.length === 0
                      ? 'Chưa xây Chuồng Gà'
                      : '+Gà sỉ (32V/con, x3)'}
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buyAnimal('cow_barn', 'agri_center', 2)}
                  disabled={
                    resources.farmLevel < 3 ||
                    cowPens.length === 0 ||
                    resources.gold < 96 ||
                    resources.cowCount >= totalCowMax
                  }
                  className="px-3 py-2 rounded-lg font-semibold bg-orange-700 hover:bg-orange-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  {resources.farmLevel < 3
                    ? '🔒 Bò sỉ (Mở ở Lv.3)'
                    : cowPens.length === 0
                      ? 'Chưa xây Chuồng Bò'
                      : '+Bò sỉ (96V/con, x2)'}
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buyStraw(10, true)}
                  disabled={resources.gold < getWholesalePrice(SUPPLY_PRICES.straw) * 10}
                  className="px-3 py-2 rounded-lg font-semibold bg-amber-800 hover:bg-amber-700 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                >
                  +10 Bó rơm ({getWholesalePrice(SUPPLY_PRICES.straw) * 10}V · Xe giao)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.buyStraw(5, true)}
                  disabled={resources.gold < getWholesalePrice(SUPPLY_PRICES.straw) * 5}
                  className="px-3 py-1.5 rounded-lg font-medium bg-[#1a261e] hover:bg-amber-800/60 disabled:opacity-40 text-amber-200 border border-white/10 cursor-pointer"
                >
                  +5 Bó rơm lẻ ({getWholesalePrice(SUPPLY_PRICES.straw) * 5}V)
                </button>
              </div>
              <div className="text-[11px] text-slate-400">
                Gà ăn <strong>Lúa mì / Ngô</strong> · Bò ăn <strong>Rơm rạ</strong> hoặc Nông dân tự cắt{' '}
                <strong>Cỏ tươi</strong> tại Đồng Cỏ.
              </div>
            </div>

            {/* Wholesale Fish Fry & Dedicated Fish Feed (-20% · Oxygen Tank Service Truck) */}
            <div className="p-3 rounded-lg bg-[#16272c] border border-cyan-400/35 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-semibold text-cyan-200">
                  Cung Ứng Cá Giống & Thức Ăn Thủy Sản (Lv.{FISH_POND_REQUIRED_LEVEL}+ · -20%)
                </span>
                <span className="font-mono-num text-[11px] text-cyan-300 shrink-0">
                  Kho: {resources.pangasiusFryStored} Tra · {resources.carpFryStored} Chép ·{' '}
                  {resources.fishFeedBags} Cám · {resources.specialFishFeedBags} Chuyên biệt
                </span>
              </div>

              {(Object.keys(FISH_CONFIG) as FishSpecies[]).map((sp) => {
                const cfg = FISH_CONFIG[sp];
                const wholesaleUnit = getWholesalePrice(cfg.fryCost);
                const locked = resources.farmLevel < FISH_POND_REQUIRED_LEVEL;
                return (
                  <div
                    key={sp}
                    className="p-2 rounded-lg bg-[#101c20] border border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-white">
                        {cfg.label} giống ({wholesaleUnit}V/con)
                      </span>
                      <span className="font-mono-num text-[10px] text-slate-400">
                        Giá gốc {cfg.fryCost}V · Chở xe bồn oxy ≥ 10 con
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buyFishFryWholesale(sp, 5)}
                        disabled={locked || resources.gold < wholesaleUnit * 5}
                        className="px-2.5 py-1.5 rounded-lg font-semibold bg-cyan-800 hover:bg-cyan-700 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        {locked ? `🔒 Mở Lv.${FISH_POND_REQUIRED_LEVEL}` : `+5 Sỉ (${wholesaleUnit * 5}V)`}
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buyFishFryWholesale(sp, 10)}
                        disabled={locked || resources.gold < wholesaleUnit * 10}
                        className="px-2.5 py-1.5 rounded-lg font-semibold bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        {locked
                          ? `🔒 Mở Lv.${FISH_POND_REQUIRED_LEVEL}`
                          : `+10 (${wholesaleUnit * 10}V · Xe oxy giao)`}
                      </button>
                    </div>
                  </div>
                );
              })}

              {(() => {
                const fishFeedWholesale = getWholesalePrice(SUPPLY_PRICES.fishFeed);
                const specialFishFeedWholesale = getWholesalePrice(SUPPLY_PRICES.specialFishFeed);
                return (
                  <div className="space-y-1.5 pt-1 border-t border-white/10">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buyFishFeed(10, true)}
                        disabled={resources.gold < fishFeedWholesale * 10}
                        className="px-3 py-2 rounded-lg font-semibold bg-teal-700 hover:bg-teal-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        +10 Thức ăn cá ({fishFeedWholesale * 10}V · Xe giao)
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buyFishFeed(5, true)}
                        disabled={resources.gold < fishFeedWholesale * 5}
                        className="px-3 py-2 rounded-lg font-medium bg-[#101c20] hover:bg-teal-800/60 disabled:opacity-40 text-cyan-200 border border-white/10 cursor-pointer"
                      >
                        +5 Thức ăn cá lẻ ({fishFeedWholesale * 5}V)
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buySpecialFishFeed(10, true)}
                        disabled={resources.gold < specialFishFeedWholesale * 10}
                        className="px-3 py-2 rounded-lg font-semibold bg-sky-700 hover:bg-sky-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        +10 Cá chuyên biệt ({specialFishFeedWholesale * 10}V · Xe)
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.buySpecialFishFeed(5, true)}
                        disabled={resources.gold < specialFishFeedWholesale * 5}
                        className="px-3 py-2 rounded-lg font-medium bg-[#101c20] hover:bg-sky-800/60 disabled:opacity-40 text-sky-200 border border-sky-400/20 cursor-pointer"
                      >
                        +5 Cá chuyên biệt ({specialFishFeedWholesale * 5}V)
                      </button>
                    </div>
                  </div>
                );
              })()}
              <div className="pt-2 border-t border-rose-400/20 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-rose-200">
                    Thuốc chữa bệnh cá · {resources.fishMedicinePrice}V lẻ / {resources.fishMedicineWholesalePrice}V sỉ
                    {resources.bioImmunityActive ? ' (Kháng Bệnh -50%)' : ''}
                  </span>
                  <span className="text-rose-300">Nhà Kho: {resources.fishMedicineBottles} lọ</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buyFishMedicine(1)}
                    disabled={
                      resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                      resources.gold < resources.fishMedicinePrice
                    }
                    className="px-3 py-2 rounded-lg font-semibold bg-rose-800 hover:bg-rose-700 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    +1 lọ lẻ ({resources.fishMedicinePrice}V)
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.buyFishMedicine(5, true)}
                    disabled={
                      resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                      resources.gold < resources.fishMedicineWholesalePrice * 5
                    }
                    className="px-3 py-2 rounded-lg font-semibold bg-pink-800 hover:bg-pink-700 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    +5 lọ sỉ ({resources.fishMedicineWholesalePrice * 5}V)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Veterinary Center Modal (Trung tâm Thú y) */}
      {activeShop === 'vet_center' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-92 max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-teal-400/35 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-rose-400" />
              <h2 className="text-sm font-semibold text-white">Trung tâm Thú y</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            {resources.farmLevel < 3 && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-950/60 border border-amber-400/45 text-amber-200">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <div>
                  <div className="font-semibold">
                    Trung tâm Thú y mở khóa ở Trang trại Lv.3 (350 EXP)
                  </div>
                  <div className="text-[11px] text-amber-100/80 mt-0.5">
                    Hiện tại: Lv.{resources.farmLevel} ({resources.farmXp}/350 EXP). Trước Lv.3, vật
                    nuôi không bị tính quá hạn khám thú y.
                  </div>
                </div>
              </div>
            )}

            <div className="p-2.5 rounded-lg bg-[#1d2c28] border border-white/10 text-slate-300 leading-relaxed">
              Mỗi <strong>2 ngày</strong> chuồng trại cần khám & tiêm phòng định kỳ. Nếu để quá hạn{' '}
              <strong>1 ngày</strong>, vật nuôi sẽ ngừng đẻ trứng / cho sữa!
              {resources.hasAccountant && (
                <span className="block text-emerald-300 mt-1">
                  Đang áp dụng giảm 15% phí dịch vụ nhờ Kế toán ({vetFee}V/lần).
                </span>
              )}
              {resources.bioImmunityActive && (
                <span className="block text-cyan-300 mt-1">
                  Công nghệ Kháng Bệnh Tự Nhiên đang giảm 50% tỷ lệ dịch bệnh & phí Thú y ({vetFee}V/lần).
                </span>
              )}
            </div>

            {inspector.pens.length === 0 ? (
              <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2 text-slate-300">
                <div>Chưa có chuồng trại nào được xây trên các Lô Chăn Nuôi phía Tây.</div>
                <button
                  type="button"
                  onClick={() => {
                    setLandModalTab('livestock');
                    openShopModal('land_expansion');
                    engineRef.current?.focusExpansionLots();
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                >
                  Mở Quy hoạch Lô Chăn Nuôi
                </button>
              </div>
            ) : (
              inspector.pens.map((pen) => (
                <div
                  key={pen.id}
                  className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {pen.label} · Lv.{pen.level} ({pen.animalCount}/{pen.maxAnimals} con)
                    </span>
                    <span
                      className={`font-semibold ${
                        pen.progressionLocked
                          ? 'text-amber-300'
                          : pen.healthBlocked
                            ? 'text-rose-400'
                            : pen.needsVet
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                      }`}
                    >
                      {pen.progressionLocked
                        ? `🔒 Khóa Lv.${pen.requiredFarmLevel}`
                        : pen.animalCount <= 0
                          ? 'Trống'
                          : pen.healthBlocked
                            ? 'Ngừng sản xuất!'
                            : pen.needsVet
                              ? 'Cần khám ngay'
                              : 'Khỏe mạnh'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300">{pen.statusText}</div>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.callVeterinarian(pen.id)}
                    disabled={
                      resources.farmLevel < 3 ||
                      pen.progressionLocked ||
                      pen.animalCount <= 0 ||
                      resources.gold < vetFee
                    }
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold bg-teal-600 hover:bg-teal-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>
                      {resources.farmLevel < 3
                        ? 'Khóa (Mở ở Trang trại Lv.3)'
                        : `Gọi Bác sĩ tới khám (${vetFee} Vàng)`}
                    </span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Bank Financial Modal (Ngân Hàng) */}
      {activeShop === 'bank' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[400px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-amber-400/40 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-300" />
              <h2 className="text-sm font-semibold text-white">Ngân Hàng Tín Dụng Trang Trại</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3 text-xs">
            {/* Key Account Metrics */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10">
                <div className="text-[11px] text-slate-400">Số dư Vàng hiện tại</div>
                <div className="font-mono-num text-base font-bold text-amber-300 tabular-nums">
                  {resources.gold} Vàng
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10">
                <div className="text-[11px] text-slate-400">Tổng dư nợ</div>
                <div
                  className={`font-mono-num text-base font-bold tabular-nums ${
                    bankSummary.totalDebt > 0 ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {bankSummary.totalDebt} Vàng
                </div>
                {bankSummary.totalDebt > 0 && (
                  <div className="text-[10px] font-mono-num text-slate-400 mt-0.5">
                    Gốc: {bankSummary.principalDebt}V · Lãi: {bankSummary.accruedInterest}V
                  </div>
                )}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Lãi suất theo ngày (7 phút):</span>
                <span className="font-mono-num font-bold text-amber-300">
                  {Math.round(bankSummary.interestRate * 100)}% / ngày
                </span>
              </div>
              {bankSummary.hasAccountant && (
                <div className="text-[11px] text-emerald-300">
                  Đã áp dụng ưu đãi Kế toán: giảm lãi suất từ 10% xuống 7%/ngày!
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Hạn mức tín dụng còn lại:</span>
                <span className="font-mono-num font-semibold text-sky-300">
                  {bankSummary.availableCredit.toLocaleString('vi-VN')} /{' '}
                  {bankSummary.creditLimit.toLocaleString('vi-VN')} Vàng
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Thời hạn tối đa mỗi khoản vay:</span>
                <span className="font-mono-num text-slate-200">
                  {bankSummary.maxTermDays} ngày trong game
                </span>
              </div>
            </div>

            {/* Bad Debt Seizure Warning */}
            {bankSummary.isDefaulted && (
              <div className="p-3 rounded-lg bg-[#3a1216] border border-rose-400/60 text-rose-100 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-rose-300">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Cảnh báo Nợ xấu quá hạn (3 ngày)!</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Ngân hàng đã tạm tịch thu{' '}
                  <strong>{bankSummary.seizedAsset?.label ?? '1 tài sản'}</strong> và khóa quyền vay
                  mới cho đến khi bạn bán nông sản trả hết toàn bộ{' '}
                  <strong className="font-mono-num">{bankSummary.totalDebt}V</strong> dư nợ.
                </p>
              </div>
            )}

            {/* Borrow Packages */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Gói vay vốn nhanh</span>
                <span className="text-[11px] text-slate-400 font-mono-num">
                  Tối đa {BANK_MAX_CREDIT.toLocaleString('vi-VN')}V
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Vay tiền sẽ tự động trả nợ lương cho nhân viên đang đình công ngay lập tức. Cuối
                mỗi ngày Ngân hàng tự động thu lãi (và gốc khi đến hạn ngày thứ 3).
              </p>
              <div className="grid grid-cols-3 gap-2">
                {BANK_LOAN_PACKAGES.map((pkg) => {
                  const cannotBorrow =
                    bankSummary.isDefaulted ||
                    bankSummary.totalDebt + pkg > bankSummary.creditLimit;
                  return (
                    <button
                      key={pkg}
                      type="button"
                      onClick={() => engineRef.current?.borrowFromBank(pkg)}
                      disabled={cannotBorrow}
                      className="px-2.5 py-2 rounded-lg font-mono-num font-bold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer transition-colors"
                    >
                      Vay {pkg.toLocaleString('vi-VN')}V
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Loan Tranches */}
            {bankSummary.loans.length > 0 && (
              <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
                <div className="font-semibold text-slate-200">
                  Các khoản vay đang mở ({bankSummary.loans.length})
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {bankSummary.loans.map((loan, idx) => {
                    const remainingDays = Math.max(0, bankSummary.maxTermDays - loan.daysElapsed);
                    const isOverdue = loan.daysElapsed >= bankSummary.maxTermDays;
                    return (
                      <div
                        key={loan.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-[#162019] border border-white/5 text-[11px]"
                      >
                        <div>
                          <div className="font-medium text-slate-100">
                            Khoản #{idx + 1} · Ngày {loan.createdDay}
                          </div>
                          <div className="font-mono-num text-slate-400">
                            Gốc {loan.principal}V + Lãi {loan.accruedInterest}V
                          </div>
                        </div>
                        <span
                          className={`font-mono-num font-semibold shrink-0 ${
                            isOverdue
                              ? 'text-rose-400'
                              : remainingDays <= 1
                                ? 'text-amber-300'
                                : 'text-sky-300'
                          }`}
                        >
                          {isOverdue ? 'QUÁ HẠN' : `Còn ${remainingDays} ngày`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Repay Debt */}
            <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Thanh toán dư nợ</span>
                <span className="font-mono-num text-rose-300">
                  Cần trả: {bankSummary.totalDebt}V
                </span>
              </div>
              <button
                type="button"
                onClick={() => engineRef.current?.repayBankDebt()}
                disabled={bankSummary.totalDebt <= 0 || resources.gold <= 0}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer transition-colors"
              >
                <Coins className="w-4 h-4" />
                <span>
                  {bankSummary.totalDebt <= 0
                    ? 'Không có dư nợ cần trả'
                    : resources.gold >= bankSummary.totalDebt
                      ? `Trả nợ ngay — Tất toán (${bankSummary.totalDebt}V)`
                      : `Trả nợ ngay — Trả bớt (${resources.gold}V / ${bankSummary.totalDebt}V)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tax Office Modal (Chi Cục Thuế Nhà Nước) */}
      {activeShop === 'tax_office' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[440px] max-w-[94vw] rounded-xl bg-[#141c28]/97 border border-blue-400/45 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-300" />
              <h2 className="text-sm font-semibold text-white">Chi Cục Thuế · Kê Khai Kinh Doanh</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-[#1c283a] border border-white/10">
                <div className="text-[11px] text-slate-400">Số dư Vàng hiện tại</div>
                <div className="font-mono-num text-base font-bold text-amber-300">
                  {resources.gold.toLocaleString('vi-VN')} Vàng
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#1c283a] border border-white/10">
                <div className="text-[11px] text-slate-400">Thuế chờ nộp hiện tại</div>
                <div
                  className={`font-mono-num text-base font-bold ${
                    taxSummary.totalTaxOwed > 0 ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {taxSummary.totalTaxOwed.toLocaleString('vi-VN')} Vàng
                </div>
                {taxSummary.pendingTaxPenalty > 0 && (
                  <div className="text-[10px] font-mono-num text-rose-300 mt-0.5">
                    Gốc: {taxSummary.pendingTaxPrincipal}V · Phạt: {taxSummary.pendingTaxPenalty}V
                  </div>
                )}
              </div>
            </div>

            {/* Current 3-Day Revenue Assessment */}
            <div className="p-3 rounded-lg bg-[#1c283a] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Doanh thu chịu thuế (Chợ Quê & Siêu Thị):</span>
                <span className="font-mono-num font-bold text-emerald-300">
                  {taxSummary.taxableRevenuePeriod.toLocaleString('vi-VN')} Vàng
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Thuế suất kinh doanh (Chu kỳ {taxSummary.cycleDays} ngày):</span>
                <span className="font-mono-num font-bold text-sky-300">
                  {Math.round(taxSummary.taxRate * 100)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Dự kiến chốt cuối Ngày {taxSummary.nextTaxDay}:</span>
                <span className="font-mono-num font-semibold text-amber-300">
                  ~{taxSummary.estimatedNextTax.toLocaleString('vi-VN')} Vàng
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-white/10">
                <span className="text-slate-400">Tổng thuế đã nộp từ đầu:</span>
                <span className="font-mono-num font-semibold text-slate-200">
                  {taxSummary.totalTaxPaid.toLocaleString('vi-VN')} Vàng
                </span>
              </div>
            </div>

            {/* Accountant vs Manual Boss Filing Status */}
            {taxSummary.hasActiveAccountant ? (
              <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-400/40 space-y-1.5">
                <div className="font-semibold text-emerald-200">
                  Chế độ Kế toán Tự động (-20% Thuế hợp lệ)
                </div>
                <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                  Cuối mỗi chu kỳ 3 ngày, Kế toán sẽ tự động rời bàn giấy đi bộ tới Chi Cục Thuế để
                  kê khai và được khấu trừ giảm 20% tiền thuế.
                </p>
                {taxSummary.totalTaxOwed > 0 && (
                  <div className="text-[11px] font-mono-num text-amber-200 font-semibold pt-1">
                    Số phải nộp sau giảm 20%: {taxSummary.accountantDiscountedPayable}V (Tiết kiệm{' '}
                    {taxSummary.totalTaxOwed - taxSummary.accountantDiscountedPayable}V)
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-amber-950/50 border border-amber-400/35 space-y-1.5">
                <div className="font-semibold text-amber-200">
                  Chưa có Kế toán — Ông chủ tự kê khai
                </div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Khi có thông báo thuế, Ông chủ cần tới Chi Cục Thuế để đóng tiền. Nếu nộp trễ hơn{' '}
                  <strong>{taxSummary.graceDays} ngày</strong> kể từ ngày thông báo sẽ bị phạt thêm{' '}
                  <strong className="text-rose-300">+5% tiền phạt mỗi ngày</strong>.
                </p>
              </div>
            )}

            {/* Pay / Dispatch Action */}
            <div className="p-3 rounded-lg bg-[#1c283a] border border-white/10 space-y-2">
              {taxSummary.totalTaxOwed <= 0 ? (
                <div className="flex items-center gap-2 text-emerald-300 font-semibold py-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Không có khoản thuế nào quá hạn hoặc chờ nộp.</span>
                </div>
              ) : taxSummary.hasActiveAccountant ? (
                <button
                  type="button"
                  onClick={() => engineRef.current?.dispatchAccountantToPayTax()}
                  disabled={
                    taxSummary.accountantFilingNow ||
                    resources.gold < taxSummary.accountantDiscountedPayable
                  }
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer transition-colors"
                >
                  <Scale className="w-4 h-4" />
                  <span>
                    {taxSummary.accountantFilingNow
                      ? 'Kế toán đang trên đường tới Chi Cục Thuế...'
                      : resources.gold < taxSummary.accountantDiscountedPayable
                        ? `Cần ${taxSummary.accountantDiscountedPayable}V để Kế toán đi nộp (-20%)`
                        : `Cử Kế toán đi nộp thuế ngay (-20% còn ${taxSummary.accountantDiscountedPayable}V)`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => engineRef.current?.payTaxesByBoss()}
                  disabled={resources.gold < taxSummary.totalTaxOwed}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer transition-colors"
                >
                  <Coins className="w-4 h-4" />
                  <span>
                    {resources.gold < taxSummary.totalTaxOwed
                      ? `Không đủ Vàng (Cần ${taxSummary.totalTaxOwed}V)`
                      : `Nộp Thuế Ngay (${taxSummary.totalTaxOwed}V)`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => openFinanceModal()}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#233247] hover:bg-[#2c3f59] text-slate-200 border border-white/10 font-medium cursor-pointer"
              >
                <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Mở Sổ Thu - Chi Chi Tiết</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Land Planning Modal (30 Ô Đất Trồng · 10 Lô Chăn Nuôi Tây · 10 Ao Cá Nam) */}
      {activeShop === 'land_expansion' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[470px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-lime-400/35 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <MapIcon className="w-4 h-4 text-lime-400" />
              <h2 className="text-sm font-semibold text-white">Quy Hoạch Đất Đai Trang Trại</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 mt-3 p-1 rounded-lg bg-[#111913] border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => {
                setLandModalTab('plots');
                engineRef.current?.focusFarm();
              }}
              className={`px-2 py-1.5 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                landModalTab === 'plots'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Ô Đất ({resources.unlockedPlotCount}/{resources.maxPlotsForLevel})
            </button>
            <button
              type="button"
              onClick={() => {
                setLandModalTab('livestock');
                engineRef.current?.focusExpansionLots();
              }}
              className={`px-2 py-1.5 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                landModalTab === 'livestock'
                  ? 'bg-amber-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Chăn nuôi ({resources.unlockedLivestockLotCount}/{resources.maxPensForLevel})
            </button>
            <button
              type="button"
              onClick={() => {
                setLandModalTab('fish');
                engineRef.current?.focusFishPonds();
              }}
              className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                landModalTab === 'fish'
                  ? 'bg-cyan-700 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {resources.farmLevel < FISH_POND_REQUIRED_LEVEL && (
                <Lock className="w-3 h-3 text-amber-300 shrink-0" />
              )}
              <span>Ao Cá ({resources.unlockedFishLotCount}/{resources.maxPondsForLevel})</span>
            </button>
          </div>

          <div className="mt-3 space-y-2.5 text-xs">
            {landModalTab === 'plots' && (
              <>
                <div className="p-2.5 rounded-lg bg-[#1c2b20] border border-emerald-400/30 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-300">
                      Hạn mức Ô Đất Trồng: Trang trại Lv.{resources.farmLevel}/{MAX_FARM_LEVEL}
                    </span>
                    <span className="font-mono-num font-bold text-white">
                      {resources.unlockedPlotCount}/{resources.maxPlotsForLevel} ô
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Khởi đầu có sẵn <strong>4 ô đất</strong>. Mỗi cấp trang trại (+1 Lv) mở thêm{' '}
                    <strong className="text-lime-300">+1 ô tối đa</strong> (tối đa Lv.{MAX_FARM_LEVEL} ={' '}
                    {getMaxFarmPlotsForLevel(MAX_FARM_LEVEL)} ô). Thuê{' '}
                    <strong className="font-mono-num">{plotRentFee}V/ngày</strong> hoặc Mua đứt{' '}
                    <strong className="font-mono-num">
                      {plotBuyPrice.toLocaleString('vi-VN')}V/ô
                    </strong>
                    .
                  </p>
                </div>

                <div className="px-2.5 py-2 rounded-lg bg-[#19241c] border border-white/10 flex items-center justify-between">
                  <span className="text-slate-200 font-medium">Ô #1 – Ô #4 (Đất khởi nghiệp)</span>
                  <span className="text-[11px] font-semibold text-emerald-300">Sở hữu mặc định</span>
                </div>

                <div className="space-y-2 max-h-[48vh] overflow-y-auto pr-1">
                  {inspector.plots
                    .filter((p) => !p.isStarter)
                    .map((plot) => {
                      const isFocused = plot.id === focusedPlotId;
                      const capReached =
                        plot.ownershipStatus === 'locked' &&
                        resources.unlockedPlotCount >= resources.maxPlotsForLevel;
                      return (
                        <div
                          key={plot.id}
                          onClick={() => setFocusedPlotId(plot.id)}
                          className={`p-2.5 rounded-lg border space-y-2 transition-colors ${
                            isFocused
                              ? 'bg-[#213125] border-lime-400/60'
                              : 'bg-[#202c24] border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="font-semibold text-white">{plot.label}</div>
                              <div className="text-[11px] text-slate-400">
                                {plot.ownershipStatus === 'locked'
                                  ? 'Ô đất quy hoạch đơn lẻ (1×1)'
                                  : plot.statusText}
                              </div>
                            </div>
                            <span
                              className={`text-[11px] font-semibold ${
                                plot.ownershipStatus === 'owned'
                                  ? 'text-emerald-300'
                                  : plot.ownershipStatus === 'rented'
                                    ? 'text-amber-200'
                                    : 'text-slate-400'
                              }`}
                            >
                              {plot.ownershipStatus === 'owned'
                                ? 'Sở hữu vĩnh viễn'
                                : plot.ownershipStatus === 'rented'
                                  ? `Đang thuê (${plotRentFee}V/ng)`
                                  : capReached
                                    ? `Đạt hạn mức Lv.${resources.farmLevel}`
                                    : 'Chưa mở'}
                            </span>
                          </div>

                          {plot.ownershipStatus === 'locked' && (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => engineRef.current?.rentSinglePlot(plot.id)}
                                disabled={capReached || resources.gold < plotRentFee}
                                className="px-2.5 py-1.5 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                              >
                                {capReached
                                  ? `Cần Lv.${resources.farmLevel + 1}`
                                  : `Thuê (${plotRentFee}V/ng)`}
                              </button>
                              <button
                                type="button"
                                onClick={() => engineRef.current?.buySinglePlot(plot.id)}
                                disabled={capReached || resources.gold < plotBuyPrice}
                                className="px-2.5 py-1.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                              >
                                Mua ({plotBuyPrice.toLocaleString('vi-VN')}V)
                              </button>
                            </div>
                          )}

                          {plot.ownershipStatus === 'rented' && (
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => engineRef.current?.buySinglePlot(plot.id)}
                                disabled={resources.gold < plotBuyPrice}
                                className="px-2.5 py-1.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                              >
                                Mua đứt ({plotBuyPrice.toLocaleString('vi-VN')}V)
                              </button>
                              <button
                                type="button"
                                onClick={() => engineRef.current?.releaseRentedPlot(plot.id)}
                                className="px-2.5 py-1.5 rounded-lg font-semibold bg-rose-700/85 hover:bg-rose-600 text-white cursor-pointer"
                              >
                                Trả đất thuê
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </>
            )}

            {landModalTab === 'livestock' && (() => {
              const maxPens = resources.maxPensForLevel;
              const unlockedPens = resources.unlockedLivestockLotCount;
              const nextPenOrder = Math.max(maxPens, unlockedPens) + 1;
              const nextPenLevel = Math.min(MAX_FARM_LEVEL, nextPenOrder + 1);
              const penCapReached = resources.farmLevel < 2 || unlockedPens >= maxPens;
              const penProgressHint =
                resources.farmLevel < 2
                  ? 'Đạt Level 2 để mở chuồng thứ 1'
                  : nextPenOrder <= TOTAL_LIVESTOCK_LOTS
                    ? `Đạt Level ${nextPenLevel} để mở chuồng thứ ${nextPenOrder}`
                    : 'Đã mở tối đa 10/10 chuồng';

              return (
              <>
                <div className="p-2.5 rounded-lg bg-[#251f15] border border-amber-400/30 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-amber-300">
                      Chuồng nuôi đã mở: <span className="font-mono-num text-white">{unlockedPens} / {maxPens}</span>
                    </span>
                    <span className="text-[10px] font-semibold text-amber-200/90 text-right">
                      {penProgressHint}
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Mở khóa từ <strong>Lv.2 (1 chuồng)</strong>, mỗi <strong>+1 Level</strong> mở thêm{' '}
                    <strong className="text-amber-300">+1 chuồng</strong> (tối đa 10 chuồng ở Lv.11).
                    Giá gốc lô đầu: thuê {LIVESTOCK_LOT_RENT_DAILY}V/ngày hoặc mua{' '}
                    {LIVESTOCK_LOT_BUY_PRICE.toLocaleString('vi-VN')}V (+15% mỗi lô thêm). Chọn xây{' '}
                    <strong>Chuồng Gà (150V · Lv.2+)</strong> hoặc <strong>Chuồng Bò (300V · Lv.3+)</strong>.
                  </p>
                </div>

                <div className="space-y-2 max-h-[54vh] overflow-y-auto pr-1">
                  {livestockLotsList.map((lot) => {
                    const builtPen = lot.penId
                      ? inspector.pens.find((p) => p.id === lot.penId) ?? null
                      : null;
                    const isFocused = lot.id === focusedLivestockLotId;

                    return (
                      <div
                        key={lot.id}
                        onClick={() => setFocusedLivestockLotId(lot.id)}
                        className={`p-3 rounded-lg border space-y-2 transition-colors ${
                          isFocused
                            ? 'bg-[#2a251b] border-amber-400/60'
                            : 'bg-[#202c24] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-white">{lot.label}</div>
                            <div className="text-[11px] text-slate-400">
                              {builtPen
                                ? `${builtPen.label} · Cấp ${builtPen.level}/${MAX_PEN_LEVEL} · ${builtPen.animalCount}/${builtPen.maxAnimals} con`
                                : lot.status === 'locked'
                                  ? 'Lô đất trống khu Tây'
                                  : 'Đã mở đất · Sẵn sàng xây chuồng'}
                            </div>
                            <div className="text-[10px] text-amber-200/80">
                              Thuê {lot.currentRentDaily}V/ngày · Mua {lot.currentBuyPrice.toLocaleString('vi-VN')}V
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-semibold ${
                              lot.status === 'owned'
                                ? 'text-emerald-300'
                                : lot.status === 'rented'
                                  ? 'text-amber-200'
                                  : 'text-slate-400'
                            }`}
                          >
                            {lot.status === 'owned'
                              ? 'Sở hữu'
                              : lot.status === 'rented'
                                ? `Thuê ${getLotRentFee(lot.currentRentDaily)}V/ng`
                                : penCapReached
                                  ? resources.farmLevel < 2
                                    ? 'Mở ở Lv.2'
                                    : `Đạt hạn mức Lv.${resources.farmLevel}`
                                  : 'Chưa mở'}
                          </span>
                        </div>

                        {lot.status === 'locked' && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => engineRef.current?.rentLivestockLot(lot.id)}
                              disabled={penCapReached || resources.gold < getLotRentFee(lot.currentRentDaily)}
                              className="px-2.5 py-1.5 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed"
                            >
                              {penCapReached
                                ? `Cần Lv.${nextPenLevel}`
                                : `Thuê (${getLotRentFee(lot.currentRentDaily)}V/ng)`}
                            </button>
                            <button
                              type="button"
                              onClick={() => engineRef.current?.buyLivestockLot(lot.id)}
                              disabled={penCapReached || resources.gold < lot.currentBuyPrice}
                              className="px-2.5 py-1.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed"
                            >
                              {penCapReached
                                ? `Cần Lv.${nextPenLevel}`
                                : `Mua (${lot.currentBuyPrice.toLocaleString('vi-VN')}V)`}
                            </button>
                          </div>
                        )}

                        {lot.status !== 'locked' && !builtPen && (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  engineRef.current?.buildPenOnLivestockLot(lot.id, 'chicken_coop')
                                }
                                disabled={
                                  resources.farmLevel < PEN_REQUIRED_FARM_LEVEL.chicken_coop ||
                                  resources.gold < PEN_BUILD_COST.chicken_coop
                                }
                                className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                              >
                                <Hammer className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {resources.farmLevel < PEN_REQUIRED_FARM_LEVEL.chicken_coop
                                    ? 'Gà (Cần Lv.2)'
                                    : `Xây Chuồng Gà (${PEN_BUILD_COST.chicken_coop}V)`}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  engineRef.current?.buildPenOnLivestockLot(lot.id, 'cow_barn')
                                }
                                disabled={
                                  resources.farmLevel < PEN_REQUIRED_FARM_LEVEL.cow_barn ||
                                  resources.gold < PEN_BUILD_COST.cow_barn
                                }
                                className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold bg-orange-700 hover:bg-orange-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                              >
                                <Hammer className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {resources.farmLevel < PEN_REQUIRED_FARM_LEVEL.cow_barn
                                    ? 'Bò (Cần Lv.3)'
                                    : `Xây Chuồng Bò (${PEN_BUILD_COST.cow_barn}V)`}
                                </span>
                              </button>
                            </div>
                            {lot.status === 'rented' && (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => engineRef.current?.buyLivestockLot(lot.id)}
                                  disabled={resources.gold < lot.currentBuyPrice}
                                  className="px-2.5 py-1 rounded bg-emerald-700/80 hover:bg-emerald-600 disabled:bg-slate-700 text-[11px] font-semibold text-white cursor-pointer"
                                >
                                  Mua đứt ({lot.currentBuyPrice.toLocaleString('vi-VN')}V)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => engineRef.current?.releaseLivestockLot(lot.id)}
                                  className="px-2.5 py-1 rounded bg-rose-700/85 hover:bg-rose-600 text-[11px] font-semibold text-white cursor-pointer"
                                >
                                  Trả lô thuê
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {builtPen && (
                          <div className="space-y-1.5">
                            <div className="grid grid-cols-2 gap-2">
                              {builtPen.nextUpgradeCost !== null ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    engineRef.current?.upgradeLivestockPen(builtPen.id)
                                  }
                                  disabled={resources.gold < builtPen.nextUpgradeCost}
                                  className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                                >
                                  <ArrowUpCircle className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    Lên Cấp {builtPen.level + 1} ({builtPen.nextUpgradeCost}V)
                                  </span>
                                </button>
                              ) : (
                                <div className="px-2.5 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-400/35 text-center text-emerald-300 font-semibold">
                                  Đã đạt Cấp 4 (20 con)
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  engineRef.current?.buyAnimal(
                                    builtPen.type,
                                    'barn',
                                    1,
                                    builtPen.id,
                                  )
                                }
                                disabled={
                                  builtPen.animalCount >= builtPen.maxAnimals ||
                                  resources.gold < LIVESTOCK_CONFIG[builtPen.type].animalPrice
                                }
                                className="px-2.5 py-1.5 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                              >
                                +1 {builtPen.type === 'chicken_coop' ? 'Gà (40V)' : 'Bò (120V)'}
                              </button>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <button
                                type="button"
                                onClick={() => {
                                  setFocusedLivestockLotId(lot.id);
                                  openShopModal('livestock_lot');
                                }}
                                className="text-sky-300 hover:underline cursor-pointer"
                              >
                                Quản lý chi tiết chuồng
                              </button>
                              {lot.status === 'rented' && (
                                <button
                                  type="button"
                                  onClick={() => engineRef.current?.releaseLivestockLot(lot.id)}
                                  className="text-rose-300 hover:underline cursor-pointer"
                                >
                                  Trả lô thuê
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
              );
            })()}

            {landModalTab === 'fish' && (() => {
              const maxPonds = resources.maxPondsForLevel;
              const unlockedPonds = resources.unlockedFishLotCount;
              const nextPondOrder = Math.max(maxPonds, unlockedPonds) + 1;
              const nextPondLevel = Math.min(
                MAX_FARM_LEVEL,
                nextPondOrder + FISH_POND_REQUIRED_LEVEL - 1,
              );
              const pondCapReached =
                resources.farmLevel < FISH_POND_REQUIRED_LEVEL || unlockedPonds >= maxPonds;
              const pondProgressHint =
                resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                  ? `Đạt Level ${FISH_POND_REQUIRED_LEVEL} để mở ao thứ 1`
                  : nextPondOrder <= TOTAL_FISH_POND_LOTS
                    ? `Đạt Level ${nextPondLevel} để mở ao thứ ${nextPondOrder}`
                    : 'Đã mở tối đa 10/10 ao cá';

              return (
              <>
                <div className="p-2.5 rounded-lg bg-[#142329] border border-cyan-400/35 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
                      {resources.farmLevel < FISH_POND_REQUIRED_LEVEL && (
                        <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      )}
                      <span>
                        Ao cá đã mở: <span className="font-mono-num text-white">{unlockedPonds} / {maxPonds}</span>
                      </span>
                    </span>
                    <span className="text-[10px] font-semibold text-cyan-200/90 text-right">
                      {pondProgressHint}
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Mở khóa từ <strong>Lv.{FISH_POND_REQUIRED_LEVEL} (1 ao)</strong>, mỗi{' '}
                    <strong>+1 Level</strong> mở thêm <strong className="text-cyan-300">+1 ao cá</strong>{' '}
                    (tối đa 10 ao ở Lv.15). Nâng cấp ao tối đa Lv.5 (30 con) và xuất đường thủy bằng Tàu Chở Cá!
                  </p>
                </div>

                <div className="space-y-2.5 max-h-[54vh] overflow-y-auto pr-1">
                  {fishPondsList.map((pond) => {
                    const isFocused = pond.id === focusedFishPondId;
                    const lotLockedByCap = pond.progressionLocked || pondCapReached;
                    return (
                      <div
                        key={pond.id}
                        onClick={() => setFocusedFishPondId(pond.id)}
                        className={`p-3 rounded-lg border space-y-2 transition-colors ${
                          isFocused
                            ? 'bg-[#17282e] border-cyan-400/60'
                            : 'bg-[#202c24] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-white">
                              {pond.label}{' '}
                              {pond.isDug && (
                                <span className="text-[11px] text-cyan-300 font-mono-num">
                                  · Lv.{pond.level}/{FISH_POND_MAX_LEVEL} ({pond.maxFish} con)
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-cyan-200">{pond.statusText}</div>
                            <div className="text-[10px] text-amber-200/80">
                              Thuê {pond.currentRentDaily}V/ngày · Mua {pond.currentBuyPrice.toLocaleString('vi-VN')}V
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-300">
                            {pond.status === 'owned'
                              ? 'Sở hữu'
                              : pond.status === 'rented'
                                ? `Thuê ${getLotRentFee(pond.currentRentDaily)}V/ng`
                                : lotLockedByCap
                                  ? resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                                    ? `Mở ở Lv.${FISH_POND_REQUIRED_LEVEL}`
                                    : `Đạt hạn mức Lv.${resources.farmLevel}`
                                  : 'Chưa mở'}
                          </span>
                        </div>

                        {pond.status === 'locked' && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => engineRef.current?.rentFishPondLot(pond.id)}
                              disabled={
                                lotLockedByCap ||
                                resources.gold < getLotRentFee(pond.currentRentDaily)
                              }
                              className="px-2.5 py-1.5 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed"
                            >
                              {lotLockedByCap
                                ? `Cần Lv.${nextPondLevel}`
                                : `Thuê (${getLotRentFee(pond.currentRentDaily)}V/ng)`}
                            </button>
                            <button
                              type="button"
                              onClick={() => engineRef.current?.buyFishPondLot(pond.id)}
                              disabled={lotLockedByCap || resources.gold < pond.currentBuyPrice}
                              className="px-2.5 py-1.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed"
                            >
                              {lotLockedByCap
                                ? `Cần Lv.${nextPondLevel}`
                                : `Mua (${pond.currentBuyPrice.toLocaleString('vi-VN')}V)`}
                            </button>
                          </div>
                        )}

                        {pond.status !== 'locked' && !pond.isDug && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => engineRef.current?.digFishPond(pond.id)}
                              disabled={resources.gold < FISH_POND_DIG_COST}
                              className="px-2.5 py-1.5 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                            >
                              Đào Ao Cá ({FISH_POND_DIG_COST}V)
                            </button>
                            {pond.status === 'rented' && (
                              <button
                                type="button"
                                onClick={() => engineRef.current?.releaseFishPondLot(pond.id)}
                                className="px-2.5 py-1.5 rounded-lg font-semibold bg-rose-700/85 hover:bg-rose-600 text-white cursor-pointer"
                              >
                                Trả lô thuê
                              </button>
                            )}
                          </div>
                        )}

                        {pond.isDug && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setFocusedFishPondId(pond.id);
                                openShopModal('fish_pond');
                              }}
                              className="flex-1 px-3 py-1.5 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer"
                            >
                              Thả giống & Chăm Ao Cá
                            </button>
                            {pond.status === 'rented' && (
                              <button
                                type="button"
                                onClick={() => engineRef.current?.releaseFishPondLot(pond.id)}
                                className="px-2.5 py-1.5 rounded-lg font-semibold bg-rose-700/85 hover:bg-rose-600 text-white cursor-pointer"
                              >
                                Trả đất
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Dedicated West Livestock Lot Modal */}
      {activeShop === 'livestock_lot' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[420px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-amber-400/40 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Hammer className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">Lô Chăn Nuôi Khu Tây</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {(() => {
            const lot =
              livestockLotsList.find((l) => l.id === focusedLivestockLotId) ??
              livestockLotsList[0] ??
              null;
            if (!lot) return null;
            const builtPen = lot.penId
              ? inspector.pens.find((p) => p.id === lot.penId) ?? null
              : null;
            const maxPens = resources.maxPensForLevel;
            const unlockedPens = resources.unlockedLivestockLotCount;
            const nextPenOrder = Math.max(maxPens, unlockedPens) + 1;
            const nextPenLevel = Math.min(MAX_FARM_LEVEL, nextPenOrder + 1);
            const penCapReached = resources.farmLevel < 2 || unlockedPens >= maxPens;

            return (
              <div className="mt-3 space-y-3 text-xs">
                <div className="px-2.5 py-1.5 rounded-lg bg-[#251f15] border border-amber-400/30 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-amber-300">
                    Chuồng nuôi đã mở: <span className="font-mono-num text-white">{unlockedPens} / {maxPens}</span>
                  </span>
                  <span className="text-[10px] text-amber-200/90">
                    {resources.farmLevel < 2
                      ? 'Đạt Level 2 để mở chuồng thứ 1'
                      : nextPenOrder <= TOTAL_LIVESTOCK_LOTS
                        ? `Đạt Level ${nextPenLevel} mở chuồng #${nextPenOrder}`
                        : 'Đã tối đa 10/10 chuồng'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {livestockLotsList.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFocusedLivestockLotId(item.id)}
                      className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                        item.id === lot.id
                          ? 'bg-amber-700 border-amber-400 text-white'
                          : 'bg-[#202c24] border-white/10 text-slate-300'
                      }`}
                    >
                      Lô #{idx + 1}
                    </button>
                  ))}
                </div>

                <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{lot.label}</span>
                    <span className="font-semibold text-amber-300">
                      {lot.status === 'owned'
                        ? 'Sở hữu vĩnh viễn'
                        : lot.status === 'rented'
                          ? `Đang thuê (${getLotRentFee(lot.currentRentDaily)}V/ng)`
                          : penCapReached
                            ? `Cần Level ${nextPenLevel}`
                            : 'Chưa mở khóa'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    {builtPen
                      ? `${builtPen.label} · Cấp ${builtPen.level}/${MAX_PEN_LEVEL} · ${builtPen.animalCount}/${builtPen.maxAnimals} con`
                      : `Thuê (${lot.currentRentDaily}V/ngày) hoặc Mua (${lot.currentBuyPrice.toLocaleString('vi-VN')}V) để tự do xây Chuồng Gà hoặc Chuồng Bò.`}
                  </p>
                </div>

                {lot.status === 'locked' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.rentLivestockLot(lot.id)}
                      disabled={penCapReached || resources.gold < getLotRentFee(lot.currentRentDaily)}
                      className="px-3 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed"
                    >
                      {penCapReached
                        ? `🔒 Cần Level ${nextPenLevel}`
                        : `Thuê lô (${getLotRentFee(lot.currentRentDaily)}V/ngày)`}
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.buyLivestockLot(lot.id)}
                      disabled={penCapReached || resources.gold < lot.currentBuyPrice}
                      className="px-3 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed"
                    >
                      {penCapReached
                        ? `🔒 Cần Level ${nextPenLevel}`
                        : `Mua đứt (${lot.currentBuyPrice.toLocaleString('vi-VN')}V)`}
                    </button>
                  </div>
                )}

                {lot.status !== 'locked' && !builtPen && (
                  <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2.5">
                    <div className="font-semibold text-amber-200">Chọn Công Trình Xây Dựng</div>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.buildPenOnLivestockLot(lot.id, 'chicken_coop')
                        }
                        disabled={
                          resources.farmLevel < PEN_REQUIRED_FARM_LEVEL.chicken_coop ||
                          resources.gold < PEN_BUILD_COST.chicken_coop
                        }
                        className="w-full px-3 py-2.5 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer text-left flex items-center justify-between"
                      >
                        <span>
                          {resources.farmLevel < PEN_REQUIRED_FARM_LEVEL.chicken_coop
                            ? '🔒 Xây Chuồng Gà (Mở ở Lv.2)'
                            : 'Xây Chuồng Gà (Lv.1 · 5 con)'}
                        </span>
                        <span className="font-mono-num">{PEN_BUILD_COST.chicken_coop}V</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.buildPenOnLivestockLot(lot.id, 'cow_barn')
                        }
                        disabled={
                          resources.farmLevel < PEN_REQUIRED_FARM_LEVEL.cow_barn ||
                          resources.gold < PEN_BUILD_COST.cow_barn
                        }
                        className="w-full px-3 py-2.5 rounded-lg font-semibold bg-orange-700 hover:bg-orange-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer text-left flex items-center justify-between"
                      >
                        <span>
                          {resources.farmLevel < PEN_REQUIRED_FARM_LEVEL.cow_barn
                            ? '🔒 Xây Chuồng Bò (Mở ở Lv.3)'
                            : 'Xây Chuồng Bò (Lv.1 · 5 con)'}
                        </span>
                        <span className="font-mono-num">{PEN_BUILD_COST.cow_barn}V</span>
                      </button>
                    </div>
                  </div>
                )}

                {builtPen && (
                  <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">
                        {builtPen.label} · Cấp {builtPen.level}/{MAX_PEN_LEVEL}
                      </span>
                      <span className="font-mono-num text-amber-300 font-bold">
                        {builtPen.animalCount}/{builtPen.maxAnimals} con
                      </span>
                    </div>
                    <div className="text-[11px] text-sky-200">{builtPen.statusText}</div>

                    {builtPen.nextUpgradeCost !== null ? (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.upgradeLivestockPen(builtPen.id)}
                        disabled={resources.gold < builtPen.nextUpgradeCost}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        <ArrowUpCircle className="w-4 h-4" />
                        <span>
                          Nâng cấp lên Cấp {builtPen.level + 1} (Sức chứa{' '}
                          {PEN_UPGRADE_CONFIG[(builtPen.level + 1) as PenLevel].maxAnimals} con ·{' '}
                          {builtPen.nextUpgradeCost}V)
                        </span>
                      </button>
                    ) : (
                      <div className="px-3 py-2 rounded-lg bg-emerald-950/60 border border-emerald-400/35 text-center text-emerald-300 font-semibold">
                        Chuồng đã đạt Cấp 4 tối đa (Sức chứa 20 con)
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.buyAnimal(builtPen.type, 'barn', 1, builtPen.id)
                        }
                        disabled={
                          builtPen.animalCount >= builtPen.maxAnimals ||
                          resources.gold < LIVESTOCK_CONFIG[builtPen.type].animalPrice
                        }
                        className="px-3 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        +1 {builtPen.type === 'chicken_coop' ? 'Gà (40V)' : 'Bò (120V)'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.buyAnimal(builtPen.type, 'barn', 5, builtPen.id)
                        }
                        disabled={
                          builtPen.animalCount >= builtPen.maxAnimals ||
                          resources.gold < LIVESTOCK_CONFIG[builtPen.type].animalPrice
                        }
                        className="px-3 py-2 rounded-lg font-semibold bg-orange-700 hover:bg-orange-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        +5 {builtPen.type === 'chicken_coop' ? 'Gà' : 'Bò'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAssignPenId(builtPen.id);
                        openAssignModal('pen');
                      }}
                      className="w-full px-3 py-2 rounded-lg font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                    >
                      Phân công Nông dân chăm chuồng
                    </button>
                  </div>
                )}

                {lot.status === 'rented' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.buyLivestockLot(lot.id)}
                      disabled={resources.gold < lot.currentBuyPrice}
                      className="px-3 py-1.5 rounded-lg font-semibold bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 text-white cursor-pointer"
                    >
                      Mua đứt ({lot.currentBuyPrice.toLocaleString('vi-VN')}V)
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.releaseLivestockLot(lot.id)}
                      className="px-3 py-1.5 rounded-lg font-semibold bg-rose-700 hover:bg-rose-600 text-white cursor-pointer"
                    >
                      Trả lô thuê
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Dedicated South Aquaculture Fish Pond Modal (Lv.6+) */}
      {activeShop === 'fish_pond' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[440px] max-w-[94vw] rounded-xl bg-[#132024]/96 border border-cyan-400/40 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Fish className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">
                Ao Nuôi Cá Thủy Sản Phía Nam (Lv.{FISH_POND_REQUIRED_LEVEL}+)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {(() => {
            const pond =
              fishPondsList.find((p) => p.id === focusedFishPondId) ?? fishPondsList[0] ?? null;
            if (!pond) return null;
            const maxPonds = resources.maxPondsForLevel;
            const unlockedPonds = resources.unlockedFishLotCount;
            const nextPondOrder = Math.max(maxPonds, unlockedPonds) + 1;
            const nextPondLevel = Math.min(
              MAX_FARM_LEVEL,
              nextPondOrder + FISH_POND_REQUIRED_LEVEL - 1,
            );
            const pondCapReached =
              pond.progressionLocked ||
              resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
              unlockedPonds >= maxPonds;

            return (
              <div className="mt-3 space-y-3 text-xs">
                <div className="px-2.5 py-1.5 rounded-lg bg-[#142329] border border-cyan-400/30 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-cyan-300">
                    Ao cá đã mở: <span className="font-mono-num text-white">{unlockedPonds} / {maxPonds}</span>
                  </span>
                  <span className="text-[10px] text-cyan-200/90">
                    {resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                      ? `Đạt Level ${FISH_POND_REQUIRED_LEVEL} mở ao thứ 1`
                      : nextPondOrder <= TOTAL_FISH_POND_LOTS
                        ? `Đạt Level ${nextPondLevel} mở ao thứ ${nextPondOrder}`
                        : 'Đã tối đa 10/10 ao cá'}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {fishPondsList.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFocusedFishPondId(item.id)}
                      className={`px-2 py-1.5 rounded-lg border font-semibold cursor-pointer text-center ${
                        item.id === pond.id
                          ? 'bg-cyan-700 border-cyan-400 text-white'
                          : 'bg-[#1a2b30] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="text-[11px]">Ao #{idx + 1}</div>
                      <div className="text-[10px] font-mono-num text-cyan-200/90">
                        {item.isDug ? `Lv.${item.level}` : item.status === 'locked' ? 'Khóa' : 'Đào'}
                      </div>
                    </button>
                  ))}
                </div>

                {/* River Boat & Mature Pond Stock Quick Bar */}
                <div className="p-2.5 rounded-lg bg-[#142329] border border-cyan-400/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-cyan-200 truncate">
                        Tàu Chở Cá · {fishBoat?.statusText ?? resources.fishBoatStatus}
                      </div>
                      <div className="text-[11px] text-slate-300 font-mono-num">
                        Cá chín tại ao: {resources.maturePondFishCount.pangasius} Tra ·{' '}
                        {resources.maturePondFishCount.carp} Chép | Trên tàu:{' '}
                        {fishBoat?.totalCargo ?? 0}/{fishBoat?.capacity ?? 80}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={
                          resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                          (fishBoat !== null && fishBoat.state !== 'MOORED')
                        }
                        onClick={() => engineRef.current?.dispatchFishBoatManual()}
                        className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        Xuất Tàu
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.focusFishBoat()}
                        className="px-2 py-1 rounded bg-[#1d323b] hover:bg-[#26414d] border border-white/10 text-[11px] font-semibold text-cyan-100 cursor-pointer"
                      >
                        Tới Tàu
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-400/15 pt-2">
                    <span className="text-[10px] text-slate-400">
                      {fishBoat?.isOwned
                        ? 'Tàu sở hữu'
                        : fishBoat?.isRented
                          ? 'Tàu đang thuê · miễn phí ngày mở khóa Lv.6'
                          : 'Chưa có tàu'}
                    </span>
                    <div className="flex gap-1.5">
                      {!fishBoat?.isAvailable ? (
                        <>
                          <button
                            type="button"
                            onClick={() => engineRef.current?.acquireFishBoat('rent')}
                            disabled={
                              resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                              resources.gold < fishBoatRentFee
                            }
                            className="px-2 py-1 rounded bg-cyan-800 hover:bg-cyan-700 disabled:bg-slate-700 disabled:text-slate-400 text-[10px] font-semibold text-white cursor-pointer"
                          >
                            Thuê ({fishBoatRentFee}V/ngày)
                          </button>
                          <button
                            type="button"
                            onClick={() => engineRef.current?.acquireFishBoat('buy')}
                            disabled={
                              resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                              resources.gold < FISH_BOAT_BUY_PRICE
                            }
                            className="px-2 py-1 rounded bg-blue-700 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-400 text-[10px] font-semibold text-white cursor-pointer"
                          >
                            Mua ({FISH_BOAT_BUY_PRICE}V)
                          </button>
                        </>
                      ) : fishBoat?.isRented ? (
                        <button
                          type="button"
                          onClick={() => engineRef.current?.returnRentedFishBoat()}
                          disabled={fishBoat.state !== 'MOORED' || fishBoat.totalCargo > 0}
                          className="px-2 py-1 rounded bg-rose-800 hover:bg-rose-700 disabled:bg-slate-700 disabled:text-slate-400 text-[10px] font-semibold text-white cursor-pointer"
                        >
                          Trả tàu thuê
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>

                {pond.progressionLocked && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-950/60 border border-amber-400/45 text-amber-200">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                    <div>
                      <div className="font-semibold">
                        Mở khóa ở Trang trại Lv.{FISH_POND_REQUIRED_LEVEL}
                      </div>
                      <div className="text-[11px] text-amber-100/80 mt-0.5">
                        Hiện tại: Lv.{resources.farmLevel}. Nuôi Cá Tra & Cá Chép cho ăn bằng Cám,
                        thu hoạch xuất đường thủy tới Nhà Máy Thủy Sản (+12 EXP/con cá)!
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-lg bg-[#1a2b30] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {pond.label}{' '}
                      {pond.isDug && (
                        <span className="text-cyan-300 font-mono-num">
                          · Lv.{pond.level}/{FISH_POND_MAX_LEVEL}
                        </span>
                      )}
                    </span>
                    <span className="font-semibold text-cyan-300">
                      {pond.status === 'owned'
                        ? 'Sở hữu vĩnh viễn'
                        : pond.status === 'rented'
                          ? `Đang thuê (${getLotRentFee(pond.currentRentDaily)}V/ng)`
                          : 'Chưa mở đất'}
                    </span>
                  </div>
                  <div className="text-[11px] text-cyan-200">{pond.statusText}</div>
                  {!pond.isDug && (
                    <div className="text-[11px] text-slate-300">
                      Thuê {pond.currentRentDaily}V/ngày · Mua đứt{' '}
                      {pond.currentBuyPrice.toLocaleString('vi-VN')}V
                    </div>
                  )}
                  {pond.isDug && (
                    <>
                      {pond.nextUpgradeCost !== null ? (
                        <button
                          type="button"
                          onClick={() => engineRef.current?.upgradeFishPond(pond.id)}
                          disabled={resources.gold < pond.nextUpgradeCost}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Nâng cấp Ao Lv.{pond.level + 1} (Tối đa{' '}
                            {FISH_POND_UPGRADE_CONFIG[(pond.level + 1) as FishPondLevel].maxFish} con ·{' '}
                            {pond.nextUpgradeCost}V)
                          </span>
                        </button>
                      ) : (
                        <div className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-400/35 text-center text-emerald-300 font-semibold">
                          Ao đã đạt Cấp 5 tối đa (30 con/ao)
                        </div>
                      )}
                      <div className="grid grid-cols-4 gap-1 text-[10px] pt-0.5">
                        {[
                          { key: 'needs_clean', label: '1. Vệ sinh ao' },
                          { key: 'ready_to_stock', label: '2. Thả giống' },
                          {
                            key: 'growing',
                            label: `3. Cho ăn ${pond.feedCount}/${pond.maxFeedings ?? MAX_FISH_FEEDINGS}`,
                          },
                          { key: 'ready_to_harvest', label: '4. Cá chín/Thu' },
                        ].map((step) => {
                          const isActive =
                            pond.pondStage === step.key ||
                            (step.key === 'ready_to_stock' &&
                              pond.pondStage === 'waiting_for_stock');
                          return (
                            <div
                              key={step.key}
                              className={`px-1.5 py-1 rounded text-center font-semibold border ${
                                isActive
                                  ? 'bg-cyan-700/80 border-cyan-300 text-white'
                                  : 'bg-[#132024] border-white/10 text-slate-400'
                              }`}
                            >
                              {step.label}
                            </div>
                          );
                        })}
                      </div>
                      {pond.waterDirty && (
                        <button
                          type="button"
                          onClick={() => engineRef.current?.cleanFishPondManual(pond.id)}
                          className="w-full px-3 py-1.5 rounded-lg font-semibold bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
                        >
                          Vệ sinh ao ngay (Làm sạch & khử bùn)
                        </button>
                      )}
                      <div className="text-[11px] text-slate-300 space-y-1">
                        <div>
                          Cám cá:{' '}
                          <strong className="text-cyan-300">{resources.fishFeedBags} bao</strong> · Cá
                          chuyên biệt (1.5x):{' '}
                          <strong className="text-sky-300">{resources.specialFishFeedBags} bao</strong>
                        </div>
                        <div>
                          Thuốc chữa bệnh cá trong Nhà Kho Thủy Sản:{' '}
                          <strong className="text-rose-300">
                            {resources.fishMedicineBottles} lọ
                          </strong>
                        </div>
                        {pond.hasDisease && (
                          <div className="text-rose-300 font-semibold">
                            Cảnh báo: ao đang có dịch bệnh; Quản lý Vùng nuôi cá đang được điều động xử lý.
                          </div>
                        )}
                        <div>
                          Cá giống Kho:{' '}
                          <strong className="text-sky-300">{resources.pangasiusFryStored} Tra</strong> /{' '}
                          <strong className="text-orange-300">{resources.carpFryStored} Chép</strong>
                        </div>
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span>
                            Cá thành phẩm Kho:{' '}
                            <strong className="text-sky-300">{resources.pangasiusStored} Tra</strong> ·{' '}
                            <strong className="text-orange-300">{resources.carpStored} Chép</strong>
                          </span>
                          {pond.specialFeedActive && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-800/80 border border-sky-400/50 text-[10px] font-semibold text-sky-100">
                              Đang tăng tốc 1.5x
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Cá trưởng thành giữ nguyên tại ao (không tự đẩy vào Kho nếu chưa cần). Tỷ lệ sống thu hoạch: <strong>80%–90%</strong>.
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {pond.status === 'locked' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.rentFishPondLot(pond.id)}
                      disabled={
                        pondCapReached ||
                        resources.gold < getLotRentFee(pond.currentRentDaily)
                      }
                      className="px-3 py-2 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed"
                    >
                      {pondCapReached
                        ? `🔒 Cần Level ${nextPondLevel}`
                        : `Thuê lô (${getLotRentFee(pond.currentRentDaily)}V/ngày)`}
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.buyFishPondLot(pond.id)}
                      disabled={pondCapReached || resources.gold < pond.currentBuyPrice}
                      className="px-3 py-2 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed"
                    >
                      {pondCapReached
                        ? `🔒 Cần Level ${nextPondLevel}`
                        : `Mua đứt (${pond.currentBuyPrice.toLocaleString('vi-VN')}V)`}
                    </button>
                  </div>
                )}

                {pond.status !== 'locked' && !pond.isDug && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.digFishPond(pond.id)}
                    disabled={resources.gold < FISH_POND_DIG_COST}
                    className="w-full px-4 py-2.5 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                  >
                    Đào Ao Nuôi Cá ({FISH_POND_DIG_COST} Vàng)
                  </button>
                )}

                {pond.isDug && (
                  <div className="space-y-2.5">
                    <div className="p-3 rounded-lg bg-[#1a2b30] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">Chọn Loài Cá Nuôi</span>
                        <span className="font-mono-num text-cyan-300">
                          {pond.fishCount}/{pond.maxFish} con
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {(['pangasius', 'carp'] as FishSpecies[]).map((sp) => {
                          const cfg = FISH_CONFIG[sp];
                          const active = pond.species === sp;
                          return (
                            <button
                              key={sp}
                              type="button"
                              onClick={() => engineRef.current?.changeFishPondSpecies(pond.id, sp)}
                              disabled={
                                pond.pondStage === 'waiting_for_stock' ||
                                (pond.fishCount > 0 && !active)
                              }
                              className={`p-2 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                                active
                                  ? 'bg-cyan-800/70 border-cyan-400 text-white'
                                  : 'bg-[#132024] border-white/10 text-slate-300 hover:border-white/30'
                              }`}
                            >
                              <div className="font-semibold">{cfg.label}</div>
                              <div className="text-[10px] text-amber-300 font-mono-num">
                                Giống {cfg.fryCost}V · Siêu Thị {cfg.supermarketPrice}V
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {(() => {
                        const storedFry =
                          pond.species === 'pangasius'
                            ? resources.pangasiusFryStored
                            : resources.carpFryStored;
                        const fryCost = FISH_CONFIG[pond.species].fryCost;
                        const canAdd =
                          pond.pondStage !== 'waiting_for_stock' &&
                          pond.fishCount < pond.maxFish &&
                          (storedFry > 0 || resources.gold >= fryCost);
                        return (
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => engineRef.current?.buyFishFry(pond.id, pond.species, 1)}
                              disabled={!canAdd}
                              className="px-3 py-2 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                            >
                              +1 {FISH_CONFIG[pond.species].label} ({storedFry > 0 ? 'Kho 0V' : `${fryCost}V`})
                            </button>
                            <button
                              type="button"
                              onClick={() => engineRef.current?.buyFishFry(pond.id, pond.species, 5)}
                              disabled={!canAdd}
                              className="px-3 py-2 rounded-lg font-semibold bg-teal-600 hover:bg-teal-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                            >
                              +5 Cá giống {storedFry >= 5 ? '(Kho 0V)' : ''}
                            </button>
                          </div>
                        );
                      })()}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAssignPondId(pond.id);
                        openAssignModal('fish');
                      }}
                      className="w-full px-4 py-2 rounded-lg font-semibold bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                    >
                      {pond.assignedFarmerName
                        ? `Đang phân công: ${pond.assignedFarmerName} (Đổi)`
                        : 'Phân công Nông dân cho ăn & thu hoạch'}
                    </button>
                  </div>
                )}

                {pond.status === 'rented' && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.buyFishPondLot(pond.id)}
                      disabled={resources.gold < pond.currentBuyPrice}
                      className="px-3 py-1.5 rounded-lg font-semibold bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 text-white cursor-pointer"
                    >
                      Mua đứt ({pond.currentBuyPrice.toLocaleString('vi-VN')}V)
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.releaseFishPondLot(pond.id)}
                      className="px-3 py-1.5 rounded-lg font-semibold bg-rose-700 hover:bg-rose-600 text-white cursor-pointer"
                    >
                      Trả lô thuê
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Transport Company Modal (Công ty Vận Tải — Thuê / Mua 20x & Quản lý đội xe) */}
      {activeShop === 'transport_company' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[440px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-blue-400/40 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">Công ty Vận Tải & Logistics</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3 text-xs">
            {resources.farmLevel < 4 && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-950/60 border border-amber-400/45 text-amber-200">
                <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <div>
                  <div className="font-semibold">
                    Công ty Vận Tải mở khóa ở Trang trại Lv.4 — Công nghiệp hóa (800 EXP)
                  </div>
                  <div className="text-[11px] text-amber-100/80 mt-0.5">
                    Hiện tại: Lv.{resources.farmLevel} ({resources.farmXp}/800 EXP). Xuất kho nông
                    sản & thành phẩm vào Nhà Kho để đạt Lv.4!
                  </div>
                </div>
              </div>
            )}

            {resources.salesLogisticsAlert && (
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-950/60 border border-amber-400/50 text-amber-100">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <div className="text-[11px] leading-snug">
                  <div className="font-semibold text-amber-200">Cảnh báo điều phối đội xe</div>
                  <div>{resources.salesLogisticsAlert}</div>
                </div>
              </div>
            )}

            <div className="p-3 rounded-lg bg-[#1d2834]/80 border border-blue-400/30 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-blue-200">
                    Đội Xe Tải Vận Chuyển 4 Phân Khúc (Mua đứt = 20x Thuê ngày)
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Chỉ chạy trên tuyến đường nhựa 2 làn · Mỗi xe cần 1 Tài xế điều khiển
                  </div>
                </div>
                <span className="font-mono-num text-amber-300 font-semibold shrink-0">
                  Tổng: {resources.truckCount} xe
                </span>
              </div>

              <div className="space-y-2">
                {TRUCK_TIER_ORDER.map((tier: TruckTier) => {
                  const cfg = TRUCK_TIER_CONFIG[tier];
                  const tierRent = afterAccountantDiscount(Math.round(cfg.rentDaily * ecoRentMult));
                  const tierBuy = cfg.buyPrice;
                  const ownedCount =
                    tier === 'light'
                      ? resources.truckLightCount
                      : tier === 'medium'
                        ? resources.truckMediumCount
                        : tier === 'heavy'
                          ? resources.truckHeavyCount
                          : resources.truckMegaCount;
                  return (
                    <div
                      key={tier}
                      className="p-2.5 rounded-lg bg-[#141d26] border border-white/10 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-3 h-3 rounded-sm border border-white/40 shrink-0"
                            style={{ backgroundColor: cfg.defaultPaint }}
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">
                              {cfg.label} ·{' '}
                              <span className="text-amber-300 font-mono-num">
                                Sức chứa {cfg.capacity} hàng
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{cfg.desc}</div>
                          </div>
                        </div>
                        <span className="font-mono-num text-[11px] text-cyan-300 font-semibold shrink-0">
                          Đang có: {ownedCount}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            engineRef.current?.acquireVehicle(
                              'truck',
                              'rent',
                              'transport_company',
                              tier,
                            )
                          }
                          disabled={resources.farmLevel < 4 || resources.gold < tierRent}
                          className="px-2.5 py-1.5 rounded-lg font-semibold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer font-mono-num"
                        >
                          {resources.farmLevel < 4 ? '🔒 Lv.4' : `Thuê (${tierRent}V/ngày)`}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            engineRef.current?.acquireVehicle(
                              'truck',
                              'buy',
                              'transport_company',
                              tier,
                            )
                          }
                          disabled={resources.farmLevel < 4 || resources.gold < tierBuy}
                          className="px-2.5 py-1.5 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer font-mono-num"
                        >
                          {resources.farmLevel < 4
                            ? '🔒 Lv.4'
                            : `Mua đứt (${tierBuy.toLocaleString('vi-VN')}V)`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-400">
                Mẹo AOE: Chọn <strong>Tài xế xe tải</strong> rồi chuột phải vào Xe Tải để lên cabin, hoặc bấm nút gọi tài xế bên dưới.
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#16272c] border border-cyan-400/30 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-cyan-200">Tàu / Ghe Chở Cá · Sức chứa 80 con</div>
                  <div className="text-[11px] text-slate-300">
                    {fishBoat?.isOwned
                      ? 'Tàu sở hữu'
                      : fishBoat?.isRented
                        ? 'Đang thuê · ngày đầu mở khóa Lv.6 được miễn phí'
                        : fishBoat?.statusText ?? 'Chưa có tàu'}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {!fishBoat?.isAvailable ? (
                    <>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.acquireFishBoat('rent')}
                        disabled={
                          resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                          resources.gold < fishBoatRentFee
                        }
                        className="px-2 py-1 rounded bg-cyan-800 hover:bg-cyan-700 disabled:bg-slate-700 disabled:text-slate-400 text-[10px] font-semibold text-white cursor-pointer"
                      >
                        Thuê {fishBoatRentFee}V/ngày
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.acquireFishBoat('buy')}
                        disabled={
                          resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                          resources.gold < FISH_BOAT_BUY_PRICE
                        }
                        className="px-2 py-1 rounded bg-blue-700 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-400 text-[10px] font-semibold text-white cursor-pointer"
                      >
                        Mua 2.000V
                      </button>
                    </>
                  ) : fishBoat?.isRented ? (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.returnRentedFishBoat()}
                      disabled={fishBoat.state !== 'MOORED' || fishBoat.totalCargo > 0}
                      className="px-2 py-1 rounded bg-rose-800 hover:bg-rose-700 disabled:bg-slate-700 disabled:text-slate-400 text-[10px] font-semibold text-white cursor-pointer"
                    >
                      Trả tàu thuê
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            {trucksList.length === 0 ? (
              <div className="p-4 rounded-lg bg-[#202c24] border border-white/10 text-center text-slate-300">
                Chưa có Xe Tải nào. Hãy thuê (từ 60V/ngày) hoặc mua đứt (từ 1.200V) để bắt đầu giao hàng sỉ tới Siêu Thị hoặc Nhà Máy Thủy Sản.
              </div>
            ) : (
              <div className="space-y-2.5">
                {trucksList.map((truck, idx) => (
                  <div
                    key={truck.id}
                    className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-white/40 shrink-0"
                          style={{ backgroundColor: truck.paintColor ?? '#2563eb' }}
                        />
                        <span className="font-semibold text-white truncate">
                          {truck.name} #{idx + 1}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                            truck.isRented
                              ? 'bg-amber-900/70 text-amber-200 border border-amber-400/40'
                              : 'bg-emerald-900/70 text-emerald-200 border border-emerald-400/40'
                          }`}
                        >
                          {truck.isRented ? `Đang thuê · ${truck.dailyRent}V/ng` : 'Sở hữu'}
                        </span>
                      </div>
                      <span className="font-mono-num text-amber-300 font-semibold shrink-0">
                        {truck.totalCargo ?? 0}/{truck.capacity} hàng · Làn {(truck.assignedLane ?? 0) + 1}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className={truck.driverName ? 'text-emerald-300' : 'text-amber-300'}>
                        {truck.driverName ? `Tài xế: ${truck.driverName}` : 'Chưa có Tài xế trong cabin'}
                        {' · '}
                        <span className={truck.pendingReturnAfterTrip ? 'text-rose-300 font-semibold' : 'text-cyan-300'}>
                          {formatTruckStateLabel(truck)}
                        </span>
                        {truck.assignedContractId ? ' · Đang chạy hợp đồng' : ''}
                      </span>
                      {!truck.driverId && (
                        <button
                          type="button"
                          onClick={() => engineRef.current?.boardIdleDriverOnTruck(truck.id)}
                          className="px-2 py-1 rounded bg-sky-700 hover:bg-sky-600 text-white font-semibold cursor-pointer"
                        >
                          Gọi Tài xế lên xe
                        </button>
                      )}
                    </div>

                    {!truck.isRented && (
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                        <span className="flex items-center gap-1 text-[11px] text-slate-300">
                          <Palette className="w-3 h-3 text-sky-300" />
                          <span>Sơn cabin:</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          {TRUCK_PAINT_PALETTE.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              title={c.name}
                              onClick={() => engineRef.current?.repaintTruck(truck.id, c.hex)}
                              className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                                truck.paintColor === c.hex ? 'border-white scale-110' : 'border-white/25'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.driveTruckToTarget(truck.id, 'loading_bay')}
                        disabled={!truck.driverId || truck.impounded}
                        className="px-2.5 py-1.5 rounded bg-amber-700 hover:bg-amber-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                      >
                        Lái tới Bãi Bốc Hàng
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.driveTruckToTarget(truck.id, 'supermarket')}
                        disabled={!truck.driverId || truck.impounded}
                        className="px-2.5 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                      >
                        Chở tới Siêu Thị (+30%)
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.driveTruckToTarget(
                            truck.id,
                            'vip_delivery',
                            false,
                            'seafood_plant',
                          )
                        }
                        disabled={
                          !truck.driverId ||
                          truck.impounded ||
                          resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                        }
                        className="px-2.5 py-1.5 rounded bg-cyan-700 hover:bg-cyan-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                      >
                        {resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                          ? `🔒 Thủy Sản (Lv.${FISH_POND_REQUIRED_LEVEL})`
                          : 'Chở tới Nhà Máy Thủy Sản'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          engineRef.current?.selectTruckById(truck.id);
                          openShopModal('truck_loading');
                        }}
                        className="px-2.5 py-1.5 rounded bg-sky-700 hover:bg-sky-600 text-white font-semibold cursor-pointer"
                      >
                        Mở Bảng Xếp Hàng
                      </button>
                      {truck.isRented ? (
                        <button
                          type="button"
                          onClick={() => engineRef.current?.returnRentedVehicle(truck.id)}
                          disabled={truck.impounded || truck.pendingReturnAfterTrip}
                          className="col-span-2 px-2.5 py-1.5 rounded bg-rose-700 hover:bg-rose-600 disabled:bg-slate-700 disabled:text-slate-300 text-white font-semibold cursor-pointer"
                        >
                          {truck.pendingReturnAfterTrip
                            ? 'Chờ trả sau chuyến (Tự động trả khi về kho)'
                            : 'Trả xe thuê'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => engineRef.current?.driveTruckToTarget(truck.id, 'park')}
                          disabled={!truck.driverId || truck.impounded}
                          className="col-span-2 px-2.5 py-1.5 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-100 font-semibold cursor-pointer"
                        >
                          Đậu về bãi xe
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Truck Cargo Loading Modal (Bảng Xếp Hàng Lên Xe Tải) */}
      {activeShop === 'truck_loading' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[490px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-amber-400/40 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">Bảng Xếp Hàng Lên Xe Tải</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!activeTruck ? (
            <div className="mt-3 p-4 rounded-lg bg-[#202c24] border border-white/10 text-xs space-y-2">
              <p className="text-slate-300">Chưa có Xe Tải nào trong đội xe.</p>
              <button
                type="button"
                onClick={() => {
                  openShopModal('transport_company');
                  engineRef.current?.focusTransport();
                }}
                className="w-full px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer"
              >
                Tới Công ty Vận Tải
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-3 text-xs">
              {trucksList.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {trucksList.map((t, i) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => engineRef.current?.selectTruckById(t.id)}
                      className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                        t.id === activeTruck.id
                          ? 'bg-amber-700/70 border-amber-400 text-white'
                          : 'bg-[#202c24] border-white/10 text-slate-300'
                      }`}
                    >
                      Xe #{i + 1} ({t.totalCargo ?? 0}/{t.capacity})
                    </button>
                  ))}
                </div>
              )}

              {/* Truck Status & Dispatch Controls */}
              <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap font-semibold text-white">
                      <span>{activeTruck.name}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          activeTruck.isRented
                            ? 'bg-amber-900/70 text-amber-200 border border-amber-400/40'
                            : 'bg-emerald-900/70 text-emerald-200 border border-emerald-400/40'
                        }`}
                      >
                        {activeTruck.isRented ? 'Đang thuê' : 'Sở hữu'}
                      </span>
                      <span
                        className={
                          activeTruck.pendingReturnAfterTrip
                            ? 'text-rose-300'
                            : activeTruck.atLoadingBay
                              ? 'text-emerald-300'
                              : activeTruck.atUnloadingZone
                                ? 'text-sky-300'
                                : activeTruck.atSeafoodPlant
                                  ? 'text-cyan-300'
                                  : 'text-amber-300'
                        }
                      >
                        · {formatTruckStateLabel(activeTruck)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {activeTruck.driverName
                        ? `Tài xế: ${activeTruck.driverName}`
                        : 'Chưa có Tài xế ngồi cabin'}
                    </div>
                  </div>
                  <div className="text-right font-mono-num">
                    <div className="font-bold text-amber-300">
                      {activeTruck.totalCargo ?? 0}/{activeTruck.capacity} trên thùng
                    </div>
                    {(activeTruck.pendingLoadTotal ?? 0) > 0 && (
                      <div className="text-[11px] text-sky-300">
                        +{activeTruck.pendingLoadTotal} đang bốc
                      </div>
                    )}
                  </div>
                </div>

                {!activeTruck.driverId && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.boardIdleDriverOnTruck(activeTruck.id)}
                    className="w-full px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold cursor-pointer"
                  >
                    Gọi Tài xế lên cabin Xe Tải
                  </button>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.driveTruckToTarget(activeTruck.id, 'loading_bay')
                    }
                    disabled={!activeTruck.driverId || activeTruck.impounded}
                    className="px-2 py-1.5 rounded bg-amber-700 hover:bg-amber-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                  >
                    Tới Bãi Bốc Hàng
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.driveTruckToTarget(activeTruck.id, 'supermarket')
                    }
                    disabled={!activeTruck.driverId || activeTruck.impounded}
                    className="px-2 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                  >
                    Chở tới Siêu Thị
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.driveTruckToTarget(
                        activeTruck.id,
                        'vip_delivery',
                        false,
                        'seafood_plant',
                      )
                    }
                    disabled={
                      !activeTruck.driverId ||
                      activeTruck.impounded ||
                      resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                    }
                    className="px-2 py-1.5 rounded bg-cyan-700 hover:bg-cyan-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                  >
                    Chở tới Thủy Sản
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.driveTruckToTarget(activeTruck.id, 'park')}
                    disabled={!activeTruck.driverId || activeTruck.impounded}
                    className="px-2 py-1.5 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-100 font-semibold cursor-pointer"
                  >
                    Đậu về bãi xe
                  </button>
                  {activeTruck.isRented && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.returnRentedVehicle(activeTruck.id)}
                      disabled={activeTruck.impounded || activeTruck.pendingReturnAfterTrip}
                      className="col-span-2 px-2 py-1.5 rounded bg-rose-700 hover:bg-rose-600 disabled:bg-slate-700 disabled:text-slate-300 text-white font-semibold cursor-pointer"
                    >
                      {activeTruck.pendingReturnAfterTrip
                        ? 'Chờ trả sau chuyến (Tự động trả khi về kho)'
                        : 'Trả xe thuê'}
                    </button>
                  )}
                </div>
              </div>

              {/* Current Cargo on Flatbed */}
              {(activeTruck.totalCargo ?? 0) > 0 && (
                <div className="p-2.5 rounded-lg bg-[#1c2820] border border-emerald-400/30 space-y-1.5">
                  <div className="font-semibold text-emerald-300">Kiện hàng đang xếp trên thùng xe</div>
                  <div className="flex flex-wrap gap-1.5">
                    {TRUCK_CARGO_ITEMS.map((item) => {
                      const q = activeTruck.truckCargo?.[item.key] ?? 0;
                      if (q <= 0) return null;
                      return (
                        <div
                          key={item.key}
                          className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#141d17] border border-white/10"
                        >
                          <span className="text-slate-100">
                            {item.label}: <strong className="text-amber-300">{q}</strong>
                          </span>
                          {activeTruck.atLoadingBay && (
                            <button
                              type="button"
                              onClick={() =>
                                engineRef.current?.unloadTruckItemToBarn(activeTruck.id, item.key, 1)
                              }
                              className="px-1.5 py-0.5 rounded bg-rose-800/80 hover:bg-rose-700 text-[10px] text-white cursor-pointer"
                              title="Dỡ 1 kiện về lại Nhà Kho"
                            >
                              -1
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active Loading Selector (Only when parked at Loading Bay) */}
              {!activeTruck.atLoadingBay ? (
                <div className="p-3 rounded-lg bg-[#251f14] border border-amber-400/35 space-y-2">
                  <p className="text-amber-200 leading-relaxed">
                    Hãy cho Tài xế lái Xe Tải vào <strong>Bến Bốc Hàng 3 Làn</strong> ngay trước
                    Nhà Kho Đỏ để <strong>Công nhân khuân vác</strong> bưng kiện hàng từ kho chất lên xe.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.driveTruckToTarget(activeTruck.id, 'loading_bay')
                    }
                    disabled={!activeTruck.driverId || activeTruck.impounded}
                    className="w-full px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                  >
                    Điều Xe Tải tới Bãi Bốc Hàng ngay
                  </button>
                </div>
              ) : (
                (() => {
                  const usedOnTruck =
                    (activeTruck.totalCargo ?? 0) + (activeTruck.pendingLoadTotal ?? 0);
                  const roomLeft = Math.max(0, activeTruck.capacity - usedOnTruck);
                  const draftTotal = TRUCK_CARGO_ITEMS.reduce(
                    (s, item) => s + (truckLoadDraft[item.key] ?? 0),
                    0,
                  );
                  const remainingDraftRoom = Math.max(0, roomLeft - draftTotal);

                  const setDraftQty = (key: TruckCargoKey, nextVal: number) => {
                    const stock = getBarnStockForTruckKey(key);
                    const otherSum = draftTotal - (truckLoadDraft[key] ?? 0);
                    const maxForKey = Math.min(stock, Math.max(0, roomLeft - otherSum));
                    const clamped = Math.max(0, Math.min(maxForKey, Math.floor(nextVal)));
                    setTruckLoadDraft((prev) => ({ ...prev, [key]: clamped }));
                  };

                  return (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="font-semibold text-amber-300">
                          Chọn hàng trong Kho để bốc lên xe
                        </span>
                        <span className="font-mono-num text-sky-300">
                          Chỗ trống: {remainingDraftRoom}/{activeTruck.capacity}
                        </span>
                      </div>

                      <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                        {TRUCK_CARGO_ITEMS.map((item) => {
                          const stock = getBarnStockForTruckKey(item.key);
                          const val = truckLoadDraft[item.key] ?? 0;
                          return (
                            <div
                              key={item.key}
                              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#202c24] border border-white/10"
                            >
                              <div className="min-w-0">
                                <div className="font-medium text-slate-100">
                                  {item.label}{' '}
                                  <span className="font-mono-num text-[11px] text-sky-300">
                                    (Kho: {stock})
                                  </span>
                                </div>
                                <div className="text-[10px] font-mono-num text-emerald-300">
                                  Giá Siêu Thị: {getDynPrice(item.supermarketPrice, item.key)}V/
                                  {item.unit} ({getDynamicMultiplier(item.key).toFixed(2)}x)
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setDraftQty(item.key, val - 1)}
                                  disabled={val <= 0}
                                  className="p-1.5 rounded bg-[#141d17] hover:bg-white/10 disabled:opacity-40 border border-white/10 text-white cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-7 text-center font-mono-num font-bold text-amber-300">
                                  {val}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setDraftQty(item.key, val + 1)}
                                  disabled={stock <= val || remainingDraftRoom <= 0}
                                  className="p-1.5 rounded bg-[#141d17] hover:bg-white/10 disabled:opacity-40 border border-white/10 text-white cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDraftQty(item.key, val + 5)}
                                  disabled={stock <= val || remainingDraftRoom <= 0}
                                  className="px-2 py-1 rounded bg-[#18241d] hover:bg-sky-700/60 disabled:opacity-40 border border-white/10 text-[11px] text-slate-200 cursor-pointer"
                                >
                                  +5
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={draftTotal <= 0}
                        onClick={() => {
                          if (engineRef.current?.confirmTruckLoadOrder(activeTruck.id, truckLoadDraft)) {
                            setTruckLoadDraft({
                              wheat: 0,
                              corn: 0,
                              carrot: 0,
                              tomato: 0,
                              potato: 0,
                              eggs: 0,
                              milk: 0,
                              flour: 0,
                              bread: 0,
                              cheese: 0,
                              pangasius: 0,
                              carp: 0,
                            });
                          }
                        }}
                        className="w-full px-4 py-2.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                      >
                        Xác nhận Bốc Hàng ({draftTotal} kiện — Công nhân khuân vác sẽ ra bưng lên xe)
                      </button>
                    </div>
                  );
                })()
              )}
            </div>
          )}
        </div>
      )}

      {/* Modern Supermarket Modal (Khu Siêu Thị Hiện Đại — Bán Sỉ +30% & Hợp Đồng B2B) */}
      {activeShop === 'supermarket' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[820px] max-w-[94vw] rounded-xl bg-[#18211b]/96 border border-emerald-400/40 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-white">
                Khu Siêu Thị Hiện Đại (Thu Mua Giá Sỉ +30% & Hợp Đồng B2B)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {resources.farmLevel < 4 && (
            <div className="mt-3 flex items-start gap-2 p-3 rounded-lg bg-amber-950/60 border border-amber-400/45 text-amber-200 text-xs">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <div>
                <div className="font-semibold">
                  Siêu Thị Hiện Đại mở khóa ở Trang trại Lv.4 — Công nghiệp hóa (800 EXP)
                </div>
                <div className="text-[11px] text-amber-100/80 mt-0.5">
                  Hiện tại: Lv.{resources.farmLevel} ({resources.farmXp}/800 EXP). Giao hàng sỉ & Hợp
                  đồng B2B sẽ mở ngay khi trang trại lên Lv.4.
                </div>
              </div>
            </div>
          )}

          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Left Column: Unloading Bay Wholesale Trading (+30%) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-semibold text-emerald-300 uppercase tracking-wide text-[11px]">
                  Bến Dỡ Hàng & Bán Sỉ (+30% so với Chợ Quê)
                </h3>
              </div>

              {!activeUnloadingTruck ? (
                <div className="p-3 rounded-lg bg-[#202c24] border border-white/10 space-y-2">
                  <p className="text-slate-300 leading-relaxed">
                    Hiện chưa có Xe Tải nào đậu tại <strong>Bến Dỡ Hàng</strong> của Siêu Thị. Hãy
                    xếp hàng lên Xe Tải tại Nhà Kho rồi cho Tài xế lái tới đây để bán giá sỉ cao hơn{' '}
                    <strong className="text-emerald-300">+30%</strong> và tự động giao Hợp đồng!
                  </p>
                  {trucksList.length > 0 ? (
                    <div className="space-y-1.5">
                      {trucksList.map((t, i) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => engineRef.current?.driveTruckToTarget(t.id, 'supermarket')}
                          disabled={!t.driverId || t.impounded}
                          className="w-full px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                        >
                          Điều Xe Tải #{i + 1} ({t.totalCargo ?? 0}/{t.capacity} hàng) tới Bến Dỡ Hàng
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        openShopModal('transport_company');
                        engineRef.current?.focusTransport();
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer"
                    >
                      Thuê / Mua Xe Tải tại Công ty Vận Tải
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-[#202c24] border border-emerald-400/35 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {activeUnloadingTruck.name} tại Bến Dỡ Hàng
                    </span>
                    <span className="font-mono-num text-amber-300 font-bold">
                      {activeUnloadingTruck.totalCargo ?? 0}/{activeUnloadingTruck.capacity} kiện
                    </span>
                  </div>

                  {(activeUnloadingTruck.totalCargo ?? 0) <= 0 ? (
                    <div className="p-2.5 rounded bg-[#161f19] text-slate-300 space-y-2">
                      <div>Thùng xe hiện đang trống (hoặc đã tự động giao hết cho Hợp đồng).</div>
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.driveTruckToTarget(activeUnloadingTruck.id, 'loading_bay')
                        }
                        className="w-full px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                      >
                        Quay về Bãi Bốc Hàng lấy thêm hàng
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                        {TRUCK_CARGO_ITEMS.map((item) => {
                          const qty = activeUnloadingTruck.truckCargo?.[item.key] ?? 0;
                          if (qty <= 0) return null;
                          return (
                            <div
                              key={item.key}
                              className="p-2 rounded bg-[#161f19] border border-white/10 space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-slate-100">
                                  {item.label}: <span className="text-amber-300">{qty}</span>
                                </span>
                                <span className="font-mono-num text-emerald-300 font-semibold">
                                  {getDynPrice(item.supermarketPrice, item.key)}V/{item.unit}{' '}
                                  <span className="text-[10px] text-slate-400">
                                    ({getDynamicMultiplier(item.key).toFixed(2)}x)
                                  </span>
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    engineRef.current?.sellTruckWholesaleItem(
                                      activeUnloadingTruck.id,
                                      item.key,
                                      1,
                                    )
                                  }
                                  className="px-2 py-1 rounded bg-[#202c24] hover:bg-emerald-700 text-white border border-white/10 cursor-pointer"
                                >
                                  Bán 1
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    engineRef.current?.sellTruckWholesaleItem(
                                      activeUnloadingTruck.id,
                                      item.key,
                                      5,
                                    )
                                  }
                                  disabled={qty < 5}
                                  className="px-2 py-1 rounded bg-[#202c24] hover:bg-emerald-700 disabled:opacity-40 text-white border border-white/10 cursor-pointer"
                                >
                                  Bán 5
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    engineRef.current?.sellTruckWholesaleItem(
                                      activeUnloadingTruck.id,
                                      item.key,
                                      qty,
                                    )
                                  }
                                  className="px-2 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
                                >
                                  Bán hết
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.sellAllTruckWholesale(activeUnloadingTruck.id)
                        }
                        className="w-full px-4 py-2.5 rounded-lg font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                      >
                        Bán Toàn Bộ Hàng Trên Xe (+30% Giá Sỉ)
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Wholesale Price Table */}
              <div className="p-2.5 rounded-lg bg-[#1c261f] border border-white/10 space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-300">
                  Bảng giá thu mua Siêu Thị (+30%)
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                  {TRUCK_CARGO_ITEMS.map((item) => (
                    <div key={item.key} className="flex justify-between">
                      <span className="text-slate-300">{item.label}</span>
                      <span className="font-mono-num text-emerald-300 font-semibold">
                        {getDynPrice(item.supermarketPrice, item.key)}V{' '}
                        <span className="text-slate-400 font-normal">
                          ({getDynamicMultiplier(item.key).toFixed(2)}x)
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: B2B Supply Contracts */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <h3 className="font-semibold text-amber-300 uppercase tracking-wide text-[11px]">
                  {contractsTab === 'vip' ? 'Hợp Đồng VIP' : 'Hợp Đồng Cung Ứng B2B'}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    engineRef.current?.setAutoCloseB2BContracts(!resources.autoCloseB2BContracts)
                  }
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                    resources.autoCloseB2BContracts
                      ? 'bg-emerald-700/80 border-emerald-400/50 text-white'
                      : 'bg-slate-800 border-white/15 text-slate-200'
                  }`}
                >
                  Tự chốt B2B: {resources.autoCloseB2BContracts ? 'BẬT' : 'TẮT'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#121914] border border-white/10">
                <button
                  type="button"
                  onClick={() => setContractsTab('b2b')}
                  className={`px-2 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                    contractsTab === 'b2b'
                      ? 'bg-amber-600 text-white'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  Hợp Đồng Siêu Thị
                </button>
                <button
                  type="button"
                  onClick={() => setContractsTab('vip')}
                  className={`px-2 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                    contractsTab === 'vip'
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  Hợp Đồng VIP
                </button>
              </div>

              <div className="space-y-2.5 max-h-[58vh] overflow-y-auto pr-1">
                {contracts.filter((contract) =>
                  contractsTab === 'vip'
                    ? contract.isVip
                    : !contract.isVip && contract.targetArea !== 'seafood_plant',
                ).length === 0 ? (
                  <div className="p-4 rounded-lg bg-[#202c24] border border-white/10 text-center text-slate-400">
                    {contractsTab === 'vip'
                      ? 'Chưa có đơn VIP. Giao Sales đi tiếp thị để tìm hợp đồng độc quyền.'
                      : 'Các hợp đồng đợt này đã kết thúc — Chờ đợt hợp đồng mới vào đầu chu kỳ 2 ngày tiếp theo!'}
                  </div>
                ) : (
                  contracts
                    .filter((contract) =>
                      contractsTab === 'vip'
                        ? contract.isVip
                        : !contract.isVip && contract.targetArea !== 'seafood_plant',
                    )
                    .map((contract) => (
                    <div
                      key={contract.id}
                      className={`p-3 rounded-lg border space-y-2 ${
                        contract.completed
                          ? 'bg-[#172b20] border-emerald-400/50'
                          : contract.vipPriority
                            ? 'bg-violet-950/45 border-violet-400/50'
                            : 'bg-[#202c24] border-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap font-semibold text-white">
                            {contract.completed && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            )}
                            <span>
                              {contract.code}: {contract.title}
                            </span>
                            {!contract.completed &&
                              contract.acceptedBySales &&
                              (!contract.isVip || contract.vipPriority) && (
                              <span className="px-1.5 py-0.5 rounded bg-cyan-900/70 border border-cyan-400/50 text-[10px] font-semibold text-cyan-200">
                                NV Bán hàng đã chốt
                              </span>
                            )}
                            {contract.isVip && (
                              <span className="px-1.5 py-0.5 rounded bg-violet-900/70 border border-violet-400/50 text-[10px] font-semibold text-violet-200">
                                VIP
                              </span>
                            )}
                            {contract.vipPriority && !contract.completed && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-900/70 border border-amber-400/50 text-[10px] font-semibold text-amber-200">
                                Ưu tiên giao
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {contract.completed
                              ? 'Đã hoàn thành & nhận thưởng!'
                              : `Thời hạn còn: ${contract.daysRemaining} ngày`}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-amber-900/60 border border-amber-400/40 font-mono-num font-bold text-amber-300 shrink-0">
                          +{contract.bonusGold}V thưởng
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {contract.requirements.map((req) => {
                          const def = TRUCK_CARGO_ITEMS.find((d) => d.key === req.item);
                          const currentStock = getStoredContractItem(resources, req.item);
                          const progress = contract.isVip ? currentStock : req.delivered;
                          const progressComplete = contract.isVip
                            ? currentStock >= req.required
                            : req.delivered >= req.required;
                          const pct = Math.min(
                            100,
                            Math.round((progress / Math.max(1, req.required)) * 100),
                          );
                          return (
                            <div key={req.item} className="space-y-1">
                              <div className="flex justify-between text-[11px]">
                                <span className="text-slate-200">{def?.label ?? req.item}</span>
                                <span
                                  className={`font-mono-num font-semibold ${
                                    progressComplete
                                      ? 'text-emerald-300'
                                      : contract.isVip
                                        ? 'text-rose-300'
                                        : 'text-amber-200'
                                  }`}
                                >
                                  {contract.isVip
                                    ? `${currentStock} / ${req.required} ${def?.unit ?? ''} trong kho`
                                    : `${req.delivered} / ${req.required} ${def?.unit ?? ''}`}
                                </span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                                <div
                                  className={`h-full transition-all duration-200 ${
                                    progressComplete
                                      ? 'bg-emerald-400'
                                      : contract.isVip
                                        ? 'bg-rose-400'
                                        : 'bg-amber-400'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {!contract.isVip && !contract.completed && !contract.acceptedBySales && (
                        <button
                          type="button"
                          onClick={() => engineRef.current?.approveB2BContract(contract.id)}
                          className="w-full px-3 py-1.5 rounded-md text-[11px] font-semibold bg-emerald-700 hover:bg-emerald-600 text-white cursor-pointer"
                        >
                          Chốt hợp đồng & Điều xe ngay
                        </button>
                      )}
                      {contract.isVip && !contract.completed && (
                        <div className="space-y-1">
                          {contract.vipPriority &&
                            contract.requirements.some(
                              (req) => getStoredContractItem(resources, req.item) < req.required,
                            ) && (
                              <div className="text-[11px] text-rose-300">
                                Thiếu:{' '}
                                {contract.requirements
                                  .filter(
                                    (req) =>
                                      getStoredContractItem(resources, req.item) < req.required,
                                  )
                                  .map((req) => {
                                    const def = TRUCK_CARGO_ITEMS.find((d) => d.key === req.item);
                                    const shortage =
                                      req.required - getStoredContractItem(resources, req.item);
                                    return `${def?.label ?? req.item} ${shortage}`;
                                  })
                                  .join(' · ')}
                              </div>
                            )}
                          <button
                            type="button"
                            onClick={() => engineRef.current?.prioritizeVipContract(contract.id)}
                            disabled={
                              contract.vipPriority || resources.staffCounts.wholesale_sales === 0
                            }
                            className="w-full px-3 py-1.5 rounded-md text-[11px] font-semibold bg-violet-700 hover:bg-violet-600 disabled:opacity-50 text-white cursor-pointer"
                          >
                            {contract.vipPriority
                              ? 'Đang ưu tiên thực hiện'
                              : 'Ưu tiên thực hiện'}
                          </button>
                          {resources.staffCounts.wholesale_sales === 0 && (
                            <div className="text-[10px] text-amber-300">
                              Cần tuyển Nhân viên bán sỉ để điều phối giao hàng.
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Seafood Processing Plant Modal (Nhà Máy Chế Biến Thủy Sản — B2B Lô Lớn & Thưởng +15%) */}
      {activeShop === 'seafood_plant' && (
        <div className="game-modal pointer-events-auto absolute top-14 left-3 max-[899px]:top-12 max-[899px]:left-1/2 max-[899px]:-translate-x-1/2 z-40 w-[820px] max-w-[94vw] rounded-xl bg-[#142026]/96 border border-cyan-400/45 shadow-2xl p-4 max-h-[86vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Fish className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">
                Nhà Máy Chế Biến Thủy Sản (Giá Thu Mua Cơ Bản & Hợp Đồng Lô Lớn)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveShop(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {resources.farmLevel < FISH_POND_REQUIRED_LEVEL && (
            <div className="mt-3 flex items-start gap-2 p-3 rounded-lg bg-amber-950/60 border border-amber-400/45 text-amber-200 text-xs">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <div>
                <div className="font-semibold">
                  Nhà Máy Thủy Sản mở khóa ở Trang trại Lv.{FISH_POND_REQUIRED_LEVEL}
                </div>
                <div className="text-[11px] text-amber-100/80 mt-0.5">
                  Hiện tại: Lv.{resources.farmLevel}. Thu hoạch nông sản & thủy sản để đạt Lv.
                  {FISH_POND_REQUIRED_LEVEL} mở khóa thu mua sỉ & hợp đồng xuất khẩu!
                </div>
              </div>
            </div>
          )}

          <div className="mt-3 p-3 rounded-lg bg-[#162730] border border-cyan-400/35 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-cyan-200">
                  {fishBoat?.name ?? 'Tàu Chở Cá #1'} · Vận Tải Thủy Đường Sông (Sức chứa{' '}
                  {fishBoat?.capacity ?? 80} con)
                </div>
                <div className="text-[11px] text-slate-300">
                  Trạng thái:{' '}
                  <strong className="text-amber-200">
                    {fishBoat?.statusText ?? resources.fishBoatStatus}
                  </strong>{' '}
                  · Trên tàu:{' '}
                  <span className="font-mono-num text-cyan-200">
                    {fishBoat?.cargoPangasius ?? 0} Tra / {fishBoat?.cargoCarp ?? 0} Chép
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Cá chín giữ tại 10 ao:{' '}
                  <strong className="text-cyan-300">
                    {resources.maturePondFishCount.pangasius} Tra ·{' '}
                    {resources.maturePondFishCount.carp} Chép
                  </strong>{' '}
                  (Tự động xuất tàu khi Sales chốt Hợp đồng Thủy sản hoặc bấm Xuất Tàu thủ công)
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={
                    resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                    (fishBoat !== null && fishBoat.state !== 'MOORED')
                  }
                  onClick={() => engineRef.current?.dispatchFishBoatManual()}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                >
                  Xuất Tàu Chở Cá
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.focusFishBoat()}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1f3642] hover:bg-[#294757] border border-white/10 text-cyan-100 font-semibold cursor-pointer"
                >
                  Tới Tàu
                </button>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Left Column: River Pier Wholesale Bay */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-semibold text-cyan-300 uppercase tracking-wide text-[11px]">
                  Bến Xe Cảng Sông · Giá Nhà Máy Thủy Sản
                </h3>
                <span className="font-mono-num text-[11px] text-slate-300">
                  Kho: {resources.pangasiusStored} Tra · {resources.carpStored} Chép
                </span>
              </div>

              {!activeSeafoodTruck ? (
                <div className="p-3 rounded-lg bg-[#1a2930] border border-white/10 space-y-2">
                  <p className="text-slate-300 leading-relaxed">
                    Chưa có Xe Tải nào đậu tại <strong>Sân Bãi Nhà Máy Thủy Sản</strong>. Xếp cá
                    thành phẩm lên Xe Tải tại Nhà Kho rồi lái tới đây để bán theo giá thu mua cơ bản
                    của Nhà Máy và giao hợp đồng lô lớn!
                  </p>
                  {trucksList.length > 0 ? (
                    <div className="space-y-1.5">
                      {trucksList.map((t, i) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            engineRef.current?.driveTruckToTarget(
                              t.id,
                              'vip_delivery',
                              false,
                              'seafood_plant',
                            )
                          }
                          disabled={
                            !t.driverId ||
                            t.impounded ||
                            resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                          }
                          className="w-full px-3 py-2 rounded-lg bg-cyan-700 hover:bg-cyan-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                        >
                          Điều Xe Tải #{i + 1} ({t.totalCargo ?? 0}/{t.capacity} hàng) tới Nhà Máy Thủy Sản
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        openShopModal('transport_company');
                        engineRef.current?.focusTransport();
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer"
                    >
                      Thuê / Mua Xe Tải tại Công ty Vận Tải
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-[#1a2930] border border-cyan-400/35 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {activeSeafoodTruck.name} tại Bến Thủy Sản
                    </span>
                    <span className="font-mono-num text-amber-300 font-bold">
                      {activeSeafoodTruck.totalCargo ?? 0}/{activeSeafoodTruck.capacity} kiện
                    </span>
                  </div>

                  {(['pangasius', 'carp'] as FishSpecies[]).every(
                    (sp) => (activeSeafoodTruck.truckCargo?.[sp] ?? 0) <= 0,
                  ) ? (
                    <div className="p-2.5 rounded bg-[#121e24] text-slate-300 space-y-2">
                      <div>Không còn cá trên thùng xe (hoặc đã tự động giao hết cho Hợp đồng).</div>
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.driveTruckToTarget(
                            activeSeafoodTruck.id,
                            'loading_bay',
                          )
                        }
                        className="w-full px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                      >
                        Quay về Bãi Bốc Hàng lấy thêm cá
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1.5">
                        {(['pangasius', 'carp'] as FishSpecies[]).map((sp) => {
                          const qty = activeSeafoodTruck.truckCargo?.[sp] ?? 0;
                          if (qty <= 0) return null;
                          const cfg = FISH_CONFIG[sp];
                          const wholesalePrice = getDynPrice(cfg.seafoodPlantPrice, sp);
                          return (
                            <div
                              key={sp}
                              className="p-2 rounded bg-[#121e24] border border-white/10 space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-slate-100">
                                  {cfg.label}: <span className="text-amber-300">{qty} con</span>
                                </span>
                                <span className="font-mono-num text-cyan-300 font-semibold">
                                  {wholesalePrice}V/con{' '}
                                  <span className="text-[10px] text-slate-400">
                                    ({getDynamicMultiplier(sp).toFixed(2)}x)
                                  </span>
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    engineRef.current?.sellSeafoodTruckItem(
                                      activeSeafoodTruck.id,
                                      sp,
                                      1,
                                    )
                                  }
                                  className="px-2 py-1 rounded bg-[#1b2b33] hover:bg-cyan-700 text-white border border-white/10 cursor-pointer"
                                >
                                  Bán 1
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    engineRef.current?.sellSeafoodTruckItem(
                                      activeSeafoodTruck.id,
                                      sp,
                                      5,
                                    )
                                  }
                                  disabled={qty < 5}
                                  className="px-2 py-1 rounded bg-[#1b2b33] hover:bg-cyan-700 disabled:opacity-40 text-white border border-white/10 cursor-pointer"
                                >
                                  Bán 5
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    engineRef.current?.sellSeafoodTruckItem(
                                      activeSeafoodTruck.id,
                                      sp,
                                      qty,
                                    )
                                  }
                                  className="px-2 py-1 rounded bg-cyan-700 hover:bg-cyan-600 text-white font-semibold cursor-pointer"
                                >
                                  Bán hết
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.sellAllSeafoodTruckFish(activeSeafoodTruck.id)
                        }
                        className="w-full px-4 py-2.5 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer"
                      >
                        Bán Toàn Bộ Cá Trên Xe
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Wholesale Price Comparison */}
              <div className="p-2.5 rounded-lg bg-[#162329] border border-white/10 space-y-1.5">
                <div className="text-[11px] font-semibold text-cyan-200">
                  Bảng Giá Thu Mua Cơ Bản tại Nhà Máy Thủy Sản
                </div>
                {(Object.keys(FISH_CONFIG) as FishSpecies[]).map((sp) => {
                  const cfg = FISH_CONFIG[sp];
                  const wholesalePrice = getDynPrice(cfg.seafoodPlantPrice, sp);
                  return (
                    <div key={sp} className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-200">{cfg.label} thương phẩm</span>
                      <span className="font-mono-num text-cyan-300 font-semibold">
                        {wholesalePrice}V/con{' '}
                        <span className="text-slate-400 font-normal">
                          ({getDynamicMultiplier(sp).toFixed(2)}x)
                        </span>
                      </span>
                    </div>
                  );
                })}
                <div className="text-[10px] text-emerald-300 pt-1 border-t border-white/10">
                  Thưởng lô lớn +{Math.round(SEAFOOD_LARGE_LOT_BONUS * 100)}% khi giao hợp đồng từ{' '}
                  {SEAFOOD_LARGE_LOT_MIN_QTY} con trở lên!
                </div>
              </div>
            </div>

            {/* Right Column: Bulk Seafood B2B Contracts */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-semibold text-amber-300 uppercase tracking-wide text-[11px]">
                  Hợp Đồng Thu Mua Lô Lớn
                </h3>
                <span className="text-[11px] text-slate-400">Khóa cá trong Kho · Sales giao</span>
              </div>

              {(resources.reservedPangasius > 0 || resources.reservedCarp > 0) && (
                <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-400/35 text-[11px] text-cyan-200 flex items-center justify-between">
                  <span>Cá đang khóa cho Hợp đồng:</span>
                  <span className="font-mono-num font-bold">
                    {resources.reservedPangasius} Tra · {resources.reservedCarp} Chép
                  </span>
                </div>
              )}

              <div className="space-y-2.5 max-h-[58vh] overflow-y-auto pr-1">
                {(() => {
                  const seafoodContracts = contracts.filter(
                    (c) => c.targetArea === 'seafood_plant',
                  );
                  if (seafoodContracts.length === 0) {
                    return (
                      <div className="p-4 rounded-lg bg-[#1a2930] border border-white/10 text-center text-slate-400">
                        {resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                          ? `Mở khóa hợp đồng thủy sản khi trang trại đạt Lv.${FISH_POND_REQUIRED_LEVEL}.`
                          : 'Chưa có hợp đồng lô mới — Đợi đầu ngày tiếp theo hoặc cử Sales đàm phán!'}
                      </div>
                    );
                  }
                  return seafoodContracts.map((contract) => {
                    const totalRequired = contract.requirements.reduce(
                      (s, r) => s + r.required,
                      0,
                    );
                    const isLargeLot = totalRequired >= SEAFOOD_LARGE_LOT_MIN_QTY;
                    return (
                      <div
                        key={contract.id}
                        className={`p-3 rounded-lg border space-y-2 ${
                          contract.completed
                            ? 'bg-[#172b20] border-emerald-400/50'
                            : contract.acceptedBySales
                              ? 'bg-[#162d36] border-cyan-400/50'
                              : 'bg-[#1a2930] border-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap font-semibold text-white">
                              {contract.completed && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              )}
                              <span>
                                {contract.code}: {contract.title}
                              </span>
                              {contract.acceptedBySales && !contract.completed && (
                                <span className="px-1.5 py-0.5 rounded bg-cyan-900/70 border border-cyan-400/50 text-[10px] font-semibold text-cyan-200">
                                  Đã ký & Khóa cá
                                </span>
                              )}
                              {isLargeLot && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-900/70 border border-emerald-400/50 text-[10px] font-semibold text-emerald-200">
                                  Lô lớn +15%
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {contract.completed
                                ? 'Đã giao đủ lô & nhận thưởng!'
                                : `Thời hạn còn: ${contract.daysRemaining} ngày`}
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-amber-900/60 border border-amber-400/40 font-mono-num font-bold text-amber-300 shrink-0">
                            +{contract.bonusGold}V
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {contract.requirements.map((req) => {
                            const def = TRUCK_CARGO_ITEMS.find((d) => d.key === req.item);
                            const pct = Math.min(
                              100,
                              Math.round((req.delivered / Math.max(1, req.required)) * 100),
                            );
                            const stock = getStoredContractItem(resources, req.item);
                            return (
                              <div key={req.item} className="space-y-1">
                                <div className="flex justify-between text-[11px]">
                                  <span className="text-slate-200">
                                    {def?.label ?? req.item}{' '}
                                    <span className="text-slate-400">(Kho: {stock})</span>
                                  </span>
                                  <span
                                    className={`font-mono-num font-semibold ${
                                      req.delivered >= req.required
                                        ? 'text-emerald-300'
                                        : 'text-cyan-200'
                                    }`}
                                  >
                                    {req.delivered} / {req.required} con
                                  </span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-200 ${
                                      req.delivered >= req.required
                                        ? 'bg-emerald-400'
                                        : 'bg-cyan-400'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {!contract.completed && !contract.acceptedBySales && (
                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => engineRef.current?.signSeafoodContract(contract.id)}
                              disabled={resources.farmLevel < FISH_POND_REQUIRED_LEVEL}
                              className="px-2.5 py-1.5 rounded-md text-[11px] font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                            >
                              Ký hợp đồng (Khóa cá)
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                engineRef.current?.negotiateSeafoodContractWithSales(
                                  undefined,
                                  contract.id,
                                )
                              }
                              disabled={
                                resources.farmLevel < FISH_POND_REQUIRED_LEVEL ||
                                resources.staffCounts.wholesale_sales === 0
                              }
                              className="px-2.5 py-1.5 rounded-md text-[11px] font-semibold bg-sky-700 hover:bg-sky-600 disabled:bg-slate-700 disabled:text-slate-400 text-white cursor-pointer"
                            >
                              Cử Bán sỉ đàm phán
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Beginner Guide Modal (Cẩm Nang Tân Thủ FreeFarm - 4 Tabs) */}
      {guideOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setGuideOpen(false);
          }}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
        >
          <div className="game-modal w-[820px] max-w-[94vw] max-h-[86vh] flex flex-col rounded-2xl bg-[#152019]/98 border border-amber-400/45 shadow-2xl overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#101813]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/45 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Cẩm Nang Tân Thủ — Hướng Dẫn Chơi FreeFarm
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Làm quen điều khiển AOE, nhân sự, tài chính & lộ trình phát triển trang trại
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Đóng cẩm nang hướng dẫn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Navigation Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-5 py-2.5 bg-[#121b15] border-b border-white/10">
              {[
                {
                  id: 'controls' as const,
                  label: '1. Điều Khiển AOE',
                  icon: <Camera className="w-3.5 h-3.5 shrink-0" />,
                },
                {
                  id: 'roles' as const,
                  label: '2. Vai Trò Nhân Sự',
                  icon: <Users className="w-3.5 h-3.5 shrink-0" />,
                },
                {
                  id: 'finance' as const,
                  label: '3. Tài Chính & Cấp Độ',
                  icon: <Coins className="w-3.5 h-3.5 shrink-0" />,
                },
                {
                  id: 'quickstart' as const,
                  label: '4. Khởi Nghiệp Nhanh',
                  icon: <Sprout className="w-3.5 h-3.5 shrink-0" />,
                },
              ].map((tab) => {
                const active = guideTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGuideTab(tab.id)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-amber-600/85 border-amber-300/70 text-white shadow'
                        : 'bg-[#1a261e] border-white/10 text-slate-300 hover:bg-[#223227] hover:text-white'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 text-xs text-slate-200">
              {guideTab === 'controls' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-sky-400/30 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-sky-300">
                      <Camera className="w-4 h-4 shrink-0" />
                      <span>Điều Khiển Camera 3D</span>
                    </div>
                    <p className="leading-relaxed text-slate-200">
                      Dùng phím{' '}
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/20 font-mono-num text-[11px] text-amber-200">
                        W
                      </kbd>{' '}
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/20 font-mono-num text-[11px] text-amber-200">
                        A
                      </kbd>{' '}
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/20 font-mono-num text-[11px] text-amber-200">
                        S
                      </kbd>{' '}
                      <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/20 font-mono-num text-[11px] text-amber-200">
                        D
                      </kbd>{' '}
                      hoặc giữ <strong>chuột giữa</strong> kéo để di chuyển / xoay góc nhìn quanh
                      bản đồ; <strong>lăn con lăn chuột</strong> để phóng to / thu nhỏ.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-emerald-400/30 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-emerald-300">
                      <Users className="w-4 h-4 shrink-0" />
                      <span>Chọn Nhân Vật (Kiểu Đế Chế AOE)</span>
                    </div>
                    <p className="leading-relaxed text-slate-200">
                      <strong>Click chuột trái</strong> trực tiếp vào từng nhân vật, hoặc{' '}
                      <strong>nhấn giữ kéo chuột trái</strong> tạo khung{' '}
                      <span className="text-emerald-300 font-semibold">xanh lá</span> để quét chọn
                      nhiều người cùng lúc. Click chuột trái ra khoảng đất trống để bỏ chọn.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-amber-400/30 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-amber-300">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>Ra Lệnh Di Chuyển & Giao Việc</span>
                    </div>
                    <p className="leading-relaxed text-slate-200">
                      <strong>Click chuột phải</strong> xuống nền đất để nhân vật đang chọn di
                      chuyển tới đó; <strong>click chuột phải</strong> vào công trình, phương tiện
                      (xe cút kít, máy xới, máy cày, xe tải) hoặc ô đất / chuồng trại / ao cá để
                      giao việc trực tiếp.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#141e18] border border-white/10 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Phím tắt hữu ích: <strong>ESC</strong> đóng bảng / bỏ chọn ·{' '}
                      <strong>H</strong> ẩn hoặc hiện thanh điều hướng phía dưới.
                    </span>
                  </div>
                </div>
              )}

              {guideTab === 'roles' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-amber-400/35 space-y-1">
                    <div className="font-bold text-amber-300">
                      Ông Chủ (Mũ cao bồi)
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      Trực tiếp đi giao dịch tại Chợ Quê, Trung tâm Dịch vụ, Ngân Hàng, Chi Cục
                      Thuế, Siêu Thị và Nhà Máy Thủy Sản.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-emerald-400/35 space-y-1">
                    <div className="font-bold text-emerald-300">
                      Nông Dân (Nón lá · KPI +10V/100 EXP)
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      Canh tác 5 bước, cho <strong>Gà ăn Lúa/Ngô</strong>, <strong>Bò ăn Rơm/Cỏ tươi</strong>,
                      và nuôi <strong>Cá 4 bước</strong> (dùng Dụng cụ vệ sinh ao). Sau mỗi vụ thu hoạch sẽ ghé{' '}
                      <strong>Nhà Ăn (30s)</strong> rồi <strong>Nghỉ Ngơi (30s)</strong>.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-orange-400/35 space-y-1">
                    <div className="font-bold text-orange-300">
                      Công Nhân Xưởng & Khuân Vác (Lv.4+)
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      <strong>Công nhân xưởng (Mũ cam)</strong> chuyên vận hành 3 xưởng chế biến
                      (5 người/xưởng). <strong>Khuân vác (Áo gilê)</strong> chuyên bốc hàng lên Xe Tải tại
                      <strong> Bến 3 làn</strong> và phụ dỡ xe tải dịch vụ.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-blue-400/35 space-y-1">
                    <div className="font-bold text-blue-300">
                      Tài Xế Xe Tải (Mũ xanh · KPI +50V/10 chuyến)
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      Điều khiển xe tải (20–45 kiện) giao đơn hàng sỉ, và cất xe nhỏ gọn gàng tại{' '}
                      <strong>Bãi Để Máy Móc</strong>.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-indigo-400/35 space-y-1">
                    <div className="font-bold text-indigo-300">
                      Kế Toán & Thu Mua (Lv.4+)
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      <strong>Kế toán</strong> mở Sổ Thu - Chi, giảm quỹ lương từ <strong>15–23%</strong>
                      theo cấp, giảm <strong>15%</strong> chi phí thuê & <strong>20%</strong> thuế.{' '}
                      <strong>Nhân viên thu mua (Mũ tím/vàng)</strong> quét quy mô trồng trọt,
                      chăn nuôi và thủy sản để lập định mức đủ ngày 420 giây; Ông chủ có thể chỉnh
                      từng dòng trước khi duyệt chi. Nhân viên cũng mua bù công cụ thiếu và áp dụng
                      chiết khấu giá sỉ theo cấp.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-cyan-400/35 space-y-1">
                    <div className="font-bold text-cyan-300">
                      Bán Lẻ (Lv.3+) & Bán Sỉ (Lv.4+)
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      <strong>Bán lẻ</strong> bán hàng dư vượt hạn mức ra Chợ Quê & giao Khu Dân Cư.{' '}
                      <strong>Bán sỉ</strong> chốt hợp đồng Siêu Thị, Nhà Hàng, Khách Sạn VIP, Thủy Sản,
                      điều phối Đội Xe Tải & Tàu Cá.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-sky-400/35 space-y-1 sm:col-span-2">
                    <div className="font-bold text-sky-300">
                      Quản Lý Trang Trại & Quản Lý Vùng Nuôi Cá (KPI +100V/1.000 EXP)
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      <strong>Quản lý trang trại (Lv.2+)</strong> tuần tra, mua bù 200% vật tư & gọi Thú y.{' '}
                      <strong>Quản lý vùng nuôi cá (Lv.6+)</strong> làm việc tại Nhà Kho & Khu Nghỉ Thủy Sản,
                      điều hành 10 Ao Cá phía Nam và xuất <strong>Tàu Chở Cá</strong> ra Nhà Máy.
                    </p>
                  </div>
                </div>
              )}

              {guideTab === 'finance' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-amber-400/35 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-amber-300">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>Quỹ Lương, Thưởng KPI Tự Động & Ngân Hàng</span>
                    </div>
                    <p className="leading-relaxed text-slate-200">
                      1 ngày trong game dài <strong>7 phút (420s)</strong>. Cuối ngày trừ lương &
                      phí thuê đất/máy/xưởng. Ngoài lương cơ bản, nhân sự năng suất cao tự nhận{' '}
                      <strong className="text-amber-300">Thưởng KPI</strong> (Nông dân +10V/100 EXP,
                      Quản lý +100V/1.000 EXP trại, Tài xế +50V/10 chuyến xe) ghi rõ trong Sổ Thu - Chi.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-sky-400/35 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-sky-300">
                      <Scale className="w-4 h-4 shrink-0" />
                      <span>Thuế Kinh Doanh & Chi Cục Thuế</span>
                    </div>
                    <p className="leading-relaxed text-slate-200">
                      Thuế kinh doanh bằng <strong>10% doanh thu</strong> bán hàng, chốt sổ và nộp
                      định kỳ mỗi <strong>3 ngày</strong> tại Chi Cục Thuế. Nộp trễ quá thời hạn ân
                      hạn sẽ bị phạt thêm <strong>5%/ngày</strong> (thuê Kế toán giúp giảm ngay 20%
                      tiền thuế và tự đi nộp hộ).
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#1b2820] border border-emerald-400/35 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-emerald-300">
                      <Star className="w-4 h-4 shrink-0" />
                      <span>Lộ Trình Thăng Cấp Trang Trại (Lv.1 → Lv.25)</span>
                    </div>
                    <p className="leading-relaxed text-slate-200">
                      Tích lũy điểm EXP khi thu hoạch & xuất hàng để mở tối đa{' '}
                      <strong>30 ô đất trồng</strong> và từ <strong>Lv.18–Lv.25</strong> nhận thêm{' '}
                      <strong className="text-amber-300">+2% thưởng Hợp đồng VIP mỗi cấp</strong>{' '}
                      (tối đa +16% ở Lv.25):
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                      <div className="p-2 rounded-lg bg-[#141f18] border border-white/10">
                        <div className="font-bold text-amber-300">Lv.2–3</div>
                        <div className="text-slate-300">Chuồng Gà/Bò, Thú y, Quản lý & Bán lẻ</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[#141f18] border border-white/10">
                        <div className="font-bold text-amber-300">Lv.4</div>
                        <div className="text-slate-300">3 Xưởng, Khuân vác, Bán sỉ & Thu mua</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[#141f18] border border-white/10">
                        <div className="font-bold text-cyan-300">Lv.6</div>
                        <div className="text-slate-300">10 Ao Cá (Lv.5), Tàu Chở Cá & Thủy Sản</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[#141f18] border border-white/10">
                        <div className="font-bold text-emerald-300">Lv.18–25</div>
                        <div className="text-slate-300">Mở 30 Ô Đất & +16% Thưởng HĐ VIP</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {guideTab === 'quickstart' && (
                <div className="space-y-2.5">
                  {[
                    {
                      step: 'Bước 1',
                      title: 'Canh tác những thửa ruộng đầu tiên',
                      desc: 'Chọn Nông dân (click chuột trái) rồi chuột phải vào ô ruộng đất trống để bắt đầu chu trình tự động: xới đất, gieo hạt lúa mì, tưới nước và bón phân.',
                      color: 'border-emerald-400/40 text-emerald-300',
                    },
                    {
                      step: 'Bước 2',
                      title: 'Thu hoạch & giao dịch tại Chợ Quê',
                      desc: 'Khi lúa chín, Nông dân tự dùng xe cút kít thu hoạch về Nhà Kho. Điều khiển Ông chủ chạy sang Chợ Quê phía Đông để bán nông sản lấy vàng và mua thêm hạt giống / phân bón.',
                      color: 'border-amber-400/40 text-amber-300',
                    },
                    {
                      step: 'Bước 3',
                      title: 'Mở rộng nhân sự & trang thiết bị',
                      desc: 'Ghé Trung tâm Dịch vụ Nông nghiệp & Cung ứng Lao động phía Bắc để thuê thêm Nông dân, mua hoặc thuê Máy xới đất và Xe cút kít nhằm tăng tốc sản xuất.',
                      color: 'border-sky-400/40 text-sky-300',
                    },
                    {
                      step: 'Bước 4',
                      title: 'Tự động hóa & vươn tầm đại nông trang',
                      desc: 'Tích lũy EXP lên các cấp cao hơn để mở Chuồng Gà/Bò, Xưởng Chế Biến, Ao Nuôi Cá và thuê Kế toán, Quản lý, Sales giúp vận hành tự động toàn bộ trang trại.',
                      color: 'border-cyan-400/40 text-cyan-300',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className={`p-3.5 rounded-xl bg-[#1b2820] border ${item.color.split(' ')[0]} flex items-start gap-3`}
                    >
                      <span
                        className={`px-2.5 py-1 rounded-lg bg-[#121a15] border border-white/10 font-bold text-[11px] shrink-0 ${item.color.split(' ')[1]}`}
                      >
                        {item.step}
                      </span>
                      <div className="space-y-0.5">
                        <div className="font-bold text-white">{item.title}</div>
                        <p className="text-[11px] leading-relaxed text-slate-300">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer with Auto-show toggle on New Game / Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-white/10 bg-[#101813] text-xs">
              <label className="flex items-center gap-2 text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoShowGuideOnNewGame}
                  onChange={(e) => handleToggleAutoShowGuide(e.target.checked)}
                  className="w-4 h-4 rounded accent-amber-500 cursor-pointer"
                />
                <span>Tự động mở Cẩm nang khi bắt đầu ván mới (Reset Game)</span>
              </label>

              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
              >
                Đã hiểu — Bắt đầu chơi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HR Dashboard Modal (Bảng Quản Lý Toàn Bộ Nhân Viên) */}
      {hrOpen && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4">
          <div className="game-modal w-[960px] max-w-[94vw] max-h-[86vh] flex flex-col rounded-xl bg-[#162019]/98 border border-sky-400/40 shadow-2xl overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#121a14]">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-sky-400" />
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Bảng Quản Lý Toàn Bộ Nhân Viên (HR Dashboard)
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Ngày {resources.gameDay} · {resources.clockText} · Theo dõi phân công, trạng
                    thái và cắt giảm nhân sự
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDismissTarget(null);
                  setHrOpen(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Đóng bảng nhân sự"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Staff Table */}
            <div className="flex-1 overflow-auto p-4">
              {inspector.farmers.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#1e2a22] border border-white/10 text-center space-y-3">
                  <p className="text-sm text-slate-300">
                    Trang trại hiện không còn nhân viên nào đang làm việc.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      openShopModal('labor_center');
                      engineRef.current?.focusServices();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Tới Trung tâm Cung ứng Lao động tuyển mới</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 overflow-hidden bg-[#1a241d]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#121914] text-[11px] font-semibold uppercase tracking-wide text-slate-300 border-b border-white/10">
                        <th className="py-3 px-3.5">Tên & Nghề nghiệp</th>
                        <th className="py-3 px-3">Mức lương ngày</th>
                        <th className="py-3 px-3">Nhiệm vụ được phân công</th>
                        <th className="py-3 px-3">Trạng thái hiện tại</th>
                        <th className="py-3 px-3.5 text-right">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {inspector.farmers.map((f) => {
                        const statusTone = f.isOnStrike
                          ? 'text-rose-300 bg-rose-950/60 border-rose-400/40'
                          : f.taskState === 'resting' || f.taskState === 'movingToRest'
                            ? 'text-amber-200 bg-amber-950/50 border-amber-400/35'
                            : f.taskState === 'idle' && !f.hasVehicle
                              ? 'text-slate-300 bg-slate-800/70 border-white/10'
                              : 'text-emerald-200 bg-emerald-950/50 border-emerald-400/35';
                        return (
                          <tr
                            key={f.id}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            {/* Col 1: Name, Level & Profession with Hat Color Icon */}
                            <td className="py-2.5 px-3.5">
                              <div className="flex items-center gap-2.5">
                                <ProfessionHatIcon profession={f.profession} />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-semibold text-white truncate">{f.name}</span>
                                    {isLeveledProfession(f.profession) && (
                                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-900/60 border border-amber-400/45 text-[10px] font-bold text-amber-200">
                                        <span>{'★'.repeat(f.level)}</span>
                                        <span>Lv.{f.level}</span>
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400">
                                    {f.professionLabel}
                                    {isLeveledProfession(f.profession) && (
                                      <span className="text-emerald-300 ml-1.5">
                                        · {f.workSpeedPct}% tốc độ (
                                        {f.nextLevelXp !== null
                                          ? `KN ${f.unitXp}/${f.nextLevelXp}`
                                          : 'Tối đa'}
                                        )
                                      </span>
                                    )}
                                    {f.profession === 'farmer' && (
                                      <span className="text-amber-300 ml-1.5 font-mono-num">
                                        · KPI {f.kpiExpProgress ?? 0}/{FARMER_KPI_EXP_STEP}
                                      </span>
                                    )}
                                    {f.profession === 'driver' && (
                                      <span className="text-sky-300 ml-1.5 font-mono-num">
                                        · {f.driverDeliveredTrips ?? 0} chuyến (KPI{' '}
                                        {(f.driverDeliveredTrips ?? 0) % DRIVER_KPI_TRIPS_STEP}/
                                        {DRIVER_KPI_TRIPS_STEP})
                                      </span>
                                    )}
                                    {isSalesProfession(f.profession) && (
                                      <span className="text-cyan-300 ml-1.5 font-mono-num">
                                        · Lv.{f.salesLevel ?? 1} (+{f.salesNegotiationBonusPct ?? 0}% ·
                                        HH {(f.salesCommissionAccrued ?? 0).toLocaleString()}V)
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Col 2: Daily Wage */}
                            <td className="py-2.5 px-3 font-mono-num font-bold text-amber-300 whitespace-nowrap">
                              {f.dailyWage} vàng/ngày
                            </td>

                            {/* Col 3: Assigned Task */}
                            <td className="py-2.5 px-3 text-sky-200 font-medium">
                              {f.profession === 'manager' ? (
                                <div className="space-y-1">
                                  <div>{f.assignmentText}</div>
                                  <div className="flex flex-wrap gap-1">
                                    {MANAGER_ZONE_ORDER.map((zone) => {
                                      const active = (f.managerZone ?? 'crops') === zone;
                                      return (
                                        <button
                                          key={zone}
                                          type="button"
                                          onClick={() =>
                                            engineRef.current?.setManagerZone(f.id, zone)
                                          }
                                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border cursor-pointer ${
                                            active
                                              ? 'bg-indigo-600 border-indigo-300/60 text-white'
                                              : 'bg-[#121914] hover:bg-white/10 border-white/15 text-slate-300'
                                          }`}
                                        >
                                          {MANAGER_ZONE_LABELS[zone]}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ) : isSalesProfession(f.profession) ? (
                                <div className="space-y-1">
                                  <div>{f.assignmentText}</div>
                                  <button
                                    type="button"
                                    onClick={openBarnReserveModal}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-400/45 text-[10px] font-semibold text-cyan-200 cursor-pointer"
                                  >
                                    <Warehouse className="w-3 h-3" />
                                    <span>Hạn mức Kho An toàn</span>
                                  </button>
                                </div>
                              ) : f.profession === 'buyer' &&
                                resources.buyerProposal?.status === 'pending' ? (
                                <div className="space-y-1">
                                  <div>{f.assignmentText}</div>
                                  <button
                                    type="button"
                                    onClick={openBuyerProposalModal}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-950/80 hover:bg-purple-900 border border-purple-400/45 text-[10px] font-semibold text-purple-200 cursor-pointer"
                                  >
                                    <ClipboardList className="w-3 h-3" />
                                    <span>Mở Đề Xuất Thu Mua</span>
                                  </button>
                                </div>
                              ) : (
                                f.assignmentText
                              )}
                            </td>

                            {/* Col 4: Live Status */}
                            <td className="py-2.5 px-3">
                              <span
                                className={`inline-block px-2 py-1 rounded-md border text-[11px] font-medium ${statusTone}`}
                              >
                                {f.statusText}
                              </span>
                            </td>

                            {/* Col 5: Actions */}
                            <td className="py-2.5 px-3.5">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    engineRef.current?.focusFarmer(f.id);
                                    setHrOpen(false);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-700/85 hover:bg-sky-600 text-white font-semibold cursor-pointer whitespace-nowrap"
                                  title="Di chuyển góc nhìn tới nhân viên này"
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>Camera tới</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDismissTarget(f)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-semibold cursor-pointer whitespace-nowrap"
                                  title="Thanh lý hợp đồng và trả nhân viên về Trung tâm Lao động"
                                >
                                  <UserMinus className="w-3.5 h-3.5" />
                                  <span>Thanh lý hợp đồng</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer Summary Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-white/10 bg-[#121a14] text-xs">
              <div className="flex items-center gap-2 text-slate-200">
                <Users className="w-4 h-4 text-sky-400" />
                <span>
                  Tổng số nhân viên:{' '}
                  <strong className="font-mono-num text-white">
                    {inspector.farmers.length} người
                  </strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-slate-200">
                <Coins className="w-4 h-4 text-amber-400" />
                <span>Tổng quỹ lương dự kiến cuối ngày:</span>
                {resources.hasAccountant && (
                  <span className="font-mono-num text-slate-400 line-through">
                    {finance.projectedDailyWages}V
                  </span>
                )}
                <strong className="font-mono-num text-amber-300 text-sm">
                  {finance.projectedDiscountedWages} vàng/ngày
                </strong>
                {resources.hasAccountant && (
                  <span className="px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-400/40 text-[11px] font-semibold text-emerald-300">
                    Đã trừ ưu đãi Kế toán theo cấp
                  </span>
                )}
                  <button
                    type="button"
                    onClick={() => setSalaryScaleOpen(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-800 hover:bg-sky-700 border border-sky-400/40 text-white font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>Bảng Lương & Thăng Cấp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriceCatalogOpen(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 border border-emerald-400/40 text-white font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Bảng Giá & Chi Phí</span>
                  </button>
              </div>
            </div>
          </div>

          {/* Small Confirmation Modal for Contract Termination */}
          {dismissTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
              {(() => {
                const proratedWage = Math.round(
                  (dismissTarget.dailyWage * resources.dayElapsed) / DAY_DURATION,
                );
                const dayPct = Math.round(
                  Math.min(1, Math.max(0, resources.dayElapsed / DAY_DURATION)) * 100,
                );
                const blockedByStrike = resources.isOnStrike || resources.wageDebt > 0;
                const insufficientGold = !blockedByStrike && resources.gold < proratedWage;

                return (
                  <div className="game-modal w-[430px] max-w-[94vw] max-h-[86vh] overflow-y-auto rounded-xl bg-[#18211b] border border-rose-400/50 shadow-2xl p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2">
                        <UserMinus className="w-4 h-4 text-rose-400" />
                        <h3 className="text-sm font-bold text-white">Xác nhận Thanh lý Hợp đồng</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDismissTarget(null)}
                        className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-slate-100 leading-relaxed text-[13px]">
                      Thanh lý <strong className="text-amber-300">{dismissTarget.name}</strong>? Cần
                      trả khoản lương dở dang trong ngày là{' '}
                      <strong className="font-mono-num text-amber-300">
                        {proratedWage} vàng
                      </strong>
                      .
                    </p>

                    <div className="p-2.5 rounded-lg bg-[#202c24] border border-white/10 space-y-1 text-[11px] text-slate-300">
                      <div className="flex justify-between">
                        <span>Thời gian làm việc trong Ngày {resources.gameDay}:</span>
                        <span className="font-mono-num text-sky-300 font-semibold">
                          {dayPct}% ngày ({dismissTarget.dailyWage}V/ngày)
                        </span>
                      </div>
                      <div className="text-slate-400">
                        Nhân viên sẽ lập tức hủy phân công, cất công cụ/hàng hóa vào Nhà Kho (nếu
                        đang cầm) rồi đi bộ về Trung tâm Lao động.
                      </div>
                    </div>

                    {blockedByStrike && (
                      <div className="p-2.5 rounded-lg bg-rose-950/70 border border-rose-400/50 text-rose-200 space-y-2">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                          <span>
                            Đang nợ lương đình công ({resources.wageDebt}V) — Phải trả đủ nợ lương
                            trước khi thanh lý!
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => engineRef.current?.payWageDebt()}
                            disabled={resources.gold < resources.wageDebt}
                            className="flex-1 px-2.5 py-1.5 rounded bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                          >
                            Trả nợ lương ({resources.wageDebt}V)
                          </button>
                          {!resources.bankDefaulted && (
                            <button
                              type="button"
                              onClick={() => {
                                openShopModal('bank');
                                engineRef.current?.focusBank();
                              }}
                              className="px-2.5 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-semibold cursor-pointer"
                            >
                              Tới Ngân Hàng
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {insufficientGold && (
                      <div className="p-2.5 rounded-lg bg-rose-950/70 border border-rose-400/50 text-rose-200 font-medium">
                        Không đủ vàng trong quỹ (Hiện có {resources.gold}V, cần {proratedWage}V).
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setDismissTarget(null)}
                        className="px-3.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-100 font-semibold cursor-pointer"
                      >
                        Hủy bỏ
                      </button>
                      <button
                        type="button"
                        disabled={blockedByStrike || insufficientGold}
                        onClick={() => {
                          if (engineRef.current?.dismissFarmer(dismissTarget.id)) {
                            setDismissTarget(null);
                          }
                        }}
                        className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold cursor-pointer"
                      >
                        Xác nhận thanh lý ({proratedWage}V)
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}

      {salaryScaleOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3"
          onClick={() => setSalaryScaleOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="salary-scale-title"
            onClick={(event) => event.stopPropagation()}
            className="game-modal w-[1120px] max-w-[94vw] max-h-[86vh] flex flex-col rounded-xl bg-[#162019]/[.99] border border-sky-400/45 shadow-2xl overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-[#121a14]">
              <div className="flex items-center gap-2.5 min-w-0">
                <Scale className="w-5 h-5 text-sky-400 shrink-0" />
                <div className="min-w-0">
                  <h2 id="salary-scale-title" className="text-sm font-bold text-white">
                    Bảng Lương & Thăng Cấp (Salary Scale)
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Phí tuyển dụng và mức lương ngày theo cấu hình nhân sự trong game
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSalaryScaleOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                aria-label="Đóng bảng lương"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-3 sm:p-4 space-y-3">
              <div className="rounded-lg border border-white/10 overflow-x-auto bg-[#1a241d]">
                <table className="w-full min-w-[880px] text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#121914] text-[10px] sm:text-[11px] font-semibold text-slate-300 border-b border-white/10">
                      <th className="py-2.5 px-3 min-w-[190px]">Chức danh</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Phí tuyển dụng</th>
                      {[1, 2, 3, 4, 5].map((level) => (
                        <th key={level} className="py-2.5 px-3 text-right whitespace-nowrap">
                          {level === 1 ? 'Lv.1 (cơ bản)' : `Lv.${level}`}
                        </th>
                      ))}
                      <th className="py-2.5 px-3 text-center whitespace-nowrap">
                        Có cơ chế thăng cấp
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {getSalaryScaleRows().map((row) => (
                      <tr key={row.profession} className="hover:bg-white/[0.03]">
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <ProfessionHatIcon profession={row.profession} />
                            <div className="min-w-0">
                              <div className="font-semibold text-white">{row.label}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-amber-300 whitespace-nowrap">
                          {row.brokerageFee}V
                        </td>
                        {row.wages.map((wage, index) => (
                          <td
                            key={`${row.profession}-${index}`}
                            className="py-2.5 px-3 text-right whitespace-nowrap"
                          >
                            <div className="font-mono-num font-bold text-amber-200">{wage}V</div>
                            <div className="text-[10px] text-emerald-300">
                              KT: {Math.round(wage * (1 - ACCOUNTANT_DISCOUNT_RATE))}V
                            </div>
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-center whitespace-nowrap text-emerald-300">
                          {row.canLevelUp ? 'Có (Lv.1 -> Lv.5)' : 'Không'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 text-[11px]">
                <div className="p-3 rounded-lg bg-[#1b2920] border border-emerald-400/25 text-slate-200 space-y-1">
                  <div className="font-semibold text-emerald-300">Công thức lương & hiệu suất</div>
                  <p>
                    Mỗi lần lên cấp: lương ngày được nhân 1,15 và làm tròn theo quy tắc trong game;
                    tốc độ/hiệu suất tăng 15% mỗi cấp (tối đa Lv.5).
                  </p>
                  <p className="text-slate-400">
                    Cả 10 chức danh đều tích lũy EXP theo công việc và tự động lên cấp tối đa Lv.5.
                    Mỗi cấp tăng 15% lương ngày; hiệu ứng chuyên môn thay đổi theo chức danh.
                  </p>
                  <p className="text-slate-400">
                    Phí là mức cơ bản Lv.1; ứng viên Lv.2–Lv.3 có phí tuyển dụng và lương chào tuyển
                    riêng (lần lượt +{Math.round(UNIT_HIRE_BROKERAGE_STEP * 100)}% và +
                    {Math.round(UNIT_HIRE_WAGE_STEP * 100)}% mỗi cấp).
                  </p>
                  <p className="text-slate-400">
                    Dòng “KT” minh họa lương cá nhân sau giảm 15% ở Lv.1; Kế toán tăng hiệu quả giảm
                    quỹ lương thêm 2% mỗi cấp, tối đa 23% ở Lv.5. Quỹ lương được làm tròn một lần
                    cuối ngày.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#1b2920] border border-sky-400/25 text-slate-200 space-y-1">
                  <div className="font-semibold text-sky-300">
                    Ưu đãi Kế toán & thưởng KPI tự động
                  </div>
                  <p>
                    Kế toán giảm {Math.round(ACCOUNTANT_DISCOUNT_RATE * 100)}% chi phí ở Lv.1,
                    tăng thêm 2% mỗi cấp (tối đa 23%) cho quỹ lương và chi phí vận hành đủ điều kiện.
                  </p>
                  <p>
                    Nông dân: +{FARMER_KPI_BONUS_GOLD}V / {FARMER_KPI_EXP_STEP} EXP làm việc ·
                    Quản lý: +{MANAGER_KPI_BONUS_GOLD}V /{' '}
                    {MANAGER_KPI_FARM_EXP_STEP.toLocaleString()} EXP trang trại.
                  </p>
                  <p>
                    Tài xế: +{DRIVER_KPI_BONUS_GOLD}V / {DRIVER_KPI_TRIPS_STEP} chuyến · Sales:
                    hoa hồng {Math.round(SALES_COMMISSION_RATE * 100)}% doanh thu.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-white/10 bg-[#121a14] text-[11px]">
              <span className="text-slate-400">
                Lương Lv.2–Lv.5 được tính tuần tự và làm tròn sau mỗi lần tăng cấp.
              </span>
              <button
                type="button"
                onClick={downloadSalaryScaleCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Xuất File Bảng Lương (.CSV)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {priceCatalogOpen &&
        (() => {
          const groups = getPriceCatalogGroups(
            resources.farmLevel,
            accountantOperatingDiscount,
            resources.ecoEngineDiscountActive,
            resources.bioImmunityActive,
          );
          const activeGroup = groups.find((group) => group.id === priceCatalogTab) ?? groups[0];
          const tabLabels: Array<{ id: PriceCatalogTab; label: string }> = [
            { id: 'vehicles', label: 'Phương tiện & Máy móc' },
            { id: 'land', label: 'Đất, Chuồng, Ao & Xưởng' },
            { id: 'seeds', label: 'Hạt giống & Con giống' },
            { id: 'supplies', label: 'Vật tư & Dịch vụ' },
          ];

          return (
            <div
              className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3"
              onClick={() => setPriceCatalogOpen(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Bảng Giá và Chi Phí Đầu Tư"
                onClick={(event) => event.stopPropagation()}
                className="game-modal w-[1200px] max-w-[94vw] max-h-[86vh] flex flex-col rounded-xl bg-[#18211b] border border-emerald-400/40 shadow-2xl overflow-y-auto text-xs"
              >
                <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-[#121a14]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600/25 border border-emerald-400/40 flex items-center justify-center shrink-0">
                      <Coins className="w-4 h-4 text-emerald-300" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-white">
                        Bảng Giá & Chi Phí Đầu Tư
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        Giá lấy từ cấu hình hiện hành; giá đất đang tính theo Farm Lv.
                        {Math.max(1, resources.farmLevel)}.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPriceCatalogOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                    aria-label="Đóng bảng giá"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 px-4 sm:px-5 py-3 border-b border-white/10 bg-[#151d17]">
                  {tabLabels.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPriceCatalogTab(tab.id)}
                      className={`px-3 py-2 rounded-lg border font-semibold cursor-pointer ${
                        priceCatalogTab === tab.id
                          ? 'bg-emerald-700 border-emerald-300/50 text-white'
                          : 'bg-[#202c24] border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3">
                  <h3 className="text-sm font-bold text-emerald-200">{activeGroup.title}</h3>
                  <div className="overflow-x-auto rounded-lg border border-white/10">
                    <table className="w-full min-w-max text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 bg-[#202c24] text-[10px] uppercase tracking-wide text-slate-300">
                          <th className="py-2.5 px-3 whitespace-nowrap">Hạng mục</th>
                          {activeGroup.columns.map((column) => (
                            <th key={column} className="py-2.5 px-3 whitespace-nowrap">
                              {column}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8">
                        {activeGroup.rows.map((row) => (
                          <tr key={row.item} className="align-top hover:bg-white/[0.03]">
                            <th className="py-2.5 px-3 text-left font-semibold text-white whitespace-nowrap">
                              {row.item}
                            </th>
                            {row.cells.map((cell, index) => (
                              <td
                                key={`${row.item}-${index}`}
                                className="py-2.5 px-3 text-slate-200 min-w-36 max-w-80"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2 text-[11px]">
                    <div className="p-3 rounded-lg bg-[#1b2920] border border-emerald-400/25 text-slate-300 space-y-1">
                      <div className="font-semibold text-emerald-300">
                        Cách tính giá & ưu đãi
                      </div>
                      <p>
                        Giá sỉ dùng mức giảm {Math.round(BUYER_WHOLESALE_DISCOUNT * 100)}% ở Trung
                        tâm Dịch vụ; một số mặt hàng được làm tròn theo đúng cách thanh toán trong
                        game. Giá thuê đang hiển thị là giá niêm yết.
                      </p>
                      <p>
                        Kế toán giảm 15% chi phí thuê/vận hành; ưu đãi giảm quỹ lương tăng lên 23%
                        ở Lv.5.
                        Giá mua tài sản không được áp dụng ưu đãi thuê này.
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#1b2920] border border-amber-400/20 text-slate-300 space-y-1">
                      <div className="font-semibold text-amber-300">Lưu ý về dữ liệu game</div>
                      <p>
                        Giá ao/lô tăng lũy tiến theo số lô đã mở; giá đất thay đổi theo cấp trang
                        trại hiện tại. Các giá thu mua cá tại Nhà Máy là giá cơ bản, chưa gồm thưởng
                        hợp đồng/lô lớn.
                      </p>
                      <p>
                        Tàu cá chưa có giá thuê/mua và thuốc chữa bệnh cá chưa phải vật phẩm có giá
                        trong cấu hình game; catalog đánh dấu rõ thay vì tự ước tính.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-white/10 bg-[#121a14] text-[11px]">
                  <span className="text-slate-400">
                    File CSV gồm dữ liệu của cả 4 nhóm, bao gồm giá động tại cấp trang trại hiện tại.
                  </span>
                  <button
                    type="button"
                    onClick={() => downloadPriceCatalogCsv(groups)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Xuất Bảng Giá (.CSV)</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Daily Buyer Procurement Proposal Modal (Bảng Đề Xuất Thu Mua Đầu Ngày) */}
      {buyerProposalOpen && resources.buyerProposal && (
        <div
          className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setBuyerProposalOpen(false)}
        >
          {(() => {
            const proposal = resources.buyerProposal!;
            const savings = Math.max(
              0,
              proposal.totalOriginalCost - proposal.totalWholesaleCost,
            );
            const insufficientGold = resources.gold < proposal.totalWholesaleCost;
            const isPending = proposal.status === 'pending';

            return (
              <div
                onClick={(e) => e.stopPropagation()}
                className="game-modal w-[820px] max-w-[94vw] max-h-[86vh] flex flex-col rounded-xl bg-[#1a1524]/98 border border-purple-400/50 shadow-2xl overflow-y-auto text-xs"
              >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#140f1d]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-purple-600/25 border border-purple-400/40 flex items-center justify-center">
                      <ClipboardList className="w-4 h-4 text-purple-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-white">
                          Bảng Đề Xuất Thu Mua Đầu Ngày — Ngày {proposal.day}
                        </h2>
                        <span className="px-2 py-0.5 rounded bg-emerald-900/70 border border-emerald-400/45 text-[10px] font-bold text-emerald-200">
                          Giá sỉ -{proposal.discountPct}%
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Lập bởi <strong className="text-purple-200">{proposal.buyerName}</strong> ·
                        Quét{' '}
                        <span className="font-mono-num text-emerald-300">
                          {proposal.activePlotsCount} ô đất
                        </span>
                        ,{' '}
                        <span className="font-mono-num text-amber-300">
                          {proposal.activePensCount} chuồng trại
                        </span>
                        ,{' '}
                        <span className="font-mono-num text-cyan-300">
                          {proposal.activeFishPondsCount} ao cá
                        </span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Cây: {CROP_CONFIG.wheat.label} {proposal.cropCounts?.wheat ?? 0} ·{' '}
                        {CROP_CONFIG.corn.label} {proposal.cropCounts?.corn ?? 0} ·{' '}
                        {CROP_CONFIG.carrot.label} {proposal.cropCounts?.carrot ?? 0} ·{' '}
                        {CROP_CONFIG.tomato.label} {proposal.cropCounts?.tomato ?? 0} ·{' '}
                        {CROP_CONFIG.potato.label} {proposal.cropCounts?.potato ?? 0}
                        {' · '}Gà {proposal.chickenCount ?? 0} con · Bò {proposal.cowCount ?? 0} con
                        {' · '}Cá Tra {proposal.pangasiusPondCount ?? 0} ao · Cá Chép{' '}
                        {proposal.carpPondCount ?? 0} ao
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBuyerProposalOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                    title="Đóng (ESC)"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-purple-950/45 border border-purple-400/30 text-[11px] text-purple-100">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-purple-300 shrink-0" />
                      <span>
                        Định mức tính cho trọn ngày 420 giây. Sau khi duyệt chi, Nhân Viên Thu Mua
                        tới Trung Tâm Dịch Vụ Nông Nghiệp; xe dịch vụ chở vật tư về kho tương ứng.
                      </span>
                    </div>
                    {proposal.status === 'buying' || proposal.status === 'approved' ? (
                      <span className="px-2 py-0.5 rounded bg-sky-900/70 border border-sky-400/40 text-sky-200 font-semibold shrink-0">
                        Đã duyệt chi — Đang giao dịch
                      </span>
                    ) : proposal.status === 'dismissed' ? (
                      <span className="px-2 py-0.5 rounded bg-slate-800 border border-white/15 text-slate-300 font-semibold shrink-0">
                        Đã bỏ qua
                      </span>
                    ) : null}
                  </div>

                  {proposal.items.length === 0 ? (
                    <div className="p-6 rounded-xl bg-[#221c30] border border-white/10 text-center text-slate-300">
                      Không có khu trồng trọt, chuồng nuôi hoặc ao cá đang hoạt động cần vật tư.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#15111d]">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-[#1e182b] text-[11px] uppercase tracking-wide text-slate-300">
                            <th className="py-2.5 px-3">Hạng mục vật tư</th>
                            <th className="py-2.5 px-2.5">Cơ sở tính toán</th>
                            <th className="py-2.5 px-2.5 text-right">Tồn kho / Cần mua</th>
                            <th className="py-2.5 px-3 text-right">Thành tiền giá sỉ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/8">
                          {proposal.items.map((item) => (
                            <tr key={item.key} className="hover:bg-white/[0.03]">
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-white">{item.label}</div>
                              </td>
                              <td className="py-2.5 px-2.5 text-[11px] text-slate-300 min-w-48">
                                {item.reason}
                                <div className="mt-1 text-slate-500">
                                  Nhu cầu: {item.requiredQty} {item.unit}
                                </div>
                              </td>
                              <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                                <div className="font-mono-num text-sky-300">
                                  Tồn: {item.inStockQty}
                                  {item.pendingQty ? ` (+${item.pendingQty} đang giao)` : ''}
                                </div>
                                <label className="mt-1 inline-flex items-center justify-end gap-1 text-slate-300">
                                  Mua
                                  <input
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={item.buyQty}
                                    disabled={!isPending}
                                    onChange={(event) => {
                                      const quantity = Number(event.currentTarget.value);
                                      if (event.currentTarget.value !== '' && Number.isFinite(quantity)) {
                                        engineRef.current?.updateBuyerProposalQuantity(
                                          proposal.id,
                                          item.key,
                                          quantity,
                                        );
                                      }
                                    }}
                                    className="w-16 rounded border border-white/15 bg-[#201a2a] px-1.5 py-0.5 text-right font-mono-num text-purple-200 disabled:opacity-70"
                                    aria-label={`Số lượng ${item.label} cần mua`}
                                  />
                                  {item.unit}
                                </label>
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono-num whitespace-nowrap">
                                <span className="text-slate-500 line-through mr-1">
                                  {item.unitPriceOriginal}V
                                </span>
                                <div className="text-emerald-300 font-semibold">
                                  {item.unitPriceWholesale}V/đv
                                </div>
                                <div className="mt-1 font-bold text-amber-300">
                                  {item.totalCost.toLocaleString('vi-VN')}V
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {isPending && insufficientGold && (
                    <div className="p-2.5 rounded-lg bg-rose-950/70 border border-rose-400/50 text-rose-200 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>
                        Ngân quỹ hiện tại ({resources.gold.toLocaleString('vi-VN')}V) chưa đủ thanh
                        toán hóa đơn {proposal.totalWholesaleCost.toLocaleString('vi-VN')}V. Bạn có thể
                        bán nông sản hoặc thu gọn quy mô rồi duyệt lại sau.
                      </span>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-white/10 bg-[#140f1d]">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Coins className="w-4 h-4 text-amber-400" />
                      <span>Tổng chi:</span>
                      <span className="font-mono-num text-slate-400 line-through">
                        {proposal.totalOriginalCost.toLocaleString('vi-VN')}V
                      </span>
                      <strong className="font-mono-num text-amber-300 text-sm">
                        {proposal.totalWholesaleCost.toLocaleString('vi-VN')}V
                      </strong>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-400/40 text-[11px] font-semibold text-emerald-300 font-mono-num">
                      Tiết kiệm {savings.toLocaleString('vi-VN')}V (-{proposal.discountPct}%)
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isPending && (
                      <button
                        type="button"
                        onClick={() => {
                          engineRef.current?.dismissBuyerProposal(proposal.id);
                          setBuyerProposalOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 font-semibold cursor-pointer"
                      >
                        Bỏ qua hôm nay
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setBuyerProposalOpen(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold cursor-pointer"
                    >
                      {isPending ? 'Để sau' : 'Đóng'}
                    </button>
                    {isPending && (
                      <button
                        type="button"
                        disabled={
                          insufficientGold || !proposal.items.some((item) => item.buyQty > 0)
                        }
                        onClick={() => {
                          if (engineRef.current?.approveBuyerProposal(proposal.id)) {
                            setBuyerProposalOpen(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          Duyệt Chi & Đi Mua Ngay (
                          {proposal.totalWholesaleCost.toLocaleString('vi-VN')}V)
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Touch Quick Actions Cluster (Only rendered on touch-capable devices) */}
      {isTouchDevice && (
        <div
          className={`pointer-events-auto fixed right-2 z-30 flex items-center gap-1.5 transition-all duration-200 ${
            dockCollapsed ? 'bottom-8' : 'bottom-14 max-[899px]:bottom-13'
          }`}
        >
          <button
            type="button"
            onClick={handleToggleTouchMarquee}
            className={`flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl border text-xs font-semibold shadow-xl backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap ${
              touchMarqueeMode
                ? 'bg-emerald-600/95 border-emerald-300 text-white'
                : 'bg-[#121b15]/88 border-white/20 text-slate-100 hover:bg-[#1b2920]'
            }`}
            aria-pressed={touchMarqueeMode}
          >
            <BoxSelect className="w-4 h-4 shrink-0" />
            <span>{touchMarqueeMode ? 'Đang quét chọn' : 'Quét chọn nhiều người'}</span>
          </button>

          <button
            type="button"
            onClick={handleClearAllSelection}
            disabled={
              selectionInfo.count === 0 &&
              !inspector.selectedPlot &&
              !inspector.selectedPen &&
              !inspector.selectedFishPond &&
              !inspector.selectedProcessor
            }
            className="flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl bg-[#121b15]/88 hover:bg-[#2a1a1d] disabled:opacity-45 border border-white/20 text-xs font-semibold text-rose-200 shadow-xl backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <X className="w-4 h-4 shrink-0" />
            <span>Bỏ chọn tất cả</span>
          </button>
        </div>
      )}

      {/* Slim & Grouped Bottom Control Dock */}
      <div
        className={`pointer-events-auto fixed bottom-1.5 max-[899px]:bottom-1 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center transition-transform duration-200 ease-out ${
          dockCollapsed ? 'translate-y-[calc(100%-24px)]' : 'translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="flex items-center gap-1 px-2.5 py-0.5 rounded-t-lg bg-[#121b15]/80 backdrop-blur-md border border-b-0 border-white/15 text-[11px] max-[899px]:text-[10px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3 h-3" />
              <span>Mở thanh điều khiển (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" />
              <span>Thu gọn (H)</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1 px-2.5 py-1.5 max-[899px]:px-1.5 max-[899px]:py-1 rounded-xl max-[899px]:rounded-lg bg-[#121b15]/80 backdrop-blur-md border border-white/15 shadow-xl max-w-[96vw] overflow-x-auto no-scrollbar whitespace-nowrap">
          {/* Group 1: Camera Quick Jump */}
          <button
            type="button"
            onClick={() => engineRef.current?.focusFarm()}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/15 text-slate-100 border border-white/10 transition-colors cursor-pointer shrink-0"
          >
            <MapPin className="w-3.5 h-3.5 text-lime-400 shrink-0" />
            <span>Trang trại</span>
          </button>

          <button
            type="button"
            onClick={() => {
              openShopModal('land_expansion');
              engineRef.current?.focusExpansionLots();
            }}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/15 text-slate-100 border border-white/10 transition-colors cursor-pointer shrink-0"
          >
            <MapIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              Quy hoạch ({resources.unlockedPlotCount}/{resources.maxPlotsForLevel} ô)
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              openShopModal('fish_pond');
              engineRef.current?.focusFishPonds();
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                ? 'bg-white/[0.02] hover:bg-white/10 text-slate-400 border-white/10'
                : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
            title={
              resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                ? `Mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL}`
                : 'Tới Ao Nuôi Cá phía Nam'
            }
          >
            {resources.farmLevel < FISH_POND_REQUIRED_LEVEL ? (
              <Lock className="w-3 h-3 text-amber-400 shrink-0" />
            ) : (
              <Fish className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            )}
            <span>Ao Cá</span>
            {resources.farmLevel < FISH_POND_REQUIRED_LEVEL && (
              <span className="text-[10px] font-mono-num text-amber-300">
                Lv.{FISH_POND_REQUIRED_LEVEL}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.focusProcessing()}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              resources.farmLevel < 4
                ? 'bg-white/[0.02] hover:bg-white/10 text-slate-400 border-white/10'
                : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
            title={
              resources.farmLevel < 4 ? 'Mở khóa ở Trang trại Lv.4 (800 EXP)' : 'Tới Xưởng chế biến'
            }
          >
            {resources.farmLevel < 4 ? (
              <Lock className="w-3 h-3 text-amber-400 shrink-0" />
            ) : (
              <Factory className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            )}
            <span>Xưởng chế biến</span>
            {resources.farmLevel < 4 && (
              <span className="text-[10px] font-mono-num text-amber-300">Lv.4</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.focusMarket()}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/15 text-slate-100 border border-white/10 transition-colors cursor-pointer shrink-0"
          >
            <Store className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>Chợ Quê</span>
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.focusServices()}
            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/15 text-slate-100 border border-white/10 transition-colors cursor-pointer shrink-0"
          >
            <Briefcase className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Khu Dịch vụ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              openShopModal('supermarket');
              engineRef.current?.focusSupermarket();
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              resources.farmLevel < 4
                ? 'bg-white/[0.02] hover:bg-white/10 text-slate-400 border-white/10'
                : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
            title={
              resources.farmLevel < 4
                ? 'Mở khóa ở Trang trại Lv.4 (800 EXP)'
                : 'Mở Siêu Thị Hiện Đại'
            }
          >
            {resources.farmLevel < 4 ? (
              <Lock className="w-3 h-3 text-amber-400 shrink-0" />
            ) : (
              <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            )}
            <span>Siêu Thị</span>
            {resources.farmLevel < 4 && (
              <span className="text-[10px] font-mono-num text-amber-300">Lv.4</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              openShopModal('seafood_plant');
              engineRef.current?.focusSeafoodPlant();
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                ? 'bg-white/[0.02] hover:bg-white/10 text-slate-400 border-white/10'
                : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
            title={
              resources.farmLevel < FISH_POND_REQUIRED_LEVEL
                ? `Mở khóa ở Trang trại Lv.${FISH_POND_REQUIRED_LEVEL}`
                : 'Tới Nhà Máy Chế Biến Thủy Sản'
            }
          >
            {resources.farmLevel < FISH_POND_REQUIRED_LEVEL ? (
              <Lock className="w-3 h-3 text-amber-400 shrink-0" />
            ) : (
              <Fish className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            )}
            <span>Thủy sản</span>
            {resources.farmLevel < FISH_POND_REQUIRED_LEVEL && (
              <span className="text-[10px] font-mono-num text-amber-300">
                Lv.{FISH_POND_REQUIRED_LEVEL}
              </span>
            )}
          </button>

          {/* Vertical Divider */}
          <span className="h-4 w-px bg-white/20 mx-1 shrink-0" aria-hidden="true" />

          {/* Group 2: Quick Management Modals */}
          <button
            type="button"
            onClick={() => (hrOpen ? setHrOpen(false) : openHrModal())}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              hrOpen
                ? 'bg-sky-700/80 border-sky-400/60 text-white'
                : 'bg-white/5 hover:bg-white/15 text-sky-100 border-sky-400/30'
            }`}
            title="Mở Bảng Quản Lý Nhân Sự"
          >
            <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>Nhân Sự ({resources.farmerCount})</span>
          </button>

          <button
            type="button"
            onClick={() => (activeShop === 'barn' ? setActiveShop(null) : openShopModal('barn'))}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              activeShop === 'barn'
                ? 'bg-rose-800/80 border-rose-400/60 text-white'
                : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
            title="Mở Nhà Kho Trang Trại"
          >
            <Warehouse className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>Nhà Kho</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeShop === 'cold_storage') {
                setActiveShop(null);
              } else {
                openShopModal('cold_storage');
                engineRef.current?.focusColdStorage();
              }
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              resources.farmLevel < COLD_STORAGE_REQUIRED_LEVEL
                ? 'bg-white/[0.02] hover:bg-white/10 text-slate-400 border-white/10'
                : activeShop === 'cold_storage'
                  ? 'bg-cyan-700/85 border-cyan-400/60 text-white'
                  : 'bg-white/5 hover:bg-white/15 text-cyan-100 border-cyan-400/30'
            }`}
            title={
              resources.farmLevel < COLD_STORAGE_REQUIRED_LEVEL
                ? `Mở khóa Kho Lạnh Bảo Quản ở Trang trại Lv.${COLD_STORAGE_REQUIRED_LEVEL}`
                : 'Mở Kho Lạnh Bảo Quản (Sức chứa 200)'
            }
          >
            {resources.farmLevel < COLD_STORAGE_REQUIRED_LEVEL ? (
              <Lock className="w-3 h-3 text-amber-400 shrink-0" />
            ) : (
              <Snowflake className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
            )}
            <span>Kho Lạnh</span>
            {resources.farmLevel < COLD_STORAGE_REQUIRED_LEVEL ? (
              <span className="text-[10px] font-mono-num text-amber-300">
                Lv.{COLD_STORAGE_REQUIRED_LEVEL}
              </span>
            ) : resources.coldStorage.used > 0 ? (
              <span className="text-[10px] font-mono-num text-cyan-200">
                ({resources.coldStorage.used})
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeShop === 'canteen') {
                setActiveShop(null);
              } else {
                openShopModal('canteen');
                engineRef.current?.focusCanteen();
              }
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              resources.unpaidMealCost > 0
                ? 'bg-amber-900/75 hover:bg-amber-800/80 text-amber-100 border-amber-400/50'
                : activeShop === 'canteen'
                  ? 'bg-amber-700/80 border-amber-400/60 text-white'
                  : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
            title="Mở Nhà Ăn Nhân Viên (Quản lý suất ăn & Bếp ăn tự túc)"
          >
            <Utensils className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              Nhà Ăn{resources.unpaidMealCost > 0 ? ` (${resources.unpaidMealCost}V nợ)` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeShop === 'office') {
                setActiveShop(null);
              } else {
                openShopModal('office');
                engineRef.current?.focusOffice();
              }
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              activeShop === 'office'
                ? 'bg-emerald-800/80 border-emerald-400/60 text-white'
                : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
            title="Mở Văn Phòng Điều Hành (Phân bổ Tồn kho 3 Luồng & B2B)"
          >
            <Briefcase className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Điều Hành</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeShop === 'research_lab') {
                setActiveShop(null);
              } else {
                openShopModal('research_lab');
                engineRef.current?.focusResearchLab();
              }
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              !resources.researchLabUnlocked
                ? 'bg-white/[0.02] hover:bg-white/10 text-slate-400 border-white/10'
                : activeShop === 'research_lab'
                  ? 'bg-cyan-700/85 border-cyan-400/60 text-white'
                  : 'bg-white/5 hover:bg-white/15 text-cyan-100 border-cyan-400/30'
            }`}
            title={
              !resources.researchLabUnlocked
                ? `Mở khóa Trung Tâm Nghiên Cứu ở Trang trại Lv.${RESEARCH_LAB_REQUIRED_LEVEL}`
                : !resources.hasResearchLab
                  ? `Xây Trung Tâm Nghiên Cứu (${RESEARCH_LAB_BUILD_COST}V)`
                  : 'Mở Trung Tâm Nghiên Cứu & Cây Công Nghệ'
            }
          >
            {!resources.researchLabUnlocked ? (
              <Lock className="w-3 h-3 text-amber-400 shrink-0" />
            ) : (
              <Microscope className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
            )}
            <span>Nghiên Cứu</span>
            {!resources.researchLabUnlocked ? (
              <span className="text-[10px] font-mono-num text-amber-300">
                Lv.{RESEARCH_LAB_REQUIRED_LEVEL}
              </span>
            ) : !resources.hasResearchLab ? (
              <span className="text-[10px] font-mono-num text-amber-300">
                {RESEARCH_LAB_BUILD_COST}V
              </span>
            ) : resources.activeResearchId ? (
              <span className="text-[10px] font-mono-num text-cyan-200">
                {Math.max(
                  0,
                  Math.min(
                    100,
                    Math.round(
                      ((Math.max(1, resources.researchDuration) - resources.researchTimer) /
                        Math.max(1, resources.researchDuration)) *
                        100,
                    ),
                  ),
                )}
                %
              </span>
            ) : (
              <span className="text-[10px] font-mono-num text-emerald-300">
                {resources.unlockedTechs.length}/6
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              openShopModal('bank');
              engineRef.current?.focusBank();
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              resources.bankDefaulted
                ? 'bg-rose-900/75 hover:bg-rose-800/80 text-rose-100 border-rose-400/50'
                : activeShop === 'bank'
                  ? 'bg-amber-700/75 border-amber-400/60 text-white'
                  : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
          >
            <Landmark className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Ngân Hàng</span>
          </button>

          <button
            type="button"
            onClick={() => {
              openShopModal('tax_office');
              engineRef.current?.focusTaxOffice();
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
              resources.taxOverdue
                ? 'bg-rose-900/75 hover:bg-rose-800/80 text-rose-100 border-rose-400/50'
                : resources.taxOwed > 0
                  ? 'bg-blue-900/75 hover:bg-blue-800/80 text-blue-100 border-blue-400/50'
                  : activeShop === 'tax_office'
                    ? 'bg-blue-700/75 border-blue-400/60 text-white'
                    : 'bg-white/5 hover:bg-white/15 text-slate-100 border-white/10'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span>Thuế{resources.taxOwed > 0 ? ` (${resources.taxOwed}V)` : ''}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
