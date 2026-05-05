<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once 'connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    if (!$conn) {
        throw new Exception("Koneksi database gagal: " . mysqli_connect_error());
    }

    $query = "SELECT id, name, img, price, rating FROM products ORDER BY id";
    $result = mysqli_query($conn, $query);

    if (!$result) {
        throw new Exception("Query gagal: " . mysqli_error($conn));
    }

    $products = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $row['id'] = (int)$row['id'];
        $row['price'] = (float)$row['price'];
        $row['rating'] = (float)$row['rating'];
        $products[] = $row;
    }
    
    echo json_encode($products);
    
} catch(Exception $e) {
    // Kirim pesan error dalam format JSON agar script.js tidak bingung
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
?>