import type { AppConfig, FareBreakdown, Promo } from '../types';
import type { VehicleType } from '../enums';

export interface FareInput {
  vehicleType: VehicleType;
  distanceMeters: number;
  durationSeconds: number;
  waitingSeconds?: number;
  /** Local hour 0-23 of the pickup, for night charge. */
  hour?: number;
  /** Demand multiplier requested by the pricing engine; clamped to config max. */
  peakMultiplier?: number;
  promo?: Promo;
}

const round = (n: number) => Math.round(n);

/**
 * ONE fare function used by Customer (estimate), Captain (live meter) and Admin
 * (calculator preview) so all three always show the same number.
 */
export function calculateFare(input: FareInput, config: AppConfig): FareBreakdown {
  const f = config.fares[input.vehicleType];
  const km = input.distanceMeters / 1000;
  const minutes = input.durationSeconds / 60;
  const waitMin = Math.max(0, (input.waitingSeconds ?? 0) / 60 - config.freeWaitingMinutes);
  const baseFare = f.baseFare;
  const distanceFare = km * f.perKm;
  const timeFare = minutes * f.perMinute;
  const waitingFare = waitMin * f.waitingPerMinute;
  let subtotal = baseFare + distanceFare + timeFare + waitingFare;
  let nightCharge = 0;
  if (config.nightCharge.enabled && input.hour !== undefined) {
    const { startHour, endHour, multiplier } = config.nightCharge;
    const isNight = startHour > endHour
      ? input.hour >= startHour || input.hour < endHour
      : input.hour >= startHour && input.hour < endHour;
    if (isNight) nightCharge = subtotal * (multiplier - 1);
  }
  subtotal += nightCharge;
  const requestedPeak = input.peakMultiplier ?? 1;
  const peakMultiplier = config.peak.enabled
    ? Math.min(Math.max(requestedPeak, 1), config.peak.maxMultiplier)
    : 1;
  subtotal *= peakMultiplier;
  let promoDiscount = 0;
  if (input.promo && input.promo.active) {
    promoDiscount =
      input.promo.discountType === 'percent'
        ? subtotal * (input.promo.discountValue / 100)
        : input.promo.discountValue;
    if (input.promo.maxDiscount !== undefined) promoDiscount = Math.min(promoDiscount, input.promo.maxDiscount);
  }
  const total = Math.max(f.minimumFare, subtotal - promoDiscount);
  return {
    baseFare: round(baseFare),
    distanceFare: round(distanceFare),
    timeFare: round(timeFare),
    waitingFare: round(waitingFare),
    nightCharge: round(nightCharge),
    peakMultiplier,
    promoDiscount: round(promoDiscount),
    total: round(total),
    currency: 'NPR',
  };
}

/** Commission and captain net for a completed trip. */
export function splitFare(total: number, config: AppConfig) {
  const commissionAmount = round(total * (config.commissionPercent / 100));
  return { commissionAmount, captainNet: total - commissionAmount };
}

/** Captains whose unpaid commission passes the limit cannot go online. */
export function isBlockedByDues(duesOwed: number, config: AppConfig): boolean {
  return duesOwed >= config.duesLimit;
}
