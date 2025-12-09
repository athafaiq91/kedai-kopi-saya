<?php
ob_start();
error_reporting(0);
ini_set('display_errors', 0);

require_once '../auth.php';
require_once '../../../main/php/connection.php';

if (ob_get_length()) ob_clean();

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

// Fallback jika JSON gagal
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
    // Tambahkan rating ke klausa SET
    $stmt = $conn->prepare("UPDATE products SET name = ?, img = ?, price = ?, rating = ? WHERE id = ?");
    if ($stmt->execute([$name, $img, $price, $rating, $id])) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal update database']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>