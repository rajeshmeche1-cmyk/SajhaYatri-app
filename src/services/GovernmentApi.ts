/**
 * GovernmentApi stub for Nepal Department of Transport Management (DoTM)
 * & draft Digital Mobility Service Operation Standards compliance.
 * Ready for future real-time regulatory telemetry integration.
 */
import type { Trip, Captain } from '../shared/types';

export interface DoTMVehicleVerification {
  plateNumber: string;
  verified: boolean;
  vehicleOwner: string;
  taxClearanceValid: boolean;
  insuranceValid: boolean;
}

export interface GovernmentTelemetryLog {
  tripId: string;
  captainLicense: string;
  vehiclePlate: string;
  startAt: string;
  endAt?: string;
  startLatLng: { lat: number; lng: number };
  endLatLng?: { lat: number; lng: number };
  gpsBreadcrumbCount: number;
  maxSpeedKmh: number;
  routeDeviationCount: number;
}

export interface GovernmentApi {
  verifyDriverLicense(licenseNumber: string, dob: string): Promise<boolean>;
  verifyVehicleBluebook(plateNumber: string): Promise<DoTMVehicleVerification>;
  reportTripTelemetry(log: GovernmentTelemetryLog): Promise<{ accepted: boolean; acknowledgmentId: string }>;
  reportEmergencyIncident(tripId: string, details: string): Promise<void>;
}

export class MockGovernmentApi implements GovernmentApi {
  // BACKEND: Integrate with Nepal Gov DoTM National Transport API Gateway
  async verifyDriverLicense(_licenseNumber: string, _dob: string): Promise<boolean> {
    return true;
  }

  async verifyVehicleBluebook(plateNumber: string): Promise<DoTMVehicleVerification> {
    return {
      plateNumber,
      verified: true,
      vehicleOwner: 'राम बहादुर श्रेष्ठ (Ram B. Shrestha)',
      taxClearanceValid: true,
      insuranceValid: true,
    };
  }

  async reportTripTelemetry(log: GovernmentTelemetryLog): Promise<{ accepted: boolean; acknowledgmentId: string }> {
    return {
      accepted: true,
      acknowledgmentId: `DOTM-NP-${Date.now().toString(36).toUpperCase()}`,
    };
  }

  async reportEmergencyIncident(_tripId: string, _details: string): Promise<void> {
    // Automated emergency alert dispatch to Nepal Police 100 & Traffic Police 103
  }
}

export const governmentApi = new MockGovernmentApi();
