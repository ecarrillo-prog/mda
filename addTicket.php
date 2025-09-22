<?php
header('Content-Type: application/json');

$mysqli = new mysqli("localhost", "root", "", "hh");
if ($mysqli->connect_errno) {
    echo json_encode(["status"=>"error","message"=>"Error DB"]);
    exit;
}

$titulo     = $_POST['titulo'] ?? '';
$descripcion= $_POST['descripcion'] ?? '';
$profesor   = $_POST['reporter'] ?? '';
$categoria  = $_POST['categoria'] ?? '';
$prioridad  = $_POST['prioridad'] ?? '';

if (!$titulo || !$descripcion || !$profesor) {
    echo json_encode(["status"=>"error","message"=>"Faltan datos"]);
    exit;
}

$stmt = $mysqli->prepare("INSERT INTO tickets (titulo, descripcion, profesor, categoria, prioridad) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sssss", $titulo, $descripcion, $profesor, $categoria, $prioridad);

if ($stmt->execute()) {
    echo json_encode(["status"=>"ok","message"=>"Ticket creado"]);
} else {
    echo json_encode(["status"=>"error","message"=>"No se pudo crear ticket"]);
}

?>


