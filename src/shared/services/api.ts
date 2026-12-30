/**
 * ApiService — the ONLY thing screens may call for data.
 * Each app ships a MockApi now; later swap in FirebaseApi / SupabaseApi that
 * implements this same interface and no UI code changes.
 *
 * Realtime methods return an unsubscribe function.
 */
import type {
  AppConfig, AppNotification, AuditLog, Captain, CaptainDocument, EarningSummary, LatLng,
  LiveLocation, Promo, Rider, RideRequest, SosAlert, SupportTicket, Trip, WalletTransaction,
} from '../types';
import type {
  DocumentStatus, DriverStatus, SosStatus, TripStatus, UserRole, UserStatus,
} from '../enums';

export type Unsubscribe = () => void;

/** Auth + session (phone OTP). Demo OTP is 123456. */
export interface AuthApi {
  sendOtp(phone: string): Promise<void>;
  verifyOtp(phone: string, code: string, role: UserRole): Promise<{ userId: string; isNew: boolean }>;
  signOut(): Promise<void>;
}

/** Read-only for Captain/Customer, read-write for Admin. */
export interface ConfigApi {
  getConfig(): Promise<AppConfig>;
  subscribeConfig(cb: (c: AppConfig) => void): Unsubscribe;
  /** ADMIN ONLY — writes a new version and an AuditLog row. */
  updateConfig(next: Partial<AppConfig>, reason: string): Promise<AppConfig>;
}

export interface LocationApi {
  /** Captain publishes while online; rider publishes only during an active trip if sharing. */
  publishLocation(loc: LiveLocation): Promise<void>;
  subscribeLocation(userId: string, cb: (l: LiveLocation) => void): Unsubscribe;
  /** ADMIN / rider home map: all online captains near a point. */
  subscribeNearbyCaptains(center: LatLng, radiusMeters: number, cb: (l: LiveLocation[]) => void): Unsubscribe;
}

export interface RideApi {
  createRideRequest(req: Omit<RideRequest, 'id' | 'status' | 'createdAt'>): Promise<RideRequest>;
  cancelRideRequest(id: string, reason?: string): Promise<void>;
  /** Rider moves the pickup pin; captain is notified instantly. */
  updatePickup(requestId: string, pickup: RideRequest['pickup']): Promise<void>;
  /** Captain: incoming offers. */
  subscribeOffers(captainId: string, cb: (r: RideRequest | null) => void): Unsubscribe;
  acceptRequest(requestId: string, captainId: string): Promise<Trip>;
  declineRequest(requestId: string, captainId: string): Promise<void>;
}

export interface TripApi {
  getTrip(id: string): Promise<Trip>;
  subscribeTrip(id: string, cb: (t: Trip) => void): Unsubscribe;
  updateTripStatus(id: string, to: TripStatus, extra?: { cancelReason?: string }): Promise<Trip>;
  verifyStartOtp(tripId: string, otp: string): Promise<boolean>;
  appendBreadcrumb(tripId: string, point: Trip['breadcrumbs'][number]): Promise<void>;
  completeTrip(tripId: string, final: { distanceMeters: number; durationSeconds: number; waitingSeconds: number }): Promise<Trip>;
  rateTrip(tripId: string, by: 'rider' | 'captain', stars: number, comment?: string): Promise<void>;
  listTrips(filter: { riderId?: string; captainId?: string; status?: TripStatus; limit?: number }): Promise<Trip[]>;
}

export interface CaptainApi {
  getCaptain(id: string): Promise<Captain>;
  setDriverStatus(id: string, status: DriverStatus): Promise<void>;
  uploadDocument(id: string, doc: CaptainDocument): Promise<void>;
  getEarnings(id: string, period: EarningSummary['period']): Promise<EarningSummary>;
  /** ADMIN ONLY */
  reviewDocument(captainId: string, docType: CaptainDocument['type'], decision: DocumentStatus, reason?: string): Promise<void>;
  setAccountStatus(captainId: string, status: UserStatus, reason: string): Promise<void>;
  listCaptains(filter?: { status?: UserStatus; verification?: DocumentStatus }): Promise<Captain[]>;
}

export interface RiderApi {
  getRider(id: string): Promise<Rider>;
  updateRider(id: string, patch: Partial<Rider>): Promise<Rider>;
  listRiders(): Promise<Rider[]>;
}

export interface WalletApi {
  getTransactions(ownerId: string): Promise<WalletTransaction[]>;
  topUp(ownerId: string, amount: number, method: WalletTransaction['method']): Promise<WalletTransaction>;
  /** Captain pays commission dues. */
  payDues(captainId: string, amount: number, method: WalletTransaction['method']): Promise<WalletTransaction>;
}

export interface PromoApi {
  validatePromo(code: string): Promise<Promo | null>;
  listPromos(): Promise<Promo[]>;
}

export interface SafetyApi {
  raiseSos(tripId: string | undefined, by: string, role: UserRole, location: LatLng): Promise<SosAlert>;
  subscribeSos(cb: (alerts: SosAlert[]) => void): Unsubscribe;      // Admin
  updateSos(id: string, status: SosStatus, note?: string): Promise<void>; // Admin
}

export interface SupportApi {
  createTicket(t: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>): Promise<SupportTicket>;
  listTickets(filter?: { openedBy?: string }): Promise<SupportTicket[]>;
  reply(ticketId: string, from: string, text: string): Promise<void>;
}

export interface NotificationApi {
  listNotifications(userId: string): Promise<AppNotification[]>;
  subscribeNotifications(userId: string, cb: (n: AppNotification[]) => void): Unsubscribe;
  markNotificationRead(id: string): Promise<void>;
  /** ADMIN ONLY — broadcast to a segment. */
  broadcastNotification(n: Omit<AppNotification, 'id' | 'read' | 'createdAt' | 'userId'>, audience: 'captains' | 'riders' | 'all'): Promise<void>;
}

export interface AuditApi {
  logAudit(entry: Omit<AuditLog, 'id' | 'at'>): Promise<void>;
  listAuditLogs(limit?: number): Promise<AuditLog[]>;
}

export interface ApiService
  extends AuthApi, ConfigApi, LocationApi, RideApi, TripApi, CaptainApi, RiderApi,
    WalletApi, PromoApi, SafetyApi, SupportApi, NotificationApi, AuditApi {}
