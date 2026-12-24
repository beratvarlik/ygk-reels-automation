import {useCurrentFrame} from 'remotion';
import {BASLIK, GEN, R, SOL, type Kelime} from './tema';

// Satırı en çok iki satıra sığan öbeklere böler; bölmek gerekirse önce noktalamada keser.
const obekle = (satir: Kelime[]) => {
  const c: Kelime[][] = [];
  let o: Kelime[] = [];
  const uz = (a: Kelime[]) => a.map((k) => k.t).join(' ').length;
  satir.forEach((k, i) => {
    o.push(k);
    const kalan = satir.slice(i + 1);
    if (!kalan.length || /[.!?]$/.test(k.t) || (/[,:]$/.test(k.t) && uz(satir) > 44 && uz(o) > 11) || uz([...o, kalan[0]]) > 44) { c.push(o); o = []; }
  });
  if (o.length) c.push(o);
  return c;
};

export const Altyazi: React.FC<{satirlar: Kelime[][]}> = ({satirlar}) => {
  const k = useCurrentFrame();
  const hepsi = satirlar.flatMap(obekle);
  const i = hepsi.findLastIndex((o) => k >= o[0].bas - 2);
  if (i < 0 || k > hepsi[i][hepsi[i].length - 1].son + 10) return null;
  return (
    <div style={{position: 'absolute', left: SOL, width: GEN, top: 1330, minHeight: 150, fontFamily: BASLIK, fontWeight: 700, fontSize: 62, lineHeight: 1.18, color: R.yazi, textWrap: 'balance'}}>
      {hepsi[i].map((w, j) => (
        <span key={j} style={{color: k >= w.bas - 1 && k < (hepsi[i][j + 1]?.bas ?? w.son + 4) - 1 ? '#7cc6e8' : R.yazi}}>{w.t} </span>
      ))}
    </div>
  );
};
