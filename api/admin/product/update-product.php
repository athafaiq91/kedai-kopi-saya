<?php
ob_start();
error_reporting(0);
ini_set('display_errors', 0);

require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../../../connection.php';

if (ob_get_length()) ob_clean();

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    $input = $_POST;
}

$id = intval($input['id'] ?? 0);
$name = trim($input['name'] ?? '');
$img = trim($input['img'] ?? '');
$price = floatval($input['price'] ?? 0);
$rating = floatval($input['rating'] ?? 5.0); 

if ($id <= 0 || empty($name) || empty($img) || $price <= 0) {
    echo json_encode(['success' => false, 'error' => 'Data input tidak valid']);
    exit;
}

try {
    if (!$conn) {
        throw new Exception("Koneksi database tidak tersedia.");
    }

    $sql = "UPDATE products SET name = :name, img = :img, price = :price, rating = :rating WHERE id = :id";
    $stmt = $conn->prepare($sql);
    
    $stmt->bindParam(':name', $name);
    $stmt->bindParam(':img', $img);
    $stmt->bindParam(':price', $price);
    $stmt->bindParam(':rating', $rating);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal update database']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>