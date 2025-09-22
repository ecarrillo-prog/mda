<?php
// Incluir el archivo de conexión a la base de datos
require_once 'db_connection.php';

// Establecer la cabecera para la respuesta JSON
header('Content-Type: application/json');

// Obtener los datos del POST
$id = $_POST['id'] ?? '';
$estado = $_POST['estado'] ?? '';

// Validar que los campos no estén vacíos
if (empty($id) || empty($estado)) {
    echo json_encode(["status" => "error", "message" => "ID and estado are required"]);
    exit;
}

// Preparar la consulta para actualizar el estado de la solicitud
$stmt = $conn->prepare("UPDATE solicitudes SET estado = ? WHERE id = ?");
$stmt->bind_param("si", $estado, $id);

// Ejecutar la consulta y verificar si fue exitosa
if ($stmt->execute()) {
    echo json_encode(["status" => "ok", "message" => "Request updated successfully"]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to update request"]);
}

// Cerrar el statement y la conexión
$stmt->close();
$conn->close();
?>
