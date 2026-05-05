<?php
if (ob_get_length()) ob_clean();
error_reporting(0);
ini_set('display_errors', 0);

require_once '../auth.php';
require_once '../../../main/php/connection.php';

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$id = intval($input['id'] ?? 0);

if (!$id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid ID']);
    exit;
}

try {
    $stmt = mysqli_prepare($conn, "DELETE FROM products WHERE id = ?");
    
    mysqli_stmt_bind_param($stmt, "i", $id);
    
    if (mysqli_stmt_execute($stmt)) {
        $affectedRows = mysqli_stmt_affected_rows($stmt);
        
        if ($affectedRows > 0) {
            echo json_encode(['success' => true, 'affected' => $affectedRows]);
        } else {
            echo json_encode(['success' => false, 'error' => 'No product found with that ID']);
        }
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Database delete failed']);
    }
    
    mysqli_stmt_close($stmt);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error']);
}
exit;
?>