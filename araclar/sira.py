"""Konu sırası. Kullanım:
  python araclar/sira.py sec [no]          -> sıradaki (ya da verilen) konunun kimliği
  python araclar/sira.py baslik <id>       -> konu başlığı
  python araclar/sira.py durum <id> <durum>
  python araclar/sira.py kalan             -> bekleyen konu sayısı
  python araclar/sira.py kontrol <olay>    -> zamanlanmış üretim yapılsın mı
Durumlar: bekliyor, incelemede, onayli, reddedildi, yayinda"""
import json, sys
from pathlib import Path

DOSYA = Path(__file__).resolve().parent.parent / "konular.json"
DURUMLAR = ("bekliyor", "incelemede", "onayli", "reddedildi", "yayinda")
EN_COK_ONAY_BEKLEYEN = 4   # bu kadar video onay bekliyorsa zamanlanmış üretim durur
konular = json.loads(DOSYA.read_text())


def bul(k):
    return next((x for x in konular if x["id"] == k), None) or sys.exit(f"Konu bulunamadı: {k}")


komut, *a = sys.argv[1:]
if komut == "sec":
    if a and a[0]:
        x = next((x for x in konular if str(x["no"]) == a[0]), None) or sys.exit(f"{a[0]} numaralı konu yok")
        if x["durum"] in ("onayli", "yayinda"):
            sys.exit(f"{a[0]} numaralı konu zaten {x['durum']}")
    else:
        x = next((x for x in konular if x["durum"] == "bekliyor"), None) or sys.exit("Bekleyen konu kalmadı")
    print(x["id"])
elif komut == "baslik":
    print(bul(a[0])["baslik"])
elif komut == "durum":
    if a[1] not in DURUMLAR:
        sys.exit(f"Geçersiz durum: {a[1]}")
    bul(a[0])["durum"] = a[1]
    DOSYA.write_text("[\n" + ",\n".join("  " + json.dumps(x, ensure_ascii=False) for x in konular) + "\n]\n")
elif komut in ("kalan", "kontrol"):
    kalan = sum(x["durum"] == "bekliyor" for x in konular)
    if komut == "kalan":
        print(kalan)
    else:
        dolu = sum(x["durum"] == "incelemede" for x in konular) >= EN_COK_ONAY_BEKLEYEN
        uret = a[0] != "schedule" or (kalan > 0 and not dolu)
        print(f"uret={'evet' if uret else 'hayir'}\nkalan={kalan}")
        if not uret:
            print("Üretim atlandı: " + ("onay bekleyen video çok" if dolu else "konu kalmadı"), file=sys.stderr)
else:
    sys.exit(__doc__)
