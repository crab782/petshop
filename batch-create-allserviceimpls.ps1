# 批量生成所有缺失的 ServiceImpl 文件（终极完整版 - 针对 IService 继承的接口）

$ErrorActionPreference = "Continue"
$projectRoot = "E:\g\petshop"
$serviceRoot = Join-Path $projectRoot "src\main\java\com\petshop\service"
$implRoot = Join-Path $serviceRoot "impl"
$createdCount = 0
$skippedCount = 0

# 收集所有已有的 ServiceImpl 类名
$existingImpls = @{}
Get-ChildItem -Path $projectRoot\src\main\java -Filter "*ServiceImpl.java" -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $classMatch = [regex]::Match($content, 'public\s+class\s+(\w+)')
    if ($classMatch.Success) {
        $existingImpls[$classMatch.Groups[1].Value] = $true
    }
}

# 收集所有 Mapper
$mapperMap = @{}
$mapperDir = Join-Path $projectRoot "src\main\java\com\petshop\mapper"
Get-ChildItem -Path $mapperDir -Filter "*Mapper.java" -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    $classMatch = [regex]::Match($content, 'public\s+interface\s+(\w+)')
    if ($classMatch.Success) {
        $mapperName = $classMatch.Groups[1].Value
        $mapperPkg = [regex]::Match($content, 'package\s+([\w.]+);').Groups[1].Value
        $mapperMap[$mapperName] = $mapperPkg
    }
}

# 收集所有 Entity
$entityMap = @{}
$entityDir = Join-Path $projectRoot "src\main\java\com\petshop\entity"
Get-ChildItem -Path $entityDir -Filter "*.java" -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
    # 跳过非实体类
    if ($content -notmatch 'public\s+class\s+' -or $content -match 'public\s+class\s+\w+\s+(extends\s+\w+|implements\s+\w+|{)') {
        $classMatch = [regex]::Match($content, 'public\s+class\s+(\w+)')
        if ($classMatch.Success) {
            $entityName = $classMatch.Groups[1].Value
            $entityPkg = [regex]::Match($content, 'package\s+([\w.]+);').Groups[1].Value
            $entityMap[$entityName] = $entityPkg
        }
    }
}

# 收集所有 Service 接口
$serviceFiles = Get-ChildItem -Path $serviceRoot -Filter "*Service.java" -Recurse -File -ErrorAction SilentlyContinue

foreach ($sf in $serviceFiles) {
    $content = [System.IO.File]::ReadAllText($sf.FullName, [System.Text.Encoding]::UTF8)
    $serviceName = $sf.BaseName
    
    # 只处理接口
    if ($content -notmatch ('\binterface\s+' + [regex]::Escape($serviceName))) {
        continue
    }
    
    $implName = $serviceName + "Impl"
    
    # 如果已有实现，跳过
    if ($existingImpls.ContainsKey($implName)) {
        $skippedCount++
        continue
    }
    
    # 计算包路径
    $relativeDir = ""
    if ($sf.DirectoryName.Length -gt $serviceRoot.Length) {
        $relativeDir = $sf.DirectoryName.Substring($serviceRoot.Length + 1)
    }
    
    # ServiceImpl 放到 service/impl/ 对应子目录下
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
    
    if (Test-Path $implFile) {
        $skippedCount++
        continue
    }
    
    # 检查是否继承了 IService<Entity>
    $inheritsIService = $content -match 'extends\s+IService<(\w+)>'
    
    # 创建目录
    if (-not (Test-Path $implDirPath)) {
        New-Item -Path $implDirPath -ItemType Directory -Force | Out-Null
    }
    
    if ($inheritsIService) {
        # 提取 Entity 类型
        $entityMatch = [regex]::Match($content, 'IService<(\w+)>')
        $entityName = $entityMatch.Groups[1].Value
        
        # 生成 Mapper 名称
        $mapperName = $entityName + "Mapper"
        
        # 检查 Mapper 是否存在
        $hasMapper = $mapperMap.ContainsKey($mapperName)
        $mapperPkg = if ($hasMapper) { $mapperMap[$mapperName] } else { "com.petshop.mapper" }
        
        # 检查 Entity 是否存在
        $hasEntity = $entityMap.ContainsKey($entityName)
        $entityPkg = if ($hasEntity) { $entityMap[$entityName] } else { "com.petshop.entity" }
        
        # 生成 ServiceImpl（继承 ServiceImpl<Mapper, Entity>）
        $javaContent = "package $implPkg;`n`nimport com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;`nimport $mapperPkg.$mapperName;`nimport $entityPkg.$entityName;`nimport $servicePkg.$serviceName;`nimport org.springframework.stereotype.Service;`n`n@Service`npublic class $implName extends ServiceImpl<$mapperName, $entityName> implements $serviceName {`n}`n"
    } else {
        # 简单空实现
        $javaContent = "package $implPkg;`n`nimport $servicePkg.$serviceName;`nimport org.springframework.stereotype.Service;`n`n@Service`npublic class $implName implements $serviceName {`n}`n"
    }
    
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($implFile, $javaContent, $utf8NoBom)
    $createdCount++
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "完成! 创建: $createdCount, 跳过: $skippedCount" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan
