export const EAST_ROAD = {
  startX: 10,
  endX: 110.5,
  centerZ: -0.5,
  width: 3,
};

export const BARN_LOADING_BAY = {
  x: 13.0,
  z: 0.4,
  width: 5.8,
  depth: 4.7,
  lanes: [
    { x: 12.8, z: -0.85 },
    { x: 12.8, z: 1.55 },
  ] as const,
};

export const EAST_TOWN_BUILDINGS = {
  supermarket: { x: 76.5, z: -11.65, rotationY: 0 },
  residentialArea: { x: 76.5, z: 9.675, rotationY: Math.PI },
  fineDining: { x: 94, z: -10.875, rotationY: 0 },
  grandHotel: { x: 108, z: -11.075, rotationY: 0 },
  seafoodPlant: { x: 100, z: 18.2, rotationY: Math.PI },
};

export const EAST_TOWN_BAYS = {
  supermarket: { x: 76.5, z: -4.3, width: 8.6, depth: 4.8 },
  residentialArea: { x: 76.5, z: 3.5, width: 8.4, depth: 4.8 },
  fineDining: { x: 93.2, z: -4.3, width: 8.2, depth: 4.8 },
  grandHotel: { x: 105.5, z: -4.3, width: 8.2, depth: 4.8 },
  seafoodPlant: { x: 100, z: 11.6, width: 9.4, depth: 5.0 },
};

export const SEAFOOD_ROAD_SPUR = {
  x: 100,
  startZ: -0.5,
  endZ: 10.2,
  width: 3.15,
};

export type EastTownDeliveryArea =
  | 'supermarket'
  | 'fine_dining'
  | 'grand_hotel'
  | 'residential_area'
  | 'seafood_plant';

export function getEastTownDeliveryBay(targetArea: EastTownDeliveryArea) {
  switch (targetArea) {
    case 'supermarket':
      return EAST_TOWN_BAYS.supermarket;
    case 'fine_dining':
      return EAST_TOWN_BAYS.fineDining;
    case 'grand_hotel':
      return EAST_TOWN_BAYS.grandHotel;
    case 'residential_area':
      return EAST_TOWN_BAYS.residentialArea;
    case 'seafood_plant':
      return EAST_TOWN_BAYS.seafoodPlant;
  }
}

export function getLoadingBayLanePosition(lane: 0 | 1): { x: number; z: number } {
  return BARN_LOADING_BAY.lanes[lane] ?? BARN_LOADING_BAY.lanes[0];
}

export function getEastTownDeliveryLane(
  targetArea: EastTownDeliveryArea,
  lane: 0 | 1,
): { x: number; z: number } {
  const bay = getEastTownDeliveryBay(targetArea);
  if (targetArea === 'seafood_plant') {
    return {
      x: lane === 0 ? bay.x - 2.3 : bay.x + 2.3,
      z: bay.z + 0.2,
    };
  }
  if (targetArea === 'residential_area') {
    return {
      x: bay.x,
      z: lane === 0 ? bay.z + 1.15 : bay.z - 1.15,
    };
  }
  return {
    x: bay.x,
    z: lane === 0 ? bay.z - 1.1 : bay.z + 1.2,
  };
}
