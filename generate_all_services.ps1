$ErrorActionPreference = "Continue"
$basePath = "E:\g\petshop\src\main\java\com\petshop"
$serviceBase = Join-Path $basePath "service"
$mapperBase = Join-Path $basePath "mapper"
$entityBase = Join-Path $basePath "entity"

$created = 0
$skipped = 0
$errors = 0

function FindEntityPackage {
    param([string]$entityClass)
    $files = Get-ChildItem -Path "E:\g\petshop\src\main\java" -Recurse -Filter "${entityClass}.java" -ErrorAction SilentlyContinue
    foreach ($f in $files) {
        if ($f.FullName -like "*\entity\*") {
            $content = Get-Content $f.FullName -Raw -Encoding UTF8
            $m = [regex]::Match($content, 'package\s+([\w.]+);')
            if ($m.Success) {
                return "$($m.Groups[1].Value).${entityClass}"
            }
        }
    }
    return $null
}

function FindMapperPackage {
    param([string]$mapperClass)
    $files = Get-ChildItem -Path "E:\g\petshop\src\main\java" -Recurse -Filter "${mapperClass}.java" -ErrorAction SilentlyContinue
    foreach ($f in $files) {
        if ($f.FullName -like "*\mapper\*") {
            $content = Get-Content $f.FullName -Raw -Encoding UTF8
            $m = [regex]::Match($content, 'package\s+([\w.]+);')
            if ($m.Success) {
                return "$($m.Groups[1].Value).${mapperClass}"
            }
        }
    }
    return $null
}

$serviceFiles = Get-ChildItem -Path $serviceBase -Recurse -Filter "*Service.java" | Where-Object { $_.Name -notmatch "ServiceImpl" }

foreach ($file in $serviceFiles) {
    try {
        $serviceName = $file.Name -replace '\.java$', ''
        $implName = "${serviceName}Impl"
        $implPath = $file.FullName -replace 'Service\.java$', "ServiceImpl.java"
        
        if (Test-Path $implPath) {
            $skipped++
            continue
        }
        
        $content = Get-Content $file.FullName -Raw -Encoding UTF8
        if (-not $content -or $content.Trim().Length -eq 0) { continue }
        
        $packageMatch = [regex]::Match($content, 'package\s+([\w.]+);')
        if (-not $packageMatch.Success) { continue }
        $svcPackage = $packageMatch.Groups[1].Value
        
        $isIService = $content -match 'IService<([^>]+)>'
        $entityType = ""
        if ($isIService) {
            $entityType = $matches[1]
        }
        
        $implPackage = if ($svcPackage -match '\.service$') { "$svcPackage.impl" } else { "$svcPackage.impl" }
        
        $outputDir = $implPackage -replace '^com\.petshop\.', "$basePath\"
        $outputDir = $outputDir -replace '\.', '\'
        $outputFile = Join-Path $outputDir "${implName}.java"
        
        if (Test-Path $outputFile) {
            $skipped++
            continue
        }
        
        if (!(Test-Path $outputDir)) {
            New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
        }
        
        if ($isIService -and $entityType) {
            $entityClass = ($entityType -split '\.')[-1]
            $entityImport = FindEntityPackage $entityClass
            $mapperClass = "${entityClass}Mapper"
            $mapperImport = FindMapperPackage $mapperClass
            
            if ($entityImport -and $mapperImport) {
                $implContent = @"
package $implPackage;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import $mapperImport;
import $entityImport;
import $svcPackage.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName extends ServiceImpl<${entityClass}Mapper, ${entityClass}> implements $serviceName {
}
"@
            } else {
                $implContent = @"
package $implPackage;

import $svcPackage.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName implements $serviceName {
}
"@
            }
        } else {
            $implContent = @"
package $implPackage;

import $svcPackage.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName implements $serviceName {
}
"@
        }
        
        [System.IO.File]::WriteAllText($outputFile, $implContent, (New-Object System.Text.UTF8Encoding $false))
        $created++
    } catch {
        $errors++
    }
}

Write-Host "Created: $created, Skipped: $skipped, Errors: $errors"
