<?php
require_once 'auth.php';
require_once 'connection.php';

$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['id']) || !isset($input['name']) || !isset($input['price'])) {
    http_response_code(400);
    echo "Invalid input";
    exit;
}

$id = intval($input['id']);
$name = trim($input['name']);
$price = floatval($input['price']);

if (!$id || !$name || $price <= 0) {
    http_response_code(400);
    echo "Invalid input";
    exit;
}

$stmt = $conn->prepare("UPDATE products SET name = ?, price = ? WHERE id = ?");
if ($stmt->execute([$name, $price, $id])) {
    echo "success";
} else {
    http_response_code(500);
    echo "Update failed: " . $stmt->error;
}
$stmt->close();
$conn->close();
?>