<?php
// Gunakan path relatif yang benar: naik satu tingkat ke folder api/ untuk menemukan connection.php
require_once '../connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    if (!isset($conn)) {
        throw new Exception("Koneksi database tidak ditemukan.");
    }

    $query = "SELECT id, name, img, price FROM products ORDER BY id";
    $stmt = $conn->query($query);

    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($products);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
?>