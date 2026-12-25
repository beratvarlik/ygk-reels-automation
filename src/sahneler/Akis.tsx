import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {BASLIK, DOLGU, GEN, KOYU, MONO, R, SOL, sigdir, type Sahne} from '../tema';
import {SahneBasligi, altPayi, sonVurgu, useGecis} from './ortak';

type K = {id: string; etiket: string; alt?: string};
const ALT = 1230, EN = 470, HAT = SOL + EN + 60;

// Alt alta kutular; "mesaj" eylemi sağdaki hattan bir kutudan diğerine gider.
export const AkisSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const gecis = useGecis();
  const ks: K[] = sahne.kutular;
  const UST = 520 + altPayi(sahne);
  const h = Math.min(170, (ALT - UST - (ks.length - 1) * 60) / ks.length);
  const adim = (ALT - UST - h) / (ks.length - 1);
  const orta = (id: string) => UST + ks.findIndex((q) => q.id === id) * adim + h / 2;
  const m = sahne.eylemler.filter((e) => e.tip === 'mesaj' && e.kare <= k).at(-1);
  const t = m ? interpolate(k, [m.kare, m.kare + 20], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) : 0;
  const v = sonVurgu(sahne, k);
  const gel = (id: string) => { const e = sahne.eylemler.find((q) => q.tip === 'goster' && q.hedef.includes(id)); return e ? gecis(e.kare) : 1; };
  return (
    <>
      <SahneBasligi sahne={sahne} />
      <svg width={1080} height={1920} style={{position: 'absolute'}} fill="none" stroke={R.orta} strokeWidth={8} strokeLinecap="round">
        <path d={`M${HAT} ${UST + h / 2}V${UST + h / 2 + adim * (ks.length - 1)}`} />
        {ks.map((q) => <path key={q.id} d={`M${SOL + EN} ${orta(q.id)}H${HAT}`} opacity={Math.min(1, gel(q.id))} />)}
        {ks.map((q) => <circle key={q.id} cx={HAT} cy={orta(q.id)} r={13} fill={R.zemin} />)}
      </svg>
      {ks.map((q, i) => {
        const vur = v?.hedef.includes(q.id) || (m && t === 1 && m.kime === q.id);
        return (
          <div key={q.id} style={{position: 'absolute', left: SOL, top: orta(q.id) - h / 2, width: EN, height: h, borderRadius: 24, background: vur ? R.yazi : DOLGU[i % 2], color: vur || i % 2 ? KOYU : R.yazi, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 34px', boxSizing: 'border-box', fontFamily: BASLIK, transform: `scale(${gel(q.id)})`}}>
            <div style={{fontWeight: 700, fontSize: sigdir(q.etiket, EN - 68, 56, 0.56), lineHeight: 1.1}}>{q.etiket}</div>
            {q.alt && <div style={{fontWeight: 500, fontSize: sigdir(q.alt, EN - 68, 36, 0.52), marginTop: 6}}>{q.alt}</div>}
          </div>
        );
      })}
      {m && (
        <div style={{position: 'absolute', left: HAT - 14, top: interpolate(t, [0, 1], [orta(m.kimden), orta(m.kime)]) - 44, height: 88, width: SOL + GEN - HAT + 34, borderRadius: 20, background: R.yazi, color: R.zemin, fontFamily: MONO, fontWeight: 700, fontSize: sigdir(m.etiket, SOL + GEN - HAT, 44), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, (k - m.kare) / 5)}}>{m.etiket}</div>
      )}
    </>
  );
};
