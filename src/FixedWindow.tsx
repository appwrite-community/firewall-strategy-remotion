import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Caption, Frame, QuotaLabel, RequestDot, WindowBand} from './shared';
import {LIMITED_COLOR, Theme} from './theme';

export const FIXED_VIEW_H = 320;
export const FIXED_DURATION = 330; // 11s @ 30fps

const LEFT = 120;
const RIGHT = 448;
const BAND_TOP = 130;
const BAND_BOTTOM = 190;
const AXIS_Y = 160;

// Request arrival positions inside the window (stratified like the vibes scatter)
const ARRIVALS = [
  {frame: 20, x: 152},
  {frame: 55, x: 205},
  {frame: 85, x: 262},
  {frame: 115, x: 318},
  {frame: 145, x: 371},
];
const LIMITED_ARRIVAL = {frame: 185, x: 415};
const RESET_FRAME = 245; // window boundary
const NEXT_ARRIVAL = {frame: 285, x: 158};

const dropIn = (frame: number, start: number) => {
  const t = interpolate(frame, [start, start + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return {
    y: AXIS_Y - (1 - t) * 46,
    opacity: t,
  };
};

export const FixedWindow: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();
  const afterReset = frame >= RESET_FRAME;

  // Everything from the old window fades out at the boundary
  const oldWindowOpacity = interpolate(
    frame,
    [RESET_FRAME, RESET_FRAME + 14],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  // Boundary sweep: a bright tick travels down the right edge at reset
  const sweepOpacity = interpolate(
    frame,
    [RESET_FRAME - 4, RESET_FRAME, RESET_FRAME + 18],
    [0, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const count = ARRIVALS.filter((a) => frame >= a.frame).length;
  const limitedVisible = frame >= LIMITED_ARRIVAL.frame && !afterReset;
  const limitedLabelOpacity = interpolate(
    frame,
    [LIMITED_ARRIVAL.frame + 4, LIMITED_ARRIVAL.frame + 14],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const startLabel = afterReset ? '11:42:30' : '11:42:15';
  const endLabel = afterReset ? '11:42:45' : '11:42:30';
  const timesOpacity = afterReset
    ? interpolate(frame, [RESET_FRAME + 6, RESET_FRAME + 18], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  return (
    <Frame theme={theme} viewH={FIXED_VIEW_H}>
      <QuotaLabel
        x={(LEFT + RIGHT) / 2}
        y={72}
        bold="5"
        rest="requests per 15s"
        theme={theme}
      />
      {/* live counter */}
      <text
        x={RIGHT}
        y={110}
        textAnchor="end"
        fontSize={15}
        fill={theme.mutedForeground}
        opacity={oldWindowOpacity}
        style={{fontVariantNumeric: 'tabular-nums'}}
      >
        <tspan fontWeight={600} fill={theme.foreground}>
          {Math.min(count, 5)}
        </tspan>
        {' / 5 used'}
      </text>

      <line
        x1={24}
        y1={AXIS_Y}
        x2={544}
        y2={AXIS_Y}
        stroke={theme.border}
        strokeWidth={2}
      />
      <WindowBand
        left={LEFT}
        right={RIGHT}
        top={BAND_TOP}
        bottom={BAND_BOTTOM}
        theme={theme}
      />
      <line
        x1={RIGHT}
        y1={BAND_TOP - 8}
        x2={RIGHT}
        y2={BAND_BOTTOM + 16}
        stroke={LIMITED_COLOR}
        strokeWidth={3}
        opacity={sweepOpacity}
      />

      {/* passed requests in the current window */}
      <g opacity={oldWindowOpacity}>
        {ARRIVALS.filter((a) => frame >= a.frame).map((a) => {
          const d = dropIn(frame, a.frame);
          return (
            <RequestDot
              key={a.x}
              x={a.x}
              y={d.y}
              opacity={d.opacity}
              theme={theme}
            />
          );
        })}
        {limitedVisible ? (
          <>
            <RequestDot
              x={LIMITED_ARRIVAL.x}
              y={dropIn(frame, LIMITED_ARRIVAL.frame).y}
              opacity={dropIn(frame, LIMITED_ARRIVAL.frame).opacity}
              color={LIMITED_COLOR}
              emphasized
              theme={theme}
            />
            <text
              x={LIMITED_ARRIVAL.x}
              y={AXIS_Y - 26}
              textAnchor="middle"
              fontSize={14}
              fill={LIMITED_COLOR}
              opacity={limitedLabelOpacity}
            >
              rate limited
            </text>
          </>
        ) : null}
      </g>

      {/* first request of the fresh window */}
      {frame >= NEXT_ARRIVAL.frame ? (
        <RequestDot
          x={NEXT_ARRIVAL.x}
          y={dropIn(frame, NEXT_ARRIVAL.frame).y}
          opacity={dropIn(frame, NEXT_ARRIVAL.frame).opacity}
          theme={theme}
        />
      ) : null}

      <g opacity={timesOpacity}>
        <text
          x={LEFT}
          y={222}
          textAnchor="middle"
          fontSize={16}
          fill={theme.mutedForeground}
          style={{fontVariantNumeric: 'tabular-nums'}}
        >
          {startLabel}
        </text>
        <text
          x={RIGHT}
          y={222}
          textAnchor="middle"
          fontSize={16}
          fill={theme.mutedForeground}
          style={{fontVariantNumeric: 'tabular-nums'}}
        >
          {endLabel}
        </text>
      </g>

      <Caption
        x={VIEW_CENTER}
        y={272}
        lines={[
          'Windows align to the clock. Rate limit resets for everyone',
          'when the next time interval starts.',
        ]}
        theme={theme}
      />
    </Frame>
  );
};

const VIEW_CENTER = 284;
