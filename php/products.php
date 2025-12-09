<?php
require_once '../php/connection.php';

header('Content-Type: application/json');

$stmt = $conn->query("SELECT id, name, img, price FROM products ORDER BY id");
echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
?>