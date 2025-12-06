<?php
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    // 🔒 NEVER hardcode in real apps! Use a user table + password_hash()
    $validUser = 'admin';
    $validPass = 'securepassword123'; // CHANGE THIS

    if ($username === $validUser && $password === $validPass) {
        $_SESSION['is_admin'] = true;
        echo 'success';
    } else {
        http_response_code(401);
        echo 'Invalid credentials';
    }
    exit;
}
?>