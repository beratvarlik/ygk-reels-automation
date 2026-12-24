# Kulüp Reels

ÇOMÜ Yazılım Geliştirme Kulübü için eğitici Reels üretir. Senaryo JSON olarak yazılır; seslendirme, altyazı, animasyon ve animasyon sesleri otomatik eklenir. Fon müziği kapalıdır (`araclar/seslendir.py` içinde `MUZIK`).

## Kurulum (bir kez)
1. https://aistudio.google.com/apikey adresinden ücretsiz bir Gemini API anahtarı al.
2. GitHub'da bu reponun **Settings > Secrets and variables > Actions** sayfasında `GEMINI_API_KEY` adıyla kaydet. Anahtarı koda veya sohbete yazma.

## Video üretme
**Actions > Video üret > Run workflow**. Birden çok ses yazarsan her biri için ayrı video çıkar. Bitince videolar çalışmanın sayfasındaki **Artifacts** bölümünden iner.

Beğenilen ses `araclar/seslendir.py` içindeki `SES` değerine yazılır.

## Dosyalar
- `senaryolar/`: video senaryoları
- `marka.json`: kulüp adı, logo, renkler
- `src/sahneler/`: başlık, stack, kod ve kapanış sahneleri
- `araclar/soyleyis.json`: yanlış okunan kelimelerin söylenişi
- `lisanslar/LISANSLAR.md`: lisans notları

Instagram'a yayınlama henüz bağlı değil.
