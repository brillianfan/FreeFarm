import {
  CROP_CONFIG,
  FISH_CONFIG,
  LIVESTOCK_CONFIG,
  MarketSellItemKey,
  PROCESSING_RECIPES,
  SUPPLY_PRICES,
  TRUCK_CARGO_ITEMS,
  TruckCargoKey,
} from './types';

export type SeasonType = 'spring' | 'summer' | 'autumn' | 'winter';

export type WeatherType =
  | 'spring_breeze'
  | 'spring_drizzle'
  | 'summer_sun'
  | 'summer_rain'
  | 'autumn_clear'
  | 'winter_frost';

export type MarketTrendDirection = 'up' | 'down' | 'stable';

export const DAYS_PER_SEASON = 3;
export const SEASON_ORDER: SeasonType[] = ['spring', 'summer', 'autumn', 'winter'];
export const MARKET_MIN_MULTIPLIER = 0.8;
export const MARKET_MAX_MULTIPLIER = 1.35;

export interface SeasonMeta {
  type: SeasonType;
  label: string;
  shortLabel: string;
  effectSummary: string;
  cropGrowthMultiplier: number;
  waterDemandMultiplier: number;
  harvestYieldMultiplier: number;
  diseaseRateMultiplier: number;
  vehicleSpeedMultiplier: number;
  skyHex: number;
  fogHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  keyLightHex: number;
  keyLightIntensity: number;
  groundTintHex: number;
}

export const SEASON_META: Record<SeasonType, SeasonMeta> = {
  spring: {
    type: 'spring',
    label: 'Mùa Xuân',
    shortLabel: 'Xuân',
    effectSummary: 'Cây lớn +15% · Bệnh tật -50%',
    cropGrowthMultiplier: 1.15,
    waterDemandMultiplier: 1.0,
    harvestYieldMultiplier: 1.0,
    diseaseRateMultiplier: 0.5,
    vehicleSpeedMultiplier: 1.0,
    skyHex: 0x9bd7ff,
    fogHex: 0xaadfff,
    hemiSkyHex: 0xb7e4ff,
    hemiGroundHex: 0x557544,
    hemiIntensity: 0.78,
    keyLightHex: 0xfff6dc,
    keyLightIntensity: 1.52,
    groundTintHex: 0xf4fff0,
  },
  summer: {
    type: 'summer',
    label: 'Mùa Hạ',
    shortLabel: 'Hạ',
    effectSummary: 'Nước bốc hơi +30% · 25% Mưa rào tưới cây',
    cropGrowthMultiplier: 1.0,
    waterDemandMultiplier: 1.3,
    harvestYieldMultiplier: 1.0,
    diseaseRateMultiplier: 1.0,
    vehicleSpeedMultiplier: 1.0,
    skyHex: 0x7bc8ff,
    fogHex: 0x9ad8ff,
    hemiSkyHex: 0x99dcff,
    hemiGroundHex: 0x5b6436,
    hemiIntensity: 0.75,
    keyLightHex: 0xffe8b0,
    keyLightIntensity: 1.72,
    groundTintHex: 0xfff8de,
  },
  autumn: {
    type: 'autumn',
    label: 'Mùa Thu',
    shortLabel: 'Thu',
    effectSummary: 'Sản lượng cây & cá +15%',
    cropGrowthMultiplier: 1.0,
    waterDemandMultiplier: 1.0,
    harvestYieldMultiplier: 1.15,
    diseaseRateMultiplier: 1.0,
    vehicleSpeedMultiplier: 1.0,
    skyHex: 0xb7d4ec,
    fogHex: 0xcde0ea,
    hemiSkyHex: 0xcbe3f5,
    hemiGroundHex: 0x6b5c34,
    hemiIntensity: 0.72,
    keyLightHex: 0xffdf9e,
    keyLightIntensity: 1.48,
    groundTintHex: 0xffebc4,
  },
  winter: {
    type: 'winter',
    label: 'Mùa Đông',
    shortLabel: 'Đông',
    effectSummary: 'Cây lớn -15% · Xe & Tàu chạy -15%',
    cropGrowthMultiplier: 0.85,
    waterDemandMultiplier: 1.0,
    harvestYieldMultiplier: 1.0,
    diseaseRateMultiplier: 1.0,
    vehicleSpeedMultiplier: 0.85,
    skyHex: 0xc6d8e8,
    fogHex: 0xd4e2ee,
    hemiSkyHex: 0xd6e8ff,
    hemiGroundHex: 0x4f5a63,
    hemiIntensity: 0.76,
    keyLightHex: 0xe6f0ff,
    keyLightIntensity: 1.24,
    groundTintHex: 0xdbeafe,
  },
};

