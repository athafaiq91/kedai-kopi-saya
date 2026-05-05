<?php
require_once '../auth.php';
require_once '../../../main/php/connection.php';

header('Content-Type: application/json');

try {
    $query = "SELECT id, name, email, phone, message, is_read, created_at FROM messages ORDER BY created_at DESC";
    $result = mysqli_query($conn, $query);

    if (!$result) {
        throw new Exception(mysqli_error($conn));
    }

    $messages = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $messages[] = $row;
    }
    
    echo json_encode($messages);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>