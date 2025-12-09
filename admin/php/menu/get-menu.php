<?php
require_once '../auth.php';
require_once '../../../main/php/connection.php';

header('Content-Type: application/json');

try {
    $stmt = $conn->query("SELECT id, name, img FROM menu_items ORDER BY id");
    $menu = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($menu);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>