export const WEATHER_META: Record<
  WeatherType,
  {
    label: string;
    shortLabel: string;
    detail: string;
  }
> = {
  spring_breeze: {
    label: 'Nắng ấm gió Xuân',
    shortLabel: 'Nắng ấm',
    detail: 'Cây lớn nhanh +15%, giảm 50% nguy cơ dịch bệnh.',
  },
  spring_drizzle: {
    label: 'Mưa phùn Xuân nhẹ',
    shortLabel: 'Mưa phùn',
    detail: 'Không khí ẩm dịu, cây lớn +15% & giảm 50% dịch bệnh.',
  },
  summer_sun: {
    label: 'Nắng Hạ gay gắt',
    shortLabel: 'Nắng gắt',
    detail: 'Nhu cầu nước tưới tăng +30% trên toàn trang trại.',
  },
  summer_rain: {
    label: 'Mưa rào mùa Hạ',
    shortLabel: 'Mưa rào',
    detail: 'Mưa rào tưới ướt tự động toàn bộ ô ruộng đang trồng!',
  },
  autumn_clear: {
    label: 'Thu vàng nắng dịu',
    shortLabel: 'Thu mát',
    detail: 'Thu hoạch cây trồng & thủy sản tăng +15% sản lượng.',
  },
  winter_frost: {
    label: 'Đông rét sương giá',
    shortLabel: 'Rét đậm',
    detail: 'Cây sinh trưởng -15%, tốc độ Xe tải & Tàu cá -15%.',
  },
};

export interface MarketPriceSnapshotItem {
  key: MarketSellItemKey;
  label: string;
  unit: string;
  isTruckCargo: boolean;
  baseMarketPrice: number;
  baseSupermarketPrice: number;
  dynamicMarketPrice: number;
  dynamicSupermarketPrice: number;
  multiplier: number;
  prevMultiplier: number;
  trend: MarketTrendDirection;
  soldYesterday: number;
  soldToday: number;
  history: number[];
  tomorrowForecast: MarketTrendDirection;
  tomorrowReason: string;
}

export interface SavedMarketEconomyState {
  multipliers?: Partial<Record<MarketSellItemKey, number>>;
  prevMultipliers?: Partial<Record<MarketSellItemKey, number>>;
  dailySoldVolumes?: Partial<Record<MarketSellItemKey, number>>;
  yesterdaySoldVolumes?: Partial<Record<MarketSellItemKey, number>>;
  priceHistory?: Partial<Record<MarketSellItemKey, number[]>>;
  tomorrowForecasts?: Partial<Record<MarketSellItemKey, MarketTrendDirection>>;
  tomorrowReasons?: Partial<Record<MarketSellItemKey, string>>;
}

export const DYNAMIC_MARKET_KEYS: MarketSellItemKey[] = [
  'wheat',
  'corn',
  'carrot',
  'tomato',
  'potato',
  'eggs',
  'milk',
  'flour',
  'bread',
  'cheese',
  'pangasius',
  'carp',
  'straw',
  'freshGrass',
];

const MARKET_ITEM_META: Record<
  MarketSellItemKey,
  {
    label: string;
    unit: string;
    baseMarketPrice: number;
    baseSupermarketPrice: number;
    isTruckCargo: boolean;
    peakSeasons: SeasonType[];
    highSupplyThreshold: number;
  }
