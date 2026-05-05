<?php
require_once __DIR__ . '/../connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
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

    json_decode($items);
    if (json_last_error() !== JSON_ERROR_NONE) {
        http_response_code(400);
        echo json_encode(['error' => 'Format data items tidak valid.']);
        exit;
    }

    try {
        $sql = "INSERT INTO orders (name, email, phone, total_price, items) VALUES (:name, :email, :phone, :total, :items)";
        $stmt = $conn->prepare($sql);
        
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':total', $total);
        $stmt->bindParam(':items', $items);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            throw new Exception("Gagal mengeksekusi pesanan.");
        }

    } catch(Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }

} else {
    http_response_code(405);
    echo json_encode(['error' => 'Metode request tidak valid. Gunakan POST.']);
}
?>