<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    if (!isset($conn)) {
        throw new Exception("Koneksi database tidak terdefinisi.");
    }

    $query = "SELECT id, name, img, price, rating FROM products ORDER BY id";
    $stmt = $conn->query($query);

    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $products = [];
    foreach ($rows as $row) {
        $products[] = [
            "id" => (int)$row['id'],
            "name" => $row['name'],
            "img" => $row['img'],
            "price" => (float)$row['price'],
            "rating" => (float)$row['rating']
        ];
    }
    
    echo json_encode($products);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Gagal memuat produk: " . $e->getMessage()
    ]);
}
?>