> = {
  wheat: {
    label: 'Lúa mì',
    unit: 'bó',
    baseMarketPrice: CROP_CONFIG.wheat.sellPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'wheat')?.supermarketPrice ?? CROP_CONFIG.wheat.sellPrice,
    isTruckCargo: true,
    peakSeasons: ['winter', 'autumn'],
    highSupplyThreshold: 36,
  },
  corn: {
    label: 'Ngô',
    unit: 'bắp',
    baseMarketPrice: CROP_CONFIG.corn.sellPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'corn')?.supermarketPrice ?? CROP_CONFIG.corn.sellPrice,
    isTruckCargo: true,
    peakSeasons: ['winter'],
    highSupplyThreshold: 32,
  },
  carrot: {
    label: 'Cà rốt',
    unit: 'củ',
    baseMarketPrice: CROP_CONFIG.carrot.sellPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'carrot')?.supermarketPrice ?? CROP_CONFIG.carrot.sellPrice,
    isTruckCargo: true,
    peakSeasons: ['winter', 'spring'],
    highSupplyThreshold: 28,
  },
  tomato: {
    label: 'Cà chua',
    unit: 'quả',
    baseMarketPrice: CROP_CONFIG.tomato.sellPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'tomato')?.supermarketPrice ?? CROP_CONFIG.tomato.sellPrice,
    isTruckCargo: true,
    peakSeasons: ['winter'],
    highSupplyThreshold: 26,
  },
  potato: {
    label: 'Khoai tây',
    unit: 'củ',
    baseMarketPrice: CROP_CONFIG.potato.sellPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'potato')?.supermarketPrice ?? CROP_CONFIG.potato.sellPrice,
    isTruckCargo: true,
    peakSeasons: ['winter', 'summer'],
    highSupplyThreshold: 24,
  },
  eggs: {
    label: 'Trứng gà',
    unit: 'vỉ',
    baseMarketPrice: LIVESTOCK_CONFIG.chicken_coop.productPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'eggs')?.supermarketPrice ??
      LIVESTOCK_CONFIG.chicken_coop.productPrice,
    isTruckCargo: true,
    peakSeasons: ['spring', 'winter'],
    highSupplyThreshold: 22,
  },
  milk: {
    label: 'Sữa bò',
    unit: 'thùng',
    baseMarketPrice: LIVESTOCK_CONFIG.cow_barn.productPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'milk')?.supermarketPrice ??
      LIVESTOCK_CONFIG.cow_barn.productPrice,
    isTruckCargo: true,
    peakSeasons: ['summer', 'spring'],
    highSupplyThreshold: 20,
  },
  flour: {
    label: 'Bột mì',
    unit: 'bao',
    baseMarketPrice: PROCESSING_RECIPES.flour.sellPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'flour')?.supermarketPrice ??
      PROCESSING_RECIPES.flour.sellPrice,
    isTruckCargo: true,
    peakSeasons: ['summer', 'autumn'],
    highSupplyThreshold: 20,
  },
  bread: {
    label: 'Bánh mì',
    unit: 'khay',
    baseMarketPrice: PROCESSING_RECIPES.bread.sellPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'bread')?.supermarketPrice ??
      PROCESSING_RECIPES.bread.sellPrice,
    isTruckCargo: true,
    peakSeasons: ['summer', 'winter'],
    highSupplyThreshold: 18,
  },
  cheese: {
    label: 'Phô mai',
    unit: 'bánh',
    baseMarketPrice: PROCESSING_RECIPES.cheese.sellPrice,
    baseSupermarketPrice:
      TRUCK_CARGO_ITEMS.find((d) => d.key === 'cheese')?.supermarketPrice ??
      PROCESSING_RECIPES.cheese.sellPrice,
    isTruckCargo: true,
    peakSeasons: ['autumn', 'winter'],
    highSupplyThreshold: 16,
  },
  pangasius: {
    label: 'Cá Tra',
    unit: 'con',
    baseMarketPrice: FISH_CONFIG.pangasius.marketPrice,
    baseSupermarketPrice: FISH_CONFIG.pangasius.seafoodPlantPrice,
    isTruckCargo: true,
    peakSeasons: ['summer', 'spring'],
    highSupplyThreshold: 30,
  },
  carp: {
    label: 'Cá Chép',
    unit: 'con',
    baseMarketPrice: FISH_CONFIG.carp.marketPrice,
    baseSupermarketPrice: FISH_CONFIG.carp.seafoodPlantPrice,
    isTruckCargo: true,
    peakSeasons: ['autumn', 'winter'],
    highSupplyThreshold: 24,
  },
  straw: {
    label: 'Rơm rạ',
    unit: 'bó',
    baseMarketPrice: SUPPLY_PRICES.strawSell,
    baseSupermarketPrice: SUPPLY_PRICES.strawSell,
    isTruckCargo: false,
    peakSeasons: ['winter'],
    highSupplyThreshold: 40,
  },
  freshGrass: {
    label: 'Cỏ tươi',
    unit: 'bó',
    baseMarketPrice: SUPPLY_PRICES.freshGrassSell,
    baseSupermarketPrice: SUPPLY_PRICES.freshGrassSell,
    isTruckCargo: false,
    peakSeasons: ['winter', 'summer'],
    highSupplyThreshold: 40,
  },
  chickenFeed: {
    label: 'Cám gà',
    unit: 'bao',
    baseMarketPrice: SUPPLY_PRICES.chickenFeedSell,
    baseSupermarketPrice: SUPPLY_PRICES.chickenFeedSell,
    isTruckCargo: false,
    peakSeasons: [],
    highSupplyThreshold: 50,
  },
  fishFeed: {
    label: 'Thức ăn cá',
    unit: 'bao',
    baseMarketPrice: SUPPLY_PRICES.fishFeedSell,
    baseSupermarketPrice: SUPPLY_PRICES.fishFeedSell,
    isTruckCargo: false,
    peakSeasons: [],
    highSupplyThreshold: 50,
  },
  specialFishFeed: {
    label: 'Thức ăn cá chuyên biệt',
    unit: 'bao',
    baseMarketPrice: SUPPLY_PRICES.specialFishFeedSell,
    baseSupermarketPrice: SUPPLY_PRICES.specialFishFeedSell,
    isTruckCargo: false,
    peakSeasons: [],
    highSupplyThreshold: 50,
  },
};

