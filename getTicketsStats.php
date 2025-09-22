<?php
header('Content-Type: application/json');

$mysqli = new mysqli("localhost", "root", "", "hh");
if ($mysqli->connect_errno) {
    echo json_encode([
        "pendientes" => 0,
        "proceso" => 0,
        "resueltos" => 0,
        "cerrados" => 0
    ]);
    exit;
}

$rol = $_GET['rol'] ?? '';
$user = $_GET['user'] ?? '';

$response = [
    "pendientes" => 0,
    "proceso" => 0,
    "resueltos" => 0,
    "cerrados" => 0
];

if ($rol === "admin") {
    $sql = "SELECT estado, COUNT(*) as total FROM tickets GROUP BY estado";
    $stmt = $mysqli->prepare($sql);
} else if ($rol === "soporte" && !empty($user)) {
    $sql = "SELECT estado, COUNT(*) as total FROM tickets WHERE asignado = ? GROUP BY estado";
    $stmt = $mysqli->prepare($sql);
    $stmt->bind_param("s", $user);
} else {
    echo json_encode($response);
    exit;
}

$stmt->execute();
$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {
    switch (strtolower($row['estado'])) {
        case "pendiente":
            $response["pendientes"] = $row['total'];
            break;
        case "en proceso":
            $response["proceso"] = $row['total'];
            break;
        case "resuelto":
            $response["resueltos"] = $row['total'];
            break;
        case "cerrado":
            $response["cerrados"] = $row['total'];
            break;
    }
}

echo json_encode($response);
