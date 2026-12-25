import {useCurrentFrame} from 'remotion';
import {BASLIK, GEN, KOYU, MONO, R, SOL, sigdir, type Sahne} from '../tema';
import {SahneBasligi, altPayi, sonVurgu, useGecis} from './ortak';

type T = {ad?: string; sutunlar: string[]; veri: string[][]};
const S = 84;

export const TabloSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const gecis = useGecis();
  const ts: T[] = sahne.tablolar;
  const v = sonVurgu(sahne, k);
  let y = 500 + altPayi(sahne);
  return (
    <>
      <SahneBasligi sahne={sahne} />
      {ts.map((t, ti) => {
        const ek = sahne.eylemler.filter((e) => e.tip === 'ekle' && (e.tablo ?? 0) === ti);
        const satirlar = [...t.veri.map((h) => ({h, gel: -1})), ...ek.map((e) => ({h: e.degerler as string[], gel: e.kare}))];
        const ust = y, bas = t.ad ? 64 : 0;
        y += bas + S * (satirlar.length + 1) + 46;
        const n = t.sutunlar.length;
        // sütun genişliği içerikle orantılı
        const uz = t.sutunlar.map((s, i) => Math.max(5, s.length, ...satirlar.map((r) => r.h[i].length)));
        const top = uz.reduce((a, b) => a + b), en = uz.map((u) => (GEN * u) / top);
        const punto = Math.min(44, ...uz.map((u, i) => sigdir('x'.repeat(u), en[i] - 36, 44)));
        const hucre = (m: string, i: number, stil: React.CSSProperties) => <div key={i} style={{width: en[i], height: S, padding: '0 18px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...stil}}>{m}</div>;
        const vb = v && (v.tablo ?? 0) === ti ? v : undefined;
        return (
          <div key={ti} style={{position: 'absolute', left: SOL, top: ust, width: GEN, fontFamily: MONO, fontSize: punto, color: R.yazi}}>
            {t.ad && <div style={{height: bas, fontFamily: BASLIK, fontWeight: 700, fontSize: 46, color: '#8fc4dd'}}>{t.ad}</div>}
            <div style={{borderRadius: 22, overflow: 'hidden', background: KOYU}}>
              <div style={{display: 'flex', background: R.orta, fontWeight: 700}}>{t.sutunlar.map((s, i) => hucre(s, i, vb?.sutun?.includes(i) && !vb.satir ? {background: R.vurgu, color: KOYU} : {}))}</div>
              {satirlar.map((r, ri) => {
                const sil = sahne.eylemler.find((e) => e.tip === 'sil' && (e.tablo ?? 0) === ti && e.satir.includes(ri) && e.kare <= k);
                const g = (r.gel < 0 ? 1 : Math.min(1, gecis(r.gel, true))) * (sil ? 1 - gecis(sil.kare, true) : 1);
                return (
                  <div key={ri} style={{display: 'flex', fontWeight: 500, opacity: g, transform: `translateX(${(1 - g) * 60}px)`, borderTop: `2px solid ${R.zemin}`}}>
                    {r.h.map((m, i) => {
                      const sat = vb?.satir?.includes(ri), sut = vb?.sutun?.includes(i);
                      const vur = vb && (vb.satir && vb.sutun ? sat && sut : sat || sut);
                      return hucre(m, i, vur ? {background: R.vurgu, color: KOYU, fontWeight: 700} : {});
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
};
