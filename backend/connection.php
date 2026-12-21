<?php
$host = getenv('DB_HOST');
$port = getenv('DB_PORT') ?: '5432';
$dbname = getenv('DB_NAME');
$user = getenv('DB_USER');
$pass = getenv('DB_PASS');

$missing = [];
if (!$host) $missing[] = 'DB_HOST';
if (!$dbname) $missing[] = 'DB_NAME';
if (!$user) $missing[] = 'DB_USER';
if ($pass === false || $pass === '') $missing[] = 'DB_PASS';

if (!empty($missing)) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'error' => 'Koneksi database gagal. Env belum lengkap: ' . implode(', ', $missing)
    ]);
    exit;
}

try {
    $isLocal = in_array($host, ['localhost', '127.0.0.1'], true);
    $ssl = $isLocal ? '' : ';sslmode=require';
    $dsn = "pgsql:host=$host;port=$port;dbname=$dbname$ssl";
    $conn = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_PERSISTENT => false,
        PDO::ATTR_TIMEOUT => 5,
    ]);
} catch (PDOException $e) {
    error_log('Database connection error: ' . $e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Koneksi database gagal.']);
    exit;
}
?>