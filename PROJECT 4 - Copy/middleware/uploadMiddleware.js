
const multer = require('multer');
const path = require('path');

// Menentukan lokasi penyimpanan foto
const storage = multer.diskStorage({
    destination: function (req, file, callback) {
        callback(null, 'uploads/');
    },
    filename: function (req, file, callback) {
        const namaFile = Date.now() + path.extname(file.originalname);
        callback(null, namaFile);
    }
});

// Membatasi jenis dan ukuran foto
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: function (req, file, callback) {
        const jenisDiizinkan = ['image/jpeg', 'image/png', 'image/webp'];

        if (jenisDiizinkan.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(new Error('Foto harus berformat JPG, PNG, atau WEBP.'));
        }
    }
});

module.exports = upload;
