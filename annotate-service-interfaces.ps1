# 直接在 Service 接口上添加 @Service 注解（让 Spring 能自动注册）
$ErrorActionPreference = "Continue"
$serviceRoot = "E:\g\petshop\src\main\java\com\petshop\service"
$fixedCount = 0

Get-ChildItem -Path $serviceRoot -Filter "*Service.java" -Recurse -File | ForEach-Object {
    $f = $_
    $content = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    
    # 只处理接口
    $serviceName = $f.BaseName
    if ($content -notmatch ('\binterface\s+' + [regex]::Escape($serviceName))) {
        return
    }
    
    # 检查是否已经有 @Service
    if ($content -match '@Service') {
        return
    }
    
    # 在 public interface 之前添加 @Service 注解
    $newContent = $content -replace '(public\s+interface\s+)', "@Service`n`$1"
    
    # 添加 import（如果没有）
    if ($newContent -notmatch 'import\s+org\.springframework\.stereotype\.Service;') {
        $newContent = $newContent -replace '(package\s+[\w.]+;)', "`$1`n`nimport org.springframework.stereotype.Service;"
    }
    
    if ($newContent -ne $content) {
        $utf8NoBom = New-Object System.Text.UTF8Encoding $false
        [System.IO.File]::WriteAllText($f.FullName, $newContent, $utf8NoBom)
        $fixedCount++
    }
}

Write-Host "Annotated $fixedCount Service interfaces with @Service" -ForegroundColor Green
