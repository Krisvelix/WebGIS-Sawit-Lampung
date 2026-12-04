// =====================================
// ALAMAT API BACKEND
// =====================================
const API_BASE = String.fromCharCode(104,116,116,112,115,58,47,47,119,101,98,45,103,105,115,45,115,97,119,105,116,45,108,97,109,112,117,110,103,45,98,108,97,99,107,46,118,101,114,99,101,108,46,97,112,112);

// =====================================
// 1. MEMBUAT PETA
// =====================================

const map = L.map('map').setView([-5.40, 105.26], 8);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);


// =====================================
// 2. MEMBUAT KELOMPOK LAYER
// =====================================

const batasLayer = L.layerGroup().addTo(map);
const luasArealLayer = L.layerGroup().addTo(map);
const pksLayer = L.layerGroup().addTo(map);
const produksiLayer = L.layerGroup().addTo(map);
const buffer1000Layer = L.layerGroup().addTo(map);
const buffer3000Layer = L.layerGroup().addTo(map);
const curahHujanLayer = L.layerGroup().addTo(map);

// =====================================
// 3. BATAS ADMINISTRASI LAMPUNG
// SUMBER DATA: POSTGRESQL + POSTGIS API
// =====================================

fetch(`${API_BASE}/api/batas-kabupaten`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Gagal mengambil data batas kabupaten dari API');
        }
        return response.json();
    })
    .then(result => {
        if (result.status !== 'success') {
            throw new Error('API gagal mengirim data batas kabupaten');
        }

        const batasGeoJSON = {
            type: 'FeatureCollection',
            features: result.data.map(item => ({
                type: 'Feature',
                geometry: item.geometry,
                properties: {
                    nama_kabupaten: item.nama_kabupaten
                }
            }))
        };

        const batasLampung = L.geoJSON(batasGeoJSON, {
            style: {
                color: '#245c3a',
                weight: 2,
                fillColor: '#8fbc8f',
                fillOpacity: 0.10
            },
            onEachFeature: function(feature, layer) {
                layer.bindPopup(
                    '<b>' + feature.properties.nama_kabupaten + '</b>'
                );
            }
        });

        batasLampung.addTo(batasLayer);
        map.fitBounds(batasLampung.getBounds());

        console.log('Batas kabupaten berhasil dimuat dari PostgreSQL');
        console.log('Total wilayah:', result.total);
    })
    .catch(error => {
        console.error('Gagal memuat batas kabupaten:', error);
    });



// =====================================
// P5. PETA CURAH HUJAN CHIRPS BULANAN
// SUMBER DATA: POSTGRESQL + POSTGIS API
// =====================================

const daftarBulan = {
    'Jan_.mean': 'Januari 2026',
    'feb_.mean': 'Februari 2026',
    'mar_mean': 'Maret 2026',
    'apr_mean': 'April 2026',
    'mei_mean': 'Mei 2026'
};

let bulanAktif = 'Jan_.mean';
let dataCurahHujan = null;

// Legenda curah hujan
const legendCurahHujan = L.control({
    position: 'bottomright'
});

legendCurahHujan.onAdd = function() {
    const div = L.DomUtil.create('div', 'info legend');
    div.style.background = 'white';
    div.style.padding = '10px';
    div.style.borderRadius = '6px';
    div.style.lineHeight = '20px';

    return div;
};

legendCurahHujan.addTo(map);

function tampilkanCurahHujan() {
    if (!dataCurahHujan) return;

    const nilai = dataCurahHujan.features
        .map(f => f.properties[bulanAktif])
        .filter(v => v !== null && v !== undefined && Number.isFinite(Number(v)))
        .map(Number);

    if (nilai.length === 0) {
        console.error('Nilai curah hujan tidak ditemukan:', bulanAktif);
        return;
    }

    const minimum = Math.min(...nilai);
    const maksimum = Math.max(...nilai);
    const rentang = maksimum - minimum || 1;

    function warnaHujan(value) {
        if (value === null || value === undefined || !Number.isFinite(Number(value))) {
            return '#bdbdbd';
        }

        const posisi = (Number(value) - minimum) / rentang;

        if (posisi <= 0.2) return '#ffffcc';
        if (posisi <= 0.4) return '#a1dab4';
        if (posisi <= 0.6) return '#41b6c4';
        if (posisi <= 0.8) return '#2c7fb8';
        return '#253494';
    }

    const warnaLegenda = [
        '#ffffcc',
        '#a1dab4',
        '#41b6c4',
        '#2c7fb8',
        '#253494'
    ];

    const batasLegenda = [0, 0.2, 0.4, 0.6, 0.8, 1].map(
        persen => minimum + rentang * persen
    );

    legendCurahHujan.getContainer().innerHTML = `
        <b>${daftarBulan[bulanAktif]}</b><br>
        <small>Curah hujan (mm)</small><br>
        ${warnaLegenda.map((warna, i) => `
            <div>
                <span style="
                    display:inline-block;
                    width:18px;
                    height:12px;
                    background:${warna};
                    margin-right:6px;
                "></span>
                ${batasLegenda[i].toFixed(1)} –
                ${batasLegenda[i + 1].toFixed(1)}
            </div>
        `).join('')}
    `;

    curahHujanLayer.clearLayers();

    L.geoJSON(dataCurahHujan, {
        style: function(feature) {
            const value = feature.properties[bulanAktif];

            return {
                color: '#555',
                weight: 1,
                fillColor: warnaHujan(value),
                fillOpacity: 0.75
            };
        },

        onEachFeature: function(feature, layer) {
            const p = feature.properties;
            const value = p[bulanAktif];

            const keterangan = value === null || value === undefined
                ? 'Data curah hujan tidak tersedia'
                : `Curah hujan: ${Number(value).toFixed(2)} mm`;

            layer.bindPopup(`
                <b>${p.nama_kabupaten}</b><br>
                ${daftarBulan[bulanAktif]}<br>
                ${keterangan}
            `);
        }
    }).addTo(curahHujanLayer);
}

// Kontrol pilihan bulan
const kontrolBulan = L.control({
    position: 'topright'
});

kontrolBulan.onAdd = function() {
    const div = L.DomUtil.create('div', 'info');

    div.style.background = 'white';
    div.style.padding = '10px';
    div.style.borderRadius = '6px';

    div.innerHTML = `
        <label for="pilihBulanHujan"><b>Curah Hujan Bulanan</b></label><br>
        <select id="pilihBulanHujan" style="margin-top:6px;padding:5px;">
            <option value="Jan_.mean">Januari 2026</option>
            <option value="feb_.mean">Februari 2026</option>
            <option value="mar_mean">Maret 2026</option>
            <option value="apr_mean">April 2026</option>
            <option value="mei_mean">Mei 2026</option>
        </select>
    `;

    L.DomEvent.disableClickPropagation(div);

    return div;
};

kontrolBulan.addTo(map);

document.getElementById('pilihBulanHujan').addEventListener('change', function() {
    bulanAktif = this.value;
    tampilkanCurahHujan();
});

// Mengambil data CHIRPS dari PostgreSQL + PostGIS API
fetch(`${API_BASE}/api/curah-hujan`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Gagal mengambil data CHIRPS dari API');
        }
        return response.json();
    })
    .then(result => {
        if (result.status !== 'success') {
            throw new Error('API curah hujan gagal');
        }

        dataCurahHujan = {
            type: 'FeatureCollection',
            features: result.data.map(item => ({
                type: 'Feature',
                geometry: item.geometry,
                properties: {
                    nama_kabupaten: item.nama_kabupaten,
                    'Jan_.mean': item.januari,
                    'feb_.mean': item.februari,
                    'mar_mean': item.maret,
                    'apr_mean': item.april,
                    'mei_mean': item.mei
                }
            }))
        };

        tampilkanCurahHujan();

        console.log('Curah hujan CHIRPS berhasil dimuat dari PostgreSQL');
        console.log('Total wilayah:', result.total);
        console.log('Periode data: Januari–Mei 2026');
    })
    .catch(error => {
        console.error('Gagal memuat curah hujan CHIRPS:', error);
    });





// =====================================
// 4. LUAS AREAL SAWIT
// SUMBER DATA: POSTGRESQL + POSTGIS API
// =====================================

