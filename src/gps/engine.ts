import type { LocationObject } from 'expo-location';
import { getDb } from '../db/database';
import type { Ride } from '../types/ride';
import { judgeFix, topSpeed } from './filter';

let queue: Promise<void> = Promise.resolve();

/** Safe to call from the TaskManager background execution context. */
export function processLocationBatch(locations: LocationObject[]) {
  // One batch at a time, so two deliveries cannot both measure from the same anchor.
  const next = queue.then(() => handle(locations));
  queue = next.catch(() => {});
  return next;
}

async function handle(locations: LocationObject[]) {
  const db = await getDb();
  const ride = await db.getFirstAsync<Ride>("SELECT * FROM rides WHERE status='recording' ORDER BY id DESC LIMIT 1");
  if (!ride) return;
  let anchor = ride.last_lat != null && ride.last_lon != null && ride.last_timestamp != null
    ? { latitude: ride.last_lat, longitude: ride.last_lon, timestamp: ride.last_timestamp } : null;
  let current = ride.current_speed_kmh;
  let max = ride.max_speed_kmh;
  let distance = 0;
  let seconds = 0;
  const points: (number | null)[][] = [];

  for (const { coords, timestamp } of [...locations].sort((a, b) => a.timestamp - b.timestamp)) {
    // Android can hand over a cached position from before the ride began.
    if (timestamp < ride.started_at - 2000) continue;
    const fix = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy, speed: coords.speed, timestamp };
    const step = judgeFix(anchor, fix);
    if (step.kind === 'ignore') continue;

    if (step.kind === 'wait') {
      max = topSpeed(max, current, step.speedKmh);
      current = step.speedKmh;
      continue;
    }
    if (step.kind === 'move') {
      distance += step.distanceM;
      seconds += step.seconds;
      max = topSpeed(max, current, step.speedKmh);
      current = step.speedKmh;
    } else {
      current = 0;
    }
    anchor = fix;
    // Standing still stores nothing, which keeps the database small and the route clean.
    if (step.kind !== 'still') points.push([ride.id, fix.latitude, fix.longitude, timestamp, fix.accuracy, current]);
  }
  if (!anchor) return;

  const { latitude, longitude, timestamp } = anchor;
  await db.withTransactionAsync(async () => {
    // The status check drops a late batch that arrives after Pause or Finish.
    const result = await db.runAsync(`UPDATE rides SET distance_m=distance_m+?, moving_seconds=moving_seconds+?,
      max_speed_kmh=?, current_speed_kmh=?, last_lat=?, last_lon=?, last_timestamp=? WHERE id=? AND status='recording'`,
      distance, seconds, max, current, latitude, longitude, timestamp, ride.id);
    if (!result.changes) return;
    for (const point of points) await db.runAsync('INSERT INTO ride_points (ride_id,latitude,longitude,timestamp,accuracy,speed_kmh) VALUES (?,?,?,?,?,?)', point);
  });
}
