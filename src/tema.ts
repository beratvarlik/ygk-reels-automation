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
// Her sahnenin eylemleri farklıdır; alanlar araclar/dogrula.py ve araclar/yazar-talimati.md içinde tanımlı.
export type Eylem = {tip: string; kare: number; [alan: string]: any};
export type Sahne = {tip: string; bas: number; sure: number; satirlar: Kelime[][]; eylemler: Eylem[]; [alan: string]: any};
export type Video = {id: string; konu: string; fps: number; kare: number; sahneler: Sahne[]};

export const DOLGU = [R.orta, '#4688b2', R.vurgu];
export const SOLUK = '#8fc4dd';
/** Yazıyı verilen genişliğe sığdıran punto (oran: yazı tipinin ortalama harf eni / punto). */
export const sigdir = (metin: string, en: number, enBuyuk: number, oran = 0.6) => Math.min(enBuyuk, en / Math.max(1, metin.length * oran));
