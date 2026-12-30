/**
 * MockApi — in-memory implementation of ApiService for SajhaYatri Captain.
 * Pre-seeded with Kathmandu Valley realistic data.
 * All functions include simulated latency and reactive subscription callbacks.
 * 
 * Mark with // BACKEND: where Supabase/Firebase/Server hooks will attach.
 */
import type { ApiService, Unsubscribe } from '../shared/services/api';
import type {
  AppConfig, AppNotification, AuditLog, Captain, CaptainDocument, EarningSummary, LatLng,
  LiveLocation, Promo, Rider, RideRequest, SosAlert, SupportTicket, Trip, WalletTransaction,
} from '../shared/types';
import {
  DocumentStatus, DocumentType, DriverStatus, Language, NotificationType,
  PaymentMethod, RideRequestStatus, SosStatus, TicketStatus, TripStatus, UserRole,
  UserStatus, VehicleType, WalletTxType,
} from '../shared/enums';
import { DEFAULT_APP_CONFIG, DEMO_PLACES } from '../shared/config';
import { calculateFare, splitFare } from '../shared/utils/fare';

type Listener<T> = (data: T) => void;

class MockApiService implements ApiService {
  private config: AppConfig = { ...DEFAULT_APP_CONFIG };
  private configListeners: Set<Listener<AppConfig>> = new Set();

  // Current logged-in driver profile
  private currentCaptainId = 'cpt-kathmandu-01';
  private captains: Map<string, Captain> = new Map();
  private riders: Map<string, Rider> = new Map();
  private requests: Map<string, RideRequest> = new Map();
  private trips: Map<string, Trip> = new Map();
  private transactions: Map<string, WalletTransaction[]> = new Map();
  private notifications: Map<string, AppNotification[]> = new Map();
  private supportTickets: SupportTicket[] = [];
  private sosAlerts: SosAlert[] = [];
  private auditLogs: AuditLog[] = [];
  private liveLocations: Map<string, LiveLocation> = new Map();

  // Listeners
  private offerListeners: Map<string, Set<Listener<RideRequest | null>>> = new Map();
  private tripListeners: Map<string, Set<Listener<Trip>>> = new Map();
  private notificationListeners: Map<string, Set<Listener<AppNotification[]>>> = new Map();
  private locationListeners: Map<string, Set<Listener<LiveLocation>>> = new Map();
  private sosListeners: Set<Listener<SosAlert[]>> = new Set();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed default captain: Bikash Shrestha (matching reference image)
    const defaultCaptain: Captain = {
      id: this.currentCaptainId,
      name: 'Bikash Shrestha',
      phone: '+977 9841234567',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80',
      dateOfBirth: '1996-03-15T00:00:00.000Z',
      licenseIssuedAt: '2019-02-10T00:00:00.000Z',
      vehicle: {
        type: VehicleType.BIKE,
        make: 'Bajaj',
        model: 'Pulsar 150',
        color: 'Midnight Black (कालो)',
        plateNumber: 'बा २ प ४५२१',
        year: 2021,
      },
      documents: [
        {
          type: DocumentType.LICENSE,
          status: DocumentStatus.APPROVED,
          fileUrl: 'https://example.com/docs/license.pdf',
          expiresAt: '2028-11-20T00:00:00.000Z',
        },
        {
          type: DocumentType.BLUEBOOK,
          status: DocumentStatus.APPROVED,
          fileUrl: 'https://example.com/docs/bluebook.pdf',
          expiresAt: '2027-04-15T00:00:00.000Z',
        },
        {
          type: DocumentType.VEHICLE_PHOTO,
          status: DocumentStatus.APPROVED,
          fileUrl: 'https://example.com/docs/vehicle.jpg',
        },
        {
          type: DocumentType.CITIZENSHIP_ID,
          status: DocumentStatus.APPROVED,
          fileUrl: 'https://example.com/docs/citizenship.jpg',
        },
        {
          type: DocumentType.PROFILE_PHOTO,
          status: DocumentStatus.APPROVED,
          fileUrl: 'https://example.com/docs/profile.jpg',
        },
      ],
      verification: DocumentStatus.APPROVED,
      backgroundCheck: 'passed',
      status: UserStatus.ACTIVE,
      driverStatus: DriverStatus.ONLINE, // Start ONLINE like in screenshot
      rating: 4.94,
      acceptanceRate: 0.94,
      tripsCompleted: 432,
      duesOwed: 140, // Platform dues owed from cash trips
      emergencyContacts: [
        { name: 'गिता श्रेष्ठ (Gita - Wife)', phone: '+977 9812345678', relation: 'Spouse' },
        { name: 'हरी बहादुर श्रेष्ठ (Hari - Brother)', phone: '+977 9801122334', relation: 'Brother' },
      ],
      language: Language.NE,
      createdAt: '2023-08-10T10:00:00.000Z',
    };
    this.captains.set(this.currentCaptainId, defaultCaptain);

