#!/usr/bin/env bash
# Senaryoyu Claude'a yazdırır, ikinci ve bağımsız bir turda denetletir.
# Kullanım: bash araclar/yaz.sh <id>   (DUZELTME ortam değişkeni varsa mevcut senaryoyu ona göre düzeltir)
set -euo pipefail
cd "$(dirname "$0")/.."
id="$1"
baslik="$(python3 araclar/sira.py baslik "$id")"
dosya="senaryolar/$id.json"
claude_calistir() {
  claude -p --model sonnet --max-turns 40 --permission-mode acceptEdits \
    --allowedTools "Read,Write,Edit,Bash(python araclar/dogrula.py:*)" \
    --disallowedTools "WebFetch,WebSearch" <<< "$1"
}
if [ -n "${DUZELTME:-}" ]; then
  claude_calistir "araclar/yazar-talimati.md dosyasını oku. Konusu \"$baslik\" olan $dosya senaryosunu, kulüp başkanının şu isteğine göre düzelt; istenmeyen yerleri değiştirme: \"$DUZELTME\". Yalnızca $dosya dosyasını değiştir. Sonra python araclar/dogrula.py $id komutu Tamam diyene kadar düzelt."
else
  claude_calistir "araclar/yazar-talimati.md ve senaryolar/stack-nedir.json dosyalarını oku. \"$baslik\" konusu için $dosya senaryosunu yaz (id: $id). Yalnızca bu dosyayı oluştur. Sonra python araclar/dogrula.py $id komutu Tamam diyene kadar düzelt."
fi
claude_calistir "Titiz bir yazılım eğitmeni ve Türkçe editörüsün. araclar/yazar-talimati.md dosyasını, sonra $dosya senaryosunu oku. Senaryoyu sen yazmadın; yanlışını arıyorsun. Kontrol et: 1) her teknik bilgi doğru mu, 2) kodu adım adım zihninde çalıştır: söz dizimi ve gösterilen çıktı birebir doğru mu, 3) her eylem o an söylenen cümleyle uyuşuyor mu, dizilerdeki sıra numaraları o anki dizilime göre doğru mu, 4) Türkçe doğal ve hatasız mı, 5) konuyu ilk kez duyan bir mühendislik öğrencisi anlar mı, 6) talimattaki kavramsal derinlik var mı: tanım, çalışma mantığı, sınır ya da maliyet, gerçek kullanım ve açıklanmış terimler. Bulduğun sorunları $dosya içinde düzelt, sorun yoksa dokunma. Başka dosyayı değiştirme. Sonunda python araclar/dogrula.py $id komutu Tamam demeli."
python3 araclar/dogrula.py "$id"
