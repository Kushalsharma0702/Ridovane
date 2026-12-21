import { getDb } from '../db/database';
import { haversineMeters } from '../gps/filter';

export type RoutePoint = { latitude: number; longitude: number; timestamp: number };

// Hidden at both ends so a shared badge does not point at home or work.
const MAX_TRIM_M = 200;
const SHORT_RIDE_TRIM = 0.15; // short rides hide this share of their length at each end
const MIN_VISIBLE_M = 40;
const MAX_VERTICES = 500;

export async function getRoutePoints(rideId: number): Promise<RoutePoint[]> {
  const db = await getDb();
  return db.getAllAsync<RoutePoint>('SELECT latitude, longitude, timestamp FROM ride_points WHERE ride_id=? ORDER BY timestamp', rideId);
}

/** SVG path of the route's shape fitted to a box, or null if too little is left to draw. */
export function routePath(points: RoutePoint[], width: number, height: number, pad = 14) {
  let total = 0;
  const along = points.map((p, i) => {
    const q = points[i - 1];
    if (q) total += haversineMeters(q.latitude, q.longitude, p.latitude, p.longitude);
    return total;
  });
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return null;
  const away = (a: RoutePoint, b: RoutePoint) => haversineMeters(a.latitude, a.longitude, b.latitude, b.longitude);
  const trim = Math.min(MAX_TRIM_M, total * SHORT_RIDE_TRIM);
  // Trim by distance travelled and by radius, so a loop that passes home again stays hidden.
  const kept = points.filter((p, i) => along[i]! >= trim && total - along[i]! >= trim && away(p, first) >= trim && away(p, last) >= trim);
  if (kept.length < 2) return null;

  const step = Math.max(1, Math.ceil(kept.length / MAX_VERTICES));
  const shown = kept.filter((_, i) => i % step === 0 || i === kept.length - 1);

  const lonScale = Math.cos((shown[0]!.latitude * Math.PI) / 180);
  const xy = shown.map((p) => ({ x: p.longitude * lonScale, y: -p.latitude, p }));
  const xs = xy.map((v) => v.x);
  const ys = xy.map((v) => v.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = Math.max(...xs) - minX;
  const spanY = Math.max(...ys) - minY;
  if (Math.max(spanX, spanY) * 111_320 < MIN_VISIBLE_M) return null;

  const scale = Math.min((width - pad * 2) / (spanX || 1e-9), (height - pad * 2) / (spanY || 1e-9));
  const ox = (width - spanX * scale) / 2;
  const oy = (height - spanY * scale) / 2;
  const out = xy.map((v) => ({ x: +(ox + (v.x - minX) * scale).toFixed(1), y: +(oy + (v.y - minY) * scale).toFixed(1) }));

  // Break the line across GPS gaps, pauses and hidden stretches instead of inventing a path.
  const d = out.map((v, i) => {
    const prev = xy[i - 1];
    const gap = !prev || away(prev.p, xy[i]!.p) > 150 * step;
    return `${gap ? 'M' : 'L'}${v.x} ${v.y}`;
  }).join(' ');
  return { d, start: out[0]!, end: out[out.length - 1]!, trimM: Math.round(trim) };
}
