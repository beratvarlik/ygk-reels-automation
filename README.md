# Kulüp Reels

ÇOMÜ Yazılım Geliştirme Kulübü için eğitici Reels üretir. Senaryo JSON olarak yazılır; seslendirme, altyazı, animasyon ve animasyon sesleri otomatik eklenir. Fon müziği kapalıdır (`araclar/seslendir.py` içinde `MUZIK`).

## Nasıl çalışır?
1. Her pazartesi ve perşembe sabahı sıradaki konu kendiliğinden hazırlanır. Elle başlatmak için: **Actions > Yeni video hazırla > Run workflow** (istersen konu numarası yaz). Onay bekleyen 4 video varsa zamanlanmış üretim atlanır.
2. Claude metni yazar, ikinci turda denetler. Gemini (Kore) seslendirir, video üretilir.
3. **Issues** bölümünde "Onay bekliyor" kaydı açılır. Videoyu izleyip yorum yaz:
   - `onay`: yayın sırasına girer
   - `düzelt: neyin değişeceği`: yeniden yazılır, yeni video aynı kayda gelir
   - `ret`: konu atlanır

Yalnızca repo sahibinin yorumları işlenir. Instagram'a yayınlama henüz bağlı değil.

## Secrets (Settings > Secrets and variables > Actions)
- `GEMINI_API_KEY`: seslendirme (aistudio.google.com/apikey)
- `CLAUDE_CODE_OAUTH_TOKEN`: metin yazımı (`claude setup-token`, bir yıl geçerli)

Repoyu devretmeden önce ikisini de sil; kişisel hesaplara bağlılar.

## Dosyalar
- `konular.json`: konu sırası ve durumları
- `senaryolar/`: video senaryoları, `sesler/`: seslendirmeler
- `araclar/yazar-talimati.md`: metin yazım kuralları ve sahne tipleri
- `araclar/dogrula.py`: senaryo denetimi
- `araclar/soyleyis.json`: yanlış okunan kelimelerin söylenişi
- `marka.json`: kulüp adı, logo, renkler, seslendiren ses (`ses`)
- `src/sahneler/`: animasyon sahneleri
- `lisanslar/LISANSLAR.md`: lisans notları

`Video üret` iş akışı, var olan bir senaryoyu yeniden üretmek içindir.
