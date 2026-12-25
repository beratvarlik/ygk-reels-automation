import {useCurrentFrame} from 'remotion';
import {BASLIK, GEN, KOYU, R, SOL, sigdir, type Sahne} from '../tema';
import {SahneBasligi, altPayi, sonVurgu, useGecis} from './ortak';

// Üst üste iki kart. Maddeler "goster" eylemiyle tek tek gelir.
export const KarsilastirSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const gecis = useGecis();
  const v = sonVurgu(sahne, k);
  return (
    <>
      <SahneBasligi sahne={sahne} />
      {sahne.taraflar.map((t: {baslik: string; maddeler: string[]}, i: number) => {
        const vur = v?.taraf === i;
        return (
          <div key={i} style={{position: 'absolute', left: SOL, top: 500 + altPayi(sahne) + i * 385, width: GEN, height: 355, borderRadius: 28, background: i ? KOYU : R.panel, outline: vur ? `8px solid ${R.yazi}` : 'none', opacity: v && v.taraf !== undefined && !vur ? 0.5 : 1, padding: '32px 44px', boxSizing: 'border-box', fontFamily: BASLIK, color: R.yazi}}>
            <div style={{fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: i ? '#7cc6e8' : R.yazi}}>{t.baslik}</div>
            {t.maddeler.map((m, j) => {
              const e = sahne.eylemler.find((q) => q.tip === 'goster' && q.taraf === i && q.madde === j);
              const g = e ? gecis(e.kare, true) : 1;
              return <div key={j} style={{fontWeight: 500, fontSize: Math.min(...t.maddeler.map((q) => sigdir(q, GEN - 88, 48, 0.53))), lineHeight: 1.2, marginTop: 14, opacity: g, transform: `translateX(${(1 - g) * 40}px)`}}>{m}</div>;
            })}
          </div>
        );
      })}
    </>
  );
};
