// src/utils/domainValidator.js

import Constants from 'expo-constants';

/**
 * Allowed domain for login.
 * Configured via app.json → extra.ALLOWED_DOMAIN
 * Defaults to "hbplus.fit" if not set.
 */
export const ALLOWED_DOMAIN = Constants.expoConfig?.extra?.ALLOWED_DOMAIN || 'hbplus.fit';

/**
 * Validates whether an email belongs to the allowed domain.
 * @param {string} email - User's email address
 * @returns {{ valid: boolean, domain: string, error?: string }}
 */
export const validateEmailDomain = (email) => {
  if (!email || typeof email !== 'string') {
    return {
      valid: false,
      domain: '',
      error: 'Invalid email address.',
    };
  }

  const normalized = email.trim().toLowerCase();
  const parts = normalized.split('@');

  if (parts.length !== 2 || !parts[1]) {
    return {
      valid: false,
      domain: '',
      error: 'Malformed email address.',
    };
  }

  const domain = parts[1];

  if (domain !== ALLOWED_DOMAIN) {
    return {
      valid: false,
      domain,
      error: `Access restricted. Please login using your official domain email (@${ALLOWED_DOMAIN}).`,
    };
  }

  return { valid: true, domain };
};

/**
 * Quick boolean check — use validateEmailDomain for full details.
 */
export const isAllowedDomain = (email) => validateEmailDomain(email).valid;