    // Seed sample rider
    const defaultRider: Rider = {
      id: 'rider-01',
      name: 'सिता शर्मा (Sita Sharma)',
      phone: '+977 9860123456',
      photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&auto=format&fit=crop&q=80',
      rating: 4.95,
      status: UserStatus.ACTIVE,
      walletBalance: 1250,
      savedPlaces: [
        { label: 'घर (Home)', place: { latLng: DEMO_PLACES.thamel, addressText: 'Thamel, Bhagwati Marg', landmark: 'Opposite Himalayan Java' } },
        { label: 'कार्यालय (Office)', place: { latLng: DEMO_PLACES.baneshwor, addressText: 'New Baneshwor Chowk', landmark: 'Near Eyeplex Mall' } },
      ],
      emergencyContacts: [{ name: 'Police Control', phone: '100' }],
      language: Language.NE,
      createdAt: '2024-01-01T00:00:00.000Z',
    };
    this.riders.set('rider-01', defaultRider);

    // Initial Wallet transactions
    this.transactions.set(this.currentCaptainId, [
      {
        id: 'tx-101',
        ownerId: this.currentCaptainId,
        ownerRole: UserRole.CAPTAIN,
        type: WalletTxType.COMMISSION_DUE,
        amount: -25,
        balanceAfter: 255,
        method: PaymentMethod.CASH,
        tripId: 'trip-past-1',
        note: 'Trip #TRP-8812 platform commission (10%)',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      },
      {
        id: 'tx-102',
        ownerId: this.currentCaptainId,
        ownerRole: UserRole.CAPTAIN,
        type: WalletTxType.DUES_PAYMENT,
        amount: 500,
        balanceAfter: 280,
        method: PaymentMethod.ESEWA,
        note: 'Dues cleared via eSewa (eSewa ID: 9841234567)',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'tx-103',
        ownerId: this.currentCaptainId,
        ownerRole: UserRole.CAPTAIN,
        type: WalletTxType.BONUS,
        amount: 150,
        balanceAfter: 780,
        method: PaymentMethod.WALLET,
        note: 'Rainy Day Rush Bonus (वर्षायाम प्रोत्साहन बोनस)',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ]);

    // Initial notifications
    this.notifications.set(this.currentCaptainId, [
      {
        id: 'notif-1',
        userId: this.currentCaptainId,
        userRole: UserRole.CAPTAIN,
        type: NotificationType.ANNOUNCEMENT,
        titleEn: 'Peak Surge Alert in Thamel & Durbar Marg',
        titleNe: 'ठमेल र दरबारमार्ग क्षेत्रमा उच्च माग र १.२५x बोनस!',
        bodyEn: 'High ride requests around Thamel area. Get guaranteed 1.25x fare multiplier till 9:00 PM.',
        bodyNe: 'ठमेल क्षेत्रमा यात्रुको उच्च माग छ। राति ९:०० बजेसम्म १.२५x भाडा प्रोत्साहन पाउनुहोस्।',
        read: false,
        createdAt: new Date(Date.now() - 1800000).toISOString(),
      },
      {
        id: 'notif-2',
        userId: this.currentCaptainId,
        userRole: UserRole.CAPTAIN,
        type: NotificationType.PAYMENT,
        titleEn: 'Commission Dues Reminder',
        titleNe: 'कमिसन बाँकी रकम रिमाइन्डर',
        bodyEn: 'Your current commission dues are Rs 280. Threshold limit is Rs 1,000.',
        bodyNe: 'तपाईंको हालको कमिसन बाँकी रु २८० छ। अधिकतम सीमा रु १,००० हो।',
        read: true,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'notif-3',
        userId: this.currentCaptainId,
        userRole: UserRole.CAPTAIN,
        type: NotificationType.DOCUMENT,
        titleEn: 'All Documents Approved & Verified',
        titleNe: 'सबै कागजात प्रमाणित र स्वीकृत गरियो',
        bodyEn: 'Your driving license and bluebook have been verified by SajhaYatri operations.',
        bodyNe: 'तपाईंको सवारी चालक अनुमतिपत्र र ब्लुबुक स्वीकृत भएको छ। शुभकामना!',
        read: true,
        createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
      },
    ]);

    // Seed a completed trip in history
    const pastFare = calculateFare({
      vehicleType: VehicleType.BIKE,
      distanceMeters: 4200,
      durationSeconds: 780,
      hour: 14,
    }, this.config);
    const split = splitFare(pastFare.total, this.config);

    const pastTrip: Trip = {
      id: 'trip-past-1',
      requestId: 'req-past-1',
      riderId: 'rider-01',
      captainId: this.currentCaptainId,
      vehicleType: VehicleType.BIKE,
      pickup: {
        latLng: DEMO_PLACES.thamel,
        addressText: 'ठमेल चोक (Thamel Chowk, Kathmandu)',
        landmark: 'Opposite Himalayan Java Coffee',
      },
      drop: {
        latLng: DEMO_PLACES.baneshwor,
        addressText: 'नयाँ बानेश्वर (New Baneshwor, Kathmandu)',
        landmark: 'Near Eyeplex Mall Gate',
      },
      stops: [],
      paymentMethod: PaymentMethod.CASH,
      status: TripStatus.COMPLETED,
      startOtp: '4821',
      fare: pastFare,
      distanceMeters: 4200,
      durationSeconds: 780,
      commissionAmount: split.commissionAmount,
      captainNet: split.captainNet,
      breadcrumbs: [
        { latLng: DEMO_PLACES.thamel, speed: 8, at: new Date(Date.now() - 18000000).toISOString() },
        { latLng: DEMO_PLACES.baneshwor, speed: 6, at: new Date(Date.now() - 17220000).toISOString() },
      ],
      routeDeviationCount: 0,
      riderRating: 5,
      captainRating: 5,
      timeline: [
        { status: TripStatus.DRIVER_ASSIGNED, at: new Date(Date.now() - 19000000).toISOString() },
        { status: TripStatus.DRIVER_ARRIVED, at: new Date(Date.now() - 18600000).toISOString() },
        { status: TripStatus.IN_PROGRESS, at: new Date(Date.now() - 18000000).toISOString() },
        { status: TripStatus.COMPLETED, at: new Date(Date.now() - 17220000).toISOString() },
      ],
      createdAt: new Date(Date.now() - 19200000).toISOString(),
      completedAt: new Date(Date.now() - 17220000).toISOString(),
    };
    this.trips.set(pastTrip.id, pastTrip);
  }

