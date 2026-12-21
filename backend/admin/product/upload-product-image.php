<?php
require_once __DIR__ . '/../auth.php';
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$cloudName = getenv('CLOUDINARY_CLOUD_NAME');
$apiKey = getenv('CLOUDINARY_API_KEY');
$apiSecret = getenv('CLOUDINARY_API_SECRET');

if (!$cloudName || !$apiKey || !$apiSecret) {
    echo json_encode(['success' => false, 'message' => 'Konfigurasi Cloudinary tidak lengkap']);
    exit;
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['success' => false, 'message' => 'File tidak ditemukan atau terjadi kesalahan saat upload']);
    exit;
}

$file = $_FILES['image']['tmp_name'];

$ch = curl_init();
$timestamp = time();
$signature = sha1("timestamp=" . $timestamp . $apiSecret);

curl_setopt($ch, CURLOPT_URL, "https://api.cloudinary.com/v1_1/$cloudName/image/upload");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, [
    'file' => new CURLFile($file),
    'api_key' => $apiKey,
    'timestamp' => $timestamp,
    'signature' => $signature
]);

$response = curl_exec($ch);
$result = json_decode($response, true);

if (isset($result['secure_url'])) {
    echo json_encode([
        'success' => true,
        'message' => 'Upload berhasil ke Cloudinary',
        'data' => [
            'url' => $result['secure_url']
        ]
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Gagal upload', 'error' => $result]);
}
exit;
?>