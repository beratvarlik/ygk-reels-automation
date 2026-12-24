#!/usr/bin/env bash
# Senaryo, ses ve konu durumundaki değişiklikleri repoya gönderir. Kullanım: bash araclar/kaydet.sh "mesaj"
set -euo pipefail
cd "$(dirname "$0")/.."
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add senaryolar konular.json
[ -d sesler ] && git add sesler
git diff --cached --quiet && exit 0
git commit -qm "$1"
git pull -q --rebase
git push -q
