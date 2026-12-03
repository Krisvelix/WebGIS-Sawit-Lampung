# WebGIS Kelapa Sawit Provinsi Lampung

**Analisis Spasial Keseimbangan Pasokan TBS Sawit Rakyat, Kapasitas Olah Pabrik Kelapa Sawit, dan Variasi Curah Hujan Bulanan**

## 1. Informasi Proyek

- **Tema:** Kelapa sawit dan curah hujan
- **Wilayah studi:** Provinsi Lampung
- **Unit analisis:** Kabupaten/kota
- **Teknologi:** QGIS, Leaflet, HTML, CSS, JavaScript, Node.js, Express, PostgreSQL, dan PostGIS.

## 2. Fitur Aplikasi

- Visualisasi batas kabupaten/kota Provinsi Lampung.
- Visualisasi lokasi Pabrik Kelapa Sawit (PKS).
- Verifikasi koordinat dan kelayakan lokasi PKS untuk dipetakan.
- Visualisasi luas areal dan produksi kelapa sawit.
- Visualisasi curah hujan CHIRPS bulanan tahun 2026.
- Analisis jangkauan PKS menggunakan buffer 1.000 meter dan 3.000 meter.
- Visualisasi hasil analisis spasial.
- Pengelolaan data lokasi PKS melalui fitur CRUD (tambah, lihat, ubah, dan hapus).

## 3. Teknologi

| Teknologi | Kegunaan |
|---|---|
| QGIS | Pengolahan dan analisis spasial |
| Leaflet | Peta interaktif |
| HTML, CSS, JavaScript | Antarmuka aplikasi |
| Node.js dan Express | Backend dan REST API |
| PostgreSQL | Basis data |
| PostGIS | Pengelolaan data spasial |
| GeoJSON dan GeoPackage | Format data spasial |

## 4. Struktur Folder

```text
WebGIS_Sawit_IK19/
├── Data/
├── Hasil_Analisis/
├── backend/
│   ├── .env.example
│   ├── db.js
│   ├── routes.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── css/
│   └── style.css
├── database/
│   └── webgis_sawit_lampung.sql.gz
├── js/
│   └── script.js
├── index.html
├── .gitignore
└── README.md
```

## 5. Persyaratan Sistem

- Node.js dan npm
- PostgreSQL
- Ekstensi PostGIS
- Python 3

## 6. Cara Instalasi

### A. Persiapan Database

Buat database bernama `webgis_sawit_lampung` pada PostgreSQL.

Aktifkan ekstensi PostGIS:

```sql
CREATE EXTENSION postgis;
```

Pulihkan database dari file SQL:

```bash
gunzip -c database/webgis_sawit_lampung.sql.gz | psql -U postgres -d webgis_sawit_lampung
```

### B. Konfigurasi Backend

Masuk ke direktori backend:

```bash
cd backend
```

Salin konfigurasi:

```bash
cp .env.example .env
```

Sesuaikan konfigurasi database di file `.env` dengan PostgreSQL lokal.

### C. Instalasi dan Menjalankan Backend

```bash
npm install
npm start
```

Backend berjalan pada:

`http://localhost:3000`

### D. Menjalankan Frontend

Buka Terminal baru, masuk ke direktori utama proyek, lalu jalankan:

```bash
python3 -m http.server 8080
```

Buka aplikasi melalui:

`http://localhost:8080`

## 7. REST API

| Endpoint | Fungsi |
|---|---|
| `/api/batas-kabupaten` | Data batas kabupaten/kota |
| `/api/lokasi-pks` | Data lokasi PKS |
| `/api/produksi-sawit` | Data produksi sawit |
| `/api/luas-areal-sawit` | Data luas areal sawit |
| `/api/buffer-pks-1000m` | Hasil buffer 1 km |
| `/api/buffer-pks-3000m` | Hasil buffer 3 km |
| `/api/curah-hujan` | Data curah hujan |
| `/api/lokasi-pks-layak-peta` | Lokasi PKS yang layak dipetakan |

## 8. Screenshot Aplikasi

### Tampilan Utama WebGIS
![Tampilan Utama WebGIS](screenshot-1.png)

### Tampilan Fitur dan Peta
![Tampilan Fitur dan Peta](screenshot-2.png)

### Tampilan Analisis WebGIS
![Tampilan Analisis WebGIS](screenshot-3.png)
## 9. Repository dan Hosting

- **GitHub Repository:** Akan ditambahkan setelah repository dibuat.
- **Link Hosting:** Akan ditambahkan setelah aplikasi dipublikasikan.

## 10. Catatan

- File `.env` tidak disertakan dalam repository karena berisi konfigurasi database.
- Folder `node_modules` tidak disertakan.
- Database disediakan dalam format `.sql.gz`.
- Aplikasi membutuhkan PostgreSQL dan PostGIS untuk menjalankan backend.
