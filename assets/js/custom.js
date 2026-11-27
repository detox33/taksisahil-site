
$(function () {
    "use strict";

    // Sticky navbar and back-to-top handler
    $(window).on('scroll', function () {
        var $scrolling = $(this).scrollTop();
        var bc2top = $("#back-top-btn");
        var stickytop = $(".sticky-top");
        if ($scrolling >= 10) {
            stickytop.addClass('navcss');
        } else {
            stickytop.removeClass('navcss');
        }

        if ($scrolling > 150) {
            bc2top.fadeIn(400);
        } else {
            bc2top.fadeOut(400);
        }
    });

    // Smooth scroll for nav and internal links + auto-close mobile menu
    var html_body = $('html, body');
    $(document).on('click', 'nav a, a.scroll-btn, .footer-links a', function (e) {
        var href = $(this).attr('href');
        if (href && href.indexOf('#') === 0 && href.length > 1) {
            var target = $(href);
            if (target.length) {
                e.preventDefault();
                var offset = $(window).width() < 768 ? 65 : 80;
                html_body.animate({
                    scrollTop: target.offset().top - offset
                }, 600);

                // Auto-close mobile navbar on click
                if ($('#navbar').length && !$('#navbar').hasClass('collapse')) {
                    $('#navbar').addClass('collapse');
                    $('.navbar-toggle').addClass('collapsed');
                }
            }
        }
    });

});

// Akıllı Konum Atma Fonksiyonu:
window.sendLocationSmart = function(e) {
    if (e && e.preventDefault) e.preventDefault();
    var phone = '905350570344';
    var defaultMsg = "Merhaba Sahil Taksi, bulunduğum adrese/konuma en yakın taksiyi yönlendirir misiniz?";

    var locBtn = document.getElementById('btn-send-location') || (e && e.currentTarget);
    var origHTML = locBtn ? locBtn.innerHTML : '';
    if (locBtn) {
        locBtn.innerHTML = '<i class="fa fa-spinner fa-spin"></i><span>ALINIYOR...</span>';
    }

    function openWA(msg) {
        if (locBtn) locBtn.innerHTML = origHTML;
        var waUrl = "https://api.whatsapp.com/send?phone=" + phone + "&text=" + encodeURIComponent(msg);
        window.location.href = waUrl;
    }

    if ("geolocation" in navigator) {
        var completed = false;
        var timeoutId = setTimeout(function() {
            if (!completed) {
                completed = true;
                openWA(defaultMsg);
            }
        }, 6000);

        navigator.geolocation.getCurrentPosition(
            function(pos) {
                if (completed) return;
                completed = true;
                clearTimeout(timeoutId);
                var lat = pos.coords.latitude.toFixed(6);
                var lng = pos.coords.longitude.toFixed(6);
                var mapMsg = "Merhaba Sahil Taksi, bulunduğum konum burasıdır: https://maps.google.com/?q=" + lat + "," + lng + "\nEn yakın aracı yönlendirir misiniz?";
                openWA(mapMsg);
            },
            function(err) {
                if (completed) return;
                completed = true;
                clearTimeout(timeoutId);
                console.warn('GPS Hatası / HTTP Kısıtlaması:', err);
                openWA(defaultMsg);
            },
            {
                enableHighAccuracy: false,
                timeout: 5000,
                maximumAge: 30000
            }
        );
    } else {
        openWA(defaultMsg);
    }
};

// Taksi Hesaplama - Global State
var _taxi = {
    ready: false,
    map: null,
    fromCoords: null,
    toCoords: null,
    fromText: '',
    toText: '',
    fromMarker: null,
    toMarker: null,
    routeLine: null,
    fromInput: null,
    toInput: null,
    fromSug: null,
    toSug: null,
    timers: {}
};

