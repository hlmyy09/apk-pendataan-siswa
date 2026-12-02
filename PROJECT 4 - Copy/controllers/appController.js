const bcrypt = require('bcrypt');
const ExcelJS = require('exceljs');
const db = require('../db');
const path = require('path');

// Mencatat aktivitas pengguna
function catatAudit(userId, pengajuanId, aksi) {
    db.query(
        'INSERT INTO audit_log (user_id, pengajuan_id, aksi) VALUES (?, ?, ?)',
        [userId, pengajuanId, aksi],
        (err) => {
            if (err) {
                console.log('Gagal mencatat audit:', err.message);
            }
        }
    );
}

// Halaman login
exports.halamanLogin = (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
};

// File CSS
exports.style = (req, res) => {
    res.sendFile(path.join(__dirname, '../style.css'));
};

// Halaman registrasi
exports.halamanRegistrasi = (req, res) => {
    res.sendFile(path.join(__dirname, '../register.html'));
};

// Proses registrasi akun siswa
exports.register = (req, res) => {
    const { nama, username, kelas, password, konfirmasi_password } = req.body;

    if (!nama || !username || !kelas || !password || !konfirmasi_password) {
        return res.status(400).send('Semua data wajib diisi.');
    }

    if (password !== konfirmasi_password) {
        return res.status(400).send('Konfirmasi password tidak cocok.');
    }

    if (password.length < 8) {
        return res.status(400).send('Password minimal 8 karakter.');
    }

    db.query(
        'SELECT id FROM users WHERE username = ?',
        [username],
        async (err, hasil) => {
            if (err) {
                return res.status(500).send('Terjadi kesalahan server.');
            }

            if (hasil.length > 0) {
                return res.status(409).send('Username sudah digunakan.');
            }

            try {
                const hash = await bcrypt.hash(password, 10);

                db.query(
                    `INSERT INTO users (username, password, nama, kelas, role)
                    VALUES (?, ?, ?, ?, ?)`,
                    [username.trim(), hash, nama.trim(), kelas.trim(), 'siswa'],
                    (err, hasil) => {
                        if (err) {
                            return res.status(500).send('Gagal membuat akun.');
                        }

                        req.session.regenerate((err) => {
                            if (err) {
                                return res.status(500).send('Akun berhasil dibuat, tetapi sesi login gagal.');
                            }

                            req.session.user = {
                                id: hasil.insertId,
                                username: username.trim(),
                                nama: nama.trim(),
                                role: 'siswa'
                            };

                            catatAudit(hasil.insertId, null, 'login');
                            res.redirect('/form-siswa');
                        });
                    }
                );

            } catch (error) {
                res.status(500).send('Gagal memproses password.');
            }
        }
    );
};

// Proses login
exports.login = (req, res) => {
    const { username, password } = req.body;

    db.query(
        'SELECT * FROM users WHERE username = ?',
        [username],
        async (err, hasil) => {
            if (err) {
                return res.status(500).send('Terjadi kesalahan server.');
            }

            if (hasil.length === 0) {
                return res.status(401).send('Username atau password salah.');
            }

            const user = hasil[0];
            const cocok = await bcrypt.compare(password, user.password);

            if (!cocok) {
                return res.status(401).send('Username atau password salah.');
            }

            req.session.regenerate((err) => {
                if (err) {
                    return res.status(500).send('Gagal membuat sesi login.');
                }

                req.session.user = {
                    id: user.id,
                    username: user.username,
                    nama: user.nama,
                    role: user.role
                };

                catatAudit(user.id, null, 'login');

                if (user.role === 'siswa') {
                    return res.redirect('/form-siswa');
                }

                res.redirect('/petugas');
            });
        }
    );
};

// Halaman formulir siswa
exports.formSiswa = (req, res) => {
    catatAudit(req.session.user.id, null, 'lihat');
    res.sendFile(path.join(__dirname, '../form-siswa.html'));
};

// Mengambil data pengajuan milik siswa
exports.pengajuanSaya = (req, res) => {
    const userId = req.session.user.id;

    db.query(
        `SELECT id, alamat, status_tinggal, kondisi_hunian,
        kondisi_keluarga, kendala
        FROM pengajuan WHERE user_id = ?`,
        [userId],
        (err, hasil) => {
            if (err) {
                return res.status(500).json({ pesan: 'Gagal mengambil data.' });
            }

            catatAudit(
                userId,
                hasil.length > 0 ? hasil[0].id : null,
                'lihat'
            );

            res.json(hasil.length > 0 ? hasil[0] : null);
        }
    );
};

