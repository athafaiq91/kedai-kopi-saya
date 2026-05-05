<?php
ob_start();
error_reporting(0);
ini_set('display_errors', 0);

require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../../../connection.php';

if (ob_get_length()) ob_clean();

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

$id = intval($input['id'] ?? 0);
$status = trim($input['status'] ?? '');

if ($id <= 0 || !in_array($status, ['pending', 'completed'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'ID order atau status tidak valid']);
    exit;
}

try {
    if (!$conn) {
        throw new Exception("Koneksi database tidak tersedia.");
    }

    $sql = "UPDATE orders SET status = :status WHERE id = :id";
    $stmt = $conn->prepare($sql);
    
    $stmt->bindParam(':status', $status);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    
    if ($stmt->execute()) {
        $affectedRows = $stmt->rowCount();
        
        if ($affectedRows > 0) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Order tidak ditemukan atau status tidak berubah']);
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal update database']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>