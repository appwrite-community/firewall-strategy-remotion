import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Frame} from './shared';
import {LIMITED_COLOR, PASSED_COLOR, Theme} from './theme';

export const BUCKET_VIEW_H = 352;
export const BUCKET_DURATION = 390; // 13s @ 30fps

// Geometry scaled 2x from the vibes TokenBucketDiagram (x' = 2x + 4, y' = 2y + 20)
const WALL_LEFT = 'M 180 104 L 193.2 234 Q 194 244 203 244 L 246 244';
const WALL_RIGHT = 'M 348 104 L 334.8 234 Q 334 244 325 244 L 282 244';
const wallLeftX = (y: number) => 180 + 0.1 * (y - 104);
const wallRightX = (y: number) => 348 - 0.1 * (y - 104);

// Token slots, bottom row first (same alternating 5/4 grid as the console)
const ROW_YS = [226, 204, 182, 160, 138];
const ROW5 = [212, 238, 264, 290, 316];
const ROW4 = [224, 250, 276, 302];
const SLOTS: Array<{x: number; y: number}> = [];
ROW_YS.forEach((y, row) => {
  const xs = row % 2 === 0 ? ROW5 : ROW4;
  xs.forEach((x) => SLOTS.push({x, y}));
});

const surfaceYFor = (count: number) => {
  if (count <= 0) return 234;
  if (count <= 5) return 212;
  if (count <= 9) return 190;
  if (count <= 14) return 168;
  if (count <= 18) return 146;
  return 124;
};

const START_TOKENS = 12;
const REFILLS = [30, 70, 110, 150, 240, 250, 270, 290, 310, 330, 350, 370];
const REQUESTS = [50, 90, 130, 182, 189, 196, 203, 210, 217, 224, 231, 360];
const BURST_START = 182;
const BURST_END = 231;

const OUT_X = 264;

export const TokenBucket: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();

  const refillsSoFar = REFILLS.filter((f) => frame >= f).length;
  const requestsSoFar = REQUESTS.filter((f) => frame >= f).length;
  const tokenCount = Math.max(
    0,
    Math.min(23, START_TOKENS + refillsSoFar - requestsSoFar),
  );
  const surfaceY = surfaceYFor(tokenCount);

  // Drip animation: a token falls from the spout on each refill event
  const lastRefill = REFILLS.filter((f) => frame >= f).pop();
  const dripT =
    lastRefill === undefined
      ? 1
      : interpolate(frame, [lastRefill, lastRefill + 14], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  // Outflow pulse: a green dot leaves the bucket on each request event
  const lastRequest = REQUESTS.filter((f) => frame >= f).pop();
  const outT =
    lastRequest === undefined
      ? 1
      : interpolate(frame, [lastRequest, lastRequest + 16], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const burstLabelOpacity = interpolate(
    frame,
    [BURST_START, BURST_START + 10, BURST_END + 20, BURST_END + 34],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <Frame theme={theme} viewH={BUCKET_VIEW_H}>
      {/* refill drip trail */}
      {[40, 60, 82].map((cy, i) => (
        <circle
          key={cy}
          cx={244}
          cy={cy}
          r={5.5}
          fill={LIMITED_COLOR}
          fillOpacity={[0.35, 0.65, 1][i] * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, dripT + i * 0.18)))}
        />
      ))}

      {/* refill label */}
      <text x={268} y={64} fontSize={18}>
        <tspan fontWeight={600} fill={theme.foreground}>
          +10
        </tspan>
        <tspan fill={theme.mutedForeground}> tokens per 60s</tspan>
      </text>

      {/* bucket walls */}
      <g
        stroke={theme.mutedForeground}
        strokeOpacity={0.5}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d={WALL_LEFT} />
        <path d={WALL_RIGHT} />
      </g>

      {/* water level */}
      <polygon
        points={`${wallLeftX(surfaceY)},${surfaceY} ${wallRightX(surfaceY)},${surfaceY} ${wallRightX(242)},242 ${wallLeftX(242)},242`}
        fill={LIMITED_COLOR}
        fillOpacity={0.08}
      />
      <line
        x1={wallLeftX(surfaceY)}
        y1={surfaceY}
        x2={wallRightX(surfaceY)}
        y2={surfaceY}
        stroke={LIMITED_COLOR}
        strokeOpacity={0.35}
        strokeWidth={2}
      />

      {/* tokens */}
      {SLOTS.slice(0, tokenCount).map((slot) => (
        <circle
          key={`${slot.x}-${slot.y}`}
          cx={slot.x}
          cy={slot.y}
          r={6}
          fill={LIMITED_COLOR}
          stroke={theme.background}
          strokeWidth={3}
        />
      ))}

      {/* capacity bracket */}
      <g stroke={theme.mutedForeground} strokeOpacity={0.4} strokeWidth={2}>
        <line x1={368} y1={104} x2={368} y2={244} />
        <line x1={368} y1={104} x2={360} y2={104} />
        <line x1={368} y1={244} x2={360} y2={244} />
      </g>
      <text x={380} y={166} fontSize={15} fill={theme.mutedForeground}>
        Max bucket size
      </text>
      <text x={380} y={190} fontSize={17}>
        <tspan fontWeight={600} fill={theme.foreground}>
          250
        </tspan>
        <tspan fill={theme.mutedForeground}> tokens</tspan>
      </text>

      {/* burst annotation */}
      <text
        x={118}
        y={168}
        textAnchor="middle"
        fontSize={14}
        fill={PASSED_COLOR}
        opacity={burstLabelOpacity}
      >
        burst spends
      </text>
      <text
        x={118}
        y={188}
        textAnchor="middle"
        fontSize={14}
        fill={PASSED_COLOR}
        opacity={burstLabelOpacity}
      >
        saved tokens
      </text>

      {/* outflow */}
      <line
        x1={OUT_X}
        y1={254}
        x2={OUT_X}
        y2={272}
        stroke={theme.mutedForeground}
        strokeOpacity={0.5}
        strokeWidth={2}
      />
      <polygon
        points={`${OUT_X - 7},271 ${OUT_X + 7},271 ${OUT_X},282`}
        fill={theme.mutedForeground}
        fillOpacity={0.5}
      />
      <circle
        cx={OUT_X}
        cy={interpolate(outT, [0, 1], [288, 300])}
        r={6.5}
        fill={PASSED_COLOR}
        stroke={theme.background}
        strokeWidth={3}
        opacity={interpolate(outT, [0, 0.15, 0.8, 1], [0, 1, 1, 0.9])}
      />
      <text
        x={OUT_X}
        y={326}
        textAnchor="middle"
        fontSize={15}
        fill={theme.mutedForeground}
      >
        each request takes one token
      </text>
    </Frame>
  );
};
