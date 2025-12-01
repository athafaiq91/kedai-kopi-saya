<?php
// Menghubungkan ke file koneksi database
require_once 'connection.php';

// Cek apakah request datang dari metode POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // 1. Validasi data dasar
    if (empty($_POST['name']) || empty($_POST['email']) || empty($_POST['phone']) || !isset($_POST['total']) || empty($_POST['items'])) {
        echo "Data tidak lengkap. Mohon isi semua formulir.";
        exit;
    }

    // 2. Sanitasi input untuk mencegah XSS
    $name = htmlspecialchars(trim($_POST['name']));
    $email = htmlspecialchars(trim($_POST['email']));
    $phone = htmlspecialchars(trim($_POST['phone']));
    $total = $_POST['total'];
    $items = $_POST['items'];

    // 3. Persiapan Query dengan Prepared Statement
    $query = "INSERT INTO orders (name, email, phone, total_price, items) VALUES (?, ?, ?, ?, ?)";
    
    $stmt = $conn->prepare($query);

    if ($stmt) {
        // 4. Bind parameter
        $stmt->bind_param("sssss", $name, $email, $phone, $total, $items);

        // 5. Eksekusi statement
        if ($stmt->execute()) {
            echo "success";
        } else {
            echo "Gagal menyimpan ke database: " . $stmt->error;
        }

        // 6. Tutup statement
        $stmt->close();
    } else {
        echo "Gagal menyiapkan query database: " . $conn->error;
    }

} else {
    echo "Metode request tidak valid. Gunakan POST.";
}

// Tutup koneksi database
$conn->close();
?>