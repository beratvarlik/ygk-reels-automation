"""Senaryo denetimi. Kullanım: python araclar/dogrula.py <senaryo-adı>
Hata varsa listeler ve 1 ile çıkar."""
import json, re, sys
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
CUMLE = re.compile(r"(?:[^.!?]|[.!?](?=\S))+[.!?]*")
hata = []


def H(yer, m):
    hata.append(f"{yer}: {m}")


def yazi(yer, d, alan, en_cok, zorunlu=True):
    v = d.get(alan)
    if v is None:
        if zorunlu:
            H(yer, f"'{alan}' eksik")
        return ""
    if not isinstance(v, str) or not v.strip():
        H(yer, f"'{alan}' dolu bir metin olmalı")
        return ""
    if len(v) > en_cok:
        H(yer, f"'{alan}' en çok {en_cok} karakter olabilir ({len(v)}): {v}")
    return v


def yazilar(yer, v, en_az, en_cok, uzunluk):
    if not isinstance(v, list) or not en_az <= len(v) <= en_cok:
        H(yer, f"{en_az}-{en_cok} öğeli bir liste olmalı")
        return []
    for m in v:
        if not isinstance(m, str) or not m or len(m) > uzunluk:
            H(yer, f"öğeler 1-{uzunluk} karakter olmalı: {m!r}")
    return v


def sayilar(yer, e, alan, ust, zorunlu=True):
    v = e.get(alan)
    if v is None:
        if zorunlu:
            H(yer, f"'{alan}' eksik")
        return
    if not isinstance(v, list) or not v or any(type(x) is not int or not 0 <= x < ust for x in v):
        H(yer, f"'{alan}' 0 ile {ust - 1} arası sayılardan oluşan dolu bir liste olmalı")


EYLEM = {
    "baslik": {"bas", "goster"}, "stack": {"push", "pop", "salla", "vurgu"}, "dizi": {"ekle", "cikar", "vurgu", "ele", "temizle"},
    "agac": {"goster", "vurgu", "temizle"}, "tablo": {"vurgu", "temizle", "sil", "ekle"}, "akis": {"mesaj", "goster", "vurgu", "temizle"},
    "karsilastir": {"goster", "vurgu", "temizle"}, "buyuk": {"degis"}, "kod": {"satir"}, "kapanis": set(),
}


