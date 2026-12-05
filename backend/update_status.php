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

$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"] ?? null;
$status = $data["status"] ?? null;

// Validate information
$allowedStatuses = ["Pending", "In Progress", "Completed"];

if (!$id || !in_array($status, $allowedStatuses, true)) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid task ID or status."
    ]);

    exit;
}

// Update only the logged-in student's task
$sql = "UPDATE tasks
        SET status = ?
        WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);

$stmt->bind_param("sii", $status, $id, $user_id);

if ($stmt->execute()) {

    if ($stmt->affected_rows > 0) {

        echo json_encode([
            "success" => true,
            "message" => "Task status updated successfully."
        ]);

    } else {

        echo json_encode([
            "success" => false,
            "message" => "Task not found or status unchanged."
        ]);

    }

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to update task status."
    ]);

}

$stmt->close();
$conn->close();

?>