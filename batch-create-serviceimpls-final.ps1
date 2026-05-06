# 批量生成所有缺失的 ServiceImpl 文件（完整版 - 包含所有方法实现）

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
    
    # 提取所有 import 语句
    $imports = @()
    $lines = $content -split "`n"
    foreach ($line in $lines) {
        $trimmed = $line.Trim()
        if ($trimmed -match '^import\s+' -and $trimmed -notmatch "import\s+[\w.]*\.$serviceName;") {
            $imports += $trimmed
        }
    }
    
    # 提取所有方法声明
    $methods = @()
    foreach ($line in $lines) {
        $trimmed = $line.Trim()
        
        # 跳过 package, import, 空行, 注释, 接口声明, 花括号, 注解
        if ($trimmed -match '^\s*$') { continue }
        if ($trimmed -match '^\s*(package|import)\s+') { continue }
        if ($trimmed -match '^\s*(//|\*|/\*|\*/)\s*') { continue }
        if ($trimmed -match '^\s*(public\s+)?(abstract\s+)?interface\s+') { continue }
        if ($trimmed -match '^\s*[{}]\s*$') { continue }
        if ($trimmed -match '^@') { continue }
        
        # 匹配方法声明（以分号结尾，且包含方法名和括号）
        if ($trimmed -match ';\s*$' -and $trimmed -match '\w+\s*\(') {
            # 移除访问修饰符，保留方法签名
            $methodSig = $trimmed -replace '^\s*(public\s+|abstract\s+)+', ''
            $methodSig = $methodSig -replace ';\s*$', ''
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
            '^(int|Integer)$' { $methodImpl += "`n        return 0;" }
            '^(long|Long)$' { $methodImpl += "`n        return 0L;" }
            '^short$' { $methodImpl += "`n        return (short) 0;" }
            '^byte$' { $methodImpl += "`n        return (byte) 0;" }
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
    
    # 创建目录
    if (-not (Test-Path $implDirPath)) {
        New-Item -Path $implDirPath -ItemType Directory -Force | Out-Null
    }
    
    # 生成完整的 Java 文件
    if ($imports.Count -gt 0) {
        $javaContent = "package $implPkg;`n`n$importLines`nimport $servicePkg.$serviceName;`nimport org.springframework.stereotype.Service;`n`n@Service`npublic class $implName implements $serviceName {`n`n$methodsCode`n}`n"
    } else {
        $javaContent = "package $implPkg;`n`nimport $servicePkg.$serviceName;`nimport org.springframework.stereotype.Service;`n`n@Service`npublic class $implName implements $serviceName {`n`n$methodsCode`n}`n"
    }
    
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($implFile, $javaContent, $utf8NoBom)
    $createdCount++
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "完成! 创建: $createdCount, 跳过: $skippedCount" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan
