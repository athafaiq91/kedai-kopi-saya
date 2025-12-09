<?php
error_reporting(0);
ini_set('display_errors', 0);

<<<<<<< HEAD
require_once '../php/connection.php';
header('Content-Type: application/json');

try {
    $stmt = $conn->query("SELECT id, name, img, price FROM products ORDER BY id");
=======
require_once '../main/php/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $stmt = $conn->query("SELECT id, name, img, price, rating FROM products ORDER BY id");
>>>>>>> f0b81cbd916f0a2395bf56eff76dd8547d4a3eee
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($products as &$product) {
        $product['price'] = (float)$product['price'];
    }
    
    echo json_encode($products);
    
} catch(PDOException $e) {
<<<<<<< HEAD
    // Return empty array on error (for production)
=======
>>>>>>> f0b81cbd916f0a2395bf56eff76dd8547d4a3eee
    echo json_encode([]);
}
?>