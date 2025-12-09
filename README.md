# README - Website Kedai Kopi

Ini adalah ringkasan dan panduan untuk proyek website kedai kopi ini.

-----

## Deskripsi Proyek

Website ini adalah platform e-commerce sederhana untuk kedai kopi, yang memungkinkan pelanggan untuk melihat menu, produk biji kopi, melakukan pemesanan (checkout), dan mengirimkan pesan kontak. Dilengkapi dengan dashboard admin terpisah untuk mengelola data produk, menu, pesanan, dan pesan masuk.

-----

## Fitur Utama

### Sisi Pelanggan (`main/index.html`)

1.  **Tampilan Responsif**: Antarmuka menyesuaikan dengan berbagai ukuran layar.
2.  **Keranjang Belanja**: Menggunakan **Alpine.js Store** untuk mengelola item di keranjang belanja, termasuk penambahan, pengurangan, dan kalkulasi total harga.
3.  **Form Checkout**: Memungkinkan pelanggan memasukkan detail mereka (Nama, Email, Telepon) untuk menyelesaikan pesanan, yang kemudian disimpan di database sebagai order `pending`.
4.  **Form Kontak**: Menyimpan pesan dari pelanggan ke database.
5.  **Integrasi Database**: Menu dan produk dimuat secara dinamis dari database melalui API PHP.

### Sisi Admin (`admin/index.html`)

1.  **Otentikasi**: Halaman login terpisah untuk akses admin.
2.  **CRUD Produk**: Mengelola produk (tambah, edit, hapus) termasuk detail nama, harga, gambar, dan rating.
3.  **CRUD Menu**: Mengelola item menu minuman (tambah, edit, hapus).
4.  **Kelola Pesanan**: Melihat daftar pesanan dan mengubah status pesanan (`pending` atau `completed`).
5.  **Kelola Pesan**: Melihat dan menghapus pesan yang dikirim melalui formulir kontak.

-----

## Teknologi yang Digunakan

1.  **Frontend**: HTML, CSS (Vanilla), JavaScript (Vanilla)
2.  **Framework/Library Frontend**:
      * **Alpine.js** (untuk interaktivitas seperti keranjang belanja).
      * **Feather Icons** (untuk ikonografi).
3.  **Backend**: PHP (Native)
4.  **Database**: MySQL/MariaDB (menggunakan **PDO** untuk koneksi).

-----

## Struktur Proyek

```
.
├── admin/
│   ├── css/
│   │   └── main.css
│   ├── js/
│   │   └── main.js
│   ├── php/
│   │   ├── auth.php
│   │   ├── general/
│   │   ├── menu/ (CRUD Menu)
│   │   ├── message/ (Kelola Pesan)
│   │   ├── order/ (Kelola Pesanan)
│   │   └── product/ (CRUD Produk)
│   └── index.html (Dashboard Admin)
├── api/
│   ├── menu.php (API Menu untuk Frontend)
│   └── products.php (API Produk untuk Frontend)
├── img/ (Aset Gambar)
│   ├── header-bg.jpeg
│   ├── menu/
│   └── products/
└── main/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── script.js
    ├── php/
    │   ├── connection.php (Konfigurasi DB)
    │   ├── place-order.php (Endpoint Checkout)
    │   └── submit-contact.php (Endpoint Kontak)
    └── index.html (Halaman Utama)
```

-----

## Instalasi & Setup

### Persyaratan

Pastikan Anda telah menginstal lingkungan server lokal (misalnya, XAMPP, Laragon, atau MAMP) dengan:

  * Web Server (Apache)
  * PHP
  * MySQL/MariaDB

### Setup Database

1.  Buka utilitas database (misalnya, phpMyAdmin).
2.  Buat database baru dengan nama: `kedaikopi_db`.
3.  Konfigurasi koneksi database berada di file `main/php/connection.php`. Secara *default*, konfigurasi menggunakan:
      * `$hostname = "localhost"`
      * `$username = "root"`
      * `$password = ""`
4.  Anda perlu membuat tabel-tabel berikut di database `kedaikopi_db`:
      * `products` (untuk produk biji kopi)
      * `menu_items` (untuk menu minuman)
      * `orders` (untuk pesanan pelanggan)
      * `messages` (untuk pesan kontak)

**Perkiraan Skema Tabel (Contoh)**:

| Tabel | Kolom Utama (Contoh) |
| :--- | :--- |
| `products` | `id`, `name`, `img`, `price`, `rating` |
| `menu_items` | `id`, `name`, `img` |
| `orders` | `id`, `name`, `email`, `phone`, `total_price`, `items` (JSON), `status`, `created_at` |
| `messages` | `id`, `name`, `email`, `phone`, `message`, `is_read`, `created_at` |

### Akses Admin

Dashboard admin dapat diakses melalui `[URL_PROYEK]/admin/index.html`.

**Kredensial Login Default**:

  * **Username**: `admin`
  * **Password**: `pass123`

Disarankan untuk mengubah kredensial ini di file `admin/php/general/login.php` setelah instalasi.

-----

Dibuat oleh Kelompok 2 | © 2025
