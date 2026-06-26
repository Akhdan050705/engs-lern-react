<?php
include 'db.php';
$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $stmt = $conn->query("SELECT * FROM categories ORDER BY id DESC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $conn->prepare("INSERT INTO categories (name) VALUES (?)");
        $stmt->execute([$data->name]);
        echo json_encode(["status" => "success", "message" => "Kategori ditambahkan"]);
        break;
    case 'DELETE':
        $stmt = $conn->prepare("DELETE FROM categories WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode(["status" => "success", "message" => "Kategori dihapus"]);
        break;
}
?>