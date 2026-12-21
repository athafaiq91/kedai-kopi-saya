<?php
require_once __DIR__ . '/../session.php';

header('Content-Type: application/json');

$adminSession = get_admin_session();
if ($adminSession) {
    echo json_encode([
        'isAdmin' => true,
        'username' => $adminSession['name'] ?? 'Admin',
    ]);
} else {
    echo json_encode([
        'isAdmin' => false,
    ]);
}
?>