import type { AppConfig, Captain } from '../types';
import { DocumentStatus, UserStatus } from '../enums';
import { isBlockedByDues } from './fare';

export type GoOnlineBlock =
  | 'account_not_active'
  | 'not_verified'
  | 'underage'
  | 'license_too_new'
  | 'background_check'
  | 'dues_limit'
  | 'document_expired';

const yearsBetween = (fromIso: string, to: Date) =>
  (to.getTime() - new Date(fromIso).getTime()) / (365.25 * 24 * 3600 * 1000);

/** Every reason a captain may NOT go online. Empty array = allowed. */
export function goOnlineBlockers(c: Captain, config: AppConfig, now = new Date()): GoOnlineBlock[] {
  const out: GoOnlineBlock[] = [];
  if (c.status !== UserStatus.ACTIVE) out.push('account_not_active');
  if (c.verification !== DocumentStatus.APPROVED) out.push('not_verified');
  if (yearsBetween(c.dateOfBirth, now) < config.compliance.minDriverAge) out.push('underage');
  if (yearsBetween(c.licenseIssuedAt, now) < config.compliance.minLicenseYears) out.push('license_too_new');
  if (c.backgroundCheck !== 'passed') out.push('background_check');
  if (isBlockedByDues(c.duesOwed, config)) out.push('dues_limit');
  if (c.documents.some((d) => d.expiresAt && new Date(d.expiresAt) < now)) out.push('document_expired');
  return out;
}
