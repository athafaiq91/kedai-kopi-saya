<?php
require_once 'auth.php';
require_once 'connection.php';

header('Content-Type: application/json');

$name = trim($_POST['name'] ?? '');
$img = trim($_POST['img'] ?? '');
$price = floatval($_POST['price'] ?? 0);

if (!$name || !$img || $price <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid input']);
    exit;
}

$stmt = $conn->prepare("INSERT INTO products (name, img, price) VALUES (?, ?, ?)");
$stmt->execute([$name, $img, $price]);

echo json_encode(['success' => true, 'id' => $conn->lastInsertId()]);
?>