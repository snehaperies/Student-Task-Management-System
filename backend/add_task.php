<?php

session_start();

header("Content-Type: application/json");

require_once "db.php";

// Check login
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

if (
    empty($data["title"]) ||
    empty($data["category"]) ||
    empty($data["priority"]) ||
    empty($data["dueDate"])
) {

    echo json_encode([
        "success" => false,
        "message" => "Please fill in all required fields."
    ]);

    exit;
}

$title = $data["title"];
$description = $data["description"] ?? "";
$category = $data["category"];
$priority = $data["priority"];
$due_date = $data["dueDate"];
$status = "Pending";

// Save task with student ID
$sql = "INSERT INTO tasks
(user_id, title, description, category, priority, due_date, status)
VALUES (?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
    "issssss",
    $user_id,
    $title,
    $description,
    $category,
    $priority,
    $due_date,
    $status
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Task added successfully!",
        "id" => $conn->insert_id
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to add task."
    ]);

}

$stmt->close();
$conn->close();

?>