#!/usr/bin/env bash
# Kullanım: bash araclar/uret.sh stack-nedir Charon,Kore
set -euo pipefail
cd "$(dirname "$0")/.."
senaryo="$1"
[[ "$senaryo" =~ ^[a-z0-9-]+$ ]] || { echo "Geçersiz senaryo adı"; exit 1; }
mkdir -p cikti
IFS=',' read -ra liste <<< "$2"
for ses in "${liste[@]}"; do
  ses="${ses// /}"
  [[ "$ses" =~ ^[A-Za-z]+$ ]] || { echo "Geçersiz ses adı"; exit 1; }
  python araclar/seslendir.py "$senaryo" --ses "$ses"
  npx remotion render src/index.ts Reel "cikti/$senaryo-$ses.mp4" --props="{\"id\":\"$senaryo\"}" --log=error
  echo "Hazır: cikti/$senaryo-$ses.mp4"
  [[ ${#liste[@]} -gt 1 ]] && sleep 20   # ücretsiz kotanın dakika sınırı
done
exit 0
