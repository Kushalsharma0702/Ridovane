import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import { processLocationBatch } from './engine';

export const LOCATION_TASK = 'RIDOVANE_BACKGROUND_LOCATION';

TaskManager.defineTask(LOCATION_TASK, async ({ data, error }) => {
  if (error) return;
  const payload = data as { locations?: Location.LocationObject[] } | undefined;
  if (payload?.locations?.length) {
    try { await processLocationBatch(payload.locations); } catch (e) { console.warn('Ridovane GPS task failed', e); }
  }
});

export async function startGpsTask() {
  const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
  if (started) return;
  await Location.startLocationUpdatesAsync(LOCATION_TASK, {
    accuracy: Location.Accuracy.BestForNavigation,
    timeInterval: 1000,
    distanceInterval: 0, // stops must be reported too, or waiting time counts as riding
    deferredUpdatesInterval: 0,
    deferredUpdatesDistance: 0,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: true,
    activityType: Location.ActivityType.AutomotiveNavigation,
    foregroundService: {
      notificationTitle: 'Ridovane is recording your ride',
      notificationBody: 'GPS tracking is active. Tap to return to Ridovane.',
      notificationColor: '#FF5A36',
      killServiceOnDestroy: false
    }
  });
}

export async function stopGpsTask() {
  const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
  if (started) await Location.stopLocationUpdatesAsync(LOCATION_TASK);
}
