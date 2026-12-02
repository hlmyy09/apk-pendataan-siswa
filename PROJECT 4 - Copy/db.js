const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pendataan_siswa'
});

db.connect((err) => {
    if (err) {
        console.log('Koneksi database gagal:', err);
    } else {
        console.log('Berhasil terhubung ke database MySQL');
    }
});

module.exports = db;