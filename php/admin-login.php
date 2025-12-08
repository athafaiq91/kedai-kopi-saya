<?php
session_start();

// Reset admin flag on every login attempt
$_SESSION['is_admin'] = false;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    // Clear any previous admin data
    unset($_SESSION['admin_name']);
    unset($_SESSION['login_time']);
    
    // Hardcoded credentials (CHANGE THIS IN PRODUCTION!)
    $validUser = 'admin';
    $validPass = 'password123'; // In production, use password_hash() and database
    
    if ($username === $validUser && $password === $validPass) {
        $_SESSION['is_admin'] = true;
        $_SESSION['admin_name'] = $username;
        $_SESSION['login_time'] = time();
        
        // Regenerate session ID for security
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

// If not POST, return error
http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
?>