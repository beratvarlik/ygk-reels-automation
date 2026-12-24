import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {KOYU, R, type Video} from './tema';

// Logodaki devre yollarından esinlenen kenar süslemesi. Metin alanına (x 90-950, y 210-1500) girmez.
type Yol = {d: string; uc: [number, number]; r?: number; gecikme: number};
const YOLLAR: Yol[] = [
  // üst
  {d: 'M0 64H250L322 136H470', uc: [486, 136], gecikme: 0},
  {d: 'M0 128H176L214 166H300', uc: [314, 166], r: 11, gecikme: 70},
  {d: 'M1080 84H846L790 140H664', uc: [648, 140], gecikme: 120},
  {d: 'M600 0V58', uc: [600, 74], r: 12, gecikme: 30},
  // sağ kenar
  {d: 'M1080 420H1046L1022 444V610', uc: [1022, 626], r: 13, gecikme: 50},
  {d: 'M1080 500H1064L1056 508V760', uc: [1056, 774], r: 10, gecikme: 150},
  {d: 'M1080 1180H1050L1024 1206V1370', uc: [1024, 1386], r: 13, gecikme: 95},
  // sol kenar
  {d: 'M0 880H22L40 898V1060', uc: [40, 1074], r: 11, gecikme: 20},
  {d: 'M0 1290H16L38 1312V1420', uc: [38, 1434], r: 11, gecikme: 130},
  // alt
  {d: 'M0 1616H210L280 1546H430', uc: [446, 1546], gecikme: 60},
  {d: 'M1080 1640H820L748 1568H610', uc: [594, 1568], gecikme: 10},
  {d: 'M1080 1572H930L896 1538H860', uc: [846, 1538], r: 11, gecikme: 110},
];
const TUR = 180; // bir ışığın yolu tekrar geçme süresi (kare)

const Devre: React.FC = () => {
  const k = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {YOLLAR.map((y, i) => {
        const t = ((k + y.gecikme) % TUR) / TUR;
        const isik = interpolate(t, [0.5, 0.58, 0.8], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <g key={i}>
            <path d={y.d} stroke={R.panel} strokeWidth={6} />
            <path d={y.d} stroke={R.orta} strokeWidth={6} pathLength={100} strokeDasharray="16 200" strokeDashoffset={16 - Math.min(1, t / 0.55) * 116} opacity={t < 0.55 ? 1 : 0} />
            <circle cx={y.uc[0]} cy={y.uc[1]} r={y.r ?? 15} stroke={R.panel} strokeWidth={6} fill={R.zemin} />
            <circle cx={y.uc[0]} cy={y.uc[1]} r={y.r ?? 15} stroke={R.vurgu} strokeWidth={6} opacity={isik * 0.8} />
          </g>
        );
      })}
    </svg>
  );
};

// Videonun ilerleyişi de bir stack: biten her sahne en alta bir kat bırakır.
export const Zemin: React.FC<{video: Video}> = ({video}) => {
  const k = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${KOYU} 0%, ${R.zemin} 16%, ${R.zemin} 74%, #21306f 100%)`}}>
      <Devre />
      {video.sahneler.map((s, i) => {
        const g = interpolate(k, [s.bas, s.bas + 14], [i === 0 ? 1 : 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        return <div key={i} style={{position: 'absolute', left: 0, right: 0, height: 46, bottom: i * 52 - (1 - g) * 40, opacity: g, background: i % 2 ? '#223171' : '#273b7a'}} />;
      })}
    </AbsoluteFill>
  );
};
