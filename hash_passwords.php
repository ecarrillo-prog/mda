<?php
// Incluir el archivo de conexión a la base de datos
require_once 'db_connection.php';

// Consulta para seleccionar todos los usuarios
$result = $conn->query("SELECT id, pass FROM usuarios");

// Iterar sobre cada usuario para hashear su contraseña
while ($row = $result->fetch_assoc()) {
    $userId = $row['id'];
    $plainPassword = $row['pass'];

    // Hashear la contraseña
    $hashedPassword = password_hash($plainPassword, PASSWORD_DEFAULT);

    // Preparar la consulta para actualizar la contraseña
    $updateStmt = $conn->prepare("UPDATE usuarios SET pass = ? WHERE id = ?");
    $updateStmt->bind_param("si", $hashedPassword, $userId);
    $updateStmt->execute();
    $updateStmt->close();
}

echo "All passwords have been hashed successfully.";

// Cerrar la conexión a la base de datos
$conn->close();
?>
