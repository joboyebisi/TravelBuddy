import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Trip} from '../Trip.ts';

const stops = () => [
  {id: 'a', title: 'First stop', description: 'Demo stop'},
  {id: 'b', title: 'Second stop', description: 'Demo stop'},
];

test('rejects empty trips, blank identifiers/titles and duplicate identifiers', () => {
  assert.throws(() => new Trip([]));
  assert.throws(() => new Trip(null));
  assert.throws(() => new Trip([null]));
  assert.throws(() => new Trip([{id: 'a', title: 'Stop', description: null}]));
  assert.throws(() => new Trip([{id: ' ', title: 'Stop', description: ''}]));
  assert.throws(() => new Trip([{id: 'a', title: ' ', description: ''}]));
  assert.throws(() => new Trip([stops()[0], stops()[0]]));
});

test('advances, completes once and allows returning from completion', () => {
  const trip = new Trip(stops());
  assert.equal(trip.current.id, 'a');
  const first = trip.snapshot();
  assert.equal(first.totalStops, 2);
  assert.equal(first.remainingStops, 2);
  const second = trip.advance();
  assert.equal(second.completed, false);
  assert.equal(second.remainingStops, 1);
  assert.equal(trip.current.id, 'b');
  const complete = trip.advance();
  assert.equal(complete.completed, true);
  assert.equal(complete.remainingStops, 0);
  assert.equal(trip.current, undefined);
  assert.equal(trip.advance().currentIndex, 2);
  assert.equal(trip.previous().completed, false);
  assert.equal(trip.current.id, 'b');
});

test('previous and restart preserve valid bounds', () => {
  const trip = new Trip(stops());
  assert.equal(trip.previous().currentIndex, 0);
  trip.advance();
  assert.equal(trip.restart().currentIndex, 0);
  assert.equal(trip.current.id, 'a');
});

test('external mutations cannot change itinerary state', () => {
  const input = stops();
  const trip = new Trip(input);
  input[0].title = 'Changed';
  trip.current.title = 'Changed again';
  trip.snapshot().stops[0].title = 'Snapshot mutation';
  assert.equal(trip.current.title, 'First stop');
});