def sahne_denetle(y, s):
    tip = s["tip"]
    es = [e for r in s["satirlar"] for e in r.get("eylemler", [])]
    for e in es:
        if e.get("tip") not in EYLEM[tip]:
            H(y, f"'{e.get('tip')}' eylemi bu sahnede yok; geçerli olanlar: {sorted(EYLEM[tip])}")
            return
        yazi(y, e, "baslik", 24, False)
        yazi(y, e, "alt", 36, False)
    if tip not in ("baslik", "kapanis"):
        yazi(y, s, "baslik", 24)
        yazi(y, s, "alt", 36, False)
    if tip == "baslik":
        yazi(y, s, "baslik", 48)
        if s.get("gorsel") not in (None, "geri-al"):
            H(y, "'gorsel' yalnızca 'geri-al' olabilir")
        if s.get("gorsel") is None:
            yazi(y, s, "ornek", 30)
            sonuc = yazi(y, s, "sonuc", 24, False)
            if bool(sonuc) != any(e["tip"] == "goster" for e in es):
                H(y, "'sonuc' ile 'goster' eylemi birlikte kullanılmalı")
    elif tip == "stack":
        n = 0
        for e in es:
            if e["tip"] == "push":
                yazi(y, e, "etiket", 12); n += 1
                if n > 3:
                    H(y, "stack'te aynı anda en çok 3 blok olabilir")
            if e["tip"] == "pop":
                n -= 1
                if n < 0:
                    H(y, "boş stack'ten pop yapılamaz")
            if e["tip"] == "salla" and type(e.get("hedef")) is not int:
                H(y, "'salla' için 'hedef' bir sayı olmalı")
            if e["tip"] == "vurgu":
                yazi(y, e, "baslik", 24)
    elif tip == "dizi":
        n = len(yazilar(y + " hucreler", s.get("hucreler"), 1, 8, 9))
        ust = 5 if s.get("bagli") else 8
        for e in es:
            if e["tip"] in ("ekle", "cikar") and e.get("yer") not in ("bas", "son"):
                H(y, "'yer' 'bas' ya da 'son' olmalı")
            if e["tip"] == "ekle":
                yazi(y, e, "etiket", 9); n += 1
            if e["tip"] == "cikar":
                n -= 1
            if not 0 <= n <= ust:
                H(y, f"hücre sayısı 0-{ust} arasında kalmalı")
            if e["tip"] in ("vurgu", "ele"):
                sayilar(y, e, "hedef", max(1, n)); yazi(y, e, "etiket", 20, False)
        if len(s.get("hucreler") or []) > ust:
            H(y, f"en çok {ust} hücre")
        if "uclar" in s:
            yazilar(y + " uclar", s["uclar"], 2, 2, 8)
    elif tip == "agac":
        ds = s.get("dugumler") or []
        ids = [d.get("id") for d in ds]
        if not 2 <= len(ds) <= 9 or len(set(ids)) != len(ids):
            H(y, "2-9 düğüm olmalı ve id'ler benzersiz olmalı")
        for i, d in enumerate(ds):
            yazi(y, d, "etiket", 9)
            if "ust" in d and d["ust"] not in ids[:i]:
                H(y, f"'{d.get('id')}' düğümünün üstü kendinden önce tanımlanmalı")
        if sum("ust" not in d for d in ds) != 1:
            H(y, "tam bir kök olmalı")
        if sum(d.get("id") not in [q.get("ust") for q in ds] for d in ds) > 4:
            H(y, "en çok 4 yaprak sığar")
        der = {}
        for d in ds:
            der[d.get("id")] = der.get(d.get("ust"), -1) + 1
        if der and max(der.values()) > 3:
            H(y, "en çok 4 seviye olabilir")
        for e in es:
            if e["tip"] != "temizle" and (not e.get("hedef") or set(e["hedef"]) - set(ids)):
                H(y, f"'hedef' düğüm id'lerinden oluşmalı: {e.get('hedef')}")
            yazi(y, e, "etiket", 28, False)
    elif tip == "tablo":
        ts = s.get("tablolar") or []
        if not 1 <= len(ts) <= 2:
            H(y, "1 veya 2 tablo olmalı"); return
        for i, t in enumerate(ts):
            n = len(yazilar(y + " sutunlar", t.get("sutunlar"), 1, 4, 14))
            ek = [e.get("degerler") for e in es if e["tip"] == "ekle" and e.get("tablo", 0) == i]
            veri = (t.get("veri") or []) + ek
            for h in veri:
                yazilar(y + " satır", h, n, n, 16)
            if not 1 <= len(veri) <= (6 if len(ts) == 1 else 3):
                H(y, "tek tabloda en çok 6, iki tabloda en çok 3'er satır olabilir")
            en = sum(max([5, len(t["sutunlar"][j])] + [len(h[j]) for h in veri if len(h) > j]) for j in range(n))
            if en > 32:
                H(y, f"tablo çok geniş: sütunların en uzun yazıları toplamı en çok 32 karakter olmalı ({en})")
            yazi(y, t, "ad", 24, len(ts) == 2)
            for e in es:
                if e["tip"] in ("vurgu", "sil") and e.get("tablo", 0) == i:
                    sayilar(y, e, "satir", len(veri), e["tip"] == "sil")
                    sayilar(y, e, "sutun", n, False)
                    if e["tip"] == "vurgu" and "satir" not in e and "sutun" not in e:
                        H(y, "vurguda 'satir' ve/veya 'sutun' olmalı")
        if any(e.get("tablo", 0) not in range(len(ts)) for e in es):
            H(y, "'tablo' numarası geçersiz")
    elif tip == "akis":
        ks = s.get("kutular") or []
        ids = [k.get("id") for k in ks]
        if not 2 <= len(ks) <= 4 or len(set(ids)) != len(ids):
            H(y, "2-4 kutu olmalı ve id'ler benzersiz olmalı")
        for k in ks:
            yazi(y, k, "etiket", 18); yazi(y, k, "alt", 28, False)
        for e in es:
            if e["tip"] == "mesaj":
                yazi(y, e, "etiket", 14)
                if e.get("kimden") not in ids or e.get("kime") not in ids or e.get("kimden") == e.get("kime"):
                    H(y, "'kimden' ve 'kime' iki farklı kutu id'si olmalı")
            elif e["tip"] != "temizle" and (not e.get("hedef") or set(e["hedef"]) - set(ids)):
                H(y, "'hedef' kutu id'lerinden oluşmalı")
    elif tip == "karsilastir":
        ts = s.get("taraflar") or []
        if len(ts) != 2:
            H(y, "tam 2 taraf olmalı"); return
        for t in ts:
            yazi(y, t, "baslik", 24)
            yazilar(y + " maddeler", t.get("maddeler"), 1, 3, 32)
        for e in es:
            if e["tip"] == "temizle":
                continue
            if e.get("taraf") not in (0, 1):
                H(y, "'taraf' 0 ya da 1 olmalı")
            elif e["tip"] == "goster" and e.get("madde") not in range(len(ts[e["taraf"]].get("maddeler") or [])):
                H(y, "'madde' numarası geçersiz")
    elif tip == "buyuk":
        for d in [s] + es:
            yazi(y, d, "metin", 24); yazi(y, d, "not", 60, False)
    elif tip == "kod":
        k = s.get("kod")
        if not isinstance(k, list) or not 1 <= len(k) <= 8 or any(not isinstance(q, str) or len(q) > 30 for q in k):
            H(y, "'kod' 1-8 satır, satırlar en çok 30 karakter olmalı"); return
        if not es:
            H(y, "en az bir 'satir' eylemi olmalı")
        for e in es:
            if e.get("no") not in range(1, len(k) + 1) or not k[e["no"] - 1].strip():
                H(y, f"'no' 1-{len(k)} arasında, boş olmayan bir satır olmalı")
            if "liste" in e:
                yazilar(y + " liste", e["liste"], 0, 4, 7)
                if not s.get("degisken"):
                    H(y, "'liste' için sahnede 'degisken' olmalı")
            yazi(y, e, "cikti", 26, False)
        if s.get("degisken") and len(k) > 7:
            H(y, "'degisken' varsa en çok 7 satır kod")
    elif tip == "kapanis":
        yazi(y, s, "soru", 46); yazi(y, s, "cagri", 20)


