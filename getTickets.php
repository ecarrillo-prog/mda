<?php
// Incluir el archivo de conexión a la base de datos
require_once 'db_connection.php';

// Establecer la cabecera para la respuesta JSON
header('Content-Type: application/json');

// Consulta para obtener todos los tickets
$result = $conn->query("SELECT * FROM tickets ORDER BY id DESC");

// Array para almacenar los tickets
$tickets = [];

// Iterar sobre los resultados y añadirlos al array
while ($row = $result->fetch_assoc()) {
    $tickets[] = $row;
}

// Devolver los tickets en formato JSON
echo json_encode($tickets);

// Cerrar la conexión
$conn->close();
?>
