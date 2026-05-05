<?php
ob_start();
error_reporting(0);
ini_set('display_errors', 0);

require_once '../auth.php';
require_once '../../../main/php/connection.php';

if (ob_get_length()) ob_clean();

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) { $input = $_POST; }

$id = intval($input['id'] ?? 0);
$name = trim($input['name'] ?? '');
$img = trim($input['img'] ?? '');

if ($id <= 0 || empty($name) || empty($img)) {
    echo json_encode(['success' => false, 'error' => 'Data input tidak valid (ID/Nama/Gambar kosong)']);
    exit;
}

try {
    $stmt = mysqli_prepare($conn, "UPDATE menu_items SET name = ?, img = ? WHERE id = ?");
    
    mysqli_stmt_bind_param($stmt, "ssi", $name, $img, $id);
    
    if (mysqli_stmt_execute($stmt)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Gagal update database']);
    }
    
    mysqli_stmt_close($stmt);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
exit;
?>