<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

$response = [
    'success' => false,
    'message' => 'Unknown error'
];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Cek apakah ada file
if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['success' => false, 'message' => 'File tidak ditemukan atau error upload']);
    exit;
}

$file = $_FILES['image'];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
$allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

if (!in_array($ext, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Format file harus gambar (jpg, png, webp)']);
    exit;
}

// Upload
$uploadDir = '../img/products/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

$newName = uniqid('img_', true) . '.' . $ext;
$dest = $uploadDir . $newName;

if (move_uploaded_file($file['tmp_name'], $dest)) {
    echo json_encode([
        'success' => true,
        'message' => 'Upload berhasil',
        'data' => [
            'fileName' => $newName
        ]
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Gagal memindahkan file ke folder img/products/']);
}
?>