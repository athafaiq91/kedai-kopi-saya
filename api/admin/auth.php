<?php
require_once __DIR__ . '/session.php';

$adminSession = get_admin_session();
if (!$adminSession) {
    http_response_code(401);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Access denied']);
    exit;
}
?>