export function getSeasonForDay(gameDay: number): {
  season: SeasonType;
  seasonDay: number;
  year: number;
} {
  const safeDay = Math.max(1, Math.floor(gameDay));
  const zeroIdx = safeDay - 1;
  const totalSeasonBlocks = Math.floor(zeroIdx / DAYS_PER_SEASON);
  const season = SEASON_ORDER[totalSeasonBlocks % SEASON_ORDER.length];
  const seasonDay = (zeroIdx % DAYS_PER_SEASON) + 1;
  const year = Math.floor(zeroIdx / (DAYS_PER_SEASON * SEASON_ORDER.length)) + 1;
  return { season, seasonDay, year };
}

export function rollWeatherForSeason(season: SeasonType): WeatherType {
  if (season === 'spring') {
    return Math.random() < 0.3 ? 'spring_drizzle' : 'spring_breeze';
  }
  if (season === 'summer') {
    return Math.random() < 0.25 ? 'summer_rain' : 'summer_sun';
  }
  if (season === 'autumn') {
    return 'autumn_clear';
  }
  return 'winter_frost';
}

function clampMultiplier(val: number): number {
  return Math.round(Math.max(MARKET_MIN_MULTIPLIER, Math.min(MARKET_MAX_MULTIPLIER, val)) * 100) / 100;
}

export class MarketEconomy {
  private multipliers: Partial<Record<MarketSellItemKey, number>> = {};
  private prevMultipliers: Partial<Record<MarketSellItemKey, number>> = {};
  private dailySoldVolumes: Partial<Record<MarketSellItemKey, number>> = {};
  private yesterdaySoldVolumes: Partial<Record<MarketSellItemKey, number>> = {};
  private priceHistory: Partial<Record<MarketSellItemKey, number[]>> = {};
  private tomorrowForecasts: Partial<Record<MarketSellItemKey, MarketTrendDirection>> = {};
  private tomorrowReasons: Partial<Record<MarketSellItemKey, string>> = {};

  constructor() {
    this.resetDefaults('spring');
  }

  public resetDefaults(initialSeason: SeasonType = 'spring'): void {
    this.multipliers = {};
    this.prevMultipliers = {};
    this.dailySoldVolumes = {};
    this.yesterdaySoldVolumes = {};
    this.priceHistory = {};
    this.tomorrowForecasts = {};
    this.tomorrowReasons = {};

    for (const key of DYNAMIC_MARKET_KEYS) {
      const def = MARKET_ITEM_META[key];
      const baseJitter = def.peakSeasons.includes(initialSeason) ? 1.08 : 1.0;
      const mult = clampMultiplier(baseJitter + (Math.random() - 0.5) * 0.08);
      this.multipliers[key] = mult;
      this.prevMultipliers[key] = 1.0;
      this.dailySoldVolumes[key] = 0;
      this.yesterdaySoldVolumes[key] = 0;
      this.priceHistory[key] = [mult];
    }
    this.refreshTomorrowForecasts(initialSeason);
  }

  public getMultiplier(key: MarketSellItemKey): number {
    return this.multipliers[key] ?? 1.0;
  }

