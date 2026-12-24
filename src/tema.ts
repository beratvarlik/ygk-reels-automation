import marka from '../marka.json';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/700.css';

export {marka};
export const R = marka.renkler;
export const KOYU = '#131b42'; // zeminin bir ton koyusu
export const BASLIK = '"Bricolage Grotesque Variable", sans-serif';
export const MONO = '"JetBrains Mono", monospace';
// Reels arayüzü üstü, altı ve sağ kenarı kapatır: içerik bu aralıkta kalır
export const SOL = 90;
export const GEN = 860;

export type Kelime = {t: string; bas: number; son: number};
export type Eylem = {tip: string; kare: number; etiket?: string; baslik?: string; alt?: string; hedef?: number; no?: number; liste?: string[]; cikti?: string};
export type Sahne = {
  tip: 'baslik' | 'stack' | 'kod' | 'kapanis';
  bas: number; sure: number; satirlar: Kelime[][]; eylemler: Eylem[];
  baslik?: string; gorsel?: string; kod?: string[]; degisken?: string; soru?: string; cagri?: string;
};
export type Video = {id: string; konu: string; fps: number; kare: number; sahneler: Sahne[]};
