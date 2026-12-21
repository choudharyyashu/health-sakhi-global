import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLOWED_EVENTS, isAnalyticsEnabled, trackEvent } from './analytics.js';

test('Analytics is disabled by default without explicit config', () => {
  assert.equal(isAnalyticsEnabled({}), false);
  const res = trackEvent('page_view', {});
  assert.equal(res.sent, false);
  assert.equal(res.reason, 'analytics_disabled');
});

test('Analytics rejects disallowed or PHI-carrying event names', () => {
  const res = trackEvent('symptom_text', { VITE_ANALYTICS_ENABLED: 'true', VITE_ANALYTICS_URL: 'https://plausible.io/api/event' });
  assert.equal(res.sent, false);
  assert.equal(res.reason, 'disallowed_event');
});

test('Analytics permits only the 5 approved aggregate events when enabled', () => {
  assert.deepEqual(ALLOWED_EVENTS, ['page_view', 'chat_started', 'card_opened', 'chat_unavailable', 'share_initiated']);
  const res = trackEvent('chat_started', { VITE_ANALYTICS_ENABLED: 'true', VITE_ANALYTICS_URL: 'https://plausible.io/api/event' });
  assert.equal(res.sent, true);
  assert.equal(res.event, 'chat_started');
});
