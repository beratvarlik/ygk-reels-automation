import {AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useEffect, useState} from 'react';
import {BASLIK, GEN, KOYU, MONO, R, SOL, marka, type Sahne, type Video} from './tema';
import {Zemin} from './Zemin';
import {Altyazi} from './Altyazi';
import {BaslikSahnesi} from './sahneler/Baslik';
import {StackSahnesi} from './sahneler/Stack';
import {KodSahnesi} from './sahneler/Kod';
import {KapanisSahnesi} from './sahneler/Kapanis';
import {DiziSahnesi} from './sahneler/Dizi';
import {AgacSahnesi} from './sahneler/Agac';
import {TabloSahnesi} from './sahneler/Tablo';
import {AkisSahnesi} from './sahneler/Akis';
import {KarsilastirSahnesi} from './sahneler/Karsilastir';
import {BuyukSahnesi} from './sahneler/Buyuk';

const SAHNELER: Record<string, React.FC<{sahne: Sahne}>> = {
  baslik: BaslikSahnesi, stack: StackSahnesi, kod: KodSahnesi, kapanis: KapanisSahnesi, dizi: DiziSahnesi,
  agac: AgacSahnesi, tablo: TabloSahnesi, akis: AkisSahnesi, karsilastir: KarsilastirSahnesi, buyuk: BuyukSahnesi,
};

const Gecis: React.FC<{sahne: Sahne; ilk: boolean; son: boolean; children: React.ReactNode}> = ({sahne, ilk, son, children}) => {
  const k = useCurrentFrame();
  const giris = ilk ? 1 : interpolate(k, [0, 11], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const cikis = son ? 0 : interpolate(k, [sahne.sure - 7, sahne.sure], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  return <AbsoluteFill style={{opacity: Math.min(giris, 1 - cikis), transform: `translateY(${(1 - giris) * 90 - cikis * 90}px)`}}>{children}</AbsoluteFill>;
};

const Ust: React.FC = () => (
  <div style={{position: 'absolute', left: SOL, width: GEN, top: 212, height: 92, display: 'flex', alignItems: 'center', gap: 18, fontFamily: BASLIK, fontSize: 38, color: R.yazi}}>
    {marka.logo ? <Img src={staticFile(marka.logo)} style={{width: 92}} /> : null}
    <span style={{fontWeight: 600}}>{marka.kulup}</span>
  </div>
);

export const Reel: React.FC<{id: string; video: Video | null}> = ({video}) => {
  const [bekle] = useState(() => delayRender('yazı tipleri'));
  useEffect(() => {
    const ornek = 'ığşİĞŞçöü abc';
    Promise.all([`800 40px ${BASLIK}`, `500 40px ${MONO}`, `700 40px ${MONO}`].map((f) => document.fonts.load(f, ornek))).then(() => continueRender(bekle));
  }, [bekle]);
  if (!video) return null;
  const n = video.sahneler.length;
  return (
    <AbsoluteFill style={{background: KOYU, fontVariantLigatures: 'none'}}>
      <Zemin video={video} />
      {video.sahneler.map((s, i) => {
        const S = SAHNELER[s.tip];
        return (
          <Sequence key={i} from={s.bas} durationInFrames={s.sure}>
            <Gecis sahne={s} ilk={i === 0} son={i === n - 1}><S sahne={s} /></Gecis>
            {s.tip !== 'kapanis' && <Altyazi satirlar={s.satirlar} />}
          </Sequence>
        );
      })}
      <Sequence durationInFrames={video.sahneler[n - 1].bas}><Ust /></Sequence>
      <Audio src={staticFile(`uretim/${video.id}.wav`)} />
    </AbsoluteFill>
  );
};
