
const bcrypt = require('bcrypt');
const db = require('./db');

async function buatAkun() {
    const akun = [
        {
            username: 'siswa1',
            password: 'siswa123',
            nama: 'Siswa Satu',
            kelas: 'XI RPL',
            role: 'siswa'
        },
        {
            username: 'siswa2',
            password: 'siswa123',
            nama: 'Siswa Dua',
            kelas: 'XI RPL',
            role: 'siswa'
        },
        {
            username: 'petugas1',
            password: 'petugas123',
            nama: 'Petugas Sekolah',
            kelas: null,
            role: 'petugas'
        }
    ];

    for (const data of akun) {
        const hash = await bcrypt.hash(data.password, 10);

        db.query(
            'INSERT INTO users (username, password, nama, kelas, role) VALUES (?, ?, ?, ?, ?)',
            [data.username, hash, data.nama, data.kelas, data.role],
            (err) => {
                if (err) {
                    console.log('Gagal menambahkan:', data.username, err.message);
                } else {
                    console.log('Akun berhasil dibuat:', data.username);
                }
            }
        );
    }
}

buatAkun();
