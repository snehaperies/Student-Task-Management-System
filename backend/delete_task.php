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

// Get task ID
$data = json_decode(file_get_contents("php://input"), true);

$id = $data["id"] ?? null;

if (!$id) {
    echo json_encode([
        "success" => false,
        "message" => "Task ID is missing."
    ]);

    exit;
}

// Delete only the task belonging to the logged-in student
$sql = "DELETE FROM tasks WHERE id = ? AND user_id = ?";

$stmt = $conn->prepare($sql);

$stmt->bind_param("ii", $id, $user_id);

if ($stmt->execute()) {

    if ($stmt->affected_rows > 0) {
        echo json_encode([
            "success" => true,
            "message" => "Task deleted successfully!"
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Task not found or you don't have permission."
        ]);
    }

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to delete task."
    ]);

}

$stmt->close();
$conn->close();

?>