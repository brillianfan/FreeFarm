export const EAST_ROAD = {
  startX: 10,
  endX: 107,
  centerZ: -0.5,
  width: 3,
};

export const EAST_TOWN_BUILDINGS = {
  supermarket: { x: 76.5, z: -11.65, rotationY: 0 },
  residentialArea: { x: 76.5, z: 9.675, rotationY: Math.PI },
  fineDining: { x: 94, z: -10.875, rotationY: 0 },
  grandHotel: { x: 108, z: -11.075, rotationY: 0 },
  seafoodPlant: { x: 100, z: 18.2, rotationY: Math.PI },
};

export const EAST_TOWN_BAYS = {
  supermarket: { x: 76.5, z: -4.5, width: 6.4, depth: 4 },
  residentialArea: { x: 76.5, z: 3.8, width: 6.4, depth: 4 },
  fineDining: { x: 94, z: -4.5, width: 6.4, depth: 4 },
  grandHotel: { x: 104.5, z: -4.5, width: 6.4, depth: 4 },
  seafoodPlant: { x: 100, z: 11.5, width: 7.2, depth: 4.4 },
};

export const SEAFOOD_ROAD_SPUR = {
  x: 100,
  startZ: -0.5,
  endZ: 10.2,
  width: 3.15,
};

export function getEastTownDeliveryBay(
  targetArea: 'supermarket' | 'fine_dining' | 'grand_hotel' | 'residential_area' | 'seafood_plant',
) {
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
