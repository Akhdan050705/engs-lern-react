<?php
include 'db.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    // Validasi input kosong
    if(empty($data->email) || empty($data->password)) {
        echo json_encode(["status" => "error", "message" => "Email dan Password harus diisi!"]);
        exit;
    }

    // Cari user berdasarkan email
    $stmt = $conn->prepare("SELECT * FROM users WHERE email = ? AND role = 'admin' LIMIT 1");
    $stmt->execute([$data->email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        // Cek apakah akun aktif
        if ($user['status'] !== 'active') {
            echo json_encode(["status" => "error", "message" => "Akun admin Anda dinonaktifkan!"]);
            exit;
        }

        // Verifikasi Password
        if (password_verify($data->password, $user['password'])) {
            // Jangan kirim password kembali ke frontend
            unset($user['password']); 
            echo json_encode(["status" => "success", "message" => "Login berhasil!", "data" => $user]);
        } else {
            echo json_encode(["status" => "error", "message" => "Password salah!"]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Email tidak ditemukan atau bukan Admin!"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Method tidak diizinkan!"]);
}
?>