<?php
require_once 'auth.php';
require_once 'connection.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo "Method not allowed";
    exit;
}

$id = intval($_POST['id'] ?? 0);
$name = trim($_POST['name'] ?? '');
$price = floatval($_POST['price'] ?? 0);

if (!$id || !$name || $price <= 0) {
    echo "Invalid input";
    exit;
}

$stmt = $conn->prepare("UPDATE products SET name = ?, price = ? WHERE id = ?");
$stmt->bind_param("sdi", $name, $price, $id);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "Update failed: " . $stmt->error;
}
$stmt->close();
$conn->close();
?>