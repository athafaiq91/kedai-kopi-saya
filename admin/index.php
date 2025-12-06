<?php
session_start();
if (!isset($_SESSION["login"])) { header("Location: login.php"); exit; }
require 'connection.php';

$products = mysqli_query($conn, "SELECT * FROM products ORDER BY id DESC");
$menu = mysqli_query($conn, "SELECT * FROM menu ORDER BY id DESC");
?>

<!DOCTYPE html>
<html>

<head>
    <title>Dashboard Admin</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
</head>

<body class="p-4">
    <div class="container">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h1>Kelola Kedai Kopi</h1>
            <a href="logout.php" class="btn btn-danger">Logout</a>
        </div>

        <div class="card mb-5">
            <div class="card-header bg-primary text-white d-flex justify-content-between">
                <h4>Daftar Produk (Beans)</h4>
                <a href="create.php?kategori=products" class="btn btn-light btn-sm">+ Tambah Produk</a>
            </div>
            <div class="card-body">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>Foto</th>
                            <th>Nama</th>
                            <th>Harga</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php while($row = mysqli_fetch_assoc($products)): ?>
                        <tr>
                            <td><img src="../user/img/products/<?= $row['image']; ?>" width="80"></td>>
                            <td><?= $row['name']; ?></td>
                            <td>Rp <?= number_format($row['price']); ?></td>
                            <td>
                                <a href="edit.php?kategori=products&id=<?= $row['id']; ?>"
                                    class="btn btn-warning btn-sm">Edit</a>
                                <a href="delete.php?kategori=products&id=<?= $row['id']; ?>"
                                    class="btn btn-danger btn-sm" onclick="return confirm('Hapus?')">Hapus</a>
                            </td>
                        </tr>
                        <?php endwhile; ?>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="card">
            <div class="card-header bg-success text-white d-flex justify-content-between">
                <h4>Daftar Menu (Minuman)</h4>
                <a href="create.php?kategori=menu" class="btn btn-light btn-sm">+ Tambah Menu</a>
            </div>
            <div class="card-body">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>Foto</th>
                            <th>Nama</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php while($row = mysqli_fetch_assoc($menu)): ?>
                        <tr>
                            <td><img src="../user/img/menu/<?= $row['image']; ?>" width="80"></td>
                            <td><?= $row['name']; ?></td>
                            <td>
                                <a href="edit.php?kategori=menu&id=<?= $row['id']; ?>"
                                    class="btn btn-warning btn-sm">Edit</a>
                                <a href="delete.php?kategori=menu&id=<?= $row['id']; ?>" class="btn btn-danger btn-sm"
                                    onclick="return confirm('Hapus?')">Hapus</a>
                            </td>
                        </tr>
                        <?php endwhile; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</body>

</html>