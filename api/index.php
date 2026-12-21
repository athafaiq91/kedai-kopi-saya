<?php
/**
 * Single Vercel Serverless Function router untuk semua endpoint /api/*.
 * Menghindari batas 12 Serverless Functions pada Vercel Hobby plan.
 */

$route = $_GET['__route'] ?? '';
unset($_GET['__route']);

// Normalisasi path dan cegah path traversal
$route = str_replace('\\', '/', $route);
$route = ltrim($route, '/');

if ($route === '' || str_contains($route, '..') || !str_ends_with($route, '.php')) {
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Endpoint not found']);
    exit;
}

// Blokir akses langsung ke file helper internal
$blocked = [
    'connection.php',
    'admin/auth.php',
    'admin/session.php',
];

if (in_array($route, $blocked, true)) {
    http_response_code(403);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Forbidden']);
    exit;
}

$backendRoot = realpath(__DIR__ . '/../backend');
$target = $backendRoot ? realpath($backendRoot . '/' . $route) : false;

if (!$backendRoot || !$target || !str_starts_with($target, $backendRoot . DIRECTORY_SEPARATOR) || !is_file($target)) {
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Endpoint not found']);
    exit;
}

require $target;
?>
