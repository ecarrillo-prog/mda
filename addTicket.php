<?php
// Incluir el archivo de conexión a la base de datos
require_once 'db_connection.php';

// Establecer la cabecera para la respuesta JSON
header('Content-Type: application/json');

// Obtener los datos del formulario
$titulo = $_POST['titulo'] ?? '';
$descripcion = $_POST['descripcion'] ?? '';
$categoria = $_POST['categoria'] ?? '';
$prioridad = $_POST['prioridad'] ?? '';
$reporter = $_POST['reporter'] ?? '';

// Validar que los campos no estén vacíos
if (empty($titulo) || empty($descripcion) || empty($categoria) || empty($prioridad) || empty($reporter)) {
    echo json_encode(["status" => "error", "message" => "All fields are required"]);
    exit;
}

// Preparar la consulta para insertar un nuevo ticket
$stmt = $conn->prepare("INSERT INTO tickets (titulo, descripcion, categoria, prioridad, profesor) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sssss", $titulo, $descripcion, $categoria, $prioridad, $reporter);

// Ejecutar la consulta y verificar si fue exitosa
if ($stmt->execute()) {
    echo json_encode(["status" => "ok", "message" => "Ticket created successfully"]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to create ticket"]);
}

// Cerrar el statement y la conexión
$stmt->close();
$conn->close();
?>
