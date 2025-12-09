<?php
// api/products.php
error_reporting(0);
ini_set('display_errors', 0);

// Pastikan path ke connection benar (naik satu folder, lalu masuk php)
require_once '../php/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Agar bisa diakses dari mana saja

try {
    // Ambil data terbaru, urutkan dari yang paling baru (DESC)
    $stmt = $conn->query("SELECT id, name, img, price FROM products ORDER BY id DESC");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Konversi harga ke float agar aman di JS
    foreach ($products as &$product) {
        $product['price'] = (float)$product['price'];
    }
    
    echo json_encode($products);
    
} catch(PDOException $e) {
    echo json_encode([]);
}
?>