// GLOBAL Fonksiyonlar - Her zaman tanımlı, buton onclick direkt çalışır
window.calculateTaxiRoute = function() {
    if (!_taxi.ready) { alert('Harita henüz yüklenmedi, lütfen sayfayı yenileyin.'); return; }
    var btn = document.getElementById('btn-taxi-calc');
    if (!btn) return;

    if (!_taxi.fromCoords || !_taxi.toCoords) {
        alert('Lütfen başlangıç ve varış noktalarını seçin.');
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> HESAPLANIYOR...';

    var url = 'https://router.project-osrm.org/route/v1/driving/'
        + _taxi.fromCoords[1] + ',' + _taxi.fromCoords[0] + ';'
        + _taxi.toCoords[1] + ',' + _taxi.toCoords[0]
        + '?overview=false';

    fetch(url)
    .then(function(r) { return r.json(); })
    .then(function(data) {
        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            var route = data.routes[0];
            var km = route.distance / 1000;
            var mins = Math.round(route.duration / 60);
            var f = _taxiCalcFare(km);
            _taxiShowResults(km, mins, _taxiTimeFromMin(mins), f.total, f.kmCost, btn);
        } else {
            _taxiFallbackCalc(btn);
        }
    })
    .catch(function() { _taxiFallbackCalc(btn); });
};

window.swapTaxiPoints = function() {
    if (!_taxi.ready) return;
    var tc = _taxi.fromCoords, tt = _taxi.fromText;
    _taxi.fromCoords = _taxi.toCoords; _taxi.fromText = _taxi.toText;
    _taxi.toCoords = tc; _taxi.toText = tt;
    _taxi.fromInput.value = _taxi.fromText || '';
    _taxi.toInput.value = _taxi.toText || '';
    if (_taxi.fromCoords) _taxiUpdateMarker('from', _taxi.fromCoords, _taxi.fromText);
    else if (_taxi.fromMarker) { _taxi.map.removeLayer(_taxi.fromMarker); _taxi.fromMarker = null; }
    if (_taxi.toCoords) _taxiUpdateMarker('to', _taxi.toCoords, _taxi.toText);
    else if (_taxi.toMarker) { _taxi.map.removeLayer(_taxi.toMarker); _taxi.toMarker = null; }
    _taxiDrawRoute();
};

// Yardımcı fonksiyonlar (global scope'ta, _taxi prefix ile)
function _taxiCalcFare(km) {
    var kmCost = km * 60;
    var total = 50 + kmCost;
    if (total < 230) total = 230;
    return { kmCost: kmCost, total: total };
}

function _taxiFmt(n) {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' \u20BA';
}

function _taxiTimeFromMin(m) {
    var h = Math.floor(m / 60);
    var min = m % 60;
    return h > 0 ? h + ' saat ' + min + ' dakika' : min + ' dakika';
}

