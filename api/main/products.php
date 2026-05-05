<?php
require_once '../connection.php';

header('Content-Type: application/json');

$query = "SELECT id, name, img, price FROM products ORDER BY id";
$result = mysqli_query($conn, $query);

if (!$result) {
    echo json_encode(["error" => mysqli_error($conn)]);
    exit;
}

$products = [];
while ($row = mysqli_fetch_assoc($result)) {
    $products[] = $row;
}

echo json_encode($products);
?>