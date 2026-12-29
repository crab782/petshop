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
    
    # 提取所有 import 语句
    $imports = [regex]::Matches($content, 'import\s+[\w.]+;') | ForEach-Object { $_.Value }
    
    # 添加必要的 import（排除 Service 接口本身的 import，因为我们会在后面添加）
    $implImports = @()
    foreach ($imp in $imports) {
        if ($imp -notmatch "import\s+[\w.]*\.$serviceName;") {
            $implImports += $imp
        }
    }
    
    # 提取所有方法
    $methods = @()
    $lines = $content -split "`n"
    
    foreach ($line in $lines) {
        $trimmed = $line.Trim()
        
        # 跳过 package, import, 空行, 注释, 接口声明, 花括号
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
            '^\[\]$' { $methodImpl += "`n        return new ${returnType}[0];" }
            default { $methodImpl += "`n        return null;" }
        }
        
        $methodImpl += "`n    }"
        $methodImpls += $methodImpl
    }
    
    $methodsCode = $methodImpls -join "`n`n"
    $importLines = $implImports -join "`n"
    
    # 创建目录
    if (-not (Test-Path $implDirPath)) {
        New-Item -Path $implDirPath -ItemType Directory -Force | Out-Null
    }
    
    # 生成 import 语句
    $allImports = "$importLines`nimport $pkg.$serviceName;`nimport org.springframework.stereotype.Service;"
    
    $javaContent = "package $implPkg;`n`n$allImports`n`n@Service`npublic class $implName implements $serviceName {`n`n$methodsCode`n}`n"
    
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($implFile, $javaContent, $utf8NoBom)
    $createdCount++
}

Write-Host "Created: $createdCount, Skipped: $skippedCount" -ForegroundColor Green
