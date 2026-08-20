import React from 'react';
import {Composition} from 'remotion';
import {FIXED_DURATION, FixedWindow} from './FixedWindow';
import {SLIDING_DURATION, SlidingWindow} from './SlidingWindow';
import {BUCKET_DURATION, TokenBucket} from './TokenBucket';
import {THEMES} from './theme';

const WIDTH = 1460;
const HEIGHT = 822;
const FPS = 30;

export const Root: React.FC = () => (
  <>
    {(['dark', 'light'] as const).map((t) => (
      <React.Fragment key={t}>
        <Composition
          id={`fixed-window-${t}`}
          component={FixedWindow}
          durationInFrames={FIXED_DURATION}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{theme: THEMES[t]}}
        />
        <Composition
          id={`sliding-window-${t}`}
          component={SlidingWindow}
          durationInFrames={SLIDING_DURATION}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{theme: THEMES[t]}}
        />
        <Composition
          id={`token-bucket-${t}`}
          component={TokenBucket}
          durationInFrames={BUCKET_DURATION}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{theme: THEMES[t]}}
        />
      </React.Fragment>
    ))}
  </>
);
