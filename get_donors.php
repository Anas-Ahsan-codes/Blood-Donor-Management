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