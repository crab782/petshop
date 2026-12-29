$ErrorActionPreference = "Stop"

# 实体类目录
$entityDir = "E:\g\petshop\src\main\java\com\petshop\entity"

# 数据库中现有的表及其列（从 db-schema.txt 提取）
$dbSchemas = @{
    "user" = @("id","username","email","password","phone","avatar","created_at","updated_at","status")
    "product" = @("id","merchant_id","name","description","price","stock","image","created_at","updated_at","category","low_stock_threshold","status","rating","sales_volume")
    "category" = @("id","created_at","description","icon","merchant_id","name","product_count","sort","status","updated_at")
    "merchant" = @("id","name","contact_person","phone","email","password","address","logo","status","created_at","updated_at","rating","rejection_reason")
    "pet" = @("id","user_id","name","type","breed","age","gender","avatar","description","created_at","updated_at")
    "appointment" = @("id","user_id","merchant_id","service_id","pet_id","appointment_time","status","total_price","notes","created_at","updated_at","order_no")
    "service" = @("id","merchant_id","name","description","price","duration","image","created_at","updated_at","category","status","rating","reservation_count")
    "cart" = @("id","created_at","quantity","updated_at","product_id","user_id")
    "address" = @("id","city","contact_name","created_at","detail_address","district","is_default","phone","province","updated_at","user_id")
    "activity" = @("id","created_at","description","end_time","name","start_time","status","type","updated_at","organizer","location","max_participants","current_participants")
    "favorite" = @("id","user_id","merchant_id","created_at","product_id","service_id")
    "review" = @("id","user_id","merchant_id","service_id","appointment_id","rating","comment","created_at","reply_content","reply_time","status","image")
    "notification" = @("id","content","created_at","is_read","summary","title","type","user_id")
    "operation_log" = @("id","action","admin_id","admin_name","created_at","detail","ip_address","target_id","target_type")
    "system_config" = @("id","contact_email","contact_phone","created_at","footer_text","icp_number","logo","site_description","site_keywords","site_name","updated_at")
    "system_settings" = @("id","alipay_app_id","alipay_notify_url","alipay_private_key","alipay_public_key","allowed_file_types","created_at","email_from","email_password","email_port","email_smtp","email_username","max_file_size","sms_api_key","sms_api_secret","sms_provider","sms_sign_name","updated_at","upload_path","wechat_app_id","wechat_app_secret","wechat_mch_id","wechat_pay_cert","wechat_pay_key")
    "product_order" = @("id","user_id","merchant_id","total_price","status","shipping_address","created_at","updated_at","cancelled_at","completed_at","freight","logistics_company","logistics_number","order_no","paid_at","pay_method","remark","shipped_at","transaction_id")
    "product_order_item" = @("id","order_id","product_id","quantity","price")
    "announcement" = @("id","title","content","created_at","updated_at","status")
    "forum_post" = @("id","user_id","title","content","view_count","like_count","created_at","updated_at")
    "forum_comment" = @("id","post_id","user_id","content","created_at")
    "role" = @("id","created_at","description","name","updated_at")
    "permission" = @("id","code","created_at","description","name")
    "role_permission" = @("role_id","permission_id")
    "admin" = @("id","username","password","created_at","updated_at")
    "merchant_settings" = @("id","appointment_notification","created_at","is_open","notification_type","order_notification","review_notification","updated_at","merchant_id")
    "scheduled_task" = @("id","created_at","cron_expression","description","last_execute_time","name","next_execute_time","status","type","updated_at")
    "search_history" = @("id","created_at","keyword","user_id")
}

# 实体类到表名的映射
$entityTableMap = @{
    "User" = "user"
    "Product" = "product"
    "Category" = "category"
    "Merchant" = "merchant"
    "Pet" = "pet"
    "Appointment" = "appointment"
    "Service" = "service"
    "Cart" = "cart"
    "Address" = "address"
    "Activity" = "activity"
    "Favorite" = "favorite"
    "Review" = "review"
    "Notification" = "notification"
    "OperationLog" = "operation_log"
    "SystemConfig" = "system_config"
    "SystemSettings" = "system_settings"
    "ProductOrder" = "product_order"
    "ProductOrderItem" = "product_order_item"
    "Announcement" = "announcement"
    "ForumPost" = "forum_post"
    "ForumComment" = "forum_comment"
    "Role" = "role"
    "Permission" = "permission"
    "Admin" = "admin"
    "MerchantSettings" = "merchant_settings"
    "ScheduledTask" = "scheduled_task"
    "SearchHistory" = "search_history"
}

