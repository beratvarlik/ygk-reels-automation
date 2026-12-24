import {useCurrentFrame} from 'remotion';
import {BASLIK, GEN, KOYU, MONO, R, SOL, SOLUK, sigdir, type Sahne} from '../tema';
import {SahneBasligi, useGecis} from './ortak';

// Tek bir sayı, ifade ya da kelime. "degis" eylemiyle yenisi gelir; önceki üstte küçük kalır.
export const BuyukSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const gecis = useGecis();
  const liste = [{metin: sahne.metin, not: sahne.not, kare: -99}, ...sahne.eylemler.filter((e) => e.tip === 'degis').map((e) => ({metin: e.metin, not: e.not, kare: e.kare}))];
  const i = liste.findLastIndex((e) => e.kare <= k);
  const e = liste[i], g = i ? gecis(e.kare) : 1;
  return (
    <>
      <SahneBasligi sahne={sahne} />
      {i > 0 && <div style={{position: 'absolute', left: SOL, top: 560, fontFamily: MONO, fontWeight: 500, fontSize: sigdir(liste[i - 1].metin, GEN, 60), color: SOLUK, whiteSpace: 'pre', opacity: Math.min(1, g), transform: `translateY(${(1 - g) * 120}px)`}}>{liste[i - 1].metin}</div>}
      <div style={{position: 'absolute', left: SOL, top: 690, width: GEN, height: 300, borderRadius: 28, background: KOYU, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 700, fontSize: sigdir(e.metin, GEN - 80, 150), color: R.yazi, whiteSpace: 'pre'}}><span style={{transform: `scale(${0.8 + 0.2 * g})`, opacity: Math.min(1, g)}}>{e.metin}</span></div>
      {e.not && <div style={{position: 'absolute', left: SOL, top: 1035, width: GEN, fontFamily: BASLIK, fontWeight: 600, fontSize: 54, lineHeight: 1.2, color: '#7cc6e8', opacity: Math.min(1, g), textWrap: 'balance'}}>{e.not}</div>}
    </>
  );
};
