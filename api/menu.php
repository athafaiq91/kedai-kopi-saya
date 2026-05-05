<?php
error_reporting(0);
ini_set('display_errors', 0);

require_once '../main/php/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $query = "SELECT id, name, img FROM menu_items ORDER BY id";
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
    echo json_encode([]);
}
?>