
// Memeriksa apakah pengguna sudah login
function harusLogin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/');
    }

    next();
}

// Memeriksa apakah pengguna adalah siswa
function harusSiswa(req, res, next) {
    if (!req.session.user || req.session.user.role !== 'siswa') {
        return res.status(403).send('Akses hanya untuk siswa.');
    }

    next();
}

// Memeriksa apakah pengguna adalah petugas
function harusPetugas(req, res, next) {
    if (!req.session.user || req.session.user.role !== 'petugas') {
        return res.status(403).send('Akses hanya untuk petugas.');
    }

    next();
}

module.exports = {
    harusLogin,
    harusSiswa,
    harusPetugas
};
