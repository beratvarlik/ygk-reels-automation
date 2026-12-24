import {useCurrentFrame} from 'remotion';
import {BASLIK, GEN, R, SOL, type Kelime} from './tema';

const uz = (a: Kelime[]) => a.map((k) => k.t).join(' ').length;

// Satırı en çok iki satıra sığan öbeklere böler: önce cümle sonunda, gerekirse virgülde ya da ortaya en yakın yerde.
const obekle = (satir: Kelime[]): Kelime[][] => {
  const cumle = satir.findIndex((k, i) => /[.!?]$/.test(k.t) && i < satir.length - 1);
  if (cumle >= 0) return [...obekle(satir.slice(0, cumle + 1)), ...obekle(satir.slice(cumle + 1))];
  if (uz(satir) <= 44 || satir.length < 2) return [satir];
  const top = uz(satir);
  let en = 1, puan = Infinity;
  for (let i = 1; i < satir.length; i++) {
    const p = Math.abs(uz(satir.slice(0, i)) - top / 2) - (/[,:;]$/.test(satir[i - 1].t) ? 12 : 0);
    if (p < puan) { puan = p; en = i; }
  }
  return [...obekle(satir.slice(0, en)), ...obekle(satir.slice(en))];
};

export const Altyazi: React.FC<{satirlar: Kelime[][]}> = ({satirlar}) => {
  const k = useCurrentFrame();
  const hepsi = satirlar.flatMap(obekle);
  const i = hepsi.findLastIndex((o) => k >= o[0].bas - 2);
  if (i < 0 || k > hepsi[i][hepsi[i].length - 1].son + 16) return null;
  return (
    <div style={{position: 'absolute', left: SOL, width: GEN, top: 1330, minHeight: 150, fontFamily: BASLIK, fontWeight: 700, fontSize: 62, lineHeight: 1.18, color: R.yazi, textWrap: 'balance'}}>
      {hepsi[i].map((w, j) => (
        <span key={j} style={{color: k >= w.bas - 1 && k < (hepsi[i][j + 1]?.bas ?? w.son + 4) - 1 ? '#7cc6e8' : R.yazi}}>{w.t} </span>
      ))}
    </div>
  );
};
