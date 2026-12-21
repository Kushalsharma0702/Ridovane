import * as SQLite from 'expo-sqlite';
import type { Ride, RideSummary } from '../types/ride';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb() {
  if (!dbPromise) dbPromise = SQLite.openDatabaseAsync('ridovane.db');
  return dbPromise;
}

export async function initDb() {
  const db = await getDb();
  await db.execAsync(`PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS rides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at INTEGER NOT NULL,
      ended_at INTEGER,
      paused_at INTEGER,
      paused_ms INTEGER NOT NULL DEFAULT 0,
      distance_m REAL NOT NULL DEFAULT 0,
      moving_seconds REAL NOT NULL DEFAULT 0,
      max_speed_kmh REAL NOT NULL DEFAULT 0,
      current_speed_kmh REAL NOT NULL DEFAULT 0,
      last_lat REAL,
      last_lon REAL,
      last_timestamp INTEGER,
      status TEXT NOT NULL CHECK(status IN ('recording','paused','finished'))
    );
    CREATE TABLE IF NOT EXISTS ride_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ride_id INTEGER NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      timestamp INTEGER NOT NULL,
      accuracy REAL,
      speed_kmh REAL NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_ride_points_ride_id ON ride_points(ride_id);
    CREATE INDEX IF NOT EXISTS idx_rides_started_at ON rides(started_at DESC);`);
  return db;
}

export async function getActiveRide(): Promise<Ride | null> {
  const db = await getDb();
  return db.getFirstAsync<Ride>("SELECT * FROM rides WHERE status IN ('recording','paused') ORDER BY id DESC LIMIT 1");
}

export async function getRide(id: number): Promise<Ride | null> {
  const db = await getDb();
  return db.getFirstAsync<Ride>('SELECT * FROM rides WHERE id = ?', id);
}

export async function createRide(): Promise<number> {
  const db = await getDb();
  const now = Date.now();
  const result = await db.runAsync("INSERT INTO rides (started_at,status) VALUES (?,'recording')", now);
  return result.lastInsertRowId;
}

export async function setRideStatus(id: number, status: 'recording' | 'paused' | 'finished') {
  const db = await getDb();
  const ride = await getRide(id);
  if (!ride) throw new Error('Ride not found');
  const now = Date.now();
  if (status === 'paused') {
    await db.runAsync("UPDATE rides SET status='paused', paused_at=?, current_speed_kmh=0 WHERE id=?", now, id);
  } else if (status === 'recording' && ride.status === 'paused') {
    const pausedFor = ride.paused_at ? Math.max(0, now - ride.paused_at) : 0;
    await db.runAsync("UPDATE rides SET status='recording', paused_ms=paused_ms+?, paused_at=NULL, last_lat=NULL, last_lon=NULL, last_timestamp=NULL WHERE id=?", pausedFor, id);
  } else if (status === 'finished') {
    const pausedFor = ride.status === 'paused' && ride.paused_at ? Math.max(0, now - ride.paused_at) : 0;
    await db.runAsync("UPDATE rides SET status='finished', ended_at=?, paused_ms=paused_ms+?, paused_at=NULL, current_speed_kmh=0 WHERE id=?", now, pausedFor, id);
  }
}

export async function listRides(): Promise<RideSummary[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Ride>("SELECT * FROM rides WHERE status='finished' ORDER BY started_at DESC");
  return rows.map((r) => {
    const end = r.ended_at ?? Date.now();
    const duration = Math.max(0, (end - r.started_at - r.paused_ms) / 1000);
    return { ...r, duration_seconds: duration, average_speed_kmh: r.moving_seconds > 0 ? (r.distance_m / 1000) / (r.moving_seconds / 3600) : 0 };
  });
}

export async function getRideSummary(id: number): Promise<RideSummary | null> {
  const r = await getRide(id);
  if (!r) return null;
  const end = r.ended_at ?? Date.now();
  const duration = Math.max(0, (end - r.started_at - r.paused_ms) / 1000);
  return { ...r, duration_seconds: duration, average_speed_kmh: r.moving_seconds > 0 ? (r.distance_m / 1000) / (r.moving_seconds / 3600) : 0 };
}

export async function deleteRide(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM rides WHERE id=? AND status=\'finished\'', id);
}
