import {AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useEffect, useState} from 'react';
import {BASLIK, GEN, KOYU, MONO, R, SOL, marka, type Sahne, type Video} from './tema';
import {Altyazi} from './Altyazi';
import {BaslikSahnesi} from './sahneler/Baslik';
import {StackSahnesi} from './sahneler/Stack';
import {KodSahnesi} from './sahneler/Kod';
import {KapanisSahnesi} from './sahneler/Kapanis';

const SAHNELER = {baslik: BaslikSahnesi, stack: StackSahnesi, kod: KodSahnesi, kapanis: KapanisSahnesi};

const Gecis: React.FC<{sahne: Sahne; ilk: boolean; son: boolean; children: React.ReactNode}> = ({sahne, ilk, son, children}) => {
  const k = useCurrentFrame();
  const giris = ilk ? 1 : interpolate(k, [0, 11], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const cikis = son ? 0 : interpolate(k, [sahne.sure - 7, sahne.sure], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  return <AbsoluteFill style={{opacity: Math.min(giris, 1 - cikis), transform: `translateY(${(1 - giris) * 90 - cikis * 90}px)`}}>{children}</AbsoluteFill>;
};

// Videonun ilerleyişi de bir stack: biten her sahne en alta bir kat bırakır.
const Zemin: React.FC<{video: Video}> = ({video}) => {
  const k = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: R.zemin}}>
      {video.sahneler.map((s, i) => {
        const g = interpolate(k, [s.bas, s.bas + 14], [i === 0 ? 1 : 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        return <div key={i} style={{position: 'absolute', left: 0, right: 0, height: 62, bottom: i * 70 - (1 - g) * 40, opacity: g, background: i % 2 ? '#202d66' : '#233270'}} />;
      })}
    </AbsoluteFill>
  );
};

const Ust: React.FC<{konu: string}> = ({konu}) => (
  <div style={{position: 'absolute', left: SOL, width: GEN, top: 212, height: 92, display: 'flex', alignItems: 'center', gap: 18, fontFamily: BASLIK, fontSize: 34, color: R.yazi}}>
    {marka.logo ? <Img src={staticFile(marka.logo)} style={{width: 92}} /> : null}
    <span style={{fontWeight: 600}}>{marka.kulup}</span>
    <span style={{marginLeft: 'auto', color: '#8fc4dd'}}>{konu}</span>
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
    <AbsoluteFill style={{background: KOYU}}>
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
      <Sequence durationInFrames={video.sahneler[n - 1].bas}><Ust konu={video.konu} /></Sequence>
      <Audio src={staticFile(`uretim/${video.id}.wav`)} />
    </AbsoluteFill>
  );
};
