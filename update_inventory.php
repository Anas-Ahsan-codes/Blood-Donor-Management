<?php
// FILE: api/update_inventory.php
// --- This file updates the units for a blood type. ---

include 'db_connect.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"));
$response = array('success' => false, 'message' => 'Invalid data.');

if (isset($data->bloodType) && isset($data->units)) {
    // Use INSERT ... ON DUPLICATE KEY UPDATE to handle both new and existing blood types
    $stmt = $conn->prepare("INSERT INTO inventory (bloodType, units) VALUES (?, ?) ON DUPLICATE KEY UPDATE units = ?");
    $stmt->bind_param("sii", $data->bloodType, $data->units, $data->units);

    if ($stmt->execute()) {
        $response['success'] = true;
        $response['message'] = 'Inventory updated successfully.';
    } else {
        $response['message'] = 'Execute failed: ' . $stmt->error;
    }
    $stmt->close();
}

echo json_encode($response);
$conn->close();
?>