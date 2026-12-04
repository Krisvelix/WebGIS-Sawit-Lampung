
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./db');
const routes = require('./routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', routes);

app.get('/', (req, res) => {
    res.json({
        message: 'WebGIS Sawit Lampung API aktif'
    });
});

app.get('/api/health', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                current_database() AS database,
                PostGIS_Full_Version() AS postgis
        `);

        res.json({
            status: 'success',
            message: 'Backend terhubung ke PostgreSQL dan PostGIS',
            database: result.rows[0].database,
            postgis: result.rows[0].postgis
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: 'error',
            message: 'Koneksi database gagal'
        });
    }
});

// Untuk menjalankan secara lokal
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`WebGIS API berjalan pada port ${PORT}`);
    });
}

// Untuk deployment Vercel
module.exports = app;
