import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';

const SIZE = 180;
const TICKS = Array.from({ length: 19 }, (_, i) => -135 + i * 15);

/** Opening animation: the needle sweeps the dial while the app loads, then the screen fades away. */
export function Intro({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const sweep = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const move = (value: Animated.Value, toValue: number, duration: number, delay = 0) =>
      Animated.timing(value, { toValue, duration, delay, easing: Easing.inOut(Easing.cubic), useNativeDriver: true });
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((reduce) => {
      if (cancelled) return;
      if (reduce) { sweep.setValue(0.4); title.setValue(1); setPlayed(true); return; }
      Animated.parallel([
        Animated.sequence([move(sweep, 1, 750), move(sweep, 0.4, 500)]),
        move(title, 1, 600, 350)
      ]).start(() => { if (!cancelled) setPlayed(true); });
    });
    return () => { cancelled = true; };
  }, [sweep, title]);

  useEffect(() => {
    if (!played || !ready) return;
    Animated.timing(fade, { toValue: 0, duration: 300, delay: 150, useNativeDriver: true }).start(onDone);
  }, [played, ready, fade, onDone]);

  const rotate = sweep.interpolate({ inputRange: [0, 1], outputRange: ['-135deg', '135deg'] });

  return <Animated.View style={[styles.screen, { opacity: fade }]} accessibilityLabel="Ridovane is loading">
    <View style={styles.dial}>
      {TICKS.map((angle) => <View key={angle} style={[styles.spoke, { transform: [{ rotate: `${angle}deg` }] }]}><View style={[styles.tick, angle % 45 === 0 && styles.majorTick]} /></View>)}
      <Animated.View style={[styles.spoke, { transform: [{ rotate }] }]}><View style={styles.needle} /></Animated.View>
      <View style={styles.hub} />
    </View>
    <Animated.View style={{ alignItems: 'center', opacity: title, transform: [{ translateY: title.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
      <Text style={styles.brand}>RIDO<Text style={{ color: '#FF5A36' }}>VANE</Text></Text>
      <Text style={styles.tagline}>YOUR RIDE. YOUR NUMBERS.</Text>
    </Animated.View>
  </Animated.View>;
}

const styles = StyleSheet.create({
  screen: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: '#0B0D10', alignItems: 'center', justifyContent: 'center', gap: 26, zIndex: 10 },
  dial: { width: SIZE, height: SIZE },
  spoke: { position: 'absolute', width: SIZE, height: SIZE, alignItems: 'center' },
  tick: { width: 2, height: 9, borderRadius: 1, backgroundColor: '#4A535F' },
  majorTick: { width: 3, height: 16, backgroundColor: '#FF5A36' },
  needle: { width: 5, height: SIZE / 2 - 22, marginTop: 22, borderRadius: 3, backgroundColor: '#F7F8FA' },
  hub: { position: 'absolute', left: SIZE / 2 - 11, top: SIZE / 2 - 11, width: 22, height: 22, borderRadius: 11, backgroundColor: '#FF5A36' },
  brand: { color: '#F4F6F8', fontSize: 30, fontWeight: '900', letterSpacing: 3 },
  tagline: { color: '#89919D', fontSize: 10, fontWeight: '700', letterSpacing: 2.5, marginTop: 6 }
});
