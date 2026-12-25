#!/usr/bin/env bash
# Senaryodan videoyu üretir, senaryo ile sesi repoya kaydeder, videoyu "onizleme" sürümüne yükler.
# Video bağlantısını $GITHUB_ENV içine VIDEO olarak yazar. Kullanım: bash araclar/hazirla.sh <id>
set -euo pipefail
cd "$(dirname "$0")/.."
id="$1"
ses="$(python3 -c 'import json; print(json.load(open("marka.json"))["ses"])')"
bash araclar/uret.sh "$id" "$ses"
python3 araclar/sira.py durum "$id" incelemede
bash araclar/kaydet.sh "Senaryo: $id"
gh release view onizleme >/dev/null 2>&1 || gh release create onizleme --prerelease --title "Önizleme videoları" --notes "Onay bekleyen ve onaylanan videolar. Otomatik eklenir."
ad="$id-$GITHUB_RUN_NUMBER.mp4"
cp "cikti/$id-$ses.mp4" "cikti/$ad"
gh release upload onizleme "cikti/$ad" --clobber
echo "VIDEO=https://github.com/$GITHUB_REPOSITORY/releases/download/onizleme/$ad" >> "$GITHUB_ENV"
