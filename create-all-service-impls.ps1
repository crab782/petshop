# 批量生成所有缺失的 ServiceImpl（完整版）
$ErrorActionPreference = "Continue"
$projectRoot = "E:\g\petshop"
$serviceRoot = Join-Path $projectRoot "src\main\java\com\petshop\service"
$implRoot = Join-Path $serviceRoot "impl"
$createdCount = 0
$skippedCount = 0

# 收集所有已有的 ServiceImpl
$existingImpls = @{}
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
    
    # 计算包路径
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
    
    # 提取所有 import 语句
    $imports = @()
    foreach ($line in ($content -split "`n")) {
        $trimmed = $line.Trim()
        if ($trimmed -match '^import\s+') {
            # 跳过 Service 接口本身的 import（会在后面添加）
            if ($trimmed -notmatch "import\s+[\w.]*\.$serviceName;") {
                $imports += $trimmed
            }
        }
    }
    
    # 提取所有方法声明
    $methods = @()
    foreach ($line in ($content -split "`n")) {
        $trimmed = $line.Trim()
        
        # 跳过非方法声明
        if ($trimmed -match '^\s*$') { continue }
        if ($trimmed -match '^\s*(package|import)\s+') { continue }
        if ($trimmed -match '^\s*(//|\*|/\*|\*/)\s*') { continue }
        if ($trimmed -match '^\s*public\s+(abstract\s+)?interface\s+') { continue }
        if ($trimmed -match '^\s*[{}]\s*$') { continue }
        if ($trimmed -match '^@') { continue }
        
        # 匹配方法声明（以分号结尾，且包含方法名和括号）
        if ($trimmed -match ';\s*$' -and $trimmed -match '\w+\s*\(') {
            $methodSig = $trimmed -replace ';\s*$', ''
            $methods += $methodSig
        }
    }
    
    # 生成方法实现
    $methodImpls = @()
    foreach ($method in $methods) {
        # 提取返回类型
        $returnType = ""
        if ($method -match '^(public\s+)?(\S+)\s+\w+') {
            $returnType = $matches[2]
        }
        
        $methodImpl = "    @Override`n    public $method {"
        
        # 根据返回类型生成默认返回值
        switch -Regex ($returnType) {
            '^void$' { }
            '^boolean$' { $methodImpl += "`n        return false;" }
            '^(int|long|short|byte)$' { $methodImpl += "`n        return 0;" }
            '^double$' { $methodImpl += "`n        return 0.0;" }
            '^float$' { $methodImpl += "`n        return 0.0f;" }
            '^char$' { $methodImpl += "`n        return '\0';" }
            '^String$' { $methodImpl += "`n        return null;" }
            '^List<|^java\.util\.List<' { $methodImpl += "`n        return new java.util.ArrayList<>();" }
            '^Map<|^java\.util\.Map<' { $methodImpl += "`n        return new java.util.HashMap<>();" }
            '^Set<|^java\.util\.Set<' { $methodImpl += "`n        return new java.util.HashSet<>();" }
            '^Page<|^com\.baomidou\.mybatisplus\.extension\.plugins\.pagination\.Page<' { $methodImpl += "`n        return new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>();" }
            '^Optional<|^java\.util\.Optional<' { $methodImpl += "`n        return java.util.Optional.empty();" }
            default { $methodImpl += "`n        return null;" }
        }
        
        $methodImpl += "`n    }"
        $methodImpls += $methodImpl
    }
    
    $methodsCode = $methodImpls -join "`n`n"
    $importLines = $imports -join "`n"
    
    # 生成完整的 Java 文件
    if ($imports.Count -gt 0) {
        $javaContent = "package $implPkg;`n`n$importLines`nimport $pkg.$serviceName;`nimport org.springframework.stereotype.Service;`n`n@Service`npublic class $implName implements $serviceName {`n`n$methodsCode`n}`n"
    } else {
        $javaContent = "package $implPkg;`n`nimport $pkg.$serviceName;`nimport org.springframework.stereotype.Service;`n`n@Service`npublic class $implName implements $serviceName {`n`n$methodsCode`n}`n"
    }
    
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($implFile, $javaContent, $utf8NoBom)
    $createdCount++
}

Write-Host "Created: $createdCount, Skipped: $skippedCount" -ForegroundColor Green
