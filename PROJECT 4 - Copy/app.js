const express = require('express');
const session = require('express-session');
const routes = require('./routes/appRoutes');

const app = express();

// Membaca data dari formulir
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Mengatur session login
app.use(session({
    secret: 'aplikasi-pendataan-siswa',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// Menggunakan routes
app.use('/', routes);

// Menjalankan server
app.listen(3000, () => {
    console.log('Server berjalan di port 3000');
});
