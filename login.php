<?php
// Incluir el archivo de conexión a la base de datos
require_once 'db_connection.php';

// Establecer la cabecera para la respuesta JSON
header('Content-Type: application/json');

// Obtener el email y la contraseña del POST
$email = $_POST['email'] ?? '';
$pass = $_POST['pass'] ?? '';

// Validar que el email y la contraseña no estén vacíos
if (empty($email) || empty($pass)) {
    echo json_encode(["status" => "error", "message" => "Email and password are required"]);
    exit;
}

// Preparar la consulta para obtener el usuario por email
$stmt = $conn->prepare("SELECT id, email, nombre, rol, pass FROM usuarios WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

// Verificar si se encontró un usuario
if ($user = $result->fetch_assoc()) {
    // Verificar si la contraseña coincide con el hash almacenado
    if (password_verify($pass, $user['pass'])) {
        // Si la contraseña es correcta, eliminar el hash del array de usuario
        unset($user['pass']);
        // Devolver una respuesta de éxito con los datos del usuario
        echo json_encode(["status" => "ok", "user" => $user]);
    } else {
        // Si la contraseña es incorrecta, devolver un error
        echo json_encode(["status" => "error", "message" => "Invalid credentials"]);
    }
} else {
    // Si no se encuentra el usuario, devolver un error
    echo json_encode(["status" => "error", "message" => "Invalid credentials"]);
}

// Cerrar el statement y la conexión
$stmt->close();
$conn->close();
?>
