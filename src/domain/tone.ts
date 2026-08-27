// Shared "health tone" for tiles and metrics. Pure, no React/DOM.

export type Tone = 'ok' | 'warn' | 'bad';

export function toneClass(tone: Tone): string {
  return 'tile-' + tone;
}
