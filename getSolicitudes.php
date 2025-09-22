<?php
// Incluir el archivo de conexión a la base de datos
require_once 'db_connection.php';

// Establecer la cabecera para la respuesta JSON
header('Content-Type: application/json');

// Consulta para obtener todas las solicitudes
$result = $conn->query("SELECT * FROM solicitudes ORDER BY id DESC");

// Array para almacenar las solicitudes
$solicitudes = [];

// Iterar sobre los resultados y añadirlos al array
while ($row = $result->fetch_assoc()) {
    $solicitudes[] = $row;
}

// Devolver las solicitudes en formato JSON
echo json_encode($solicitudes);

// Cerrar la conexión
$conn->close();
?>
