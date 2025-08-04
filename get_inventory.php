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