<?php
// Nyalakan error untuk sementara agar tahu penyebab pastinya
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once '../connection.php'; 

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $query = "SELECT id, name, img FROM menu_items ORDER BY id";
    $result = mysqli_query($conn, $query);

    if (!$result) {
        throw new Exception("Query Error: " . mysqli_error($conn));
    }

    $menu = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $menu[] = [
            "id" => (int)$row['id'],
            "name" => $row['name'],
            "img" => $row['img']
        ];
    }

    echo json_encode($menu);
    
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode([
        "error" => $e->getMessage(),
        "database" => "Gagal koneksi atau tabel tidak ditemukan"
    ]);
}
?>