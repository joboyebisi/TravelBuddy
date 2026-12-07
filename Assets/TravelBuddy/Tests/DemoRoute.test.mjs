import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoRoute} from '../DemoRoute.ts';
import {PlaceGuide} from '../Trip.ts';

test('the bundled route supports back, completion and restart', () => {
  const guide = new PlaceGuide(demoRoute);
  assert.equal(guide.snapshot().currentPlace.id, 'station');
  assert.equal(guide.markFound().currentPlace.id, 'brunswick');
  assert.equal(guide.previous().currentPlace.id, 'station');
  for (const place of demoRoute) {
    assert.equal(guide.snapshot().currentPlace.id, place.id);
    guide.markFound();
  }
  const complete = guide.snapshot();
  assert.equal(complete.completed, true);
  assert.equal(complete.visitedPlaces, demoRoute.length);
  assert.ok(complete.itinerary.every(({status}) => status === 'visited'));
  assert.equal(guide.previous().currentPlace.id, 'museum');
  assert.equal(guide.restart().currentPlace.id, 'station');
});

