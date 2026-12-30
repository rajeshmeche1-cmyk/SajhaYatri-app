/**
 * SHARED ENUMS — the single source of truth for status values.
 * Captain, Customer and Admin apps MUST import these (or copy them exactly).
 * Never rename a value in one app only: values are stored in the database.
 */
export const VehicleType = {
  BIKE: 'bike',
  CAR: 'car',
  EV: 'ev',
} as const;
export type VehicleType = (typeof VehicleType)[keyof typeof VehicleType];
export const PaymentMethod = {
  CASH: 'cash',
  WALLET: 'wallet',
  ESEWA: 'esewa',
  KHALTI: 'khalti',
  BANK: 'bank',
} as const;
export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];
/** Ride request lifecycle (before a trip exists). */
export const RideRequestStatus = {
  SCHEDULED: 'scheduled',
  SEARCHING: 'searching',
  OFFERED: 'offered',
  ACCEPTED: 'accepted',
  EXPIRED: 'expired',
  CANCELLED_BY_RIDER: 'cancelled_by_rider',
  NO_DRIVERS: 'no_drivers',
} as const;
export type RideRequestStatus = (typeof RideRequestStatus)[keyof typeof RideRequestStatus];
/** Trip state machine — identical in all three apps. */
export const TripStatus = {
  DRIVER_ASSIGNED: 'driver_assigned',
  DRIVER_ARRIVING: 'driver_arriving',
  DRIVER_ARRIVED: 'driver_arrived',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED_BY_RIDER: 'cancelled_by_rider',
  CANCELLED_BY_DRIVER: 'cancelled_by_driver',
  CANCELLED_BY_ADMIN: 'cancelled_by_admin',
} as const;
export type TripStatus = (typeof TripStatus)[keyof typeof TripStatus];
/** Allowed forward transitions. Use canTransition() instead of ad-hoc checks. */
export const TRIP_TRANSITIONS: Record<TripStatus, TripStatus[]> = {
  driver_assigned: ['driver_arriving', 'cancelled_by_rider', 'cancelled_by_driver', 'cancelled_by_admin'],
  driver_arriving: ['driver_arrived', 'cancelled_by_rider', 'cancelled_by_driver', 'cancelled_by_admin'],
  driver_arrived: ['in_progress', 'cancelled_by_rider', 'cancelled_by_driver', 'cancelled_by_admin'],
  in_progress: ['completed', 'cancelled_by_admin'],
  completed: [],
  cancelled_by_rider: [],
  cancelled_by_driver: [],
  cancelled_by_admin: [],
};
export function canTransition(from: TripStatus, to: TripStatus): boolean {
  return TRIP_TRANSITIONS[from].includes(to);
}
export const DriverStatus = {
  OFFLINE: 'offline',
  ONLINE: 'online',
  ON_TRIP: 'on_trip',
} as const;
export type DriverStatus = (typeof DriverStatus)[keyof typeof DriverStatus];
/** Account/verification state of a captain. Only APPROVED captains may go online. */
export const DocumentStatus = {
  NOT_SUBMITTED: 'not_submitted',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
} as const;
export type DocumentStatus = (typeof DocumentStatus)[keyof typeof DocumentStatus];
export const DocumentType = {
  LICENSE: 'license',
  BLUEBOOK: 'bluebook',
  VEHICLE_PHOTO: 'vehicle_photo',
  CITIZENSHIP_ID: 'citizenship_id',
  PROFILE_PHOTO: 'profile_photo',
} as const;
export type DocumentType = (typeof DocumentType)[keyof typeof DocumentType];
export const UserStatus = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  BLOCKED: 'blocked',
  PENDING_VERIFICATION: 'pending_verification',
} as const;
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];
export const UserRole = {
  CAPTAIN: 'captain',
  RIDER: 'rider',
  ADMIN: 'admin',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];
export const AdminRole = {
  SUPER_ADMIN: 'super_admin',
  OPERATIONS: 'operations',
  SUPPORT: 'support',
  FINANCE: 'finance',
  COMPLIANCE: 'compliance',
} as const;
export type AdminRole = (typeof AdminRole)[keyof typeof AdminRole];
export const TicketStatus = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
} as const;
export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus];
export const SosStatus = {
  NEW: 'new',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
} as const;
export type SosStatus = (typeof SosStatus)[keyof typeof SosStatus];
export const WalletTxType = {
  TOPUP: 'topup',
  COMMISSION_DUE: 'commission_due',
  DUES_PAYMENT: 'dues_payment',
  TRIP_PAYMENT: 'trip_payment',
  REFUND: 'refund',
  BONUS: 'bonus',
  PAYOUT: 'payout',
} as const;
export type WalletTxType = (typeof WalletTxType)[keyof typeof WalletTxType];
export const NotificationType = {
  RIDE: 'ride',
  PAYMENT: 'payment',
  DOCUMENT: 'document',
  PROMO: 'promo',
  ANNOUNCEMENT: 'announcement',
  SAFETY: 'safety',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];
export const Language = {
  NE: 'ne',
  EN: 'en',
} as const;
export type Language = (typeof Language)[keyof typeof Language];
