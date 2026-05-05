<?php
if (getenv('VERCEL')) {
    ini_set('session.save_path', '/tmp');
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Tambahkan ini sementara untuk debug:
if (!isset($_SESSION['is_admin'])) {
    $_SESSION['test_write'] = "Bisa Menulis"; // Tes apakah session bisa diisi
}

if (!isset($_SESSION['is_admin']) || $_SESSION['is_admin'] !== true) {
    header('Content-Type: application/json');
    echo json_encode([
        "error" => "Access denied",
        "debug" => [
            "is_admin" => $_SESSION['is_admin'] ?? false,
            "session_id" => session_id()
        ]
    ]);
    exit;
}
?>