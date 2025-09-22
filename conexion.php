<?php
header('Content-Type: application/json');

// Datos de conexión a MySQL
$host = "localhost";
$user = "root";   // usuario por defecto de XAMPP
$pass = "";       // clave vacía en XAMPP
$db   = "hh";     // tu base de datos

$conn = new mysqli($host, $user, $pass, $db);

// Verificar conexión
if ($conn->connect_error) {
    echo json_encode(["status"=>"error","message"=>"Error de conexión: ".$conn->connect_error]);
    exit;
}

// Recibir datos del formulario (desde JS fetch)
$email = $_POST['email'] ?? '';
$password = $_POST['pass'] ?? '';

// Consulta preparada
$sql = "SELECT id, email, nombre, rol FROM usuarios WHERE email=? AND pass=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ss", $email, $password);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();
    echo json_encode(["status"=>"ok", "user"=>$user]);
} else {
    echo json_encode(["status"=>"error","message"=>"Credenciales incorrectas"]);
}

$stmt->close();
$conn->close();
