# Sahil Taksi — web sitesi

Mersin / Yenişehir **Sahil Taksi** için tek sayfalık tanıtım sitesi. Statik dosyalardan oluşur,
build adımı yoktur; GitHub Pages üzerinde yayınlanır.

## Yayın

- Adres: <https://detox33.github.io/taksisahil-site/>
- `main` dalına yapılan her push otomatik olarak yayına alınır (GitHub Pages → Deploy from a branch → `main` / `root`).

## Yerel önizleme

`index.html` dosyasını tarayıcıda açmak yeterli. (PHP gerekmez — dosya adı `.php` olsa da içinde
PHP kodu yoktu, statik HTML'e çevrildi.)

## Yapı

| Yol | İçerik |
|---|---|
| `index.html` | Sayfanın tamamı (markup + inline script) |
| `assets/css/` | Bootstrap grid, Font Awesome, Swiper, Swipebox, tema stilleri |
| `assets/js/` | jQuery, eklentiler, tema scriptleri |
| `assets/images/` | Sayfa görselleri |
| `resimler/` | Logo, hizmet/galeri görselleri, favicon |
| `.nojekyll` | GitHub Pages'in Jekyll işlemesini kapatır |

## Eksik varlıklar (tamamlanacak)

Orijinal siteden indirilen klasörde şu dosyalar yoktu, bu yüzden sayfa tam görünmüyor:

- `assets/images/_homepage-1-bg.jpg` — hero arka planı
- `assets/images/_footer-car.png`, `_dialog.png`, `_mobile.png`, `_skills-static.jpg`
- `assets/images/_icon-car-1.png` … `_icon-car-4.png`
- `assets/images/swipebox/icons.png`, `loader.gif`
- `assets/fonts/` — Font Awesome ve Glyphicons font dosyaları
- `assets/css/dots.png`, `assets/css/plain.png`

Dosyalar temin edilince aynı yollara kopyalanıp commit edilmesi yeterlidir.

## Notlar

- Google Maps API anahtarı sayfa içinde açık (`index.html`, `maps.googleapis.com` script satırı).
  Anahtar eski domaine referrer-kısıtlıysa yeni adreste harita boş görünür.
- `href="baguvix.com.tr"` footer bağlantısı göreli yol olduğu için kırık; tam adres verilmeli.
