
const express = require('express');
const router = express.Router();
const pool = require('./db');

// =====================================
// 1. API BATAS KABUPATEN LAMPUNG
// =====================================
router.get('/batas-kabupaten', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                wadmkk AS nama_kabupaten,
                ST_AsGeoJSON(geom)::json AS geometry
            FROM sawit.batas_lampung_web
            ORDER BY wadmkk;
        `);

        res.json({
            status: 'success',
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error mengambil batas kabupaten:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data batas kabupaten'
        });
    }
});


// =====================================
// 2. API LOKASI PKS
// =====================================
router.get('/lokasi-pks', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                "nama_PKS" AS nama_pks,
                kabupaten,
                latitude,
                longitude,
                status_verifikasi,
                sumber_koordinat,
                ST_AsGeoJSON(geom)::json AS geometry
            FROM sawit.lokasi_pks_lampung
            ORDER BY "nama_PKS";
        `);

        res.json({
            status: 'success',
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error mengambil lokasi PKS:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data lokasi PKS'
        });
    }
});


// =====================================
// 3. API PRODUKSI SAWIT 2023
// =====================================
router.get('/produksi-sawit', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                wadmkk AS nama_kabupaten,
                tahun_2023 AS produksi_2023,
                ST_AsGeoJSON(geom)::json AS geometry
            FROM sawit.produksi_sawit_lampung
            ORDER BY wadmkk;
        `);

        res.json({
            status: 'success',
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error mengambil produksi sawit:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data produksi sawit'
        });
    }
});


// =====================================
// 4. API LUAS AREAL SAWIT 2019–2023
// =====================================
router.get('/luas-areal-sawit', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                nama_kabupaten_kota,
                tahun_2019,
                tahun_2020,
                tahun_2021,
                tahun_2022,
                tahun_2023,
                satuan,
                ST_AsGeoJSON(geom)::json AS geometry
            FROM sawit.luas_areal_sawit_lampung
            ORDER BY nama_kabupaten_kota;
        `);

        res.json({
            status: 'success',
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error mengambil luas areal sawit:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data luas areal sawit'
        });
    }
});


// =====================================
// 5. API BUFFER PKS 1000 METER
// =====================================
router.get('/buffer-pks-1000m', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                "nama_PKS" AS nama_pks,
                kabupaten,
                ST_AsGeoJSON(geom)::json AS geometry
            FROM sawit.buffer_pks_1000m_layak
            ORDER BY id;
        `);

        res.json({
            status: 'success',
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error mengambil buffer PKS 1000m:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data buffer PKS 1000m'
        });
    }
});


// =====================================
// 6. API BUFFER PKS 3000 METER
// =====================================
router.get('/buffer-pks-3000m', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                "nama_PKS" AS nama_pks,
                kabupaten,
                ST_AsGeoJSON(geom)::json AS geometry
            FROM sawit.buffer_pks_3000m_layak
            ORDER BY id;
        `);

        res.json({
            status: 'success',
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error mengambil buffer PKS 3000m:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data buffer PKS 3000m'
        });
    }
});


