<?php
header('Content-Type: application/json');

$mysqli = new mysqli("localhost", "root", "", "hh");
if ($mysqli->connect_errno) {
    echo json_encode([]);
    exit;
}

$result = $mysqli->query("SELECT id, titulo, descripcion, prioridad, estado FROM solicitudes ORDER BY id DESC");
$solicitudes = [];

while ($row = $result->fetch_assoc()) {
    $solicitudes[] = $row;
}

echo json_encode($solicitudes);
