<?php
require 'connection.php';
$kategori = $_GET['kategori']; // 'products' atau 'menu'

if (isset($_POST['submit'])) {
    $name = $_POST['name'];
    $price = $_POST['price'] ?? 0;
    
    // Upload Gambar
    $filename = $_FILES['gambar']['name'];
    $tmp_name = $_FILES['gambar']['tmp_name'];
    
    // Tentukan folder tujuan (Folder website user)
    // Sesuaikan path 'img/products' atau 'img/menu'
    $folder_tujuan = ($kategori == 'products') ? 'products/' : 'menu/';
    $path_upload = "../user/img/" . $folder_tujuan . $filename;

    move_uploaded_file($tmp_name, $path_upload);

    // Simpan ke DB
    $query = "INSERT INTO $kategori (name, price, image) VALUES ('$name', '$price', '$filename')";
    mysqli_query($conn, $query);
    
    header("Location: index.php");
}
?>

<!DOCTYPE html>
<html>

<head>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
</head>

<body class="p-4">
    <div class="container" style="max-width: 500px;">
        <h3>Tambah <?= ucfirst($kategori); ?></h3>
        <form method="post" enctype="multipart/form-data">
            <div class="mb-3">
                <label>Nama</label>
                <input type="text" name="name" class="form-control" required>
            </div>

            <?php if($kategori == 'products'): ?>
            <div class="mb-3">
                <label>Harga</label>
                <input type="number" name="price" class="form-control" required>
            </div>
            <?php endif; ?>

            <div class="mb-3">
                <label>Gambar</label>
                <input type="file" name="gambar" class="form-control" required>
            </div>
            <button type="submit" name="submit" class="btn btn-primary">Simpan</button>
            <a href="index.php" class="btn btn-secondary">Batal</a>
        </form>
    </div>
</body>

</html>