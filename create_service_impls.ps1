$ErrorActionPreference = "Stop"

$basePath = "E:\g\petshop\src\main\java\com\petshop\service"
$implPath = Join-Path $basePath "impl"

# 获取所有Service接口文件（排除ServiceImpl）
$serviceFiles = Get-ChildItem -Path $basePath -Recurse -Filter "*Service.java" | Where-Object { $_.FullName -notmatch "ServiceImpl" }

# 获取所有已存在的ServiceImpl文件名（不含.java后缀）
$existingImpls = Get-ChildItem -Path $implPath -Recurse -Filter "*ServiceImpl.java" | ForEach-Object { $_.Name -replace '\.java$', '' }
# 也检查子目录中的impl
$existingImpls += Get-ChildItem -Path $basePath -Recurse -Filter "*ServiceImpl.java" | ForEach-Object { $_.Name -replace '\.java$', '' }

$created = 0
$skipped = 0

foreach ($file in $serviceFiles) {
    $serviceName = $file.Name -replace '\.java$', ''
    $implName = "${serviceName}Impl"
    
    # 检查是否已存在
    if ($implName -in $existingImpls) {
        $skipped++
        continue
    }
    
    # 读取Service接口文件内容
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    
    # 提取包名
    $packageMatch = [regex]::Match($content, 'package\s+([\w.]+);')
    if (-not $packageMatch.Success) { continue }
    $servicePackage = $packageMatch.Groups[1].Value
    
    # 提取实体引用
    $entityMatches = [regex]::Matches($content, 'com\.petshop\.entity\.([\w.]+)')
    $entities = @()
    foreach ($match in $entityMatches) {
        $entity = $match.Groups[1].Value -replace '\.', '\\'
        if ($entity -notin $entities) {
            $entities += $entity
        }
    }
    
    # 检查是否继承 IService
    $isIService = $content -match 'IService<([^>]+)>'
    $entityType = ""
    if ($isIService) {
        $entityType = $matches[1]
    }
    
    # 构建ServiceImpl内容
    $implPackage = $servicePackage -replace '\.service$', '.service.impl'
    $importStatements = @()
    $importStatements += "import $servicePackage.$serviceName;"
    
    if ($isIService -and $entityType) {
        # 提取实体类名（最后一段）
        $entityClass = ($entityType -split '\.')[-1]
        # 查找Mapper
        $mapperSearch = "*${entityClass}Mapper.java"
        $mapperFiles = Get-ChildItem -Path "E:\g\petshop\src\main\java\com\petshop\mapper" -Recurse -Filter $mapperSearch -ErrorAction SilentlyContinue
        $mapperImport = ""
        if ($mapperFiles) {
            $mapperFile = $mapperFiles[0]
            $mapperContent = Get-Content $mapperFile.FullName -Raw -Encoding UTF8
            $mapperPackageMatch = [regex]::Match($mapperContent, 'package\s+([\w.]+);')
            if ($mapperPackageMatch.Success) {
                $mapperImport = "$($mapperPackageMatch.Groups[1].Value).$($mapperFile.Name -replace '\.java$', '')"
            }
        }
        
        $entityFullPath = $entityType -replace '\.', '\'
        $entityFiles = Get-ChildItem -Path "E:\g\petshop\src\main\java\com\petshop" -Recurse -Filter "${entityClass}.java" -ErrorAction SilentlyContinue
        $entityImport = ""
        if ($entityFiles) {
            $entityFile = $entityFiles[0]
            $entityContent = Get-Content $entityFile.FullName -Raw -Encoding UTF8
            $entityPackageMatch = [regex]::Match($entityContent, 'package\s+([\w.]+);')
            if ($entityPackageMatch.Success) {
                $entityImport = "$($entityPackageMatch.Groups[1].Value).${entityClass}"
            }
        }
        
        if ($mapperImport -and $entityImport) {
            $implContent = @"
package $implPackage;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import $mapperImport;
import $entityImport;
import $servicePackage.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class ${implName} extends ServiceImpl<${entityClass}Mapper, ${entityClass}> implements $serviceName {
}
"@
        } else {
            # 找不到Mapper或Entity，创建空实现
            $implContent = @"
package $implPackage;

import $servicePackage.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName implements $serviceName {
}
"@
        }
    } else {
        # 不继承IService，创建空实现
        $implContent = @"
package $implPackage;

import $servicePackage.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName implements $serviceName {
}
"@
    }
    
    # 确定输出路径
    $relativePath = $file.FullName.Replace($basePath, '').TrimStart('\')
    $outputPath = Join-Path $implPath $relativePath
    $outputPath = $outputPath -replace '\\([^\\]+\.java)$', '\impl\$1' -replace 'Service\.java$', 'ServiceImpl.java'
    
    # 创建目录
    $outputDir = Split-Path $outputPath -Parent
    if (-not (Test-Path $outputDir)) {
        New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
    }
    
    # 写入文件
    $implContent | Out-File -FilePath $outputPath -Encoding UTF8 -NoNewline
    $created++
    Write-Host "Created: $outputPath"
}

Write-Host ""
Write-Host "Summary:"
Write-Host "  Created: $created"
Write-Host "  Skipped (already exists): $skipped"
