<?php
// FILE: api/add_donor.php
// --- This file adds a new donor. ---

include 'db_connect.php';
header('Content-Type: application/json');

// Get the posted data.
$data = json_decode(file_get_contents("php://input"));

$response = array('success' => false, 'message' => 'Invalid data.');

if (isset($data->name) && isset($data->bloodType) && isset($data->phone) && isset($data->lastDonation)) {
    $stmt = $conn->prepare("INSERT INTO donors (name, bloodType, phone, lastDonation) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $data->name, $data->bloodType, $data->phone, $data->lastDonation);
    
    if ($stmt->execute()) {
        $response['success'] = true;
        $response['message'] = 'Donor added successfully.';
    } else {
        $response['message'] = 'Execute failed: ' . $stmt->error;
    }
    $stmt->close();
}

echo json_encode($response);
$conn->close();
?>

<?php