def main(kimlik):
    p = KOK / f"senaryolar/{kimlik}.json"
    try:
        sen = json.loads(p.read_text())
    except (OSError, json.JSONDecodeError) as h:
        sys.exit(f"Dosya okunamadı: {h}")
    if sen.get("id") != kimlik:
        H("dosya", f"'id' {kimlik} olmalı")
    ss = sen.get("sahneler") or []
    tipler = [s.get("tip") for s in ss]
    if not 4 <= len(ss) <= 7:
        H("dosya", "4-7 sahne olmalı")
    if not ss or tipler[0] != "baslik" or tipler[-1] != "kapanis" or tipler.count("baslik") != 1 or tipler.count("kapanis") != 1:
        H("dosya", "ilk sahne 'baslik', son sahne 'kapanis' olmalı; ikisi de bir kez geçmeli")
    if kimlik != "stack-nedir":
        a = yazi("dosya", sen, "aciklama", 700)
        if "#" in a:
            H("aciklama", "etiketleri 'etiketler' alanına yaz")
        for e in yazilar("etiketler", sen.get("etiketler"), 3, 8, 30):
            if not re.fullmatch(r"\w+", e):
                H("etiketler", f"yalnızca harf ve rakam, # işaretsiz: {e}")
    harf = cumle = 0
    soz = {**json.loads((KOK / "araclar/soyleyis.json").read_text()), **sen.get("soyleyis", {})}
    soz = {a.lower(): b for a, b in soz.items()}

    def okunus(k):                               # süre, yazılışa değil okunuşa bağlı
        k = k.strip(".,:;!?")
        kok, _, ek = k.partition("'")
        return soz.get(k.lower()) or (soz[kok.lower()] + ek if kok.lower() in soz else k)

    for i, s in enumerate(ss):
        y = f"sahne {i + 1} ({s.get('tip')})"
        if s.get("tip") not in EYLEM:
            H(y, f"bilinmeyen tip; geçerli olanlar: {list(EYLEM)}"); continue
        if not s.get("satirlar"):
            H(y, "'satirlar' boş"); continue
        for r in s["satirlar"]:
            m = yazi(y, r, "metin", 110)
            if re.search(r"[*_`#<>\[\]{}]", m):
                H(y, f"konuşma metninde işaret kullanma, okunuşu yaz: {m}")
            if m and m[-1] not in ".?!:":
                H(y, f"cümle noktalama ile bitmeli: {m}")
            harf += len(" ".join(map(okunus, m.split()))) + sum(m.count(c) for c in ".,:;!?"); cumle += len(CUMLE.findall(m))
            ks = [k.strip(".,:;!?") for k in m.split()]
            for e in r.get("eylemler", []):
                if "kelime" in e and e["kelime"] not in ks:
                    H(y, f"'{e['kelime']}' kelimesi bu satırda aynen geçmiyor: {m}")
        sira = []
        for r in s["satirlar"]:
            ks = [k.strip(".,:;!?") for k in r.get("metin", "").split()]
            yer = [ks.index(e["kelime"]) if e.get("kelime") in ks else 0 for e in r.get("eylemler", [])]
            if yer != sorted(yer):
                H(y, f"eylemler konuşma sırasıyla yazılmalı: {r.get('metin')}")
        try:
            sahne_denetle(y, s)
        except (TypeError, KeyError, AttributeError, IndexError) as h:
            H(y, f"alanların biçimi hatalı ({h!r})")
    sure = harf / 17.5 + 0.5 * cumle + 0.55 * len(ss) + 2.5
    if not 31 <= sure <= 43.5:
        H("süre", f"tahmini {sure:.0f} sn; 31-43 arası olmalı ({harf} karakter, {cumle} cümle). {'Kısalt' if sure > 43.5 else 'Uzat'}.")
    if hata:
        print("\n".join("HATA " + h for h in hata))
        sys.exit(1)
    print(f"Tamam: {len(ss)} sahne, {harf} karakter, tahmini {sure:.0f} sn")


main(sys.argv[1])