fetch(`${API_BASE}/api/luas-areal-sawit`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Gagal mengambil data luas areal sawit dari API');
        }
        return response.json();
    })
    .then(result => {
        if (result.status !== 'success') {
            throw new Error('API gagal mengirim data luas areal sawit');
        }

        const luasGeoJSON = {
            type: 'FeatureCollection',
            features: result.data.map(item => ({
                type: 'Feature',
                geometry: item.geometry,
                properties: {
                    nama_kabupaten_kota: item.nama_kabupaten_kota,
                    tahun_2019: item.tahun_2019,
                    tahun_2020: item.tahun_2020,
                    tahun_2021: item.tahun_2021,
                    tahun_2022: item.tahun_2022,
                    tahun_2023: item.tahun_2023,
                    satuan: item.satuan
                }
            }))
        };

        L.geoJSON(luasGeoJSON, {
            pointToLayer: function (feature, latlng) {
                return L.circleMarker(latlng, {
                    radius: 7,
                    color: '#31572c',
                    weight: 1,
                    fillColor: '#90a955',
                    fillOpacity: 0.8
                });
            },
            onEachFeature: function (feature, layer) {
                const p = feature.properties;

                layer.bindPopup(`
                    <b>${p.nama_kabupaten_kota || 'Kabupaten/Kota'}</b><br>
                    Luas areal sawit (Ha):<br>
                    2019: ${p.tahun_2019 ?? '-'}<br>
                    2020: ${p.tahun_2020 ?? '-'}<br>
                    2021: ${p.tahun_2021 ?? '-'}<br>
                    2022: ${p.tahun_2022 ?? '-'}<br>
                    2023: ${p.tahun_2023 ?? '-'}
                `);
            }
        }).addTo(luasArealLayer);

        console.log('Luas areal sawit berhasil dimuat dari PostgreSQL');
        console.log('Total wilayah:', result.total);
    })
    .catch(error => console.error('Gagal memuat luas areal sawit:', error));



// =====================================
// 5. LOKASI PABRIK KELAPA SAWIT
// SUMBER DATA: POSTGRESQL + POSTGIS API
// =====================================

fetch(`${API_BASE}/api/lokasi-pks-layak-peta`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Gagal mengambil data lokasi PKS dari API');
        }
        return response.json();
    })
    .then(result => {
        if (result.status !== 'success') {
            throw new Error('API gagal mengirim data lokasi PKS');
        }

        const pksGeoJSON = {
            type: 'FeatureCollection',
            features: result.data.map(item => ({
                type: 'Feature',
                geometry: item.geometry,
                properties: {
                    nama_PKS: item.nama_pks,
                    kabupaten: item.kabupaten
                }
            }))
        };

        L.geoJSON(pksGeoJSON, {
            pointToLayer: function (feature, latlng) {
                return L.circleMarker(latlng, {
                    radius: 6,
                    fillColor: '#e63946',
                    color: '#ffffff',
                    weight: 1,
                    fillOpacity: 0.9
                });
            },
            onEachFeature: function (feature, layer) {
                const nama = feature.properties.nama_PKS || 'Nama PKS tidak tersedia';
                const kabupaten = feature.properties.kabupaten || 'Kabupaten tidak tersedia';

                layer.bindPopup(
                    '<b>' + nama + '</b><br>' +
                    'Kabupaten: ' + kabupaten
                );
            }
        }).addTo(pksLayer);

        console.log('Lokasi PKS berhasil dimuat dari PostgreSQL');
        console.log('Total PKS:', result.total);
    })
    .catch(error => {
        console.error('Gagal memuat lokasi PKS:', error);
    });


// =====================================
// 6. BUFFER PKS 1.000 METER
// SUMBER DATA: POSTGRESQL + POSTGIS API
// =====================================

fetch(`${API_BASE}/api/buffer-pks-1000m`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Gagal mengambil buffer PKS 1000m dari API');
        }
        return response.json();
    })
    .then(result => {
        if (result.status !== 'success') {
            throw new Error('API buffer 1000m gagal');
        }

        const buffer1000GeoJSON = {
            type: 'FeatureCollection',
            features: result.data.map(item => ({
                type: 'Feature',
                geometry: item.geometry,
                properties: {
                    id: item.id,
                    nama_pks: item.nama_pks,
                    kabupaten: item.kabupaten
                }
            }))
        };

        L.geoJSON(buffer1000GeoJSON, {
            style: {
                color: '#c1121f',
                weight: 1,
                fillColor: '#e63946',
                fillOpacity: 0.45
            },
            onEachFeature: function (feature, layer) {
                const p = feature.properties;
                layer.bindPopup(`
                    <b>${p.nama_pks}</b><br>
                    Kabupaten: ${p.kabupaten}<br>
                    Buffer: 1.000 meter
                `);
            }
        }).addTo(buffer1000Layer);

        console.log('Buffer PKS 1000m berhasil dimuat dari PostgreSQL');
        console.log('Total buffer 1000m:', result.total);
    })
    .catch(error => console.error('Gagal memuat buffer 1000m:', error));


