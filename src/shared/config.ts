/**
 * DEFAULT AppConfig. In production the Admin app edits this document and every
 * app reads the live copy through api.getConfig(). Never hardcode these numbers
 * inside a screen.
 *
 * NOTE: fare numbers below are PLACEHOLDERS for demo — set real rates in Admin.
 * Nepal's draft Digital Mobility Service Operation Standards point to
 * government-set fares, so confirm the official rates before launch.
 */
import type { AppConfig } from './types';

export const DEFAULT_APP_CONFIG: AppConfig = {
  version: 1,
  effectiveFrom: '2026-10-10T00:00:00.000Z',
  fares: {
    bike: { baseFare: 30, perKm: 22, perMinute: 1, waitingPerMinute: 2, minimumFare: 60 },
    car: { baseFare: 80, perKm: 38, perMinute: 2, waitingPerMinute: 4, minimumFare: 150 },
    ev: { baseFare: 80, perKm: 35, perMinute: 2, waitingPerMinute: 4, minimumFare: 150 },
  },
  nightCharge: { enabled: true, startHour: 22, endHour: 5, multiplier: 1.1 },
  peak: { enabled: true, maxMultiplier: 1.25 },
  commissionPercent: 10,
  welfareContributionPercent: 1,
  duesLimit: 1000,
  requestTimeoutSeconds: 15,
  searchRadiusMeters: 3000,
  freeWaitingMinutes: 3,
  maxStops: 2,
  cancellation: { freeWindowSeconds: 60, riderFee: 50, captainPenalty: 50 },
  startOtpLength: 4,
  arrivalRadiusMeters: 50,
  location: { onlinePublishSeconds: 4, stationaryPublishSeconds: 15 },
  safety: { speedLimitKmh: 60, routeDeviationMeters: 200 },
  compliance: { minDriverAge: 18, minLicenseYears: 1 },
  featureFlags: { nameYourPrice: false, demoMode: true, scheduledRides: true },
};

export const KATHMANDU_CENTER = { lat: 27.7172, lng: 85.324 } as const;

/** Handy demo points so every app's simulator uses the same route. */
export const DEMO_PLACES = {
  thamel: { lat: 27.7152, lng: 85.3123 },
  airport: { lat: 27.6966, lng: 85.3591 },
  patan: { lat: 27.6766, lng: 85.3188 },
  baneshwor: { lat: 27.6915, lng: 85.342 },
} as const;
