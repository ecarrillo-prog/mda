<?php
header('Content-Type: application/json');

$mysqli = new mysqli("localhost", "root", "", "hh");
if ($mysqli->connect_errno) {
    echo json_encode([]);
    exit;
}

$result = $mysqli->query("SELECT id, titulo, descripcion, prioridad, profesor, 
                                 IFNULL(estado,'Pendiente') as estado
                          FROM solicitudes
                          ORDER BY id DESC");

$solicitudes = [];
while ($row = $result->fetch_assoc()) {
    $solicitudes[] = [
        "id"         => $row["id"],
        "titulo"     => $row["titulo"],
        "descripcion"=> $row["descripcion"],
        "prioridad"  => $row["prioridad"],
        "profesor"   => $row["profesor"],
        "estado"     => $row["estado"]
    ];
}

echo json_encode($solicitudes);

