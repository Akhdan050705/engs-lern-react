<?php
include 'db.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // JOIN dengan tabel categories untuk mendapatkan nama kategori
    $stmt = $conn->prepare("
        SELECT p.*, c.name as category_name 
        FROM packages p 
        LEFT JOIN categories c ON p.category_id = c.id 
        ORDER BY p.id DESC
    ");
    $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} 
elseif ($method === 'POST') {
    // Kita gunakan POST untuk Create & Update karena ada File Upload
    $id = isset($_POST['id']) ? $_POST['id'] : null;
    $title = $_POST['title'];
    $description = $_POST['description'];
    $category_id = $_POST['category_id'];
    $duration = $_POST['duration'];
    $price = $_POST['price'];

    // Default foto adalah foto lama (jika ada)
    $photo = isset($_POST['existing_photo']) ? $_POST['existing_photo'] : null;

    // Handle File Upload
    if (isset($_FILES['photo']) && $_FILES['photo']['error'] === 0) {
        $target_dir = "uploads/";
        if (!is_dir($target_dir)) {
            mkdir($target_dir, 0777, true);
        }
        $file_name = time() . "_" . basename($_FILES["photo"]["name"]);
        $target_file = $target_dir . $file_name;
        
        if (move_uploaded_file($_FILES["photo"]["tmp_name"], $target_file)) {
            // Simpan URL gambar ke database
            $photo = "http://localhost/engs-api/" . $target_file; 
        }
    }

    if ($id) {
        // PROSES UPDATE
        $stmt = $conn->prepare("UPDATE packages SET title=?, photo=?, description=?, category_id=?, duration=?, price=? WHERE id=?");
        $stmt->execute([$title, $photo, $description, $category_id, $duration, $price, $id]);
        echo json_encode(["status" => "success", "message" => "Paket berhasil diperbarui!"]);
    } else {
        // PROSES CREATE
        $stmt = $conn->prepare("INSERT INTO packages (title, photo, description, category_id, duration, price) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$title, $photo, $description, $category_id, $duration, $price]);
        echo json_encode(["status" => "success", "message" => "Paket berhasil ditambahkan!"]);
    }
} 
elseif ($method === 'DELETE') {
    $id = $_GET['id'];
    $stmt = $conn->prepare("DELETE FROM packages WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(["status" => "success", "message" => "Paket dihapus"]);
}
?>