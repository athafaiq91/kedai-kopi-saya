<?php
require_once '../auth.php';
require_once '../../../main/php/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $stmt = $conn->query("SELECT id, name, email, phone, total_price, items, status, created_at FROM orders ORDER BY created_at DESC");
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($orders as &$order) {
        $order['total_price'] = (float)$order['total_price'];
    }
    
    echo json_encode($orders);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>