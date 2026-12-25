import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BASLIK, GEN, R, SOL, SOLUK, type Eylem, type Sahne} from '../tema';

/** Bir olaydan sonra 0'dan 1'e giden yumuşak geçiş. */
export const useGecis = () => {
  const k = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (kare: number, sert = false) => spring({frame: k - kare, fps, config: sert ? {damping: 200} : {damping: 17, stiffness: 170}, durationInFrames: sert ? 12 : undefined});
};

/** Sahne başlığı. Bir eylemde "baslik" (ve "alt") varsa o anda değişir. */
export const SahneBasligi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const gecis = useGecis();
  const e = sahne.eylemler.filter((x) => x.kare <= k && x.baslik).at(-1);
  const g = e ? gecis(e.kare) : 1;
  return (
    <div style={{position: 'absolute', left: SOL, top: 340, width: GEN + 40, color: R.yazi, fontFamily: BASLIK, transform: `translateY(${(1 - g) * 26}px)`, opacity: Math.min(1, g)}}>
      <div style={{fontWeight: 800, fontSize: (e?.baslik ?? sahne.baslik).length > 18 ? 78 : 96, letterSpacing: '-0.025em', lineHeight: 1.05}}>{e?.baslik ?? sahne.baslik}</div>
      {(e ? e.alt : sahne.alt) && <div style={{fontWeight: 500, fontSize: 46, marginTop: 12, color: SOLUK}}>{e ? e.alt : sahne.alt}</div>}
    </div>
  );
};

/** "vurgu" / "temizle" eylemlerinden, şu an geçerli olan vurguyu bulur. */
export const sonVurgu = (sahne: Sahne, k: number): Eylem | undefined => {
  const e = sahne.eylemler.filter((x) => x.kare <= k && (x.tip === 'vurgu' || x.tip === 'temizle')).at(-1);
  return e?.tip === 'vurgu' ? e : undefined;
};

/** Alt başlık varsa (sahnede ya da bir eylemde) içerik bu kadar aşağıdan başlar. */
export const altPayi = (sahne: Sahne) => (sahne.alt || sahne.eylemler.some((e) => e.alt) ? 44 : 0);
