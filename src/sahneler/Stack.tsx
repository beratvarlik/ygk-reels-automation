import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BASLIK, GEN, KOYU, MONO, R, SOL, type Eylem, type Sahne} from '../tema';

const H = 164, ARA = 14, KUTU = 590, TABAN = 1220;
const DOLGU = [R.orta, '#4688b2', R.vurgu];
type Blok = {etiket: string; yer: number; girdi: number; cikti?: number};

const bloklar = (eylemler: Eylem[]) => {
  const hepsi: Blok[] = [], yigin: Blok[] = [];
  for (const e of eylemler) {
    if (e.tip === 'push') { const b = {etiket: e.etiket!, yer: yigin.length, girdi: e.kare}; hepsi.push(b); yigin.push(b); }
    if (e.tip === 'pop') { const b = yigin.pop(); if (b) b.cikti = e.kare; }
  }
  return hepsi;
};

const ustBaslik = (sahne: Sahne, k: number) => {
  const e = sahne.eylemler.filter((x) => x.kare <= k && (x.baslik || x.tip === 'push' || x.tip === 'pop')).at(-1);
  if (!e) return {metin: sahne.baslik ?? '', kod: false, kare: 0, alt: undefined};
  if (e.baslik) {
    const ilk = sahne.eylemler.find((x) => x.baslik === e.baslik)!;
    return {metin: e.baslik, kod: false, kare: e.baslik === sahne.baslik ? 0 : ilk.kare, alt: e.alt};
  }
  return {metin: e.tip === 'push' ? `push("${e.etiket}")` : 'pop()', kod: true, kare: e.kare, alt: undefined};
};

export const StackSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bl = bloklar(sahne.eylemler);
  const b = ustBaslik(sahne, k);
  const bg = b.kare === 0 ? 1 : spring({frame: k - b.kare, fps, config: {damping: 18, stiffness: 180}});
  const salla = sahne.eylemler.find((e) => e.tip === 'salla');
  const vurgu = sahne.eylemler.find((e) => e.tip === 'vurgu');

  // "en üst" oku, dolu blok sayısını yumuşakça izler
  const adet = bl.reduce((t, x) => t + spring({frame: k - x.girdi - 5, fps, config: {damping: 200}, durationInFrames: 12}) - (x.cikti === undefined ? 0 : spring({frame: k - x.cikti - 3, fps, config: {damping: 200}, durationInFrames: 12})), 0);
  const okY = TABAN - Math.max(1, adet) * (H + ARA) + H / 2;

  return (
    <>
      <div style={{position: 'absolute', left: SOL, top: 340, width: GEN + 40, color: R.yazi, transform: `translateY(${(1 - bg) * 26}px)`, opacity: bg}}>
        <div style={{fontFamily: b.kod ? MONO : BASLIK, fontWeight: b.kod ? 700 : 800, fontSize: b.kod ? 88 : 96, letterSpacing: b.kod ? '-0.03em' : '-0.025em', lineHeight: 1.05}}>{b.metin}</div>
        {b.alt && <div style={{fontFamily: BASLIK, fontWeight: 500, fontSize: 50, marginTop: 14, color: '#8fc4dd'}}>{b.alt}</div>}
      </div>

      {bl.map((x, i) => {
        if (k < x.girdi) return null;
        const dus = interpolate(k, [x.girdi, x.girdi + 7], [0, 1], {extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
        const ez = interpolate(k, [x.girdi + 7, x.girdi + 9, x.girdi + 15], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const cik = x.cikti === undefined ? 0 : interpolate(k, [x.cikti, x.cikti + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
        if (cik === 1) return null;
        const y = TABAN - (x.yer + 1) * (H + ARA);
        const s = salla && salla.hedef === i && k >= salla.kare && k < salla.kare + 30 ? Math.sin((k - salla.kare) * 1.25) * 15 * (1 - (k - salla.kare) / 30) : 0;
        // hepsi kabın ağzından girer ve çıkar
        const agiz = 470 - y;
        const parlak = vurgu && k >= vurgu.kare && x.yer === Math.max(...bl.filter((z) => z.cikti === undefined || k < z.cikti).map((z) => z.yer));
        return (
          <div key={i} style={{position: 'absolute', left: SOL + 34, top: y, width: KUTU - 68, height: H, borderRadius: 18, background: DOLGU[Math.min(i, 2)], color: i === 0 ? R.yazi : KOYU, fontFamily: MONO, fontWeight: 700, fontSize: 66, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, dus * 4) * (1 - Math.max(0, cik - 0.6) / 0.4), transform: `translate(${s}px, ${(1 - dus) * agiz + cik * agiz}px) scale(${1 + ez * 0.03}, ${1 - ez * 0.1})`, transformOrigin: 'bottom', outline: parlak ? `6px solid ${R.yazi}` : 'none'}}>{x.etiket}</div>
        );
      })}

      {/* üstü açık kap */}
      <div style={{position: 'absolute', left: SOL, top: 610, width: KUTU, height: TABAN - 610 + 14, border: `14px solid ${R.yazi}`, borderTop: 'none', borderRadius: '0 0 34px 34px', boxSizing: 'border-box'}} />

      {adet > 0.4 && (
        <div style={{position: 'absolute', left: SOL + KUTU + 26, top: okY - 32, fontFamily: BASLIK, fontWeight: 700, fontSize: 50, lineHeight: '64px', color: R.yazi, display: 'flex', alignItems: 'center', gap: 16, opacity: Math.min(1, adet)}}>
          <svg width="52" height="36" viewBox="0 0 52 36"><path d="M50 18H6M20 4L6 18l14 14" fill="none" stroke={R.vurgu} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          en üst
        </div>
      )}
    </>
  );
};