function _taxiHaversine(c1, c2) {
    var R = 6371;
    var dLat = (c2[0] - c1[0]) * Math.PI / 180;
    var dLon = (c2[1] - c1[1]) * Math.PI / 180;
    var a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(c1[0]*Math.PI/180) * Math.cos(c2[0]*Math.PI/180) * Math.sin(dLon/2) * Math.sin(dLon/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function _taxiEscHtml(s) {
    var d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
}

function _taxiFallbackCalc(btn) {
    var km = _taxiHaversine(_taxi.fromCoords, _taxi.toCoords);
    var mins = Math.round(km * 2);
    var f = _taxiCalcFare(km);
    _taxiShowResults(km, mins, _taxiTimeFromMin(mins), f.total, f.kmCost, btn);
}

function _taxiShowResults(km, minutes, timeStr, total, kmCost, btn) {
    document.getElementById('km-label').textContent = 'Mesafe (' + km.toFixed(1) + ' km):';
    document.getElementById('km-cost').textContent = _taxiFmt(kmCost);
    document.getElementById('time-text').textContent = timeStr;
    document.getElementById('total-cost').textContent = _taxiFmt(total);

    var fr = document.getElementById('route-from-row');
    var tr = document.getElementById('route-to-row');
    if (_taxi.fromText && fr) { document.getElementById('route-from-text').textContent = _taxi.fromText; fr.style.display = 'flex'; }
    if (_taxi.toText && tr) { document.getElementById('route-to-text').textContent = _taxi.toText; tr.style.display = 'flex'; }

    document.getElementById('taxi-result').style.display = 'block';
    btn.disabled = false;
    btn.innerHTML = '<i class="fa fa-calculator"></i> ÜCRETİ HESAPLA';

    setTimeout(function() {
        document.getElementById('taxi-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
}

function _taxiUpdateMarker(type, coords, name) {
    if (!_taxi.map) return;

    var oldMarker = type === 'from' ? _taxi.fromMarker : _taxi.toMarker;
    if (oldMarker) { _taxi.map.removeLayer(oldMarker); }

    var color = type === 'from' ? '#22c55e' : '#ef4444';

    var marker = L.circleMarker(coords, {
        radius: 8,
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9
    }).addTo(_taxi.map);

    marker.bindPopup('<b>' + _taxiEscHtml(name) + '</b>').openPopup();

    if (type === 'from') { _taxi.fromMarker = marker; }
    else { _taxi.toMarker = marker; }

    _taxi.map.setView(coords, Math.max(_taxi.map.getZoom(), 13));
}

function _taxiSetPoint(type, coords, name) {
    if (type === 'from') { _taxi.fromCoords = coords; _taxi.fromText = name; }
    else { _taxi.toCoords = coords; _taxi.toText = name; }
    _taxiUpdateMarker(type, coords, name);
    _taxiDrawRoute();
}

function _taxiDrawRoute() {
    if (_taxi.routeLine) { _taxi.map.removeLayer(_taxi.routeLine); _taxi.routeLine = null; }
    if (!_taxi.fromCoords || !_taxi.toCoords) return;

    var url = 'https://router.project-osrm.org/route/v1/driving/'
        + _taxi.fromCoords[1] + ',' + _taxi.fromCoords[0] + ';'
        + _taxi.toCoords[1] + ',' + _taxi.toCoords[0]
        + '?overview=full&geometries=geojson';

    fetch(url)
    .then(function(r) { return r.json(); })
    .then(function(data) {
        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            var coords = data.routes[0].geometry.coordinates.map(function(c) {
                return [c[1], c[0]];
            });
            _taxi.routeLine = L.polyline(coords, { color: '#FFC61A', weight: 5, opacity: 0.85 }).addTo(_taxi.map);
            _taxi.map.fitBounds(_taxi.routeLine.getBounds(), { padding: [50, 50] });
        } else {
            _taxiDrawStraight();
        }
    })
    .catch(function() { _taxiDrawStraight(); });
}

function _taxiDrawStraight() {
    if (!_taxi.fromCoords || !_taxi.toCoords) return;
    _taxi.routeLine = L.polyline([_taxi.fromCoords, _taxi.toCoords], {
        color: '#FFC61A', weight: 5, opacity: 0.85, dashArray: '10, 8'
    }).addTo(_taxi.map);
    _taxi.map.fitBounds(_taxi.routeLine.getBounds(), { padding: [50, 50] });
}

function _taxiReverseGeocode(lat, lng, type) {
    fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + lat + '&lon=' + lng + '&accept-language=tr')
    .then(function(r) { return r.json(); })
    .then(function(data) {
        var name = data.display_name ? data.display_name.split(',')[0] : 'Seçilen Nokta';
        var input = type === 'from' ? _taxi.fromInput : _taxi.toInput;
        input.value = name;
        _taxiSetPoint(type, [lat, lng], name);
    })
    .catch(function() {
        _taxiSetPoint(type, [lat, lng], 'Seçilen Nokta');
    });
}

function _taxiDoGeocode(query, callback) {
    fetch('https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(query) + '&limit=5&countrycodes=tr&accept-language=tr')
    .then(function(r) { return r.json(); })
    .then(function(data) {
        var items = [];
        data.forEach(function(item) {
            var parts = item.display_name.split(',');
            items.push({
                name: parts[0] || item.display_name,
                addr: item.display_name,
                coords: [parseFloat(item.lat), parseFloat(item.lon)]
            });
        });
        callback(items);
    })
    .catch(function(err) {
        console.warn('Geocode error:', err);
        callback([]);
    });
}

function _taxiShowSuggestions(box, input, items, type) {
    box.innerHTML = '';
    if (!items || items.length === 0) { box.style.display = 'none'; return; }

    items.forEach(function(item) {
        var div = document.createElement('div');
        div.className = 'suggestion-item';
        div.innerHTML = '<div class="suggestion-name"><i class="fa fa-map-marker-alt" style="color:#FFC61A;margin-right:6px;"></i>' + _taxiEscHtml(item.name) + '</div><div class="suggestion-addr">' + _taxiEscHtml(item.addr) + '</div>';
        div.addEventListener('click', function() {
            input.value = item.name;
            box.style.display = 'none';
            _taxiSetPoint(type, item.coords, item.name);
        });
        box.appendChild(div);
    });
    box.style.display = 'block';
}

function _taxiSetupSuggest(input, sugBox, type) {
    if (!input || !sugBox) return;

    input.addEventListener('input', function() {
        clearTimeout(_taxi.timers[type]);
        var q = input.value.trim();
        if (q.length < 2) { sugBox.style.display = 'none'; return; }

        _taxi.timers[type] = setTimeout(function() {
            _taxiDoGeocode('Mersin ' + q, function(results) {
                _taxiShowSuggestions(sugBox, input, results, type);
            });
        }, 350);
    });

    input.addEventListener('focus', function() {
        if (sugBox.children.length > 0 && input.value.trim().length >= 2) {
            sugBox.style.display = 'block';
        }
    });

    input.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') { sugBox.style.display = 'none'; }
    });
}

// Taksi Harita Başlatma Fonksiyonu
window.__taxiInit = function() {
    if (_taxi.ready) return;

    var mapEl = document.getElementById('taxi-map');
    _taxi.fromInput = document.getElementById('taxi-from');
    _taxi.toInput = document.getElementById('taxi-to');
    _taxi.fromSug = document.getElementById('from-suggestions');
    _taxi.toSug = document.getElementById('to-suggestions');

    if (!mapEl || !_taxi.fromInput || !_taxi.toInput) return;

    _taxi.ready = true;

    // Leaflet Harita Başlat
    if (typeof L !== 'undefined') {
        try {
            _taxi.map = L.map('taxi-map', {
                center: [36.783138, 34.606547],
                zoom: 12,
                zoomControl: true
            });

            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
                maxZoom: 18
            }).addTo(_taxi.map);

            _taxi.map.on('click', function(e) {
                _taxiReverseGeocode(e.latlng.lat, e.latlng.lng, 'from');
            });
        } catch(e) {
            console.warn('Leaflet Map init error:', e);
            mapEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;background:#f0f0f0;color:#666;font-size:14px;"><i class="fa fa-map"></i>&nbsp; Harita yüklenemedi</div>';
        }
    } else {
        console.warn('Leaflet not loaded.');
    }

    // Öneri Sistemini Kur
    _taxiSetupSuggest(_taxi.fromInput, _taxi.fromSug, 'from');
    _taxiSetupSuggest(_taxi.toInput, _taxi.toSug, 'to');

    // Dışarı tıklayınca önerileri kapat
    document.addEventListener('click', function(e) {
        if (_taxi.fromSug && !_taxi.fromInput.contains(e.target) && !_taxi.fromSug.contains(e.target)) {
            _taxi.fromSug.style.display = 'none';
        }
        if (_taxi.toSug && !_taxi.toInput.contains(e.target) && !_taxi.toSug.contains(e.target)) {
            _taxi.toSug.style.display = 'none';
        }
    });
};

// Auto-init
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        window.__taxiInit();
    });
} else {
    window.__taxiInit();
}
