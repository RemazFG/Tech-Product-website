<?php
session_start();
header("Content-Type: application/json");
require_once "db.php";

if (!isset($_SESSION["user_id"])) {
    echo json_encode(["success" => false, "message" => "You must be logged in."]);
    exit;
}

$current = $_POST["current_password"] ?? "";
$newPass = $_POST["new_password"] ?? "";

if (strlen($newPass) < 6) {
    echo json_encode(["success" => false, "message" => "New password must be at least 6 characters."]);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT password_hash FROM users WHERE id = ?");
    $stmt->execute([$_SESSION["user_id"]]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !password_verify($current, $user["password_hash"])) {
        echo json_encode(["success" => false, "message" => "Current password is incorrect."]);
        exit;
    }

    $newHash = password_hash($newPass, PASSWORD_DEFAULT);
    $update = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
    $update->execute([$newHash, $_SESSION["user_id"]]);

    echo json_encode(["success" => true, "message" => "Password updated successfully!"]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Could not update password."]);
}
?>