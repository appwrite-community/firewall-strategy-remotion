import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT_FAMILY, PASSED_COLOR, Theme} from './theme';

// Scene coordinate system, scaled ~2x from the vibes
// RateLimitStrategyIllustration.tsx geometry (280x78 -> 568-wide scenes).
export const VIEW_W = 568;
export const AXIS_STROKE = 2;
export const DOT_R = 6.5;
export const DOT_R_EMPHASIZED = 7.5;
export const DOT_HALO = 3;

export const Frame: React.FC<{
  theme: Theme;
  viewH: number;
  children: React.ReactNode;
}> = ({theme, viewH, children}) => (
  <AbsoluteFill
    style={{
      backgroundColor: theme.background,
      fontFamily: FONT_FAMILY,
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <svg
      viewBox={`0 0 ${VIEW_W} ${viewH}`}
      style={{width: '86%', height: 'auto'}}
      role="img"
    >
      {children}
    </svg>
  </AbsoluteFill>
);

export const RequestDot: React.FC<{
  x: number;
  y: number;
  theme: Theme;
  color?: string;
  emphasized?: boolean;
  opacity?: number;
  scale?: number;
}> = ({x, y, theme, color = PASSED_COLOR, emphasized, opacity = 1, scale = 1}) => (
  <circle
    cx={x}
    cy={y}
    r={(emphasized ? DOT_R_EMPHASIZED : DOT_R) * scale}
    fill={color}
    stroke={theme.background}
    strokeWidth={DOT_HALO}
    opacity={opacity}
  />
);

// "<bold count> <muted rest>" label, e.g. "5 requests per 15s"
export const QuotaLabel: React.FC<{
  x: number;
  y: number;
  bold: string;
  rest: string;
  theme: Theme;
  fontSize?: number;
}> = ({x, y, bold, rest, theme, fontSize = 18}) => (
  <text x={x} y={y} textAnchor="middle" fontSize={fontSize}>
    <tspan fontWeight={600} fill={theme.foreground}>
      {bold}
    </tspan>
    <tspan fill={theme.mutedForeground}>{` ${rest}`}</tspan>
  </text>
);

export const Caption: React.FC<{
  x: number;
  y: number;
  lines: string[];
  theme: Theme;
}> = ({x, y, lines, theme}) => (
  <text x={x} y={y} textAnchor="middle" fontSize={15} fill={theme.mutedForeground}>
    {lines.map((line, i) => (
      <tspan key={i} x={x} dy={i === 0 ? 0 : 22}>
        {line}
      </tspan>
    ))}
  </text>
);

// Window band: 7%-opacity fill + half-opacity edge ticks overhanging the band.
export const WindowBand: React.FC<{
  left: number;
  right: number;
  top: number;
  bottom: number;
  theme: Theme;
  opacity?: number;
}> = ({left, right, top, bottom, theme, opacity = 1}) => (
  <g opacity={opacity}>
    <rect
      x={left}
      y={top}
      width={right - left}
      height={bottom - top}
      fill={theme.mutedForeground}
      fillOpacity={0.07}
    />
    <line
      x1={left}
      y1={top}
      x2={left}
      y2={bottom + 8}
      stroke={theme.mutedForeground}
      strokeOpacity={0.5}
      strokeWidth={2}
    />
    <line
      x1={right}
      y1={top}
      x2={right}
      y2={bottom + 8}
      stroke={theme.mutedForeground}
      strokeOpacity={0.5}
      strokeWidth={2}
    />
  </g>
);
