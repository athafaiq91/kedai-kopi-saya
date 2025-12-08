<?php
error_reporting(0);
ini_set('display_errors', 0);

require_once '../php/connection.php';
header('Content-Type: application/json');

try {
    $stmt = $conn->query("SELECT id, name, img, price FROM products ORDER BY id");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($products as &$product) {
        $product['price'] = (float)$product['price'];
    }
    
    echo json_encode($products);
    
} catch(PDOException $e) {
    // Return empty array on error (for production)
    echo json_encode([]);
}
?>