# Kaffa Mystique

Platform e-commerce kedai kopi yang memungkinkan pelanggan melihat menu minuman, membeli produk biji kopi melalui keranjang belanja, melakukan checkout, dan mengirim pesan kontak. Proyek ini dilengkapi dashboard admin terpisah untuk mengelola produk, menu, pesanan, serta pesan masuk.

## Fitur Utama

### Sisi Pelanggan (`main/index.html`)

1. Tampilan responsif yang menyesuaikan berbagai ukuran layar.
2. Keranjang belanja menggunakan Alpine.js Store untuk menambah item, mengurangi jumlah, dan menghitung total harga.
3. Form checkout untuk memasukkan nama, email, dan nomor telepon pelanggan sebelum pesanan disimpan ke database.
4. Form kontak untuk menyimpan pesan pelanggan ke database.
5. Menu minuman dan produk biji kopi dimuat secara dinamis dari Supabase melalui API PHP.

### Sisi Admin (`admin/index.html`)

1. Halaman login terpisah menggunakan autentikasi sesi PHP dari tabel `users`.
2. CRUD produk biji kopi (tambah, edit, hapus) lengkap dengan nama, harga, rating, dan unggah gambar ke Cloudinary.
3. CRUD menu minuman (tambah, edit, hapus) lengkap dengan unggah gambar ke Cloudinary.
4. Kelola pesanan untuk melihat daftar transaksi dan memperbarui status antara `pending` dan `completed`.
5. Kelola pesan untuk melihat dan menghapus pesan masuk dari formulir kontak.

## Teknologi yang Digunakan

1. Frontend: HTML5, CSS3, JavaScript (Vanilla)
2. Library Frontend: Alpine.js dan Feather Icons
3. Backend: PHP (Native) dengan koneksi PDO PostgreSQL
4. Database: Supabase (PostgreSQL)
5. Penyimpanan Media: Cloudinary API
6. Hosting: Vercel dengan runtime `vercel-php@0.7.1`

## Struktur Proyek

```text
.
├── admin/
│   ├── css/
│   │   └── main.css
│   ├── js/
│   │   └── main.js
│   └── index.html
├── api/
│   ├── admin/
│   │   ├── auth.php
│   │   ├── general/
│   │   │   ├── check-session.php
│   │   │   ├── login.php
│   │   │   └── logout.php
│   │   ├── menu/
│   │   │   ├── add-menu.php
│   │   │   ├── delete-menu.php
│   │   │   ├── get-menu.php
│   │   │   ├── update-menu.php
│   │   │   └── upload-menu-image.php
│   │   ├── message/
│   │   │   ├── delete-message.php
│   │   │   └── get-messages.php
│   │   ├── order/
│   │   │   ├── delete-order.php
│   │   │   ├── get-orders.php
│   │   │   └── update-order-status.php
│   │   └── product/
│   │       ├── add-product.php
│   │       ├── delete-product.php
│   │       ├── get-products.php
│   │       ├── update-product.php
│   │       └── upload-product-image.php
│   ├── main/
│   │   ├── logout.php
│   │   ├── place-order.php
│   │   ├── products.php
│   │   └── submit-contact.php
│   ├── connection.php
│   ├── menu.php
│   └── products.php
├── img/
│   ├── feather-sprite.svg
│   ├── header-bg.jpeg
│   ├── header-bg.svg
│   ├── splash.svg
│   └── tentang-kami.jpg
├── main/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── index.html
├── .gitignore
├── README.md
└── vercel.json
```

## Instalasi dan Konfigurasi

### Persyaratan

1. Akun Supabase (PostgreSQL).
2. Akun Cloudinary untuk penyimpanan gambar produk dan menu.
3. Akun Vercel atau server PHP lokal dengan ekstensi `pdo_pgsql` dan `curl`.

### Environment Variables

Atur variabel lingkungan berikut di pengaturan Vercel atau server lokal Anda:

```env
DB_HOST=your_supabase_host
DB_PORT=5432
DB_NAME=postgres
DB_USER=your_supabase_user
DB_PASS=your_supabase_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Skema Tabel Database (Supabase / PostgreSQL)

Buat lima tabel berikut di Supabase:

| Tabel | Kolom Utama |
| :--- | :--- |
| `users` | `id`, `name`, `username`, `password` |
| `products` | `id`, `name`, `img`, `price`, `rating` |
| `menu_items` | `id`, `name`, `img` |
| `orders` | `id`, `name`, `email`, `phone`, `total_price`, `items`, `status`, `created_at` |
| `messages` | `id`, `name`, `email`, `phone`, `message`, `is_read`, `created_at` |

### Daftar Endpoint API

#### Publik (`api/`)
* `GET /api/menu.php` untuk mengambil daftar menu minuman.
* `GET /api/products.php` untuk mengambil daftar produk biji kopi.
* `GET /api/main/products.php` untuk mengambil ringkasan produk (id, name, img, price).
* `POST /api/main/place-order.php` untuk menyimpan pesanan checkout pelanggan.
* `POST /api/main/submit-contact.php` untuk menyimpan pesan dari formulir kontak.
* `POST /api/main/logout.php` untuk mengakhiri sesi.

#### Admin (`api/admin/`)
* `POST /api/admin/general/login.php` untuk autentikasi admin.
* `GET /api/admin/general/check-session.php` untuk memeriksa status sesi login admin.
* `POST /api/admin/general/logout.php` untuk logout admin.
* `GET /api/admin/product/get-products.php`, `POST /api/admin/product/add-product.php`, `POST /api/admin/product/update-product.php`, `POST /api/admin/product/delete-product.php`, `POST /api/admin/product/upload-product-image.php` untuk pengelolaan produk.
* `GET /api/admin/menu/get-menu.php`, `POST /api/admin/menu/add-menu.php`, `POST /api/admin/menu/update-menu.php`, `POST /api/admin/menu/delete-menu.php`, `POST /api/admin/menu/upload-menu-image.php` untuk pengelolaan menu.
* `GET /api/admin/order/get-orders.php`, `POST /api/admin/order/update-order-status.php`, `POST /api/admin/order/delete-order.php` untuk pengelolaan pesanan.
* `GET /api/admin/message/get-messages.php`, `POST /api/admin/message/delete-message.php` untuk pengelolaan pesan masuk.

### Routing dan Akses

Konfigurasi di `vercel.json` memetakan rute berikut:

1. `/` mengarah ke `main/index.html` (halaman pelanggan).
2. `/admin` mengarah ke `admin/index.html` (dashboard admin).
3. `/api/*` mengarah ke endpoint backend PHP.

### Akses Admin

Dashboard admin dapat diakses melalui `[URL_PROYEK]/admin`. Kredensial login dibaca dari tabel `users` di database Supabase melalui endpoint `api/admin/general/login.php`.

Dibuat oleh Kelompok 2 | © 2025
