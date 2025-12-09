<?php
echo "<h1>Complete System Test</h1>";

// Test 1: Sessions
session_start();
echo "<h2>1. Session Test</h2>";
echo "Session ID: " . session_id() . "<br>";
echo "is_admin: " . (isset($_SESSION['is_admin']) ? ($_SESSION['is_admin'] ? 'true' : 'false') : 'not set') . "<br>";

// Test 2: Database
echo "<h2>2. Database Test</h2>";
try {
    require_once 'php/connection.php';
    echo "✓ Connection successful<br>";

    $stmt = $conn->query("SHOW TABLES LIKE 'products'");
    $tableExists = $stmt->fetch();
    echo "Products table exists: " . ($tableExists ? 'YES' : 'NO') . "<br>";
    
    if ($tableExists) {
        $stmt = $conn->query("SELECT COUNT(*) as count FROM products");
        $result = $stmt->fetch();
        echo "Products count: " . $result['count'] . "<br>";
        
        $stmt = $conn->query("DESCRIBE products");
        $columns = $stmt->fetchAll();
        echo "Table structure:<br>";
        foreach ($columns as $col) {
            echo "&nbsp;&nbsp;- {$col['Field']} ({$col['Type']})<br>";
        }
    }
    
} catch(Exception $e) {
    echo "✗ Database error: " . $e->getMessage() . "<br>";
}

// Test 3: CRUD Files
echo "<h2>3. CRUD File Test</h2>";
$files = ['addProduct.php', 'updateProduct.php', 'deleteProduct.php', 'getProducts.php'];
foreach ($files as $file) {
    $path = "php/" . $file;
    if (file_exists($path)) {
        echo "✓ {$file} exists<br>";

        $content = file_get_contents($path);
        if (strpos($content, 'PDO') !== false) {
            echo "&nbsp;&nbsp; Uses PDO<br>";
        } elseif (strpos($content, 'mysqli') !== false) {
            echo "&nbsp;&nbsp; Uses mysqli<br>";
        }
    } else {
        echo "✗ {$file} missing<br>";
    }
}

// Test 4: Test actual CRUD
echo "<h2>4. Actual CRUD Test</h2>";
if ($tableExists) {
    try {
        $stmt = $conn->prepare("INSERT INTO products (name, img, price) VALUES (?, ?, ?)");
        $inserted = $stmt->execute(['Test Product ' . time(), 'test.jpg', 15000]);
        $lastId = $conn->lastInsertId();
        echo "✓ INSERT test: ID = {$lastId}<br>";
        
        $stmt = $conn->prepare("SELECT * FROM products WHERE id = ?");
        $stmt->execute([$lastId]);
        $product = $stmt->fetch();
        echo "✓ SELECT test: Found '{$product['name']}'<br>";

        $stmt = $conn->prepare("UPDATE products SET name = ? WHERE id = ?");
        $updated = $stmt->execute(['Updated Product', $lastId]);
        echo "✓ UPDATE test: " . ($updated ? 'OK' : 'Failed') . "<br>";

        $stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
        $deleted = $stmt->execute([$lastId]);
        echo "✓ DELETE test: " . ($deleted ? 'OK' : 'Failed') . "<br>";
        
    } catch(Exception $e) {
        echo "✗ CRUD test failed: " . $e->getMessage() . "<br>";
    }
}

echo "<hr><h3>Debug Links:</h3>";
echo "<a href='api/products.php' target='_blank'>Test products API</a><br>";
echo "<a href='index.html'>Back to Site</a>";
?>