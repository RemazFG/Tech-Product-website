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
    echo json_encode(["success" => false, "message" => "You must be logged in to place an order."]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");
$paymentMethod = trim($data["payment_method"] ?? "");
$address = trim($data["shipping_address"] ?? "");
$total = (float)($data["total"] ?? 0);
$items = $data["items"] ?? [];
$userId = $_SESSION["user_id"];

if (empty($email) || empty($items) || $total <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid order data."]);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Insert main order
    $stmt = $pdo->prepare("
        INSERT INTO orders (user_id, email, payment_method, shipping_address, total_amount, status)
        VALUES (?, ?, ?, ?, ?, 'Processing')
    ");
    $stmt->execute([$userId, $email, $paymentMethod, $address, $total]);
    $orderId = $pdo->lastInsertId();

    // 2. Insert each cart item
    $itemStmt = $pdo->prepare("
        INSERT INTO order_items (order_id, product_id, product_name, price, quantity)
        VALUES (?, ?, ?, ?, ?)
    ");

    foreach ($items as $item) {
        $itemStmt->execute([
            $orderId,
            $item["id"] ?? null,
            $item["name"],
            (float)$item["price"],
            (int)$item["qty"]
        ]);
    }

    $pdo->commit();
    echo json_encode(["success" => true, "order_id" => $orderId]);
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Could not save order."]);
}
?>