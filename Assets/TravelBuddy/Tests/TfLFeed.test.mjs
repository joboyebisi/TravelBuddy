import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arrivalLines, destinationFromSpeech, isFresh, museumBoardingCue, nextMuseumTrain, parseArrivals, parseLineStatus, piccadillyStations} from '../TfLFeed.ts';

test('disruption takes precedence over a second good-service status', () => {
  assert.equal(parseLineStatus([{id: 'piccadilly', lineStatuses: [
    {statusSeverityDescription: 'Good Service'}, {statusSeverityDescription: 'Minor Delays'},
  ]}]), 'Minor Delays +');
  assert.throws(() => parseLineStatus([{id: 'piccadilly', lineStatuses: []}]));
});

test('arrivals exclude other stations, lines and expired predictions and show both platforms', () => {
  const now = Date.parse('2026-12-07T20:00:00Z');
  const station = piccadillyStations[0];
  const row = (destinationName, seconds, platformName, lineId = 'piccadilly', naptanId = station) =>
    ({destinationName, lineId, naptanId, platformName, expectedArrival: new Date(now + seconds * 1000).toISOString()});
  const arrivals = parseArrivals([
    row('Heathrow Terminal 5 Underground Station', 121, 'Westbound - Platform 5'),
    row('Cockfosters', 61, 'Eastbound - Platform 6'),
    row('Arnos Grove', 90, 'Eastbound - Platform 6'),
    row('Other station', 30, 'Platform 5', 'piccadilly', piccadillyStations[1]),
    row('Other line', 30, 'Platform 5', 'central'),
    row('Expired', -60, 'Platform 5'),
  ], station, now);
  assert.deepEqual(arrivalLines(arrivals, now), ['Cockfosters · 2 min · Platform 6', 'Heathrow Terminal 5 · 3 min · Platform 5']);
  assert.deepEqual(arrivalLines(arrivals, now + 180000), []);
});

test('feed freshness rejects missing, future-dated and expired readings', () => {
  assert.equal(isFresh(undefined, 30000, 45000), false);
  assert.equal(isFresh({value: [], fetchedAt: 31000}, 30000, 45000), false);
  assert.equal(isFresh({value: [], fetchedAt: 0}, 45000, 45000), false);
  assert.equal(isFresh({value: [], fetchedAt: 0}, 44999, 45000), true);
});

test('museum boarding cue requires a recognizable westbound prediction that has not expired', () => {
  const now = 60000;
  const predictions = [
    {destination: 'Heathrow', platform: 'Westbound - Platform 2', expectedAt: 0},
    {destination: 'Cockfosters', platform: 'Eastbound - Platform 1', expectedAt: 90000},
    {destination: 'Check Front of Train', platform: 'Westbound - Platform 2', expectedAt: 100000},
    {destination: 'Russell Square', platform: 'Westbound - Platform 2', expectedAt: 110000},
    {destination: 'Heathrow Terminal 5', platform: 'Westbound - Platform 2', expectedAt: 120000},
  ];
  assert.equal(nextMuseumTrain(predictions, now)?.destination, 'Heathrow Terminal 5');
  assert.equal(nextMuseumTrain(predictions.slice(0, -1), now), undefined);
});

test('platform guidance distinguishes live, stale, expired and conflicting predictions', () => {
  const now = 60000;
  const train = {destination: 'Uxbridge', platform: 'Westbound - Platform 2', expectedAt: now + 60001};
  assert.equal(museumBoardingCue({value: [train], fetchedAt: now}, now), 'Train towards Uxbridge\n2 min · TfL live');
  assert.match(museumBoardingCue({value: [train], fetchedAt: now - 45000}, now), /No live match/);
  assert.match(museumBoardingCue({value: [{...train, expectedAt: now - 1}], fetchedAt: now}, now), /No live match/);
  assert.match(museumBoardingCue({value: [{...train, platform: 'Westbound - Platform 1'}], fetchedAt: now}, now), /staff/);
  assert.match(museumBoardingCue({value: [{...train, platform: 'Westbound'}], fetchedAt: now}, now), /staff/);
});

test('spoken place names choose the right direction and ambiguous input is rejected', () => {
  assert.equal(destinationFromSpeech('Take me to the British Museum, please!'), 'holborn');
  assert.equal(destinationFromSpeech('King’s Cross St Pancras'), 'kingsCross');
  assert.equal(destinationFromSpeech('Holborn or Kings Cross'), undefined);
  assert.equal(destinationFromSpeech('Rayners Lane'), undefined);
  const now = 60000;
  const west = {destination: 'Rayners Lane', platform: 'Westbound - Platform 2', expectedAt: now + 10000};
  const east = {destination: 'Cockfosters', platform: 'Eastbound - Platform 1', expectedAt: now + 20000};
  const reading = {value: [west, east], fetchedAt: now};
  assert.match(museumBoardingCue(reading, now, 'holborn'), /towards Rayners Lane/);
  assert.match(museumBoardingCue(reading, now, 'kingsCross'), /towards Cockfosters/);
});
