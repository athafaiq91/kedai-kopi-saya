<?php
require_once 'connection.php';

// Menerima data dari fetch JS
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // Ambil data yang dikirim
    $name = htmlspecialchars($_POST['name']);
    $email = htmlspecialchars($_POST['email']);
    $phone = htmlspecialchars($_POST['phone']);
    $total = $_POST['total'];
    $items = $_POST['items'];

    // Query insert data
    $query = "INSERT INTO orders (name, email, phone, total_price, items) VALUES ('$name', '$email', '$phone', '$total', '$items')";

    if (mysqli_query($conn, $query)) {
        echo "success";
    } else {
        echo "error: " . mysqli_error($conn);
    }
} else {
    echo "Metode request tidak valid";
}
?>