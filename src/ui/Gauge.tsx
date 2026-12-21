import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Polygon, Stop, Text as SvgText } from 'react-native-svg';

const MAX = 160;
const START = -135;
const SWEEP = 270;
const C = 160; // centre of the 320x320 drawing

// Angle in degrees, 0 at twelve o'clock, clockwise.
function polar(angle: number, r: number) {
  const a = ((angle - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
}
function arc(from: number, to: number, r: number) {
  const a = polar(from, r);
  const b = polar(to, r);
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

const TICKS = Array.from({ length: 33 }, (_, i) => i * 5);

export const Gauge = React.memo(function Gauge({ speed }: { speed: number }) {
  const fraction = Math.min(1, Math.max(0, speed / MAX));
  const angle = START + SWEEP * fraction;

  return <View style={styles.wrap} accessible accessibilityLabel={`Current speed ${speed.toFixed(1)} kilometres per hour`}>
    <Svg width="100%" height="100%" viewBox="0 0 320 320">
      <Defs>
        <LinearGradient id="speed" x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor="#FF9A3D" />
          <Stop offset="1" stopColor="#FF3D2E" />
        </LinearGradient>
      </Defs>
      <Circle cx={C} cy={C} r={156} fill="#0E1116" stroke="#2B323C" strokeWidth={2} />
      <Circle cx={C} cy={C} r={148} fill="none" stroke="#1B2028" strokeWidth={1} />
      <Path d={arc(START, START + SWEEP, 136)} stroke="#252C36" strokeWidth={10} strokeLinecap="round" fill="none" />
      {fraction > 0.005 && <G>
        <Path d={arc(START, angle, 136)} stroke="#FF5A36" strokeOpacity={0.22} strokeWidth={20} strokeLinecap="round" fill="none" />
        <Path d={arc(START, angle, 136)} stroke="url(#speed)" strokeWidth={10} strokeLinecap="round" fill="none" />
      </G>}
      {TICKS.map((v) => {
        const major = v % 20 === 0;
        const t = START + (SWEEP * v) / MAX;
        const a = polar(t, 124);
        const b = polar(t, major ? 110 : 117);
        return <Line key={v} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={v <= speed && speed > 0 ? '#FF7A4D' : major ? '#C9D1DC' : '#4A535F'} strokeWidth={major ? 2.5 : 1} />;
      })}
      {TICKS.filter((v) => v % 20 === 0).map((v) => {
        const p = polar(START + (SWEEP * v) / MAX, 94);
        return <SvgText key={v} x={p.x} y={p.y + 4} fill="#89919D" fontSize={12} fontWeight="700" textAnchor="middle">{v}</SvgText>;
      })}
      {/* The needle stays outside the centre so it never covers the digits. */}
      <G rotation={angle} origin={`${C}, ${C}`}>
        <Polygon points={`${C - 4},${C - 106} ${C},${C - 134} ${C + 4},${C - 106}`} fill="#F7F8FA" />
      </G>
    </Svg>
    <View style={styles.readout} pointerEvents="none">
      <Text allowFontScaling={false} style={styles.number}>{speed.toFixed(speed >= 100 ? 0 : 1)}</Text>
      <Text allowFontScaling={false} style={styles.unit}>KM/H</Text>
    </View>
  </View>;
});

const styles = StyleSheet.create({
  wrap: { width: 232, height: 232, marginTop: 8 },
  readout: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingTop: 8 },
  number: { color: '#F7F8FA', fontSize: 46, fontWeight: '200', letterSpacing: -2, fontVariant: ['tabular-nums'] },
  unit: { color: '#FF5A36', fontSize: 11, fontWeight: '900', letterSpacing: 3 }
});
