<?php
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../../../connection.php';

header('Content-Type: application/json');

try {
    if (!$conn) {
        throw new Exception("Koneksi database tidak tersedia.");
    }

    $query = "SELECT id, name, email, phone, message, is_read, created_at FROM messages ORDER BY created_at DESC";
    $stmt = $conn->query($query);

    $messages = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $row['id'] = (int)$row['id'];
        $row['is_read'] = (int)$row['is_read'];
        $messages[] = $row;
    }
    
    echo json_encode($messages);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>