<?php
header('Content-Type: application/json');

$mysqli = new mysqli("localhost", "root", "", "hh");
if ($mysqli->connect_errno) {
    echo json_encode(['status'=>'error','message'=>'Error DB']);
    exit;
}

$id = $_POST['id'] ?? null;
$estado = $_POST['estado'] ?? null;
$asignado = $_POST['asignado'] ?? null;

if(!$id){
    echo json_encode(['status'=>'error','message'=>'Falta ID']);
    exit;
}

// Actualizar estado si viene
if($estado !== null){
    $stmt = $mysqli->prepare("UPDATE solicitudes SET estado=?, actualizado=NOW() WHERE id=?");
    $stmt->bind_param('si', $estado, $id);
    $stmt->execute();
}

// Actualizar asignado si viene
if($asignado !== null){
    $stmt = $mysqli->prepare("UPDATE solicitudes SET asignado=?, actualizado=NOW() WHERE id=?");
    $stmt->bind_param('si', $asignado, $id);
    $stmt->execute();
}

echo json_encode(['status'=>'ok']);
