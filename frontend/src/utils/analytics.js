/**
 * Privacy-Respecting Analytics Abstraction (Phase 11)
 * Disabled by default until VITE_ANALYTICS_ENABLED=true and VITE_ANALYTICS_URL are configured.
 * Strictly permits aggregate event names only — never symptoms, transcripts, or PHI.
 */
export const ALLOWED_EVENTS = [
  'page_view',
  'chat_started',
  'card_opened',
  'chat_unavailable',
  'share_initiated',
];

export function isAnalyticsEnabled(env = {}) {
  return env.VITE_ANALYTICS_ENABLED === 'true' && Boolean(String(env.VITE_ANALYTICS_URL || '').trim());
}

export function trackEvent(eventName, env = {}) {
  if (!ALLOWED_EVENTS.includes(eventName)) {
    return { sent: false, reason: 'disallowed_event' };
  }
  if (!isAnalyticsEnabled(env)) {
    return { sent: false, reason: 'analytics_disabled' };
  }
  return { sent: true, event: eventName };
}
