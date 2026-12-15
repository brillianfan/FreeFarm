export const EAST_ROAD = {
  startX: 10,
  endX: 111.5,
  centerZ: -0.5,
  width: 3.4,
};

export const BARN_LOADING_BAY = {
  x: 15.8,
  z: 0.25,
  width: 7.6,
  depth: 6.9,
  lanes: [
    { x: 15.8, z: -2.0 },
    { x: 15.8, z: 0.25 },
    { x: 15.8, z: 2.5 },
  ] as const,
};

export const MACHINERY_YARD = {
  x: 8.9,
  z: 10.6,
  width: 6.4,
  depth: 4.4,
} as const;

export const TRUCK_PARKING_LOT = {
  x: 63.2,
  z: 15.2,
  width: 16.4,
  depth: 8.4,
  feederRoad: {
    x: 63.2,
    startZ: -0.5,
    endZ: 12.6,
    width: 4.6,
  },
  slots: [
    { x: 56.8, z: 15.0 },
    { x: 60.0, z: 15.0 },
    { x: 63.2, z: 15.0 },
    { x: 66.4, z: 15.0 },
    { x: 69.6, z: 15.0 },
  ] as const,
} as const;

export function getTruckParkingSlotPosition(slotIndex: number): { x: number; z: number } {
  const safe = Math.max(0, Math.min(TRUCK_PARKING_LOT.slots.length - 1, Math.floor(slotIndex)));
  return TRUCK_PARKING_LOT.slots[safe];
}

export function getTruckParkingSlotRotationY(): number {
  return Math.PI;
}

export const FARM_ZONE_BUILDINGS = {
  office: { x: 21.2, z: 12.2, rotationY: Math.PI },
  researchLab: { x: 14.5, z: 15.6, rotationY: Math.PI },
  canteen: { x: 35.2, z: 15.2, rotationY: Math.PI },
  fishWarehouse: { x: 4.5, z: 32.0, rotationY: Math.PI },
  fishRestArea: { x: 4.5, z: 39.8 },
  coldStorage: { x: -4.2, z: -18.0, rotationY: Math.PI },
} as const;

export const EAST_TOWN_BUILDINGS = {
  supermarket: { x: 76.5, z: -11.65, rotationY: 0 },
  residentialArea: { x: 76.5, z: 9.675, rotationY: Math.PI },
  fineDining: { x: 94, z: -10.875, rotationY: 0 },
  grandHotel: { x: 108, z: -11.075, rotationY: 0 },
  seafoodPlant: { x: 100, z: 18.2, rotationY: Math.PI },
};

export const EAST_TOWN_BAYS = {
  supermarket: { x: 76.5, z: -4.1, width: 9.0, depth: 5.2 },
  residentialArea: { x: 76.5, z: 3.4, width: 8.8, depth: 5.2 },
  fineDining: { x: 93.2, z: -4.1, width: 8.8, depth: 5.2 },
  grandHotel: { x: 105.5, z: -4.1, width: 8.8, depth: 5.2 },
  seafoodPlant: { x: 100, z: 11.6, width: 9.6, depth: 5.2 },
};

export const SEAFOOD_ROAD_SPUR = {
  x: 100,
  startZ: -0.5,
  endZ: 10.2,
  width: 3.4,
};

export const AQUACULTURE_PIER = {
  x: 34.8,
  z: 25.2,
  boatDockX: 34.8,
  boatDockZ: 22.8,
  farmerPointX: 34.8,
  farmerPointZ: 27.0,
} as const;

export const FISH_BOAT_MOOR = {
  x: 42.0,
  z: 22.8,
  rotationY: Math.PI / 2,
} as const;

export const SEAFOOD_PLANT_HARBOR = {
  x: 100.5,
  z: 26.3,
  rotationY: Math.PI / 2,
} as const;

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

export function getLoadingBayLanePosition(lane: 0 | 1 | 2): { x: number; z: number } {
  return BARN_LOADING_BAY.lanes[lane] ?? BARN_LOADING_BAY.lanes[0];
}

export function getLoadingBayExitRotationY(): number {
  return Math.PI / 2;
}

export function getEastTownExitRotationY(targetArea: EastTownDeliveryArea): number {
  if (targetArea === 'seafood_plant') {
    return Math.PI;
  }
  return -Math.PI / 2;
}

export function getEastTownDeliveryLane(
  targetArea: EastTownDeliveryArea,
  lane: 0 | 1 | 2,
): { x: number; z: number } {
  const safeLane = (lane % 2) as 0 | 1;
  const bay = getEastTownDeliveryBay(targetArea);
  if (targetArea === 'seafood_plant') {
    return {
      x: safeLane === 0 ? bay.x - 2.3 : bay.x + 2.3,
      z: bay.z + 0.1,
    };
  }
  if (targetArea === 'residential_area') {
    return {
      x: bay.x,
      z: safeLane === 0 ? bay.z + 1.15 : bay.z - 1.15,
    };
  }
  return {
    x: bay.x,
    z: safeLane === 0 ? bay.z - 1.15 : bay.z + 1.15,
  };
}

export const MOTORBIKE_PARKING_LOT = {
  x: 28.0,
  z: 15.0,
  width: 5.6,
  depth: 3.4,
  apronX: 28.0,
  apronZ: 12.4,
  apronWidth: 5.4,
  apronDepth: 2.6,
  slots: [
    { x: 26.0, z: 15.4 },
    { x: 26.8, z: 15.4 },
    { x: 27.6, z: 15.4 },
    { x: 28.4, z: 15.4 },
    { x: 29.2, z: 15.4 },
    { x: 30.0, z: 15.4 },
  ] as const,
} as const;

export function getMotorbikeParkingSlotPosition(slotIndex: number): { x: number; z: number } {
  const idx = ((slotIndex % MOTORBIKE_PARKING_LOT.slots.length) + MOTORBIKE_PARKING_LOT.slots.length) %
    MOTORBIKE_PARKING_LOT.slots.length;
  return MOTORBIKE_PARKING_LOT.slots[idx];
}

export function getMotorbikeParkingSlotRotationY(): number {
  return Math.PI;
}