// Menyimpan atau mengedit pengajuan siswa
exports.simpanPengajuan = (req, res) => {
    const {
        alamat,
        status_tinggal,
        kondisi_hunian,
        kondisi_keluarga,
        kendala
    } = req.body;

    const pilihanTinggal = [
        'bersama_orang_tua',
        'wali_keluarga',
        'kos',
        'lainnya',
        'tidak_ingin_menjawab'
    ];

    const pilihanHunian = [
        'layak',
        'cukup',
        'perlu_perbaikan',
        'tidak_ingin_menjawab'
    ];

    const pilihanKeluarga = [
        'tinggal_dengan_orang_tua',
        'salah_satu_orang_tua',
        'wali_keluarga',
        'lainnya',
        'tidak_ingin_menjawab'
    ];

    if (
        typeof alamat !== 'string' ||
        alamat.trim() === '' ||
        !pilihanTinggal.includes(status_tinggal) ||
        !pilihanHunian.includes(kondisi_hunian) ||
        !pilihanKeluarga.includes(kondisi_keluarga) ||
        typeof (kendala || '') !== 'string'
    ) {
        return res.status(400).send('Data tidak valid. Periksa kembali formulir.');
    }

    const userId = req.session.user.id;
    const foto = req.file ? req.file.filename : null;

    db.query(
        `INSERT INTO pengajuan
        (user_id, alamat, status_tinggal, kondisi_hunian,
        kondisi_keluarga, kendala, foto)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        alamat = VALUES(alamat),
        status_tinggal = VALUES(status_tinggal),
        kondisi_hunian = VALUES(kondisi_hunian),
        kondisi_keluarga = VALUES(kondisi_keluarga),
        kendala = VALUES(kendala),
        foto = COALESCE(VALUES(foto), foto)`,
        [
            userId,
            alamat.trim(),
            status_tinggal,
            kondisi_hunian,
            kondisi_keluarga,
            (kendala || '').trim(),
            foto
        ],
        (err) => {
            if (err) {
                return res.status(500).send('Gagal menyimpan pengajuan.');
            }

            db.query(
                'SELECT id FROM pengajuan WHERE user_id = ?',
                [userId],
                (err, hasil) => {
                    if (!err && hasil.length > 0) {
                        catatAudit(userId, hasil[0].id, 'ubah');
                    }

                    res.sendFile(path.join(__dirname, '../berhasil.html'));
                }
            );
        }
    );
};

// Halaman status siswa
exports.statusSiswa = (req, res) => {
    res.sendFile(path.join(__dirname, '../status-siswa.html'));
};

// Mengambil status dan pesan siswa
exports.dataStatusSiswa = (req, res) => {
    const userId = req.session.user.id;

    db.query(
        'SELECT id, status, pesan_siswa FROM pengajuan WHERE user_id = ?',
        [userId],
        (err, hasil) => {
            if (err) {
                return res.status(500).json({ pesan: 'Gagal mengambil status.' });
            }

            if (hasil.length === 0) {
                return res.json({});
            }

            catatAudit(userId, hasil[0].id, 'lihat');

            res.json({
                status: hasil[0].status,
                pesan_siswa: hasil[0].pesan_siswa
            });
        }
    );
};

// Halaman petugas
exports.halamanPetugas = (req, res) => {
    res.sendFile(path.join(__dirname, '../petugas.html'));
};

// Mengambil seluruh data pengajuan
exports.daftarPengajuan = (req, res) => {
    db.query(
        `SELECT pengajuan.id, users.nama, users.kelas,
        pengajuan.alamat, pengajuan.status_tinggal,
        pengajuan.kondisi_hunian, pengajuan.kondisi_keluarga,
        pengajuan.kendala, pengajuan.foto, pengajuan.status,
        pengajuan.pesan_siswa, pengajuan.catatan_internal
        FROM pengajuan
        JOIN users ON pengajuan.user_id = users.id
        ORDER BY pengajuan.id DESC`,
        (err, hasil) => {
            if (err) {
                return res.status(500).json({ pesan: 'Gagal mengambil data.' });
            }

            catatAudit(req.session.user.id, null, 'lihat');
            res.json(hasil);
        }
    );
};

