/*
  İLANLAR  –  MUKEY Invest
  ------------------------
  Şu anki ilanlar TANITIM AMAÇLI KURGUDUR. Gerçek ilanlar geldiğinde bu listeyi değiştirin
  ve aşağıdaki ORNEK_NOTU değerini false yapın (sitedeki küçük "örnek" notu kalkar).

  Alanlar:
    id      : benzersiz kısa ad (adres çubuğunda #ilan-id olarak görünür)
    tip     : "Satılık" | "Kiralık"
    tur     : "Villa" | "Daire" | "Ofis" | "Arsa" ...
    bolge   : semt adı (Bölgeler bölümüyle aynı yazılmalı)
    fotolar : assets/foto/NN.jpg dosya numaraları (ilk foto kapak olur). Küçük hali NN-k.jpg
    drone   : true ise galerinin sonuna canlı "drone görünümü" karesi eklenir
*/
window.ORNEK_NOTU = true;

window.LISTINGS = [
  {
    id: "gokturk-havuzlu-villa", tip: "Satılık", tur: "Villa", bolge: "Göktürk",
    baslik: "Göktürk'te özel havuzlu, orman manzaralı modern villa",
    konum: "Eyüpsultan · Göktürk Merkez Mh.",
    fiyat: 68500000, m2: 420, oda: "5+2", banyo: 5, kat: "Bahçe + 3 kat", yas: 2,
    fotolar: [23, 8, 31, 26, 0, 38, 24, 36], drone: true,
    ozellik: ["Özel havuz", "Akıllı ev", "Yerden ısıtma", "Kapalı otopark", "Güvenlikli site", "Orman manzarası"],
    aciklama: "Göktürk'ün en sakin sokaklarından birinde, 900 m² bahçe içinde konumlanan villa; açık plan salon, ada mutfak ve havuza açılan geniş terasıyla aile yaşamı için tasarlandı. Kemerburgaz ve Kuzey Marmara bağlantısına dakikalar mesafede."
  },
  {
    id: "kemerburgaz-bahceli-kosk", tip: "Satılık", tur: "Villa", bolge: "Kemerburgaz",
    baslik: "Kemer Country'de 600 m² bahçeli, şömineli klasik villa",
    konum: "Eyüpsultan · Kemerburgaz",
    fiyat: 112000000, m2: 480, oda: "6+2", banyo: 5, kat: "Bodrum + 2 kat", yas: 14,
    fotolar: [22, 33, 17, 18, 19, 13, 16, 21, 34], drone: true,
    ozellik: ["Şömine", "Golf sahasına yakın", "Personel odası", "Sauna", "7/24 güvenlik", "Veranda"],
    aciklama: "Kemer Country'nin yeşil dokusu içinde, golf sahasına yürüme mesafesinde klasik mimari villa. Ahşap verandası, şömineli salonu ve geniş bodrum katıyla hem yaşam hem misafir ağırlama için ideal."
  },
  {
    id: "basaksehir-site-3-1", tip: "Satılık", tur: "Daire", bolge: "Başakşehir",
    baslik: "Başakşehir'de havuzlu sitede, ara katta geniş 3+1",
    konum: "Başakşehir · Başak Mh.",
    fiyat: 12750000, m2: 155, oda: "3+1", banyo: 2, kat: "7 / 14", yas: 5,
    fotolar: [15, 39, 9, 34, 0, 24, 6], drone: true,
    ozellik: ["Açık & kapalı havuz", "Spor salonu", "Çocuk parkı", "Metroya 8 dk", "Ebeveyn banyosu", "Kapalı otopark"],
    aciklama: "Aileler için tasarlanmış, sosyal donatıları güçlü bir sitede güneş alan ara kat daire. Okullar, hastane ve metro hattı yakın; kira getirisi ve değer artışı açısından bölgenin en çok tercih edilen projelerinden biri."
  },
  {
    id: "kagithane-rezidans-2-1", tip: "Satılık", tur: "Rezidans", bolge: "Kağıthane",
    baslik: "Kağıthane'de Vadi İstanbul'a komşu, şehir manzaralı 2+1 rezidans",
    konum: "Kağıthane · Seyrantepe",
    fiyat: 15900000, m2: 112, oda: "2+1", banyo: 2, kat: "21 / 32", yas: 3,
    fotolar: [1, 35, 28, 25, 13, 16, 0], drone: true,
    ozellik: ["Concierge", "Şehir manzarası", "Spa & fitness", "Metro bağlantısı", "Akıllı ev", "Kiracılı satış imkânı"],
    aciklama: "Vadi İstanbul ve Maslak'a yürüme mesafesinde, yüksek katta panoramik şehir manzaralı rezidans dairesi. Otel konforunda hizmetler ve güçlü kira talebiyle yatırımcı için güvenli bir liman."
  },
  {
    id: "sultangazi-sifir-2-1", tip: "Satılık", tur: "Daire", bolge: "Sultangazi",
    baslik: "Sultangazi'de kentsel dönüşüm projesinde sıfır 2+1",
    konum: "Sultangazi · Cebeci Mh.",
    fiyat: 5450000, m2: 95, oda: "2+1", banyo: 1, kat: "3 / 6", yas: 0,
    fotolar: [27, 2, 7, 18, 38, 24], drone: true,
    ozellik: ["Sıfır bina", "Deprem yönetmeliğine uygun", "Asansör", "Otopark", "Krediye uygun", "Tapu hazır"],
    aciklama: "Kentsel dönüşümle yeni yapılan, deprem yönetmeliğine uygun binada ilk kullanıcıya sıfır daire. Krediye uygun, tapusu hazır; ilk ev arayanlar ve kira getirisi isteyenler için uygun giriş fiyatı."
  },
  {
    id: "eyupsultan-bahce-dubleksi", tip: "Satılık", tur: "Dubleks", bolge: "Eyüpsultan",
    baslik: "Eyüpsultan'da özel bahçeli, 3+1 bahçe dubleksi",
    konum: "Eyüpsultan · Alibeyköy",
    fiyat: 10900000, m2: 175, oda: "3+1", banyo: 2, kat: "Bahçe dubleksi", yas: 4,
    fotolar: [32, 29, 19, 13, 0, 16, 28], drone: true,
    ozellik: ["Özel bahçe", "Barbekü alanı", "Kapalı otopark", "Metroya 5 dk", "Ankastre mutfak", "Giyinme odası"],
    aciklama: "Alibeyköy'de, metro ve tramvay hattına yakın butik sitede, 80 m² özel bahçeli dubleks. Bahçe katında salon ve mutfak, alt katta yatak odaları; çocuklu aileler için şehrin içinde müstakil ev rahatlığı."
  },
  {
    id: "fatih-tarihi-yarimada-1-1", tip: "Kiralık", tur: "Daire", bolge: "Fatih",
    baslik: "Fatih'te tarihi yarımadada restore binada eşyalı 1+1",
    konum: "Fatih · Sultanahmet",
    fiyat: 38000, m2: 65, oda: "1+1", banyo: 1, kat: "2 / 4", yas: 120,
    fotolar: [10, 9, 6, 25, 24, 14, 12], drone: true,
    ozellik: ["Eşyalı", "Restore tarihi bina", "Tramvaya 3 dk", "Kısa / uzun dönem uygun", "Doğalgaz", "Tarihi doku"],
    aciklama: "Sultanahmet'in kalbinde, aslına uygun restore edilmiş taş binada tamamen eşyalı 1+1. Tramvay hattına ve tarihi alanlara yürüme mesafesinde; uzun dönem kiracılar için."
  },
  {
    id: "kagithane-ofis-kati", tip: "Kiralık", tur: "Ofis", bolge: "Kağıthane",
    baslik: "Kağıthane'de plaza içinde 420 m² dekorasyonlu ofis katı",
    konum: "Kağıthane · Gürsel Mh.",
    fiyat: 285000, m2: 420, oda: "Açık ofis + 4 oda", banyo: 4, kat: "11 / 24", yas: 6,
    fotolar: [4, 3, 11, 1, 26], drone: true,
    ozellik: ["Dekorasyonlu", "Toplantı odaları", "Merkezi klima", "Jeneratör", "Otopark (6 araç)", "Metroya 6 dk"],
    aciklama: "Kullanıma hazır, toplantı odaları ve mutfağı tamamlanmış ofis katı. Levent-Maslak aksına dakikalar mesafede, otoparklı ve 7/24 güvenlikli A sınıfı plaza."
  },
  {
    id: "gokturk-kiralik-villa", tip: "Kiralık", tur: "Villa", bolge: "Göktürk",
    baslik: "Göktürk'te sitede havuzlu, eşyasız kiralık villa",
    konum: "Eyüpsultan · Göktürk",
    fiyat: 240000, m2: 380, oda: "5+1", banyo: 4, kat: "3 kat", yas: 6,
    fotolar: [37, 20, 35, 39, 38, 28, 31, 24], drone: true,
    ozellik: ["Ortak & özel havuz", "Uluslararası okullara yakın", "Kapalı garaj", "Teras", "Güvenlikli site", "Bahçe bakımı dahil"],
    aciklama: "Uluslararası okullara yakın, güvenlikli sitede havuzlu villa. Geniş terasları, kapalı garajı ve bakımlı bahçesiyle şehir dışında yaşamak isteyen aileler için."
  },
  {
    id: "basaksehir-imarli-arsa", tip: "Satılık", tur: "Arsa", bolge: "Başakşehir",
    baslik: "Başakşehir Kayabaşı'nda konut imarlı, kat karşılığına uygun arsa",
    konum: "Başakşehir · Kayabaşı",
    fiyat: 46000000, m2: 2350, oda: "Arsa", banyo: null, kat: "E: 1.50 · Hmax serbest", yas: null,
    fotolar: [5], drone: true,
    ozellik: ["Konut imarlı", "Kat karşılığına uygun", "Ana yola cepheli", "Tek tapu", "Yola 0", "Yatırımlık"],
    aciklama: "Kayabaşı'nın gelişen bölgesinde, ana yola cepheli, konut imarlı tek tapu arsa. Proje geliştirme ve kat karşılığı modelleri için fizibilite desteği verilir."
  }
];
