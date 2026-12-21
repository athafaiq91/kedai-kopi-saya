<?php
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../../../connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    if (!$conn) {
        throw new Exception("Koneksi database tidak tersedia.");
    }

    $query = "SELECT id, name, email, phone, total_price, items, status, created_at FROM orders ORDER BY created_at DESC";
    $stmt = $conn->query($query);

    $orders = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $row['id'] = (int)$row['id'];
        $row['total_price'] = (float)$row['total_price'];
        $orders[] = $row;
    }
    
    echo json_encode($orders);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>