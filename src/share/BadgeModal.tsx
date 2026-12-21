import React, { useEffect, useRef, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import Svg, { Circle, Path } from 'react-native-svg';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library/legacy';
import { formatDistance, formatDuration } from '../format';
import type { RideSummary } from '../types/ride';
import { Medal } from '../ui/Medal';
import { getBadge } from './achievements';
import { getRoutePoints, routePath, type RoutePoint } from './route';

// 9:16, the shape of WhatsApp Status and Instagram Stories.
const CARD_W = 360;
const CARD_H = 640;
const ROUTE_W = 316;
const ROUTE_H = 176;

type Props = { ride: RideSummary | null; history: RideSummary[]; onClose: () => void };

function Figure({ label, value }: { label: string; value: string }) {
  return <View style={styles.figure}><Text allowFontScaling={false} style={styles.figureValue}>{value}</Text><Text allowFontScaling={false} style={styles.figureLabel}>{label}</Text></View>;
}

export function BadgeModal({ ride, history, onClose }: Props) {
  const card = useRef<React.ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState<{ id: number; points: RoutePoint[] } | null>(null);
  const [showRoute, setShowRoute] = useState(true);
  const { width, height } = useWindowDimensions();
  const rideId = ride?.id;

  useEffect(() => {
    if (rideId == null) return;
    let current = true;
    setShowRoute(true);
    getRoutePoints(rideId)
      .catch(() => [])
      .then((points) => { if (current) setLoaded({ id: rideId, points }); });
    return () => { current = false; };
  }, [rideId]);

  if (!ride) return null;

  const badge = getBadge(ride, history);
  const ready = loaded?.id === ride.id;
  const route = ready ? routePath(loaded.points, ROUTE_W, ROUTE_H) : null;
  const scale = Math.min(1, (width - 48) / CARD_W, (height - 290) / CARD_H);
  const capture = () => captureRef(card, { format: 'png', quality: 1, width: 1080, height: 1920, result: 'tmpfile', fileName: 'Ridovane-badge-' });

  const run = async (failure: string, task: () => Promise<void>) => {
    if (busy || !ready) return;
    setBusy(true);
    try { await task(); }
    catch (e) { Alert.alert(failure, String(e)); }
    finally { setBusy(false); }
  };

  const share = () => run('Could not share badge', async () => {
    if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device.');
    await Sharing.shareAsync(await capture(), { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share your ride badge' });
  });

  const save = () => run('Could not save badge', async () => {
    const permission = await MediaLibrary.requestPermissionsAsync(true);
    if (!permission.granted) { Alert.alert('Photo access needed', 'Allow Ridovane to add photos in your phone settings, then try again.'); return; }
    await MediaLibrary.saveToLibraryAsync(await capture());
    Alert.alert('Badge saved', 'Find it in your photo gallery.');
  });

  return <Modal visible animationType="slide" onRequestClose={onClose}>
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <View style={styles.topBar}>
          <Text style={styles.title}>YOUR RIDE BADGE</Text>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={14}><Text style={styles.close}>CLOSE</Text></Pressable>
        </View>

        <View style={styles.stage}>
          <View style={{ width: CARD_W * scale, height: CARD_H * scale }}>
            <View style={{ width: CARD_W, height: CARD_H, transform: [{ scale }], transformOrigin: 'top left' }}>
              <View ref={card} collapsable={false} style={styles.card}>
                <View style={styles.cardTop}>
                  <View>
                    <Text allowFontScaling={false} style={styles.brand}>RIDO<Text style={{ color: '#FF5A36' }}>VANE</Text></Text>
                    <Text allowFontScaling={false} style={styles.date}>{new Date(ride.started_at).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                    <Text allowFontScaling={false} style={[styles.tier, { color: badge.color }]}>{badge.title}</Text>
                  </View>
                  <Medal mark={badge.mark} color={badge.color} size={68} />
                </View>

                <View style={styles.route}>
                  {route && showRoute ? <Svg width={ROUTE_W} height={ROUTE_H}>
                    <Path d={route.d} stroke={badge.color} strokeOpacity={0.22} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <Path d={route.d} stroke={badge.color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <Circle cx={route.start.x} cy={route.start.y} r={5} fill="#0B0D10" stroke="#F7F8FA" strokeWidth={2.5} />
                    <Circle cx={route.end.x} cy={route.end.y} r={5.5} fill="#F7F8FA" />
                  </Svg> : <Medal mark={badge.mark} color={badge.color} size={150} />}
                </View>

                <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={styles.distance}>{formatDistance(ride.distance_m)}</Text>
                <Text allowFontScaling={false} style={styles.distanceUnit}>KILOMETRES</Text>

                <View style={styles.topSpeed}>
                  <Text allowFontScaling={false} style={styles.topLabel}>TOP SPEED</Text>
                  <Text allowFontScaling={false} style={styles.topValue}>{ride.max_speed_kmh.toFixed(1)}<Text style={styles.topUnit}> KM/H</Text></Text>
                </View>
                <View style={styles.figures}>
                  <Figure label="RIDE TIME" value={formatDuration(ride.duration_seconds)} />
                  <Figure label="AVG KM/H" value={ride.average_speed_kmh.toFixed(1)} />
                </View>

                <Text allowFontScaling={false} style={styles.tagline}>“{badge.tagline}”</Text>
                <Text allowFontScaling={false} numberOfLines={2} style={[styles.record, { color: badge.color }]}>
                  {[badge.longest ? '★ LONGEST RIDE YET' : '', ...badge.unlocked.slice(0, 3).map((a) => `✦ ${a.title.toUpperCase()}`)].filter(Boolean).join('   ')}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {route && <Pressable accessibilityRole="switch" accessibilityState={{ checked: showRoute }} onPress={() => setShowRoute((v) => !v)} hitSlop={8}>
          <Text style={styles.toggle}>{showRoute ? '☑' : '☐'}  SHOW ROUTE SHAPE (FIRST AND LAST {route.trimM} M HIDDEN)</Text>
        </Pressable>}
        {ready && !route && <Text style={styles.toggle}>NO ROUTE SHAPE: THIS RIDE DID NOT COVER ENOUGH GROUND</Text>}
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" disabled={busy || !ready} onPress={share} style={[styles.button, styles.primary, (busy || !ready) && styles.dim]}><Text style={styles.primaryText}>SHARE</Text></Pressable>
          <Pressable accessibilityRole="button" disabled={busy || !ready} onPress={save} style={[styles.button, styles.secondary, (busy || !ready) && styles.dim]}><Text style={styles.secondaryText}>SAVE TO PHONE</Text></Pressable>
        </View>
        <Text style={styles.note}>Share to WhatsApp Status, Instagram or any app on your phone.</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  </Modal>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000', paddingHorizontal: 20 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
  title: { color: '#F4F6F8', fontSize: 13, fontWeight: '900', letterSpacing: 1.5 },
  close: { color: '#89919D', fontSize: 11, fontWeight: '900', letterSpacing: 1.3 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  button: { flex: 1, minHeight: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: '#FF5A36' }, secondary: { backgroundColor: '#303741' }, dim: { opacity: 0.5 },
  primaryText: { color: '#111418', fontSize: 12, fontWeight: '900', letterSpacing: 1.3 },
  secondaryText: { color: '#F4F6F8', fontSize: 12, fontWeight: '900', letterSpacing: 1.3 },
  note: { color: '#89919D', fontSize: 10, textAlign: 'center', marginVertical: 10 },
  toggle: { color: '#C9D1DC', fontSize: 10, fontWeight: '800', textAlign: 'center', marginTop: 10, letterSpacing: 0.5 },
  card: { width: CARD_W, height: CARD_H, backgroundColor: '#0B0D10', alignItems: 'center', paddingHorizontal: 22, paddingTop: 28 },
  cardTop: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { color: '#F4F6F8', fontSize: 20, fontWeight: '900', letterSpacing: 2.5 },
  date: { color: '#89919D', fontSize: 11, marginTop: 3 },
  tier: { fontSize: 13, fontWeight: '900', letterSpacing: 2.5, marginTop: 8 },
  route: { width: ROUTE_W, height: ROUTE_H, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  distance: { color: '#F7F8FA', fontSize: 112, lineHeight: 124, fontWeight: '900', letterSpacing: -4, width: ROUTE_W, textAlign: 'center', fontVariant: ['tabular-nums'] },
  distanceUnit: { color: '#FF5A36', fontSize: 13, fontWeight: '900', letterSpacing: 6 },
  topSpeed: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#15191F', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 9, marginTop: 16 },
  topLabel: { color: '#89919D', fontSize: 10, fontWeight: '900', letterSpacing: 1.8 },
  topValue: { color: '#F7F8FA', fontSize: 32, fontWeight: '800', fontVariant: ['tabular-nums'] },
  topUnit: { color: '#FF5A36', fontSize: 11, fontWeight: '900' },
  figures: { flexDirection: 'row', alignSelf: 'stretch', marginTop: 12 },
  figure: { flex: 1, alignItems: 'center' },
  figureValue: { color: '#C9D1DC', fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  figureLabel: { color: '#89919D', fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 3 },
  tagline: { color: '#F4F6F8', fontSize: 16, fontStyle: 'italic', fontWeight: '600', textAlign: 'center', marginTop: 18 },
  record: { fontSize: 9, fontWeight: '900', letterSpacing: 1, textAlign: 'center', marginTop: 10, lineHeight: 15 }
});
