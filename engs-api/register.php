<?php
include 'db.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    // Cek apakah email sudah terdaftar
    $check = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $check->execute([$data->email]);
    if ($check->rowCount() > 0) {
        echo json_encode(["status" => "error", "message" => "Email sudah terdaftar!"]);
        exit;
    }

    // Hash password & Insert Data
    $hashed_password = password_hash($data->password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO users (name, email, age, gender, address, password, role, status) VALUES (?, ?, ?, ?, ?, ?, 'student', 'active')");
    
    if($stmt->execute([$data->name, $data->email, $data->age, $data->gender, $data->address, $hashed_password])) {
        echo json_encode(["status" => "success", "message" => "Pendaftaran berhasil! Silakan login."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal mendaftar."]);
    }
}
?>