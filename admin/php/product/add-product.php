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
    $stmt = mysqli_prepare($conn, "INSERT INTO products (name, img, price, rating) VALUES (?, ?, ?, ?)");
    
    mysqli_stmt_bind_param($stmt, "ssdd", $name, $img, $price, $rating);
    
    if (mysqli_stmt_execute($stmt)) {
        echo json_encode(['success' => true, 'id' => mysqli_insert_id($conn)]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal insert database']);
    }
    
    mysqli_stmt_close($stmt);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>