// Mengirim foto pengajuan kepada petugas yang sudah login
exports.fotoPengajuan = (req, res) => {
    const namaFile = path.basename(req.params.namaFile);

    db.query(
        'SELECT id FROM pengajuan WHERE foto = ?',
        [namaFile],
        (err, hasil) => {
            if (err) {
                return res.status(500).send('Gagal mengambil foto.');
            }

            if (hasil.length === 0) {
                return res.status(404).send('Foto tidak ditemukan.');
            }

            res.sendFile(
                path.join(__dirname, '../uploads', namaFile),
                (err) => {
                    if (err && !res.headersSent) {
                        res.status(404).send('Foto tidak ditemukan.');
                    }
                }
            );
        }
    );
};

// Petugas mengubah status dan pesan
exports.ubahPengajuan = (req, res) => {
    const id = Number(req.params.id);

    const { status, pesan_siswa, catatan_internal } = req.body;

    const pilihanStatus = [
        'belum_ditinjau',
        'perlu_komunikasi',
        'dirujuk_bk',
        'dalam_pendampingan',
        'selesai'
    ];

    if (
        !Number.isInteger(id) ||
        id < 1 ||
        !pilihanStatus.includes(status) ||
        typeof (pesan_siswa || '') !== 'string' ||
        typeof (catatan_internal || '') !== 'string'
    ) {
        return res.status(400).json({ pesan: 'Data tidak valid.' });
    }

    db.query(
        `UPDATE pengajuan
        SET status = ?, pesan_siswa = ?, catatan_internal = ?
        WHERE id = ?`,
        [status, pesan_siswa || '', catatan_internal || '', id],
        (err, hasil) => {
            if (err) {
                return res.status(500).json({ pesan: 'Gagal mengubah data.' });
            }

            if (hasil.affectedRows === 0) {
                return res.status(404).json({ pesan: 'Pengajuan tidak ditemukan.' });
            }

            catatAudit(req.session.user.id, id, 'ubah');
            res.json({ pesan: 'Perubahan berhasil disimpan.' });
        }
    );
};

// Statistik pengajuan
exports.statistik = (req, res) => {
    db.query(
        'SELECT status, COUNT(*) AS jumlah FROM pengajuan GROUP BY status',
        (err, hasil) => {
            if (err) {
                return res.status(500).json({ pesan: 'Gagal mengambil statistik.' });
            }

            catatAudit(req.session.user.id, null, 'lihat');
            res.json(hasil);
        }
    );
};

// Ekspor statistik ke Excel
exports.eksporExcel = (req, res) => {
    db.query(
        'SELECT status, COUNT(*) AS jumlah FROM pengajuan GROUP BY status',
        async (err, hasil) => {
            if (err) {
                return res.status(500).send('Gagal membuat file Excel.');
            }

            try {
                const workbook = new ExcelJS.Workbook();
                const sheet = workbook.addWorksheet('Statistik Pengajuan');

                sheet.columns = [
                    { header: 'Status Pengajuan', key: 'status', width: 30 },
                    { header: 'Jumlah Siswa', key: 'jumlah', width: 20 }
                ];

                hasil.forEach(item => {
                    sheet.addRow({
                        status: item.status,
                        jumlah: item.jumlah
                    });
                });

                catatAudit(req.session.user.id, null, 'ekspor');

                res.setHeader(
                    'Content-Type',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                );

                res.setHeader(
                    'Content-Disposition',
                    'attachment; filename=statistik-pengajuan.xlsx'
                );

                await workbook.xlsx.write(res);
                res.end();

            } catch (error) {
                console.log(error);
                res.status(500).send('Gagal membuat file Excel.');
            }
        }
    );
};

// Halaman riwayat aktivitas
exports.halamanAudit = (req, res) => {
    res.sendFile(path.join(__dirname, '../audit.html'));
};

// Mengambil riwayat aktivitas
exports.dataAudit = (req, res) => {
    db.query(
        `SELECT users.username, audit_log.aksi,
        audit_log.pengajuan_id, audit_log.waktu
        FROM audit_log
        JOIN users ON audit_log.user_id = users.id
        ORDER BY audit_log.waktu DESC`,
        (err, hasil) => {
            if (err) {
                return res.status(500).json({ pesan: 'Gagal mengambil audit.' });
            }

            catatAudit(req.session.user.id, null, 'lihat');
            res.json(hasil);
        }
    );
};

// Logout
exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
};
