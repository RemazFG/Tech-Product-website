<?php
session_start();
header("Content-Type: application/json");
require_once "db.php";

if (!isset($_SESSION["user_id"])) {
    echo json_encode(["logged_in" => false, "saved_ids" => [], "products" => []]);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT p.id, p.name, p.category, p.price, p.image
        FROM saved_products sp
        JOIN products p ON sp.product_id = p.id
        WHERE sp.user_id = ?
        ORDER BY sp.created_at DESC
    ");
    $stmt->execute([$_SESSION["user_id"]]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $products = array_map(function ($row) {
        return [
            "id" => (int)$row["id"],
            "name" => $row["name"],
            "category" => $row["category"],
            "price" => (float)$row["price"],
            "image" => $row["image"] ?? ""
        ];
    }, $rows);

    $savedIds = array_column($products, "id");

    echo json_encode([
        "logged_in" => true,
        "saved_ids" => $savedIds,
        "products" => $products
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["logged_in" => true, "saved_ids" => [], "products" => []]);
}
?>