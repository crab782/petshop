# 终极修复：所有 ServiceImpl 都使用最简单的空实现
$ErrorActionPreference = "Continue"
$projectRoot = "E:\g\petshop"
$serviceRoot = Join-Path $projectRoot "src\main\java\com\petshop\service"
$implRoot = Join-Path $serviceRoot "impl"
$createdCount = 0
$skippedCount = 0

# 收集所有 git 仓库中已有的 ServiceImpl
$existingImpls = @{}
$gitImpls = & git -C $projectRoot ls-files -- "src/main/java/com/petshop/service/impl/*ServiceImpl.java" 2>$null
foreach ($relPath in $gitImpls) {
    $absPath = Join-Path $projectRoot $relPath
    if (Test-Path $absPath) {
        $content = [System.IO.File]::ReadAllText($absPath, [System.Text.Encoding]::UTF8)
        $classMatch = [regex]::Match($content, 'public\s+class\s+(\w+)')
        if ($classMatch.Success) {
            $existingImpls[$classMatch.Groups[1].Value] = $true
        }
    }
}

# 收集所有已在磁盘上的 ServiceImpl
Get-ChildItem -Path $serviceRoot -Filter "*ServiceImpl.java" -Recurse -File | ForEach-Object {
    $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $classMatch = [regex]::Match($content, 'public\s+class\s+(\w+)')
    if ($classMatch.Success) {
        $existingImpls[$classMatch.Groups[1].Value] = $true
    }
}

# 收集所有 Service 接口
$serviceFiles = Get-ChildItem -Path $serviceRoot -Filter "*Service.java" -Recurse -File

foreach ($sf in $serviceFiles) {
    $content = [System.IO.File]::ReadAllText($sf.FullName, [System.Text.Encoding]::UTF8)
    $serviceName = $sf.BaseName
    
    # 只处理接口
    if ($content -notmatch ('\binterface\s+' + [regex]::Escape($serviceName))) {
        $skippedCount++
        continue
    }
    
    $implName = $serviceName + "Impl"
    
    # 如果已有实现，跳过
    if ($existingImpls.ContainsKey($implName)) {
        $skippedCount++
        continue
    }
    
    # 计算相对于 serviceRoot 的路径
    $fullDir = $sf.DirectoryName
    if ($fullDir.Length -gt $serviceRoot.Length) {
        $relativeDir = $fullDir.Substring($serviceRoot.Length + 1)
        $pkg = "com.petshop.service." + ($relativeDir -replace '\\', '.')
    } else {
        $relativeDir = ""
        $pkg = "com.petshop.service"
    }
    
    # ServiceImpl 应该在 service/impl/ 对应的子目录下
    if ($relativeDir) {
        $implPkg = "com.petshop.service.impl.$($relativeDir -replace '\\', '.')"
    } else {
        $implPkg = "com.petshop.service.impl"
    }
    
    if ($relativeDir) {
        $implDirPath = Join-Path $implRoot ($relativeDir -replace '\.', '\')
    } else {
        $implDirPath = $implRoot
    }
    
    $implFile = Join-Path $implDirPath "${implName}.java"
    if (Test-Path $implFile) {
        $skippedCount++
        continue
    }
    
    # 创建目录
    if (-not (Test-Path $implDirPath)) {
        New-Item -Path $implDirPath -ItemType Directory -Force | Out-Null
    }
    
    # 生成极简空实现 - 不引用任何 Mapper 或 Entity
    $javaContent = "package $implPkg;`n`nimport $pkg.$serviceName;`nimport org.springframework.stereotype.Service;`n`n@Service`npublic class $implName implements $serviceName {`n}`n"
    
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($implFile, $javaContent, $utf8NoBom)
    $createdCount++
}

Write-Host "Created: $createdCount, Skipped: $skippedCount" -ForegroundColor Green
