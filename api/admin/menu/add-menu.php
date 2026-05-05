<?php
ob_start(); 
error_reporting(0); 
ini_set('display_errors', 0);

require_once '../auth.php';
require_once '../../connection.php';

if (ob_get_length()) ob_clean(); 

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) { $input = $_POST; }

$name = trim($input['name'] ?? '');
$img = trim($input['img'] ?? ''); 

if (empty($name) || empty($img)) {
    echo json_encode(['success' => false, 'error' => 'Data tidak lengkap (Nama/Gambar kosong)']);
    exit;
}

try {
    if (!$conn) {
        throw new Exception("Koneksi database tidak tersedia.");
    }

    $sql = "INSERT INTO menu_items (name, img) VALUES (:name, :img)";
    $stmt = $conn->prepare($sql);
    
    $stmt->bindParam(':name', $name);
    $stmt->bindParam(':img', $img);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'id' => $conn->lastInsertId()]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal insert database']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>