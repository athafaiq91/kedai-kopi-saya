<?php
// Nyalakan error reporting untuk mencari tahu penyebab asli di browser
error_reporting(E_ALL);
ini_set('display_errors', 1);

// PERBAIKAN: Sesuaikan path ini. 
// Jika file ini di api/main/menu.php gunakan '../connection.php'
// Jika file ini di api/menu.php gunakan 'connection.php'
require_once 'connection.php'; 

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    if (!$conn) {
        throw new Exception("Koneksi ke TiDB gagal.");
    }

    // Ambil data dari tabel menu_items (sesuai SQL dump kamu tadi)
    $query = "SELECT id, name, img FROM menu_items ORDER BY id";
    $result = mysqli_query($conn, $query);

    if (!$result) {
        throw new Exception("Error Query: " . mysqli_error($conn));
    }

    $menu = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $menu[] = [
            "id" => (int)$row['id'],
            "name" => $row['name'],
            "img" => $row['img'] // Berisi link Cloudinary https://...
        ];
    }

    echo json_encode($menu);
    
} catch(Exception $e) {
    // Jika error, kirim pesan error dalam bentuk JSON, bukan HTML
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
?>