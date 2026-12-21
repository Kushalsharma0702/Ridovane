import * as Location from 'expo-location';
import { Alert, Platform } from 'react-native';

// Google Play requires a prominent in-app disclosure, shown BEFORE the system location prompts,
// that says what is collected, why, and that it continues when the app is closed or not in use.
function askDisclosure() {
  const always = Platform.OS === 'ios' ? '“Always”' : '“Allow all the time”';
  return new Promise<boolean>((resolve) => {
    Alert.alert(
      'Location while you ride',
      `Ridovane collects your phone’s location to measure speed and distance and to draw your route. This continues when the app is closed or not in use, so your ride keeps recording while the screen is locked.\n\nYour location stays on your phone. It is never uploaded or shared.\n\nNext, allow precise location and choose ${always}.`,
      [
        { text: 'No thanks', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Agree', onPress: () => resolve(true) }
      ],
      { cancelable: false }
    );
  });
}

export async function requestRidePermissions() {
  if (!await Location.hasServicesEnabledAsync()) {
    return { ok: false, message: 'Turn on Location Services in your device settings.' };
  }
  const current = await Location.getBackgroundPermissionsAsync();
  if (current.status !== 'granted' && !await askDisclosure()) {
    return { ok: false, message: 'Ridovane needs location access to record a ride. You can try again any time.' };
  }
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== 'granted') {
    return { ok: false, message: 'Precise location permission is required to measure speed and distance.' };
  }
  const background = await Location.requestBackgroundPermissionsAsync();
  if (background.status !== 'granted') {
    return { ok: false, message: 'Allow location access all the time so your ride continues when the screen is locked.' };
  }
  return { ok: true, message: '' };
}
