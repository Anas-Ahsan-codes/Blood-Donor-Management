<?php
// FILE: api/db_connect.php
// --- This file connects to your database. ---

$servername = "localhost";
$username = "root"; // Default XAMPP username
$password = "";     // Default XAMPP password
$dbname = "bloodbank_system";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
  die("Connection failed: " . $conn->connect_error);
}
?>

<?php
// FILE: api/get_donors.php
// --- This file retrieves all donors from the database. ---

include 'db_connect.php';
header('Content-Type: application/json');

$sql = "SELECT id, name, bloodType, phone, lastDonation FROM donors ORDER BY name";
$result = $conn->query($sql);

$donors = array();
if ($result->num_rows > 0) {
  while($row = $result->fetch_assoc()) {
    $donors[] = $row;
  }
}

echo json_encode($donors);

$conn->close();
?>

<?php
// FILE: api/get_inventory.php
// --- This file retrieves all inventory items. ---

include 'db_connect.php';
header('Content-Type: application/json');

$sql = "SELECT bloodType, units FROM inventory";
$result = $conn->query($sql);

$inventory = array();
if ($result->num_rows > 0) {
  while($row = $result->fetch_assoc()) {
    $inventory[] = $row;
  }
}

echo json_encode($inventory);

$conn->close();
?>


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
// FILE: api/update_donor.php
// --- This file updates an existing donor. ---

include 'db_connect.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"));
$response = array('success' => false, 'message' => 'Invalid data.');

if (isset($data->id) && isset($data->name) && isset($data->bloodType) && isset($data->phone) && isset($data->lastDonation)) {
    $stmt = $conn->prepare("UPDATE donors SET name = ?, bloodType = ?, phone = ?, lastDonation = ? WHERE id = ?");
    $stmt->bind_param("ssssi", $data->name, $data->bloodType, $data->phone, $data->lastDonation, $data->id);

    if ($stmt->execute()) {
        $response['success'] = true;
        $response['message'] = 'Donor updated successfully.';
    } else {
        $response['message'] = 'Execute failed: ' . $stmt->error;
    }
    $stmt->close();
}

echo json_encode($response);
$conn->close();
?>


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
