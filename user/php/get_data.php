<?php
require 'connection.php'; // Pakai file koneksi yang sudah ada di user

header('Content-Type: application/json');

// Ambil data produk
$products = mysqli_query($conn, "SELECT * FROM products");
$rows_products = [];
while($row = mysqli_fetch_assoc($products)) {
    $rows_products[] = $row;
}

// Ambil data menu
$menu = mysqli_query($conn, "SELECT * FROM menu");
$rows_menu = [];
while($row = mysqli_fetch_assoc($menu)) {
    $rows_menu[] = $row;
}

// Gabungkan dan kirim sebagai JSON
echo json_encode([
    'products' => $rows_products,
    'menu' => $rows_menu
]);
?>