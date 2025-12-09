<?php
error_reporting(0);
ini_set('display_errors', 0);

require_once '../main/php/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $stmt = $conn->query("SELECT id, name, img, price, rating FROM products ORDER BY id");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($products as &$product) {
        $product['price'] = (float)$product['price'];
    }
    
    echo json_encode($products);
    
} catch(PDOException $e) {
    echo json_encode([]);
}
?>