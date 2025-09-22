<?php
header('Content-Type: application/json');

$mysqli = new mysqli("localhost", "root", "", "hh");
if ($mysqli->connect_errno) {
    echo json_encode([]);
    exit;
}

$result = $mysqli->query("SELECT id, titulo, descripcion, profesor, categoria, prioridad, 
                                 IFNULL(estado,'Pendiente') as estado,
                                 IFNULL(asignado,'—') as asignado,
                                 IFNULL(actualizado,NOW()) as actualizado
                          FROM tickets
                          ORDER BY id DESC");

$tickets = [];
while ($row = $result->fetch_assoc()) {
    $tickets[] = [
        "id"         => $row["id"],
        "titulo"     => $row["titulo"],
        "desc"       => $row["descripcion"],
        "profesor"   => $row["profesor"],
        "categoria"  => $row["categoria"],
        "prioridad"  => $row["prioridad"],
        "estado"     => $row["estado"],
        "asignado"   => $row["asignado"],
        "actualizado"=> $row["actualizado"],
    ];
}

echo json_encode($tickets);
?>