// =====================================
// 7. BUFFER PKS 3.000 METER
// SUMBER DATA: POSTGRESQL + POSTGIS API
// =====================================

fetch(`${API_BASE}/api/buffer-pks-3000m`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Gagal mengambil buffer PKS 3000m dari API');
        }
        return response.json();
    })
    .then(result => {
        if (result.status !== 'success') {
            throw new Error('API buffer 3000m gagal');
        }

        const buffer3000GeoJSON = {
            type: 'FeatureCollection',
            features: result.data.map(item => ({
                type: 'Feature',
                geometry: item.geometry,
                properties: {
                    id: item.id,
                    nama_pks: item.nama_pks,
                    kabupaten: item.kabupaten
                }
            }))
        };

        L.geoJSON(buffer3000GeoJSON, {
            style: {
                color: '#e09f3e',
                weight: 1,
                fillColor: '#ffbe0b',
                fillOpacity: 0.25
            },
            onEachFeature: function (feature, layer) {
                const p = feature.properties;
                layer.bindPopup(`
                    <b>${p.nama_pks}</b><br>
                    Kabupaten: ${p.kabupaten}<br>
                    Buffer: 3.000 meter
                `);
            }
        }).addTo(buffer3000Layer);

        console.log('Buffer PKS 3000m berhasil dimuat dari PostgreSQL');
        console.log('Total buffer 3000m:', result.total);
    })
    .catch(error => console.error('Gagal memuat buffer 3000m:', error));


// =====================================
// 7. KONTROL LAYER
// =====================================

const overlayMaps = {
    "Batas Kabupaten/Kota": batasLayer,
    "Lokasi Pabrik Kelapa Sawit (PKS)": pksLayer,
    "Produksi Kelapa Sawit Tahun 2023": produksiLayer,
    "Buffer PKS 1.000 Meter": buffer1000Layer,
    "Buffer PKS 3.000 Meter": buffer3000Layer,
    "Luas Areal Kelapa Sawit per Kabupaten/Kota": luasArealLayer,
    "Curah Hujan CHIRPS Bulanan 2026": curahHujanLayer
};

L.control.layers(null, overlayMaps, {
    collapsed: false
}).addTo(map);



// =====================================
// 8. LEGENDA PETA
// =====================================

const legend = L.control({ position: 'bottomright' });

legend.onAdd = function (map) {
    const div = L.DomUtil.create('div', 'info legend');

    div.innerHTML = `
        <h4>Legenda Peta</h4>

        <div>
            <span class="legend-area"></span>
            Luas Areal Kelapa Sawit per Kabupaten/Kota
        </div>

        <div>
            <span class="legend-pks"></span>
            Lokasi PKS
        </div>

        <div>
            <span class="legend-boundary"></span>
            Batas Kabupaten/Kota
        </div>
    `;

    return div;
};

legend.addTo(map);




// =====================================
// 6. PETA PRODUKSI KELAPA SAWIT 2023
// SUMBER DATA: POSTGRESQL + POSTGIS API
// =====================================

