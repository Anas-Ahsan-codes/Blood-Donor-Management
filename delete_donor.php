<?php
// FILE: api/delete_donor.php
// --- This file deletes a donor. ---

include 'db_connect.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"));
$response = array('success' => false, 'message' => 'Invalid ID.');

if (isset($data->id)) {
    $stmt = $conn->prepare("DELETE FROM donors WHERE id = ?");
    $stmt->bind_param("i", $data->id);

    if ($stmt->execute()) {
        $response['success'] = true;
        $response['message'] = 'Donor deleted successfully.';
    } else {
        $response['message'] = 'Execute failed: ' . $stmt->error;
    }
    $stmt->close();
}

echo json_encode($response);
$conn->close();
?>