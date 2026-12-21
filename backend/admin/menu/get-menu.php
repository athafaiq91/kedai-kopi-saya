<?php
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../../../connection.php';

header('Content-Type: application/json');

try {
    if (!$conn) {
        throw new Exception("Koneksi database tidak tersedia.");
    }

    $query = "SELECT id, name, img FROM menu_items ORDER BY id";
    $stmt = $conn->query($query);

    $menu = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $row['id'] = (int)$row['id'];
        $menu[] = $row;
    }
    
    echo json_encode($menu);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>