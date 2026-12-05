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

$name = trim($data["studentName"] ?? "");
$studentId = trim($data["studentId"] ?? "");
$email = trim($data["studentEmail"] ?? "");
$degree = trim($data["studentDegree"] ?? "");
$year = trim($data["academicYear"] ?? "");

if (!$name || !$studentId || !$email || !$degree || !$year) {
    echo json_encode([
        "success" => false,
        "message" => "Please fill in all fields."
    ]);
    exit;
}

// Check whether this student already has a profile
$checkSql = "SELECT user_id FROM student_profiles WHERE user_id = ? LIMIT 1";

$checkStmt = $conn->prepare($checkSql);
$checkStmt->bind_param("i", $user_id);
$checkStmt->execute();

$result = $checkStmt->get_result();

if ($result->num_rows > 0) {

    // Update this student's existing profile
    $sql = "UPDATE student_profiles
            SET student_name = ?,
                student_id = ?,
                email = ?,
                degree = ?,
                academic_year = ?
            WHERE user_id = ?";

    $stmt = $conn->prepare($sql);

    $stmt->bind_param(
        "sssssi",
        $name,
        $studentId,
        $email,
        $degree,
        $year,
        $user_id
    );

} else {

    // Create a new profile for this student
    $sql = "INSERT INTO student_profiles
            (user_id, student_name, student_id, email, degree, academic_year)
            VALUES (?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);

    $stmt->bind_param(
        "isssss",
        $user_id,
        $name,
        $studentId,
        $email,
        $degree,
        $year
    );
}

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Profile saved successfully!"
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Unable to save profile."
    ]);

}

$checkStmt->close();
$stmt->close();
$conn->close();

?>