fetch(`${API_BASE}/api/produksi-sawit`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Gagal mengambil data produksi sawit dari API');
        }
        return response.json();
    })
    .then(result => {
        if (result.status !== 'success') {
            throw new Error('API gagal mengirim data produksi sawit');
        }

        const features = result.data.map(item => ({
            type: 'Feature',
            geometry: item.geometry,
            properties: {
                nama_kabupaten: item.nama_kabupaten,
                produksi_2023: item.produksi_2023
            }
        }));

        const produksiGeoJSON = {
            type: 'FeatureCollection',
            features: features
        };

        // Mengambil hanya nilai produksi yang tersedia
        const values = features
            .map(f => f.properties.produksi_2023)
            .filter(v => v !== null && v !== undefined && Number.isFinite(Number(v)))
            .map(Number)
            .sort((a, b) => a - b);

        if (values.length === 0) {
            throw new Error('Tidak ada nilai produksi yang tersedia');
        }

        // Membuat 5 kelas berdasarkan kuantil
        const quantile = p =>
            values[Math.min(
                Math.floor((values.length - 1) * p),
                values.length - 1
            )];

        const limits = [
            quantile(0.2),
            quantile(0.4),
            quantile(0.6),
            quantile(0.8)
        ];

        const colors = [
            '#ffffcc',
            '#c2e699',
            '#78c679',
            '#31a354',
            '#006837'
        ];

        function getColor(value) {
            if (value === null || value === undefined || !Number.isFinite(Number(value))) {
                return '#bdbdbd';
            }

            value = Number(value);

            if (value <= limits[0]) return colors[0];
            if (value <= limits[1]) return colors[1];
            if (value <= limits[2]) return colors[2];
            if (value <= limits[3]) return colors[3];
            return colors[4];
        }

        L.geoJSON(produksiGeoJSON, {
            style: function (feature) {
                const value = feature.properties.produksi_2023;

                return {
                    color: '#555',
                    weight: 1,
                    fillColor: getColor(value),
                    fillOpacity: 0.75
                };
            },

            onEachFeature: function (feature, layer) {
                const nama = feature.properties.nama_kabupaten;
                const value = feature.properties.produksi_2023;

                const keterangan = value === null || value === undefined
                    ? 'Data produksi tidak tersedia'
                    : 'Produksi tahun 2023: ' + Number(value).toLocaleString('id-ID');

                layer.bindPopup(
                    '<b>' + nama + '</b><br>' + keterangan
                );
            }
        }).addTo(produksiLayer);

        console.log('Produksi sawit 2023 berhasil dimuat dari PostgreSQL');
        console.log('Jumlah wilayah:', result.total);
        console.log('Jumlah nilai tersedia:', values.length);
        console.log('Wilayah tanpa data:', result.total - values.length);
    })
    .catch(error => {
        console.error('Gagal memuat produksi sawit:', error);
    });

// =====================================
// 9. CRUD LOKASI PABRIK KELAPA SAWIT
// SUMBER DATA: POSTGRESQL + POSTGIS API
// =====================================

const formPKS = document.getElementById('form-pks');
const daftarPKS = document.getElementById('daftar-pks');

const inputIdPKS = document.getElementById('pks-id');
const inputNamaPKS = document.getElementById('nama-pks');
const inputKabupatenPKS = document.getElementById('kabupaten-pks');
const inputLatitudePKS = document.getElementById('latitude-pks');
const inputLongitudePKS = document.getElementById('longitude-pks');

const tombolSimpanPKS = document.getElementById('btn-simpan-pks');
const tombolResetPKS = document.getElementById('btn-reset-pks');

const API_PKS = `${API_BASE}/api/lokasi-pks`;


// =====================================
// READ: MENAMPILKAN SELURUH DATA PKS
// =====================================

function tampilkanDaftarPKS() {
    fetch(API_PKS)
        .then(response => {
            if (!response.ok) {
                throw new Error('Gagal mengambil daftar PKS');
            }

            return response.json();
        })
        .then(result => {
            if (result.status !== 'success') {
                throw new Error('API gagal mengambil data PKS');
            }

            daftarPKS.innerHTML = `
                <h3>Daftar Lokasi PKS (${result.total})</h3>
            `;

            result.data.forEach(pks => {
                const item = document.createElement('div');

                item.className = 'item-pks';

                const judul = document.createElement('h4');
                judul.textContent = pks.nama_pks;

                const kabupaten = document.createElement('p');
                kabupaten.textContent = 'Kabupaten: ' + pks.kabupaten;

                const koordinat = document.createElement('p');
                koordinat.textContent =
                    'Koordinat: ' + pks.latitude + ', ' + pks.longitude;

                const status = document.createElement('p');
                status.textContent =
                    'Status: ' + (pks.status_verifikasi || 'Belum diverifikasi');

                const tombolEdit = document.createElement('button');
                tombolEdit.type = 'button';
                tombolEdit.textContent = 'Edit';

                tombolEdit.addEventListener('click', function() {
                    editDataPKS(pks);
                });

                const tombolHapus = document.createElement('button');
                tombolHapus.type = 'button';
                tombolHapus.textContent = 'Hapus';

                tombolHapus.addEventListener('click', function() {
                    hapusDataPKS(pks.id, pks.nama_pks);
                });

                item.appendChild(judul);
                item.appendChild(kabupaten);
                item.appendChild(koordinat);
                item.appendChild(status);
                item.appendChild(tombolEdit);
                item.appendChild(tombolHapus);

                daftarPKS.appendChild(item);
            });

            console.log('Daftar PKS berhasil ditampilkan');
            console.log('Total data PKS:', result.total);
        })
        .catch(error => {
            console.error('Gagal menampilkan daftar PKS:', error);
            daftarPKS.textContent = 'Gagal memuat daftar PKS.';
        });
}


