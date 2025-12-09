<?php
ob_start(); 
error_reporting(0); 
ini_set('display_errors', 0);

require_once '../auth.php';
require_once '../../../main/php/connection.php';

if (ob_get_length()) ob_clean(); 

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    $input = $_POST; 
}

$name = trim($input['name'] ?? '');
$img = trim($input['img'] ?? ''); 
$price = floatval($input['price'] ?? 0);

$rating = floatval($input['rating'] ?? 5.0); 

if (empty($name) || empty($img) || $price <= 0) {
    echo json_encode(['success' => false, 'error' => 'Data tidak lengkap (Nama/Gambar/Harga kosong)']);
    exit;
}

try {
    $stmt = $conn->prepare("INSERT INTO products (name, img, price, rating) VALUES (?, ?, ?, ?)");
    if ($stmt->execute([$name, $img, $price, $rating])) {
        echo json_encode(['success' => true, 'id' => $conn->lastInsertId()]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal insert database']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>