<?php
require_once '../connection.php';

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Validasi input data
    if (empty($_POST['name']) || empty($_POST['email']) || empty($_POST['phone']) || !isset($_POST['total']) || empty($_POST['items'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Data tidak lengkap. Mohon isi semua formulir.']);
        exit;
    }

    $name = trim($_POST['name']);
    $email = trim($_POST['email']);
    $phone = trim($_POST['phone']);
    $total = floatval($_POST['total']);
    $items = $_POST['items'];

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Format email tidak valid.']);
        exit;
    }

    if (!preg_match('/^[0-9\s\+\-\(\)]{8,15}$/', $phone)) {
        http_response_code(400);
        echo json_encode(['error' => 'Format nomor telepon tidak valid.']);
        exit;
    }

    if (!is_numeric($total) || $total <= 0) {
        http_response_code(400);
        echo json_encode(['error' => 'Total harga tidak valid.']);
        exit;
    }

    $decoded_items = json_decode($items, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        http_response_code(400);
        echo json_encode(['error' => 'Format data items tidak valid: ' . json_last_error_msg()]);
        exit;
    }

    try {
        $stmt = mysqli_prepare($conn, "INSERT INTO orders (name, email, phone, total_price, items) VALUES (?, ?, ?, ?, ?)");
        
        mysqli_stmt_bind_param($stmt, "sssds", $name, $email, $phone, $total, $items);
        
        if (mysqli_stmt_execute($stmt)) {
            echo json_encode(['success' => true]);
        } else {
            throw new Exception(mysqli_error($conn));
        }

        mysqli_stmt_close($stmt);
    } catch(Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }

} else {
    http_response_code(405);
    echo json_encode(['error' => 'Metode request tidak valid. Gunakan POST.']);
}
?>