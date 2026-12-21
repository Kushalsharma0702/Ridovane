import './src/gps/background';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, AppState, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { initDb, createRide, getActiveRide, getRideSummary, listRides, setRideStatus, deleteRide } from './src/db/database';
import { Intro } from './src/ui/Intro';
import { Gauge } from './src/ui/Gauge';
import { Awards } from './src/ui/Awards';
import { BadgeModal } from './src/share/BadgeModal';
import { formatDistance, formatDuration } from './src/format';
import { requestRidePermissions } from './src/gps/permissions';
import { startGpsTask, stopGpsTask } from './src/gps/background';
import type { Ride, RideSummary } from './src/types/ride';

const ORANGE = '#FF5A36';
const BG = '#0B0D10';
const PANEL = '#15191F';
const MUTED = '#89919D';

function formatDate(timestamp: number) { return new Date(timestamp).toLocaleString([], { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return <View style={styles.stat}><Text style={styles.statLabel}>{label}</Text><View style={styles.statLine}><Text style={styles.statValue}>{value}</Text><Text style={styles.statUnit}>{unit}</Text></View></View>;
}
function ActionButton({ title, onPress, kind = 'primary' }: { title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger' }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.action, kind === 'primary' ? styles.primary : kind === 'danger' ? styles.danger : styles.secondary, pressed && { opacity: 0.78 }]}><Text style={[styles.actionText, kind === 'secondary' && { color: '#F4F6F8' }, kind === 'danger' && { color: '#FF8D8D' }]}>{title}</Text></Pressable>;
}

function Dashboard() {
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(true);
  const endIntro = useCallback(() => setIntro(false), []);
  const [ride, setRide] = useState<Ride | null>(null);
  const [history, setHistory] = useState<RideSummary[]>([]);
  const [screen, setScreen] = useState<'ride' | 'history' | 'awards'>('ride');
  const [tick, setTick] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [badgeRide, setBadgeRide] = useState<RideSummary | null>(null);

  const refresh = useCallback(async () => {
    const [active, rows] = await Promise.all([getActiveRide(), listRides()]);
    setRide(active);
    setHistory(rows);
    setTick(Date.now());
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try { await initDb(); await refresh(); }
      catch (e) { Alert.alert('Database error', String(e)); }
      if (mounted) setReady(true);
    })();
    return () => { mounted = false; };
  }, [refresh]);

  // Redraw only while someone can see a ride that is changing. Recording itself runs in the background task.
  const recording = ride?.status === 'recording';
  const [visible, setVisible] = useState(AppState.currentState !== 'background');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      setVisible(state !== 'background');
      if (state === 'active') void refresh();
    });
    return () => sub.remove();
  }, [refresh]);
  useEffect(() => {
    if (!recording || !visible || screen !== 'ride') return;
    const timer = setInterval(() => {
      void getActiveRide().then((active) => { setRide(active); setTick(Date.now()); });
    }, 1000);
    return () => clearInterval(timer);
  }, [recording, visible, screen]);

  const elapsedSeconds = useMemo(() => {
    if (!ride) return 0;
    const end = ride.status === 'paused' && ride.paused_at ? ride.paused_at : tick;
    return Math.max(0, (end - ride.started_at - ride.paused_ms) / 1000);
  }, [ride, tick]);
  const liveSpeed = ride?.last_timestamp && tick - ride.last_timestamp > 7000 ? 0 : ride?.current_speed_kmh ?? 0;
  const avg = ride && ride.moving_seconds > 0 ? (ride.distance_m / 1000) / (ride.moving_seconds / 3600) : 0;

  const start = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const permission = await requestRidePermissions();
      if (!permission.ok) { Alert.alert('Location permission needed', permission.message); return; }
      const id = await createRide();
      try { await startGpsTask(); }
      catch (e) { await setRideStatus(id, 'finished'); throw e; }
      await refresh();
    } catch (e) { Alert.alert('Could not start ride', String(e)); }
    finally { setBusy(false); }
  };

  const pause = async () => {
    if (!ride || busy) return;
    setBusy(true);
    try { await stopGpsTask(); await setRideStatus(ride.id, 'paused'); await refresh(); }
    catch (e) { Alert.alert('Could not pause ride', String(e)); }
    finally { setBusy(false); }
  };
  const resume = async () => {
    if (!ride || busy) return;
    setBusy(true);
    try { await startGpsTask(); await setRideStatus(ride.id, 'recording'); await refresh(); }
    catch (e) { Alert.alert('Could not resume ride', String(e)); }
    finally { setBusy(false); }
  };
  const finish = () => {
    if (!ride) return;
    Alert.alert('Finish this ride?', 'Your ride summary will be saved to history.', [
      { text: 'Keep riding', style: 'cancel' },
      { text: 'Finish ride', style: 'destructive', onPress: () => { void (async () => {
        setBusy(true);
        try {
          await stopGpsTask(); await setRideStatus(ride.id, 'finished'); await refresh();
          const summary = await getRideSummary(ride.id);
          if (summary && summary.distance_m > 0) setBadgeRide(summary);
        }
        catch (e) { Alert.alert('Could not finish ride', String(e)); }
        finally { setBusy(false); }
      })(); } }
    ]);
  };

  const remove = (id: number) => Alert.alert('Delete ride?', 'This permanently deletes this ride from this device.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { void deleteRide(id).then(refresh); } }
  ]);

  return <View style={styles.root}><SafeAreaView style={styles.root}>
    <StatusBar barStyle="light-content" />
    <View style={styles.header}>
      <View><Text style={styles.brand}>RIDO<Text style={{ color: ORANGE }}>VANE</Text></Text><Text style={styles.tagline}>YOUR RIDE. YOUR NUMBERS.</Text></View>
      <View style={styles.livePill}><View style={[styles.dot, { backgroundColor: ride?.status === 'recording' ? '#35D07F' : ride?.status === 'paused' ? '#F5B942' : MUTED }]} /><Text style={styles.liveText}>{ride?.status === 'recording' ? 'RECORDING' : ride?.status === 'paused' ? 'PAUSED' : 'READY'}</Text></View>
    </View>
    <View style={styles.tabs}><Pressable onPress={() => { setScreen('ride'); void refresh(); }} style={[styles.tab, screen === 'ride' && styles.activeTab]}><Text style={[styles.tabText, screen === 'ride' && styles.activeTabText]}>RIDE</Text></Pressable><Pressable onPress={() => { setScreen('history'); void refresh(); }} style={[styles.tab, screen === 'history' && styles.activeTab]}><Text style={[styles.tabText, screen === 'history' && styles.activeTabText]}>HISTORY</Text></Pressable><Pressable onPress={() => { setScreen('awards'); void refresh(); }} style={[styles.tab, screen === 'awards' && styles.activeTab]}><Text style={[styles.tabText, screen === 'awards' && styles.activeTabText]}>AWARDS</Text></Pressable></View>

    {screen === 'ride' ? <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.speedPanel}>
        <View style={styles.speedTop}><Text style={styles.eyebrow}>CURRENT SPEED</Text><Text style={styles.gpsLabel}>◎ GPS</Text></View>
        <Gauge speed={liveSpeed} />
        <Text style={styles.speedHint}>{ride?.status === 'recording' ? 'LIVE GPS SPEED' : ride?.status === 'paused' ? 'RIDE PAUSED' : 'START A RIDE TO BEGIN'}</Text>
      </View>

      <View style={styles.controlPanel}>
        <Text style={styles.eyebrow}>RIDE CONTROL</Text>
        {!ride ? <ActionButton title={busy ? 'STARTING…' : 'START RIDE  →'} onPress={start} /> : ride.status === 'recording' ? <View style={styles.buttonRow}><View style={{ flex: 1 }}><ActionButton title="Ⅱ  PAUSE" kind="secondary" onPress={pause} /></View><View style={{ flex: 1 }}><ActionButton title="■  FINISH" kind="danger" onPress={finish} /></View></View> : <View style={styles.buttonRow}><View style={{ flex: 1 }}><ActionButton title="▶  RESUME" onPress={resume} /></View><View style={{ flex: 1 }}><ActionButton title="■  FINISH" kind="danger" onPress={finish} /></View></View>}
        <Text style={styles.controlNote}>{ride ? 'Keep your phone securely mounted. GPS tracking continues in the background.' : 'GPS permission is requested when you start your first ride.'}</Text>
      </View>

      <View style={styles.grid}>
        <Stat label="DISTANCE" value={formatDistance(ride?.distance_m ?? 0)} unit="KM" />
        <Stat label="AVG SPEED" value={avg.toFixed(1)} unit="KM/H" />
        <Stat label="TOP SPEED" value={(ride?.max_speed_kmh ?? 0).toFixed(1)} unit="KM/H" />
        <Stat label="RIDE TIME" value={formatDuration(elapsedSeconds)} unit="H:M:S" />
      </View>
      <View style={styles.footer}><Text style={styles.footerText}>RIDE SAFE. WATCH THE ROAD, NOT THE SCREEN.</Text></View>
    </ScrollView> : screen === 'awards' ? <ScrollView contentContainerStyle={styles.content}><Awards history={history} /></ScrollView> : <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.historyHeading}><Text style={styles.sectionTitle}>RIDE HISTORY</Text><Text style={styles.muted}>{history.length} SAVED RIDES</Text></View>
      {history.length === 0 ? <View style={styles.empty}><Text style={styles.emptyIcon}>↗</Text><Text style={styles.emptyTitle}>No rides yet</Text><Text style={styles.muted}>Your completed rides will appear here.</Text></View> : history.map((item) => <View key={item.id} style={styles.historyCard}>
        <View style={styles.historyCardTop}><Text style={styles.historyDate}>{formatDate(item.started_at)}</Text><Pressable onPress={() => remove(item.id)}><Text style={styles.deleteText}>DELETE</Text></Pressable></View>
        <View style={styles.historyStats}><View><Text style={styles.historyValue}>{formatDistance(item.distance_m)}</Text><Text style={styles.historyLabel}>KM</Text></View><View><Text style={styles.historyValue}>{item.average_speed_kmh.toFixed(1)}</Text><Text style={styles.historyLabel}>AVG KM/H</Text></View><View><Text style={styles.historyValue}>{item.max_speed_kmh.toFixed(1)}</Text><Text style={styles.historyLabel}>MAX KM/H</Text></View><View><Text style={styles.historyValue}>{formatDuration(item.duration_seconds)}</Text><Text style={styles.historyLabel}>TIME</Text></View></View>
        <Pressable accessibilityRole="button" onPress={() => setBadgeRide(item)} style={({ pressed }) => [styles.badgeButton, pressed && { opacity: 0.78 }]}><Text style={styles.badgeButtonText}>SHARE BADGE</Text></Pressable>
      </View>)}
    </ScrollView>}
    <BadgeModal ride={badgeRide} history={history} onClose={() => setBadgeRide(null)} />
  </SafeAreaView>
    {intro && <Intro ready={ready} onDone={endIntro} />}
  </View>;
}

