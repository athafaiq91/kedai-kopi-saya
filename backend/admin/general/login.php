<?php
require_once __DIR__ . '/../session.php';
require_once __DIR__ . '/../../connection.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $rawBody = file_get_contents('php://input');
    $jsonBody = json_decode($rawBody, true);

    if (is_array($jsonBody)) {
        $username = trim((string) ($jsonBody['username'] ?? ''));
        $password = (string) ($jsonBody['password'] ?? '');
    } else {
        $username = trim((string) ($_POST['username'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');
    }

    if ($username === '' || $password === '') {
        error_log('Login failed: empty username or password. Content-Type=' . ($_SERVER['CONTENT_TYPE'] ?? 'none'));
        clear_admin_session_cookie();
        http_response_code(401);
        echo json_encode(['error' => 'Username atau password wajib diisi']);
        exit;
    }

    try {
        if (!$conn) {
            throw new Exception("Koneksi database tidak tersedia.");
        }

        $stmt = $conn->prepare("SELECT id, name, password FROM users WHERE username = :username LIMIT 1");
        $stmt->bindParam(':username', $username);
        $stmt->execute();

        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        $isValidPassword = false;
        if (!$user) {
            error_log('Login failed: user not found for username=' . $username);
        } else {
            $storedPassword = (string) $user['password'];
            $isValidPassword = password_verify($password, $storedPassword)
                || hash_equals($storedPassword, $password);
            if (!$isValidPassword) {
                error_log('Login failed: password mismatch for username=' . $username);
            }
        }

        if ($user && $isValidPassword) {
            $token = create_admin_session($user['id'], $user['name']);
            set_admin_session_cookie($token);

            echo json_encode([
                'success' => true,
                'username' => $user['name'],
            ]);
        } else {
            clear_admin_session_cookie();
            http_response_code(401);
            echo json_encode(['error' => 'Username atau password salah']);
        }
    } catch (Exception $e) {
        error_log('Login error: ' . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Database error']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
?>