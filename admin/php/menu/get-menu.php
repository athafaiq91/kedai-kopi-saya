<?php
require_once '../auth.php';
require_once '../../../main/php/connection.php';

header('Content-Type: application/json');

try {
    $query = "SELECT id, name, img FROM menu ORDER BY id";
    $result = mysqli_query($conn, $query);

    if (!$result) {
        throw new Exception(mysqli_error($conn));
    }

    $menu = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $menu[] = $row;
    }
    
    echo json_encode($menu);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>