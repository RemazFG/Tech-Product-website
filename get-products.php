<?php
header("Content-Type: application/json");
require_once "db.php";

try {
    $stmt = $pdo->query("SELECT id, name, category, price, image, description AS `desc`, specs FROM products ORDER BY id ASC");
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $products = array_map(function ($row) {
        return [
            "id" => (int)$row["id"],
            "name" => $row["name"],
            "category" => $row["category"],
            "price" => (float)$row["price"],
            "image" => $row["image"] ?? "",
            "desc" => $row["desc"] ?? "",
            "specs" => json_decode($row["specs"], true) ?: []
        ];
    }, $rows);

    echo json_encode(["success" => true, "products" => $products]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to load products."]);
}
?>