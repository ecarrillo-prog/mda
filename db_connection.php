<?php
// Activar la visualización de errores para depuración
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Configuración de la base de datos
$db_host = "localhost";
$db_user = "root";
$db_pass = "";
$db_name = "hh";

// Crear una nueva conexión mysqli
$conn = new mysqli($db_host, $db_user, $db_pass, $db_name);

// Verificar si la conexión fue exitosa
if ($conn->connect_error) {
    // Si hay un error, se termina la ejecución y se muestra un mensaje
    die("Connection failed: " . $conn->connect_error);
}

// Establecer el charset a utf8mb4 para soportar caracteres especiales
$conn->set_charset("utf8mb4");
?>
