<?php

session_start();

header("Content-Type: application/json");

require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

$sql = "SELECT * FROM users WHERE email = ?";

$stmt = $conn->prepare($sql);

$stmt->bind_param("s", $email);

$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 1) {

    $user = $result->fetch_assoc();

    if (password_verify($password, $user["password"])) {

        session_regenerate_id(true);

        $_SESSION["user_id"] = $user["id"];

        $_SESSION["student_name"] = $user["student_name"];

        echo json_encode([
            "success" => true,
            "message" => "Login successful!"
        ]);

    } else {

        echo json_encode([
            "success" => false,
            "message" => "Incorrect email or password."
        ]);

    }

} else {

    echo json_encode([
        "success" => false,
        "message" => "Incorrect email or password."
    ]);

}

$stmt->close();
$conn->close();

?>