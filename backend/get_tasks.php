<?php

session_start();

header("Content-Type: application/json");

require_once "db.php";

// Check student login
if (!isset($_SESSION["user_id"])) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);

    exit;
}

$user_id = $_SESSION["user_id"];

// Retrieve only logged-in student's tasks
$sql = "SELECT * FROM tasks
        WHERE user_id = ?
        ORDER BY id DESC";

$stmt = $conn->prepare($sql);

$stmt->bind_param("i", $user_id);

$stmt->execute();

$result = $stmt->get_result();

$tasks = [];

while ($row = $result->fetch_assoc()) {

    $tasks[] = $row;

}

echo json_encode($tasks);

$stmt->close();

$conn->close();

?>