  public getDynamicPrice(basePrice: number, key: MarketSellItemKey): number {
    const mult = this.getMultiplier(key);
    return Math.max(1, Math.round(basePrice * mult));
  }

  public recordSale(key: MarketSellItemKey, qty: number): void {
    const clean = Math.max(0, Math.floor(qty));
    if (clean <= 0) return;
    this.dailySoldVolumes[key] = (this.dailySoldVolumes[key] ?? 0) + clean;
  }

  public advanceDay(nextSeason: SeasonType): {
    peakItems: Array<{ key: MarketSellItemKey; label: string; multiplier: number }>;
  } {
    const peakItems: Array<{ key: MarketSellItemKey; label: string; multiplier: number }> = [];

    for (const key of DYNAMIC_MARKET_KEYS) {
      const def = MARKET_ITEM_META[key];
      const current = this.getMultiplier(key);
      this.prevMultipliers[key] = current;

      const soldToday = Math.max(0, Math.floor(this.dailySoldVolumes[key] ?? 0));
      this.yesterdaySoldVolumes[key] = soldToday;
      this.dailySoldVolumes[key] = 0;

      // Supply-Demand & Seasonal Pricing Model
      let target = 1.0;
      const isPeakSeason = def.peakSeasons.includes(nextSeason);

      if (soldToday >= def.highSupplyThreshold) {
        // Heavy oversupply yesterday drives price down to 0.80x - 0.90x
        const excessRatio = Math.min(1, (soldToday - def.highSupplyThreshold) / Math.max(12, def.highSupplyThreshold));
        target = 0.89 - excessRatio * 0.09;
      } else if (soldToday === 0) {
        // Scarce goods surge cleanly toward 1.12x - 1.32x
        target = isPeakSeason ? 1.24 + Math.random() * 0.11 : 1.12 + Math.random() * 0.14;
      } else if (soldToday <= Math.max(4, Math.floor(def.highSupplyThreshold * 0.25))) {
        // Low supply + moderate demand leans upward
        target = (isPeakSeason ? 1.18 : 1.08) + (Math.random() - 0.25) * 0.12;
      } else {
        // Normal market equilibrium with seasonal bias & gentle swing
        const supplyRatio = soldToday / def.highSupplyThreshold;
        target = (isPeakSeason ? 1.14 : 1.02) - supplyRatio * 0.14 + (Math.random() - 0.5) * 0.14;
      }

      // Smooth step while still allowing strong peak/oversupply moves
      const blended = current * 0.28 + target * 0.72;
      const nextMult = clampMultiplier(blended);
      this.multipliers[key] = nextMult;

      const hist = this.priceHistory[key] ?? [];
      hist.push(nextMult);
      if (hist.length > 7) {
        hist.splice(0, hist.length - 7);
      }
      this.priceHistory[key] = hist;

      if (nextMult >= 1.2) {
        peakItems.push({ key, label: def.label, multiplier: nextMult });
      }
    }

    peakItems.sort((a, b) => b.multiplier - a.multiplier);
    this.refreshTomorrowForecasts(nextSeason);
    return { peakItems };
  }

  public refreshTomorrowForecasts(currentSeason: SeasonType): void {
    for (const key of DYNAMIC_MARKET_KEYS) {
      const def = MARKET_ITEM_META[key];
      const soldToday = Math.max(0, Math.floor(this.dailySoldVolumes[key] ?? 0));
      const curMult = this.getMultiplier(key);
      const isPeakSeason = def.peakSeasons.includes(currentSeason);

      let forecast: MarketTrendDirection = 'stable';
      let reason = 'Cung cầu cân bằng';

      if (soldToday >= def.highSupplyThreshold * 0.85) {
        forecast = 'down';
        reason = 'Bán ra nhiều · Dư cung';
      } else if (soldToday === 0 && curMult < 1.28) {
        forecast = 'up';
        reason = isPeakSeason ? 'Khan hàng đúng mùa cao điểm' : 'Nguồn cung khan hiếm';
      } else if (isPeakSeason && curMult < 1.2) {
        forecast = 'up';
        reason = `Nhu cầu ${SEASON_META[currentSeason].label} tăng`;
      } else if (curMult >= 1.26 && soldToday >= 6) {
        forecast = 'down';
        reason = 'Chốt lời mạnh · Hạ nhiệt nhẹ';
      } else if (curMult <= 0.88 && soldToday < def.highSupplyThreshold * 0.4) {
        forecast = 'up';
        reason = 'Giá đáy · Phục hồi';
      }

      this.tomorrowForecasts[key] = forecast;
      this.tomorrowReasons[key] = reason;
    }
  }

