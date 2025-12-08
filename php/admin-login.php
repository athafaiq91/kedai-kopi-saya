<?php
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    $validUser = 'admin';
    $validPass = 'password123'; // In production, use password_hash() and database!

    if ($username === $validUser && $password === $validPass) {
        $_SESSION['is_admin'] = true;
        $_SESSION['admin_name'] = $username;
        session_regenerate_id(true);
        echo json_encode(['success' => true]);
    } else {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid credentials']);
    }
    exit;
}
?>