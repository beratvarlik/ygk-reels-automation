#!/usr/bin/env bash
# Senaryo ve sesi repoya gönderir, konunun durumunu günceller. Aynı anda başka bir kayıt yapılsa da çalışır.
# Kullanım: bash araclar/kaydet.sh "mesaj" <id> <durum>
set -euo pipefail
cd "$(dirname "$0")/.."
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add senaryolar
[ -d sesler ] && git add sesler
git diff --cached --quiet || git commit -qm "$1"
for deneme in 1 2 3 4 5; do
  git checkout -q -- konular.json
  git fetch -q origin main
  git rebase -q origin/main
  taban="$(git rev-parse HEAD)"
  python3 araclar/sira.py durum "$2" "$3"          # durum her denemede güncel dosyaya yazılır
  git add konular.json
  git diff --cached --quiet || git commit -qm "Konu $3: $2"
  git push -q origin HEAD:main && exit 0
  git reset -q --hard "$taban"
  sleep $((deneme * 3))
done
echo "Değişiklikler repoya gönderilemedi"; exit 1
