const { test } = require('node:test');
const assert = require('node:assert/strict');
const { DEMO_ROUTES } = require('../.test-build/data/routes');
const { distanceKm, pointAtDistance, routeLengthKm, roundTripPosition, directionalTripPosition } = require('../.test-build/utils/routeGeometry');
const { simulateFleet, PLAYBACK_SPEED, TICK_MS } = require('../.test-build/services/simulation');
const { createMockTrackingSource } = require('../.test-build/services/mockTrackingSource');

test('route interpolation handles uneven segments and repeated points', () => {
  const path = [{ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 }, { latitude: 0, longitude: 3 }];
  const point = pointAtDistance(path, routeLengthKm(path) / 2);
  assert.ok(Math.abs(point.longitude - 1.5) < 1e-10);
  assert.deepEqual(pointAtDistance(path, -1), path[0]);
  assert.deepEqual(pointAtDistance(path, 1000), path.at(-1));
  assert.throws(() => pointAtDistance([], 0));
});

test('vehicles reflect at termini without teleporting, including multiple laps', () => {
  assert.ok(Math.abs(roundTripPosition(9.9, 10).distance - 9.9) < 1e-10);
  assert.equal(roundTripPosition(9.9, 10).direction, 'outbound');
  assert.deepEqual(roundTripPosition(10, 10), { distance: 10, direction: 'inbound' });
  assert.ok(Math.abs(roundTripPosition(10.1, 10).distance - 9.9) < 1e-10);
  assert.deepEqual(roundTripPosition(41, 10), { distance: 1, direction: 'outbound' });
  assert.deepEqual(roundTripPosition(0, 0), { distance: 0, direction: 'outbound' });
});

function isOnSegment(point, start, end) {
  const dx = end.longitude - start.longitude;
  const dy = end.latitude - start.latitude;
  const fraction = Math.abs(dx) > Math.abs(dy) ? (point.longitude - start.longitude) / dx : (point.latitude - start.latitude) / dy;
  return fraction >= -1e-8 && fraction <= 1 + 1e-8 &&
    Math.abs(start.longitude + dx * fraction - point.longitude) < 1e-8 &&
    Math.abs(start.latitude + dy * fraction - point.latitude) < 1e-8;
}

test('all 13 vehicles stay on the correct directional shape over 12 hours', () => {
  const initial = simulateFleet(0, 1000);
  assert.equal(new Set(initial.vehicles.map(v => v.id)).size, 13);
  assert.equal(initial.vehicles.filter(v => v.status === 'Operating').length, 13);
  for (const route of DEMO_ROUTES) {
    assert.equal(initial.vehicles.filter(v => v.routeId === route.id).length, route.code === '13C' ? 5 : 4);
    assert.ok(initial.vehicles.filter(v => v.routeId === route.id).every(v => v.id.startsWith(route.code + '-')));
  }
  for (let elapsed = 0; elapsed < 12 * 3600000; elapsed += 37000) {
    const snapshot = simulateFleet(elapsed, 1000 + elapsed);
    for (const vehicle of snapshot.vehicles) {
      const route = DEMO_ROUTES.find(route => route.id === vehicle.routeId);
      const path = vehicle.direction === 'outbound' ? route.coordinates : route.returnCoordinates;
      assert.ok(path.slice(1).some((end, i) => isOnSegment(vehicle, path[i], end)));
      assert.equal(vehicle.lastUpdated, 1000 + elapsed);
    }
  }
});

