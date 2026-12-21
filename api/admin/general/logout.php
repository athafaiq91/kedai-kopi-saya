<?php
require_once __DIR__ . '/../session.php';

header('Content-Type: application/json');
clear_admin_session_cookie();
echo json_encode(['success' => true]);
exit;
?>