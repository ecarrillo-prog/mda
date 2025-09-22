<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');

$mysqli = new mysqli("localhost", "root", "", "hh");

if ($mysqli->connect_errno) {
    echo json_encode(["status" => "error", "message" => "DB error"]);
    exit;
}

$email = $_POST['email'] ?? '';
$pass  = $_POST['pass'] ?? '';

$stmt = $mysqli->prepare("SELECT id, email, nombre, rol, pass FROM usuarios WHERE email=? AND pass=? LIMIT 1");
$stmt->bind_param("ss", $email, $pass);
$stmt->execute();
$result = $stmt->get_result();

if ($user = $result->fetch_assoc()) {
    unset($user['pass']);
    echo json_encode(["status" => "ok", "user" => $user]);
} else {
    echo json_encode(["status" => "error", "message" => "Credenciales incorrectas"]);
}
?>

