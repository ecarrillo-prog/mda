<?php
// Incluir el archivo de conexión a la base de datos
require_once 'db_connection.php';

// Establecer la cabecera para la respuesta JSON
header('Content-Type: application/json');

// Obtener los datos del formulario
$titulo = $_POST['titulo'] ?? '';
$descripcion = $_POST['descripcion'] ?? '';
$prioridad = $_POST['prioridad'] ?? '';
$profesor = $_POST['profesor'] ?? '';

// Validar que los campos no estén vacíos
if (empty($titulo) || empty($descripcion) || empty($prioridad) || empty($profesor)) {
    echo json_encode(["status" => "error", "message" => "All fields are required"]);
    exit;
}

// Preparar la consulta para insertar una nueva solicitud
$stmt = $conn->prepare("INSERT INTO solicitudes (titulo, descripcion, prioridad, profesor) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $titulo, $descripcion, $prioridad, $profesor);

// Ejecutar la consulta y verificar si fue exitosa
if ($stmt->execute()) {
    echo json_encode(["status" => "ok", "message" => "Request created successfully"]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to create request"]);
}

// Cerrar el statement y la conexión
$stmt->close();
$conn->close();
?>
