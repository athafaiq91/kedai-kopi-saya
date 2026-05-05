<?php
if (ob_get_length()) ob_clean();
error_reporting(0);
ini_set('display_errors', 0);

require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../../../connection.php';

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$id = intval($input['id'] ?? 0);

if (!$id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid ID']);
    exit;
}

try {
    if (!$conn) {
        throw new Exception("Koneksi database tidak tersedia.");
    }

    $sql = "DELETE FROM menu_items WHERE id = :id";
    $stmt = $conn->prepare($sql);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    
    if ($stmt->execute()) {
        $affectedRows = $stmt->rowCount();
        
        if ($affectedRows > 0) {
            echo json_encode(['success' => true, 'affected' => $affectedRows]);
        } else {
            echo json_encode(['success' => false, 'error' => 'No menu item found with that ID']);
        }
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Database delete failed']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error']);
}
exit;
?>