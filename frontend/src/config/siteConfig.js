import { useSyncExternalStore } from 'react';
import { apiUrl } from './api';
import { BRAND } from './brand';

/**
 * Name, tagline, default language, maintenance mode and published emergency words that an
 * admin chose in the admin panel. The last known values are used at once on the next visit,
 * so the page does not flash the old name while the server answers.
 */
const CACHE_KEY = 'healthsakhi_site_config';
const DEFAULTS = {
  appName: BRAND.name,
  tagline: BRAND.tagline,
  defaultLanguage: 'EN',
  maintenanceMode: false,
  emergencyKeywords: {},
};

let config = DEFAULTS;
const listeners = new Set();

function apply(next) {
  config = { ...DEFAULTS, ...next };
  const { appName, tagline } = config;
  Object.assign(BRAND, {
    name: appName,
    prefix: appName,
    fullName: appName,
    tagline,
    copyright: `© ${new Date().getFullYear()} ${appName}. All rights reserved. Dr Pratap Madhukar.`,
  });
  document.title = [appName, tagline].filter(Boolean).join(' – ');
  listeners.forEach((listener) => listener());
}

try {
  const saved = localStorage.getItem(CACHE_KEY);
  if (saved) apply(JSON.parse(saved));
} catch {
  // Storage is blocked or damaged: the defaults stay until the server answers
}

export async function loadSiteConfig() {
  try {
    const res = await fetch(apiUrl('/api/site-config'));
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || `HTTP ${res.status}`);
    apply(data.config);
    localStorage.setItem(CACHE_KEY, JSON.stringify(data.config));
  } catch (err) {
    // The page works with the last known values
    console.warn('Site settings could not be refreshed:', err.message);
  }
}

export const getSiteConfig = () => config;

export function useSiteConfig() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, getSiteConfig);
}
