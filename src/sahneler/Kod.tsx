import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BASLIK, GEN, KOYU, MONO, R, SOL, type Sahne} from '../tema';

const RENK = (p: string) => (/^["']/.test(p) ? '#8fd3f0' : /^(from|def|return|if|else|for|while|in|import|class|True|False|None|const|let|var|function|SELECT|FROM|WHERE|JOIN|ON|DELETE|INSERT|INTO|VALUES|UPDATE|SET|public|private|new|void|int|string)$/.test(p) ? '#a9b8f5' : /^(print|append|pop|len|range)$/.test(p) ? R.vurgu : R.yazi);
const boya = (s: string) => (s.match(/"[^"]*"|'[^']*'|\w+|\s+|[^\w\s]/g) ?? []).map((p, i) => <span key={i} style={{color: RENK(p)}}>{p}</span>);

const SATIR = 70, UST = 480;

export const KodSahnesi: React.FC<{sahne: Sahne}> = ({sahne}) => {
  const k = useCurrentFrame();
  const {fps} = useVideoConfig();
  const kod: string[] = sahne.kod ?? [];
  const adimlar = sahne.eylemler.filter((e) => e.tip === 'satir');
  const i = Math.max(0, adimlar.findLastIndex((e) => e.kare <= k));
  const e = adimlar[i], onceki = adimlar[i - 1];
  const g = i === 0 ? 1 : spring({frame: k - e.kare, fps, config: {damping: 200}, durationInFrames: 7});
  const no = interpolate(g, [0, 1], [onceki?.no ?? e.no, e.no] as number[]);
  const punto = Math.min(48, (GEN - 100) / (Math.max(...kod.map((s) => s.length)) * 0.6));
  const alt = UST + kod.length * SATIR + 64;
  const cikti = adimlar.filter((x) => x.cikti && x.kare <= k).at(-1);
  // bir öğe hangi karede geldi, hangi karede gitti
  const ogeler = new Map<number, {ad: string; gel: number; git?: number}>();
  adimlar.forEach((a, n) => {
    const once = (adimlar[n - 1]?.liste ?? []) as string[];
    ((a.liste ?? []) as string[]).forEach((ad, j) => { if (j >= once.length) ogeler.set(j, {ad, gel: a.kare}); });
    once.forEach((_, j) => { if (j >= (a.liste ?? []).length) ogeler.get(j)!.git = a.kare; });
  });
  return (
    <>
      <div style={{position: 'absolute', left: SOL, top: 340, fontFamily: BASLIK, fontWeight: 800, fontSize: sahne.baslik.length > 18 ? 78 : 96, letterSpacing: '-0.025em', lineHeight: 1.05, color: R.yazi}}>{sahne.baslik}</div>
      <div style={{position: 'absolute', left: SOL, top: UST, width: GEN, height: alt - UST, borderRadius: 28, background: KOYU, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, height: SATIR, top: 32 + (no - 1) * SATIR, background: R.panel}} />
        {kod.map((s, j) => (
          <div key={j} style={{position: 'absolute', left: 50, top: 32 + j * SATIR, height: SATIR, lineHeight: `${SATIR}px`, whiteSpace: 'pre', fontFamily: MONO, fontWeight: 500, fontSize: punto, opacity: j + 1 <= e.no! ? 1 : 0.45}}>{boya(s)}</div>
        ))}
      </div>
      {sahne.degisken && <div style={{position: 'absolute', left: SOL, top: alt + 34, width: GEN, height: 104, display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontSize: 48, fontWeight: 500, color: R.yazi}}>
        <span>{sahne.degisken}</span><span style={{fontSize: 80, fontWeight: 500}}>[</span>
        {[...ogeler.entries()].map(([j, o]) => {
          if (k < o.gel) return null;
          const a = spring({frame: k - o.gel, fps, config: {damping: 26, stiffness: 220}});
          const c = o.git === undefined ? 0 : interpolate(k, [o.git, o.git + 9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          if (c === 1) return null;
          return <span key={j} style={{background: [R.orta, '#4688b2', R.vurgu][Math.min(j, 2)], color: j === 0 ? R.yazi : KOYU, fontWeight: 700, borderRadius: 14, padding: '12px 22px', transform: `translateY(${-c * 70}px) scale(${a})`, opacity: 1 - c}}>{o.ad}</span>;
        })}
        <span style={{fontSize: 80, fontWeight: 500}}>]</span>
      </div>}
      {cikti && (
        <div style={{position: 'absolute', left: SOL, top: alt + (sahne.degisken ? 152 : 44), fontFamily: MONO, fontSize: 48, color: R.yazi, opacity: spring({frame: k - cikti.kare, fps, config: {damping: 200}, durationInFrames: 8})}}>
          <span style={{color: '#8fc4dd'}}>çıktı </span><b>{cikti.cikti}</b>
        </div>
      )}
    </>
  );
};
