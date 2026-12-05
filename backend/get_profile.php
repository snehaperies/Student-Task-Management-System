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

// Retrieve logged-in student's profile
$sql = "SELECT student_name, student_id, email, degree, academic_year
        FROM student_profiles
        WHERE user_id = ?
        LIMIT 1";

$stmt = $conn->prepare($sql);

$stmt->bind_param("i", $user_id);

$stmt->execute();

$result = $stmt->get_result();

if ($result && $result->num_rows > 0) {

    $profile = $result->fetch_assoc();

    echo json_encode([
        "success" => true,
        "profile" => $profile
    ]);

} else {

    echo json_encode([
        "success" => true,
        "profile" => null
    ]);

}

$stmt->close();
$conn->close();

?>