export type RoundingRule = "nearest_5" | "nearest_10" | "ceil_5" | "exact";
export type PricingMethod = "fixed" | "distance";
export type TripType = "one_way" | "round_trip";
export type ReturnOption = "wait_and_return" | "return_later";

export interface FareSettingsConfig {
  minimumFare: number;
  minimumFareDistanceKm: number;
  perKmRate: number;
  roundingRule: RoundingRule;
  waitingFreeMinutes?: number;
  waitingChargePerMin?: number;
  nightChargeMultiplier?: number;
  additionalStopCharge?: number;
}

export interface FareCalculationInput {
  distanceKm: number;
  pricingMethod: PricingMethod;
  fixedFare?: number | null;
  settings: FareSettingsConfig;
  tripType?: TripType;
  returnOption?: ReturnOption;
  waitingEnabled?: boolean;
  waitingMinutes?: number;
  isNight?: boolean;
  additionalStopsCount?: number;
}

export interface FareCalculationResult {
  estimatedFare: number;
  outwardFare: number;
  returnFare: number;
  pricingMethod: PricingMethod;
  tripType: TripType;
  returnOption?: ReturnOption;
  baseFareComponent: number;
  extraDistanceKm: number;
  extraDistanceCharge: number;
  waitingCharge: number;
  billableWaitingMinutes: number;
  additionalStopsCharge: number;
  isEstimate: boolean;
}

export function applyRounding(amount: number, rule: RoundingRule): number {
  if (amount <= 0) return 0;
  switch (rule) {
    case "nearest_5":
      return Math.round(amount / 5) * 5;
    case "nearest_10":
      return Math.round(amount / 10) * 10;
    case "ceil_5":
      return Math.ceil(amount / 5) * 5;
    case "exact":
    default:
      return Math.round(amount);
  }
}

/**
 * Core fare calculation engine:
 * - One-way outward fare: fixedFare if fixed, else minimumFare + max(0, distance - minimumFareDistanceKm) * perKmRate
 * - Round-trip: outwardFare + returnFare (+ waitingCharge if waitingEnabled)
 * - Waiting charge: never applied when waitingEnabled is false; deducts waitingFreeMinutes first.
 */
export function calculateEstimatedFare(
  input: FareCalculationInput
): FareCalculationResult {
  const {
    distanceKm,
    pricingMethod,
    fixedFare,
    settings,
    tripType = "one_way",
    returnOption = "wait_and_return",
    waitingEnabled = false,
    waitingMinutes = 0,
    isNight = false,
    additionalStopsCount = 0,
  } = input;

  const safeDistance = Math.max(0, distanceKm);
  let outwardFare = 0;
  let baseFareComponent = settings.minimumFare;
  let extraKm = 0;
  let extraCharge = 0;

  if (
    pricingMethod === "fixed" &&
    fixedFare !== null &&
    fixedFare !== undefined &&
    fixedFare >= 0
  ) {
    outwardFare = Math.round(fixedFare);
    baseFareComponent = outwardFare;
  } else {
    extraKm = Math.max(0, safeDistance - settings.minimumFareDistanceKm);
    extraCharge = extraKm * settings.perKmRate;
    const rawDistanceFare = settings.minimumFare + extraCharge;
    const nightMult =
      isNight && settings.nightChargeMultiplier && settings.nightChargeMultiplier > 1
        ? settings.nightChargeMultiplier
        : 1;
    outwardFare = applyRounding(rawDistanceFare * nightMult, settings.roundingRule);
  }

  const returnFare = tripType === "round_trip" ? outwardFare : 0;

  let billableWaitingMinutes = 0;
  let waitingCharge = 0;
  if (waitingEnabled && waitingMinutes > 0 && (settings.waitingChargePerMin ?? 0) > 0) {
    const freeMins = Math.max(0, settings.waitingFreeMinutes ?? 0);
    billableWaitingMinutes = Math.max(0, waitingMinutes - freeMins);
    waitingCharge = Math.round(
      billableWaitingMinutes * (settings.waitingChargePerMin ?? 0)
    );
  }

  const additionalStopsCharge =
    additionalStopsCount > 0 && (settings.additionalStopCharge ?? 0) > 0
      ? Math.round(additionalStopsCount * (settings.additionalStopCharge ?? 0))
      : 0;

  const estimatedFare =
    outwardFare + returnFare + waitingCharge + additionalStopsCharge;

  return {
    estimatedFare,
    outwardFare,
    returnFare,
    pricingMethod,
    tripType,
    returnOption: tripType === "round_trip" ? returnOption : undefined,
    baseFareComponent: Math.round(baseFareComponent),
    extraDistanceKm: Number(extraKm.toFixed(2)),
    extraDistanceCharge: Math.round(extraCharge),
    waitingCharge,
    billableWaitingMinutes,
    additionalStopsCharge,
    isEstimate: true,
  };
}
