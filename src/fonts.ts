import {continueRender, delayRender, staticFile} from 'remotion';

const load = (weight: string, file: string) => {
  const handle = delayRender(`font-${weight}`);
  const font = new FontFace(
    'Inter',
    `url(${staticFile(file)}) format('woff2')`,
    {weight},
  );
  font
    .load()
    .then(() => {
      document.fonts.add(font);
      continueRender(handle);
    })
    .catch(() => continueRender(handle));
};

load('400', 'fonts/inter-latin-400-normal.woff2');
load('600', 'fonts/inter-latin-600-normal.woff2');
