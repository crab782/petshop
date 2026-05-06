# 扫描所有 service 接口，并生成 stub 实现

$serviceDir = "src/main/java/com/petshop/service"
$implDir = "src/main/java/com/petshop/service/impl"

# 获取所有接口文件
Get-ChildItem -Path $serviceDir -Recurse -Filter "*.java" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    if ($content -match "public interface (\w+)Service") {
        $interfaceName = $matches[1] + "Service"
        $implFile = "$implDir/${interfaceName}Impl.java"
        
        # 检查是否已有实现
        if (-not (Test-Path $implFile)) {
            Write-Host "Missing: $interfaceName -> $implFile"
        }
    }
}