// =====================================
// CREATE DAN UPDATE: SIMPAN DATA PKS
// =====================================

formPKS.addEventListener('submit', function(event) {
    event.preventDefault();

    const id = inputIdPKS.value;

    const dataPKS = {
        nama_pks: inputNamaPKS.value.trim(),
        kabupaten: inputKabupatenPKS.value.trim(),
        latitude: Number(inputLatitudePKS.value),
        longitude: Number(inputLongitudePKS.value)
    };

    if (
        !dataPKS.nama_pks ||
        !dataPKS.kabupaten ||
        !Number.isFinite(dataPKS.latitude) ||
        !Number.isFinite(dataPKS.longitude) ||
        dataPKS.latitude < -90 ||
        dataPKS.latitude > 90 ||
        dataPKS.longitude < -180 ||
        dataPKS.longitude > 180
    ) {
        alert('Periksa kembali nama, kabupaten, dan koordinat PKS.');
        return;
    }

    const sedangEdit = Boolean(id);

    const url = sedangEdit
        ? `${API_PKS}/${id}`
        : API_PKS;

    const method = sedangEdit ? 'PUT' : 'POST';

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataPKS)
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Gagal menyimpan data PKS');
            }

            return response.json();
        })
        .then(result => {
            if (result.status !== 'success') {
                throw new Error(result.message || 'Penyimpanan gagal');
            }

            alert(
                sedangEdit
                    ? 'Data PKS berhasil diperbarui!'
                    : 'Data PKS berhasil ditambahkan!'
            );

            resetFormPKS();
            tampilkanDaftarPKS();
        })
        .catch(error => {
            console.error('Gagal menyimpan data PKS:', error);
            alert('Gagal menyimpan data PKS. Periksa Console dan server API.');
        });
});


// =====================================
// EDIT: MENGISI FORM DENGAN DATA PKS
// =====================================

function editDataPKS(pks) {
    inputIdPKS.value = pks.id;
    inputNamaPKS.value = pks.nama_pks || '';
    inputKabupatenPKS.value = pks.kabupaten || '';
    inputLatitudePKS.value = pks.latitude ?? '';
    inputLongitudePKS.value = pks.longitude ?? '';

    tombolSimpanPKS.textContent = 'Perbarui Lokasi PKS';

    formPKS.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });

    console.log('Mengedit data PKS ID:', pks.id);
}


// =====================================
// DELETE: MENGHAPUS DATA PKS
// =====================================

function hapusDataPKS(id, nama) {
    const konfirmasi = confirm(
        'Apakah kamu yakin ingin menghapus data "' + nama + '"?'
    );

    if (!konfirmasi) return;

    fetch(`${API_PKS}/${id}`, {
        method: 'DELETE'
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Gagal menghapus data PKS');
            }

            return response.json();
        })
        .then(result => {
            if (result.status !== 'success') {
                throw new Error(result.message || 'Penghapusan gagal');
            }

            alert('Data PKS berhasil dihapus!');

            resetFormPKS();
            tampilkanDaftarPKS();
        })
        .catch(error => {
            console.error('Gagal menghapus data PKS:', error);
            alert('Gagal menghapus data PKS. Periksa Console dan server API.');
        });
}


// =====================================
// RESET: MEMBERSIHKAN FORM
// =====================================

function resetFormPKS() {
    formPKS.reset();
    inputIdPKS.value = '';

    tombolSimpanPKS.textContent = 'Tambah Lokasi PKS';
}

tombolResetPKS.addEventListener('click', resetFormPKS);


// =====================================
// MEMUAT DATA PKS SAAT HALAMAN DIBUKA
// =====================================

tampilkanDaftarPKS();
