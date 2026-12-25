"""Senaryo JSON'undan seslendirme, zamanlama ve ses karışımı üretir.
Kullanım: python araclar/seslendir.py stack-nedir --ses Kore"""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from gemini_ses import seslendir
from muzik import SR, muzik, efekt

KOK = Path(__file__).resolve().parent.parent
FPS = 30
MUZIK = 0            # fon müziği seviyesi: 0 kapalı, 0.15 hafif
SES = json.loads((KOK / "marka.json").read_text())["ses"]   # Gemini ses adı; --ses ile değiştirilebilir
BAS, SON = 0.40, 0.65     # sahne başı / sonu boşluk (sn)
ARA = 0.50           # cümleler arası duraksama (sn)
VIRGUL = 0.14        # virgüllerdeki duraksamaya eklenen süre (sn)
TEMPO = 0.95         # konuşma hızı: 1 özgün, küçüldükçe yavaşlar
KAPANIS = 1.5        # son sahnede fazladan bekleme
EFEKT_GECIKME = {"push": 0.23}   # blok yere değdiğinde duyulsun
EFEKT = {"ekle": "push", "cikar": "pop", "mesaj": "pop", "goster": "bas", "degis": "bas", "sil": "salla", "ele": "bas"}   # eylem -> ses

SOZLUK = json.loads((KOK / "araclar/soyleyis.json").read_text())


CUMLE = re.compile(r"(?:[^.!?]|[.!?](?=\S))+[.!?]*")   # 0.1 gibi sayıların noktası cümle bitirmez


class Konusmaci:
    """Senaryonun bütün cümlelerini tek seferde okutur, sonra sırayla verir."""

    def __init__(self, ses, metinler):
        cumleler = [" ".join(map(soyle, c.split())) for m in metinler for c in CUMLE.findall(m)]
        parcalar, self.sr = seslendir(cumleler, ses)
        self.sira = iter(parcalar)

    def oku(self):
        return next(self.sira)


def kucult(s):
    return s.replace("I", "ı").replace("İ", "i").lower() if re.search("[ıİğşçöüÇĞŞÖÜ]", s) else s.lower()


def soyle(kelime):
    m = re.match(r"^(\W*)(.*?)([.,:;!?]*)$", kelime)
    tam = kucult(m[2])
    if tam in SOZLUK:
        return m[1] + SOZLUK[tam] + m[3]
    kok, _, ek = m[2].partition("'")   # stack'te -> stek + te
    return m[1] + (SOZLUK[kucult(kok)] + ek if kucult(kok) in SOZLUK else m[2]) + m[3]


def kirp(x, sr, esik=0.006, pay=0.03):
    dolu = np.flatnonzero(np.abs(x) > esik)
    if not len(dolu):
        return x
    return x[max(0, dolu[0] - int(pay * sr)):dolu[-1] + int(pay * 2 * sr)]


