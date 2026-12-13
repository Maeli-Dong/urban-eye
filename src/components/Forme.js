// La forme d'une famille, avec son contour blanc « découpe sticker » (U.shape du prototype).
// Stickers = rond, Enseignes = carré, Graff = éclat, WTF = explosion.
import Svg, { Path } from 'react-native-svg';
import { CATS } from '../theme';

const burst = (() => {
  let d = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 31 : 46;
    d += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1);
  }
  return d + 'Z';
})();

export const SHAPES = {
  circle: 'M50 8a42 42 0 1 1 0 84a42 42 0 1 1 0-84z',
  square: 'M28 12H72Q88 12 88 28V72Q88 88 72 88H28Q12 88 12 72V28Q12 12 28 12Z',
  splat: 'M50 6l9 19 20-11-5 22 21 5-18 12 14 17-22-2 1 22-16-15-13 18-5-21-20 8 8-20-20-7 20-10-13-17 22 3z',
  burst,
  eclair: 'M60 4L16 58H46L38 96L86 38H56L66 4Z',
};

// L'étoile du bouton Shoot
export const STAR = (() => {
  let d = '';
  const n = 18;
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 ? 30 + (i % 4) * 3 : 50;
    d += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1);
  }
  return d + 'Z';
})();

export default function Forme({ cat, size = 14, fill = null, die = true }) {
  const c = CATS[cat] ?? CATS.stickers;
  const d = SHAPES[c.shape];
  return (
    <Svg width={size} height={size} viewBox="-6 -6 112 112" accessible={false}>
      {die && <Path d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={9} strokeLinejoin="round" />}
      <Path d={d} fill={fill || c.color} />
    </Svg>
  );
}
