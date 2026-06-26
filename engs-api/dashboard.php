<?php
include 'db.php';
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $response = [];

    try {
        // 1. Total Pelanggan (Hanya role student)
        $stmt = $conn->query("SELECT COUNT(*) as total FROM users WHERE role = 'student'");
        $response['total_users'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

        // 2. User Aktif (Status active)
        $stmt = $conn->query("SELECT COUNT(*) as total FROM users WHERE status = 'active' AND role = 'student'");
        $response['active_users'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

        // 3. Total Paket Kursus
        $stmt = $conn->query("SELECT COUNT(*) as total FROM packages");
        $response['total_packages'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

        // 4. Total Soal di Bank Soal
        $stmt = $conn->query("SELECT COUNT(*) as total FROM questions");
        $response['total_questions'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];

        // 5. Paket Populer (Mengambil 4 paket terbaru/populer)
        // Karena tabel transaksi belum aktif sepenuhnya, kita ambil data real dari packages
        // dan berikan angka random untuk jumlah user sebagai placeholder visual.
        $stmt = $conn->query("SELECT title FROM packages LIMIT 4");
        $packages = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $populer = [];
        $dummyCounts = [450, 320, 210, 150]; // Bisa diganti query JOIN ke tabel user_packages nantinya
        foreach ($packages as $index => $pkg) {
            $populer[] = [
                'title' => $pkg['title'],
                'users' => isset($dummyCounts[$index]) ? $dummyCounts[$index] : rand(50, 100)
            ];
        }
        $response['popular_packages'] = $populer;

        // 6. Data Grafik Pendaftaran (Contoh data dinamis jika ada query GROUP BY MONTH)
        // Sementara kita lempar array statis, nantinya kamu bisa ubah query ini 
        // berdasarkan kolom created_at di tabel users.
        $response['chart_data'] = [65, 59, 80, 81, 56, 95];

        echo json_encode($response);

    } 
    catch(PDOException $e) {
        echo json_encode(["error" => $e->getMessage()]);
    }
}
?>