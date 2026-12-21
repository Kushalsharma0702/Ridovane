import React from 'react';
import Svg, { Polygon, Text as SvgText } from 'react-native-svg';

export function Medal({ mark, color, size, locked = false }: { mark: string; color: string; size: number; locked?: boolean }) {
  const tint = locked ? '#4A535F' : color;
  return <Svg width={size} height={size} viewBox="0 0 100 100">
    <Polygon points="50,3 91,26.5 91,73.5 50,97 9,73.5 9,26.5" fill={tint} fillOpacity={locked ? 0.12 : 0.2} stroke={tint} strokeWidth={5} strokeLinejoin="round" />
    <Polygon points="50,15 80.5,32.5 80.5,67.5 50,85 19.5,67.5 19.5,32.5" fill="none" stroke={tint} strokeOpacity={0.55} strokeWidth={2} />
    <SvgText x={50} y={59} fill={locked ? '#6B7481' : '#F7F8FA'} fontSize={mark.length > 3 ? 21 : 26} fontWeight="900" textAnchor="middle">{mark}</SvgText>
  </Svg>;
}
