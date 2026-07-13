// Minimal SVG line chart for the weight log. Draws a smooth-ish polyline with
// dots, a soft area fill, and min/max y-axis labels. Theme-aware.
import React from 'react';
import { View } from 'react-native';
import Svg, { Polyline, Circle, Line, Text as SvgText, Path } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { AppText } from './ui';

export default function LineChart({ data, height = 180, unit = 'kg', color }) {
  const { colors, spacing } = useTheme();
  const lineColor = color || colors.accent;
  // data: [{ x: timestamp, y: value }] ascending by x
  const points = [...data].sort((a, b) => a.x - b.x);

  if (points.length < 2) {
    return (
      <View style={{ height, alignItems: 'center', justifyContent: 'center' }}>
        <AppText variant="small">
          {points.length === 0 ? 'No data yet' : 'Add one more entry to see a trend'}
        </AppText>
      </View>
    );
  }

  const padL = 34;
  const padR = 12;
  const padT = 12;
  const padB = 22;
  const W = 320; // viewBox width; scales responsively
  const H = height;

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);
  // pad the y-range so the line isn't glued to edges
  const yPad = Math.max(0.5, (maxY - minY) * 0.15);
  minY -= yPad;
  maxY += yPad;

  const sx = (x) => padL + ((x - minX) / (maxX - minX || 1)) * (W - padL - padR);
  const sy = (y) => padT + (1 - (y - minY) / (maxY - minY || 1)) * (H - padT - padB);

  const coords = points.map((p) => ({ cx: sx(p.x), cy: sy(p.y) }));
  const polyline = coords.map((c) => `${c.cx},${c.cy}`).join(' ');
  const areaPath =
    `M ${coords[0].cx} ${H - padB} ` +
    coords.map((c) => `L ${c.cx} ${c.cy}`).join(' ') +
    ` L ${coords[coords.length - 1].cx} ${H - padB} Z`;

  return (
    <View>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* horizontal gridlines at min/mid/max */}
        {[maxY, (maxY + minY) / 2, minY].map((yv, i) => (
          <React.Fragment key={i}>
            <Line
              x1={padL}
              y1={sy(yv)}
              x2={W - padR}
              y2={sy(yv)}
              stroke={colors.border}
              strokeWidth={1}
              strokeDasharray="3 4"
            />
            <SvgText x={4} y={sy(yv) + 4} fontSize={9} fill={colors.textFaint}>
              {yv.toFixed(0)}
            </SvgText>
          </React.Fragment>
        ))}

        {/* area fill */}
        <Path d={areaPath} fill={lineColor} fillOpacity={0.1} />

        {/* line */}
        <Polyline
          points={polyline}
          fill="none"
          stroke={lineColor}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* dots */}
        {coords.map((c, i) => (
          <Circle key={i} cx={c.cx} cy={c.cy} r={3.5} fill={lineColor} stroke={colors.card} strokeWidth={1.5} />
        ))}
      </Svg>
    </View>
  );
}
