<?php
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../../../connection.php';

header('Content-Type: application/json');

try {
    if (!$conn) {
        throw new Exception("Koneksi database tidak tersedia.");
    }

    $query = "SELECT id, name, img, price, rating FROM products ORDER BY id";
    $stmt = $conn->query($query);

    $products = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $row['id'] = (int)$row['id'];
        $row['price'] = (float)$row['price'];
        $row['rating'] = (float)$row['rating'];
        $products[] = $row;
    }
    
    echo json_encode($products);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>