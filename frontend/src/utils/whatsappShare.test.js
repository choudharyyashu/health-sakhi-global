import test from 'node:test';
import assert from 'node:assert/strict';

function buildWhatsAppShareUrl(previewText) {
  const trimmed = String(previewText || '').trim();
  if (!trimmed) return null;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(trimmed)}`;
}

test('WhatsApp share: cancel or empty preview produces no share URL', () => {
  assert.equal(buildWhatsAppShareUrl(''), null);
  assert.equal(buildWhatsAppShareUrl('   '), null);
  assert.equal(buildWhatsAppShareUrl(null), null);
});

test('WhatsApp share: edited preview encodes only confirmed text', () => {
  const edited = 'Health2App™ — Fever guidance summary. WhatsApp is not an emergency service.';
  const url = buildWhatsAppShareUrl(edited);
  assert.ok(url.startsWith('https://api.whatsapp.com/send?text='));
  assert.equal(decodeURIComponent(url.split('text=')[1]), edited);
});
