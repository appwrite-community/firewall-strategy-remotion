import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Caption, Frame, QuotaLabel, RequestDot, WindowBand} from './shared';
import {Theme} from './theme';

export const SLIDING_VIEW_H = 320;
export const SLIDING_DURATION = 330;

const LEFT = 120;
const WINDOW_W = 328;
const BAND_TOP = 130;
const BAND_BOTTOM = 190;
const AXIS_Y = 160;
const SLIDE_START = 170;
const SLIDE_END = 320;
const SLIDE_DIST = 96;

// First (emphasized) request pins the window start; the rest arrive inside it.
const ARRIVALS = [
  {frame: 18, x: LEFT, emphasized: true},
  {frame: 60, x: 190},
  {frame: 90, x: 248},
  {frame: 118, x: 305},
  {frame: 142, x: 356},
  {frame: 236, x: 470}, // arrives after the window starts sliding
];

const dropIn = (frame: number, start: number) => {
  const t = interpolate(frame, [start, start + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return {y: AXIS_Y - (1 - t) * 46, opacity: t};
};

export const SlidingWindow: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();

  const bandIn = interpolate(frame, [22, 44], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const slide = interpolate(frame, [SLIDE_START, SLIDE_END], [0, SLIDE_DIST], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bandLeft = LEFT + slide;
  const bandRight = bandLeft + WINDOW_W;

  const slidingLabelOpacity = interpolate(
    frame,
    [SLIDE_START + 10, SLIDE_START + 26],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <Frame theme={theme} viewH={SLIDING_VIEW_H}>
      <QuotaLabel
        x={284}
        y={72}
        bold="60"
        rest="requests per 120s"
        theme={theme}
      />

      <line
        x1={24}
        y1={AXIS_Y}
        x2={544}
        y2={AXIS_Y}
        stroke={theme.border}
        strokeWidth={2}
      />
      <WindowBand
        left={bandLeft}
        right={bandRight}
        top={BAND_TOP}
        bottom={BAND_BOTTOM}
        theme={theme}
        opacity={bandIn}
      />

      {ARRIVALS.filter((a) => frame >= a.frame).map((a) => {
        const d = dropIn(frame, a.frame);
        // Requests older than the trailing window fade out of the count
        const aged = a.x < bandLeft;
        const agedOpacity = aged
          ? interpolate(bandLeft - a.x, [0, 36], [1, 0.25], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          : 1;
        return (
          <RequestDot
            key={a.x}
            x={a.x}
            y={d.y}
            opacity={d.opacity * agedOpacity}
            emphasized={a.emphasized}
            theme={theme}
          />
        );
      })}

      {/* labels pinned to the first request */}
      <g opacity={bandIn}>
        <text
          x={LEFT}
          y={222}
          textAnchor="middle"
          fontSize={16}
          fill={theme.mutedForeground}
          style={{fontVariantNumeric: 'tabular-nums'}}
        >
          11:42:31
        </text>
        <text
          x={LEFT}
          y={244}
          textAnchor="middle"
          fontSize={14}
          fill={theme.mutedForeground}
        >
          first request
        </text>
        <text
          x={bandRight}
          y={222}
          textAnchor="middle"
          fontSize={16}
          fill={theme.mutedForeground}
          style={{fontVariantNumeric: 'tabular-nums'}}
        >
          +120s
        </text>
      </g>

      <text
        x={bandLeft + WINDOW_W / 2}
        y={118}
        textAnchor="middle"
        fontSize={14}
        fill={theme.mutedForeground}
        opacity={slidingLabelOpacity}
      >
        window slides with time
      </text>

      <Caption
        x={284}
        y={276}
        lines={[
          'Windows align to the user. Helps prevent traffic spikes since',
          "the reset doesn't occur for all users at the same time.",
        ]}
        theme={theme}
      />
    </Frame>
  );
};
