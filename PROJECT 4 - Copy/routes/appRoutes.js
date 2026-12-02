const express = require('express');
const router = express.Router();

const controller = require('../controllers/appController');
const upload = require('../middleware/uploadMiddleware');

// Mengambil middleware dari folder middleware
const {
    harusLogin,
    harusSiswa,
    harusPetugas
} = require('../middleware/authMiddleware');

// Halaman login dan registrasi
router.get('/', controller.halamanLogin);
router.get('/register', controller.halamanRegistrasi);
router.post('/register', controller.register);
router.get('/style.css', controller.style);
router.post('/login', controller.login);

// Fitur siswa
router.get('/form-siswa', harusSiswa, controller.formSiswa);
router.get('/api/pengajuan-saya', harusSiswa, controller.pengajuanSaya);
router.post('/pengajuan', harusSiswa, upload.single('foto'), controller.simpanPengajuan);
router.get('/status-siswa', harusSiswa, controller.statusSiswa);
router.get('/api/status-siswa', harusSiswa, controller.dataStatusSiswa);

// Fitur petugas
router.get('/petugas', harusPetugas, controller.halamanPetugas);
router.get('/foto/:namaFile', harusPetugas, controller.fotoPengajuan);
router.get('/api/pengajuan', harusPetugas, controller.daftarPengajuan);
router.post('/api/pengajuan/:id', harusPetugas, controller.ubahPengajuan);
router.get('/api/statistik', harusPetugas, controller.statistik);
router.get('/ekspor-excel', harusPetugas, controller.eksporExcel);
router.get('/audit', harusPetugas, controller.halamanAudit);
router.get('/api/audit', harusPetugas, controller.dataAudit);

// Logout
router.get('/logout', harusLogin, controller.logout);

module.exports = router;
