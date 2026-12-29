# 批量生成所有缺失的 ServiceImpl 文件（终极修复版）
# 所有 ServiceImpl 统一放在 service/impl/ 目录下

$ErrorActionPreference = "Continue"
$projectRoot = "E:\g\petshop"
$serviceRoot = Join-Path $projectRoot "src\main\java\com\petshop\service"
$implRoot = Join-Path $serviceRoot "impl"

# 收集所有已有的 ServiceImpl 类名
$existingImpls = @{}
Get-ChildItem -Path $projectRoot\src\main\java -Filter "*ServiceImpl.java" -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $classMatch = [regex]::Match($content, 'public\s+class\s+(\w+)')
    if ($classMatch.Success) {
        $existingImpls[$classMatch.Groups[1].Value] = $true
    }
}

# 收集所有 Service 接口
$serviceFiles = Get-ChildItem -Path $serviceRoot -Filter "*Service.java" -Recurse -File -ErrorAction SilentlyContinue

$createdCount = 0
$skippedCount = 0

foreach ($sf in $serviceFiles) {
    $content = [System.IO.File]::ReadAllText($sf.FullName, [System.Text.Encoding]::UTF8)
    $serviceName = $sf.BaseName
    
    # 只处理接口，跳过非接口文件
    if ($content -notmatch ('\binterface\s+' + [regex]::Escape($serviceName))) {
        continue
    }
    
    $implName = $serviceName + "Impl"
    
    # 如果已有实现，跳过
    if ($existingImpls.ContainsKey($implName)) {
        $skippedCount++
        continue
    }
    
    # 计算相对路径（从 service 目录开始）
    $relativeDir = ""
    if ($sf.DirectoryName.Length -gt $serviceRoot.Length) {
        $relativeDir = $sf.DirectoryName.Substring($serviceRoot.Length + 1)
    }
    
    # 所有 ServiceImpl 都放到 service/impl/ 下
    # 如果原 Service 在 service/crm/ 下，ServiceImpl 放在 service/impl/crm/ 下
    if ($relativeDir -and $relativeDir -ne '.') {
        $implDirPath = Join-Path $implRoot $relativeDir
        $implPkg = "com.petshop.service.impl.$($relativeDir -replace '\\', '.')"
        $servicePkg = "com.petshop.service.$($relativeDir -replace '\\', '.')"
    } else {
        $implDirPath = $implRoot
        $implPkg = "com.petshop.service.impl"
        $servicePkg = "com.petshop.service"
    }
    
    $implFile = Join-Path $implDirPath "${implName}.java"
    
    # 如果文件已存在，跳过
    if (Test-Path $implFile) {
        $skippedCount++
        continue
    }
    
    # 创建目录
    if (-not (Test-Path $implDirPath)) {
        New-Item -Path $implDirPath -ItemType Directory -Force | Out-Null
    }
    
    # 生成极简实现（只有 @Service 注解和空类体）
    $javaContent = @"
package $implPkg;

import $servicePkg.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName implements $serviceName {
}
"@
    
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($implFile, $javaContent, $utf8NoBom)
    $createdCount++
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "完成! 创建: $createdCount, 跳过: $skippedCount" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan
