<?php
// Permitir que JavaScript acceda al backend de forma segura
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// 1. Incluimos tu archivo de conexión real (está en la misma carpeta backend)
include_once "conexion.php"; 

// 2. Leemos los datos enviados desde el juego.js
$data = json_decode(file_get_contents("php://input"));

// Validamos que los datos obligatorios no estén vacíos
if (
    !empty($data->nombre_jugador) &&
    isset($data->puntaje_total) &&
    isset($data->tiempo_segundos) &&
    isset($data->nivel_alcanzado)
) {
    try {
        // 3. Preparamos la consulta SQL con tus columnas reales de phpMyAdmin
        $query = "INSERT INTO tabla_records 
                  (nombre_jugador, puntaje_total, tiempo_segundos, nivel_alcanzado) 
                  VALUES (:nombre, :puntos, :tiempo, :nivel)";
        
        $stmt = $pdo->prepare($query);

        // Enlazamos los parámetros para evitar inyecciones SQL
        $stmt->bindParam(":nombre", $data->nombre_jugador);
        $stmt->bindParam(":puntos", $data->puntaje_total);
        $stmt->bindParam(":tiempo", $data->tiempo_segundos);
        $stmt->bindParam(":nivel", $data->nivel_alcanzado);

        // 4. Ejecutamos la inserción en la base de datos
        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array("mensaje" => "¡Récord guardado con éxito en la base de datos!"));
        } else {
            http_response_code(503);
            echo json_encode(array("mensaje" => "No se pudo registrar el récord en el sistema."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("error" => $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("mensaje" => "Datos incompletos enviados desde el juego."));
}
?>