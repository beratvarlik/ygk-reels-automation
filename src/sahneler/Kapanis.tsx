import {Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BASLIK, GEN, KOYU, R, SOL, marka, type Sahne} from '../tema';

export const KapanisSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const {fps} = useVideoConfig();
  const an = sahne.satirlar.flat().find((w) => /^Yorum/.test(w.t))?.bas ?? 40;
  const g = spring({frame: k - an, fps, config: {damping: 16, stiffness: 170}});
  return (
    <>
      <div style={{position: 'absolute', left: SOL, top: 380, width: GEN + 40, fontFamily: BASLIK, fontWeight: 800, fontSize: 128, lineHeight: 1.0, letterSpacing: '-0.03em', color: R.yazi, textWrap: 'balance'}}>{sahne.soru}</div>
      <div style={{position: 'absolute', left: SOL, top: 850, padding: '26px 48px 32px', borderRadius: 28, background: R.vurgu, color: KOYU, fontFamily: BASLIK, fontWeight: 700, fontSize: 68, transform: `scale(${g})`, transformOrigin: 'left center'}}>{sahne.cagri}</div>
      <div style={{position: 'absolute', left: SOL, top: 1130, width: GEN, display: 'flex', alignItems: 'center', gap: 36, fontFamily: BASLIK, color: R.yazi}}>
        {marka.logo ? <Img src={staticFile(marka.logo)} style={{width: 290}} /> : null}
        <div>
          <div style={{fontWeight: 700, fontSize: marka.logo ? 54 : 58, lineHeight: 1.1, whiteSpace: marka.logo ? 'normal' : 'nowrap', letterSpacing: '-0.01em'}}>{marka.kulup}</div>
          <div style={{fontWeight: 500, fontSize: 46, marginTop: 14, color: '#8fc4dd'}}>{marka.instagram}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: SOL, top: 1470, fontFamily: BASLIK, fontSize: 32, color: '#8fc4dd'}}>Seslendirme yapay zekâ ile üretildi.</div>
    </>
  );
};
