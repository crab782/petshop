$ErrorActionPreference = "Continue"
$basePath = "E:\g\petshop\src\main\java\com\petshop"
$serviceBase = Join-Path $basePath "service"
$mapperBase = Join-Path $basePath "mapper"
$entityBase = Join-Path $basePath "entity"

$created = 0
$skipped = 0
$errors = 0

function FindEntity {
    param([string]$entityName)
    $files = Get-ChildItem -Path $entityBase -Recurse -Filter "${entityName}.java" -ErrorAction SilentlyContinue
    if ($files) {
        $f = $files[0]
        $content = Get-Content $f.FullName -Raw -Encoding UTF8
        $m = [regex]::Match($content, 'package\s+([\w.]+);')
        if ($m.Success) {
            return "$($m.Groups[1].Value).${entityName}"
        }
    }
    return $null
}

function FindMapper {
    param([string]$entityName)
    $mapperName = "${entityName}Mapper"
    $files = Get-ChildItem -Path $mapperBase -Recurse -Filter "${mapperName}.java" -ErrorAction SilentlyContinue
    if ($files) {
        $f = $files[0]
        $content = Get-Content $f.FullName -Raw -Encoding UTF8
        $m = [regex]::Match($content, 'package\s+([\w.]+);')
        if ($m.Success) {
            return "$($m.Groups[1].Value).${mapperName}"
        }
    }
    return $null
}

$serviceFiles = Get-ChildItem -Path $serviceBase -Recurse -Filter "*Service.java" | Where-Object { $_.Name -notmatch "ServiceImpl" }

foreach ($file in $serviceFiles) {
    try {
        $serviceName = $file.Name -replace '\.java$', ''
        $implName = "${serviceName}Impl"
        
        # Check if impl already exists in the same directory
        $implPath = $file.FullName -replace 'Service\.java$', "ServiceImpl.java"
        if (Test-Path $implPath) {
            $skipped++
            continue
        }
        
        # Read service interface
        $content = Get-Content $file.FullName -Raw -Encoding UTF8
        if (-not $content -or $content.Trim().Length -eq 0) { continue }
        
        $packageMatch = [regex]::Match($content, 'package\s+([\w.]+);')
        if (-not $packageMatch.Success) { continue }
        $svcPackage = $packageMatch.Groups[1].Value
        
        # Check if extends IService<Entity>
        $isIService = $content -match 'IService<([^>]+)>'
        $entityType = ""
        if ($isIService) {
            $entityType = $matches[1]
        }
        
        $implPackage = $svcPackage -replace '\.service$', '.service.impl'
        if ($implPackage -eq $svcPackage) {
            $implPackage = "$svcPackage.impl"
        }
        
        $outputDir = $implPackage -replace 'com\.petshop\.', "$basePath\"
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
            $entityImport = FindEntity $entityClass
            $mapperImport = FindMapper $entityClass
            
            if ($entityImport -and $mapperImport) {
                $implContent = @"
package $implPackage;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import $mapperImport;
import $entityImport;
import $svcPackage.$serviceName;
import org.springframework.stereotype.Service;

@Service
public class $implName extends ServiceImpl<${entityClass}Mapper, $entityClass> implements $serviceName {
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
        
        [System.IO.File]::WriteAllText($outputFile, $implContent, [System.Text.Encoding]::UTF8)
        $created++
        if ($created % 20 -eq 0) {
            Write-Host "Created: $created - $implName"
        }
    } catch {
        $errors++
        Write-Host "Error processing $($file.Name): $_"
    }
}

Write-Host ""
Write-Host "Summary:"
Write-Host "  Created: $created"
Write-Host "  Skipped: $skipped"
Write-Host "  Errors: $errors"
