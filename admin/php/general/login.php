<?php
session_start();

$_SESSION['is_admin'] = false;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    unset($_SESSION['admin_name']);
    unset($_SESSION['login_time']);
    
    $validUser = 'admin';
    $validPass = 'pass123';
    
    if ($username === $validUser && $password === $validPass) {
        $_SESSION['is_admin'] = true;
        $_SESSION['admin_name'] = $username;
        $_SESSION['login_time'] = time();
        
        session_regenerate_id(true);
        
        header('Content-Type: application/json');
        echo json_encode([
            'success' => true, 
            'username' => $username,
            'session_id' => session_id()
        ]);
    } else {
        $_SESSION['is_admin'] = false;
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Invalid username or password']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
?>