  // --- AuthApi ---
  // BACKEND: Connect to Firebase/Supabase Phone Auth with SMS OTP
  async sendOtp(_phone: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 400));
    // Simulated SMS delivery
  }

  async verifyOtp(_phone: string, code: string, _role: UserRole): Promise<{ userId: string; isNew: boolean }> {
    await new Promise((r) => setTimeout(r, 450));
    if (code !== '123456') {
      throw new Error('Invalid OTP code. Please enter 123456 in demo mode.');
    }
    return { userId: this.currentCaptainId, isNew: false };
  }

  async signOut(): Promise<void> {
    await new Promise((r) => setTimeout(r, 200));
  }

  // --- ConfigApi ---
  // BACKEND: Subscribe to Firestore document `config/global` or Supabase realtime table
  async getConfig(): Promise<AppConfig> {
    return { ...this.config };
  }

  subscribeConfig(cb: (c: AppConfig) => void): Unsubscribe {
    this.configListeners.add(cb);
    cb({ ...this.config });
    return () => this.configListeners.delete(cb);
  }

  async updateConfig(next: Partial<AppConfig>, reason: string): Promise<AppConfig> {
    this.config = { ...this.config, ...next, version: this.config.version + 1 };
    await this.logAudit({
      actorId: 'admin-console',
      actorRole: 'super_admin',
      action: 'config.update',
      entity: 'AppConfig',
      entityId: `v${this.config.version}`,
      reason,
    });
    this.configListeners.forEach((cb) => cb({ ...this.config }));
    return { ...this.config };
  }

  // --- LocationApi ---
  // BACKEND: Broadcast driver GPS to WebSocket / Realtime Channel for active dispatch
  async publishLocation(loc: LiveLocation): Promise<void> {
    this.liveLocations.set(loc.userId, loc);
    const listeners = this.locationListeners.get(loc.userId);
    if (listeners) {
      listeners.forEach((cb) => cb(loc));
    }
  }

  subscribeLocation(userId: string, cb: (l: LiveLocation) => void): Unsubscribe {
    if (!this.locationListeners.has(userId)) {
      this.locationListeners.set(userId, new Set());
    }
    this.locationListeners.get(userId)!.add(cb);
    const current = this.liveLocations.get(userId);
    if (current) cb(current);
    return () => {
      this.locationListeners.get(userId)?.delete(cb);
    };
  }

  subscribeNearbyCaptains(_center: LatLng, _radiusMeters: number, cb: (l: LiveLocation[]) => void): Unsubscribe {
    const push = () => {
      const active: LiveLocation[] = Array.from(this.liveLocations.values()).filter(
        (l) => l.role === UserRole.CAPTAIN,
      );
      cb(active);
    };
    push();
    const interval = setInterval(push, 4000);
    return () => clearInterval(interval);
  }

  // --- RideApi ---
  // BACKEND: Ride matching server / push notification dispatching to drivers in radius
  async createRideRequest(req: Omit<RideRequest, 'id' | 'status' | 'createdAt'>): Promise<RideRequest> {
    const id = `req-${Date.now().toString(36)}`;
    const newReq: RideRequest = {
      ...req,
      id,
      status: RideRequestStatus.SEARCHING,
      createdAt: new Date().toISOString(),
    };
    this.requests.set(id, newReq);
    return newReq;
  }

  async cancelRideRequest(id: string, _reason?: string): Promise<void> {
    const r = this.requests.get(id);
    if (r) {
      r.status = RideRequestStatus.CANCELLED_BY_RIDER;
      this.notifyOffers(this.currentCaptainId, null);
    }
  }

  async updatePickup(requestId: string, pickup: RideRequest['pickup']): Promise<void> {
    const r = this.requests.get(requestId);
    if (r) {
      r.pickup = pickup;
      this.notifyOffers(this.currentCaptainId, r);
    }
    // Also if trip exists
    for (const trip of this.trips.values()) {
      if (trip.requestId === requestId) {
        trip.pickup = pickup;
        this.notifyTrip(trip);
      }
    }
  }

  subscribeOffers(captainId: string, cb: (r: RideRequest | null) => void): Unsubscribe {
    if (!this.offerListeners.has(captainId)) {
      this.offerListeners.set(captainId, new Set());
    }
    this.offerListeners.get(captainId)!.add(cb);
    return () => {
      this.offerListeners.get(captainId)?.delete(cb);
    };
  }

  private notifyOffers(captainId: string, req: RideRequest | null) {
    this.offerListeners.get(captainId)?.forEach((cb) => cb(req));
  }

  // Helper to simulate incoming request for Captain
  simulateOfferForCaptain(captainId: string, custom?: Partial<RideRequest>): RideRequest {
    const fare = calculateFare({
      vehicleType: VehicleType.BIKE,
      distanceMeters: 5400,
      durationSeconds: 960,
      hour: new Date().getHours(),
      peakMultiplier: 1.1,
    }, this.config);

    const offer: RideRequest = {
      id: `req-live-${Date.now().toString(36)}`,
      riderId: 'rider-01',
      vehicleType: VehicleType.BIKE,
      pickup: {
        latLng: DEMO_PLACES.thamel,
        addressText: 'ठमेल, काठमाडौँ (Thamel Chowk)',
        landmark: 'हिमालयन जाभा क्याफे अगाडि (Opp. Himalayan Java)',
        note: 'कालो ज्याकेट लगाएको छु, बाटो छेउमा पर्खिरहेको छु।',
      },
      drop: {
        latLng: DEMO_PLACES.airport,
        addressText: 'त्रिभुवन अन्तर्राष्ट्रिय विमानस्थल (TIA Gate 1)',
        landmark: 'डोमेस्टिक टर्मिनल प्रस्थान गेट (Domestic Terminal)',
        note: 'एउटा सानो ब्याकप्याक मात्र छ।',
      },
      stops: [],
      paymentMethod: PaymentMethod.CASH,
      fareEstimate: fare,
      status: RideRequestStatus.OFFERED,
      offeredToCaptainId: captainId,
      createdAt: new Date().toISOString(),
      ...custom,
    };
    this.requests.set(offer.id, offer);
    this.notifyOffers(captainId, offer);
    return offer;
  }

  async acceptRequest(requestId: string, captainId: string): Promise<Trip> {
    const req = this.requests.get(requestId);
    if (!req) throw new Error('Ride request expired or not found.');

    req.status = RideRequestStatus.ACCEPTED;
    this.notifyOffers(captainId, null);

    const split = splitFare(req.fareEstimate.total, this.config);
    const trip: Trip = {
      id: `trp-${Date.now().toString(36)}`,
      requestId,
      riderId: req.riderId,
      captainId,
      vehicleType: req.vehicleType,
      pickup: req.pickup,
      drop: req.drop,
      stops: req.stops,
      paymentMethod: req.paymentMethod,
      status: TripStatus.DRIVER_ASSIGNED,
      startOtp: '8492', // 4-digit start OTP shown to rider
      fare: req.fareEstimate,
      distanceMeters: 0,
      durationSeconds: 0,
      commissionAmount: split.commissionAmount,
      captainNet: split.captainNet,
      breadcrumbs: [],
      routeDeviationCount: 0,
      timeline: [{ status: TripStatus.DRIVER_ASSIGNED, at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    this.trips.set(trip.id, trip);
    this.notifyTrip(trip);
    return trip;
  }

  async declineRequest(requestId: string, captainId: string): Promise<void> {
    const req = this.requests.get(requestId);
    if (req) {
      req.status = RideRequestStatus.SEARCHING;
      this.notifyOffers(captainId, null);
    }
  }

  // --- TripApi ---
  // BACKEND: Trip state management and live trip room
  async getTrip(id: string): Promise<Trip> {
    const trip = this.trips.get(id);
    if (!trip) throw new Error(`Trip ${id} not found`);
    return { ...trip };
  }

  subscribeTrip(id: string, cb: (t: Trip) => void): Unsubscribe {
    if (!this.tripListeners.has(id)) {
      this.tripListeners.set(id, new Set());
    }
    this.tripListeners.get(id)!.add(cb);
    const t = this.trips.get(id);
    if (t) cb({ ...t });
    return () => {
      this.tripListeners.get(id)?.delete(cb);
    };
  }

  private notifyTrip(trip: Trip) {
    this.tripListeners.get(trip.id)?.forEach((cb) => cb({ ...trip }));
  }

  async updateTripStatus(id: string, to: TripStatus, extra?: { cancelReason?: string }): Promise<Trip> {
    const trip = this.trips.get(id);
    if (!trip) throw new Error(`Trip ${id} not found`);

    trip.status = to;
    if (extra?.cancelReason) trip.cancelReason = extra.cancelReason;
    trip.timeline.push({ status: to, at: new Date().toISOString() });

    if (to === TripStatus.COMPLETED) {
      trip.completedAt = new Date().toISOString();
      // Record platform dues for cash trip
      if (trip.paymentMethod === PaymentMethod.CASH) {
        const cpt = this.captains.get(trip.captainId);
        if (cpt) {
          cpt.duesOwed += trip.commissionAmount;
          cpt.tripsCompleted += 1;
        }
        const txs = this.transactions.get(trip.captainId) || [];
        txs.unshift({
          id: `tx-${Date.now().toString(36)}`,
          ownerId: trip.captainId,
          ownerRole: UserRole.CAPTAIN,
          type: WalletTxType.COMMISSION_DUE,
          amount: -trip.commissionAmount,
          balanceAfter: (cpt?.duesOwed ?? 0),
          method: PaymentMethod.CASH,
          tripId: trip.id,
          note: `Trip #${trip.id.toUpperCase()} platform commission`,
          createdAt: new Date().toISOString(),
        });
        this.transactions.set(trip.captainId, txs);
      }
    }

    this.notifyTrip(trip);
    return { ...trip };
  }

  async verifyStartOtp(tripId: string, otp: string): Promise<boolean> {
    const trip = this.trips.get(tripId);
    if (!trip) return false;
    // Accept exact OTP or demo master '1234'
    const valid = trip.startOtp === otp || otp === '1234';
    if (valid) {
      await this.updateTripStatus(tripId, TripStatus.IN_PROGRESS);
    }
    return valid;
  }

  async appendBreadcrumb(tripId: string, point: Trip['breadcrumbs'][number]): Promise<void> {
    const trip = this.trips.get(tripId);
    if (trip) {
      trip.breadcrumbs.push(point);
      if (point.speed && (!trip.maxSpeedMps || point.speed > trip.maxSpeedMps)) {
        trip.maxSpeedMps = point.speed;
      }
    }
  }

  async completeTrip(
    tripId: string,
    final: { distanceMeters: number; durationSeconds: number; waitingSeconds: number },
  ): Promise<Trip> {
    const trip = this.trips.get(tripId);
    if (!trip) throw new Error(`Trip ${tripId} not found`);

    trip.distanceMeters = final.distanceMeters;
    trip.durationSeconds = final.durationSeconds;

    // Recalculate final fare using actual meter data
    const finalFare = calculateFare({
      vehicleType: trip.vehicleType,
      distanceMeters: final.distanceMeters,
      durationSeconds: final.durationSeconds,
      waitingSeconds: final.waitingSeconds,
      hour: new Date().getHours(),
    }, this.config);

    const split = splitFare(finalFare.total, this.config);
    trip.fare = finalFare;
    trip.commissionAmount = split.commissionAmount;
    trip.captainNet = split.captainNet;

    return this.updateTripStatus(tripId, TripStatus.COMPLETED);
  }

  async rateTrip(tripId: string, by: 'rider' | 'captain', stars: number, _comment?: string): Promise<void> {
    const trip = this.trips.get(tripId);
    if (trip) {
      if (by === 'captain') trip.captainRating = stars;
      else trip.riderRating = stars;
      this.notifyTrip(trip);
    }
  }

  async listTrips(filter: { riderId?: string; captainId?: string; status?: TripStatus; limit?: number }): Promise<Trip[]> {
    let list = Array.from(this.trips.values());
    if (filter.captainId) list = list.filter((t) => t.captainId === filter.captainId);
    if (filter.riderId) list = list.filter((t) => t.riderId === filter.riderId);
    if (filter.status) list = list.filter((t) => t.status === filter.status);
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (filter.limit) list = list.slice(0, filter.limit);
    return list;
  }

  // --- CaptainApi ---
  // BACKEND: Captain account collection in DB
  async getCaptain(id: string): Promise<Captain> {
    const c = this.captains.get(id);
    if (!c) throw new Error(`Captain ${id} not found`);
    return { ...c };
  }

  async setDriverStatus(id: string, status: DriverStatus): Promise<void> {
    const c = this.captains.get(id);
    if (c) {
      c.driverStatus = status;
    }
  }

  async uploadDocument(id: string, doc: CaptainDocument): Promise<void> {
    const c = this.captains.get(id);
    if (c) {
      const idx = c.documents.findIndex((d) => d.type === doc.type);
      if (idx >= 0) c.documents[idx] = doc;
      else c.documents.push(doc);
    }
  }

  async getEarnings(id: string, period: EarningSummary['period']): Promise<EarningSummary> {
    const multiplier = period === 'daily' ? 1 : period === 'weekly' ? 6 : 24;
    const grossFare = 1420 * multiplier;
    const split = splitFare(grossFare, this.config);
    return {
      captainId: id,
      period,
      from: new Date(Date.now() - (period === 'daily' ? 86400000 : 86400000 * 7)).toISOString(),
      to: new Date().toISOString(),
      trips: 7 * multiplier,
      grossFare,
      commission: split.commissionAmount,
      bonuses: 120 * multiplier,
      netEarning: split.captainNet + (120 * multiplier),
      cashCollected: Math.round(grossFare * 0.7),
      digitalCollected: Math.round(grossFare * 0.3),
      onlineSeconds: 24000 * multiplier,
    };
  }

  async reviewDocument(captainId: string, docType: CaptainDocument['type'], decision: DocumentStatus, reason?: string): Promise<void> {
    const c = this.captains.get(captainId);
    if (c) {
      const doc = c.documents.find((d) => d.type === docType);
      if (doc) {
        doc.status = decision;
        doc.rejectionReason = reason;
      }
    }
  }

  async setAccountStatus(captainId: string, status: UserStatus, _reason: string): Promise<void> {
    const c = this.captains.get(captainId);
    if (c) c.status = status;
  }

  async listCaptains(): Promise<Captain[]> {
    return Array.from(this.captains.values());
  }

  // --- RiderApi ---
  async getRider(id: string): Promise<Rider> {
    const r = this.riders.get(id);
    if (!r) throw new Error(`Rider ${id} not found`);
    return { ...r };
  }

  async updateRider(id: string, patch: Partial<Rider>): Promise<Rider> {
    const r = this.riders.get(id);
    if (!r) throw new Error(`Rider ${id} not found`);
    const updated = { ...r, ...patch };
    this.riders.set(id, updated);
    return updated;
  }

  async listRiders(): Promise<Rider[]> {
    return Array.from(this.riders.values());
  }

  // --- WalletApi ---
  // BACKEND: Integrates with eSewa / Khalti / ConnectIPS payment gateways
  async getTransactions(ownerId: string): Promise<WalletTransaction[]> {
    return this.transactions.get(ownerId) || [];
  }

  async topUp(ownerId: string, amount: number, method: WalletTransaction['method']): Promise<WalletTransaction> {
    const txs = this.transactions.get(ownerId) || [];
    const tx: WalletTransaction = {
      id: `tx-${Date.now().toString(36)}`,
      ownerId,
      ownerRole: UserRole.CAPTAIN,
      type: WalletTxType.TOPUP,
      amount,
      balanceAfter: amount,
      method,
      note: `Wallet Topup via ${method}`,
      createdAt: new Date().toISOString(),
    };
    txs.unshift(tx);
    this.transactions.set(ownerId, txs);
    return tx;
  }

  async payDues(captainId: string, amount: number, method: WalletTransaction['method']): Promise<WalletTransaction> {
    const c = this.captains.get(captainId);
    if (!c) throw new Error('Captain not found');
    c.duesOwed = Math.max(0, c.duesOwed - amount);

    const txs = this.transactions.get(captainId) || [];
    const tx: WalletTransaction = {
      id: `tx-${Date.now().toString(36)}`,
      ownerId: captainId,
      ownerRole: UserRole.CAPTAIN,
      type: WalletTxType.DUES_PAYMENT,
      amount,
      balanceAfter: c.duesOwed,
      method,
      note: `Commission dues settlement via ${method?.toUpperCase() || 'Digital'}`,
      createdAt: new Date().toISOString(),
    };
    txs.unshift(tx);
    this.transactions.set(captainId, txs);
    return tx;
  }

  // --- PromoApi ---
  async validatePromo(_code: string): Promise<Promo | null> {
    return null;
  }

  async listPromos(): Promise<Promo[]> {
    return [];
  }

  // --- SafetyApi ---
  // BACKEND: Sends urgent push notifications and SMS alert to emergency dispatch
  async raiseSos(tripId: string | undefined, by: string, role: UserRole, location: LatLng): Promise<SosAlert> {
    const alert: SosAlert = {
      id: `sos-${Date.now().toString(36)}`,
      tripId,
      raisedBy: by,
      raisedByRole: role,
      location,
      status: SosStatus.NEW,
      notes: [{ by: 'system', text: 'SOS broadcasted to SajhaYatri Emergency Command & Nepal Police', at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    this.sosAlerts.unshift(alert);
    this.sosListeners.forEach((cb) => cb([...this.sosAlerts]));
    return alert;
  }

  subscribeSos(cb: (alerts: SosAlert[]) => void): Unsubscribe {
    this.sosListeners.add(cb);
    cb([...this.sosAlerts]);
    return () => this.sosListeners.delete(cb);
  }

  async updateSos(id: string, status: SosStatus, note?: string): Promise<void> {
    const alert = this.sosAlerts.find((a) => a.id === id);
    if (alert) {
      alert.status = status;
      if (note) alert.notes.push({ by: 'admin', text: note, at: new Date().toISOString() });
      if (status === SosStatus.RESOLVED) alert.resolvedAt = new Date().toISOString();
      this.sosListeners.forEach((cb) => cb([...this.sosAlerts]));
    }
  }

  // --- SupportApi ---
  async createTicket(t: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>): Promise<SupportTicket> {
    const ticket: SupportTicket = {
      ...t,
      id: `tkt-${Date.now().toString(36)}`,
      status: TicketStatus.OPEN,
      createdAt: new Date().toISOString(),
    };
    this.supportTickets.unshift(ticket);
    return ticket;
  }

  async listTickets(filter?: { openedBy?: string }): Promise<SupportTicket[]> {
    if (filter?.openedBy) {
      return this.supportTickets.filter((t) => t.openedBy === filter.openedBy);
    }
    return [...this.supportTickets];
  }

  async reply(ticketId: string, from: string, text: string): Promise<void> {
    const t = this.supportTickets.find((item) => item.id === ticketId);
    if (t) {
      t.messages.push({ from, text, at: new Date().toISOString() });
    }
  }

  // --- NotificationApi ---
  async listNotifications(userId: string): Promise<AppNotification[]> {
    return this.notifications.get(userId) || [];
  }

  subscribeNotifications(userId: string, cb: (n: AppNotification[]) => void): Unsubscribe {
    if (!this.notificationListeners.has(userId)) {
      this.notificationListeners.set(userId, new Set());
    }
    this.notificationListeners.get(userId)!.add(cb);
    cb(this.notifications.get(userId) || []);
    return () => {
      this.notificationListeners.get(userId)?.delete(cb);
    };
  }

  async markNotificationRead(id: string): Promise<void> {
    for (const notifs of this.notifications.values()) {
      const found = notifs.find((n) => n.id === id);
      if (found) found.read = true;
    }
  }

  async broadcastNotification(
    n: Omit<AppNotification, 'id' | 'read' | 'createdAt' | 'userId'>,
    _audience: 'captains' | 'riders' | 'all',
  ): Promise<void> {
    const notif: AppNotification = {
      ...n,
      id: `notif-${Date.now().toString(36)}`,
      userId: this.currentCaptainId,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const list = this.notifications.get(this.currentCaptainId) || [];
    list.unshift(notif);
    this.notifications.set(this.currentCaptainId, list);
    this.notificationListeners.get(this.currentCaptainId)?.forEach((cb) => cb(list));
  }

  // --- AuditApi ---
  async logAudit(entry: Omit<AuditLog, 'id' | 'at'>): Promise<void> {
    const log: AuditLog = {
      ...entry,
      id: `aud-${Date.now().toString(36)}`,
      at: new Date().toISOString(),
    };
    this.auditLogs.unshift(log);
  }

  async listAuditLogs(limit?: number): Promise<AuditLog[]> {
    return limit ? this.auditLogs.slice(0, limit) : [...this.auditLogs];
  }
}

// Export singleton api instance
export const api = new MockApiService();
