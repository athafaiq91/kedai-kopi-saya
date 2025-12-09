<?php
session_start();

// Initialize session if not set
if (!isset($_SESSION['is_admin'])) {
    $_SESSION['is_admin'] = false;
}

// Only block if NOT admin
if ($_SESSION['is_admin'] !== true) {
    http_response_code(403);
    header('Content-Type: application/json');
    echo json_encode([
        'error' => 'Access denied',
        'debug' => ['is_admin' => $_SESSION['is_admin'], 'session_id' => session_id()]
    ]);
    exit;
}
?>