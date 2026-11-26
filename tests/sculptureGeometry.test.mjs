import test from 'node:test';
import assert from 'node:assert/strict';
import { createGeometry, createFaces, surfaceNormal, morphFactor } from '../src/lib/sculptureGeometry.js';

for (const [segments, sides] of [[88, 18], [60, 14]]) {
  test(`all morph targets share finite, bounded vertices at ${segments} × ${sides}`, () => {
    for (const shape of ['knot', 'orbit', 'core']) {
      const vertices = createGeometry(shape, segments, sides);
      assert.equal(vertices.length, segments * sides);
      for (const point of vertices) {
        assert.equal(point.length, 3);
        assert.ok(point.every(Number.isFinite));
        assert.ok(Math.hypot(...point) < 170, 'surface fits inside the projection volume');
      }
    }
  });

  test(`mesh has no dangling edges at ${segments} × ${sides}`, () => {
    const faces = createFaces(segments, sides);
    const edges = new Map();
    for (const face of faces) {
      assert.equal(new Set(face).size, 4);
      face.forEach((index, position) => {
        assert.ok(index >= 0 && index < segments * sides);
        const next = face[(position + 1) % 4];
        const edge = [index, next].sort((a, b) => a - b).join(':');
        edges.set(edge, (edges.get(edge) || 0) + 1);
      });
    }
    assert.ok([...edges.values()].every(count => count === 2));
  });
}

test('orbit retains a central hole and the specified tube radius', () => {
  for (const [x, y, z] of createGeometry('orbit')) {
    const radial = Math.hypot(x, y);
    assert.ok(radial >= 62 - 1e-9);
    assert.ok(Math.abs(Math.hypot(radial - 100, z) - 38) < 1e-9);
  }
});

test('core sweeps from north to south once, without overlapping hemispheres', () => {
  const vertices = createGeometry('core', 60, 14);
  for (let segment = 0; segment < 60; segment++) {
    const ring = vertices.slice(segment * 14, (segment + 1) * 14);
    assert.ok(Math.abs(ring[0][2] - 108) < 1e-9);
    assert.ok(Math.abs(ring.at(-1)[2] + 108) < 1e-9);
    for (let i = 1; i < ring.length; i++) assert.ok(ring[i][2] < ring[i - 1][2]);
  }
});

test('lighting normals stay finite and normalized, including collapsed pole faces', () => {
  for (const shape of ['knot', 'orbit', 'core']) {
    const points = createGeometry(shape);
    for (const face of createFaces(88, 18)) {
      const normal = surfaceNormal(face.map(index => points[index]));
      assert.ok(normal.every(Number.isFinite));
      assert.ok(Math.abs(Math.hypot(...normal) - 1) < 1e-9);
    }
  }
});

test('morphs converge equally at 30, 60, and 120 fps without overshoot', () => {
  const remaining = fps => {
    let value = 0;
    for (let frame = 0; frame < fps; frame++) {
      value += (1 - value) * morphFactor(1000 / fps);
      assert.ok(value >= 0 && value <= 1);
    }
    return value;
  };
  assert.ok(Math.abs(remaining(30) - remaining(120)) < 1e-12);
  assert.ok(Math.abs(remaining(60) - remaining(120)) < 1e-12);
  assert.ok(remaining(60) > 0.98);
  assert.equal(morphFactor(16, false), 1, 'reduced motion applies the target immediately');
});

test('invalid geometry inputs fail explicitly', () => {
  assert.throws(() => createGeometry('unknown'), /Unknown shape/);
  assert.throws(() => createGeometry('knot', 2, 18), RangeError);
  assert.throws(() => createGeometry('core', 60, 1.5), RangeError);
});
