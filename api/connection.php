<?php
$host = getenv('DB_HOST') ?: "db.oqeyobldvpqpofwbpufk.supabase.co";
$port = getenv('DB_PORT') ?: "5432";
$dbname = getenv('DB_NAME') ?: "postgres";
$user = getenv('DB_USER') ?: "postgres";
$password = getenv('DB_PASS') ?: "gevlIkkmcxOQ1Tv7"; // Isi password jika ngetes di lokal

try {
    $dsn = "pgsql:host=$host;port=$port;dbname=$dbname";
    $conn = new PDO($dsn, $user, $password);
    
    // Set agar error muncul sebagai exception untuk memudahkan debug
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    header('Content-Type: application/json');
    die(json_encode([
        "status" => "error",
        "message" => "Gagal konek Supabase: " . $e->getMessage()
    ]));
}
?>