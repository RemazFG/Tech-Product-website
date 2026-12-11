<?php
session_start();
header("Content-Type: application/json");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode(["success" => false, "message" => "Invalid request method."]);
    exit;
}

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "require_login" => true,
        "message" => "Please log in to save products."
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$productId = (int)($data["product_id"] ?? 0);
$userId = $_SESSION["user_id"];

if ($productId <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid product."]);
    exit;
}

try {
    // Check if already saved
    $check = $pdo->prepare("SELECT id FROM saved_products WHERE user_id = ? AND product_id = ?");
    $check->execute([$userId, $productId]);
    $existing = $check->fetch();

    if ($existing) {
        $del = $pdo->prepare("DELETE FROM saved_products WHERE id = ?");
        $del->execute([$existing["id"]]);
        echo json_encode(["success" => true, "saved" => false]);
    } else {
        $ins = $pdo->prepare("INSERT INTO saved_products (user_id, product_id) VALUES (?, ?)");
        $ins->execute([$userId, $productId]);
        echo json_encode(["success" => true, "saved" => true]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Could not update wishlist."]);
}
?>