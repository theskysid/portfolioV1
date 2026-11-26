import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyPalette, millisecondsToMidnight, palettes, resolvePalette, validPreference } from '../src/lib/palettes.js';

test('one palette per local calendar day, including month and year boundaries', () => {
  for (const [year, month, day] of [[2026, 10, 19], [2026, 11, 31], [2028, 1, 29]]) {
    const morning = new Date(year, month, day, 0, 0, 0);
    const evening = new Date(year, month, day, 23, 59, 59);
    assert.equal(dailyPalette(morning), dailyPalette(evening));
    assert.notEqual(dailyPalette(evening), dailyPalette(new Date(year, month, day + 1)));
    assert.equal(dailyPalette(morning), dailyPalette(new Date(year, month, day + palettes.length)));
  }
});

test('a fixed choice survives a date change; invalid preferences return to daily rotation', () => {
  const before = new Date(2026, 10, 19);
  const after = new Date(2026, 10, 20);
  for (const palette of palettes) {
    assert.equal(resolvePalette(palette.id, before), palette);
    assert.equal(resolvePalette(palette.id, after), palette);
  }
  for (const invalid of [null, '', 'old-theme', '{invalid}']) {
    assert.equal(validPreference(invalid), 'daily');
    assert.equal(resolvePalette(invalid, before), dailyPalette(before));
  }
});

test('midnight scheduling follows the local calendar, including DST transitions', () => {
  const previous = process.env.TZ;
  try {
    process.env.TZ = 'America/New_York';
    assert.equal(millisecondsToMidnight(new Date(2026, 2, 8)), 23 * 3600000);
    assert.equal(millisecondsToMidnight(new Date(2026, 10, 1)), 25 * 3600000);
    assert.equal(millisecondsToMidnight(new Date(2026, 10, 19, 23, 59, 59)), 1000);
    process.env.TZ = 'Asia/Kolkata';
    assert.equal(millisecondsToMidnight(new Date(2026, 10, 19)), 24 * 3600000);
    assert.equal(dailyPalette(new Date('2026-11-18T18:30:00Z')), dailyPalette(new Date(2026, 10, 19)));
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});

function luminance(hex) {
  const rgb = [1, 3, 5].map(offset => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);

test('all palettes keep body, muted and accent text readable on every surface', () => {
  for (const palette of palettes) {
    for (const text of ['ink', 'muted', 'accent', 'secondary']) {
      for (const surface of ['background', 'surface', 'raised']) {
        assert.ok(contrast(palette[text], palette[surface]) >= 4.5, `${palette.name}: ${text} on ${surface}`);
      }
    }
    assert.ok(contrast('#191713', palette.accent) >= 4.5, `${palette.name}: button text`);
  }
});
