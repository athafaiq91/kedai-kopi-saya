<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Mengambil kredensial dari string tunggal di Environment Variable
$cloudinaryUrl = getenv('CLOUDINARY_URL'); 

if (!$cloudinaryUrl) {
    echo json_encode(['success' => false, 'message' => 'Konfigurasi Cloudinary tidak ditemukan']);
    exit;
}

// Membedah URL untuk mendapatkan cloud_name, api_key, dan api_secret
$parsedUrl = parse_url($cloudinaryUrl);
$apiKey = $parsedUrl['user'];
$apiSecret = $parsedUrl['pass'];
$cloudName = $parsedUrl['host'];

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['success' => false, 'message' => 'File tidak ditemukan atau error upload']);
    exit;
}

$file = $_FILES['image']['tmp_name'];

// Proses Upload ke Cloudinary menggunakan cURL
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