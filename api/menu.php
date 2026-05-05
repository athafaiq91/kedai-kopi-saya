<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    if (!$conn) {
        throw new Exception("Koneksi ke Supabase gagal.");
    }

    $query = "SELECT id, name, img FROM menu_items ORDER BY id";
    $stmt = $conn->query($query);

    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $menu = [];
    foreach ($rows as $row) {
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
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
?>