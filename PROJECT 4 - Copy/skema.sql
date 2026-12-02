CREATE DATABASE IF NOT EXISTS pendataan_siswa
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE pendataan_siswa;

-- TABEL USERS
CREATE TABLE users (
    id INT NOT NULL AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    nama VARCHAR(100) NOT NULL,
    kelas VARCHAR(30) DEFAULT NULL,
    role ENUM('siswa','petugas') NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY username (username)
) ENGINE=InnoDB


-- TABEL PENGAJUAN
CREATE TABLE pengajuan (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    alamat TEXT,
    status_tinggal ENUM(
        'bersama_orang_tua',
        'wali_keluarga',
        'kos',
        'lainnya',
        'tidak_ingin_menjawab'
    ) DEFAULT NULL,
    kondisi_hunian ENUM(
        'layak',
        'cukup',
        'perlu_perbaikan',
        'tidak_ingin_menjawab'
    ) DEFAULT NULL,
    kondisi_keluarga ENUM(
        'tinggal_dengan_orang_tua',
        'salah_satu_orang_tua',
        'wali_keluarga',
        'lainnya',
        'tidak_ingin_menjawab'
    ) DEFAULT NULL,
    kendala TEXT,
    foto VARCHAR(255) DEFAULT NULL,
    status ENUM(
        'belum_ditinjau',
        'perlu_komunikasi',
        'dirujuk_bk',
        'dalam_pendampingan',
        'selesai'
    ) DEFAULT 'belum_ditinjau',
    pesan_siswa TEXT,
    catatan_internal TEXT,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY user_id (user_id),
    CONSTRAINT pengajuan_ibfk_1
        FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- TABEL AUDIT LOG
CREATE TABLE audit_log (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    pengajuan_id INT DEFAULT NULL,
    aksi ENUM('login','lihat','ubah','ekspor') NOT NULL,
    waktu TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY user_id (user_id),
    KEY pengajuan_id (pengajuan_id),
    CONSTRAINT audit_log_ibfk_1
        FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT audit_log_ibfk_2
        FOREIGN KEY (pengajuan_id) REFERENCES pengajuan (id)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;
