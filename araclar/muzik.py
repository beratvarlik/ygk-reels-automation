"""Kulübün kendi arka plan müziği ve efektleri. Tamamı burada sentezlenir; dış kayıt veya örnek kullanılmaz."""
import numpy as np

SR = 44100


def _hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def _ekle(hedef, ses, t, kazanc=1.0):
    i = int(t * SR)
    n = min(len(ses), len(hedef) - i)
    if n > 0:
        hedef[i:i + n] += ses[:n] * kazanc


def _tel(midi, sure=1.6):
    t = np.arange(int(sure * SR)) / SR
    f = _hz(midi)
    s = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.6 + 1.9 * k)) / k ** 1.5 for k in range(1, 6))
    return s * np.minimum(1, t / 0.006)


def _ped(notalar, sure):
    t = np.arange(int(sure * SR)) / SR
    s = np.zeros_like(t)
    for m in notalar:
        for d in (-0.06, 0.06):
            f = _hz(m + d)
            s += np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return s * np.minimum(1, t / 0.5) * np.minimum(1, (sure - t) / 0.5) / len(notalar)


def _davul():
    t = np.arange(int(0.28 * SR)) / SR
    return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 13)


def _hihat(rng):
    t = np.arange(int(0.05 * SR)) / SR
    return np.diff(rng.standard_normal(len(t) + 1)) * np.exp(-t * 95)


def muzik(sure, bpm=92, tohum=7):
    rng = np.random.default_rng(tohum)
    vurus = 60 / bpm
    y = np.zeros(int((sure + 3) * SR))
    akorlar = [(57, 60, 64, 67), (53, 57, 60, 64), (48, 55, 60, 64), (55, 59, 62, 69)]
    desen = [0, 2, 1, 3, 2, 1, 3, 2]
    olcu, k = 4 * vurus, 0
    while k * olcu < sure:
        a, t0 = akorlar[k % 4], k * olcu
        _ekle(y, _ped(a, olcu + 0.5), t0, 0.16)
        _ekle(y, _ped((a[0] - 12,), olcu), t0, 0.16)
        for i, d in enumerate(desen):
            if (k + i) % 5 != 4:
                _ekle(y, _tel(a[d] + 12), t0 + i * vurus / 2, 0.13 + 0.04 * (i % 4 == 0))
        for b in (0, 2.5):
            _ekle(y, _davul(), t0 + b * vurus, 0.42)
        for i in range(8):
            _ekle(y, _hihat(rng), t0 + i * vurus / 2, 0.03 if i % 2 else 0.016)
        k += 1
    y = y[:int(sure * SR)]
    son = int(1.6 * SR)
    y[-son:] *= np.linspace(1, 0, son) ** 1.5
    return y / np.abs(y).max()


def efekt(ad):
    """push: tok bir oturma sesi, pop: yukarı kayan ses, bas: tuş, salla: kısa tıkırtı."""
    rng = np.random.default_rng(3)
    if ad == "push":
        t = np.arange(int(0.22 * SR)) / SR
        return (np.sin(2 * np.pi * (95 * t + 5 * (1 - np.exp(-t * 40)))) + 0.12 * rng.standard_normal(len(t)) * np.exp(-t * 90)) * np.exp(-t * 20)
    if ad == "pop":
        t = np.arange(int(0.2 * SR)) / SR
        return np.sin(2 * np.pi * (320 * t + 1500 * t * t)) * np.exp(-t * 15) * np.minimum(1, t / 0.006) * 0.55
    if ad == "bas":
        t = np.arange(int(0.07 * SR)) / SR
        return (0.5 * rng.standard_normal(len(t)) * np.exp(-t * 130) + np.sin(2 * np.pi * 170 * t) * np.exp(-t * 60))
    if ad == "salla":
        y = np.zeros(int(0.3 * SR))
        for i in range(3):
            _ekle(y, efekt("bas"), i * 0.085, 0.7)
        return y
    return None
