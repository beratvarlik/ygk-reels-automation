import {useCurrentFrame} from 'remotion';
import {BASLIK, DOLGU, GEN, KOYU, MONO, R, SOL, sigdir, type Sahne} from '../tema';
import {SahneBasligi, sonVurgu, useGecis} from './ortak';

type D = {id: string; etiket: string; ust?: string};
const H = 108, UST = 540, ALT = 1230;

export const AgacSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const gecis = useGecis();
  const ds: D[] = sahne.dugumler;
  const cocuk = (id: string) => ds.filter((d) => d.ust === id);
  const yer = new Map<string, {x: number; s: number}>();
  let yaprak = 0;
  const yerles = (d: D, s: number): number => {
    const c = cocuk(d.id);
    const x = c.length ? c.map((q) => yerles(q, s + 1)).reduce((a, b, _, l) => a + b / l.length, 0) : yaprak++;
    yer.set(d.id, {x, s});
    return x;
  };
  ds.filter((d) => !d.ust).forEach((d) => yerles(d, 0));
  const sev = Math.max(...[...yer.values()].map((p) => p.s));
  const adim = GEN / yaprak, dy = sev ? Math.min(230, (ALT - UST - H) / sev) : 0;
  const w = Math.min(300, adim - 20);
  const X = (id: string) => SOL + (yer.get(id)!.x + 0.5) * adim, Y = (id: string) => UST + yer.get(id)!.s * dy;
  const gel = (id: string) => { const e = sahne.eylemler.find((q) => q.tip === 'goster' && q.hedef.includes(id)); return e ? gecis(e.kare) : 1; };
  const v = sonVurgu(sahne, k);
  const punto = Math.min(...ds.map((d) => sigdir(d.etiket, w - 24, 46)));
  return (
    <>
      <SahneBasligi sahne={sahne} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {ds.filter((d) => d.ust).map((d) => {
          const yol = v && v.hedef.includes(d.id) && v.hedef.includes(d.ust);
          const o = Y(d.ust!) + H + (dy - H) / 2;
          return <path key={d.id} d={`M${X(d.ust!)} ${Y(d.ust!) + H}V${o}H${X(d.id)}V${Y(d.id)}`} stroke={yol ? R.yazi : R.orta} strokeWidth={yol ? 9 : 7} fill="none" strokeLinejoin="round" opacity={Math.min(1, gel(d.id))} />;
        })}
      </svg>
      {ds.map((d) => {
        const vur = v?.hedef.includes(d.id), s = yer.get(d.id)!.s;
        return <div key={d.id} style={{position: 'absolute', left: X(d.id) - w / 2, top: Y(d.id), width: w, height: H, borderRadius: 22, background: vur ? R.yazi : DOLGU[Math.min(s, 2)], color: vur || s > 0 ? KOYU : R.yazi, fontFamily: MONO, fontWeight: 700, fontSize: punto, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${gel(d.id)})`}}>{d.etiket}</div>;
      })}
      {v?.etiket && <div style={{position: 'absolute', left: SOL, top: 470, fontFamily: BASLIK, fontWeight: 700, fontSize: 48, color: '#8fc4dd', opacity: Math.min(1, gecis(v.kare))}}>{v.etiket}</div>}
    </>
  );
};
