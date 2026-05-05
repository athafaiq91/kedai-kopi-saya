<?php
ob_start();
error_reporting(0);
ini_set('display_errors', 0);

require_once '../auth.php';
require_once '../../../main/php/connection.php';

if (ob_get_length()) ob_clean();

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

$id = intval($input['id'] ?? 0);
$status = trim($input['status'] ?? '');

// Validasi input
if ($id <= 0 || !in_array($status, ['pending', 'completed'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'ID order atau status tidak valid']);
    exit;
}

try {
    $stmt = mysqli_prepare($conn, "UPDATE orders SET status = ? WHERE id = ?");
    
    mysqli_stmt_bind_param($stmt, "si", $status, $id);
    
    if (mysqli_stmt_execute($stmt)) {
        $affectedRows = mysqli_stmt_affected_rows($stmt);
        
        if ($affectedRows > 0) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Order tidak ditemukan atau status tidak berubah']);
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal update database']);
    }
    
    mysqli_stmt_close($stmt);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>