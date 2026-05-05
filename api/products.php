<?php
error_reporting(0);
ini_set('display_errors', 0);

require_once '../main/php/connection.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $query = "SELECT id, name, img, price, rating FROM products ORDER BY id";
    $result = mysqli_query($conn, $query);

    if (!$result) {
        throw new Exception(mysqli_error($conn));
    }

    $products = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $row['price'] = (float)$row['price'];
        $row['rating'] = (float)$row['rating'];
        
        $products[] = $row;
    }
    
    echo json_encode($products);
    
} catch(Exception $e) {
    // Mengembalikan array kosong jika terjadi erro agar aplikasi tidak crash
    echo json_encode([]);
}
?>