def duraklar(x, sr, en_az=0.11):
    """Cümle içindeki sessizliklerin (başlangıç, bitiş) saniyeleri."""
    p = int(0.01 * sr)
    sessiz = np.abs(x[:len(x) // p * p]).reshape(-1, p).max(1) < 0.025
    cik, i = [], 0
    while i < len(sessiz):
        j = i
        while j < len(sessiz) and sessiz[j]:
            j += 1
        if (j - i) * 0.01 >= en_az and i > 8 and j < len(sessiz) - 8:
            cik.append((i * 0.01, j * 0.01))
        i = max(j, i + 1)
    return cik


def yavaslat(x, sr):
    """Ses perdesini değiştirmeden konuşmayı TEMPO oranında yavaşlatır."""
    if TEMPO == 1:
        return x
    c = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={TEMPO}", "-f", "f32le", "-"],
                       input=x.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True)
    return np.frombuffer(c.stdout, "<f4")


def dagit(ks, bas, son):
    w = [len(re.sub(r"\W", "", soyle(k))) + 1 for k in ks]
    t, cik = bas, []
    for k, a in zip(ks, w):
        s = t + (son - bas) * a / sum(w)
        cik.append({"t": k, "bas": t, "son": s})
        t = s
    return cik


def satir_seslendir(ses, metin):
    """Satırı cümle cümle seslendirir; kelime zamanlarını virgül duraklarına oturtup harf sayısına göre dağıtır."""
    parca, kelimeler, t = [], [], 0.0
    cumleler = CUMLE.findall(metin)
    for ci, c in enumerate(cumleler):
        ks = c.split()
        x = kirp(yavaslat(ses.oku(), ses.sr), ses.sr)
        obek = [[]]
        for i, k in enumerate(ks):
            obek[-1].append(k)
            if k[-1] in ",:;" and i < len(ks) - 1:
                obek.append([])
        d = sorted(sorted(duraklar(x, ses.sr), key=lambda a: a[0] - a[1])[:len(obek) - 1])
        for i, (d0, d1) in enumerate(d):          # her duraksamayı ortasından uzat
            d0, d1 = d0 + i * VIRGUL, d1 + i * VIRGUL
            x = np.insert(x, int((d0 + d1) / 2 * ses.sr), np.zeros(int(VIRGUL * ses.sr)))
            d[i] = (d0, d1 + VIRGUL)
        sure = len(x) / ses.sr
        if len(d) == len(obek) - 1:
            sinir = [0.0] + [v for a in d for v in a] + [sure]
            for i, o in enumerate(obek):
                kelimeler += dagit(o, t + sinir[2 * i], t + sinir[2 * i + 1])
        else:
            kelimeler += dagit(ks, t, t + sure)
        parca.append(x)
        t += sure
        if ci < len(cumleler) - 1:
            parca.append(np.zeros(int(ARA * ses.sr)))
            t += ARA
    return np.concatenate(parca), kelimeler, t


def main(kimlik, no=SES):
    sen = json.loads((KOK / f"senaryolar/{kimlik}.json").read_text())
    SOZLUK.update({kucult(a): b for a, b in sen.get("soyleyis", {}).items()})
    ses = Konusmaci(no, [r["metin"] for sh in sen["sahneler"] for r in sh["satirlar"]])
    sr = ses.sr
    t, konusma, efektler, sahneler = 0.0, [], [], []
    for si, sahne in enumerate(sen["sahneler"]):
        bas = t
        t += 0.12 if si == 0 else BAS
        satirlar, eylemler = [], []
        for satir in sahne["satirlar"]:
            x, ks, sure = satir_seslendir(ses, satir["metin"])
            konusma.append((t, x))
            for e in satir.get("eylemler", []):
                an = t
                if "kelime" in e:
                    bul = [k for k in ks if k["t"].strip(".,:;!?") == e["kelime"]]
                    if not bul:
                        sys.exit(f"'{e['kelime']}' kelimesi satırda yok: {satir['metin']}")
                    an = t + bul[0]["bas"]
                kare = round((an - bas) * FPS)
                eylemler.append({**{k: v for k, v in e.items() if k != "kelime"}, "kare": kare})
                ad = EFEKT.get(e["tip"], e["tip"])
                efektler.append((an + EFEKT_GECIKME.get(ad, 0), ad))
            satirlar.append([{"t": k["t"], "bas": round((t - bas + k["bas"]) * FPS), "son": round((t - bas + k["son"]) * FPS)} for k in ks])
            t += sure + ARA
        t += SON - ARA + (KAPANIS if si == len(sen["sahneler"]) - 1 else 0)
        kare0, kare1 = round(bas * FPS), round(t * FPS)
        t = kare1 / FPS
        sahneler.append({**{k: v for k, v in sahne.items() if k != "satirlar"}, "bas": kare0, "sure": kare1 - kare0, "satirlar": satirlar, "eylemler": eylemler})

    n = int(t * SR)
    ko = np.zeros(n + SR)
    for t0, x in konusma:
        y = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
        i = int(t0 * SR)
        ko[i:i + len(y)] += y
    ko = ko[:n]
    # konuşurken müziği kıs
    zarf = np.convolve(np.abs(ko[::100]), np.ones(180) / 180, "same")
    kis = np.interp(np.arange(n), np.arange(len(zarf)) * 100, 1 - 0.5 * np.minimum(1, zarf / 0.04))
    kar = ko * 0.8 + (muzik(t) * MUZIK * kis if MUZIK else 0)
    for t0, ad in efektler:
        e = efekt(ad)
        if e is not None:
            i = int(t0 * SR); m = min(len(e), n - i)
            kar[i:i + m] += e[:m] * 0.22
    kar /= max(1, np.abs(kar).max() / 0.95)
    cik = KOK / "public/uretim"
    cik.mkdir(parents=True, exist_ok=True)
    ham = cik / f"{kimlik}.ham.wav"
    with wave.open(str(ham), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((kar * 32767).astype("<i2").tobytes())
    # telefonda duyulur seviye: -14 LUFS, tepe -1.5 dB
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", ham, "-af", "acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", cik / f"{kimlik}.wav"], check=True)
    ham.unlink()
    (cik / f"{kimlik}.json").write_text(json.dumps({"id": kimlik, "konu": sen["konu"], "fps": FPS, "kare": round(t * FPS), "sahneler": sahneler}, ensure_ascii=False, indent=1))
    print(f"{kimlik}: {t:.1f} sn")
    for s in sahneler:
        print(f"  {s['tip']:8} {s['sure']/FPS:.1f} sn", [(e['tip'], e['kare']) for e in s["eylemler"]])


main(sys.argv[1], sys.argv[sys.argv.index("--ses") + 1] if "--ses" in sys.argv else SES)
