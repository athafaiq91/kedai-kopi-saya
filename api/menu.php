<?php
error_reporting(0);
ini_set('display_errors', 0);

require_once '../main/php/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $stmt = $conn->query("SELECT id, name, img FROM menu_items ORDER BY id");
    $menu = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($menu);
    
} catch(PDOException $e) {
    echo json_encode([]);
}
?>