<?php
if (getenv('VERCEL')) {
    ini_set('session.save_path', '/tmp');
}
session_start();

require_once __DIR__ . '/../../connection.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    unset($_SESSION['admin_name']);
    unset($_SESSION['login_time']);

    try {
        if (!$conn) {
            throw new Exception("Koneksi database tidak tersedia.");
        }

        $stmt = $conn->prepare("SELECT id, name, password FROM users WHERE username = :username LIMIT 1");
        $stmt->bindParam(':username', $username);
        $stmt->execute();
        
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && $password === $user['password']) {
            $_SESSION['is_admin'] = true;
            $_SESSION['admin_name'] = $user['name'];
            $_SESSION['login_time'] = time();
            
            session_regenerate_id(true);
            
            header('Content-Type: application/json');
            echo json_encode([
                'success' => true, 
                'username' => $user['name'],
                'session_id' => session_id()
            ]);
        } else {
            $_SESSION['is_admin'] = false;
            http_response_code(401);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Username atau password salah']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Database error']);
    }
    exit;
}

http_response_code(405);
header('Content-Type: application/json');
echo json_encode(['error' => 'Method not allowed']);
?>