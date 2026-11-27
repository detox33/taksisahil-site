# Sahil Taksi — web sitesi

Mersin / Yenişehir **Sahil Taksi** için tek sayfalık tanıtım sitesi. Statik dosyalardan oluşur,
build adımı yoktur; GitHub Pages üzerinde yayınlanır.

## Yayın

- Adres: <https://www.mersinsahiltaksi.com/>
- Yedek adres: <https://detox33.github.io/taksisahil-site/>
- `main` dalına yapılan her push otomatik olarak yayına alınır (GitHub Pages → Deploy from a branch → `main` / `root`).

### DNS kayıtları (Hostinger → DNS Zone Editor)

| Tip | Ad | Değer |
|---|---|---|
| CNAME | `www` | `detox33.github.io` |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

Kök adres (`@`) GitHub IP'lerine yönlendiğinde GitHub otomatik olarak `www`'ye yönlendirir.
DNS yayıldıktan sonra HTTPS sertifikası GitHub tarafından otomatik üretilir; sonrasında
Pages ayarlarından **Enforce HTTPS** açılır.

## Yerel önizleme

`index.html` dosyasını tarayıcıda açmak yeterli. Ücret hesaplama ve harita için internet gerekir
(OpenStreetMap + OSRM + Nominatim açık servisleri kullanılır, API anahtarı gerekmez).

## Sayfa bölümleri

1. **Üst bar** — logo, telefon butonu, menü
2. **Hero** — 7/24 rozet, başlık, telefon + WhatsApp butonları, güven rozetleri
3. **Sarı hızlı iletişim bandı** — telefon, WhatsApp, konum, hizmet durumu
4. **Öne çıkanlar** — 7/24, telefonla çağırma, havalimanı/hastane
5. **Taksi ücret hesaplama** — Leaflet harita, adres önerisi, OSRM mesafe, tarife hesabı
6. **Hakkımızda + hizmetler** — 4 hizmet kartı (şehiriçi, şehirlerarası, havalimanı, personel)
7. **Araç bandı** — güvenli yolculuk + çağrı butonu
8. **Hizmet bölgeleri** — 12 bölge rozeti
9. **Neden Sahil Taksi** — 4 güven kartı
10. **Harita** — Google Maps embed + yol tarifi bağlantısı
11. **Footer + yüzen WhatsApp + mobil alt bar** (Ara / WhatsApp / Konum At)

## Sık değiştirilen yerler

| Ne | Nerede |
|---|---|
| Telefon | `index.html` içinde `905350570344` (tüm `tel:` ve `wa.me` bağlantıları) |
| Adres / e-posta | `index.html` footer ve JSON-LD bloğu |
| Tarife (açılış / km / minimum) | `assets/js/custom.js` → `_taxiCalcFare()` ve `index.html` içindeki `.taxi-tariff-info` |
| Harita merkezi | `assets/js/custom.js` → `center: [36.783138, 34.606547]` |
| Bölge listesi | `index.html` → `#bolgeler` içindeki `.region-badge` satırları |

## Notlar

- **Ziyaretçi sayacı yok.** Referans şablondaki sayaç `api/track.php` (PHP) gerektiriyordu;
  GitHub Pages statik olduğu için kaldırıldı.
- **Yorum bölümü yok.** Uydurma müşteri yorumu yazmamak için "Neden Sahil Taksi" bölümü kullanıldı;
  gerçek yorumlar gelirse aynı düzende eklenebilir.
- Google Maps API anahtarı artık sayfada **değil** (eski `maps.googleapis.com` script'i kaldırıldı,
  harita anahtarsız embed + Leaflet ile çalışıyor).
- Eski `index.php` saf HTML'e çevrildi (`index.html`); PHP kodu içermiyordu.
