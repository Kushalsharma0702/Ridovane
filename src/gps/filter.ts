// Pure GPS filtering, with no native imports so it can be tested on its own.
const MAX_ACCURACY_M = 35;
const MAX_SPEED_KMH = 220;
const MAX_GAP_MS = 30_000;
const MIN_SEGMENT_M = 3;
const MAX_SEGMENT_THRESHOLD_M = 10;
const MIN_MOVING_KMH = 2;
const MIN_DRIFT_RADIUS_M = 8;

export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const rad = (v: number) => (v * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(Math.min(1, a)));
}

export type Anchor = { latitude: number; longitude: number; timestamp: number };
export type Fix = Anchor & { accuracy: number | null; speed: number | null };
export type Step =
  | { kind: 'ignore' } // unusable fix: change nothing
  | { kind: 'anchor' } // first fix, or first after a gap: start measuring from here
  | { kind: 'still' } // not moving: follow the position so drift never adds up
  | { kind: 'wait'; speedKmh: number } // moving, but too little to measure: keep the old anchor
  | { kind: 'move'; distanceM: number; seconds: number; speedKmh: number };

export function judgeFix(anchor: Anchor | null, fix: Fix): Step {
  if (!Number.isFinite(fix.latitude) || !Number.isFinite(fix.longitude)) return { kind: 'ignore' };
  if (fix.accuracy != null && fix.accuracy > MAX_ACCURACY_M) return { kind: 'ignore' };
  if (!anchor) return { kind: 'anchor' };

  const elapsedMs = fix.timestamp - anchor.timestamp;
  if (elapsedMs <= 0) return { kind: 'ignore' };
  // Never bridge a tunnel or a suspended-app gap.
  if (elapsedMs > MAX_GAP_MS) return { kind: 'anchor' };

  const distanceM = haversineMeters(anchor.latitude, anchor.longitude, fix.latitude, fix.longitude);
  const segmentKmh = (distanceM / (elapsedMs / 1000)) * 3.6;
  // The receiver's own (Doppler) speed is steadier than speed worked out from two positions.
  const sensorKmh = fix.speed != null && fix.speed >= 0 ? fix.speed * 3.6 : null;
  // Receivers sometimes report zero while the position is clearly moving; then trust the positions.
  const jumped = distanceM > Math.max(MIN_DRIFT_RADIUS_M, (fix.accuracy ?? 0) * 1.5);
  const speedKmh = sensorKmh == null || (sensorKmh < MIN_MOVING_KMH && jumped) ? segmentKmh : sensorKmh;
  if (speedKmh > MAX_SPEED_KMH || segmentKmh > MAX_SPEED_KMH) return { kind: 'ignore' };
  if (speedKmh < MIN_MOVING_KMH) return { kind: 'still' };

  // A weaker signal needs a longer step before it counts as real movement.
  const threshold = Math.min(MAX_SEGMENT_THRESHOLD_M, Math.max(MIN_SEGMENT_M, (fix.accuracy ?? 0) * 0.3));
  if (distanceM < threshold) return { kind: 'wait', speedKmh };
  return { kind: 'move', distanceM, seconds: elapsedMs / 1000, speedKmh };
}

/** A new top speed has to be held for two fixes in a row, so one noisy reading cannot set it. */
export function topSpeed(previousMax: number, previousKmh: number, currentKmh: number) {
  return Math.max(previousMax, Math.min(previousKmh, currentKmh));
}
