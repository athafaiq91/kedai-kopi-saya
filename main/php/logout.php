<?php
if (getenv('VERCEL')) {
    ini_set('session.save_path', '/tmp');
}

session_start();

$_SESSION = [];

if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

if (session_destroy()) {
    header('Content-Type: application/json');
    echo json_encode(['success' => true, 'message' => 'Logout berhasil']);
} else {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'error' => 'Gagal menghancurkan session']);
}
exit;