# 提取实体类字段
function Get-EntityFields {
    param([string]$filePath)
    
    $content = Get-Content $filePath -Raw
    $fields = @()
    
    # Match @TableField annotated fields or simple field declarations
    $lines = $content -split "`n"
    $skipNext = $false
    
    foreach ($i in 0..($lines.Length - 1)) {
        $line = $lines[$i].Trim()
        
        # Skip if @TableField(exist = false)
        if ($line -match '@TableField\s*\(\s*exist\s*=\s*false\s*\)') {
            $skipNext = $true
            continue
        }
        
        # Skip annotations
        if ($line -match '^@' -or $line -eq '' -or $line -match '^(package|import|public class|private static|//|}|\{)') {
            continue
        }
        
        # Match field declarations like: private String fieldName;
        if ($line -match 'private\s+(\w+(?:<[^>]+>)?)\s+(\w+)\s*;') {
            $fieldName = $Matches[2]
            
            # Skip if previously marked as non-existent
            if ($skipNext) {
                $skipNext = $false
                continue
            }
            
            # Convert camelCase to snake_case
            $snakeCase = $fieldName -creplace '([a-z0-9])([A-Z])', '$1_$2'
            $snakeCase = $snakeCase -creplace '([A-Z])([A-Z][a-z])', '$1_$2'
            $snakeCase = $snakeCase.ToLower()
            
            # Check if there's a @TableField with explicit name
            if ($i -gt 0) {
                $prevLine = $lines[$i-1].Trim()
                if ($prevLine -match '@TableField\s*\(\s*value\s*=\s*"([^"]+)"\s*\)') {
                    $snakeCase = $Matches[1]
                } elseif ($prevLine -match '@TableField\s*\(\s*"([^"]+)"\s*\)') {
                    $snakeCase = $Matches[1]
                }
            }
            
            $fields += $snakeCase
        }
    }
    
    return $fields
}

# 对比结果
$alterStatements = @()
$missingEntities = @()
$allMissingTables = @()

Write-Output "=========================================="
Write-Output "实体类与数据库表结构对比报告"
Write-Output "=========================================="
Write-Output ""

# 1. 检查已有表的字段差异
Write-Output "【一】已有表的字段差异（需要 ALTER TABLE 添加列）"
Write-Output "------------------------------------------"
Write-Output ""

foreach ($entityName in $entityTableMap.Keys | Sort-Object) {
    $tableName = $entityTableMap[$entityName]
    $dbColumns = $dbSchemas[$tableName]
    
    # 找到实体类文件
    $entityFile = Get-ChildItem -Path $entityDir -Recurse -Filter "$entityName.java" | Select-Object -First 1
    
    if (-not $entityFile) {
        continue
    }
    
    $entityFields = Get-EntityFields -filePath $entityFile.FullName
    
    # 找出实体类中有但数据库中没有的字段
    $missingColumns = @()
    foreach ($field in $entityFields) {
        if ($field -notin $dbColumns) {
            $missingColumns += $field
        }
    }
    
    # 找出数据库中有但实体类中没有的字段
    $extraColumns = @()
    foreach ($col in $dbColumns) {
        if ($col -notin $entityFields) {
            $extraColumns += $col
        }
    }
    
    if ($missingColumns.Count -gt 0 -or $extraColumns.Count -gt 0) {
        Write-Output "表: $tableName (实体: $entityName)"
        if ($missingColumns.Count -gt 0) {
            Write-Output "  缺失列 (实体类有，数据库无): $($missingColumns -join ', ')"
            foreach ($col in $missingColumns) {
                $alterStatements += "ALTER TABLE $tableName ADD COLUMN $col VARCHAR(255) NULL;"
            }
        }
        if ($extraColumns.Count -gt 0) {
            Write-Output "  多余列 (数据库有，实体类无): $($extraColumns -join ', ')"
        }
        Write-Output ""
    }
}

Write-Output ""
Write-Output "【二】不存在于数据库中的实体类表（需要 CREATE TABLE）"
Write-Output "------------------------------------------"
Write-Output ""

# 从 entity-tables.txt 获取所有表名
$allEntityTables = @{}
Get-Content "E:\g\petshop\entity-tables.txt" | ForEach-Object {
    $parts = $_ -split '\|'
    $tableName = $parts[0]
    $className = $parts[1]
    if (-not $allEntityTables.ContainsKey($tableName)) {
        $allEntityTables[$tableName] = @()
    }
    $allEntityTables[$tableName] += $className
}

$dbTableList = $dbSchemas.Keys
$missingTableCount = 0

foreach ($tableName in ($allEntityTables.Keys | Sort-Object)) {
    if ($tableName -notin $dbTableList) {
        $classes = $allEntityTables[$tableName] -join ", "
        $missingTableCount++
        Write-Output "$missingTableCount. $tableName (实体类: $classes)"
    }
}

Write-Output ""
Write-Output "总计: $missingTableCount 个表需要创建"
Write-Output ""
Write-Output "=========================================="
Write-Output "ALTER TABLE 语句"
Write-Output "=========================================="
Write-Output ""
$alterStatements | ForEach-Object { Write-Output $_ }
Write-Output ""
Write-Output "=========================================="
Write-Output "完成"
Write-Output "=========================================="
