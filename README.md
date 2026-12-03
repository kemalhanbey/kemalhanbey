# MUKEY Invest – Yakup Karatopcu

Yakup Karatopcu (MUKEY Invest, KW Platin & Karma) için animasyonlu, drone temalı gayrimenkul sitesi.
Saf HTML/CSS/JavaScript; derleme gerektirmez, herhangi bir statik sunucuda çalışır.

## Bölümler
- **Drone uçuşu (hero):** Canvas'ta çizilen, akşam saatinde Boğaz üzerinde uçan kamera. Sayfa kaydırıldıkça drone alçalır, başlıklar değişir.
- **Akıllı arama:** "Göktürk'te havuzlu villa", "Başakşehir'de 3+1, 15 milyon altı" gibi doğal cümleleri anlayıp ilanları süzer.
- **Portföy:** Satılık/kiralık ve bölge filtresi, üzerine gelince fotoğraflar akar. İlana tıklayınca galeri (fotoğraflar + canlı drone görünümü), özellikler, randevu / WhatsApp / link kopyalama.
- **Bölgeler:** Göktürk, Kemerburgaz, Başakşehir, Kağıthane, Eyüpsultan, Sultangazi, Fatih için canlı kuş bakışı kareler.
- **Değer analizi:** Bölge, tür, m² ve yaşa göre anlık ön tahmin (bağlayıcı değildir).
- **Hizmetler, Hakkımda, Talep merkezi:** Randevu al (gün + saat seçimi), Mülkümü satın/kiralayın, Danışmanlık talebi. Formlar sonucu WhatsApp mesajı olarak hazırlar.
- **Footer:** Telefon, ofis adresi, e-posta, Instagram/Facebook.

## Düzenleme
| Ne | Nerede |
|---|---|
| İlanlar | `js/listings.js` (şu an **tanıtım amaçlı kurgu** ilanlar) |
| "İlanlar örnektir" notu | `js/listings.js` → `window.ORNEK_NOTU = false` |
| Fotoğraflar | `assets/foto/NN.jpg` (büyük) ve `NN-k.jpg` (küçük) |
| Bölgeler ve m² fiyatları | `js/main.js` → `REGIONS` |
| Gerçek drone videosu | `assets/drone-hero.mp4` adıyla koyun; varsa otomatik olarak çizimin yerine oynar |

## Önizleme
```
python3 -m http.server 8000
# tarayıcıda http://localhost:8000
```

## Notlar
- Formların bir sunucusu yok; gönderince WhatsApp'ta hazır mesaj açılır (+90 530 170 41 49).
- Fotoğraflar Unsplash lisansıyla kullanılmıştır, kaynak listesi `assets/foto/KAYNAK.txt`.