  public getPeakTruckItems(threshold = 1.2): Array<{
    key: TruckCargoKey;
    multiplier: number;
    dynamicSupermarketPrice: number;
  }> {
    const results: Array<{
      key: TruckCargoKey;
      multiplier: number;
      dynamicSupermarketPrice: number;
    }> = [];
    for (const def of TRUCK_CARGO_ITEMS) {
      const mult = this.getMultiplier(def.key);
      if (mult >= threshold) {
        results.push({
          key: def.key,
          multiplier: mult,
          dynamicSupermarketPrice: this.getDynamicPrice(def.supermarketPrice, def.key),
        });
      }
    }
    results.sort((a, b) => b.multiplier - a.multiplier);
    return results;
  }

  public getSnapshots(currentSeason: SeasonType): MarketPriceSnapshotItem[] {
    this.refreshTomorrowForecasts(currentSeason);
    return DYNAMIC_MARKET_KEYS.map((key) => {
      const def = MARKET_ITEM_META[key];
      const multiplier = this.getMultiplier(key);
      const prevMultiplier = this.prevMultipliers[key] ?? 1.0;
      const diff = multiplier - prevMultiplier;
      const trend: MarketTrendDirection =
        diff >= 0.03 ? 'up' : diff <= -0.03 ? 'down' : 'stable';
      return {
        key,
        label: def.label,
        unit: def.unit,
        isTruckCargo: def.isTruckCargo,
        baseMarketPrice: def.baseMarketPrice,
        baseSupermarketPrice: def.baseSupermarketPrice,
        dynamicMarketPrice: this.getDynamicPrice(def.baseMarketPrice, key),
        dynamicSupermarketPrice: this.getDynamicPrice(def.baseSupermarketPrice, key),
        multiplier,
        prevMultiplier,
        trend,
        soldYesterday: this.yesterdaySoldVolumes[key] ?? 0,
        soldToday: this.dailySoldVolumes[key] ?? 0,
        history: [...(this.priceHistory[key] ?? [multiplier])],
        tomorrowForecast: this.tomorrowForecasts[key] ?? 'stable',
        tomorrowReason: this.tomorrowReasons[key] ?? 'Cung cầu cân bằng',
      };
    });
  }

  public serialize(): SavedMarketEconomyState {
    return {
      multipliers: { ...this.multipliers },
      prevMultipliers: { ...this.prevMultipliers },
      dailySoldVolumes: { ...this.dailySoldVolumes },
      yesterdaySoldVolumes: { ...this.yesterdaySoldVolumes },
      priceHistory: Object.fromEntries(
        Object.entries(this.priceHistory).map(([k, v]) => [k, [...(v ?? [])]]),
      ),
      tomorrowForecasts: { ...this.tomorrowForecasts },
      tomorrowReasons: { ...this.tomorrowReasons },
    };
  }

  public restore(data: SavedMarketEconomyState | undefined, currentSeason: SeasonType): void {
    this.resetDefaults(currentSeason);
    if (!data) return;

    for (const key of DYNAMIC_MARKET_KEYS) {
      const m = data.multipliers?.[key];
      if (typeof m === 'number' && Number.isFinite(m)) {
        this.multipliers[key] = clampMultiplier(m);
      }
      const pm = data.prevMultipliers?.[key];
      if (typeof pm === 'number' && Number.isFinite(pm)) {
        this.prevMultipliers[key] = clampMultiplier(pm);
      }
      const dv = data.dailySoldVolumes?.[key];
      if (typeof dv === 'number' && Number.isFinite(dv)) {
        this.dailySoldVolumes[key] = Math.max(0, Math.floor(dv));
      }
      const yv = data.yesterdaySoldVolumes?.[key];
      if (typeof yv === 'number' && Number.isFinite(yv)) {
        this.yesterdaySoldVolumes[key] = Math.max(0, Math.floor(yv));
      }
      const hist = data.priceHistory?.[key];
      if (Array.isArray(hist) && hist.length > 0) {
        this.priceHistory[key] = hist
          .filter((x): x is number => typeof x === 'number' && Number.isFinite(x))
          .slice(-7)
          .map(clampMultiplier);
      }
    }
    this.refreshTomorrowForecasts(currentSeason);
  }
}
