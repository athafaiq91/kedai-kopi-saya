<?php
require_once 'auth.php';
require_once 'connection.php';

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['name']) || !isset($input['img']) || !isset($input['price'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

$name = trim($input['name']);
$img = trim($input['img']);
$price = floatval($input['price']);

if (!$name || !$img || $price <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid input']);
    exit;
}

try {
    $stmt = $conn->prepare("INSERT INTO products (name, img, price) VALUES (?, ?, ?)");
    if ($stmt->execute([$name, $img, $price])) {
        echo json_encode(['success' => true, 'id' => $conn->lastInsertId()]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Database insert failed']);
    }
    $stmt->close();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Exception: ' . $e->getMessage()]);
}

$conn->close();
?>