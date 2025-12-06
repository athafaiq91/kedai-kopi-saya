<?php
// Membuat konfigurasi koneksi database
$hostname = "localhost";
$username = "root";
$password = "";
$database = "kedaikopi_db";

// Membuat koneksi
$conn = mysqli_connect($hostname, $username, $password, $database);

// Cek koneksi
if (!$conn) {
    die("Koneksi gagal: " . mysqli_connect_error());
}
?>