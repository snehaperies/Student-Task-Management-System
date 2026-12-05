<?php

session_start();

header("Content-Type: application/json");

require_once "db.php";

// Check whether the student is logged in
if (!isset($_SESSION["user_id"])) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);

    exit;
}

$user_id = $_SESSION["user_id"];

$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"] ?? null;
$title = $data["title"] ?? "";
$description = $data["description"] ?? "";
$category = $data["category"] ?? "";
$priority = $data["priority"] ?? "";
$due_date = $data["dueDate"] ?? "";

if (!$id || !$title || !$category || !$priority || !$due_date) {

    echo json_encode([
        "success" => false,
        "message" => "Please provide all required information."
    ]);

    exit;
}

// Update only the logged-in student's task
$sql = "UPDATE tasks SET
        title = ?,
        description = ?,
        category = ?,
        priority = ?,
        due_date = ?
        WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
    "sssssii",
    $title,
    $description,
    $category,
    $priority,
    $due_date,
    $id,
    $user_id
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Task updated successfully!"
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Task update failed."
    ]);

}

$stmt->close();
$conn->close();

?>