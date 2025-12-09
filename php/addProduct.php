<?php
// Mencegah output HTML liar
ob_start(); 
error_reporting(0); // Sembunyikan warning PHP di output
ini_set('display_errors', 0);

require_once 'auth.php';
require_once 'connection.php';

// Bersihkan buffer output sebelum kirim JSON
if (ob_get_length()) ob_clean(); 

header('Content-Type: application/json');

// Terima data JSON dari JS
$input = json_decode(file_get_contents('php://input'), true);

// Jika decode gagal, cek apakah data dikirim sebagai POST biasa (fallback)
if (!$input) {
    $input = $_POST; 
}

$name = trim($input['name'] ?? '');
$img = trim($input['img'] ?? ''); 
$price = floatval($input['price'] ?? 0);

if (empty($name) || empty($img) || $price <= 0) {
    echo json_encode(['success' => false, 'error' => 'Data tidak lengkap (Nama/Gambar/Harga kosong)']);
    exit;
}

try {
    $stmt = $conn->prepare("INSERT INTO products (name, img, price) VALUES (?, ?, ?)");
    if ($stmt->execute([$name, $img, $price])) {
        echo json_encode(['success' => true, 'id' => $conn->lastInsertId()]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal insert database']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>