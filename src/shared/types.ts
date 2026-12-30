/**
 * SHARED TYPES — the data contract for all three SajhaYatri apps.
 * Dates are ISO-8601 strings (UTC) so they survive JSON / Firestore / Supabase.
 * Money is NPR in whole rupees (number) except where noted.
 */
import type {
  AdminRole, DocumentStatus, DocumentType, DriverStatus, Language, NotificationType,
  PaymentMethod, RideRequestStatus, SosStatus, TicketStatus, TripStatus, UserRole,
  UserStatus, VehicleType, WalletTxType,
} from './enums';

export type ISODate = string;

/* ---------- Location ---------- */
export interface LatLng { lat: number; lng: number }

/** Exact customer-marked location. Landmark + note matter a lot in Nepal. */
export interface Place {
  latLng: LatLng;
  addressText: string;
  landmark?: string;
  note?: string;
  accuracyMeters?: number;
}

export interface LiveLocation {
  userId: string;
  role: UserRole;
  latLng: LatLng;
  heading?: number;   // degrees 0-359
  speed?: number;     // metres per second
  accuracy?: number;  // metres
  updatedAt: ISODate;
}

export interface RouteInfo {
  polyline: string;        // encoded polyline
  distanceMeters: number;
  etaSeconds: number;
}

export interface BreadcrumbPoint { latLng: LatLng; speed?: number; at: ISODate }

/* ---------- People ---------- */
export interface Rider {
  id: string;
  name: string;
  phone: string;
  email?: string;
  photoUrl?: string;
  rating: number;
  status: UserStatus;
  walletBalance: number;
  savedPlaces: { label: string; place: Place }[];
  emergencyContacts: EmergencyContact[];
  language: Language;
  createdAt: ISODate;
}

export interface EmergencyContact { name: string; phone: string; relation?: string }

export interface Vehicle {
  type: VehicleType;
  make: string;
  model: string;
  color: string;
  plateNumber: string;
  year?: number;
}

export interface CaptainDocument {
  type: DocumentType;
  status: DocumentStatus;
  fileUrl?: string;
  expiresAt?: ISODate;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: ISODate;
}

export interface Captain {
  id: string;
  name: string;
  phone: string;
  photoUrl?: string;
  dateOfBirth: ISODate;          // must be 18+
  licenseIssuedAt: ISODate;      // must be held >= 1 year
  vehicle: Vehicle;
  documents: CaptainDocument[];
  verification: DocumentStatus;  // overall; only APPROVED may go online
  backgroundCheck: 'pending' | 'passed' | 'failed';
  status: UserStatus;            // account state (admin-controlled)
  driverStatus: DriverStatus;    // online/offline/on_trip
  rating: number;
  acceptanceRate: number;        // 0-1
  tripsCompleted: number;
  duesOwed: number;              // commission owed to platform (cash trips)
  emergencyContacts: EmergencyContact[];
  language: Language;
  createdAt: ISODate;
}

/** Fields of a captain a rider may see. */
export type CaptainPublic = Pick<Captain, 'id' | 'name' | 'photoUrl' | 'rating' | 'tripsCompleted' | 'vehicle'>;

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: UserStatus;
}

/* ---------- Rides & trips ---------- */
export interface FareBreakdown {
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  waitingFare: number;
  nightCharge: number;
  peakMultiplier: number;   // 1 = no peak
  promoDiscount: number;
  total: number;
  currency: 'NPR';
}

export interface RideRequest {
  id: string;
  riderId: string;
  vehicleType: VehicleType;
  pickup: Place;
  drop: Place;
  stops: Place[];                 // max AppConfig.maxStops
  paymentMethod: PaymentMethod;
  fareEstimate: FareBreakdown;
  route?: RouteInfo;
  scheduledAt?: ISODate;
  promoCode?: string;
  status: RideRequestStatus;
  offeredToCaptainId?: string;
  createdAt: ISODate;
}

