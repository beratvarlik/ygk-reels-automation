import {interpolate, useCurrentFrame} from 'remotion';
import {BASLIK, DOLGU, GEN, KOYU, MONO, R, SOL, sigdir, type Sahne} from '../tema';
import {SahneBasligi, sonVurgu, useGecis} from './ortak';

const Y = 760;

// Yan yana hücreler: dizi, kuyruk, bağlı liste (bagli: true), arama.
export const DiziSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const gecis = useGecis();
  const etiket: string[] = [...sahne.hucreler];
  const anlar: {kare: number; dizi: number[]}[] = [{kare: -1, dizi: etiket.map((_, i) => i)}];
  for (const e of sahne.eylemler) {
    const d = [...anlar.at(-1)!.dizi];
    if (e.tip === 'ekle') { etiket.push(e.etiket); e.yer === 'bas' ? d.unshift(etiket.length - 1) : d.push(etiket.length - 1); }
    else if (e.tip === 'cikar') e.yer === 'bas' ? d.shift() : d.pop();
    else continue;
    anlar.push({kare: e.kare, dizi: d});
  }
  const n = Math.max(...anlar.map((a) => a.dizi.length));
  const ara = sahne.bagli ? 56 : 12;
  const w = Math.min(200, (GEN - (n - 1) * ara) / n), h = Math.max(120, Math.min(170, w));
  const x = (i: number) => SOL + i * (w + ara);
  const i1 = anlar.findLastIndex((a) => a.kare <= k);
  const su = anlar[i1], once = anlar[Math.max(0, i1 - 1)];
  const g = i1 > 0 ? gecis(su.kare, true) : 1;
  const v = sonVurgu(sahne, k);
  const elenen = new Map<number, number>();
  for (const e of sahne.eylemler) if (e.tip === 'ele') { const d = anlar.filter((a) => a.kare <= e.kare).at(-1)!.dizi; for (const j of e.hedef) if (d[j] !== undefined) elenen.set(d[j], e.kare); }
  const punto = Math.min(...etiket.map((t) => sigdir(t, w - 24, 64)));
  return (
    <>
      <SahneBasligi sahne={sahne} />
      {[...new Set([...once.dizi, ...su.dizi])].map((id) => {
        const a = once.dizi.indexOf(id), b = su.dizi.indexOf(id);
        const yeni = a < 0, giden = b < 0;
        if (giden && g > 0.99) return null;
        const px = yeni ? x(b) : giden ? x(a) : interpolate(g, [0, 1], [x(a), x(b)]);
        const py = Y + (yeni ? -(1 - g) * 220 : giden ? -g * 220 : 0);
        const e = elenen.has(id) && k >= elenen.get(id)! ? gecis(elenen.get(id)!, true) : 0;
        const vur = v && (v.hedef ?? []).includes(b);
        const son = b === su.dizi.length - 1;
        return (
          <div key={id} style={{position: 'absolute', left: px, top: py, opacity: (yeni ? g : giden ? 1 - g : 1) * (1 - e * 0.72)}}>
            <div style={{width: w, height: h, borderRadius: 20, background: vur ? R.yazi : DOLGU[id % 2], color: vur || id % 2 ? KOYU : R.yazi, fontFamily: MONO, fontWeight: 700, fontSize: punto, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${vur ? 1 + 0.06 * gecis(v!.kare) : 1})`}}>{etiket[id]}</div>
            {sahne.indeks && !giden && <div style={{width: w, textAlign: 'center', marginTop: 16, fontFamily: MONO, fontSize: 38, color: '#8fc4dd'}}>{b}</div>}
            {sahne.bagli && !giden && !son && <svg width={ara} height={40} style={{position: 'absolute', left: w, top: h / 2 - 20}}><path d={`M6 20H${ara - 10}M${ara - 24} 8L${ara - 10} 20L${ara - 24} 32`} stroke={R.yazi} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </div>
        );
      })}
      {v?.etiket && v.hedef?.length > 0 && (() => {
        const orta = (x(Math.min(...v.hedef)) + x(Math.max(...v.hedef)) + w) / 2;
        const en = v.etiket.length * 27 + 20;
        return (
          <div style={{position: 'absolute', left: Math.max(SOL, Math.min(SOL + GEN - en, orta - en / 2)), top: Y - 130, width: en, textAlign: 'center', fontFamily: BASLIK, fontWeight: 700, fontSize: 50, color: R.yazi, opacity: Math.min(1, gecis(v.kare)), whiteSpace: 'nowrap'}}>{v.etiket}</div>
        );
      })()}
      {sahne.uclar && su.dizi.length > 0 && <>
        <div style={{position: 'absolute', left: SOL, top: Y + h + (sahne.indeks ? 90 : 34), fontFamily: BASLIK, fontWeight: 600, fontSize: 46, color: '#8fc4dd'}}>{su.dizi.length > 1 ? sahne.uclar[0] : ''}</div>
        <div style={{position: 'absolute', left: x(su.dizi.length - 1), width: w, textAlign: 'center', top: Y + h + (sahne.indeks ? 90 : 34), fontFamily: BASLIK, fontWeight: 600, fontSize: 46, color: '#8fc4dd', whiteSpace: 'nowrap'}}>{sahne.uclar[1]}</div>
      </>}
    </>
  );
};
