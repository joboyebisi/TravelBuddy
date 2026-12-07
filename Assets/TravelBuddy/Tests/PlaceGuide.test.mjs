import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PlaceGuide} from '../Trip.ts';

const places = () => [
  {id: 'museum', title: 'Museum', description: 'Local history', category: 'Culture', guideText: 'Explore the galleries.', lookFor: 'A carved stone arch.'},
  {id: 'market', title: 'Market', description: 'Food and crafts', category: 'Food', guideText: 'Browse local stalls.', lookFor: 'The central clock.'},
];

test('requires usable place content and a non-empty guide', () => {
  assert.throws(() => new PlaceGuide([]));
  assert.throws(() => new PlaceGuide(null));
  assert.throws(() => new PlaceGuide([{...places()[0], guideText: '  '}]));
  assert.throws(() => new PlaceGuide([{...places()[0], lookFor: ''}]));
  assert.throws(() => new PlaceGuide([places()[0], places()[0]]));
});

test('shares place-guide progress with the itinerary companion', () => {
  const guide = new PlaceGuide(places());
  const start = guide.snapshot();
  assert.equal(start.currentPlace.title, 'Museum');
  assert.equal(start.itinerary[0].status, 'current');
  assert.equal(start.itinerary[1].status, 'planned');
  assert.equal(start.totalPlaces, 2);
  assert.equal(start.visitedPlaces, 0);
  assert.equal(start.remainingPlaces, 2);

  const next = guide.markFound();
  assert.equal(next.currentPlace.title, 'Market');
  assert.equal(next.itinerary[0].status, 'visited');
  assert.equal(next.itinerary[1].status, 'current');
  assert.equal(next.visitedPlaces, 1);
  assert.equal(next.remainingPlaces, 1);

  const complete = guide.markFound();
  assert.equal(complete.completed, true);
  assert.equal(complete.currentPlace, undefined);
  assert.equal(complete.visitedPlaces, 2);
  assert.equal(complete.remainingPlaces, 0);
  assert.equal(complete.itinerary[1].status, 'visited');
});

test('supports returning to a place and restarting the route', () => {
  const guide = new PlaceGuide(places());
  guide.markFound();
  assert.equal(guide.previous().currentPlace.title, 'Museum');
  guide.markFound();
  assert.equal(guide.restart().currentIndex, 0);
  assert.equal(guide.snapshot().itinerary[0].status, 'current');
});

test('returns defensive copies of place content', () => {
  const input = places();
  const guide = new PlaceGuide(input);
  input[0].title = 'Changed outside';
  guide.snapshot().currentPlace.title = 'Changed current';
  guide.snapshot().itinerary[0].place.lookFor = 'Changed itinerary';
  assert.equal(guide.snapshot().currentPlace.title, 'Museum');
  assert.equal(guide.snapshot().itinerary[0].place.lookFor, 'A carved stone arch.');
});
