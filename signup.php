<?php
session_start();
header("Content-Type: application/json");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode(["success" => false, "message" => "Invalid request method."]);
    exit;
}

$name = trim($_POST["name"] ?? "");
$email = trim($_POST["email"] ?? "");
$password = $_POST["password"] ?? "";

if (empty($name) || empty($email) || strlen($password) < 6) {
    echo json_encode(["success" => false, "message" => "Please fill in all fields (password min. 6 characters)."]);
    exit;
}

try {
    // Check if email already exists
    $check = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $check->execute([$email]);
    if ($check->fetch()) {
        echo json_encode(["success" => false, "message" => "An account with this email already exists."]);
        exit;
    }

    // Hash password and insert user
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)");
    $stmt->execute([$name, $email, $passwordHash]);

    // Log the user in immediately via session
    $_SESSION["user_id"] = $pdo->lastInsertId();
    $_SESSION["user_name"] = $name;
    $_SESSION["user_email"] = $email;

    echo json_encode(["success" => true, "message" => "Account created successfully."]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Registration failed. Please try again."]);
}
?>