test('unequal directional legs join continuously at both termini', () => {
  assert.deepEqual(directionalTripPosition(10, 10, 8), { distance: 0, direction: 'inbound' });
  assert.deepEqual(directionalTripPosition(18, 10, 8), { distance: 0, direction: 'outbound' });
  for (const route of DEMO_ROUTES) {
    assert.deepEqual(route.coordinates.at(-1), route.returnCoordinates[0]);
    assert.deepEqual(route.returnCoordinates.at(-1), route.coordinates[0]);
    assert.notDeepEqual(route.coordinates, [...route.returnCoordinates].reverse());
    const out = routeLengthKm(route.coordinates), back = routeLengthKm(route.returnCoordinates);
    for (const boundary of [out, out + back]) {
      const before = directionalTripPosition(boundary - 0.00001, out, back);
      const after = directionalTripPosition(boundary + 0.00001, out, back);
      const a = pointAtDistance(before.direction === 'outbound' ? route.coordinates : route.returnCoordinates, before.distance);
      const b = pointAtDistance(after.direction === 'outbound' ? route.coordinates : route.returnCoordinates, after.distance);
      assert.ok(distanceKm(a, b) < 0.00003, route.code + ' endpoint jump');
    }
  }
});

test('reference corridors reach the required endpoint areas and USC-TC', () => {
  const near = (points, latitude, longitude, radiusKm) => points.some(p => distanceKm(p, { latitude, longitude }) < radiusKm);
  const byCode = Object.fromEntries(DEMO_ROUTES.map(r => [r.code, r]));
  for (const code of ['13C', '13H']) {
    for (const points of [byCode[code].coordinates, byCode[code].returnCoordinates]) assert.ok(near(points, 10.3545653, 123.9145849, 0.08));
  }
  assert.ok(near(byCode['13C'].coordinates, 10.3712797, 123.9245736, 0.08));
  assert.ok(near(byCode['13C'].coordinates, 10.2979734, 123.9036774, 0.08));
  assert.ok(near(byCode['13C'].coordinates, 10.3170, 123.9088, 0.15));
  assert.ok(near(byCode['13C'].returnCoordinates, 10.3190768, 123.9034478, 0.08));
  assert.ok(near(byCode['13H'].coordinates, 10.3963948, 123.9216928, 0.08));
  assert.ok(near(byCode['13H'].coordinates, 10.327787, 123.941407, 0.08));
  assert.ok(near(byCode['24G'].coordinates, 10.3792244, 123.9647202, 0.08));
  assert.ok(near(byCode['24G'].coordinates, 10.3392502, 123.9114875, 0.08));
  assert.ok(!near(byCode['24G'].coordinates, 10.3545653, 123.9145849, 0.5));
  for (const route of DEMO_ROUTES) {
    for (const path of [route.coordinates, route.returnCoordinates]) {
      assert.ok(path.length > 450);
      assert.ok(path.slice(1).every((p, i) => distanceKm(p, path[i]) < 0.45));
    }
  }
});

test('travel distance follows elapsed time, speed, and declared playback multiplier', () => {
  const first = simulateFleet(0, 1000).vehicles[0];
  const second = simulateFleet(TICK_MS, 1000 + TICK_MS).vehicles[0];
  const expected = first.speed * TICK_MS * PLAYBACK_SPEED / 3600000;
  assert.ok(Math.abs(distanceKm(first, second) - expected) < 0.0001);
});

test('source uses one timer, stops on unsubscribe, and resumes without background catch-up', () => {
  let now = 1000, activeTimers = 0, scheduled, interval;
  const source = createMockTrackingSource({ now: () => now, every: (callback, ms) => {
    activeTimers++; scheduled = callback; interval = ms;
    return () => { activeTimers--; scheduled = undefined; };
  } });
  const received = [];
  const stopA = source.subscribe(snapshot => received.push(snapshot));
  const stopB = source.subscribe(() => {});
  assert.equal(activeTimers, 1);
  assert.equal(interval, TICK_MS);
  now += TICK_MS; scheduled();
  assert.notEqual(received[0].vehicles[0].latitude, received[1].vehicles[0].latitude);
  stopA(); assert.equal(activeTimers, 1);
  stopB(); assert.equal(activeTimers, 0);
  const paused = source.getSnapshot();
  now += 3600000;
  const stopC = source.subscribe(() => {});
  assert.strictEqual(source.getSnapshot(), paused);
  now += TICK_MS; scheduled();
  assert.deepEqual(source.getSnapshot(), simulateFleet(TICK_MS * 2, now));
  stopC(); stopC(); assert.equal(activeTimers, 0);
});
