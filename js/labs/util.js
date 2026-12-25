export const sl = (k, l, min, max, step, v, u = '', show) => ({ t: 'range', k, l, min, max, step, v, u, show });
export const sel = (k, l, opts, v = 0, show) => ({ t: 'sel', k, l, opts, v, show });
export const btn = (k, l, show) => ({ t: 'btn', k, l, show });
export const modes = groups => i => groups.forEach((g, j) => { g.visible = i === j; });
export const rand = (a, b) => a + Math.random() * (b - a);
export const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
/* temperature in kelvin -> approximate visible colour */
export function heat(K) {
  const t = Math.min(400, Math.max(8, K / 100)), c = v => Math.min(255, Math.max(0, v)) / 255;
  const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332, g = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * (t - 60) ** -0.0755, b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305;
  return [c(r), c(g), c(b)];
}
/* wavelength in nm -> [r,g,b] 0..1 */
export function wave(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 380 || nm > 750) return [0.35, 0.35, 0.38];
  if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
  const k = nm < 420 ? 0.4 + 0.6 * (nm - 380) / 40 : nm > 700 ? 0.4 + 0.6 * (750 - nm) / 50 : 1;
  return [r * k, g * k, b * k];
}
export const css = ([r, g, b]) => `rgb(${r * 255 | 0},${g * 255 | 0},${b * 255 | 0})`;
