<?php
header('Content-Type: application/json');

// Conexión a la BD
$mysqli = new mysqli("localhost", "root", "", "hh");
if ($mysqli->connect_errno) {
    echo json_encode(["status"=>"error","message"=>"Error DB"]);
    exit;
}

// Recibir datos del POST
$id       = $_POST['id'] ?? '';
$estado   = $_POST['estado'] ?? null;
$asignado = $_POST['asignado'] ?? null;

if (!$id) {
    echo json_encode(["status"=>"error","message"=>"Falta ID"]);
    exit;
}

// Preparar campos a actualizar
$fields = [];
$params = [];
$types  = '';

if ($estado !== null) {
    $fields[] = "estado=?";
    $params[] = $estado;
    $types .= 's';
}

if ($asignado !== null) {
    $fields[] = "asignado=?";
    $params[] = $asignado;
    $types .= 's';
}

if (empty($fields)) {
    echo json_encode(["status"=>"error","message"=>"Nada que actualizar"]);
    exit;
}

// Agregar ID al final
$params[] = $id;
$types .= 'i';

// Consulta final (ahora apunta a tickets)
$sql = "UPDATE tickets SET " . implode(", ", $fields) . ", actualizado=NOW() WHERE id=?";
$stmt = $mysqli->prepare($sql);

if (!$stmt) {
    echo json_encode(["status"=>"error","message"=>"Error preparando consulta: " . $mysqli->error]);
    exit;
}

// Vincular parámetros y ejecutar
$stmt->bind_param($types, ...$params);
if ($stmt->execute()) {
    echo json_encode(["status"=>"ok","message"=>"Ticket actualizado"]);
} else {
    echo json_encode(["status"=>"error","message"=>"No se pudo actualizar: " . $stmt->error]);
}



