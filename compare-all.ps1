$tables = @("user","product","category","merchant","pet","appointment","service","cart","address","activity","favorite","review","notification","operation_log","system_config","system_settings","product_order","product_order_item","announcement","forum_post","forum_comment","role","permission","role_permission","admin","merchant_settings","scheduled_task","search_history")

$output = @()
foreach ($table in $tables) {
    $output += "=== TABLE: $table ==="
    $columns = & mysql -uroot -p123456 petshop -N -e "SHOW FULL COLUMNS FROM $table" 2>$null
    foreach ($line in $columns) {
        $parts = $line -split '\t'
        $fieldName = $parts[0]
        $fieldType = $parts[1]
        $output += "  $fieldName ($fieldType)"
    }
    $output += ""
}
$output | Out-File -Encoding UTF8 "E:\g\petshop\db-schema.txt"
Write-Output "Done! Schema saved to db-schema.txt"
