"""Gemini TTS: bütün senaryoyu tek istekle okutur ve sesi cümlelere böler.
Anahtar GEMINI_API_KEY ortam değişkeninden okunur; dosyaya ya da günlüğe yazılmaz."""
import base64, hashlib, io, json, os, sys, time, urllib.error, urllib.request, wave
from pathlib import Path
import numpy as np

MODEL = "gemini-3.8-flash-tts"
ADRES = os.environ.get("GEMINI_ADRES", "https://generativelanguage.googleapis.com/v1beta")
USLUP = ("İstanbul Türkçesiyle konuşan, samimi ve enerjik genç bir anlatıcı. Kısa bir eğitim videosu seslendiriyor: "
         "akıcı, net ve doğal; reklam spikeri gibi değil. İngilizce yazılım terimlerini İngilizce okunuşuyla söyler.")
ONBELLEK = Path(__file__).resolve().parent.parent / "sesler"


def _wav_oku(veri):
    if veri[:4] != b"RIFF":                      # başlıksız ham PCM
        return np.frombuffer(veri, "<i2").astype(np.float32) / 32768, 24000
    with wave.open(io.BytesIO(veri)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768, w.getframerate()


def _iste(metin, ses):
    govde = {"contents": [{"role": "user", "parts": [{"text": metin, "speech_metadata": {"style": USLUP}}]}],
             "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"voice": ses}}}}
    anahtar = os.environ.get("GEMINI_API_KEY")
    if not anahtar:
        sys.exit("GEMINI_API_KEY tanımlı değil. GitHub'da Settings > Secrets and variables > Actions altına ekleyin.")
    for deneme in range(4):
        istek = urllib.request.Request(f"{ADRES}/models/{MODEL}:generateContent", json.dumps(govde).encode(),
                                       {"Content-Type": "application/json", "x-goog-api-key": anahtar})
        try:
            with urllib.request.urlopen(istek, timeout=180) as c:
                y = json.load(c)
            return base64.b64decode(y["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        except urllib.error.HTTPError as h:
            mesaj = h.read().decode(errors="replace")[:600]
            if h.code not in (429, 500, 502, 503, 504) or deneme == 3:
                sys.exit(f"Gemini hatası {h.code}: {mesaj}")
        except (KeyError, IndexError, urllib.error.URLError, TimeoutError) as h:
            if deneme == 3:
                sys.exit(f"Gemini'den ses alınamadı: {h!r}")
        bekle = 30 * (deneme + 1)
        print(f"Gemini yanıt vermedi, {bekle} sn sonra yeniden denenecek", flush=True)
        time.sleep(bekle)


def _duraklar(x, sr, en_az=0.14):
    p = int(0.01 * sr)
    tepe = np.abs(x[:len(x) // p * p]).reshape(-1, p).max(1)
    sessiz = tepe < max(0.008, 0.03 * np.percentile(tepe, 95))
    cik, i = [], 0
    while i < len(sessiz):
        j = i
        while j < len(sessiz) and sessiz[j]:
            j += 1
        if (j - i) * 0.01 >= 0.05:
            # nefes ve tıkırtı duraksamayı bölmesin: arada çok kısa ses varsa birleştir
            if cik and i * 0.01 - cik[-1][1] <= 0.12:
                cik[-1] = (cik[-1][0], j * 0.01)
            else:
                cik.append((i * 0.01, j * 0.01))
        i = max(j, i + 1)
    return [(a, b) for a, b in cik if b - a >= en_az]


def _bol(x, sr, cumleler):
    """n cümle için en uygun n-1 durağı seçer: süreler harf sayısıyla uyuşmalı, uzun duraklar yeğlenir."""
    d = _duraklar(x, sr)
    son = len(x) / sr
    bas = d.pop(0)[1] if d and d[0][0] == 0 else 0.0
    if d and d[-1][1] >= son - 0.03:
        son = d.pop()[0]
    n = len(cumleler)
    if len(d) < n - 1:
        raise ValueError(f"{n} cümle için yalnızca {len(d)} durak bulundu")
    w = np.array([len(c) + 4 for c in cumleler], float)
    hiz = (son - bas - sum(b - a for a, b in d)) / w.sum()
    dug = [(None, bas)] + d + [(son, None)]
    m = len(dug)
    en = np.full((n + 1, m), np.inf); geri = np.zeros((n + 1, m), int)
    en[0, 0] = 0
    for k in range(1, n + 1):
        for j in range(k, m):
            if (k == n) != (j == m - 1):
                continue
            for i in range(k - 1, j):
                if np.isfinite(en[k - 1, i]):
                    ic = sum(b - a for a, b in d[i:j - 1])           # cümle içi duraklar süreye sayılmaz
                    sapma = np.log(max(0.05, dug[j][0] - dug[i][1] - ic) / (w[k - 1] * hiz))
                    odul = min(1.0, dug[j][1] - dug[j][0]) if j < m - 1 else 0
                    m_ = en[k - 1, i] + sapma ** 2 * 8 - odul
                    if m_ < en[k, j]:
                        en[k, j], geri[k, j] = m_, i
    j, sinir = m - 1, []
    for k in range(n, 0, -1):
        i = geri[k, j]
        sinir.append((dug[i][1], dug[j][0]))
        j = i
    sinir.reverse()
    for (a, b), c, ww in zip(sinir, cumleler, w):
        if not 0.6 < (b - a) / (ww * hiz) < 1.65:
            raise ValueError(f"cümle süresi beklenenden çok farklı: {c}")
    return [x[max(0, int((a - 0.06) * sr)):int((b + 0.12) * sr)] for a, b in sinir]


def seslendir(cumleler, ses):
    """Cümle listesini alır, (parçalar, örnekleme hızı) döndürür. Aynı metin için API yeniden çağrılmaz."""
    metin = " <short pause> ".join(cumleler)
    imza = hashlib.sha1(json.dumps([MODEL, ses, USLUP, metin]).encode()).hexdigest()[:12]
    for deneme in range(2):
        dosya = ONBELLEK / f"{ses}-{imza}.wav"
        if not dosya.exists():
            x, sr = _wav_oku(_iste(metin, ses))
            ONBELLEK.mkdir(exist_ok=True)
            with wave.open(str(dosya), "wb") as w:
                w.setparams((1, 2, sr, 0, "NONE", ""))
                w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
        x, sr = _wav_oku(dosya.read_bytes())
        x = x / max(1e-6, np.abs(x).max()) * 0.9
        try:
            return _bol(x, sr, cumleler), sr
        except ValueError as h:
            dosya.unlink()                       # bozuk okuma: bir kez daha üret
            print(f"Ses bölünemedi ({h})", flush=True)
            time.sleep(21)
    sys.exit("Ses iki denemede de cümlelere bölünemedi; senaryoyu veya sesi değiştirin.")
