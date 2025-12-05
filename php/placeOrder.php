<?php
require_once 'connection.php';
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    if (empty($_POST['name']) || empty($_POST['email']) || empty($_POST['phone']) || !isset($_POST['total']) || empty($_POST['items'])) {
        echo "Data tidak lengkap. Mohon isi semua formulir.";
        exit;
    }

    $name = trim($_POST['name']);
    $email = trim($_POST['email']);
    $phone = trim($_POST['phone']);
    $total = $_POST['total'];
    $items = $_POST['items'];

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo "Format email tidak valid.";
        exit;
    }

    if (!preg_match('/^[0-9\s\+\-\(\)]{8,15}$/', $phone)) {
        echo "Format nomor telepon tidak valid.";
        exit;
    }

    if (!is_numeric($total) || $total <= 0) {
        echo "Total harga tidak valid.";
        exit;
    }

    $decoded_items = json_decode($items, true);

    
    if (json_last_error() !== JSON_ERROR_NONE) {
        echo "Format data items tidak valid: " . json_last_error_msg();
        exit;
    }

    $query = "INSERT INTO orders (name, email, phone, total_price, items) VALUES (?, ?, ?, ?, ?)";
    
    $stmt = $conn->prepare($query);

    if ($stmt) {
        $stmt->bind_param("sssds", $name, $email, $phone, $total, $items);

        if ($stmt->execute()) {
            echo "success";
        } else {
            echo "Gagal menyimpan ke database: " . $stmt->error;
        }

        $stmt->close();
    } else {
        echo "Gagal menyiapkan query database: " . $conn->error;
    }

} else {
    echo "Metode request tidak valid. Gunakan POST.";
}

$conn->close();
?>