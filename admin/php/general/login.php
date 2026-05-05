<?php
if (getenv('VERCEL')) {
    ini_set('session.save_path', '/tmp');
}
session_start();

require_once '../../../main/php/connection.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    unset($_SESSION['admin_name']);
    unset($_SESSION['login_time']);

    try {
        $stmt = mysqli_prepare($conn, "SELECT id, name, password FROM users WHERE username = ? LIMIT 1");
        mysqli_stmt_bind_param($stmt, "s", $username);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        $user = mysqli_fetch_assoc($result);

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
        mysqli_stmt_close($stmt);
    } catch (Exception $e) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Database error']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
?>