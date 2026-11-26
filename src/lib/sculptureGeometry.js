const TAU = Math.PI * 2;

export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export function normalize(vector) {
  const length = Math.hypot(...vector) || 1;
  return vector.map(value => value / length);
}

const knotCenter = t => [
  (2 + Math.cos(3 * t)) * Math.cos(2 * t) * 44,
  (2 + Math.cos(3 * t)) * Math.sin(2 * t) * 44,
  Math.sin(3 * t) * 44,
];

// Shared vertex counts make morphing possible without tearing the surface.
export function createGeometry(shape, segments = 88, sides = 18) {
  if (!['knot', 'orbit', 'core'].includes(shape)) throw new Error(`Unknown shape: ${shape}`);
  if (!Number.isInteger(segments) || !Number.isInteger(sides) || segments < 3 || sides < 3) {
    throw new RangeError('A surface needs at least three segments and three sides.');
  }
  return Array.from({ length: segments * sides }, (_, index) => {
    const u = Math.floor(index / sides) / segments * TAU;
    const side = index % sides;
    const v = side / sides * TAU;
    if (shape === 'orbit') {
      return [
        (100 + 38 * Math.cos(v)) * Math.cos(u),
        (100 + 38 * Math.cos(v)) * Math.sin(u),
        38 * Math.sin(v),
      ];
    }
    if (shape === 'core') {
      // Sweep pole to pole once rather than painting two overlapping spheres.
      const latitude = side / (sides - 1) * Math.PI;
      const radius = 108 + 5 * Math.sin(6 * u) * Math.sin(latitude);
      return [
        radius * Math.cos(u) * Math.sin(latitude),
        radius * Math.sin(u) * Math.sin(latitude),
        radius * Math.cos(latitude),
      ];
    }
    const center = knotCenter(u);
    const next = knotCenter(u + 0.001);
    const tangent = normalize(next.map((value, axis) => value - center[axis]));
    const normal = normalize(cross(tangent, [0, 0, 1]));
    const binormal = cross(tangent, normal);
    return center.map((value, axis) => value + 24 * (Math.cos(v) * normal[axis] + Math.sin(v) * binormal[axis]));
  });
}

export function createFaces(segments, sides) {
  return Array.from({ length: segments * sides }, (_, index) => {
    const segment = Math.floor(index / sides);
    const side = index % sides;
    return [
      index,
      ((segment + 1) % segments) * sides + side,
      ((segment + 1) % segments) * sides + (side + 1) % sides,
      segment * sides + (side + 1) % sides,
    ];
  });
}

export function surfaceNormal(points) {
  const a = points[1].map((value, axis) => value - points[0][axis]);
  const b = points[3].map((value, axis) => value - points[0][axis]);
  const normal = cross(a, b);
  // At a sphere's poles, adjacent vertices coincide. Use the radial normal.
  return Math.hypot(...normal) < 1e-7 ? normalize(points[0]) : normalize(normal);
}

// Exponential damping keeps morph timing consistent at 30, 60, or 120 Hz.
export function morphFactor(deltaMs, animated = true) {
  return animated ? 1 - Math.exp(-Math.max(0, deltaMs) / 230) : 1;
}
