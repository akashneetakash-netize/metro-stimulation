export const GEO_CONFIG = {
  LAT0: 13.06,
  LON0: 80.24,
  KX: 1084,
  KZ: 1106,
  VIEW: 60,
};

export const SIM_CONFIG = {
  CAR_L: 0.92,
  CARS: 4,
  TRAIN_L: 0.92 * 4,
  TRACK_O: 0.42,
  CAPACITY: 1276,
  VMAX: 0.18,
  ACC: 0.011,
  DEC: 0.012,
  SERVICE_START: 5 * 3600,   // 05:00 IST
  LAST_DEP: 23 * 3600,        // 23:00 IST
  BASE_PASSENGER_RATE: 5.2,
};

export const FARE_SLABS = [
  { maxKm: 2, fare: 10 },
  { maxKm: 5, fare: 20 },
  { maxKm: 12, fare: 30 },
  { maxKm: 21, fare: 40 },
  { maxKm: Infinity, fare: 50 },
];
