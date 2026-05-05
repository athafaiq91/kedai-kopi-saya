<?php
if (getenv('VERCEL')) {
    ini_set('session.save_path', '/tmp');
}

session_start();
header('Content-Type: application/json');

$_SESSION = [];

if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

if (session_destroy()) {
    echo json_encode(['success' => true]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Logout failed']);
}
exit;
?>