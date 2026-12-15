export type RoundingRule = "nearest_5" | "nearest_10" | "ceil_5" | "exact";
export type PricingMethod = "fixed" | "distance";

export interface FareSettingsConfig {
  minimumFare: number;
  minimumFareDistanceKm: number;
  perKmRate: number;
  roundingRule: RoundingRule;
  waitingChargePerMin?: number;
  nightChargeMultiplier?: number;
}

export interface FareCalculationInput {
  distanceKm: number;
  pricingMethod: PricingMethod;
  fixedFare?: number | null;
  settings: FareSettingsConfig;
  isNight?: boolean;
  waitingMinutes?: number;
}

export interface FareCalculationResult {
  estimatedFare: number;
  pricingMethod: PricingMethod;
  baseFareComponent: number;
  extraDistanceKm: number;
  extraDistanceCharge: number;
  waitingCharge: number;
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
 * - Fixed destinations return the configured fixedFare directly.
 * - Distance-based: minimumFare + max(0, distance - minimumFareDistanceKm) * perKmRate
 * - Optional waiting charges and night multiplier only if configured.
 */
export function calculateEstimatedFare(
  input: FareCalculationInput
): FareCalculationResult {
  const {
    distanceKm,
    pricingMethod,
    fixedFare,
    settings,
    isNight = false,
    waitingMinutes = 0,
  } = input;

  if (pricingMethod === "fixed" && fixedFare !== null && fixedFare !== undefined && fixedFare >= 0) {
    return {
      estimatedFare: Math.round(fixedFare),
      pricingMethod: "fixed",
      baseFareComponent: Math.round(fixedFare),
      extraDistanceKm: 0,
      extraDistanceCharge: 0,
      waitingCharge: 0,
      isEstimate: true,
    };
  }

  const safeDistance = Math.max(0, distanceKm);
  const extraKm = Math.max(0, safeDistance - settings.minimumFareDistanceKm);
  const extraCharge = extraKm * settings.perKmRate;
  const rawDistanceFare = settings.minimumFare + extraCharge;

  const nightMult =
    isNight && settings.nightChargeMultiplier && settings.nightChargeMultiplier > 1
      ? settings.nightChargeMultiplier
      : 1;

  const waitingCharge =
    waitingMinutes > 0 && settings.waitingChargePerMin && settings.waitingChargePerMin > 0
      ? waitingMinutes * settings.waitingChargePerMin
      : 0;

  const totalRaw = rawDistanceFare * nightMult + waitingCharge;
  const rounded = applyRounding(totalRaw, settings.roundingRule);

  return {
    estimatedFare: rounded,
    pricingMethod: "distance",
    baseFareComponent: settings.minimumFare,
    extraDistanceKm: Number(extraKm.toFixed(2)),
    extraDistanceCharge: Math.round(extraCharge),
    waitingCharge: Math.round(waitingCharge),
    isEstimate: true,
  };
}
