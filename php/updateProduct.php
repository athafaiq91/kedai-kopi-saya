<?php
if (ob_get_length()) ob_clean();
error_reporting(0);
ini_set('display_errors', 0);

require_once 'auth.php';
require_once 'connection.php';

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['id']) || !isset($input['name']) || !isset($input['img']) || !isset($input['price'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing required fields']);
    exit;
}

$id = intval($input['id']);
$name = trim($input['name']);
$img = trim($input['img']);
$price = floatval($input['price']);

if (!$id || !$name || !$img || $price <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid input']);
    exit;
}

try {
    $stmt = $conn->prepare("UPDATE products SET name = ?, img = ?, price = ? WHERE id = ?");
    if ($stmt->execute([$name, $img, $price, $id])) {
        $affectedRows = $stmt->rowCount();
        if ($affectedRows > 0) {
            echo json_encode(['success' => true, 'affected' => $affectedRows]);
        } else {
            echo json_encode(['success' => false, 'error' => 'No product found with that ID']);
        }
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Database update failed']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error']);
}
exit;
?>