<?php
header('Content-Type: application/json');

$mysqli = new mysqli("localhost", "root", "", "hh");
if ($mysqli->connect_errno) {
    echo json_encode(["status"=>"error","message"=>"Error DB"]);
    exit;
}

$titulo      = $_POST['titulo'] ?? '';
$descripcion = $_POST['descripcion'] ?? '';
$profesor    = $_POST['profesor'] ?? '';  // 👈 CORREGIDO
$prioridad   = $_POST['prioridad'] ?? ''; // 👈 también agrega la prioridad

if (!$titulo || !$descripcion || !$profesor || !$prioridad) {
    echo json_encode(["status"=>"error","message"=>"Faltan datos"]);
    exit;
}

$stmt = $mysqli->prepare("INSERT INTO solicitudes (titulo, descripcion, profesor, prioridad, actualizado) VALUES (?, ?, ?, ?, NOW())");
$stmt->bind_param("ssss", $titulo, $descripcion, $profesor, $prioridad);

if ($stmt->execute()) {
    echo json_encode(["status"=>"ok","message"=>"Solicitud creada"]);
} else {
    echo json_encode(["status"=>"error","message"=>"No se pudo crear solicitud: ".$stmt->error]);
}


// addRequest.php
$profesor = $_POST['profesor']; // viene del input hidden: profSolicitante
$titulo = $_POST['titulo'];
$descripcion = $_POST['descripcion'];
$prioridad = $_POST['prioridad'];

$mysqli->query("INSERT INTO solicitudes (titulo, descripcion, prioridad, profesor) 
                VALUES ('$titulo', '$descripcion', '$prioridad', '$profesor')");
