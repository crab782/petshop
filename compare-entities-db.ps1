# 数据库中现有的表
$dbTables = @("activity", "address", "admin", "announcement", "appointment", "cart", "category", "favorite", "forum_comment", "forum_post", "merchant", "merchant_settings", "notification", "operation_log", "permission", "pet", "product", "product_order", "product_order_item", "review", "role", "role_permission", "scheduled_task", "search_history", "service", "system_config", "system_settings", "user")

# 从 entity-tables.txt 提取唯一的表名
$entityTables = @{}
Get-Content "E:\g\petshop\entity-tables.txt" | ForEach-Object {
    $parts = $_ -split '\|'
    $tableName = $parts[0]
    $className = $parts[1]
    $relativePath = $parts[2]
    
    if (-not $entityTables.ContainsKey($tableName)) {
        $entityTables[$tableName] = @()
    }
    $entityTables[$tableName] += @{ClassName=$className; Path=$relativePath}
}

# 找出不存在于数据库中的实体类表
$missingTables = @()
foreach ($tableName in ($entityTables.Keys | Sort-Object)) {
    if ($tableName -notin $dbTables) {
        $classes = ($entityTables[$tableName] | ForEach-Object { $_.ClassName }) -join ", "
        $missingTables += @{TableName=$tableName; Classes=$classes}
    }
}

# 输出结果
Write-Output "=== 存在于实体类但数据库中不存在的表 (需要 CREATE TABLE) ==="
Write-Output "总计: $($missingTables.Count) 个表"
Write-Output ""
$missingTables | ForEach-Object {
    Write-Output "表名: $($_.TableName)"
    Write-Output "  对应实体类: $($_.Classes)"
    Write-Output ""
}

# 输出现有表的实体类
Write-Output "`n=== 数据库中已存在的表对应的实体类 ==="
foreach ($table in $dbTables) {
    if ($entityTables.ContainsKey($table)) {
        $classes = ($entityTables[$table] | ForEach-Object { $_.ClassName }) -join ", "
        Write-Output "$table -> $classes"
    } else {
        Write-Output "$table -> (无对应实体类)"
    }
}
