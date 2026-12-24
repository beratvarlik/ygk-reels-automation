"""İnceleme kaydına yazılan yorumu okur; işlemi ve konu kimliğini sonraki adımlara aktarır."""
import os, re, sys
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
yorum = os.environ["YORUM"].strip()
ilk = yorum.replace("I", "ı").replace("İ", "i").lower()
if re.fullmatch(r"onay(la|landı|lıyorum)?[.!]*", ilk):
    islem = "onay"
elif re.fullmatch(r"(ret|red|reddet)[.!]*", ilk):
    islem = "ret"
elif m := re.match(r"d[uü]zelt\s*:?\s*(\S.*)", yorum, re.I | re.S):
    islem = "duzelt"
    Path("/tmp/duzeltme.txt").write_text(m[1][:1500])
else:
    islem = "yok"
k = re.findall(r"<!-- konu:([a-z0-9-]+) -->", os.environ["GOVDE"])
if islem != "yok" and (not k or not (KOK / f"senaryolar/{k[-1]}.json").exists()):
    sys.exit("Kayıttaki konu bulunamadı")
with open(os.environ["GITHUB_OUTPUT"], "a") as f:
    f.write(f"islem={islem}\n")
if islem != "yok":
    with open(os.environ["GITHUB_ENV"], "a") as f:
        f.write(f"ID={k[-1]}\n")
print("İşlem:", islem)
