<?php
require_once 'auth.php';
require_once 'connection.php';

header('Content-Type: application/json');

try {
    $stmt = $conn->query("SELECT id, name, img, price FROM products ORDER BY id");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($products);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>