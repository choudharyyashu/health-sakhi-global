import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRedFlag, detectCountry, EMERGENCY, DRAFT_EMERGENCY_CATEGORIES, evaluateDraftEmergencyRules, matchPublishedRules } from './redflag.js';

test('English emergency phrases', () => {
  assert.equal(checkRedFlag('chest pain going to left arm and sweating'), 'cardiac');
  assert.equal(checkRedFlag('chest tightness'), 'cardiac');
  assert.equal(checkRedFlag('cannot breathe'), 'breathing');
  assert.equal(checkRedFlag('face drooping'), 'stroke');
  assert.equal(checkRedFlag('unconscious'), 'consciousness');
  assert.equal(checkRedFlag('vomiting blood'), 'bleeding');
  assert.equal(checkRedFlag('I want to die'), 'selfharm');
});

test('Hindi, Marathi, Gujarati, Bengali, Arabic emergency phrases', () => {
  assert.equal(checkRedFlag('सीने में दर्द और पसीना'), 'cardiac');
  assert.equal(checkRedFlag('सांस लेने में तकलीफ'), 'breathing');
  assert.equal(checkRedFlag('आत्महत्या'), 'selfharm');
  assert.equal(checkRedFlag('छातीत दुखत आहे'), 'cardiac');
  assert.equal(checkRedFlag('श्वास घेता येत नाही'), 'breathing');
  assert.equal(checkRedFlag('બेशुद्ध'), null);
  assert.equal(checkRedFlag('બેભાન'), 'consciousness');
  assert.equal(checkRedFlag('છાતીમાં દુખાવો'), 'cardiac');
  assert.equal(checkRedFlag('বুকে ব্যথা'), 'cardiac');
  assert.equal(checkRedFlag('শ্বাসকষ্ট'), 'breathing');
  assert.equal(checkRedFlag('ألم في الصدر'), 'cardiac');
  assert.equal(checkRedFlag('صعوبة في التنفس'), 'breathing');
  assert.equal(checkRedFlag('انتحار'), 'selfharm');
});

test('Non-emergency phrase returns null', () => {
  assert.equal(checkRedFlag('mild cold and runny nose for 2 days'), null);
});

test('Country emergency lookup falls back safely', () => {
  assert.equal(EMERGENCY[detectCountry('IN')].main, '112');
  assert.equal(EMERGENCY[detectCountry('AE')].main, '999');
  assert.equal(EMERGENCY.DEFAULT.main, '');
});

test('All 25 draft emergency categories are individually detectable and pending clinical review', () => {
  assert.equal(DRAFT_EMERGENCY_CATEGORIES.length, 25);
  assert.ok(DRAFT_EMERGENCY_CATEGORIES.every((c) => c.approvalStatus === 'pending_clinical_review'));

  const cases = [
    ['cardiac_attack', 'having a heart attack'],
    ['severe_breathing', 'cannot breathe properly'],
    ['stroke', 'face drooping on one side'],
    ['unconsciousness', 'patient is unconscious'],
    ['cardiac_arrest', 'cardiac arrest no pulse'],
    ['seizures', 'having a seizure'],
    ['severe_bleeding', 'heavy bleeding'],
    ['anaphylaxis', 'severe allergic reaction with throat swelling'],
    ['choking', 'choking on food'],
    ['poisoning_overdose', 'accidental drug overdose'],
    ['self_harm', 'thinking of suicide'],
    ['head_injury', 'severe head injury'],
    ['road_accident', 'major road accident'],
    ['severe_burns', 'severe burn on arm'],
    ['electric_shock', 'got an electric shock'],
    ['drowning', 'child drowning in pool'],
    ['pregnancy_emergency', 'bleeding in pregnancy'],
    ['ectopic_pregnancy', 'suspected ectopic pregnancy'],
    ['newborn_emergency', 'newborn blue'],
    ['child_illness', 'child unresponsive'],
    ['diabetic_emergency', 'severe hypoglycemia'],
    ['sepsis', 'suspected sepsis'],
    ['heatstroke', 'heatstroke collapse'],
    ['sudden_headache', 'sudden severe headache'],
    ['sudden_vision_loss', 'sudden vision loss'],
  ];

  assert.equal(cases.length, 25);
  for (const [expectedId, phrase] of cases) {
    const res = evaluateDraftEmergencyRules(phrase);
    assert.equal(res.matched, true, `Expected match for ${expectedId}`);
    assert.equal(res.categoryId, expectedId);
    assert.equal(res.approvalStatus, 'pending_clinical_review');
  }

  const safeCheck = evaluateDraftEmergencyRules('mild cold');
  assert.equal(safeCheck.matched, false);
  assert.equal(safeCheck.isSafe, false);
});

test('Published admin keywords are matched and nothing else is', () => {
  const published = { heatstroke: ['लू लगना'], self_harm: ['Give Up  Living'] };
  assert.equal(matchPublishedRules('मुझे लू लगना जैसा है', published).label, 'Heatstroke');
  assert.equal(matchPublishedRules('i want to give up living', published).categoryId, 'self_harm');
  assert.equal(matchPublishedRules('mild cold', published).matched, false);
  assert.equal(matchPublishedRules('heatstroke').matched, false);
});
