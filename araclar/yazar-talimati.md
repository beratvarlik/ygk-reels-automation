# Reels senaryosu yazma kuralları

ÇOMÜ Yazılım Geliştirme Kulübü'nün Instagram hesabı için 45-60 saniyelik, Türkçe, sesli ve animasyonlu eğitim videoları hazırlıyoruz. İzleyen, bilgisayar veya yazılım mühendisliği okuyan bir üniversite öğrencisi: konuyu ilk kez duyuyor olabilir ama gerçek terimleri ve işin mantığını öğrenmek istiyor. Çıktı `senaryolar/<id>.json` dosyasıdır; videoyu sistem bundan üretir.

## Anlatım
- İlk iki saniyede merak uyandıran, günlük hayattan bir soru ya da şaşırtıcı bir örnek ver. "Bu videoda", "merhaba arkadaşlar" gibi girişler yok.
- Tek bir fikir anlat. Tek bir örneği baştan sona sürdür; her sahnede yeni örnek açma.
- Terimi önce örnekle göster, sonra adını söyle.
- Kavramsal derinlik ver. Her videoda şunlar bulunsun: kavramın kısa ve doğru tanımı, arkada nasıl çalıştığı, neden böyle olduğu, bir sınırı ya da maliyeti (karmaşıklık, bellek, hata durumu) ve gerçek bir kullanım yeri.
- Alanın gerçek terimlerini kullan: video başına 4-6 terim. İlk geçtiği cümlede ne olduğunu açıkla; yaygınsa İngilizcesini de söyle ("çağrı yığını, yani call stack"). Açıklamadığın terimi kullanma, terimleri art arda sıralama.
- Kısa, konuşur gibi cümleler. "Sen" diye seslen. Bir cümlede bir bilgi.
- Abartma, klişe kullanma: "devrim", "sihirli", "işte bu kadar", "X değil, Y" kalıbı yok. Emoji yok.
- Her bilgi doğru olmalı. Basitleştirebilirsin ama yanlışlaştırma. Emin olmadığın sayı, tarih, isim yazma. Kod gerçekten çalışmalı ve gösterilen çıktı birebir doğru olmalı.
- Güvenlik konularında yalnızca korunmayı anlat; saldırıyı uygulanabilir ayrıntıyla verme. Gerçek kişi, şirket ya da öğrenci hedef alma.
- Toplam 600-740 karakter konuşma, 12-17 cümle, 6-7 sahne. Bu yaklaşık 55 saniye eder; 60 saniyeyi geçme. Süre okunuşa göre hesaplanır: "0.1" üç karakter değil, "sıfır nokta bir" sayılır.

## Konuşma metni ve ses
- `metin` hem okunur hem altyazı olur. Sembol yazma; "eşittir", "artı" gibi yazıyla yaz.
- Yazıldığı gibi okunmayan kısaltma ve sayılar için dosyanın en üstüne `soyleyis` ekle: `{"0.1": "sıfır nokta bir", "SQL": "es kü el"}`. Altyazıda yazılan, seste söyleyiş kullanılır. Ek alan kelimeler (SQL'de) kendiliğinden çözülür.
- Bir satır en çok 110 karakter ve tercihen bir cümle.

## Animasyon
Her satır `{"metin": "...", "eylemler": [...]}` biçimindedir. Eylem, satırdaki bir kelimeyle aynı anda çalışır: `"kelime"` o satırda **aynen** (büyük/küçük harf ve ekleriyle, noktalamasız) geçmelidir. `kelime` yoksa satırın başında çalışır. Aynı satırda eylemleri konuşma sırasıyla yaz. Görsel, o an söylenen şeyi göstermeli. Her sahnede en az bir eylem olsun (kapanış hariç).

`baslik` ve `alt` alanı olan sahnelerde herhangi bir eyleme de `"baslik"` / `"alt"` yazarsan üstteki yazı o anda değişir. Başlıklar en çok 24, `alt` 36 karakter.

## Sahne tipleri
Toplam 4-7 sahne. İlki `baslik`, sonuncusu `kapanis`.

**baslik**: giriş. `baslik` (en çok 48), `ornek` (en çok 30, tek satır kod ya da ifade), isteğe bağlı `sonuc` (en çok 24; `goster` eylemiyle belirir).

**dizi**: yan yana hücreler (dizi, kuyruk, arama, sıralama). `hucreler` (1-8 kısa metin), `indeks`: true, `bagli`: true (oklu, en çok 5 hücre), `uclar`: ["baş","son"]. Eylemler: `ekle` {yer: "bas"|"son", etiket}, `cikar` {yer}, `vurgu` {hedef: [sıra no], etiket?}, `ele` {hedef} (soluklaştırır), `temizle`. Sıra numaraları 0'dan başlar ve o anki dizilime göredir.

**stack**: üstü açık kap. Eylemler: `push` {etiket}, `pop`, `salla` {hedef: sayı}, `vurgu` {baslik, alt?}. En çok 3 blok.

**agac**: `dugumler`: [{id, etiket, ust?}] (2-9 düğüm, en çok 4 yaprak, 4 seviye; üst önce yazılır; etiket en çok 9). Eylemler: `goster` {hedef: [id]} (o ana kadar gizli kalır), `vurgu` {hedef: [id], etiket?}, `temizle`.

**tablo**: `tablolar`: 1-2 adet {ad, sutunlar, veri}. Eylemler: `vurgu` {tablo?, satir?: [no], sutun?: [no]}, `sil` {tablo?, satir: [no]}, `ekle` {tablo?, degerler: [...]}, `temizle`. Numaralar 0'dan başlar. Sütunların en uzun yazılarının toplamı en çok 32 karakter.

**akis**: alt alta 2-4 kutu ve aralarında giden mesajlar (web, API, güvenlik, süreç). `kutular`: [{id, etiket, alt?}]. Eylemler: `mesaj` {kimden, kime, etiket (en çok 14)}, `goster` {hedef}, `vurgu` {hedef}, `temizle`.

**karsilastir**: iki kart. `taraflar`: 2 adet {baslik, maddeler (1-3, en çok 32 karakter)}. Eylemler: `goster` {taraf: 0|1, madde: no}, `vurgu` {taraf}, `temizle`.

**buyuk**: ekranda tek bir sayı, kelime ya da ifade. `metin` (en çok 24), `not` (en çok 60). Eylem: `degis` {metin, not?}.

**kod**: `kod`: 1-8 satır, satır en çok 30 karakter. Eylem: `satir` {no (1'den başlar), cikti? (en çok 26), liste?}. `liste` kullanacaksan sahneye `degisken` ekle; listenin o anki içeriğini kutularla gösterir.

**kapanis**: `soru` (en çok 46; izleyenin gerçekten cevaplayabileceği bir soru), `cagri`: "Yorumlara yaz". Tek satırda soruyu sor ve yorumlara çağır.

## Dosya
```json
{"id": "...", "konu": "<kategori>", "soyleyis": {}, "aciklama": "...", "etiketler": ["yazilim"], "sahneler": [...]}
```
`aciklama` Instagram açıklamasıdır: 2-4 kısa cümle, sonunda "Ses: yapay zekâ". `etiketler` 3-8 adet, # işaretsiz, Türkçe karaktersiz.

`senaryolar/stack-nedir.json` örnektir. Üslubunu, kavramsal düzeyini ve eylem yoğunluğunu örnek al, cümlelerini kopyalama.

Bitirmeden `python araclar/dogrula.py <id>` çalıştır ve "Tamam" yazana kadar düzelt.
