<?php
require_once 'auth.php';
require_once 'connection.php';

header('Content-Type: application/json');

$result = mysqli_query($conn, "SELECT id, name, img, price FROM products ORDER BY id");
$products = [];
if ($result) {
    while ($row = mysqli_fetch_assoc($result)) {
        $products[] = $row;
    }
}
echo json_encode($products);
?>