export default function App() {
  return <SafeAreaProvider><Dashboard /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  header: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: '#F4F6F8', fontSize: 23, fontWeight: '900', letterSpacing: 1.5 }, tagline: { color: MUTED, fontSize: 9, letterSpacing: 2, marginTop: 3, fontWeight: '700' },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: PANEL, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 30 }, dot: { width: 7, height: 7, borderRadius: 5 }, liveText: { color: '#D7DCE2', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#242A32', paddingHorizontal: 22 }, tab: { paddingVertical: 12, marginRight: 26, borderBottomWidth: 2, borderBottomColor: 'transparent' }, activeTab: { borderBottomColor: ORANGE }, tabText: { color: MUTED, fontWeight: '800', fontSize: 11, letterSpacing: 1.5 }, activeTabText: { color: '#FFF' },
  content: { padding: 20, paddingBottom: 36, gap: 15 }, speedPanel: { backgroundColor: PANEL, borderRadius: 18, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#242B34', overflow: 'hidden' }, speedTop: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, eyebrow: { color: MUTED, fontSize: 10, letterSpacing: 1.8, fontWeight: '800' }, gpsLabel: { color: '#63D89A', fontSize: 10, fontWeight: '800', letterSpacing: 1 }, speedHint: { color: MUTED, fontSize: 9, fontWeight: '800', letterSpacing: 1.7, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, stat: { width: '48%', flexGrow: 1, backgroundColor: PANEL, borderRadius: 14, padding: 15, borderWidth: 1, borderColor: '#242B34', minHeight: 91, justifyContent: 'space-between' }, statLabel: { color: MUTED, fontSize: 9, fontWeight: '800', letterSpacing: 1.3 }, statLine: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 9 }, statValue: { color: '#F4F6F8', fontSize: 25, fontWeight: '800', fontVariant: ['tabular-nums'] }, statUnit: { color: ORANGE, fontSize: 9, fontWeight: '900' },
  controlPanel: { backgroundColor: PANEL, borderRadius: 16, padding: 17, borderWidth: 1, borderColor: '#242B34', gap: 14 }, action: { minHeight: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 }, primary: { backgroundColor: ORANGE }, secondary: { backgroundColor: '#303741' }, danger: { backgroundColor: '#321E20', borderWidth: 1, borderColor: '#7E3434' }, actionText: { color: '#111418', fontSize: 12, fontWeight: '900', letterSpacing: 1.3 }, buttonRow: { flexDirection: 'row', gap: 10 }, controlNote: { color: MUTED, fontSize: 10, lineHeight: 16, textAlign: 'center' }, footer: { alignItems: 'center', paddingVertical: 7 }, footerText: { color: '#59616D', fontSize: 8, fontWeight: '800', letterSpacing: 1.3 },
  badgeButton: { borderWidth: 1, borderColor: ORANGE, borderRadius: 10, minHeight: 44, alignItems: 'center', justifyContent: 'center' }, badgeButtonText: { color: ORANGE, fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  historyHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }, sectionTitle: { color: '#F4F6F8', fontWeight: '900', fontSize: 15, letterSpacing: 1.5 }, muted: { color: MUTED, fontSize: 10, letterSpacing: 0.8 }, empty: { backgroundColor: PANEL, borderRadius: 16, padding: 30, alignItems: 'center', gap: 10, marginTop: 10 }, emptyIcon: { color: ORANGE, fontSize: 34 }, emptyTitle: { color: '#F4F6F8', fontSize: 17, fontWeight: '800' }, historyCard: { backgroundColor: PANEL, borderRadius: 14, borderWidth: 1, borderColor: '#242B34', padding: 15, gap: 16 }, historyCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, historyDate: { color: '#DDE1E6', fontSize: 11, fontWeight: '700' }, deleteText: { color: '#E87979', fontSize: 9, fontWeight: '900', letterSpacing: 1 }, historyStats: { flexDirection: 'row', justifyContent: 'space-between' }, historyValue: { color: '#F4F6F8', fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] }, historyLabel: { color: MUTED, fontSize: 8, fontWeight: '800', letterSpacing: 0.8, marginTop: 4 }
});
