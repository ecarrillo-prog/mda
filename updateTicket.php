<?php
// Incluir el archivo de conexión a la base de datos
require_once 'db_connection.php';

// Establecer la cabecera para la respuesta JSON
header('Content-Type: application/json');

// Obtener los datos del POST
$id = $_POST['id'] ?? '';
$estado = $_POST['estado'] ?? null;
$asignado = $_POST['asignado'] ?? null;

// Validar que el ID no esté vacío
if (empty($id)) {
    echo json_encode(["status" => "error", "message" => "Ticket ID is required"]);
    exit;
}

// Construir la consulta dinámicamente
$query = "UPDATE tickets SET ";
$params = [];
$types = "";

if ($estado !== null) {
    $query .= "estado = ?, ";
    $params[] = $estado;
    $types .= "s";
}

if ($asignado !== null) {
    $query .= "asignado = ?, ";
    $params[] = $asignado;
    $types .= "s";
}

// Quitar la coma y el espacio extra al final
$query = rtrim($query, ', ');

// Añadir la condición WHERE
$query .= " WHERE id = ?";
$params[] = $id;
$types .= "i";

// Preparar y ejecutar la consulta
$stmt = $conn->prepare($query);
$stmt->bind_param($types, ...$params);

if ($stmt->execute()) {
    echo json_encode(["status" => "ok", "message" => "Ticket updated successfully"]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to update ticket"]);
}

// Cerrar el statement y la conexión
$stmt->close();
$conn->close();
?>
