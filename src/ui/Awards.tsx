import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ACHIEVEMENTS } from '../share/achievements';
import type { RideSummary } from '../types/ride';
import { Medal } from './Medal';

export function Awards({ history }: { history: RideSummary[] }) {
  const items = ACHIEVEMENTS.map((a) => ({ ...a, done: a.earned(history) }));
  return <>
    <View style={styles.heading}><Text style={styles.title}>ACHIEVEMENTS</Text><Text style={styles.count}>{items.filter((a) => a.done).length} OF {items.length}</Text></View>
    <View style={styles.grid}>
      {items.map((a) => <View key={a.id} style={styles.card} accessible accessibilityLabel={`${a.title}, ${a.done ? 'unlocked' : 'locked'}. ${a.hint}`}>
        <Medal mark={a.mark} color={a.color} size={62} locked={!a.done} />
        <Text style={[styles.name, !a.done && styles.locked]}>{a.title}</Text>
        <Text style={styles.hint}>{a.hint}</Text>
      </View>)}
    </View>
  </>;
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: '#F4F6F8', fontWeight: '900', fontSize: 15, letterSpacing: 1.5 },
  count: { color: '#89919D', fontSize: 10, letterSpacing: 0.8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { width: '30%', flexGrow: 1, backgroundColor: '#15191F', borderRadius: 14, borderWidth: 1, borderColor: '#242B34', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 6, gap: 7 },
  name: { color: '#F4F6F8', fontSize: 11, fontWeight: '800', textAlign: 'center' },
  locked: { color: '#89919D' },
  hint: { color: '#89919D', fontSize: 9, textAlign: 'center', lineHeight: 13 }
});
