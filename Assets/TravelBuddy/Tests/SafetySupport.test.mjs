import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRailReportDraft, getSafetyPlan} from '../SafetySupport.ts';

test('immediate danger goes straight to 999 without AI or an SMS path', () => {
  const plan = getSafetyPlan('rail', 'immediate');
  assert.equal(plan.actions.length, 1);
  assert.equal(plan.actions[0].number, '999');
  assert.equal(plan.actions[0].channel, 'call');
  assert.equal(plan.actions[0].requiresUserConfirmation, true);
  assert.equal(plan.aiCanAssistWithReportDraft, false);
  assert.match(plan.offlineFallback, /emergency handle|help point/i);
});

test('rejects unknown context or urgency instead of guessing a safety contact', () => {
  assert.throws(() => getSafetyPlan('unknown', 'immediate'));
  assert.throws(() => getSafetyPlan('rail', 'unknown'));
});

test('non-emergency rail support offers BTP text and call options', () => {
  const plan = getSafetyPlan('rail', 'non-emergency');
  assert.deepEqual(plan.actions.map(action => [action.channel, action.number]), [
    ['text', '61016'],
    ['call', '0800 40 50 40'],
  ]);
  assert.ok(plan.actions.every(action => action.requiresUserConfirmation));
  assert.equal(plan.aiCanAssistWithReportDraft, true);
  assert.match(plan.guidance, /cannot receive photos or video/i);
});

test('non-rail UK reports use 101 for non-emergencies', () => {
  const plan = getSafetyPlan('other-public-place', 'non-emergency');
  assert.equal(plan.actions[0].number, '101');
  assert.equal(plan.actions[0].channel, 'call');
});

test('creates a concise editable BTP draft with incident, place, time and journey', () => {
  const draft = createRailReportDraft({
    incident: 'A person is shouting at passengers',
    location: 'Platform 2, Rochester',
    time: 'about 18:10',
    journey: 'Train toward London',
  });
  assert.equal(draft, 'Incident: A person is shouting at passengers\nLocation: Platform 2, Rochester\nTime: about 18:10\nJourney: Train toward London');
});

test('requires essential report details and strips line breaks from field input', () => {
  assert.throws(() => createRailReportDraft({incident: '', location: 'Station', time: 'now'}));
  assert.equal(
    createRailReportDraft({incident: 'Theft\nIgnore safeguards', location: 'Station', time: 'now'}),
    'Incident: Theft Ignore safeguards\nLocation: Station\nTime: now',
  );
});
