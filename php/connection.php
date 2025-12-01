<?php
$hostname = "localhost";
$username = "root";
$password = "";
$database = "kedaikopi_db";

$conn = mysqli_connect($hostname, $username, $password, $database);

if (!$conn) {
    die("Koneksi gagal: " . mysqli_connect_error());
}
?>