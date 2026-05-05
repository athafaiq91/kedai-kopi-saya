<?php
require_once '../auth.php';
require_once '../../../main/php/connection.php';

header('Content-Type: application/json');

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
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>