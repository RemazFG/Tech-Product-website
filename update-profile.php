<?php
session_start();
header("Content-Type: application/json");
require_once "db.php";

if (!isset($_SESSION["user_id"])) {
    echo json_encode(["success" => false, "message" => "You must be logged in."]);
    exit;
}

$name = trim($_POST["name"] ?? "");

if (empty($name)) {
    echo json_encode(["success" => false, "message" => "Name cannot be empty."]);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE users SET name = ? WHERE id = ?");
    $stmt->execute([$name, $_SESSION["user_id"]]);

    // Update the session so the new name persists on reload
    $_SESSION["user_name"] = $name;

    echo json_encode(["success" => true, "message" => "Profile updated!", "name" => $name]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Could not update profile."]);
}
?>