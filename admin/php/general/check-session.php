<?php
if (getenv('VERCEL')) {
    ini_set('session.save_path', '/tmp');
}

session_start();
header('Content-Type: application/json');

if (isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    echo json_encode([
        'isAdmin' => true, 
        'username' => $_SESSION['admin_name'] ?? 'Admin'
    ]);
} else {
    echo json_encode([
        'isAdmin' => false
    ]);
}
?>