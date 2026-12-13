// Le sticker officiel de la charte (U.sticker du prototype) :
// cadre très arrondi, texte qui fait le tour, logo vertical au centre.
import { useId } from 'react';
import Svg, { Defs, G, Path, Text, TextPath } from 'react-native-svg';
import { LOGO } from '../slap/logo-paths';
import { polices } from '../theme';

const W = 200;
const H = 280;
const rr = (x0, y0, x1, y1, r) =>
  `M${(x0 + x1) / 2} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`;

export default function Sticker({ bg = '#000000', fg = '#FFFFFF', line = null, text = 'BRUXELLES — 2026 — SLAP IT — SHOOT — CLASSE — ARCHIVE —', width = 118 }) {
  const id = 'ring' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const L = LOGO.v;
  const lw = 116;
  const lh = (lw * L.h) / L.w;
  const ln = line || fg;
  // le texte se répète pour remplir le tour (~113 signes en mono)
  let t = text.trim() + ' ';
  while (t.length < 113) t += text.trim() + ' ';
  t = t.slice(0, 113);
  return (
    <Svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`} accessible={false}>
      <Defs>
        <Path id={id} d={rr(16, 16, W - 16, H - 16, 26)} />
      </Defs>
      <Path d={rr(1, 1, W - 1, H - 1, 34)} fill={bg} stroke={ln} strokeWidth={1.5} />
      <Path d={rr(34, 34, W - 34, H - 34, 24)} fill="none" stroke={ln} strokeWidth={1.2} opacity={0.9} />
      <Text fill={fg} fontFamily={polices.mono} fontSize={11.5}>
        <TextPath href={'#' + id}>{t}</TextPath>
      </Text>
      <G transform={`translate(${(W - lw) / 2} ${(H - lh) / 2}) scale(${(lw / L.w).toFixed(4)}) translate(${L.ox} ${L.oy})`} fill={fg}>
        {L.letters.map((l, i) => (
          <Path key={i} transform={l.t} d={l.d} />
        ))}
      </G>
    </Svg>
  );
}
