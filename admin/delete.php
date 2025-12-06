<?php
require 'connection.php';
$kategori = $_GET['kategori'];
$id = $_GET['id'];

mysqli_query($conn, "DELETE FROM $kategori WHERE id = $id");
header("Location: index.php");
?>