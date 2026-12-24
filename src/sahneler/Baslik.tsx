import {interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BASLIK, GEN, KOYU, MONO, R, SOL, sigdir, type Sahne} from '../tema';

const Tus: React.FC<{ad: string; basili: number}> = ({ad, basili}) => (
  <div style={{height: 150, minWidth: 150, padding: '0 40px', borderRadius: 24, background: R.yazi, color: R.zemin, fontFamily: MONO, fontWeight: 700, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${basili * 16}px)`, boxShadow: `0 ${18 - basili * 14}px 0 ${R.orta}`}}>{ad}</div>
);

// Bir metin düzenleyici: Ctrl+Z'ye basılınca son değişiklik (renk) geri alınır.
const GeriAl: React.FC<{an: number}> = ({an}) => {
  const k = useCurrentFrame();
  const {fps} = useVideoConfig();
  const basili = interpolate(k, [an - 3, an, an + 7, an + 12], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const geri = spring({frame: k - an - 3, fps, config: {damping: 14}});
  return (
    <>
      <div style={{position: 'absolute', left: SOL, top: 750, width: GEN, height: 250, borderRadius: 28, background: KOYU, display: 'flex', alignItems: 'center', padding: '0 56px'}}>
        <span style={{fontFamily: BASLIK, fontWeight: 800, fontSize: 132, color: interpolateColors(geri, [0, 1], [R.vurgu, R.yazi]), transform: `scale(${1 + 0.05 * Math.sin(Math.PI * Math.min(1, geri))})`, transformOrigin: 'left center'}}>Merhaba</span>
        <span style={{width: 8, height: 130, marginLeft: 14, background: R.yazi, opacity: k % 30 < 17 ? 1 : 0}} />
      </div>
      <div style={{position: 'absolute', left: SOL, top: 1058, display: 'flex', gap: 34, alignItems: 'center', fontFamily: MONO, fontSize: 64, color: R.yazi}}>
        <Tus ad="Ctrl" basili={basili} />+<Tus ad="Z" basili={basili} />
      </div>
    </>
  );
};

// Tek satırlık örnek; "goster" eylemiyle altında sonucu belirir.
const Ornek: React.FC<{metin: string; sonuc?: string; an?: number}> = ({metin, sonuc, an}) => {
  const k = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g = an === undefined ? 1 : spring({frame: k - an, fps, config: {damping: 15, stiffness: 190}});
  return (
    <>
      <div style={{position: 'absolute', left: SOL, top: 770, width: GEN, height: 210, borderRadius: 28, background: KOYU, display: 'flex', alignItems: 'center', padding: '0 50px', boxSizing: 'border-box', fontFamily: MONO, fontWeight: 700, fontSize: sigdir(metin, GEN - 100, 92), color: R.yazi, whiteSpace: 'pre'}}>{metin}</div>
      {sonuc && <div style={{position: 'absolute', left: SOL, top: 1020, padding: '28px 44px', borderRadius: 28, background: R.vurgu, color: KOYU, fontFamily: MONO, fontWeight: 700, fontSize: sigdir(sonuc, GEN - 100, 76), whiteSpace: 'pre', transform: `scale(${g})`, transformOrigin: 'left center'}}>{sonuc}</div>}
    </>
  );
};

export const BaslikSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => (
  <>
    <div style={{position: 'absolute', left: SOL, top: 340, width: GEN + 40, fontFamily: BASLIK, fontWeight: 800, fontSize: 112, lineHeight: 1.02, letterSpacing: '-0.025em', color: R.yazi, textWrap: 'balance'}}>{sahne.baslik}</div>
    {sahne.gorsel === 'geri-al' && <GeriAl an={sahne.eylemler.find((e) => e.tip === 'bas')?.kare ?? 20} />}
    {sahne.ornek && <Ornek metin={sahne.ornek} sonuc={sahne.sonuc} an={sahne.eylemler.find((e) => e.tip === 'goster')?.kare} />}
  </>
);
