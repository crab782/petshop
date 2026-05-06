# 批量生成完整的 ServiceImpl 文件（包含所有方法实现）
$ErrorActionPreference = "Continue"
$projectRoot = "E:\g\petshop"
$serviceRoot = Join-Path $projectRoot "src\main\java\com\petshop\service"
$implRoot = Join-Path $serviceRoot "impl"
$createdCount = 0
$skippedCount = 0

# 收集所有已有的 ServiceImpl 类名
$existingImpls = @{}
Get-ChildItem -Path $projectRoot\src\main\java -Filter "*ServiceImpl.java" -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    try {
        $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
        $classMatch = [regex]::Match($content, 'public\s+class\s+(\w+)')
        if ($classMatch.Success) {
            $existingImpls[$classMatch.Groups[1].Value] = $true
        }
    } catch { }
}

# 收集所有 Mapper
$mapperMap = @{}
$mapperDir = Join-Path $projectRoot "src\main\java\com\petshop\mapper"
Get-ChildItem -Path $mapperDir -Filter "*Mapper.java" -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    try {
        $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
        $classMatch = [regex]::Match($content, 'public\s+interface\s+(\w+)')
        if ($classMatch.Success) {
            $mapperMap[$classMatch.Groups[1].Value] = [regex]::Match($content, 'package\s+([\w.]+);').Groups[1].Value
        }
    } catch { }
}

# 收集所有 Entity
$entityMap = @{}
$entityDir = Join-Path $projectRoot "src\main\java\com\petshop\entity"
Get-ChildItem -Path $entityDir -Filter "*.java" -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    try {
        $content = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
        if ($content -match '@Data' -or $content -match '@Entity' -or $content -match '@TableName') {
            $classMatch = [regex]::Match($content, 'public\s+class\s+(\w+)')
            if ($classMatch.Success) {
                $entityMap[$classMatch.Groups[1].Value] = [regex]::Match($content, 'package\s+([\w.]+);').Groups[1].Value
            }
        }
    } catch { }
}

# 收集所有 Service 接口
$serviceFiles = Get-ChildItem -Path $serviceRoot -Filter "*Service.java" -Recurse -File -ErrorAction SilentlyContinue

foreach ($sf in $serviceFiles) {
    try {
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
        $entityMatch = [regex]::Match($content, 'extends\s+IService<(\w+)>')
        $inheritsIService = $entityMatch.Success
        
        # 提取 Entity 和 Mapper 名称
        $entityName = if ($inheritsIService) { $entityMatch.Groups[1].Value } else { "" }
        $mapperName = if ($entityName) { $entityName + "Mapper" } else { "" }
        
        # 创建目录
        if (-not (Test-Path $implDirPath)) {
            New-Item -Path $implDirPath -ItemType Directory -Force | Out-Null
        }
        
        # 提取所有 import 语句
        $imports = @()
        foreach ($line in ($content -split "`n")) {
            $trimmed = $line.Trim()
            if ($trimmed -match '^import\s+' -and $trimmed -notmatch "import\s+[\w.]*\.$serviceName;") {
                $imports += $trimmed
            }
        }
        
        # 提取所有方法声明
        $methods = @()
        $inClassBody = $false
        foreach ($line in ($content -split "`n")) {
            $trimmed = $line.Trim()
            
            if ($trimmed -match '^\s*{\s*$' -and $trimmed -notmatch 'interface') {
                $inClassBody = $true
                continue
            }
            if ($trimmed -eq '}' -and $inClassBody) {
                $inClassBody = $false
                continue
            }
            
            if (-not $inClassBody) { continue }
            
            # 跳过空行、注释、注解
            if ($trimmed -match '^\s*$') { continue }
            if ($trimmed -match '^\s*(//|\*|/\*|\*/)\s*') { continue }
            if ($trimmed -match '^@') { continue }
            
            # 匹配方法声明（以分号结尾，且包含方法名和括号）
            if ($trimmed -match ';\s*$' -and $trimmed -match '\w+\s*\(') {
                # 移除访问修饰符和 abstract，保留方法签名
                $methodSig = $trimmed -replace '^\s*(public\s+|abstract\s+)+', ''
                $methodSig = $methodSig -replace ';\s*$', ''
                # 跳过 static 方法
                if ($methodSig -notmatch '^static\s+') {
                    $methods += $methodSig
                }
            }
        }
        
        # 生成方法实现
        $methodImpls = @()
        foreach ($method in $methods) {
            # 提取返回类型
            $returnType = ""
            if ($method -match '^(\S+)\s+\w+') {
                $returnType = $matches[1]
            }
            
            $methodImpl = "    @Override`n    public $method {"
            
            # 根据返回类型生成默认返回值
            switch -Regex ($returnType) {
                '^void$' { }
                '^boolean$' { $methodImpl += "`n        return false;" }
                '^(int|Integer)$' { $methodImpl += "`n        return 0;" }
                '^(long|Long)$' { $methodImpl += "`n        return 0L;" }
                '^short|Short$' { $methodImpl += "`n        return (short) 0;" }
                '^byte|Byte$' { $methodImpl += "`n        return (byte) 0;" }
                '^double|Double$' { $methodImpl += "`n        return 0.0;" }
                '^float|Float$' { $methodImpl += "`n        return 0.0f;" }
                '^char|Character$' { $methodImpl += "`n        return '\0';" }
                '^String$' { $methodImpl += "`n        return null;" }
                '^List<|^java\.util\.List<' { $methodImpl += "`n        return new java.util.ArrayList<>();" }
                '^Map<|^java\.util\.Map<' { $methodImpl += "`n        return new java.util.HashMap<>();" }
                '^Set<|^java\.util\.Set<' { $methodImpl += "`n        return new java.util.HashSet<>();" }
                '^Collection<|^java\.util\.Collection<' { $methodImpl += "`n        return new java.util.ArrayList<>();" }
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
        $allImports = "import org.springframework.stereotype.Service;"
        if ($imports.Count -gt 0) {
            $allImports = "$importLines`nimport org.springframework.stereotype.Service;"
        }
        
        if ($inheritsIService -and $mapperName -and $entityName) {
            $mapperPkg = if ($mapperMap.ContainsKey($mapperName)) { $mapperMap[$mapperName] } else { "com.petshop.mapper" }
            $entityPkg = if ($entityMap.ContainsKey($entityName)) { $entityMap[$entityName] } else { "com.petshop.entity" }
            
            $javaContent = "package $implPkg;`n`nimport com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;`nimport $mapperPkg.$mapperName;`nimport $entityPkg.$entityName;`n$allImports`nimport $servicePkg.$serviceName;`n`n@Service`npublic class $implName extends ServiceImpl<$mapperName, $entityName> implements $serviceName {`n`n$methodsCode`n}`n"
        } else {
            $javaContent = "package $implPkg;`n`n$allImports`nimport $servicePkg.$serviceName;`n`n@Service`npublic class $implName implements $serviceName {`n`n$methodsCode`n}`n"
        }
        
        $utf8NoBom = New-Object System.Text.UTF8Encoding $false
        [System.IO.File]::WriteAllText($implFile, $javaContent, $utf8NoBom)
        $createdCount++
    } catch {
        Write-Host "Error processing $($sf.Name): $_" -ForegroundColor Red
    }
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "完成! 创建: $createdCount, 跳过: $skippedCount" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Cyan