// =====================================
// 7. API CURAH HUJAN CHIRPS
// =====================================
router.get('/curah-hujan', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                wadmkk AS nama_kabupaten,
                "Jan_.mean" AS januari,
                "feb_.mean" AS februari,
                mar_mean AS maret,
                apr_mean AS april,
                mei_mean AS mei,
                ST_AsGeoJSON(geom)::json AS geometry
            FROM sawit.curah_hujan_chirps_lampung
            ORDER BY wadmkk;
        `);

        res.json({
            status: 'success',
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error mengambil curah hujan CHIRPS:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data curah hujan CHIRPS'
        });
    }
});


// =====================================
// 8. API CREATE - TAMBAH LOKASI PKS
// =====================================
router.post('/lokasi-pks', async (req, res) => {
    try {
        const {
            nama_pks,
            kabupaten,
            latitude,
            longitude,
            status_verifikasi,
            sumber_koordinat
        } = req.body;

        if (
            !nama_pks ||
            !kabupaten ||
            latitude === undefined ||
            longitude === undefined
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Nama PKS, kabupaten, latitude, dan longitude wajib diisi'
            });
        }

        const lat = Number(latitude);
        const lon = Number(longitude);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 || lat > 90 ||
            lon < -180 || lon > 180
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Koordinat latitude atau longitude tidak valid'
            });
        }

        const result = await pool.query(`
            INSERT INTO sawit.lokasi_pks_lampung (
                "nama_PKS",
                kabupaten,
                latitude,
                longitude,
                status_verifikasi,
                sumber_koordinat,
                geom
            )
            VALUES (
                $1, $2, $3, $4, $5, $6,
                ST_SetSRID(ST_MakePoint($4, $3), 4326)
            )
            RETURNING
                id,
                "nama_PKS" AS nama_pks,
                kabupaten,
                latitude,
                longitude,
                status_verifikasi,
                sumber_koordinat;
        `, [
            nama_pks.trim(),
            kabupaten.trim(),
            lat,
            lon,
            status_verifikasi || 'Belum diverifikasi',
            sumber_koordinat || 'Input WebGIS'
        ]);

        res.status(201).json({
            status: 'success',
            message: 'Lokasi PKS berhasil ditambahkan',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error menambahkan lokasi PKS:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal menambahkan lokasi PKS'
        });
    }
});


// =====================================
// 9. API UPDATE - EDIT LOKASI PKS
// =====================================
router.put('/lokasi-pks/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nama_pks,
            kabupaten,
            latitude,
            longitude,
            status_verifikasi,
            sumber_koordinat
        } = req.body;

        const lat = Number(latitude);
        const lon = Number(longitude);

        if (
            !nama_pks ||
            !kabupaten ||
            latitude === undefined ||
            longitude === undefined ||
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 || lat > 90 ||
            lon < -180 || lon > 180
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Data PKS atau koordinat tidak valid'
            });
        }

        const result = await pool.query(`
            UPDATE sawit.lokasi_pks_lampung
            SET
                "nama_PKS" = $1,
                kabupaten = $2,
                latitude = $3,
                longitude = $4,
                status_verifikasi = $5,
                sumber_koordinat = $6,
                geom = ST_SetSRID(ST_MakePoint($4, $3), 4326)
            WHERE id = $7
            RETURNING
                id,
                "nama_PKS" AS nama_pks,
                kabupaten,
                latitude,
                longitude,
                status_verifikasi,
                sumber_koordinat;
        `, [
            nama_pks.trim(),
            kabupaten.trim(),
            lat,
            lon,
            status_verifikasi || 'Belum diverifikasi',
            sumber_koordinat || 'Input WebGIS',
            id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Data PKS tidak ditemukan'
            });
        }

        res.json({
            status: 'success',
            message: 'Data PKS berhasil diperbarui',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error memperbarui lokasi PKS:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal memperbarui data PKS'
        });
    }
});


// =====================================
// 10. API DELETE - HAPUS LOKASI PKS
// =====================================
router.delete('/lokasi-pks/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(`
            DELETE FROM sawit.lokasi_pks_lampung
            WHERE id = $1
            RETURNING id, "nama_PKS" AS nama_pks;
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Data PKS tidak ditemukan'
            });
        }

        res.json({
            status: 'success',
            message: 'Data PKS berhasil dihapus',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error menghapus lokasi PKS:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal menghapus lokasi PKS'
        });
    }
});


// =====================================
// 11. API PKS LAYAK DIPETAKAN
// =====================================
router.get('/lokasi-pks-layak-peta', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                "nama_PKS" AS nama_pks,
                kabupaten,
                ST_AsGeoJSON(geom)::json AS geometry
            FROM sawit.lokasi_pks_layak_peta
            ORDER BY id;
        `);

        res.json({
            status: 'success',
            total: result.rows.length,
            data: result.rows
        });
    } catch (error) {
        console.error('Error mengambil PKS layak peta:', error);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data PKS layak peta'
        });
    }
});


// =====================================
// EXPORT ROUTER
// =====================================
module.exports = router;
