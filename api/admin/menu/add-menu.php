<?php
ob_start(); 
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../../../connection.php';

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
    
    $stmt->execute();
    
    echo json_encode([
        'success' => true, 
        'id' => $conn->lastInsertId(),
        'message' => 'Data berhasil masuk ke Supabase'
    ]);

} catch (PDOException $e) {
    echo json_encode([
        'success' => false, 
        'error' => 'Database Error: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false, 
        'error' => 'General Error: ' . $e->getMessage()
    ]);
}
exit;
?>