export interface Trip {
  id: string;
  requestId: string;
  riderId: string;
  captainId: string;
  vehicleType: VehicleType;
  pickup: Place;
  drop: Place;
  stops: Place[];
  paymentMethod: PaymentMethod;
  status: TripStatus;
  startOtp: string;               // 4 digits, shown to rider, entered by captain
  fare: FareBreakdown;
  distanceMeters: number;         // measured from GPS
  durationSeconds: number;
  commissionAmount: number;
  captainNet: number;
  breadcrumbs: BreadcrumbPoint[]; // GPS log for receipts + compliance
  maxSpeedMps?: number;
  routeDeviationCount: number;
  cancelReason?: string;
  riderRating?: number;           // rider rates captain
  captainRating?: number;         // captain rates rider
  timeline: { status: TripStatus; at: ISODate }[];
  createdAt: ISODate;
  completedAt?: ISODate;
}

/* ---------- Money ---------- */
export interface WalletTransaction {
  id: string;
  ownerId: string;
  ownerRole: UserRole;
  type: WalletTxType;
  amount: number;                 // positive = credit, negative = debit
  balanceAfter: number;
  method?: PaymentMethod;
  tripId?: string;
  note?: string;
  createdAt: ISODate;
}

export interface EarningSummary {
  captainId: string;
  period: 'daily' | 'weekly' | 'monthly';
  from: ISODate;
  to: ISODate;
  trips: number;
  grossFare: number;
  commission: number;
  bonuses: number;
  netEarning: number;
  cashCollected: number;
  digitalCollected: number;
  onlineSeconds: number;
}

export interface Promo {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  maxDiscount?: number;
  validFrom: ISODate;
  validTo: ISODate;
  usageLimit?: number;
  usedCount: number;
  active: boolean;
}

/* ---------- Communication & safety ---------- */
export interface AppNotification {
  id: string;
  userId: string;
  userRole: UserRole;
  type: NotificationType;
  titleEn: string;
  titleNe: string;
  bodyEn: string;
  bodyNe: string;
  read: boolean;
  createdAt: ISODate;
}

export interface SupportTicket {
  id: string;
  openedBy: string;
  openedByRole: UserRole;
  tripId?: string;
  category: 'complaint' | 'lost_item' | 'payment' | 'incident' | 'other';
  subject: string;
  messages: { from: string; text: string; at: ISODate }[];
  status: TicketStatus;
  priority: 'low' | 'normal' | 'high';
  assignedTo?: string;
  createdAt: ISODate;
}

export interface SosAlert {
  id: string;
  tripId?: string;
  raisedBy: string;
  raisedByRole: UserRole;
  location: LatLng;
  status: SosStatus;
  notes: { by: string; text: string; at: ISODate }[];
  createdAt: ISODate;
  resolvedAt?: ISODate;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorRole: AdminRole;
  action: string;                 // e.g. 'captain.suspend', 'config.update'
  entity: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  reason?: string;
  at: ISODate;
}

/* ---------- Config (admin-controlled, read by every app) ---------- */
export interface VehicleFareConfig {
  baseFare: number;
  perKm: number;
  perMinute: number;
  waitingPerMinute: number;
  minimumFare: number;
}

export interface AppConfig {
  version: number;
  effectiveFrom: ISODate;
  fares: Record<VehicleType, VehicleFareConfig>;
  nightCharge: { enabled: boolean; startHour: number; endHour: number; multiplier: number };
  peak: { enabled: boolean; maxMultiplier: number };
  commissionPercent: number;
  welfareContributionPercent: number;
  duesLimit: number;              // captain cannot go online above this
  requestTimeoutSeconds: number;
  searchRadiusMeters: number;
  freeWaitingMinutes: number;
  maxStops: number;
  cancellation: { freeWindowSeconds: number; riderFee: number; captainPenalty: number };
  startOtpLength: number;
  arrivalRadiusMeters: number;
  location: { onlinePublishSeconds: number; stationaryPublishSeconds: number };
  safety: { speedLimitKmh: number; routeDeviationMeters: number };
  compliance: { minDriverAge: number; minLicenseYears: number };
  featureFlags: { nameYourPrice: boolean; demoMode: boolean; scheduledRides: boolean };
}
