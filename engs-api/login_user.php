<?php
include 'db.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    // Cari user berdasarkan email (Hanya Student)
    $stmt = $conn->prepare("SELECT * FROM users WHERE email = ? AND role = 'student' LIMIT 1");
    $stmt->execute([$data->email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        if ($user['status'] !== 'active') {
            echo json_encode(["status" => "error", "message" => "Akun Anda dinonaktifkan!"]);
            exit;
        }

        if (password_verify($data->password, $user['password'])) {
            unset($user['password']); // Hapus password dari response
            echo json_encode(["status" => "success", "message" => "Login berhasil!", "data" => $user]);
        } else {
            echo json_encode(["status" => "error", "message" => "Password salah!"]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Email tidak ditemukan!"]);
    }
}
?>