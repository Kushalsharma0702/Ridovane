import type { RideSummary } from '../types/ride';

// Achievements reward distance and consistency, never speed, so none is a reason to ride faster.
export type Achievement = { id: string; mark: string; title: string; hint: string; color: string; earned: (rides: RideSummary[]) => boolean };

const km = (r: RideSummary) => r.distance_m / 1000;
const totalKm = (rides: RideSummary[]) => rides.reduce((sum, r) => sum + km(r), 0);
const single = (min: number) => (rides: RideSummary[]) => rides.some((r) => km(r) >= min);
const hour = (r: RideSummary) => new Date(r.started_at).getHours();
const isEarly = (r: RideSummary) => hour(r) >= 4 && hour(r) < 7;
const isNight = (r: RideSummary) => hour(r) >= 20 || hour(r) < 4;
const real = (rides: RideSummary[]) => rides.filter((r) => km(r) >= 1);

function longestStreak(rides: RideSummary[]) {
  const days = [...new Set(rides.map((r) => {
    const d = new Date(r.started_at);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;
  }))].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  days.forEach((day, i) => { run = i > 0 && day - days[i - 1]! === 1 ? run + 1 : 1; best = Math.max(best, run); });
  return best;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', mark: '1ST', title: 'First Ride', hint: 'Finish a ride of 1 km or more', color: '#FF5A36', earned: single(1) },
  { id: 'd5', mark: '5K', title: 'City Cruiser', hint: '5 km in one ride', color: '#E0915A', earned: single(5) },
  { id: 'd20', mark: '20K', title: 'Road Warrior', hint: '20 km in one ride', color: '#C9D1DC', earned: single(20) },
  { id: 'd50', mark: '50K', title: 'Half Century', hint: '50 km in one ride', color: '#F5C542', earned: single(50) },
  { id: 'd100', mark: '100K', title: 'Century', hint: '100 km in one ride', color: '#7DE2FF', earned: single(100) },
  { id: 't100', mark: 'Σ100', title: 'Hundred Club', hint: '100 km in total', color: '#9BE36D', earned: (r) => totalKm(r) >= 100 },
  { id: 't500', mark: 'Σ500', title: 'Long Hauler', hint: '500 km in total', color: '#B79CFF', earned: (r) => totalKm(r) >= 500 },
  { id: 'n10', mark: '×10', title: 'Regular', hint: '10 rides of 1 km or more', color: '#FF8FB1', earned: (r) => real(r).length >= 10 },
  { id: 'streak3', mark: '3D', title: 'On a Roll', hint: 'Ride 3 days in a row', color: '#FFB03A', earned: (r) => longestStreak(real(r)) >= 3 },
  { id: 'early', mark: 'AM', title: 'Early Bird', hint: 'Start a ride between 4 and 7 am', color: '#FFD98A', earned: (r) => real(r).some(isEarly) },
  { id: 'night', mark: 'PM', title: 'Night Rider', hint: 'Start a ride after 8 pm', color: '#8FB4FF', earned: (r) => real(r).some(isNight) }
];

const TIERS = [
  { minKm: 100, title: 'CENTURY', mark: '100K', color: '#7DE2FF' },
  { minKm: 50, title: 'HALF CENTURY', mark: '50K', color: '#F5C542' },
  { minKm: 20, title: 'ROAD WARRIOR', mark: '20K', color: '#C9D1DC' },
  { minKm: 5, title: 'CITY CRUISER', mark: '5K', color: '#E0915A' },
  { minKm: 0, title: 'WARM UP', mark: 'GO', color: '#FF5A36' }
];

const LINES = {
  longest: ['New distance. New you.', 'Farther than ever before.', 'Yesterday’s limit is today’s halfway.'],
  early: ['Up before the traffic.', 'Sunrise looks better from the saddle.', 'First light, first miles.'],
  night: ['City lights, open mind.', 'The night shift of freedom.', 'Streetlights were my cheering squad.'],
  epic: ['The map ran out before I did.', 'Legs of steel, heart of road.', 'Some rides become stories.'],
  long: ['Chasing horizons, catching a few.', 'Long road, clear head.', 'Distance is my therapy.'],
  city: ['Took the long way. No regrets.', 'Two wheels, zero worries.', 'Out of the house, into the groove.'],
  short: ['Every journey starts rolling.', 'Small ride, big mood.', 'Warming up for something bigger.']
};

export function getBadge(ride: RideSummary, history: RideSummary[]) {
  const distance = km(ride);
  const tier = TIERS.find((t) => distance >= t.minKm) ?? TIERS[TIERS.length - 1]!;
  const before = history.filter((r) => r.id !== ride.id && r.started_at < ride.started_at);
  const after = [...before, ride];
  const unlocked = ACHIEVEMENTS.filter((a) => a.earned(after) && !a.earned(before));
  const longest = before.length > 0 && before.every((r) => ride.distance_m > r.distance_m);
  const pool = longest ? LINES.longest : distance >= 50 ? LINES.epic : isEarly(ride) ? LINES.early : isNight(ride) ? LINES.night : distance >= 20 ? LINES.long : distance >= 5 ? LINES.city : LINES.short;
  // Stable for a given ride, different from one ride to the next.
  return { ...tier, longest, unlocked, tagline: pool[ride.id % pool.length]! };
}
