export type RideStatus = 'recording' | 'paused' | 'finished';

export interface Ride {
  id: number;
  started_at: number;
  ended_at: number | null;
  paused_at: number | null;
  paused_ms: number;
  distance_m: number;
  moving_seconds: number;
  max_speed_kmh: number;
  current_speed_kmh: number;
  last_lat: number | null;
  last_lon: number | null;
  last_timestamp: number | null;
  status: RideStatus;
}

export interface RideSummary extends Ride {
  duration_seconds: number;
  average_speed_kmh: number;
}
