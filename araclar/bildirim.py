"""İnceleme kaydının metnini yazar. Kullanım: python araclar/bildirim.py <id> <video bağlantısı>"""
import json, os, sys
from pathlib import Path

s = json.loads((Path(__file__).resolve().parent.parent / f"senaryolar/{sys.argv[1]}.json").read_text())
print(f"@{os.environ['GITHUB_REPOSITORY_OWNER']} yeni video hazır.\n")
print(f"### [Videoyu indir ve izle]({sys.argv[2]})\n")
print("**Ne yapmak istiyorsun?** Bu kayda yorum olarak yaz:\n")
print("- `onay`: video yayın sırasına girer")
print("- `düzelt: neyin değişeceği`: metin yeniden yazılır, yeni video buraya gelir")
print("- `ret`: bu konu atlanır\n")
print("<details><summary>Anlatım metni</summary>\n")
for sh in s["sahneler"]:
    print("> " + " ".join(r["metin"] for r in sh["satirlar"]) + "\n>")
print("\n</details>\n\n<details><summary>Instagram açıklaması</summary>\n")
print("> " + s["aciklama"].replace("\n", "\n> ") + "\n>\n> " + " ".join("\\#" + e for e in s["etiketler"]))
print("\n</details>")
