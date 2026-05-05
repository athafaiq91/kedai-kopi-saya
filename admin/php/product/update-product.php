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
    $stmt = mysqli_prepare($conn, "UPDATE products SET name = ?, img = ?, price = ?, rating = ? WHERE id = ?");
    
    mysqli_stmt_bind_param($stmt, "ssddi", $name, $img, $price, $rating, $id);
    
    if (mysqli_stmt_execute($stmt)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal update database']);
    }
    
    mysqli_stmt_close($stmt);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>